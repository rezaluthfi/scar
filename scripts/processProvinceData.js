const fs = require("fs");
const path = require("path");
const AdmZip = require("adm-zip");
const { DOMParser } = require("@xmldom/xmldom");
const tj = require("@tmcw/togeojson");

// Files to process
const files = [
  {
    source: "TCS_Blue_Aceh_2024.kmz",
    dest: "public/data/provinces/aceh/blue_carbon.geojson",
    type: "blue",
    province: "Aceh",
  },
  {
    source: "TCS_Green_Aceh_2024.kmz",
    dest: "public/data/provinces/aceh/green_carbon.geojson",
    type: "green",
    province: "Aceh",
  },
  {
    source: "TCS_Total_Aceh_2024.kmz",
    dest: "public/data/provinces/aceh/total_carbon.geojson",
    type: "total",
    province: "Aceh",
  },
  {
    source: "TCS_Blue_Babel_2024.kmz",
    dest: "public/data/provinces/babel/blue_carbon.geojson",
    type: "blue",
    province: "Babel",
  },
  {
    source: "TCS_Green_Babel_2024.kmz",
    dest: "public/data/provinces/babel/green_carbon.geojson",
    type: "green",
    province: "Babel",
  },
  {
    source: "TCS_Total_Babel_2024.kmz",
    dest: "public/data/provinces/babel/total_carbon.geojson",
    type: "total",
    province: "Babel",
  },
];

async function processKMZ(file) {
  console.log(`\nProcessing ${file.source}...`);

  try {
    const kmzPath = path.join(process.cwd(), file.source);

    // Check if file exists
    if (!fs.existsSync(kmzPath)) {
      console.log(`❌ File not found: ${file.source}`);
      return;
    }

    // Extract KMZ (which is a ZIP file)
    const zip = new AdmZip(kmzPath);
    const zipEntries = zip.getEntries();

    // Find the KML file
    const kmlEntry = zipEntries.find((entry) =>
      entry.entryName.endsWith(".kml")
    );

    if (!kmlEntry) {
      console.log(`❌ No KML file found in ${file.source}`);
      return;
    }

    // Extract KML content
    const kmlContent = kmlEntry.getData().toString("utf8");

    // Parse KML to GeoJSON
    const kml = new DOMParser().parseFromString(kmlContent);
    const geojson = tj.kml(kml);

    // Add metadata
    geojson.metadata = {
      province: file.province,
      type: file.type,
      source: file.source,
      processedAt: new Date().toISOString(),
    };

    // Save GeoJSON
    const destPath = path.join(process.cwd(), file.dest);
    fs.writeFileSync(destPath, JSON.stringify(geojson, null, 2));

    console.log(`✅ Converted to ${file.dest}`);
    console.log(
      `   Features: ${geojson.features ? geojson.features.length : 0}`
    );
  } catch (error) {
    console.error(`❌ Error processing ${file.source}:`, error.message);
  }
}

async function moveOriginalFiles() {
  console.log("\n📦 Moving original KMZ files...");

  const originalDir = path.join(process.cwd(), "public/data/original_kmz");
  if (!fs.existsSync(originalDir)) {
    fs.mkdirSync(originalDir, { recursive: true });
  }

  for (const file of files) {
    const sourcePath = path.join(process.cwd(), file.source);
    const destPath = path.join(originalDir, file.source);

    if (fs.existsSync(sourcePath)) {
      fs.renameSync(sourcePath, destPath);
      console.log(`✅ Moved ${file.source} to public/data/original_kmz/`);
    }
  }
}

async function main() {
  console.log("🚀 Starting province data processing...\n");

  // Process all KMZ files
  for (const file of files) {
    await processKMZ(file);
  }

  // Move original files
  await moveOriginalFiles();

  console.log("\n✨ All done!");
}

main();
