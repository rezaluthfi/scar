const fs = require("fs");
const path = require("path");

// Data TCS real dari Sumatera 2024 (dalam ton C/ha)
const sumateraCarbonData = {
  "Kepulauan Bangka Belitung": 35.89, // Bangka Belitung
  "Sumatera Selatan": 41.09,
  Riau: 44.81,
  Aceh: 52.07, // Nangroe Aceh Darussalam
  Bengkulu: 48.91,
  Jambi: 43.9,
  Lampung: 26.12,
  "Sumatera Barat": 54.81,
  "Sumatera Utara": 48.2,
  "Kepulauan Riau": 36.42,
};

// Path ke file GeoJSON
const geoJsonPath = path.join(
  __dirname,
  "../public/data/indonesia_provinces_enriched.geojson"
);

console.log("Reading GeoJSON file...");
const geoJsonData = JSON.parse(fs.readFileSync(geoJsonPath, "utf8"));

console.log("\nUpdating carbon stock data for Sumatera provinces...\n");

let updatedCount = 0;

geoJsonData.features.forEach((feature) => {
  const provinceName = feature.properties.PROVINSI;

  if (sumateraCarbonData[provinceName]) {
    const oldValue = feature.properties.carbon_stock;
    const newValue = Math.round(sumateraCarbonData[provinceName]);

    feature.properties.carbon_stock = newValue;

    console.log(`✓ ${provinceName}:`);
    console.log(`  Old: ${oldValue} ton C/ha`);
    console.log(
      `  New: ${newValue} ton C/ha (${sumateraCarbonData[provinceName].toFixed(
        2
      )})`
    );
    console.log("");

    updatedCount++;
  }
});

// Save updated GeoJSON
console.log(`Saving updated data (${updatedCount} provinces updated)...`);
fs.writeFileSync(geoJsonPath, JSON.stringify(geoJsonData, null, 2), "utf8");

console.log("\n✅ Carbon stock data successfully updated!");
console.log(
  `Updated ${updatedCount}/10 Sumatera provinces with real 2024 data.`
);
