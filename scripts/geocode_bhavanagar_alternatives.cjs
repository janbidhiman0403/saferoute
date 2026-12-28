const fs = require("fs");
const XLSX = require("xlsx");

const outputPath = "data/processed/bhavanagar_alternative_candidates.csv";

const queries = [
    "Project Hospital Bhavanagar, Kinnaur, Himachal Pradesh, India",
    "Civil Hospital Bhawanagar, Sungra, Kinnaur, Himachal Pradesh, India",
    "Community Health Centre Bhaba Nagar, Kinnaur, Himachal Pradesh, India",
    "CHC Bhavanagar, Nichar, Kinnaur, Himachal Pradesh, India"
];

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
    const allCandidates = [];

    for (let i = 0; i < queries.length; i++) {
        const query = queries[i];

        console.log(`\nSearching ${i + 1}/${queries.length}: ${query}`);

        const url = new URL("https://nominatim.openstreetmap.org/search");

        url.searchParams.set("format", "jsonv2");
        url.searchParams.set("q", query);
        url.searchParams.set("limit", "3");
        url.searchParams.set("addressdetails", "1");
        url.searchParams.set("countrycodes", "in");

        try {
            const response = await fetch(url, {
                headers: {
                    "User-Agent": "SafeRouteAI-HospitalResearch/1.0 (educational project)"
                }
            });

            if (!response.ok) {
                console.log("Request failed:", response.status);
                continue;
            }

            const results = await response.json();

            if (results.length === 0) {
                allCandidates.push({
                    hospital_id: "HP-HOSP-MASTER-0103",
                    hospital_name: "Project Hospital Bhavanagar",
                    district: "Kinnaur",
                    search_query: query,
                    candidate_rank: "",
                    candidate_latitude: "",
                    candidate_longitude: "",
                    candidate_address: "",
                    osm_type: "",
                    osm_id: "",
                    candidate_count: 0,
                    status: "no_match_found"
                });
            } else {
                results.forEach((item, index) => {
                    allCandidates.push({
                        hospital_id: "HP-HOSP-MASTER-0103",
                        hospital_name: "Project Hospital Bhavanagar",
                        district: "Kinnaur",
                        search_query: query,
                        candidate_rank: index + 1,
                        candidate_latitude: item.lat,
                        candidate_longitude: item.lon,
                        candidate_address: item.display_name,
                        osm_type: item.osm_type || item.type,
                        osm_id: item.osm_id,
                        candidate_count: results.length,
                        status: "pending_manual_verification"
                    });
                });
            }

            console.log("Results:", results.length);

        } catch (error) {
            console.log("Search error:", error.message);
        }

        if (i < queries.length - 1) {
            await sleep(1100);
        }
    }

    const worksheet = XLSX.utils.json_to_sheet(allCandidates);
    const csv = XLSX.utils.sheet_to_csv(worksheet);

    fs.writeFileSync(outputPath, csv, "utf8");

    console.log("\n========== SUMMARY ==========");
    console.log("Search queries:", queries.length);
    console.log("Candidate rows:", allCandidates.length);
    console.log("Output:", outputPath);

    console.log("\nCandidate results:");
    allCandidates.forEach(row => {
        if (row.candidate_latitude) {
            console.log(
                row.search_query,
                "|",
                row.candidate_latitude,
                row.candidate_longitude,
                "|",
                row.candidate_address
            );
        }
    });
}

main();
