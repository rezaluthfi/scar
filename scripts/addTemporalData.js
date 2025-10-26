// scripts/addTemporalData.js
// This script adds temporal data (year-based properties) to GeoJSON files

const fs = require("fs");
const path = require("path");

// Helper function to generate random number in range
function getRandomNumber(min, max) {
  return Math.random() * (max - min) + min;
}

// Generate temporal scores with trends
function generateTemporalScores(
  baseScore,
  years = [2021, 2022, 2023, 2024, 2025]
) {
  const scores = {};
  const trend = getRandomNumber(-0.05, 0.15); // Small trend over time

  years.forEach((year, index) => {
    const yearOffset = index * trend;
    const variance = getRandomNumber(-0.1, 0.1);
    let score = baseScore + yearOffset + variance;

    // Keep score in valid range [0, 1]
    score = Math.max(0, Math.min(1, score));
    scores[year] = parseFloat(score.toFixed(2));
  });

  return scores;
}

console.log("🚀 Starting temporal data enrichment process...\n");

// 1. Add temporal data to Province-level data
const provinceEnrichedPath = path.join(
  __dirname,
  "../public/data/indonesia_provinces_enriched.geojson"
);

try {
  console.log("📍 Processing province data...");
  const provinceData = JSON.parse(
    fs.readFileSync(provinceEnrichedPath, "utf-8")
  );

  provinceData.features = provinceData.features.map((feature) => {
    const provinceName = feature.properties.PROVINSI || "Unknown";

    // Add restoration potential for 2025
    const restorationPotential = Math.round(getRandomNumber(5000, 35000));
    feature.properties.restoration_potential = restorationPotential;

    console.log(
      `   ✓ ${provinceName}: Added restoration_potential = ${restorationPotential}`
    );
    return feature;
  });

  fs.writeFileSync(provinceEnrichedPath, JSON.stringify(provinceData, null, 2));
  console.log(`\n✅ Province data updated with temporal properties!`);
  console.log(`   File: ${provinceEnrichedPath}\n`);
} catch (error) {
  console.error("❌ Failed to process province data:", error.message);
}

// 2. Add temporal data to Regency-level data
const regencyEnrichedPath = path.join(
  __dirname,
  "../public/data/indonesia_regencies_enriched.geojson"
);

try {
  console.log("📍 Processing regency data...");
  const regencyData = JSON.parse(fs.readFileSync(regencyEnrichedPath, "utf-8"));

  let processedCount = 0;
  regencyData.features = regencyData.features.map((feature) => {
    const regencyName = feature.properties.Kabupaten || "Unknown";
    const isCoastal =
      regencyName.toLowerCase().includes("pesisir") ||
      regencyName.toLowerCase().includes("pantai") ||
      regencyName.toLowerCase().includes("kepulauan") ||
      regencyName.toLowerCase().includes("maritim");

    // Get existing scores or generate new ones
    const baseGreenScore =
      feature.properties.green_score || getRandomNumber(0.1, 0.95);
    const baseBlueScore =
      feature.properties.blue_score ||
      (isCoastal ? getRandomNumber(0.4, 0.9) : getRandomNumber(0, 0.2));

    // Generate temporal scores for each year
    const greenScores = generateTemporalScores(baseGreenScore);
    const blueScores = generateTemporalScores(baseBlueScore);

    // Add year-specific properties
    Object.entries(greenScores).forEach(([year, score]) => {
      feature.properties[`green_score_${year}`] = score;
    });

    Object.entries(blueScores).forEach(([year, score]) => {
      feature.properties[`blue_score_${year}`] = score;
    });

    // Keep the most recent year as default
    feature.properties.green_score = greenScores[2025];
    feature.properties.blue_score = blueScores[2025];

    processedCount++;
    if (processedCount % 50 === 0) {
      console.log(`   Processed ${processedCount} regencies...`);
    }

    return feature;
  });

  fs.writeFileSync(regencyEnrichedPath, JSON.stringify(regencyData, null, 2));
  console.log(`\n✅ Regency data updated with temporal properties!`);
  console.log(`   Total regencies processed: ${processedCount}`);
  console.log(`   File: ${regencyEnrichedPath}\n`);

  // Show sample of generated data
  const sampleFeature = regencyData.features[0];
  console.log(
    "📊 Sample temporal data for:",
    sampleFeature.properties.Kabupaten
  );
  console.log("   Green Carbon Scores:");
  [2021, 2022, 2023, 2024, 2025].forEach((year) => {
    console.log(
      `      ${year}: ${sampleFeature.properties[`green_score_${year}`]}`
    );
  });
  console.log("   Blue Carbon Scores:");
  [2021, 2022, 2023, 2024, 2025].forEach((year) => {
    console.log(
      `      ${year}: ${sampleFeature.properties[`blue_score_${year}`]}`
    );
  });
} catch (error) {
  console.error("❌ Failed to process regency data:", error.message);
}

console.log("\n🎉 Temporal data enrichment complete!");
console.log(
  "💡 You can now use properties like 'green_score_2021', 'green_score_2022', etc. in your map layers"
);
