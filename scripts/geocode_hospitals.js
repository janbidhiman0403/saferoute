
const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");

const INPUT = path.join(
  __dirname,
  "../data/raw/HP_Hospital_Location_Dataset_Starter.xlsx"
);

const OUTPUT = path.join(
  __dirname,
  "../data/processed/hospitals_geocoded_candidates.csv"
);

const CACHE = path.join(
  __dirname,
  "../data/processed/geocoding_cache.json"
);

const USER_AGENT = "SafeRouteAI-HospitalResearch/1.0 (educational project)";

const workbook = XLSX.readFile(INPUT);
const rows = XLSX.utils.sheet_to_json(workbook.Sheets["Hospitals"]);

const cache = fs.existsSync(CACHE)
  ? JSON.parse(fs.readFileSync(CACHE, "utf8"))
  : {};

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function geocode(address) {
  const url = new URL("https://nominatim.openstreetmap.org/search");

  url.searchParams.set("q", address);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  url.searchParams.set("countrycodes", "in");

  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT }
  });

  if (!response.ok) {
    throw new Error(`Geocoding HTTP ${response.status}`);
  }

  const results = await response.json();
  return results[0] || null;
}

async function main() {
  const output = [];

  for (let i = 0; i < rows.length; i++) {
    const hospital = rows[i];

    const query = [
      hospital.hospital_name,
      hospital.full_address,
      hospital.pincode,
      "India"
    ].filter(Boolean).join(", ");

    console.log(`\n${i + 1}/${rows.length}: ${hospital.hospital_name}`);

    let result = cache[query] || null;

    if (!Object.hasOwn(cache, query)) {
      // Respect Nominatim's public service limit.
      await sleep(1100);

      try {
        result = await geocode(query);
        cache[query] = result;

        fs.writeFileSync(CACHE, JSON.stringify(cache, null, 2));
      } catch (error) {
        console.error("Lookup failed:", error.message);
        cache[query] = null;
      }
    }

    output.push({
      hospital_id: hospital.hospital_id,
      hospital_name: hospital.hospital_name,
      district: hospital.district,
      full_address: hospital.full_address,
      pincode: hospital.pincode,
      latitude: result?.lat || "",
      longitude: result?.lon || "",
      matched_address: result?.display_name || "",
      coordinate_status: result
        ? "candidate_unverified"
        : "not_found",
      geocoding_source: "OpenStreetMap Nominatim"
    });

    console.log(
      result
        ? `Candidate: ${result.lat}, ${result.lon}`
        : "No match found"
    );
  }

  const csv = XLSX.utils.json_to_sheet(output);
  const content = XLSX.utils.sheet_to_csv(csv);

  fs.writeFileSync(OUTPUT, content, "utf8");

  console.log("\n==================================");
  console.log("GEOCODING FINISHED");
  console.log("Total hospitals:", output.length);
  console.log(
    "Candidates:",
    output.filter(x => x.coordinate_status === "candidate_unverified").length
  );
  console.log(
    "Not found:",
    output.filter(x => x.coordinate_status === "not_found").length
  );
  console.log("Output:", OUTPUT);
}

main().catch(console.error);
