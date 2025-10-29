// components/MapComponent.tsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import Map, {
  Source,
  Layer,
  NavigationControl,
  Popup,
  MapRef,
} from "react-map-gl/maplibre";
import type { MapLayerMouseEvent } from "react-map-gl/maplibre";
import type {
  FillLayerSpecification,
  LineLayerSpecification,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { getBounds } from "geolib";
import StatisticsPanel from "./StatisticsPanel";
import TemporalDataPanel from "./TemporalDataPanel";
import OnboardingTutorial from "./OnboardingTutorial";

type FillLayer = Omit<FillLayerSpecification, "source">;
type LineLayer = Omit<LineLayerSpecification, "source">;

interface Tree {
  id: string;
  local_name: string;
  scientific_name: string;
  description: string;
}

interface PopupInfo {
  longitude: number;
  latitude: number;
  trees: Tree[];
}

// Layer styles
const provinceLayerStyle: FillLayer = {
  id: "provinces-fill",
  type: "fill",
  paint: {
    "fill-color": [
      "interpolate",
      ["linear"],
      ["get", "carbon_stock"],
      1000,
      "#ffffcc",
      5000,
      "#a1dab4",
      9000,
      "#41b6c4",
      15000,
      "#225ea8",
    ],
    "fill-opacity": 0.7,
  },
};

const provinceOutlineLayerStyle: LineLayer = {
  id: "provinces-outline",
  type: "line",
  paint: {
    "line-color": "#FFFFFF",
    "line-width": 1,
  },
};

const provinceHighlightLayerStyle: LineLayer = {
  id: "provinces-highlight",
  type: "line",
  paint: {
    "line-color": "#000000",
    "line-width": 2.5,
  },
};

// Dynamic heatmap layer styles based on selected year
const getGreenHeatmapLayerStyle = (year: number): FillLayer => ({
  id: "green-heatmap",
  type: "fill",
  paint: {
    "fill-color": [
      "interpolate",
      ["linear"],
      ["get", `green_score_${year}`],
      0,
      "rgba(255, 255, 0, 0)",
      0.5,
      "rgba(168, 222, 125, 0.6)",
      1,
      "rgba(0, 100, 0, 0.8)",
    ],
    "fill-opacity": 0.8,
  },
});

const getBlueHeatmapLayerStyle = (year: number): FillLayer => ({
  id: "blue-heatmap",
  type: "fill",
  paint: {
    "fill-color": [
      "interpolate",
      ["linear"],
      ["get", `blue_score_${year}`],
      0,
      "rgba(0, 0, 255, 0)",
      0.5,
      "rgba(115, 178, 255, 0.6)",
      1,
      "rgba(0, 0, 139, 0.8)",
    ],
    "fill-opacity": 0.8,
  },
});

// Restoration layer style for 2025
const restorationLayerStyle: FillLayer = {
  id: "restoration-layer",
  type: "fill",
  paint: {
    "fill-color": [
      "interpolate",
      ["linear"],
      ["get", "restoration_potential"],
      0,
      "rgba(255, 193, 7, 0)",
      5000,
      "rgba(255, 193, 7, 0.3)",
      15000,
      "rgba(255, 152, 0, 0.4)",
      30000,
      "rgba(255, 87, 34, 0.5)",
    ],
    "fill-opacity": 0.5,
  },
};

const restorationOutlineLayerStyle: LineLayer = {
  id: "restoration-outline",
  type: "line",
  paint: {
    "line-color": "#FF6F00",
    "line-width": 1.5,
    "line-dasharray": [2, 2],
  },
};

const MapComponent = () => {
  const mapRef = useRef<MapRef>(null);
  const [activeLayer, setActiveLayer] = useState<"none" | "green" | "blue">(
    "none"
  );
  const [showRestorationLayer, setShowRestorationLayer] =
    useState<boolean>(false);
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const [activeTemporalTab, setActiveTemporalTab] = useState<"green" | "blue">(
    "green"
  );
  const [activePanelTab, setActivePanelTab] = useState<
    "temporal" | "restoration"
  >("restoration");
  const [popupInfo, setPopupInfo] = useState<PopupInfo | null>(null);
  const [treeData, setTreeData] = useState<Tree[]>([]);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [hoveredProvinceId, setHoveredProvinceId] = useState<
    string | number | null
  >(null);
  const [isPanelVisible, setIsPanelVisible] = useState<boolean>(true);
  const [isLegendVisible, setIsLegendVisible] = useState<boolean>(true);
  const [isStatsVisible, setIsStatsVisible] = useState<boolean>(false);
  const [isNationalDataVisible, setIsNationalDataVisible] =
    useState<boolean>(false);
  const [activeStatsTab, setActiveStatsTab] = useState<
    "statistics" | "temporal"
  >("statistics");
  const [showExportMenu, setShowExportMenu] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportStatus, setExportStatus] = useState<{
    show: boolean;
    message: string;
    type: "success" | "error" | "info";
  }>({ show: false, message: "", type: "info" });

  const [isLoadingMap, setIsLoadingMap] = useState<boolean>(true);
  const [isLoadingTrees, setIsLoadingTrees] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Onboarding tutorial state
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [mapReady, setMapReady] = useState<boolean>(false);

  const mapStyle = `https://api.maptiler.com/maps/streets-v2/style.json?key=${process.env.NEXT_PUBLIC_MAPTILER_KEY}`;

  // Check if user has seen the tutorial before - only show after map is ready
  useEffect(() => {
    if (mapReady) {
      const hasSeenTutorial = localStorage.getItem(
        "geoai-carbon-tutorial-seen"
      );
      if (!hasSeenTutorial) {
        // Add slight delay to ensure all UI elements are rendered
        setTimeout(() => {
          setShowTutorial(true);
        }, 500);
      }
    }
  }, [mapReady]);

  const handleTutorialComplete = () => {
    localStorage.setItem("geoai-carbon-tutorial-seen", "true");
    setShowTutorial(false);
  };

  useEffect(() => {
    setIsLoadingTrees(true);
    fetch("/data/trees.json")
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memuat data pohon");
        return res.json();
      })
      .then((data) => {
        setTreeData(data);
        setIsLoadingTrees(false);
      })
      .catch((err) => {
        console.error("Error loading trees:", err);
        setError("Gagal memuat data rekomendasi pohon");
        setIsLoadingTrees(false);
      });
  }, []);

  // Force map layer update when year changes
  useEffect(() => {
    if (mapRef.current) {
      const map = mapRef.current.getMap();

      // Update province-level layers (when a province is selected)
      if (selectedProvince && activeLayer !== "none") {
        if (map.getLayer("green-heatmap")) {
          map.setPaintProperty("green-heatmap", "fill-color", [
            "interpolate",
            ["linear"],
            ["get", `green_score_${selectedYear}`],
            0,
            "rgba(255, 255, 0, 0)",
            0.5,
            "rgba(168, 222, 125, 0.6)",
            1,
            "rgba(0, 100, 0, 0.8)",
          ]);
        }

        if (map.getLayer("blue-heatmap")) {
          map.setPaintProperty("blue-heatmap", "fill-color", [
            "interpolate",
            ["linear"],
            ["get", `blue_score_${selectedYear}`],
            0,
            "rgba(0, 0, 255, 0)",
            0.5,
            "rgba(115, 178, 255, 0.6)",
            1,
            "rgba(0, 0, 139, 0.8)",
          ]);
        }

        console.log(`✅ Updated province heatmap to year ${selectedYear}`);
      }

      // Update national-level layers (when viewing Indonesia data)
      if (!selectedProvince && isNationalDataVisible) {
        if (map.getLayer("national-green-heatmap")) {
          map.setPaintProperty("national-green-heatmap", "fill-color", [
            "interpolate",
            ["linear"],
            ["get", `green_score_${selectedYear}`],
            0,
            "rgba(255, 255, 0, 0)",
            0.5,
            "rgba(168, 222, 125, 0.6)",
            1,
            "rgba(0, 100, 0, 0.8)",
          ]);
        }

        if (map.getLayer("national-blue-heatmap")) {
          map.setPaintProperty("national-blue-heatmap", "fill-color", [
            "interpolate",
            ["linear"],
            ["get", `blue_score_${selectedYear}`],
            0,
            "rgba(0, 0, 255, 0)",
            0.5,
            "rgba(115, 178, 255, 0.6)",
            1,
            "rgba(0, 0, 139, 0.8)",
          ]);
        }

        console.log(`✅ Updated national heatmap to year ${selectedYear}`);
      }

      // Trigger repaint
      map.triggerRepaint();
    }
  }, [
    selectedYear,
    selectedProvince,
    activeLayer,
    isNationalDataVisible,
    activeTemporalTab,
  ]);

  const onMapClick = (event: MapLayerMouseEvent) => {
    const features = event.features;
    if (!features || features.length === 0) return;

    // Prioritize heatmap layer over province layer
    const heatmapFeature = features.find(
      (f) => f.layer.id === "green-heatmap" || f.layer.id === "blue-heatmap"
    );

    if (heatmapFeature) {
      if (isLoadingTrees) return;

      try {
        const treeIds = JSON.parse(heatmapFeature.properties?.trees || "[]");
        const recommendedTrees = treeData.filter((tree) =>
          treeIds.includes(tree.id)
        );

        if (recommendedTrees.length > 0) {
          setPopupInfo({
            longitude: event.lngLat.lng,
            latitude: event.lngLat.lat,
            trees: recommendedTrees,
          });
        } else {
          setPopupInfo(null);
        }
      } catch (e) {
        console.error("Failed to parse tree data:", e);
        setPopupInfo(null);
      }
      return;
    }

    // Handle province click
    const provinceFeature = features.find(
      (f) => f.layer.id === "provinces-fill"
    );

    if (provinceFeature) {
      const provinceName = provinceFeature.properties?.PROVINSI;
      if (!provinceName) return;

      setSelectedProvince(provinceName);
      setIsNationalDataVisible(false); // Close national panel when province is selected
      setShowRestorationLayer(false); // Hide restoration layer when zooming to province

      const geom = provinceFeature.geometry as
        | GeoJSON.Polygon
        | GeoJSON.MultiPolygon;

      // Collect all coordinates from all polygons
      let allCoordinates: number[][] = [];

      if (geom.type === "Polygon") {
        allCoordinates = geom.coordinates[0];
      } else if (geom.type === "MultiPolygon") {
        geom.coordinates.forEach((polygon) => {
          allCoordinates = allCoordinates.concat(polygon[0]);
        });
      }

      const bounds = getBounds(
        allCoordinates.map((c: number[]) => ({
          latitude: c[1],
          longitude: c[0],
        }))
      );

      mapRef.current?.fitBounds(
        [
          [bounds.minLng, bounds.minLat],
          [bounds.maxLng, bounds.maxLat],
        ],
        { padding: 40, duration: 1000 }
      );
    }
  };

  const handleResetView = () => {
    setSelectedProvince(null);
    setPopupInfo(null);
    setActiveLayer("none");
    setIsNationalDataVisible(false);
    // Keep restoration layer state as is - let user control it
    mapRef.current?.flyTo({ center: [118, -2], zoom: 4.5, duration: 1500 });
  };

  const handleExportMapImage = () => {
    if (!mapRef.current) return;

    setIsExporting(true);
    setExportStatus({ show: true, message: "Memproses peta...", type: "info" });

    const map = mapRef.current.getMap();

    // Wait for all map tiles to load before export
    map.once("idle", () => {
      try {
        const canvas = map.getCanvas();
        const dataURL = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        const fileName = selectedProvince
          ? `${selectedProvince.replace(/\s+/g, "_")}_carbon_map.png`
          : "indonesia_carbon_map.png";

        link.href = dataURL;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setExportStatus({
          show: true,
          message: `Peta berhasil diunduh sebagai ${fileName}`,
          type: "success",
        });
      } catch (err) {
        console.error("Error exporting map:", err);
        setExportStatus({
          show: true,
          message: "Gagal mengunduh peta. Silakan coba lagi.",
          type: "error",
        });
      } finally {
        setIsExporting(false);
        setTimeout(
          () => setExportStatus({ show: false, message: "", type: "info" }),
          3000
        );
      }
    });

    setShowExportMenu(false);
  };

  const handleExportProvinceData = async () => {
    if (!selectedProvince) return;

    setIsExporting(true);
    setExportStatus({
      show: true,
      message: "Mengunduh data GeoJSON...",
      type: "info",
    });

    try {
      const response = await fetch(
        "/data/indonesia_regencies_enriched.geojson"
      );

      if (!response.ok) throw new Error("Gagal memuat data");

      const data = await response.json();

      const provinceFeatures = data.features.filter(
        (f: any) => f.properties.WADMPR === selectedProvince
      );

      const exportData = {
        type: "FeatureCollection",
        metadata: {
          province: selectedProvince,
          layer: activeLayer,
          exportDate: new Date().toISOString(),
          totalFeatures: provinceFeatures.length,
        },
        features: provinceFeatures,
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: "application/geo+json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const fileName = `${selectedProvince.replace(
        /\s+/g,
        "_"
      )}_${activeLayer}_geojson.json`;

      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setExportStatus({
        show: true,
        message: `Data GeoJSON berhasil diunduh (${provinceFeatures.length} features)`,
        type: "success",
      });
    } catch (err) {
      console.error("Error exporting data:", err);
      setExportStatus({
        show: true,
        message: "Gagal mengekspor data. Silakan coba lagi.",
        type: "error",
      });
    } finally {
      setIsExporting(false);
      setTimeout(
        () => setExportStatus({ show: false, message: "", type: "info" }),
        3000
      );
    }

    setShowExportMenu(false);
  };

  const onMapMouseMove = (event: MapLayerMouseEvent) => {
    if (event.features && event.features.length > 0) {
      const feature = event.features.find(
        (f) => f.layer.id === "provinces-fill"
      );
      if (feature) {
        setHoveredProvinceId(feature.id || null);
      } else {
        setHoveredProvinceId(null);
      }
    } else {
      setHoveredProvinceId(null);
    }
  };

  const onMapMouseLeave = () => {
    setHoveredProvinceId(null);
  };

  const handleMapLoad = () => {
    setIsLoadingMap(false);
    setMapReady(true);
  };

  const handleMapError = (evt: any) => {
    console.error("Map error:", evt);
    setError("Gagal memuat peta. Periksa koneksi internet Anda.");
    setIsLoadingMap(false);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-linear-to-br from-slate-50 to-slate-100">
      {/* Onboarding Tutorial */}
      {showTutorial && (
        <OnboardingTutorial onComplete={handleTutorialComplete} />
      )}

      {/* Export Status Toast */}
      {exportStatus.show && (
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-50 max-w-md animate-fadeIn">
          <div
            className={`backdrop-blur-lg rounded-xl p-4 shadow-lg border ${
              exportStatus.type === "success"
                ? "bg-green-50/95 border-green-200"
                : exportStatus.type === "error"
                ? "bg-red-50/95 border-red-200"
                : "bg-blue-50/95 border-blue-200"
            }`}
          >
            <div className="flex items-start gap-3">
              {exportStatus.type === "success" && (
                <svg
                  className="w-6 h-6 text-green-600 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              )}
              {exportStatus.type === "error" && (
                <svg
                  className="w-6 h-6 text-red-600 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              )}
              {exportStatus.type === "info" && (
                <div className="w-6 h-6 shrink-0">
                  <div className="w-5 h-5 border-3 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                </div>
              )}
              <div className="flex-1">
                <p
                  className={`text-sm font-medium ${
                    exportStatus.type === "success"
                      ? "text-green-800"
                      : exportStatus.type === "error"
                      ? "text-red-800"
                      : "text-blue-800"
                  }`}
                >
                  {exportStatus.message}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isLoadingMap && (
        <div className="absolute inset-0 z-50 bg-linear-to-br from-slate-50 to-slate-100 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 mb-4 mx-auto">
              <div className="w-16 h-16 border-4 border-green-200 border-t-green-600 rounded-full animate-spin"></div>
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              Memuat Peta...
            </h3>
            <p className="text-sm text-gray-600">Mohon tunggu sebentar</p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && !isLoadingMap && (
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-50 max-w-md">
          <div className="backdrop-blur-lg bg-red-50/95 border border-red-200 rounded-xl p-4 shadow-lg">
            <div className="flex items-start gap-3">
              <svg
                className="w-6 h-6 text-red-600 shrink-0 mt-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div className="flex-1">
                <h4 className="font-semibold text-red-800 mb-1">
                  Terjadi Kesalahan
                </h4>
                <p className="text-sm text-red-700">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-red-600 hover:text-red-800 transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toggle Panel Button */}
      <button
        onClick={() => setIsPanelVisible(!isPanelVisible)}
        className="absolute top-6 left-6 z-20 backdrop-blur-lg bg-white/90 w-12 h-12 flex items-center justify-center rounded-xl border border-white/20 transition-all duration-300 group"
        title={isPanelVisible ? "Sembunyikan Panel" : "Tampilkan Panel"}
      >
        <svg
          className={`w-5 h-5 text-gray-700 transition-transform duration-300 ${
            isPanelVisible ? "rotate-0" : "rotate-180"
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          {isPanelVisible ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 5l7 7-7 7M5 5l7 7-7 7"
            />
          )}
        </svg>
      </button>

      {/* Main Control Panel */}
      <div
        className={`absolute top-6 left-24 z-10 backdrop-blur-lg bg-white/90 p-6 rounded-2xl shadow-2xl border border-white/20 max-w-sm overflow-y-auto custom-scrollbar transition-all duration-500 ease-in-out ${
          showRestorationLayer || isNationalDataVisible
            ? "max-h-[calc(100vh-3rem)]"
            : selectedProvince
            ? "max-h-[calc(100vh-8rem)]"
            : "max-h-[calc(100vh-16rem)]"
        } ${
          isPanelVisible
            ? "opacity-100 translate-x-0"
            : "opacity-0 -translate-x-full"
        }`}
        style={{ pointerEvents: isPanelVisible ? "auto" : "none" }}
      >
        {selectedProvince ? (
          <div className="space-y-4">
            {/* Header */}
            <div className="border-b border-gray-200 pb-3">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Analisis Provinsi
                </span>
              </div>
              <h3 className="font-bold text-2xl text-gray-800 leading-tight">
                {selectedProvince}
              </h3>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-600 leading-relaxed">
              Pilih layer untuk melihat potensi restorasi karbon di wilayah ini.
            </p>

            {/* Layer Selection Buttons */}
            <div className="flex flex-col gap-3" data-tour="layer-buttons">
              <button
                onClick={() => setActiveLayer("green")}
                className={`group relative px-5 py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] ${
                  activeLayer === "green"
                    ? "bg-linear-to-r from-green-600 to-green-500 text-white shadow-lg shadow-green-500/50"
                    : "bg-gray-100 text-gray-700 hover:bg-green-50 hover:text-green-700 border-2 border-transparent hover:border-green-200"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                      />
                    </svg>
                    Green Carbon Suitability
                  </span>
                  {activeLayer === "green" && (
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
              </button>

              <button
                onClick={() => setActiveLayer("blue")}
                className={`group relative px-5 py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] ${
                  activeLayer === "blue"
                    ? "bg-linear-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/50"
                    : "bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-blue-700 border-2 border-transparent hover:border-blue-200"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5"
                      />
                    </svg>
                    Blue Carbon Suitability
                  </span>
                  {activeLayer === "blue" && (
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
              </button>

              {/* Statistics Button */}
              {activeLayer !== "none" && (
                <button
                  data-tour="stats-button"
                  onClick={() => setIsStatsVisible(!isStatsVisible)}
                  className={`px-5 py-3 rounded-xl font-semibold text-sm transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 ${
                    isStatsVisible
                      ? "bg-linear-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-500/50"
                      : "bg-gray-100 text-gray-700 hover:bg-purple-50 hover:text-purple-700 border-2 border-transparent hover:border-purple-200"
                  }`}
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                  {isStatsVisible ? "Sembunyikan Statistik" : "Lihat Statistik"}
                </button>
              )}

              {/* Reset Button */}
              <button
                data-tour="reset-button"
                onClick={handleResetView}
                className="mt-2 px-5 py-3 rounded-xl font-semibold text-sm bg-linear-to-r from-red-500 to-pink-500 text-white hover:from-red-600 hover:to-pink-600 shadow-lg shadow-red-500/30 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 17l-5-5m0 0l5-5m-5 5h12"
                  />
                </svg>
                Kembali ke Peta Nasional
              </button>

              {/* Export Data Button */}
              <div className="relative mt-3" data-tour="export-button">
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  disabled={isExporting}
                  className={`w-full px-5 py-3 rounded-xl font-semibold text-sm transition-all duration-300 transform flex items-center justify-center gap-2 ${
                    isExporting
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-linear-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 shadow-lg shadow-amber-500/30 hover:scale-[1.02] active:scale-[0.98]"
                  }`}
                >
                  {isExporting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Mengunduh...
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                        />
                      </svg>
                      Ekspor Data
                    </>
                  )}
                </button>

                {/* Export Menu Dropdown */}
                {showExportMenu && !isExporting && (
                  <div
                    className="absolute top-full left-0 right-0 mt-2 backdrop-blur-lg bg-white/95 rounded-xl shadow-xl border border-white/20 overflow-hidden animate-fadeIn"
                    style={{ zIndex: 10003 }}
                  >
                    <button
                      onClick={handleExportMapImage}
                      disabled={isExporting}
                      className="w-full px-4 py-3 text-left text-sm font-medium text-gray-700 hover:bg-green-50 transition-colors flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <svg
                        className="w-5 h-5 text-green-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      <div>
                        <div className="font-semibold">Ekspor Peta (PNG)</div>
                        <div className="text-xs text-gray-500">
                          Simpan tampilan peta sebagai gambar
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={handleExportProvinceData}
                      disabled={isExporting}
                      className="w-full px-4 py-3 text-left text-sm font-medium text-gray-700 hover:bg-blue-50 transition-colors flex items-center gap-3 border-t border-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <svg
                        className="w-5 h-5 text-blue-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      <div>
                        <div className="font-semibold">Ekspor Data GeoJSON</div>
                        <div className="text-xs text-gray-500">
                          Download data provinsi lengkap
                        </div>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Logo/Icon */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-linear-to-br from-green-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                <svg
                  className="w-7 h-7 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-2xl text-gray-800 leading-tight">
                  GeoAI Carbon
                </h3>
                <p className="text-xs text-gray-500 font-medium">
                  Restoration Map
                </p>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-linear-to-r from-transparent via-gray-300 to-transparent"></div>

            {/* Panduan Button - Moved to top */}
            <button
              onClick={() => setShowTutorial(true)}
              className="w-full px-3 py-2 bg-white hover:bg-blue-50 text-blue-600 text-xs font-semibold rounded-lg border border-blue-200 hover:border-blue-300 transition-all duration-200 flex items-center justify-center gap-2"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Panduan Penggunaan
            </button>

            {/* Instructions */}
            <div className="bg-linear-to-br from-blue-50 to-green-50 p-4 rounded-xl border border-blue-100">
              <div className="flex items-start gap-2 mb-3">
                <svg
                  className="w-5 h-5 text-blue-600 shrink-0 mt-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                  />
                </svg>
                <p className="text-sm text-gray-700 leading-relaxed">
                  <span className="font-semibold text-gray-800">
                    Mulai Eksplorasi:
                  </span>
                  <br />
                  Pilih jenis data yang ingin Anda lihat di peta Indonesia
                </p>
              </div>

              {/* Action Buttons - Clear primary actions */}
              <div className="space-y-2">
                {/* Restoration Button */}
                <button
                  onClick={() => {
                    setShowRestorationLayer(!showRestorationLayer);
                    setIsNationalDataVisible(false); // Hide temporal when showing restoration
                  }}
                  className={`w-full px-3 py-2 text-xs font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                    showRestorationLayer
                      ? "bg-linear-to-r from-orange-500 to-amber-500 text-white"
                      : "bg-white text-orange-600 border border-orange-200 hover:bg-orange-50"
                  }`}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                    />
                  </svg>
                  {showRestorationLayer && (
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                  {showRestorationLayer ? "Sedang Aktif:" : ""} Potensi
                  Restorasi 2025
                </button>

                {/* Temporal Data Button */}
                <button
                  data-tour="national-button"
                  onClick={() => {
                    setIsNationalDataVisible(!isNationalDataVisible);
                    setShowRestorationLayer(false); // Hide restoration when showing temporal
                  }}
                  className={`w-full px-3 py-2 text-xs font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                    isNationalDataVisible
                      ? "bg-linear-to-r from-blue-500 to-cyan-500 text-white"
                      : "bg-white text-blue-600 border border-blue-200 hover:bg-blue-50"
                  }`}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                  {isNationalDataVisible && (
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                  {isNationalDataVisible ? "Sedang Aktif:" : ""} Data Temporal
                  (2021-2025)
                </button>

                {/* Province Analysis Hint */}
                <div className="mt-3 p-2 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-start justify-center gap-1.5">
                    <svg
                      className="w-4 h-4 text-gray-600 shrink-0 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="text-xs text-gray-600">
                      <span className="font-semibold">Analisis Detail:</span>{" "}
                      Klik provinsi untuk melihat data kabupaten
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-green-50 p-2 rounded-lg border border-green-100">
                <div className="flex items-center gap-1.5 font-semibold text-green-700 mb-1">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                    />
                  </svg>
                  Green Carbon
                </div>
                <div className="text-green-600 text-xs">Restorasi Hutan</div>
              </div>
              <div className="bg-blue-50 p-2 rounded-lg border border-blue-100">
                <div className="flex items-center gap-1.5 font-semibold text-blue-700 mb-1">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5"
                    />
                  </svg>
                  Blue Carbon
                </div>
                <div className="text-blue-600 text-xs">Ekosistem Pesisir</div>
              </div>
            </div>

            {/* Restoration Info */}
            {showRestorationLayer && (
              <div className="bg-linear-to-br from-orange-50 to-amber-50 p-3 rounded-xl border border-orange-200 animate-fadeIn">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-white"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <h4 className="font-bold text-sm text-orange-800">
                    Area Restorasi Aktif
                  </h4>
                </div>
                <p className="text-xs text-orange-700 leading-relaxed">
                  Layer ini menampilkan potensi restorasi karbon untuk tahun
                  2025 di seluruh Indonesia (38 provinsi).
                </p>
              </div>
            )}

            {/* Temporal Data Controls - Inline when active */}
            {isNationalDataVisible && (
              <div className="bg-linear-to-br from-blue-50 to-cyan-50 p-3 rounded-xl border border-blue-200 animate-fadeIn space-y-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center shrink-0">
                    <svg
                      className="w-3.5 h-3.5 text-white"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-blue-800">
                      Data Temporal Aktif
                    </h4>
                    <p className="text-xs text-blue-600">518 kabupaten</p>
                  </div>
                </div>

                {/* Carbon Type Selector */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1.5 block">
                    Jenis Carbon:
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setActiveTemporalTab("green")}
                      className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                        activeTemporalTab === "green"
                          ? "bg-green-500 text-white shadow"
                          : "bg-white text-green-600 border border-green-200"
                      }`}
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                        />
                      </svg>
                      Green
                    </button>
                    <button
                      onClick={() => setActiveTemporalTab("blue")}
                      className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                        activeTemporalTab === "blue"
                          ? "bg-blue-500 text-white shadow"
                          : "bg-white text-blue-600 border border-blue-200"
                      }`}
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5"
                        />
                      </svg>
                      Blue
                    </button>
                  </div>
                </div>

                {/* Year Selector */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1.5 block">
                    Pilih Tahun:
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[2021, 2022, 2023, 2024, 2025].map((year) => (
                      <button
                        key={year}
                        onClick={() => setSelectedYear(year)}
                        className={`px-2 py-1.5 text-xs font-bold rounded-lg transition-all ${
                          selectedYear === year
                            ? "bg-linear-to-r from-blue-500 to-cyan-500 text-white shadow-md"
                            : "bg-white text-gray-600 border border-gray-200 hover:border-blue-300"
                        }`}
                      >
                        {year}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Statistics Panel - Right Side */}
      {selectedProvince && activeLayer !== "none" && isStatsVisible && (
        <div
          className="statistics-panel absolute top-24 right-6 backdrop-blur-lg bg-white/95 p-6 rounded-2xl shadow-2xl border border-white/20 w-96 max-h-[calc(100vh-8rem)] overflow-y-auto custom-scrollbar transition-all duration-500 animate-fadeIn"
          style={{ zIndex: 10001 }}
        >
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200">
            <div>
              <h3 className="font-bold text-lg text-gray-800">
                {activeStatsTab === "statistics"
                  ? "Statistik & Analisis"
                  : "Data Temporal & Restorasi"}
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {selectedProvince} •{" "}
                {activeLayer === "green" ? "Green" : "Blue"} Carbon
              </p>
            </div>
            <button
              onClick={() => setIsStatsVisible(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg
                className="w-5 h-5 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-2 mb-4 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setActiveStatsTab("statistics")}
              className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 ${
                activeStatsTab === "statistics"
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
              Statistik
            </button>
            <button
              onClick={() => setActiveStatsTab("temporal")}
              className={`flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 ${
                activeStatsTab === "temporal"
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                />
              </svg>
              Temporal
            </button>
          </div>

          {/* Content */}
          {activeStatsTab === "statistics" ? (
            <StatisticsPanel
              provinceName={selectedProvince}
              activeLayer={activeLayer}
            />
          ) : (
            <TemporalDataPanel
              provinceName={selectedProvince}
              selectedYear={selectedYear}
              activeLayer={activeLayer}
              onYearChange={(year) => {
                setSelectedYear(year);
                setActiveStatsTab("temporal");
              }}
            />
          )}
        </div>
      )}

      {/* Toggle Legend Button - Position changes based on active panels */}
      <button
        onClick={() => setIsLegendVisible(!isLegendVisible)}
        className={`absolute z-20 backdrop-blur-lg bg-white/90 w-12 h-12 flex items-center justify-center rounded-xl border border-white/20 transition-all duration-300 ${
          showRestorationLayer || isNationalDataVisible
            ? "bottom-24 right-6"
            : "bottom-6 left-6"
        }`}
        title={isLegendVisible ? "Sembunyikan Legenda" : "Tampilkan Legenda"}
      >
        <svg
          className={`w-5 h-5 text-gray-700 transition-transform duration-300 ${
            isLegendVisible ? "rotate-0" : "rotate-180"
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      </button>

      {/* Legend - Carbon Stock (only show when no other layers active) */}
      {!selectedProvince &&
        !showRestorationLayer &&
        !isNationalDataVisible &&
        activeLayer === "none" &&
        isLegendVisible && (
          <div
            className="absolute bottom-6 left-24 backdrop-blur-lg bg-white/90 p-4 rounded-xl shadow-lg border border-white/20 transition-all duration-300 ease-out"
            style={{
              zIndex: 9,
            }}
          >
            <h4 className="font-bold text-sm text-gray-800 mb-3 flex items-center gap-2">
              <svg
                className="w-4 h-4 text-green-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 0l-2 2a1 1 0 101.414 1.414L8 10.414l1.293 1.293a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              Stok Karbon (Ton/Ha)
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#ffffcc" }}
                ></div>
                <span className="text-gray-600">1,000 - 5,000</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#a1dab4" }}
                ></div>
                <span className="text-gray-600">5,000 - 9,000</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#41b6c4" }}
                ></div>
                <span className="text-gray-600">9,000 - 15,000</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#225ea8" }}
                ></div>
                <span className="text-gray-600">&gt; 15,000</span>
              </div>
            </div>
          </div>
        )}

      {/* Legend - Restoration Potential (when restoration layer is visible, but national data is NOT) */}
      {showRestorationLayer &&
        !selectedProvince &&
        !isNationalDataVisible &&
        isLegendVisible && (
          <div
            className="absolute bottom-6 right-20 backdrop-blur-lg bg-white/90 p-4 rounded-xl shadow-lg border border-white/20 transition-all duration-300 ease-out"
            style={{
              zIndex: 9,
            }}
          >
            <h4 className="font-bold text-sm text-gray-800 mb-3 flex items-center gap-2">
              <svg
                className="w-4 h-4 text-orange-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z"
                  clipRule="evenodd"
                />
              </svg>
              Potensi Restorasi 2025
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "rgba(255, 193, 7, 0.4)" }}
                ></div>
                <span className="text-gray-600">5,000 - 15,000 Ton CO₂</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "rgba(255, 152, 0, 0.6)" }}
                ></div>
                <span className="text-gray-600">15,000 - 30,000 Ton CO₂</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "rgba(255, 87, 34, 0.8)" }}
                ></div>
                <span className="text-gray-600">&gt; 30,000 Ton CO₂</span>
              </div>
            </div>
          </div>
        )}

      {/* Legend - Suitability Score */}
      {selectedProvince && activeLayer !== "none" && isLegendVisible && (
        <div
          className="absolute bottom-6 left-24 backdrop-blur-lg bg-white/90 p-4 rounded-xl shadow-lg border border-white/20 transition-all duration-300 ease-out"
          style={{
            zIndex: 9,
          }}
        >
          <h4 className="font-bold text-sm text-gray-800 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"
                clipRule="evenodd"
              />
            </svg>
            {activeLayer === "green" ? "Green Carbon" : "Blue Carbon"}{" "}
            Suitability
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-4 rounded ${
                  activeLayer === "green"
                    ? "bg-linear-to-r from-yellow-200 to-yellow-300"
                    : "bg-linear-to-r from-blue-100 to-blue-200"
                }`}
              ></div>
              <span className="text-gray-600">Rendah (0.0 - 0.3)</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-4 rounded ${
                  activeLayer === "green"
                    ? "bg-linear-to-r from-green-200 to-green-300"
                    : "bg-linear-to-r from-blue-300 to-blue-400"
                }`}
              ></div>
              <span className="text-gray-600">Sedang (0.3 - 0.7)</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-4 rounded ${
                  activeLayer === "green"
                    ? "bg-linear-to-r from-green-500 to-green-600"
                    : "bg-linear-to-r from-blue-600 to-blue-700"
                }`}
              ></div>
              <span className="text-gray-600">Tinggi (0.7 - 1.0)</span>
            </div>
          </div>
        </div>
      )}

      {/* Legend - National Heatmap (when national temporal data is visible) */}
      {!selectedProvince && isNationalDataVisible && isLegendVisible && (
        <div
          className="absolute bottom-6 right-20 backdrop-blur-lg bg-white/90 p-4 rounded-xl shadow-lg border border-white/20 transition-all duration-300 ease-out"
          style={{
            zIndex: 9,
          }}
        >
          <h4 className="font-bold text-sm text-gray-800 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"
                clipRule="evenodd"
              />
            </svg>
            {activeTemporalTab === "green" ? "Green Carbon" : "Blue Carbon"}{" "}
            Suitability - Nasional
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-4 rounded ${
                  activeTemporalTab === "green"
                    ? "bg-linear-to-r from-yellow-200 to-yellow-300"
                    : "bg-linear-to-r from-blue-100 to-blue-200"
                }`}
              ></div>
              <span className="text-gray-600">Rendah (0.0 - 0.3)</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-4 rounded ${
                  activeTemporalTab === "green"
                    ? "bg-linear-to-r from-green-200 to-green-300"
                    : "bg-linear-to-r from-blue-300 to-blue-400"
                }`}
              ></div>
              <span className="text-gray-600">Sedang (0.3 - 0.7)</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-4 rounded ${
                  activeTemporalTab === "green"
                    ? "bg-linear-to-r from-green-500 to-green-600"
                    : "bg-linear-to-r from-blue-600 to-blue-700"
                }`}
              ></div>
              <span className="text-gray-600">Tinggi (0.7 - 1.0)</span>
            </div>
          </div>
        </div>
      )}

      {/* Map Wrapper for Tour */}
      <div className="absolute inset-0 map-container">
        <Map
          ref={mapRef}
          initialViewState={{ longitude: 118, latitude: -2, zoom: 4.5 }}
          mapStyle={mapStyle}
          style={{ width: "100%", height: "100%" }}
          onClick={onMapClick}
          onMouseMove={onMapMouseMove}
          onMouseLeave={onMapMouseLeave}
          onLoad={handleMapLoad}
          onError={handleMapError}
          mapLib={import("maplibre-gl")}
          interactiveLayerIds={[
            "provinces-fill",
            "green-heatmap",
            "blue-heatmap",
            "national-green-heatmap",
            "national-blue-heatmap",
          ]}
        >
          <NavigationControl position="top-right" />

          {/* Restoration Layer - Rendered FIRST so provinces carbon layer shows on top */}
          {showRestorationLayer && !selectedProvince && (
            <Source
              id="restoration-data"
              type="geojson"
              data="/data/indonesia_provinces_enriched.geojson"
            >
              <Layer
                {...restorationLayerStyle}
                layout={{
                  visibility: "visible",
                }}
              />
              <Layer
                {...restorationOutlineLayerStyle}
                layout={{
                  visibility: "visible",
                }}
              />
            </Source>
          )}

          <Source
            id="provinces-data"
            type="geojson"
            data="/data/indonesia_provinces_enriched.geojson"
            generateId={true}
          >
            <Layer {...provinceLayerStyle} />
            <Layer {...provinceOutlineLayerStyle} />
            {hoveredProvinceId && (
              <Layer
                {...provinceHighlightLayerStyle}
                filter={["==", ["id"], hoveredProvinceId]}
              />
            )}
          </Source>

          {/* National-level Heatmap - Show all regencies when viewing national data */}
          {!selectedProvince && isNationalDataVisible && (
            <Source
              id="national-heatmap-data"
              type="geojson"
              data="/data/indonesia_regencies_enriched.geojson"
            >
              <Layer
                {...getGreenHeatmapLayerStyle(selectedYear)}
                id="national-green-heatmap"
                layout={{
                  visibility:
                    activeTemporalTab === "green" ? "visible" : "none",
                }}
              />
              <Layer
                {...getBlueHeatmapLayerStyle(selectedYear)}
                id="national-blue-heatmap"
                layout={{
                  visibility: activeTemporalTab === "blue" ? "visible" : "none",
                }}
              />
            </Source>
          )}

          {/* Province-level Heatmap - Show only selected province regencies */}
          {selectedProvince && (
            <Source
              id="regencies-data"
              type="geojson"
              data="/data/indonesia_regencies_enriched.geojson"
            >
              <Layer
                {...getGreenHeatmapLayerStyle(selectedYear)}
                layout={{
                  visibility: activeLayer === "green" ? "visible" : "none",
                }}
                filter={["==", "WADMPR", selectedProvince]}
              />
              <Layer
                {...getBlueHeatmapLayerStyle(selectedYear)}
                layout={{
                  visibility: activeLayer === "blue" ? "visible" : "none",
                }}
                filter={["==", "WADMPR", selectedProvince]}
              />
            </Source>
          )}

          {popupInfo && (
            <Popup
              longitude={popupInfo.longitude}
              latitude={popupInfo.latitude}
              onClose={() => setPopupInfo(null)}
              closeOnClick={false}
              anchor="bottom"
              className="custom-popup"
            >
              <div className="p-4 max-w-sm bg-white rounded-lg shadow-xl">
                {/* Header */}
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-200">
                  <div className="w-8 h-8 bg-linear-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center">
                    <svg
                      className="w-5 h-5 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-base text-gray-800">
                      Rekomendasi Spesies
                    </h4>
                    <p className="text-xs text-gray-500">
                      Pohon yang cocok untuk area ini
                    </p>
                  </div>
                </div>

                {/* Tree List */}
                <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
                  {popupInfo.trees.map((tree, index) => (
                    <div
                      key={tree.id}
                      className="group p-3 bg-linear-to-br from-gray-50 to-white rounded-lg border border-gray-200 hover:border-green-300 hover:shadow-md transition-all duration-300"
                    >
                      <div className="flex items-start gap-2">
                        <div className="shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xs font-bold">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-sm text-gray-800 group-hover:text-green-700 transition-colors">
                            {tree.local_name}
                          </p>
                          <p className="text-xs italic text-gray-500 mt-0.5">
                            {tree.scientific_name}
                          </p>
                          <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                            {tree.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Popup>
          )}
        </Map>
      </div>
    </div>
  );
};

export default MapComponent;
