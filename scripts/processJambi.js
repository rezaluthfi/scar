const fs = require("fs");
const path = require("path");
const AdmZip = require("adm-zip");
const { DOMParser } = require("@xmldom/xmldom");
const tj = require("@tmcw/togeojson");

console.log("🚀 Processing Jambi province data...\n");

const provinceData = {
  folder: "jambi",
  fullName: "Jambi",
  regencies: 11,
};

function processKMZ(type) {
  const source = `public/data/original_kmz/TCS_${
    type.charAt(0).toUpperCase() + type.slice(1)
  }_Jambi_2024.kmz`;
  const destGeoJSON = `public/data/provinces/${provinceData.folder}/${type}_carbon.geojson`;
  const destTiles = `public/data/provinces/${provinceData.folder}/tiles/${type}`;

  console.log(`📦 Processing ${path.basename(source)}...`);

  try {
    const kmzPath = path.join(__dirname, "..", source);

    if (!fs.existsSync(kmzPath)) {
      console.log(`❌ File not found: ${kmzPath}`);
      return 0;
    }

    // Create directories if not exist (clean existing tiles first)
    const tilesDir = path.join(__dirname, "..", destTiles);
    if (fs.existsSync(tilesDir)) {
      // Remove all existing PNG files
      const existingFiles = fs.readdirSync(tilesDir);
      existingFiles.forEach((file) => {
        if (file.endsWith(".png")) {
          fs.unlinkSync(path.join(tilesDir, file));
        }
      });
    } else {
      fs.mkdirSync(tilesDir, { recursive: true });
    }

    // Extract KMZ
    const zip = new AdmZip(kmzPath);
    const zipEntries = zip.getEntries();

    // Find KML file
    const kmlEntry = zipEntries.find((entry) =>
      entry.entryName.endsWith(".kml")
    );

    if (!kmlEntry) {
      console.log(`❌ No KML file found in ${path.basename(source)}`);
      return 0;
    }

    // Convert KML to GeoJSON
    const kmlContent = kmlEntry.getData().toString("utf8");
    const kml = new DOMParser().parseFromString(kmlContent);
    const geojson = tj.kml(kml);

    // Extract image names from KML GroundOverlays
    const groundOverlays = kml.getElementsByTagName("GroundOverlay");
    const imageMap = {};

    for (let i = 0; i < groundOverlays.length; i++) {
      const overlay = groundOverlays[i];
      const nameNode = overlay.getElementsByTagName("name")[0];
      const iconNode = overlay.getElementsByTagName("Icon")[0];
      const hrefNode = iconNode
        ? iconNode.getElementsByTagName("href")[0]
        : null;

      if (nameNode && hrefNode) {
        const name = nameNode.textContent || nameNode.nodeValue;
        const href = hrefNode.textContent || hrefNode.nodeValue;
        const imageName = path.basename(href);
        imageMap[name] = imageName;
      }
    }

    // Add image property to each feature
    geojson.features.forEach((feature) => {
      const featureName = feature.properties?.name;
      if (featureName && imageMap[featureName]) {
        feature.properties.image = imageMap[featureName];
        delete feature.properties.icon; // Remove old property
      }
    });

    // Add metadata
    geojson.metadata = {
      province: provinceData.fullName,
      type: type,
      source: path.basename(source),
      processedAt: new Date().toISOString(),
    };

    // Save GeoJSON
    const geoJsonPath = path.join(__dirname, "..", destGeoJSON);
    const geoJsonDir = path.dirname(geoJsonPath);
    if (!fs.existsSync(geoJsonDir)) {
      fs.mkdirSync(geoJsonDir, { recursive: true });
    }
    fs.writeFileSync(geoJsonPath, JSON.stringify(geojson, null, 2));

    console.log(`   ✅ GeoJSON: ${geojson.features.length} features`);

    // Extract PNG tiles
    let pngCount = 0;
    zipEntries.forEach((entry) => {
      if (entry.entryName.endsWith(".png")) {
        const pngData = entry.getData();
        const pngPath = path.join(tilesDir, path.basename(entry.entryName));
        fs.writeFileSync(pngPath, pngData);
        pngCount++;
      }
    });

    console.log(`   ✅ PNG tiles: ${pngCount} files\n`);

    return pngCount;
  } catch (error) {
    console.error(`❌ Error processing ${type}: ${error.message}\n`);
    return 0;
  }
}

// Process all three types
console.log(`\n🌍 Processing ${provinceData.fullName}...\n`);

const blue = processKMZ("blue");
const green = processKMZ("green");
const total = processKMZ("total");

// Update carbon_stats.json
console.log("\n📊 Updating carbon_stats.json...\n");

const statsPath = path.join(
  __dirname,
  "..",
  "public/data/provinces/carbon_stats.json"
);

let carbonStats = {};
if (fs.existsSync(statsPath)) {
  carbonStats = JSON.parse(fs.readFileSync(statsPath, "utf8"));
}

// Update Jambi entry with new tile counts
if (carbonStats["Jambi"]) {
  carbonStats["Jambi"].tiles = {
    blue: blue,
    green: green,
    total: total,
  };

  fs.writeFileSync(statsPath, JSON.stringify(carbonStats, null, 2));
  console.log("✅ carbon_stats.json updated!\n");
} else {
  console.log("⚠️  Jambi entry not found in carbon_stats.json\n");
}

// Summary
console.log("\n" + "=".repeat(60));
console.log("✨ JAMBI PROCESSING COMPLETE!");
console.log("=".repeat(60) + "\n");

console.log(`${provinceData.fullName}:`);
console.log(`  Blue: ${blue} tiles`);
console.log(`  Green: ${green} tiles`);
console.log(`  Total: ${total} tiles`);
console.log(`  Total PNG: ${blue + green + total} files\n`);

console.log("=".repeat(60));
console.log(`📊 TOTAL: ${blue + green + total} PNG files processed`);
console.log("=".repeat(60) + "\n");
