const XLSX = require("xlsx");
const fs = require("fs");

const queries = [
  "Project Hospital, Sholtu, Tapri, Kinnaur, Himachal Pradesh, India",
  "HPSEB Hospital, Bhavanagar, Kinnaur, Himachal Pradesh, India",
  "Project Hospital, NJPC SJVN Colony, Bhavanagar, Kinnaur, India",
  "Hospital, Sholtu, Kinnaur, Himachal Pradesh, India"
];

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  const output = [];

  for (const query of queries) {
    console.log("\nSearching:", query);

    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("q", query);
    url.searchParams.set("limit", "5");
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("countrycodes", "in");

    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "SafeRouteAI-HospitalResearch/1.0 (educational project)"
        }
      });

      if (!response.ok) {
        console.log("HTTP error:", response.status);
        continue;
      }

      const results = await response.json();
      console.log("Results:", results.length);

      for (const [index, item] of results.entries()) {
        output.push({
          hospital_id: "HP-HOSP-MASTER-0103",
          search_query: query,
          candidate_rank: index + 1,
          latitude: item.lat,
          longitude: item.lon,
          address: item.display_name,
          osm_type: item.osm_type || item.type,
          osm_id: item.osm_id
        });
      }
    } catch (error) {
      console.log("Error:", error.message);
    }

    await sleep(1100);
  }

  const sheet = XLSX.utils.json_to_sheet(output);
  fs.writeFileSync(
    "data/processed/bhavanagar_sholtu_candidates.csv",
    XLSX.utils.sheet_to_csv(sheet),
    "utf8"
  );

  console.log("\nTotal candidates:", output.length);
  console.log("Saved: data/processed/bhavanagar_sholtu_candidates.csv");
}

main();
