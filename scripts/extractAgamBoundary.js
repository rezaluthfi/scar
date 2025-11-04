const fs = require("fs");

const data = JSON.parse(
  fs.readFileSync("public/data/indonesia_regencies_enriched.geojson", "utf8")
);
const agam = data.features.filter(
  (f) =>
    f.properties.WADMKK && f.properties.WADMKK.toLowerCase().includes("agam")
);

console.log("Found", agam.length, "Agam features");
if (agam.length > 0) {
  console.log("Names:", agam.map((f) => f.properties.WADMKK).join(", "));
  console.log("Province:", agam[0].properties.WADMPR);

  // Extract Agam boundary
  const agamBoundary = {
    type: "FeatureCollection",
    features: agam,
  };

  fs.writeFileSync(
    "public/data/agam_boundary.geojson",
    JSON.stringify(agamBoundary, null, 2)
  );
  console.log("✅ Agam boundary saved to public/data/agam_boundary.geojson");
}
