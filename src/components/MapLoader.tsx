// components/MapLoader.tsx
"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";

export default function MapLoader() {
  // Use useMemo for dynamic import
  // Language support for loader message (EN/ID)
  type Language = "en" | "id";
  const getPreferredLanguage = (): Language => {
    try {
      const saved = localStorage.getItem("language") as Language | null;
      if (saved === "en" || saved === "id") return saved;
    } catch (e) {
      // ignore
    }
    if (typeof navigator !== "undefined") {
      const nav = navigator.language || "en";
      return nav.toLowerCase().startsWith("id") ? "id" : "en";
    }
    return "en";
  };

  const language: Language =
    typeof window !== "undefined" ? getPreferredLanguage() : "en";

  const translations: Record<Language, { loadingTitle: string }> = {
    en: { loadingTitle: "Loading map..." },
    id: { loadingTitle: "Memuat peta..." },
  };

  const Map = useMemo(
    () =>
      dynamic(() => import("@/components/MapComponent"), {
        loading: () => (
          <p className="flex justify-center items-center h-screen">
            {translations[language].loadingTitle}
          </p>
        ),
        ssr: false,
      }),
    []
  );

  return (
    <>
      <Map />
    </>
  );
}
