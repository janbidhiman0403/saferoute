const fs = require("fs");
const path = require("path");

const XLSX = require("xlsx");

const inputPath = path.join(
  __dirname,
  "../data/processed/kullu_geocoding_batch.csv"
);

const outputPath = path.join(
  __dirname,
  "../data/processed/kullu_geocoding_candidates.csv"
);

const workbook = XLSX.readFile(inputPath);
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const hospitals = XLSX.utils.sheet_to_json(sheet);

const sleep = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

async function geocode(hospital) {
  const query =
    `${hospital.hospital_name}, ${hospital.district}, Himachal Pradesh, India`;

  const url = new URL(
    "https://nominatim.openstreetmap.org/search"
  );

  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "3");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("countrycodes", "in");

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

    const results = await response.json();

    if (results.length === 0) {
      return [{
        hospital_id: hospital.hospital_id,
        hospital_name: hospital.hospital_name,
        district: hospital.district,
        search_query: query,
        candidate_rank: "",
        latitude: "",
        longitude: "",
        candidate_address: "",
        osm_type: "",
        osm_id: "",
        candidate_count: 0,
        verification_status: "no_match_found"
      }];
    }

    return results.map((item, index) => ({
      hospital_id: hospital.hospital_id,
      hospital_name: hospital.hospital_name,
      district: hospital.district,
      search_query: query,
      candidate_rank: index + 1,
      latitude: item.lat,
      longitude: item.lon,
      candidate_address: item.display_name,
      osm_type: item.type || "",
      osm_id: item.osm_id || "",
      candidate_count: results.length,
      verification_status: "pending_manual_verification"
    }));

  } catch (error) {
    console.error(
      `Error for ${hospital.hospital_name}:`,
      error.message
    );

    return [{
      hospital_id: hospital.hospital_id,
      hospital_name: hospital.hospital_name,
      district: hospital.district,
      search_query: query,
      candidate_rank: "",
      latitude: "",
      longitude: "",
      candidate_address: "",
      osm_type: "",
      osm_id: "",
      candidate_count: 0,
      verification_status: "geocoding_error"
    }];
  }
}

async function main() {
  const allCandidates = [];

  console.log("KULLU HOSPITAL GEOCODING");
  console.log("========================");

  for (let i = 0; i < hospitals.length; i++) {
    const hospital = hospitals[i];

    console.log(
      `[${i + 1}/${hospitals.length}] ${hospital.hospital_name}`
    );

    const candidates = await geocode(hospital);

    allCandidates.push(...candidates);

    await sleep(1100);
  }

  const outputWorkbook = XLSX.utils.book_new();

  const outputSheet = XLSX.utils.json_to_sheet(allCandidates);

  XLSX.utils.book_append_sheet(
    outputWorkbook,
    outputSheet,
    "Kullu Candidates"
  );

  XLSX.writeFile(outputWorkbook, outputPath);

  const summary = {};

  for (const row of allCandidates) {
    summary[row.verification_status] =
      (summary[row.verification_status] || 0) + 1;
  }

  console.log("\nGEOCODING COMPLETE");
  console.log("Hospitals processed:", hospitals.length);
  console.log("Candidate rows:", allCandidates.length);
  console.log("Output:", outputPath);
  console.log("Status summary:", summary);
}

main().catch(console.error);
