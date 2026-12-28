const fs = require("fs");
const path = require("path");
const XLSX = require("xlsx");

const inputFile = path.join(
  __dirname,
  "../data/processed/hamirpur_geocoding_batch.csv"
);

const outputFile = path.join(
  __dirname,
  "../data/processed/hamirpur_geocoding_candidates.csv"
);

if (!fs.existsSync(inputFile)) {
  throw new Error(`Input file not found: ${inputFile}`);
}

const workbook = XLSX.readFile(inputFile);
const sheet = workbook.Sheets[workbook.SheetNames[0]];

const hospitals = XLSX.utils.sheet_to_json(sheet, {
  defval: ""
});

if (hospitals.length === 0) {
  throw new Error("No hospital records found in input file.");
}

const results = [];

const delay = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

async function geocodeHospital(hospital) {
  const name = String(hospital.hospital_name || "").trim();

  if (!name) {
    return [{
      ...hospital,
      search_query: "",
      candidate_latitude: "",
      candidate_longitude: "",
      candidate_address: "",
      osm_type: "",
      osm_id: "",
      candidate_rank: "",
      candidate_count: 0,
      verification_status: "needs_name_review"
    }];
  }

  const query =
    `${name}, ${hospital.district}, Himachal Pradesh, India`;

  const url =
    "https://nominatim.openstreetmap.org/search?" +
    new URLSearchParams({
      q: query,
      format: "jsonv2",
      limit: "3",
      countrycodes: "in",
      addressdetails: "1"
    });

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "SafeRouteAI-HospitalResearch/1.0 (educational project)"
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    if (data.length === 0) {
      return [{
        ...hospital,
        search_query: query,
        candidate_latitude: "",
        candidate_longitude: "",
        candidate_address: "",
        osm_type: "",
        osm_id: "",
        candidate_rank: "",
        candidate_count: 0,
        verification_status: "no_match_found"
      }];
    }

    return data.map((item, index) => ({
      ...hospital,
      search_query: query,
      candidate_latitude: item.lat || "",
      candidate_longitude: item.lon || "",
      candidate_address: item.display_name || "",
      osm_type: item.osm_type || "",
      osm_id: item.osm_id || "",
      candidate_rank: index + 1,
      candidate_count: data.length,
      verification_status: "pending_manual_verification"
    }));

  } catch (error) {
    console.error(`Error: ${name} - ${error.message}`);

    return [{
      ...hospital,
      search_query: query,
      candidate_latitude: "",
      candidate_longitude: "",
      candidate_address: "",
      osm_type: "",
      osm_id: "",
      candidate_rank: "",
      candidate_count: 0,
      verification_status: "geocoding_error"
    }];
  }
}

async function main() {
  console.log("HAMIRPUR HOSPITAL GEOCODING");
  console.log("---------------------------");
  console.log("Hospitals:", hospitals.length);

  for (let i = 0; i < hospitals.length; i++) {
    const hospital = hospitals[i];

    console.log(
      `[${i + 1}/${hospitals.length}] ${hospital.hospital_name}`
    );

    const candidates = await geocodeHospital(hospital);

    results.push(...candidates);

    if (i < hospitals.length - 1) {
      await delay(1100);
    }
  }

  const outputWorkbook = XLSX.utils.book_new();
  const outputSheet = XLSX.utils.json_to_sheet(results);

  XLSX.utils.book_append_sheet(
    outputWorkbook,
    outputSheet,
    "Hamirpur Candidates"
  );

  XLSX.writeFile(outputWorkbook, outputFile);

  console.log("\nGEOCODING COMPLETED");
  console.log("-------------------");
  console.log("Hospitals processed:", hospitals.length);
  console.log("Candidate rows:", results.length);
  console.log("Output:", outputFile);

  console.log("\nSTATUS SUMMARY:");

  const counts = {};

  for (const item of results) {
    const status = item.verification_status;
    counts[status] = (counts[status] || 0) + 1;
  }

  console.table(counts);
}

main().catch((error) => {
  console.error("GEOCODING FAILED:", error.message);
  process.exitCode = 1;
});
