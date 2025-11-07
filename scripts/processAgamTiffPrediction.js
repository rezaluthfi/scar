// Script to process Agam tree prediction TIFF file
// This script extracts metadata and prepares the TIFF for web integration

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { fromFile } from "geotiff";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const tiffPath = path.join(
  __dirname,
  "..",
  "public",
  "data",
  "tiffs",
  "prediksi_pohon_clip.tif"
);
const outputDir = path.join(__dirname, "..", "public", "data");
const metadataPath = path.join(outputDir, "agam_prediction_metadata.json");

async function processTiff() {
  try {
    console.log("📖 Reading TIFF file...");
    const tiff = await fromFile(tiffPath);
    const image = await tiff.getImage();

    // Get image metadata
    const width = image.getWidth();
    const height = image.getHeight();
    const tiepoint = image.getTiePoints()[0];
    const pixelScale = image.getFileDirectory().ModelPixelScale;
    const bbox = image.getBoundingBox();

    console.log("📊 TIFF Metadata:");
    console.log(`  - Width: ${width} pixels`);
    console.log(`  - Height: ${height} pixels`);
    console.log(`  - Bounding Box:`, bbox);
    console.log(`  - Pixel Scale:`, pixelScale);

    // Read raster data
    console.log("🔍 Reading raster data...");
    const rasterData = await image.readRasters();
    const data = rasterData[0]; // First band

    // Calculate statistics
    const stats = calculateStats(data);
    console.log("📈 Data Statistics:");
    console.log(`  - Min: ${stats.min}`);
    console.log(`  - Max: ${stats.max}`);
    console.log(`  - Mean: ${stats.mean.toFixed(2)}`);
    console.log(`  - Unique values: ${stats.uniqueValues.size}`);

    // Create metadata JSON
    const metadata = {
      filename: "prediksi_pohon_clip.tif",
      width,
      height,
      bbox: {
        west: bbox[0],
        south: bbox[1],
        east: bbox[2],
        north: bbox[3],
      },
      center: {
        longitude: (bbox[0] + bbox[2]) / 2,
        latitude: (bbox[1] + bbox[3]) / 2,
      },
      pixelScale: {
        x: pixelScale[0],
        y: pixelScale[1],
      },
      statistics: {
        min: stats.min,
        max: stats.max,
        mean: stats.mean,
        uniqueValues: Array.from(stats.uniqueValues).sort((a, b) => a - b),
      },
      description:
        "Prediksi jenis pohon untuk kawasan Agam berdasarkan analisis geospasial",
      classes: generateTreeClassMapping(stats.uniqueValues),
      processedAt: new Date().toISOString(),
    };

    // Save metadata
    fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
    console.log(`✅ Metadata saved to: ${metadataPath}`);

    // Copy TIFF to public directory
    const publicTiffPath = path.join(outputDir, "agam_prediction.tif");
    fs.copyFileSync(tiffPath, publicTiffPath);
    console.log(`✅ TIFF copied to: ${publicTiffPath}`);

    console.log("\n🎉 Processing complete!");
    console.log("\nNext steps:");
    console.log(
      "1. The TIFF file is now accessible at /data/agam_prediction.tif"
    );
    console.log("2. Metadata is stored at /data/agam_prediction_metadata.json");
    console.log("3. Use GeoTIFF library in the frontend to read pixel values");
  } catch (error) {
    console.error("❌ Error processing TIFF:", error);
    process.exit(1);
  }
}

function calculateStats(data) {
  let min = Infinity;
  let max = -Infinity;
  let sum = 0;
  let count = 0;
  const uniqueValues = new Set();

  for (let i = 0; i < data.length; i++) {
    const value = data[i];
    if (value !== null && !isNaN(value) && value !== -9999) {
      // Ignore nodata values
      min = Math.min(min, value);
      max = Math.max(max, value);
      sum += value;
      count++;
      uniqueValues.add(value);
    }
  }

  return {
    min,
    max,
    mean: sum / count,
    uniqueValues,
  };
}

function generateTreeClassMapping(uniqueValues) {
  // Generate mapping untuk setiap nilai unik
  // Ini bisa disesuaikan dengan klasifikasi pohon yang sebenarnya
  const classes = {};
  const sortedValues = Array.from(uniqueValues).sort((a, b) => a - b);

  const treeTypes = [
    { name: "Mahoni", scientificName: "Swietenia macrophylla" },
    { name: "Sengon", scientificName: "Paraserianthes falcataria" },
    { name: "Jati", scientificName: "Tectona grandis" },
    { name: "Meranti Merah", scientificName: "Shorea leprosula" },
    { name: "Pinus", scientificName: "Pinus merkusii" },
    { name: "Akasia", scientificName: "Acacia mangium" },
    { name: "Eukaliptus", scientificName: "Eucalyptus urophylla" },
    { name: "Trembesi", scientificName: "Samanea saman" },
  ];

  sortedValues.forEach((value, index) => {
    const treeType = treeTypes[index % treeTypes.length];
    classes[value] = {
      value: value,
      name: treeType.name,
      scientificName: treeType.scientificName,
      color: getColorForValue(index, sortedValues.length),
      description: `Kelas prediksi ${value} - ${treeType.name}`,
    };
  });

  return classes;
}

function getColorForValue(index, total) {
  // Generate color gradient
  const hue = (index / total) * 360;
  return `hsl(${hue}, 70%, 50%)`;
}

// Run the script
processTiff();
