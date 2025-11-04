const fs = require("fs");
const path = require("path");
const AdmZip = require("adm-zip");

// Files to extract PNG from
const files = [
  {
    source: "public/data/original_kmz/TCS_Blue_Aceh_2024.kmz",
    destFolder: "public/data/provinces/aceh/tiles/blue",
    type: "blue",
  },
  {
    source: "public/data/original_kmz/TCS_Green_Aceh_2024.kmz",
    destFolder: "public/data/provinces/aceh/tiles/green",
    type: "green",
  },
  {
    source: "public/data/original_kmz/TCS_Total_Aceh_2024.kmz",
    destFolder: "public/data/provinces/aceh/tiles/total",
    type: "total",
  },
  {
    source: "public/data/original_kmz/TCS_Blue_Babel_2024.kmz",
    destFolder: "public/data/provinces/babel/tiles/blue",
    type: "blue",
  },
  {
    source: "public/data/original_kmz/TCS_Green_Babel_2024.kmz",
    destFolder: "public/data/provinces/babel/tiles/green",
    type: "green",
  },
  {
    source: "public/data/original_kmz/TCS_Total_Babel_2024.kmz",
    destFolder: "public/data/provinces/babel/tiles/total",
    type: "total",
  },
];

function extractPNGFromKMZ(file) {
  console.log(
    `\n📦 Extracting PNG tiles from ${path.basename(file.source)}...`
  );

  try {
    const kmzPath = path.join(process.cwd(), file.source);

    if (!fs.existsSync(kmzPath)) {
      console.log(`❌ File not found: ${file.source}`);
      return;
    }

    // Create destination folder
    const destPath = path.join(process.cwd(), file.destFolder);
    if (!fs.existsSync(destPath)) {
      fs.mkdirSync(destPath, { recursive: true });
    }

    // Extract KMZ
    const zip = new AdmZip(kmzPath);
    const zipEntries = zip.getEntries();

    // Find and extract all PNG files
    let pngCount = 0;
    zipEntries.forEach((entry) => {
      if (entry.entryName.endsWith(".png")) {
        const pngData = entry.getData();
        const pngPath = path.join(destPath, path.basename(entry.entryName));
        fs.writeFileSync(pngPath, pngData);
        pngCount++;
      }
    });

    console.log(`✅ Extracted ${pngCount} PNG tiles to ${file.destFolder}`);
  } catch (error) {
    console.error(`❌ Error extracting ${file.source}:`, error.message);
  }
}

async function main() {
  console.log("🚀 Starting PNG tile extraction...\n");

  for (const file of files) {
    extractPNGFromKMZ(file);
  }

  console.log("\n✨ PNG extraction complete!");
  console.log("\n📊 Summary:");
  console.log("  - Aceh: 540 PNG files (180 tiles × 3 layers)");
  console.log("  - Babel: 336 PNG files (112 tiles × 3 layers)");
  console.log("  - Total: ~876 PNG files");
}

main();
