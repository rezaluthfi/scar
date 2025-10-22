// components/MapLoader.tsx
"use client"; // Ini adalah directive yang paling penting!

import dynamic from "next/dynamic";
import { useMemo } from "react";

export default function MapLoader() {
  // Kita menggunakan useMemo agar import dinamis tidak dieksekusi berulang kali
  // pada setiap render. Ini adalah praktik terbaik.
  const Map = useMemo(
    () =>
      dynamic(() => import("@/components/MapComponent"), {
        loading: () => (
          <p className="flex justify-center items-center h-screen">
            A map is loading...
          </p>
        ),
        ssr: false,
      }),
    []
  );

  return <Map />;
}
