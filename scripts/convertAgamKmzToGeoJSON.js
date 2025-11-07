const fs = require("fs");
const path = require("path");
const AdmZip = require("adm-zip");
const { DOMParser } = require("@xmldom/xmldom");
const toGeoJSON = require("@tmcw/togeojson");

// Path to KMZ file (updated with fixed version)
const kmzPath = path.join(__dirname, "..", "Agam_KesesuaianRestorasiFix.kmz");
const outputPath = path.join(
  __dirname,
  "..",
  "public",
  "data",
  "agam_restoration.geojson"
);

try {
  console.log("Reading KMZ file...");

  // Extract KMZ (it's a ZIP file)
  const zip = new AdmZip(kmzPath);
  const zipEntries = zip.getEntries();

  // Find KML file in the archive
  let kmlEntry = null;
  zipEntries.forEach((entry) => {
    if (entry.entryName.endsWith(".kml")) {
      kmlEntry = entry;
    }
  });

  if (!kmlEntry) {
    throw new Error("No KML file found in KMZ archive");
  }

  console.log("Found KML file:", kmlEntry.entryName);

  // Extract KML content
  const kmlData = zip.readAsText(kmlEntry);

  // Parse KML to GeoJSON
  console.log("Converting KML to GeoJSON...");
  const kml = new DOMParser().parseFromString(kmlData);
  const geoJSON = toGeoJSON.kml(kml);

  // Add metadata
  geoJSON.metadata = {
    name: "Kabupaten Agam - Kesesuaian Restorasi (Data Terkoreksi)",
    source: "Agam_KesesuaianRestorasiFix.kmz",
    converted: new Date().toISOString(),
    description:
      "Data riil kesesuaian restorasi untuk Kabupaten Agam (versi terkoreksi)",
    version: "2.0-fixed",
  };

  console.log("GeoJSON features:", geoJSON.features.length);

  // Save to file
  fs.writeFileSync(outputPath, JSON.stringify(geoJSON, null, 2));

  console.log("✅ Successfully converted to:", outputPath);
  console.log("Total features:", geoJSON.features.length);

  // Print first feature for inspection
  if (geoJSON.features.length > 0) {
    console.log("\nFirst feature sample:");
    console.log("Type:", geoJSON.features[0].geometry.type);
    console.log(
      "Properties:",
      JSON.stringify(geoJSON.features[0].properties, null, 2)
    );
  }
} catch (error) {
  console.error("❌ Error:", error.message);
  process.exit(1);
}
