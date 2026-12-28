const fs = require("fs");
const path = require("path");
const XLSX = require("xlsx");

const inputFile = path.join(
  __dirname,
  "../data/processed/hamirpur_manual_review.csv"
);

const outputFile = path.join(
  __dirname,
  "../data/processed/hamirpur_alternative_candidates.csv"
);

const alternatives = {
  "AS Memorial Multispeciality Hospital":
    "AS Memorial Hospital, Hamirpur, Himachal Pradesh, India",

  "Ayushman Hospital":
    "Ayushman Hospital, Hamirpur, Himachal Pradesh, India",

  "BHANDARI HOSPITAL":
    "Bhandari Hospital, Hamirpur, Himachal Pradesh, India",

  "CITY HOSPITAL":
    "City Hospital, Hamirpur, Himachal Pradesh, India",

  "CITYHEART SUPERSPECIALITY HOSPITAL A UNIT OF THAKUR NURSING HOME":
    "Cityheart Superspeciality Hospital Thakur Nursing Home, Hamirpur, Himachal Pradesh, India",

  "COMMUNITY HEALTH CENTRE Bhoranj":
    "Community Health Centre Bhoranj, Hamirpur, Himachal Pradesh, India",

  "COMMUNITY HEALTH CENTRE SUJANPUR TIRA":
    "Community Health Centre Sujanpur Tira, Hamirpur, Himachal Pradesh, India",

  "DRRKGMC Medical College cum DH Hamirpur":
    "Dr Radhakrishnan Government Medical College Hospital, Hamirpur, Himachal Pradesh, India",

  "PARVATI HOSPITAL DASMAL":
    "Parvati Hospital Dasmal, Hamirpur, Himachal Pradesh, India",

  "SDKL Memorial Glodha Hospital":
    "SDKL Memorial Hospital Glodha, Hamirpur, Himachal Pradesh, India",

  "Tauni Devi CH":
    "Community Health Centre Tauni Devi, Hamirpur, Himachal Pradesh, India"
};

const workbook = XLSX.readFile(inputFile);
const sheet = workbook.Sheets[workbook.SheetNames[0]];

const hospitals = XLSX.utils.sheet_to_json(sheet, {
  defval: ""
}).filter(item => item.coordinate_review_status === "no_candidate");

const results = [];

const delay = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

async function searchHospital(hospital) {
  const query = alternatives[hospital.hospital_name];

  if (!query) {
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
      alternative_search_status: "missing_search_query"
    }];
  }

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
        alternative_search_status: "no_match_found"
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
      alternative_search_status: "pending_manual_verification"
    }));

  } catch (error) {
    console.error(hospital.hospital_name, error.message);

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
      alternative_search_status: "geocoding_error"
    }];
  }
}

async function main() {
  console.log("HAMIRPUR ALTERNATIVE GEOCODING");
  console.log("------------------------------");
  console.log("Hospitals:", hospitals.length);

  for (let i = 0; i < hospitals.length; i++) {
    const hospital = hospitals[i];

    console.log(
      `[${i + 1}/${hospitals.length}] ${hospital.hospital_name}`
    );

    const candidates = await searchHospital(hospital);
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
    "Alternative Candidates"
  );

  XLSX.writeFile(outputWorkbook, outputFile);

  console.log("\nALTERNATIVE SEARCH COMPLETED");
  console.log("Hospitals processed:", hospitals.length);
  console.log("Candidate rows:", results.length);
  console.log("Output:", outputFile);

  const counts = {};

  for (const item of results) {
    const status = item.alternative_search_status;
    counts[status] = (counts[status] || 0) + 1;
  }

  console.table(counts);
}

main().catch(error => {
  console.error("SEARCH FAILED:", error.message);
  process.exitCode = 1;
});
