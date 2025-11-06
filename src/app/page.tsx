// app/page.tsx
import LandingPage from "@/components/LandingPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GeoAI Carbon - Sumatera Carbon Stock Analysis Platform",
  description:
    "A comprehensive geospatial intelligence platform combining advanced AI technology with verified environmental data for carbon sequestration initiatives and forest restoration planning across Sumatera.",
};

export default function Home() {
  return (
    <main>
      <LandingPage />
    </main>
  );
}
