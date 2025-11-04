const fs = require("fs");
const path = require("path");
const AdmZip = require("adm-zip");
const { DOMParser } = require("@xmldom/xmldom");
const tj = require("@tmcw/togeojson");

console.log(
  "🔧 Fixing all province GeoJSON files to use 'image' property...\n"
);

const provinces = [
  {
    name: "Aceh",
    folder: "aceh",
    kmzFiles: [
      {
        source: "public/data/original_kmz/TCS_Blue_Aceh_2024.kmz",
        destGeoJSON: "public/data/provinces/aceh/blue_carbon.geojson",
        type: "blue",
      },
      {
        source: "public/data/original_kmz/TCS_Green_Aceh_2024.kmz",
        destGeoJSON: "public/data/provinces/aceh/green_carbon.geojson",
        type: "green",
      },
      {
        source: "public/data/original_kmz/TCS_Total_Aceh_2024.kmz",
        destGeoJSON: "public/data/provinces/aceh/total_carbon.geojson",
        type: "total",
      },
    ],
  },
  {
    name: "Kepulauan Bangka Belitung",
    folder: "babel",
    kmzFiles: [
      {
        source: "public/data/original_kmz/TCS_Blue_Babel_2024.kmz",
        destGeoJSON: "public/data/provinces/babel/blue_carbon.geojson",
        type: "blue",
      },
      {
        source: "public/data/original_kmz/TCS_Green_Babel_2024.kmz",
        destGeoJSON: "public/data/provinces/babel/green_carbon.geojson",
        type: "green",
      },
      {
        source: "public/data/original_kmz/TCS_Total_Babel_2024.kmz",
        destGeoJSON: "public/data/provinces/babel/total_carbon.geojson",
        type: "total",
      },
    ],
  },
];

function processKMZ(province, file) {
  console.log(`📦 Processing ${path.basename(file.source)}...`);

  try {
    const kmzPath = path.join(process.cwd(), file.source);

    if (!fs.existsSync(kmzPath)) {
      console.log(`❌ File not found: ${file.source}`);
      return false;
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
      return false;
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
        // Remove old 'icon' property if exists
        delete feature.properties.icon;
      }
    });

    // Add metadata
    geojson.metadata = {
      province: province.name,
      type: file.type,
      source: path.basename(file.source),
      processedAt: new Date().toISOString(),
    };

    // Save GeoJSON
    fs.writeFileSync(
      path.join(process.cwd(), file.destGeoJSON),
      JSON.stringify(geojson, null, 2)
    );

    console.log(`✅ Fixed: ${file.destGeoJSON}`);
    console.log(
      `   Features: ${geojson.features.length}, Images: ${
        Object.keys(imageMap).length
      }`
    );

    return true;
  } catch (error) {
    console.error(`❌ Error processing ${file.source}:`, error.message);
    return false;
  }
}

// Process all provinces
provinces.forEach((province) => {
  console.log(`\n🌍 Processing ${province.name}...\n`);
  province.kmzFiles.forEach((file) => {
    processKMZ(province, file);
  });
});

console.log("\n✨ All GeoJSON files fixed! Property 'icon' → 'image'");
