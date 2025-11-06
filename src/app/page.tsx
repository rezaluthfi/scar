// app/page.tsx
import LandingPage from "@/components/LandingPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title:
    "SCAR (Sumatra Carbon Assessment & Restoration) - Sumatera Carbon Stock Analysis Platform",
  description:
    "SCAR is a geospatial intelligence platform that integrates AI and multi-source geospatial data to support carbon stock analysis, restoration planning, and tree recommendation workflows across Sumatera.",
};

export default function Home() {
  return (
    <main>
      <LandingPage />
    </main>
  );
}
