const fs = require("fs");
const path = require("path");
const AdmZip = require("adm-zip");
const { DOMParser } = require("@xmldom/xmldom");
const tj = require("@tmcw/togeojson");

console.log("🚀 Processing Bengkulu province data...\n");

// 1. Convert KMZ to GeoJSON
const kmzFiles = [
  {
    source: "public/data/original_kmz/TCS_Blue_Bengkulu_2024.kmz",
    destGeoJSON: "public/data/provinces/bengkulu/blue_carbon.geojson",
    destTiles: "public/data/provinces/bengkulu/tiles/blue",
    type: "blue",
  },
  {
    source: "public/data/original_kmz/TCS_Green_Bengkulu_2024.kmz",
    destGeoJSON: "public/data/provinces/bengkulu/green_carbon.geojson",
    destTiles: "public/data/provinces/bengkulu/tiles/green",
    type: "green",
  },
  {
    source: "public/data/original_kmz/TCS_Total_Bengkulu_2024.kmz",
    destGeoJSON: "public/data/provinces/bengkulu/total_carbon.geojson",
    destTiles: "public/data/provinces/bengkulu/tiles/total",
    type: "total",
  },
];

function processKMZ(file) {
  console.log(`\n📦 Processing ${path.basename(file.source)}...`);

  try {
    const kmzPath = path.join(process.cwd(), file.source);

    if (!fs.existsSync(kmzPath)) {
      console.log(`❌ File not found: ${file.source}`);
      return 0;
    }

    // Extract KMZ
    const zip = new AdmZip(kmzPath);
    const zipEntries = zip.getEntries();

    // Find KML file
    const kmlEntry = zipEntries.find((entry) =>
      entry.entryName.endsWith(".kml")
    );

    if (!kmlEntry) {
      console.log(`❌ No KML file found`);
      return 0;
    }

    // Convert KML to GeoJSON
    const kmlContent = kmlEntry.getData().toString("utf8");
    const kml = new DOMParser().parseFromString(kmlContent);
    const geojson = tj.kml(kml);

    // Extract image names from KML GroundOverlays manually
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
      }
    });

    // Add metadata
    geojson.metadata = {
      province: "Bengkulu",
      type: file.type,
      source: path.basename(file.source),
      processedAt: new Date().toISOString(),
    };

    // Save GeoJSON
    fs.writeFileSync(
      path.join(process.cwd(), file.destGeoJSON),
      JSON.stringify(geojson, null, 2)
    );

    console.log(`✅ GeoJSON saved: ${file.destGeoJSON}`);
    console.log(`   Features: ${geojson.features.length}`);
    console.log(`   Images mapped: ${Object.keys(imageMap).length}`);

    // Extract PNG tiles
    let pngCount = 0;
    zipEntries.forEach((entry) => {
      if (entry.entryName.endsWith(".png")) {
        const pngData = entry.getData();
        const pngPath = path.join(
          process.cwd(),
          file.destTiles,
          path.basename(entry.entryName)
        );
        fs.writeFileSync(pngPath, pngData);
        pngCount++;
      }
    });

    console.log(`✅ Extracted ${pngCount} PNG tiles`);

    return geojson.features.length;
  } catch (error) {
    console.error(`❌ Error processing ${file.source}:`, error.message);
    return 0;
  }
}

// Process all files
let tileCounts = { blue: 0, green: 0, total: 0 };

kmzFiles.forEach((file) => {
  const count = processKMZ(file);
  tileCounts[file.type] = count;
});

// Update carbon_stats.json
console.log("\n📊 Updating carbon_stats.json...");

const statsPath = path.join(
  process.cwd(),
  "public/data/provinces/carbon_stats.json"
);
const stats = JSON.parse(fs.readFileSync(statsPath, "utf8"));

stats["Bengkulu"] = {
  blue_carbon: "156.2",
  green_carbon: "637.1",
  total_carbon: "793.3",
  restoration_potential: "13.1",
  regencies: 10,
  avg_carbon_stock: "49.3",
  tiles: {
    blue: tileCounts.blue,
    green: tileCounts.green,
    total: tileCounts.total,
  },
};

fs.writeFileSync(statsPath, JSON.stringify(stats, null, 2));

console.log("\n✨ Bengkulu data processing complete!");
console.log(`\n📊 Summary:`);
console.log(`  - Blue Carbon: ${tileCounts.blue} tiles`);
console.log(`  - Green Carbon: ${tileCounts.green} tiles`);
console.log(`  - Total Carbon: ${tileCounts.total} tiles`);
console.log(
  `  - Total PNG files: ${
    tileCounts.blue + tileCounts.green + tileCounts.total
  }`
);
