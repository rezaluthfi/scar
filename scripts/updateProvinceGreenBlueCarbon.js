const fs = require("fs");
const path = require("path");

// Data Green & Blue Carbon untuk provinsi Sumatera (dalam persentase/skor)
const provinceGreenBlueData = {
  Aceh: { green: 55, blue: 37 },
  "Sumatera Barat": { green: 60, blue: 44 },
  "Sumatera Utara": { green: 53, blue: 40 },
  Riau: { green: 48, blue: 52 },
  "Kepulauan Riau": { green: 44, blue: 49 },
  "Kepulauan Bangka Belitung": { green: 42, blue: 63 },
  Lampung: { green: 37, blue: 42 },
  Bengkulu: { green: 52, blue: 34 },
  "Sumatera Selatan": { green: 44, blue: 66 },
  Jambi: { green: 41, blue: 41 },
};

// Path ke file GeoJSON
const geoJsonPath = path.join(
  __dirname,
  "../public/data/indonesia_provinces_enriched.geojson"
);

console.log("Reading GeoJSON file...");
const geoJsonData = JSON.parse(fs.readFileSync(geoJsonPath, "utf8"));

console.log("\nUpdating Green & Blue Carbon data for Sumatera provinces...\n");

let updatedCount = 0;

geoJsonData.features.forEach((feature) => {
  const provinceName = feature.properties.PROVINSI;

  if (provinceGreenBlueData[provinceName]) {
    const data = provinceGreenBlueData[provinceName];

    // Add new fields for province-level green and blue carbon
    feature.properties.province_green_carbon = data.green;
    feature.properties.province_blue_carbon = data.blue;

    console.log(`✓ ${provinceName}:`);
    console.log(`  Green Carbon: ${data.green}`);
    console.log(`  Blue Carbon: ${data.blue}`);
    console.log("");

    updatedCount++;
  }
});

// Save updated GeoJSON
console.log(`Saving updated data (${updatedCount} provinces updated)...`);
fs.writeFileSync(geoJsonPath, JSON.stringify(geoJsonData, null, 2), "utf8");

console.log("\n✅ Green & Blue Carbon data successfully added!");
console.log(
  `Updated ${updatedCount}/10 Sumatera provinces with province-level carbon data.`
);
