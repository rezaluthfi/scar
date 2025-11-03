// components/MapLoader.tsx
"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";

export default function MapLoader() {
  // Use useMemo for dynamic import
  const Map = useMemo(
    () =>
      dynamic(() => import("@/components/MapComponent"), {
        loading: () => (
          <p className="flex justify-center items-center h-screen">
            Memuat peta...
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
