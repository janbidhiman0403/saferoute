const fs = require("fs");
const path = require("path");
const XLSX = require("xlsx");

const input = path.join(__dirname, "../data/processed/kinnaur_geocoding_batch.csv");
const output = path.join(__dirname, "../data/processed/kinnaur_geocoding_candidates.csv");

const hospitals = XLSX.utils.sheet_to_json(
    XLSX.readFile(input).Sheets[
        XLSX.readFile(input).SheetNames[0]
    ]
);

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function geocode(hospital) {
    const query = `${hospital.hospital_name}, ${hospital.district}, Himachal Pradesh, India`;

    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", query);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("limit", "3");
    url.searchParams.set("countrycodes", "in");
    url.searchParams.set("addressdetails", "1");

    const response = await fetch(url, {
        headers: {
            "User-Agent": "SafeRouteAI-HospitalResearch/1.0 (educational project)"
        }
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
}

(async () => {
    const results = [];

    for (const hospital of hospitals) {
        console.log(`Searching: ${hospital.hospital_name}`);

        try {
            const matches = await geocode(hospital);

            if (matches.length === 0) {
                results.push({
                    ...hospital,
                    candidate_rank: "",
                    candidate_latitude: "",
                    candidate_longitude: "",
                    candidate_address: "",
                    osm_type: "",
                    osm_id: "",
                    verification_status: "no_match_found"
                });
            } else {
                matches.forEach((match, index) => {
                    results.push({
                        ...hospital,
                        candidate_rank: index + 1,
                        candidate_latitude: match.lat,
                        candidate_longitude: match.lon,
                        candidate_address: match.display_name,
                        osm_type: match.type,
                        osm_id: match.osm_id,
                        verification_status: "pending_manual_verification"
                    });
                });
            }
        } catch (error) {
            console.log(`Error: ${error.message}`);
            results.push({
                ...hospital,
                candidate_rank: "",
                candidate_latitude: "",
                candidate_longitude: "",
                candidate_address: "",
                osm_type: "",
                osm_id: "",
                verification_status: "geocoding_error"
            });
        }

        await sleep(1100);
    }

    const workbook = XLSX.utils.book_new();
    const sheet = XLSX.utils.json_to_sheet(results);

    XLSX.utils.book_append_sheet(workbook, sheet, "Candidates");
    XLSX.writeFile(workbook, output);

    console.log("\nHospitals processed:", hospitals.length);
    console.log("Candidate rows:", results.length);
    console.log("Output:", output);

    const summary = {};
    results.forEach(row => {
        summary[row.verification_status] =
            (summary[row.verification_status] || 0) + 1;
    });

    console.log("Status summary:", summary);
})();
