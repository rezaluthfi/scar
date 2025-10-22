// scripts/enrichData.js
const fs = require("fs");
const path = require("path");

// --- Helper Functions ---
function getRandomNumber(min, max) {
  return Math.random() * (max - min) + min;
}

function getDummyTrees(isCoastal) {
  const landTrees = ["mahoni", "sengon", "jati", "meranti_merah"];
  const coastalTrees = ["bakau_rhizophora", "cemara_laut", "nipah"];

  let recommendations = [];
  const treeCount = Math.floor(getRandomNumber(1, 4));

  if (isCoastal && Math.random() > 0.3) {
    recommendations.push(
      coastalTrees[Math.floor(Math.random() * coastalTrees.length)]
    );
  }

  while (recommendations.length < treeCount) {
    recommendations.push(
      landTrees[Math.floor(Math.random() * landTrees.length)]
    );
  }

  return [...new Set(recommendations)];
}

console.log("Starting data enrichment process...");

// 1. Enrich Province Data
const provinceRawPath = path.join(
  __dirname,
  "../public/data/indonesia_provinces_raw.geojson"
);
const provinceEnrichedPath = path.join(
  __dirname,
  "../public/data/indonesia_provinces_enriched.geojson"
);

try {
  const provinceRawData = JSON.parse(fs.readFileSync(provinceRawPath, "utf-8"));

  provinceRawData.features = provinceRawData.features.map((feature) => {
    feature.properties.carbon_stock = Math.round(getRandomNumber(1000, 15000));
    return feature;
  });

  fs.writeFileSync(
    provinceEnrichedPath,
    JSON.stringify(provinceRawData, null, 2)
  );
  console.log(`✅ Enriched province data saved to: ${provinceEnrichedPath}`);
} catch (error) {
  console.error(
    "❌ Failed to process province data. Make sure indonesia_provinces_raw.geojson exists in public/data.",
    error
  );
}

// 2. Enrich Regency Data
const regencyRawPath = path.join(
  __dirname,
  "../public/data/indonesia_regencies_raw.geojson"
);
const regencyEnrichedPath = path.join(
  __dirname,
  "../public/data/indonesia_regencies_enriched.geojson"
);

try {
  const regencyRawData = JSON.parse(fs.readFileSync(regencyRawPath, "utf-8"));

  regencyRawData.features = regencyRawData.features.map((feature) => {
    const regencyName = feature.properties.Kabupaten || "";
    const isCoastal =
      regencyName.toLowerCase().includes("pesisir") ||
      regencyName.toLowerCase().includes("pantai") ||
      regencyName.toLowerCase().includes("kepulauan") ||
      regencyName.toLowerCase().includes("maritim");

    const green_score = getRandomNumber(0.1, 0.95);
    const blue_score = isCoastal
      ? getRandomNumber(0.4, 0.9)
      : getRandomNumber(0, 0.2);

    feature.properties.green_score = parseFloat(green_score.toFixed(2));
    feature.properties.blue_score = parseFloat(blue_score.toFixed(2));
    feature.properties.trees = JSON.stringify(getDummyTrees(isCoastal));

    return feature;
  });

  fs.writeFileSync(regencyEnrichedPath, JSON.stringify(regencyRawData));
  console.log(`✅ Enriched regency data saved to: ${regencyEnrichedPath}`);
} catch (error) {
  console.error(
    "❌ Failed to process regency data. Make sure indonesia_regencies_raw.geojson exists in public/data.",
    error
  );
}

console.log("Enrichment process complete!");
