const fs = require("fs");
const path = require("path");
const XLSX = require("xlsx");

const ROOT = path.join(__dirname, "..");
const DATA = path.join(ROOT, "data", "processed");

const MASTER_FILE = path.join(DATA, "hp_hospital_master.csv");

const INPUT_FILES = [
  "kangra_manual_review.csv",
  "hamirpur_manual_review.csv",
  "kinnaur_manual_review.csv",
  "kullu_manual_review.csv",
  "hp_hospital_location_candidates.csv",
  "kangra_geocoding_candidates.csv",
  "hamirpur_geocoding_candidates.csv",
  "kinnaur_geocoding_candidates.csv",
  "kullu_geocoding_candidates.csv",
  "hospital_geocoding_classified.csv",
  "hospital_geocoding_classified_v2.csv",
  "hospital_geocoding_review.csv",
  "bhavanagar_alternative_candidates.csv",
  "bhavanagar_sholtu_candidates.csv",
  "hamirpur_alternative_candidates.csv"
];

function readCsv(filename) {
  const fullPath = path.join(DATA, filename);

  if (!fs.existsSync(fullPath)) return [];

  const workbook = XLSX.readFile(fullPath);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];

  return XLSX.utils.sheet_to_json(sheet, {
    defval: "",
    raw: false
  });
}

function writeCsv(filename, rows) {
  const sheet = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(sheet);

  fs.writeFileSync(path.join(DATA, filename), csv, "utf8");
}

function clean(value) {
  return String(value ?? "").trim();
}

function firstValue(row, names) {
  for (const name of names) {
    const value = clean(row[name]);
    if (value !== "") return value;
  }
  return "";
}

function validCoordinates(lat, lon) {
  if (lat === "" || lon === "") return false;

  const latitude = Number(lat);
  const longitude = Number(lon);

  return Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= 27 &&
    latitude <= 34 &&
    longitude >= 74 &&
    longitude <= 82;
}

function coordinateKey(id, lat, lon) {
  return [
    clean(id),
    Number(lat).toFixed(7),
    Number(lon).toFixed(7)
  ].join("|");
}

function normalizeStatus(value) {
  return clean(value) || "status_not_recorded";
}

function main() {
  if (!fs.existsSync(MASTER_FILE)) {
    throw new Error("Hospital master file not found.");
  }

  const master = readCsv("hp_hospital_master.csv");

  if (master.length !== 281) {
    throw new Error(
      `Expected 281 master records; found ${master.length}. Stopping safely.`
    );
  }

  const masterById = new Map();

  for (const hospital of master) {
    if (!hospital.hospital_id) {
      throw new Error("Master contains a row without hospital_id.");
    }

    if (masterById.has(hospital.hospital_id)) {
      throw new Error(
        `Duplicate master ID: ${hospital.hospital_id}`
      );
    }

    masterById.set(hospital.hospital_id, hospital);
  }

  const candidateMap = new Map();
  const sourceCounts = [];

  for (const filename of INPUT_FILES) {
    const rows = readCsv(filename);

    sourceCounts.push({
      source_file: filename,
      rows_read: rows.length
    });

    for (const row of rows) {
      const id = clean(row.hospital_id);

      if (!id || !masterById.has(id)) continue;

      const hospital = masterById.get(id);

      const reviewedLat = firstValue(row, [
        "reviewed_latitude"
      ]);

      const reviewedLon = firstValue(row, [
        "reviewed_longitude"
      ]);

      const candidateLat = firstValue(row, [
        "candidate_latitude",
        "latitude"
      ]);

      const candidateLon = firstValue(row, [
        "candidate_longitude",
        "longitude"
      ]);

      // A reviewed pair is preferred only when both values exist.
      const hasReviewedPair =
        reviewedLat !== "" && reviewedLon !== "";

      const lat = hasReviewedPair ? reviewedLat : candidateLat;
      const lon = hasReviewedPair ? reviewedLon : candidateLon;

      const status = normalizeStatus(
        firstValue(row, [
          "coordinate_review_status",
          "verification_status",
          "review_status",
          "status",
          "coordinate_status"
        ])
      );

      const finalStatus = normalizeStatus(
        row.final_verification_status
      );

      const address = firstValue(row, [
        "candidate_address",
        "matched_address",
        "full_address"
      ]);

      const evidence = firstValue(row, [
        "evidence_url",
        "source_url"
      ]);

      const osmType = clean(row.osm_type);
      const osmId = clean(row.osm_id);

      // Keep rows without coordinates in the audit dataset too.
      const key = validCoordinates(lat, lon)
        ? coordinateKey(id, lat, lon)
        : [
            id,
            filename,
            clean(row.candidate_rank),
            clean(row.search_query),
            status
          ].join("|");

      if (!candidateMap.has(key)) {
        candidateMap.set(key, {
          hospital_id: id,
          hospital_name: hospital.hospital_name,
          district: hospital.district,
          latitude: validCoordinates(lat, lon) ? lat : "",
          longitude: validCoordinates(lat, lon) ? lon : "",
          candidate_address: address,
          osm_type: osmType,
          osm_id: osmId,
          coordinate_review_status: status,
          final_verification_status: finalStatus,
          evidence_url: evidence,
          coordinate_origin: hasReviewedPair
            ? "reviewed_coordinate_pair"
            : "candidate_coordinate_pair",
          source_files: new Set(),
          source_row_count: 0,
          rejected_candidate: status.startsWith("rejected"),
          coordinate_conflict:
            status.includes("conflict"),
          field_verified: false
        });
      }

      const item = candidateMap.get(key);

      item.source_files.add(filename);
      item.source_row_count++;

      if (!item.candidate_address && address) {
        item.candidate_address = address;
      }

      if (!item.evidence_url && evidence) {
        item.evidence_url = evidence;
      }

      if (!item.osm_id && osmId) item.osm_id = osmId;
      if (!item.osm_type && osmType) item.osm_type = osmType;

      if (
        status.includes("user_map_pin_confirmed") ||
        status.includes("coordinate_conflict") ||
        status.startsWith("rejected")
      ) {
        item.coordinate_review_status = status;
      }

      if (
        finalStatus === "coordinate_pending" ||
        finalStatus === "pending"
      ) {
        item.final_verification_status = finalStatus;
      }

      if (hasReviewedPair) {
        item.coordinate_origin = "reviewed_coordinate_pair";
      }

      if (status.startsWith("rejected")) {
        item.rejected_candidate = true;
      }

      if (status.includes("conflict")) {
        item.coordinate_conflict = true;
      }
    }
  }

  const candidates = [...candidateMap.values()].map(item => ({
    ...item,
    source_files: [...item.source_files].join("; ")
  }));

  const mappable = candidates.filter(item =>
    validCoordinates(item.latitude, item.longitude)
  );

  const reviewQueue = master.map(hospital => {
    const records = candidates.filter(
      item => item.hospital_id === hospital.hospital_id
    );

    const coordinateRecords = records.filter(item =>
      validCoordinates(item.latitude, item.longitude)
    );

    const statuses = [...new Set(
      records.map(item => item.coordinate_review_status)
    )];

    return {
      hospital_id: hospital.hospital_id,
      hospital_name: hospital.hospital_name,
      district: hospital.district,
      hospital_type: hospital.hospital_type,
      master_latitude: hospital.latitude,
      master_longitude: hospital.longitude,
      master_coordinate_status: hospital.coordinate_status,
      candidate_record_count: records.length,
      coordinate_candidate_count: coordinateRecords.length,
      review_statuses: statuses.join("; "),
      review_required:
        coordinateRecords.length === 0 ||
        coordinateRecords.some(item =>
          item.rejected_candidate ||
          item.coordinate_conflict ||
          item.final_verification_status !== "field_verified"
        )
    };
  });

  const districts = [...new Set(
    master.map(item => item.district)
  )].sort();

  const coverage = districts.map(district => {
    const hospitals = master.filter(
      item => item.district === district
    );

    const withMasterCoordinates = hospitals.filter(item =>
      validCoordinates(item.latitude, item.longitude)
    ).length;

    const withCandidates = hospitals.filter(item =>
      candidates.some(candidate =>
        candidate.hospital_id === item.hospital_id &&
        validCoordinates(candidate.latitude, candidate.longitude)
      )
    ).length;

    return {
      district,
      total_hospitals: hospitals.length,
      master_coordinate_count: withMasterCoordinates,
      hospitals_with_candidate_coordinates: withCandidates,
      master_coordinate_coverage_percent:
        Number(
          (withMasterCoordinates / hospitals.length * 100).toFixed(2)
        ),
      hospitals_without_master_coordinates:
        hospitals.length - withMasterCoordinates
    };
  });

  const geojson = {
    type: "FeatureCollection",
    features: mappable.map(item => ({
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: [
          Number(item.longitude),
          Number(item.latitude)
        ]
      },
      properties: {
        hospital_id: item.hospital_id,
        hospital_name: item.hospital_name,
        district: item.district,
        address: item.candidate_address,
        review_status: item.coordinate_review_status,
        final_verification_status:
          item.final_verification_status,
        rejected_candidate: item.rejected_candidate,
        coordinate_conflict: item.coordinate_conflict,
        field_verified: false,
        source_files: item.source_files,
        evidence_url: item.evidence_url
      }
    }))
  };

  writeCsv("hp_hospital_candidates_all.csv", candidates);
  writeCsv("hp_hospital_review_queue.csv", reviewQueue);
  writeCsv("hp_hospital_coverage_report.csv", coverage);
  writeCsv("hp_hospital_source_audit.csv", sourceCounts);

  fs.writeFileSync(
    path.join(DATA, "hp_hospitals_all_candidates.geojson"),
    JSON.stringify(geojson, null, 2),
    "utf8"
  );

  console.log("\n======================================");
  console.log("STATEWIDE CONSOLIDATION COMPLETE");
  console.log("======================================");
  console.log("Master hospitals:", master.length);
  console.log("Input files checked:", INPUT_FILES.length);
  console.log("Unique candidate/audit records:", candidates.length);
  console.log("Records with valid map coordinates:", mappable.length);
  console.log(
    "Records without coordinates:",
    candidates.length - mappable.length
  );
  console.log(
    "User-confirmed pins:",
    candidates.filter(item =>
      item.coordinate_review_status.includes(
        "user_map_pin_confirmed"
      )
    ).length
  );
  console.log(
    "Rejected candidates:",
    candidates.filter(item => item.rejected_candidate).length
  );
  console.log(
    "Coordinate conflicts:",
    candidates.filter(item => item.coordinate_conflict).length
  );

  console.log("\nMaster file was not modified.");

  console.log("\nOUTPUT FILES:");
  console.log("hp_hospital_candidates_all.csv");
  console.log("hp_hospital_review_queue.csv");
  console.log("hp_hospital_coverage_report.csv");
  console.log("hp_hospital_source_audit.csv");
  console.log("hp_hospitals_all_candidates.geojson");
}

main();
