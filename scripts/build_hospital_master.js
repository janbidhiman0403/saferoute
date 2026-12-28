const XLSX = require("xlsx");
const fs = require("fs");

const rawDir = "./data/raw";
const processedDir = "./data/processed";

fs.mkdirSync(processedDir, { recursive: true });

// Read the 281-hospital directory
const hospitalWorkbook = XLSX.readFile(
  `${rawDir}/himachal_pradesh_hospitals.csv`
);
const hospitalSheet = hospitalWorkbook.Sheets[hospitalWorkbook.SheetNames[0]];
const hospitals = XLSX.utils.sheet_to_json(hospitalSheet, { defval: "" });

// Read the 48-record location workbook
const locationWorkbook = XLSX.readFile(
  `${rawDir}/HP_Hospital_Location_Dataset_Starter.xlsx`
);
const locationRows = XLSX.utils.sheet_to_json(
  locationWorkbook.Sheets["Hospitals"],
  { defval: "" }
);

// Read coordinate candidates
const candidateWorkbook = XLSX.readFile(
  `${processedDir}/hp_hospital_location_candidates.csv`
);
const candidateRows = XLSX.utils.sheet_to_json(
  candidateWorkbook.Sheets[candidateWorkbook.SheetNames[0]],
  { defval: "" }
);
// Read manual hospital name reconciliation
const reconciliationWorkbook = XLSX.readFile(
  `${processedDir}/hospital_name_reconciliation.csv`
);

const reconciliationRows = XLSX.utils.sheet_to_json(
  reconciliationWorkbook.Sheets[
    reconciliationWorkbook.SheetNames[0]
  ],
  { defval: "" }
);

// Index reconciliation records by official directory code
const reconciliationIndex = new Map();

for (const item of reconciliationRows) {
  if (item.directory_code) {
    reconciliationIndex.set(
      item.directory_code,
      item
    );
  }
}
// Normalize names for cautious matching
function normalize(value) {
  return String(value || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

function makeKey(name, district) {
  return `${normalize(name)}|${normalize(district)}`;
}

// Index candidates by exact normalized name + district
const candidateIndex = new Map();

for (const item of candidateRows) {
  const key = makeKey(item.hospital_name, item.district);

  if (!candidateIndex.has(key)) {
    candidateIndex.set(key, []);
  }

  candidateIndex.get(key).push(item);
}

const master = [];
const unmatchedCandidates = [];
let matchedCount = 0;

hospitals.forEach((hospital, index) => {
  const name = hospital["Hospital Name"];
  const district = hospital["District Name"];
  const key = makeKey(name, district);

  const possibleMatches = candidateIndex.get(key) || [];
// Find possible manual reconciliation record
const reconciliation =
  reconciliationIndex.get(
    hospital["Hospital Code"]
  ) || null;
  // Only accept a unique exact name-and-district match
  const candidate =
    possibleMatches.length === 1 ? possibleMatches[0] : null;

  if (candidate) matchedCount++;

  master.push({
    hospital_id: `HP-HOSP-MASTER-${String(index + 1).padStart(4, "0")}`,
    hospital_name: name,
    district: district,
    reconciliation_candidate_name: reconciliation
  ? reconciliation.candidate_name
  : "",

reconciliation_status: reconciliation
  ? reconciliation.match_status
  : "no_reconciliation_record",

reconciliation_directory_code: reconciliation
  ? reconciliation.directory_code
  : "",
    hospital_code_source: hospital["Hospital Code"],
    hospital_type: hospital["Hospital Type"],
    speciality_codes: hospital["Speciality Codes"],

    latitude: candidate ? candidate.latitude : "",
    longitude: candidate ? candidate.longitude : "",

    coordinate_source: candidate
      ? "OpenStreetMap Nominatim"
      : "",

    coordinate_status: candidate
      ? "pending_manual_verification"
      : "not_geocoded",

    location_match_status: candidate
      ? "exact_name_and_district_match"
      : possibleMatches.length > 1
        ? "ambiguous_candidate_match"
        : "no_candidate_match",

    ambulance_count: "",
    ambulance_data_status: "unknown_not_provided",

    hospital_directory_source:
      "himachal_pradesh_hospitals.csv",

    location_candidate_source: candidate
      ? "hp_hospital_location_candidates.csv"
      : ""
  });
});

// Find coordinate candidates not uniquely matched
for (const candidate of candidateRows) {
  const key = makeKey(candidate.hospital_name, candidate.district);

  const matches = hospitals.filter(hospital =>
    makeKey(
      hospital["Hospital Name"],
      hospital["District Name"]
    ) === key
  );

  if (matches.length !== 1) {
    unmatchedCandidates.push({
      hospital_name: candidate.hospital_name,
      district: candidate.district,
      latitude: candidate.latitude,
      longitude: candidate.longitude,
      matched_address: candidate.matched_address,
      candidate_match_count: matches.length,
      review_status: "needs_manual_review"
    });
  }
}

// Export master CSV
const masterSheet = XLSX.utils.json_to_sheet(master);
const masterBook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(masterBook, masterSheet, "Hospital Master");

XLSX.writeFile(
  masterBook,
  `${processedDir}/hp_hospital_master.csv`,
  { bookType: "csv" }
);

// Export candidates requiring reconciliation
const unmatchedSheet = XLSX.utils.json_to_sheet(unmatchedCandidates);
const unmatchedBook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(
  unmatchedBook,
  unmatchedSheet,
  "Unmatched Candidates"
);

XLSX.writeFile(
  unmatchedBook,
  `${processedDir}/hospital_unmatched_candidates.csv`,
  { bookType: "csv" }
);

console.log("\nHOSPITAL MASTER CREATED");
console.log("-----------------------");
console.log("Original hospital records:", hospitals.length);
console.log("Location directory records:", locationRows.length);
console.log("Coordinate candidates:", candidateRows.length);
console.log("Unique exact matches:", matchedCount);
console.log("Hospitals without matched coordinates:", master.length - matchedCount);
console.log("Candidates needing reconciliation:", unmatchedCandidates.length);
console.log("\nOUTPUT FILES:");
console.log(`${processedDir}/hp_hospital_master.csv`);
console.log(`${processedDir}/hospital_unmatched_candidates.csv`);
