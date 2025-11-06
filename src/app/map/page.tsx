// app/map/page.tsx
import MapLoader from "@/components/MapLoader";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Interactive Map - GeoAI Carbon",
  description:
    "Explore Sumatera carbon stock data with our interactive map featuring 154 regencies across 10 provinces with real-time analytics and tree recommendations.",
};

export default function MapPage() {
  return (
    <main>
      <MapLoader />
    </main>
  );
}
