const fs = require("fs");
const path = require("path");

// Read CSV file
const csvPath = path.join(
  __dirname,
  "..",
  "public",
  "data",
  "legend_classes.csv"
);
const metadataPath = path.join(
  __dirname,
  "..",
  "public",
  "data",
  "agam_prediction_metadata.json"
);

console.log("📖 Reading legend_classes.csv...");
const csvContent = fs.readFileSync(csvPath, "utf-8");

// Parse CSV (skip header)
const lines = csvContent.trim().split("\n").slice(1);
const classMapping = {};

// Color palette for tree species (29 colors)
const colors = [
  "#8B4513", // Bakau - Brown
  "#CD5C5C", // Balam merah - Indian Red
  "#D2691E", // Balau Sumatera - Chocolate
  "#A0522D", // Castanopsis - Sienna
  "#2E8B57", // Cemara Laut - Sea Green
  "#20B2AA", // Gelam - Light Sea Green
  "#3CB371", // Gelam rawa - Medium Sea Green
  "#556B2F", // Geronggang - Dark Olive Green
  "#6B8E23", // Geronggang Bukit - Olive Drab
  "#708090", // Kapur - Slate Gray
  "#8B7355", // Kayu Bawang Bengkulu - Burlywood4
  "#5F9EA0", // Kelat hutan - Cadet Blue
  "#8B4726", // Keruing - Saddle Brown
  "#654321", // Keruing gunung - Dark Brown
  "#DAA520", // Ketapang Laut - Goldenrod
  "#4682B4", // Kulim - Steel Blue
  "#9ACD32", // Macaranga - Yellow Green
  "#32CD32", // Mengkudu hutan - Lime Green
  "#DC143C", // Meranti merah - Crimson
  "#B22222", // Mersawa merah - Fire Brick
  "#228B22", // Pandan Laut - Forest Green
  "#696969", // Pasang Batu - Dim Gray
  "#8FBC8F", // Petai - Dark Sea Green
  "#9370DB", // Pulai - Medium Purple
  "#8A2BE2", // Pulai rawa - Blue Violet
  "#4B0082", // Ramin - Indigo
  "#800000", // Resak - Maroon
  "#FFD700", // Sungkai - Gold
  "#FF8C00", // Terap bukit - Dark Orange
];

console.log(`\n🌳 Parsing ${lines.length} tree species classes...\n`);

lines.forEach((line, index) => {
  const [classCode, className] = line.split(";").map((s) => s.trim());

  if (classCode && className) {
    const code = parseInt(classCode);

    // Create mapping entry
    classMapping[code] = {
      value: code,
      name: className,
      scientificName: getScientificName(className),
      color: colors[index] || "#228B22", // Default to forest green
      description: getDescription(className),
    };

    console.log(
      `  ${code.toString().padStart(2, "0")} → ${className.padEnd(25)} (${
        colors[index] || "#228B22"
      })`
    );
  }
});

// Helper function to get scientific names
function getScientificName(localName) {
  const scientificNames = {
    Bakau: "Rhizophora spp.",
    "Balam merah": "Palaquium rostratum",
    "Balau Sumatera": "Shorea balangeran",
    Castanopsis: "Castanopsis spp.",
    "Cemara Laut": "Casuarina equisetifolia",
    Gelam: "Melaleuca cajuputi",
    "Gelam rawa": "Melaleuca leucadendra",
    Geronggang: "Cratoxylum spp.",
    "Geronggang Bukit": "Cratoxylum formosum",
    Kapur: "Dryobalanops spp.",
    "Kayu Bawang Bengkulu": "Durio carinatus",
    "Kelat hutan": "Eugenia spp.",
    Keruing: "Dipterocarpus spp.",
    "Keruing gunung": "Dipterocarpus grandiflorus",
    "Ketapang Laut": "Terminalia catappa",
    Kulim: "Scorodocarpus borneensis",
    Macaranga: "Macaranga spp.",
    "Mengkudu hutan": "Morinda citrifolia",
    "Meranti merah": "Shorea leprosula",
    "Mersawa merah": "Anisoptera marginata",
    "Pandan Laut": "Pandanus tectorius",
    "Pasang Batu": "Lithocarpus spp.",
    Petai: "Parkia speciosa",
    Pulai: "Alstonia scholaris",
    "Pulai rawa": "Alstonia pneumatophora",
    Ramin: "Gonystylus bancanus",
    Resak: "Vatica spp.",
    Sungkai: "Peronema canescens",
    "Terap bukit": "Artocarpus elasticus",
  };

  return scientificNames[localName] || "Species information not available";
}

// Helper function to get descriptions
function getDescription(localName) {
  const descriptions = {
    Bakau:
      "Pohon mangrove yang tumbuh di daerah pantai dan muara sungai, penting untuk ekosistem pesisir",
    "Balam merah":
      "Pohon hutan tropis penghasil getah, kayu keras untuk konstruksi",
    "Balau Sumatera":
      "Pohon meranti yang tumbuh di dataran rendah Sumatera, kayu konstruksi berkualitas",
    Castanopsis:
      "Pohon berangan hutan dengan buah mirip kastanye, habitat fauna",
    "Cemara Laut":
      "Pohon pantai tahan angin dan garam, untuk reboisasi dan penahan abrasi",
    Gelam: "Pohon penghasil minyak kayu putih, tumbuh di lahan basah",
    "Gelam rawa": "Varian gelam yang tumbuh di rawa-rawa dan lahan gambut",
    Geronggang:
      "Pohon pionir di lahan terbuka, cepat tumbuh untuk rehabilitasi lahan",
    "Geronggang Bukit": "Varian geronggang yang tumbuh di dataran tinggi",
    Kapur: "Pohon kapur Sumatera penghasil kamper, kayu berkualitas tinggi",
    "Kayu Bawang Bengkulu": "Pohon endemik Sumatera, buah dimakan satwa liar",
    "Kelat hutan": "Pohon hutan dengan buah kecil, sumber pakan burung",
    Keruing: "Pohon dipterocarp besar penghasil resin, kayu konstruksi",
    "Keruing gunung": "Varian keruing di dataran tinggi, kayu keras tahan lama",
    "Ketapang Laut": "Pohon pantai dengan kanopi lebar, peneduh alami pesisir",
    Kulim: "Pohon langka dengan kayu beraroma bawang, nilai ekonomi tinggi",
    Macaranga: "Pohon pionir cepat tumbuh, penting untuk suksesi hutan",
    "Mengkudu hutan": "Pohon noni dengan buah obat tradisional",
    "Meranti merah": "Pohon komersial utama Sumatera, kayu lapis berkualitas",
    "Mersawa merah": "Pohon hutan hujan dengan kayu keras untuk konstruksi",
    "Pandan Laut": "Pandan pantai untuk stabilisasi gumuk pasir",
    "Pasang Batu": "Pohon hutan pegunungan dengan buah mirip acorn",
    Petai: "Pohon legum dengan biji dapat dimakan, nilai ekonomi tinggi",
    Pulai: "Pohon besar penghasil getah, kayu ringan untuk kerajinan",
    "Pulai rawa": "Varian pulai yang tumbuh di lahan basah dan rawa",
    Ramin: "Pohon gambut terancam punah, dilindungi CITES",
    Resak: "Pohon resin untuk parfum dan obat tradisional",
    Sungkai: "Pohon pionir cepat tumbuh, kayu untuk furniture",
    "Terap bukit": "Pohon buah liar kerabat nangka, tumbuh di perbukitan",
  };

  return descriptions[localName] || "Informasi spesies tidak tersedia";
}

// Read existing metadata
console.log("\n📋 Reading existing metadata...");
const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf-8"));

// Update classes
metadata.classes = classMapping;
metadata.totalClasses = Object.keys(classMapping).length;
metadata.classRange = {
  min: 0,
  max: 28,
};
metadata.lastUpdated = new Date().toISOString();

// Write updated metadata
console.log("\n💾 Writing updated metadata...");
fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));

console.log("✅ Metadata updated successfully!");
console.log(`\n📊 Summary:`);
console.log(`   Total classes: ${metadata.totalClasses}`);
console.log(
  `   Class range: ${metadata.classRange.min} - ${metadata.classRange.max}`
);
console.log(`   Output: ${metadataPath}`);
console.log(
  "\n🎉 Done! You can now use the updated tree species in the map.\n"
);
