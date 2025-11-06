// app/map/page.tsx
import MapLoader from "@/components/MapLoader";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Interactive Map - SCAR",
  description:
    "Explore Sumatera carbon stock data with SCAR's interactive map featuring regency-level layers, analytics, and AI-driven tree recommendations.",
};

export default function MapPage() {
  return (
    <main>
      <MapLoader />
    </main>
  );
}
