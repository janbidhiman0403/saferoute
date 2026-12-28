
const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");

const input = path.join(__dirname, "../data/raw/HP_Hospital_Location_Dataset_Starter.xlsx");
const output = path.join(__dirname, "../data/processed/hospitals_geocoded_candidates.csv");

const workbook = XLSX.readFile(input);
const hospitals = XLSX.utils.sheet_to_json(workbook.Sheets["Hospitals"]);

const oldData = XLSX.utils.sheet_to_json(
  XLSX.readFile(output).Sheets[
    XLSX.readFile(output).SheetNames[0]
  ]
);

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function search(query) {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "3");
  url.searchParams.set("countrycodes", "in");

  const response = await fetch(url, {
    headers: {
      "User-Agent": "SafeRouteAI-HospitalResearch/1.0 (educational project)"
    }
  });

  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function main() {
  for (const hospital of hospitals) {
    const existing = oldData.find(
      item => item.hospital_id === hospital.hospital_id
    );

    if (
      !existing ||
      existing.coordinate_status !== "not_found"
    ) continue;

    const town = hospital.tehsil_or_town || hospital.full_address || "";

    const queries = [
      `${hospital.hospital_name}, ${town}, ${hospital.district}, Himachal Pradesh, India`,
      `${hospital.hospital_name}, ${hospital.district}, Himachal Pradesh, India`,
      `${town}, ${hospital.district}, Himachal Pradesh, India`
    ];

    console.log("\nRetry:", hospital.hospital_name);

    let matches = [];

    for (const query of queries) {
      await wait(1100);

      try {
        matches = await search(query);
        if (matches.length) break;
      } catch (error) {
        console.log("Search error:", error.message);
      }
    }

    if (matches.length) {
      existing.retry_candidates = JSON.stringify(
        matches.map(m => ({
          latitude: m.lat,
          longitude: m.lon,
          display_name: m.display_name,
          osm_type: m.osm_type,
          osm_id: m.osm_id
        }))
      );

      console.log("Possible matches:", matches.length);
    } else {
      existing.retry_candidates = "[]";
      console.log("No retry match");
    }
  }

  const sheet = XLSX.utils.json_to_sheet(oldData);
  const csv = XLSX.utils.sheet_to_csv(sheet);
  fs.writeFileSync(output, csv, "utf8");

  console.log("\nRetry completed. Original candidate coordinates retained.");
}

main().catch(console.error);
