const fs = require("fs");
const path = require("path");
const AdmZip = require("adm-zip");

// Path to the corrected Agam KMZ file
const kmzPath = path.join(
  __dirname,
  "..",
  "public",
  "data",
  "original_kmz",
  "Agam_KesesuaianRestorasiFix.kmz"
);
const outputPath = path.join(
  __dirname,
  "..",
  "public",
  "data",
  "agam_restoration_overlay.png"
);

console.log("🚀 Extracting PNG overlay from Agam KMZ...\n");

try {
  // Check if KMZ exists
  if (!fs.existsSync(kmzPath)) {
    throw new Error(`KMZ file not found: ${kmzPath}`);
  }

  console.log("📦 Reading KMZ file...");
  const zip = new AdmZip(kmzPath);
  const zipEntries = zip.getEntries();

  // Find PNG file in the archive
  let pngEntry = null;
  zipEntries.forEach((entry) => {
    console.log(`  Found: ${entry.entryName}`);
    if (entry.entryName.endsWith(".png")) {
      pngEntry = entry;
    }
  });

  if (!pngEntry) {
    throw new Error("No PNG file found in KMZ archive");
  }

  console.log(`\n✅ Found PNG: ${pngEntry.entryName}`);

  // Extract PNG data
  const pngData = pngEntry.getData();

  // Save to output
  fs.writeFileSync(outputPath, pngData);

  console.log(`✅ PNG extracted to: ${outputPath}`);
  console.log(`📊 File size: ${(pngData.length / 1024 / 1024).toFixed(2)} MB`);
  console.log("\n🎉 Extraction complete!");
  console.log(
    "\n💡 The map will now show the updated Agam restoration overlay."
  );
} catch (error) {
  console.error("❌ Error:", error.message);
  process.exit(1);
}
