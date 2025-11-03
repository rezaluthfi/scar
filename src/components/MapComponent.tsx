// components/MapComponent.tsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import Map, {
  Source,
  Layer,
  NavigationControl,
  ScaleControl,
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
import OnboardingTutorial from "./OnboardingTutorial";

// Interface untuk settings
interface MapSettings {
  showLabels: boolean;
  showBorders: boolean;
  darkMode: boolean;
}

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

// Layer styles - Carbon Stock dengan warna merah-kuning-hijau (traffic light)
// Disesuaikan dengan data Sumatera: 26-55 ton C/ha
const provinceLayerStyle: FillLayer = {
  id: "provinces-fill",
  type: "fill",
  paint: {
    "fill-color": [
      "interpolate",
      ["linear"],
      ["get", "carbon_stock"],
      20,
      "#DC2626", // Red - Sangat rendah (20-35): Lampung
      35,
      "#F59E0B", // Amber - Rendah (35-42): Kepri, Babel, Sumsel
      42,
      "#EAB308", // Yellow - Sedang (42-48): Jambi, Riau, Sumut
      48,
      "#84CC16", // Lime - Baik (48-52): Bengkulu, Aceh
      52,
      "#22C55E", // Green - Tinggi (52+): Sumbar
    ],
    "fill-opacity": 0.7, // Increased opacity for better visibility
  },
};

const provinceOutlineLayerStyle: LineLayer = {
  id: "provinces-outline",
  type: "line",
  paint: {
    "line-color": "#1F2937", // Dark gray for better visibility
    "line-width": 2,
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

// Dynamic heatmap layer styles
const greenHeatmapLayerStyle: FillLayer = {
  id: "green-heatmap",
  type: "fill",
  paint: {
    "fill-color": [
      "interpolate",
      ["linear"],
      ["get", "green_score"],
      0,
      "rgba(255, 255, 0, 0)",
      0.5,
      "rgba(168, 222, 125, 0.6)",
      1,
      "rgba(0, 100, 0, 0.8)",
    ],
    "fill-opacity": 0.8,
  },
};

const blueHeatmapLayerStyle: FillLayer = {
  id: "blue-heatmap",
  type: "fill",
  paint: {
    "fill-color": [
      "interpolate",
      ["linear"],
      ["get", "blue_score"],
      0,
      "rgba(0, 0, 255, 0)",
      0.5,
      "rgba(115, 178, 255, 0.6)",
      1,
      "rgba(0, 0, 139, 0.8)",
    ],
    "fill-opacity": 0.8,
  },
};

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
      7000,
      "rgba(255, 193, 7, 0.7)", // Kuning - Rendah (Sumbar, Sumsel, Bengkulu)
      15000,
      "rgba(255, 152, 0, 0.75)", // Orange - Sedang
      25000,
      "rgba(255, 87, 34, 0.8)", // Merah-Orange - Tinggi
      33000,
      "rgba(244, 67, 54, 0.85)", // Merah - Sangat Tinggi
    ],
    "fill-opacity": 0.6,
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

// Province-level Green Carbon layer style (when no province selected)
// Data range: 37-60, using original green color scale
const provinceGreenCarbonLayerStyle: FillLayer = {
  id: "province-green-carbon",
  type: "fill",
  paint: {
    "fill-color": [
      "interpolate",
      ["linear"],
      ["get", "province_green_carbon"],
      35,
      "#d4edda", // Light green - Sangat Rendah
      42,
      "#a8d5ba", // Pastel green - Rendah
      48,
      "#7bc96f", // Medium green - Sedang
      53,
      "#4caf50", // Green - Tinggi
      55,
      "#2e7d32", // Dark green - Sangat Tinggi
    ],
    "fill-opacity": 0.75,
  },
};

// Province-level Blue Carbon layer style (when no province selected)
// Data range: 34-66, using very dark blue color scale for maximum contrast with ocean
const provinceBlueCarbonLayerStyle: FillLayer = {
  id: "province-blue-carbon",
  type: "fill",
  paint: {
    "fill-color": [
      "interpolate",
      ["linear"],
      ["get", "province_blue_carbon"],
      30,
      "#2196f3", // Strong blue - Sangat Rendah (sudah cukup gelap)
      40,
      "#1976d2", // Dark blue - Rendah
      44,
      "#1565c0", // Darker blue - Sedang
      52,
      "#0d47a1", // Very dark blue - Tinggi
      63,
      "#01579b", // Extremely dark blue - Sangat Tinggi
    ],
    "fill-opacity": 0.85,
  },
};

const MapComponent = () => {
  const mapRef = useRef<MapRef>(null);
  const [activeLayer, setActiveLayer] = useState<"none" | "green" | "blue">(
    "none"
  );
  const [showRestorationLayer, setShowRestorationLayer] =
    useState<boolean>(false);
  const [showCarbonStock, setShowCarbonStock] = useState<boolean>(false); // Default: tidak tampil
  const [showProvinceGreenCarbon, setShowProvinceGreenCarbon] =
    useState<boolean>(false); // Province-level Green Carbon
  const [showProvinceBlueCarbon, setShowProvinceBlueCarbon] =
    useState<boolean>(false); // Province-level Blue Carbon
  const [activePanelTab, setActivePanelTab] =
    useState<"restoration">("restoration");
  const [popupInfo, setPopupInfo] = useState<PopupInfo | null>(null);
  const [treeData, setTreeData] = useState<Tree[]>([]);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [hoveredProvinceId, setHoveredProvinceId] = useState<
    string | number | null
  >(null);
  const [isPanelVisible, setIsPanelVisible] = useState<boolean>(true);
  const [isLegendVisible, setIsLegendVisible] = useState<boolean>(true);
  const [isStatsVisible, setIsStatsVisible] = useState<boolean>(false);
  const [activeStatsTab, setActiveStatsTab] =
    useState<"statistics">("statistics");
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

  // State untuk fitur baru
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [isToolbarVisible, setIsToolbarVisible] = useState<boolean>(true);
  const [mapSettings, setMapSettings] = useState<MapSettings>({
    showLabels: true,
    showBorders: true,
    darkMode: false,
  });
  const [shareLink, setShareLink] = useState<string>("");
  const [copySuccess, setCopySuccess] = useState<boolean>(false);
  const [mapReady, setMapReady] = useState<boolean>(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearchResults, setShowSearchResults] = useState<boolean>(false);
  const [regenciesData, setRegenciesData] = useState<any>(null);

  // Basemap state
  const [basemapStyle, setBasemapStyle] = useState<"streets" | "satellite">(
    "streets"
  );

  const mapStyles = {
    streets: `https://api.maptiler.com/maps/streets-v2/style.json?key=${process.env.NEXT_PUBLIC_MAPTILER_KEY}`,
    satellite: `https://api.maptiler.com/maps/hybrid/style.json?key=${process.env.NEXT_PUBLIC_MAPTILER_KEY}`,
    streetsDark: `https://api.maptiler.com/maps/streets-v2-dark/style.json?key=${process.env.NEXT_PUBLIC_MAPTILER_KEY}`,
  };

  // Determine map style based on basemap and dark mode settings
  const mapStyle =
    mapSettings.darkMode && basemapStyle === "streets"
      ? mapStyles.streetsDark
      : mapStyles[basemapStyle];

  // Sumatera bounds and center
  const SUMATERA_CENTER = { longitude: 101.5, latitude: 0.5 };
  const SUMATERA_BOUNDS: [[number, number], [number, number]] = [
    [95.0, -6.0], // Southwest: [longitude, latitude]
    [108.0, 6.0], // Northeast: [longitude, latitude]
  ];
  const SUMATERA_ZOOM = 5.5;

  // Provinsi-provinsi di Sumatera
  const SUMATERA_PROVINCES = [
    "Aceh",
    "Sumatera Utara",
    "Sumatera Barat",
    "Riau",
    "Kepulauan Riau",
    "Jambi",
    "Sumatera Selatan",
    "Bengkulu",
    "Lampung",
    "Kepulauan Bangka Belitung",
  ];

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

  // Load regencies data for search
  useEffect(() => {
    fetch("/data/indonesia_regencies_enriched.geojson")
      .then((res) => res.json())
      .then((data) => {
        setRegenciesData(data);
      })
      .catch((err) => {
        console.error("Error loading regencies data:", err);
      });
  }, []);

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
    // Keep restoration layer state as is - let user control it
    mapRef.current?.flyTo({
      center: [SUMATERA_CENTER.longitude, SUMATERA_CENTER.latitude],
      zoom: SUMATERA_ZOOM,
      duration: 1500,
    });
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
          : "sumatera_carbon_map.png";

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

  // Handler untuk fitur baru
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleShare = () => {
    // Build URL with current map state
    const baseUrl = window.location.origin + window.location.pathname;
    const params = new URLSearchParams();

    if (selectedProvince) params.set("province", selectedProvince);
    if (activeLayer !== "none") params.set("layer", activeLayer);
    if (showCarbonStock) params.set("carbonStock", "true");
    if (showRestorationLayer) params.set("restoration", "true");
    if (showProvinceGreenCarbon) params.set("greenCarbon", "true");
    if (showProvinceBlueCarbon) params.set("blueCarbon", "true");

    const fullUrl = params.toString()
      ? `${baseUrl}?${params.toString()}`
      : baseUrl;
    setShareLink(fullUrl);
    setShowShareModal(true);
  };

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const updateMapSetting = (key: keyof MapSettings, value: boolean) => {
    setMapSettings((prev) => ({ ...prev, [key]: value }));
  };

  // Search functionality
  const handleSearch = (query: string) => {
    setSearchQuery(query);

    if (!query.trim() || !regenciesData) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    const results = regenciesData.features.filter((feature: any) => {
      const regencyName = feature.properties?.WADMKK || "";
      const provinceName = feature.properties?.WADMPR || "";

      // Search in Sumatera provinces only
      if (!SUMATERA_PROVINCES.includes(provinceName)) return false;

      return regencyName.toLowerCase().includes(query.toLowerCase());
    });

    setSearchResults(results.slice(0, 10)); // Limit to 10 results
    setShowSearchResults(true); // Always show dropdown when searching
  };

  const handleSelectRegency = (feature: any) => {
    const regencyName = feature.properties?.WADMKK;
    const provinceName = feature.properties?.WADMPR;

    if (!regencyName || !provinceName) return;

    // Validate geometry exists
    if (!feature.geometry || !feature.geometry.type) {
      console.error("Invalid geometry for regency:", regencyName);
      setShowSearchResults(false);
      return;
    }

    // Set search field to show selected regency
    setSearchQuery(regencyName);

    // Set province as selected
    setSelectedProvince(provinceName);

    const geom = feature.geometry as GeoJSON.Polygon | GeoJSON.MultiPolygon;
    let allCoordinates: number[][] = [];

    try {
      if (geom.type === "Polygon") {
        allCoordinates = geom.coordinates[0];
      } else if (geom.type === "MultiPolygon") {
        geom.coordinates.forEach((polygon: any) => {
          allCoordinates = allCoordinates.concat(polygon[0]);
        });
      }

      if (allCoordinates.length === 0) {
        console.error("No coordinates found for regency:", regencyName);
        setShowSearchResults(false);
        return;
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
        { padding: 60, duration: 1500 }
      );
    } catch (error) {
      console.error("Error zooming to regency:", error);
    }

    // Close search dropdown but keep the selected name
    setShowSearchResults(false);
  };

  // Load state from URL parameters on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const province = params.get("province");
    const layer = params.get("layer");
    const carbonStock = params.get("carbonStock");
    const restoration = params.get("restoration");
    const greenCarbon = params.get("greenCarbon");
    const blueCarbon = params.get("blueCarbon");

    if (province) setSelectedProvince(province);
    if (layer === "green" || layer === "blue") setActiveLayer(layer);
    if (carbonStock === "true") setShowCarbonStock(true);
    if (restoration === "true") setShowRestorationLayer(true);
    if (greenCarbon === "true") setShowProvinceGreenCarbon(true);
    if (blueCarbon === "true") setShowProvinceBlueCarbon(true);
  }, []);

  // Zoom to province from URL parameter when map is ready
  useEffect(() => {
    if (!mapRef.current || !mapReady || !selectedProvince) return;

    // Fetch province data and zoom to it
    fetch("/data/indonesia_provinces_enriched.geojson")
      .then((res) => res.json())
      .then((data) => {
        const provinceFeature = data.features.find(
          (f: any) => f.properties?.PROVINSI === selectedProvince
        );

        if (!provinceFeature || !provinceFeature.geometry) return;

        const geom = provinceFeature.geometry as
          | GeoJSON.Polygon
          | GeoJSON.MultiPolygon;
        let allCoordinates: number[][] = [];

        if (geom.type === "Polygon") {
          allCoordinates = geom.coordinates[0];
        } else if (geom.type === "MultiPolygon") {
          geom.coordinates.forEach((polygon: any) => {
            allCoordinates = allCoordinates.concat(polygon[0]);
          });
        }

        if (allCoordinates.length > 0) {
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
      })
      .catch((err) => {
        console.error("Error loading province data:", err);
      });
  }, [mapReady, selectedProvince]);

  // Control map labels visibility based on settings
  useEffect(() => {
    if (!mapRef.current || !mapReady) return;

    const map = mapRef.current.getMap();
    const style = map.getStyle();

    if (!style || !style.layers) return;

    // Find all text/symbol layers for place labels
    const labelLayers = style.layers.filter(
      (layer: any) =>
        layer.type === "symbol" &&
        layer.layout &&
        layer.layout["text-field"] &&
        (layer.id.includes("place") ||
          layer.id.includes("label") ||
          layer.id.includes("text") ||
          layer.id.includes("poi") ||
          layer.id.includes("settlement") ||
          layer.id.includes("state") ||
          layer.id.includes("country"))
    );

    // Toggle visibility for each label layer
    labelLayers.forEach((layer: any) => {
      try {
        map.setLayoutProperty(
          layer.id,
          "visibility",
          mapSettings.showLabels ? "visible" : "none"
        );
      } catch (err) {
        console.warn(`Could not set visibility for layer ${layer.id}:`, err);
      }
    });
  }, [mapSettings.showLabels, mapReady]);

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

      {/* Top Toolbar - 4 Fitur Utama */}
      {isToolbarVisible && (
        <div
          className={`absolute top-6 left-1/2 z-30 transition-all duration-300 ${
            isPanelVisible
              ? "transform -translate-x-[20%]"
              : "transform -translate-x-1/2"
          }`}
        >
          <div className="backdrop-blur-lg bg-white/95 rounded-xl shadow-lg border border-gray-200 px-2 py-2">
            <div className="flex items-center gap-1">
              {/* Search Button/Field */}
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  onFocus={() =>
                    searchResults.length > 0 && setShowSearchResults(true)
                  }
                  placeholder="Cari Kabupaten..."
                  className="pl-8 pr-3 py-2 w-34 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:w-44 transition-all placeholder:text-gray-400 text-gray-700"
                />
                <svg
                  className="absolute left-2.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                  />
                </svg>

                {/* Search Results Dropdown */}
                {showSearchResults && (
                  <div className="absolute top-full left-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-200 max-h-72 overflow-y-auto z-50 w-64">
                    {searchResults.length > 0 ? (
                      searchResults.map((feature, index) => (
                        <button
                          key={index}
                          onClick={() => handleSelectRegency(feature)}
                          className="w-full px-3 py-2.5 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
                        >
                          <div className="font-medium text-sm text-gray-800">
                            {feature.properties?.WADMKK}
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            {feature.properties?.WADMPR}
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-center">
                        <svg
                          className="w-12 h-12 mx-auto text-gray-300 mb-2"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <p className="text-sm text-gray-500">
                          Kabupaten tidak ditemukan
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          Coba kata kunci lain
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Vertical Divider */}
              <div className="w-px h-8 bg-gray-300"></div>

              {/* Fullscreen Button */}
              <button
                onClick={toggleFullscreen}
                className="group relative px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-all duration-200"
                title="Tampilan Penuh"
              >
                <div className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5 text-gray-700"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    {isFullscreen ? (
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25"
                      />
                    ) : (
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15"
                      />
                    )}
                  </svg>
                  <span className="text-sm font-medium text-gray-700">
                    {isFullscreen ? "Keluar" : "Layar Penuh"}
                  </span>
                </div>
              </button>

              {/* Vertical Divider */}
              <div className="w-px h-8 bg-gray-300"></div>

              {/* Share Button */}
              <button
                onClick={handleShare}
                className="group relative px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-all duration-200"
                title="Bagikan Peta"
              >
                <div className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5 text-gray-700"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z"
                    />
                  </svg>
                  <span className="text-sm font-medium text-gray-700">
                    Bagikan
                  </span>
                </div>
              </button>

              {/* Vertical Divider */}
              <div className="w-px h-8 bg-gray-300"></div>

              {/* Settings Button */}
              <button
                onClick={() => setShowSettingsModal(true)}
                className="group relative px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-all duration-200"
                title="Pengaturan Peta"
              >
                <div className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5 text-gray-700"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75"
                    />
                  </svg>
                  <span className="text-sm font-medium text-gray-700">
                    Pengaturan
                  </span>
                </div>
              </button>

              {/* Vertical Divider */}
              <div className="w-px h-8 bg-gray-300"></div>

              {/* Help Button */}
              <button
                onClick={() => setShowHelpModal(true)}
                className="group relative px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-all duration-200"
                title="Pusat Bantuan"
              >
                <div className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5 text-gray-700"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z"
                    />
                  </svg>
                  <span className="text-sm font-medium text-gray-700">
                    Bantuan
                  </span>
                </div>
              </button>

              {/* Vertical Divider */}
              <div className="w-px h-8 bg-gray-300"></div>

              {/* Hide Toolbar Button */}
              <button
                onClick={() => setIsToolbarVisible(false)}
                className="group relative px-3 py-2.5 rounded-lg hover:bg-gray-100 transition-all duration-200"
                title="Sembunyikan Menu"
              >
                <svg
                  className="w-5 h-5 text-gray-700"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Collapsed Menu Button - Kiri Atas (di bawah tombol panel) */}
      {!isToolbarVisible && (
        <button
          onClick={() => setIsToolbarVisible(true)}
          className="absolute top-20 left-6 z-30 backdrop-blur-lg bg-white/90 w-12 h-12 flex items-center justify-center rounded-xl border border-white/20 shadow-lg hover:bg-white transition-all duration-300"
          title="Tampilkan Menu"
        >
          <svg
            className="w-5 h-5 text-gray-700"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
            />
          </svg>
        </button>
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
          showRestorationLayer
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
                Kembali ke Peta Sumatera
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
                  Pilih jenis data yang ingin Anda lihat di peta Pulau Sumatera
                </p>
              </div>

              {/* Action Buttons - Clear primary actions */}
              <div className="space-y-2">
                {/* Carbon Stock Toggle Button */}
                <button
                  onClick={() => {
                    if (!showCarbonStock) {
                      setShowCarbonStock(true);
                      setShowRestorationLayer(false);
                      setShowProvinceGreenCarbon(false);
                      setShowProvinceBlueCarbon(false);
                    } else {
                      setShowCarbonStock(false);
                    }
                  }}
                  className={`w-full px-3 py-2 text-xs font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                    showCarbonStock
                      ? "bg-linear-to-r from-amber-600 to-yellow-600 text-white shadow-lg"
                      : "bg-white text-amber-700 border border-amber-200 hover:bg-amber-50"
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
                      d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
                    />
                  </svg>
                  {showCarbonStock && (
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
                  {showCarbonStock ? "Aktif:" : ""} Total Stok Karbon
                </button>

                {/* Province Green Carbon Button */}
                <button
                  onClick={() => {
                    if (!showProvinceGreenCarbon) {
                      setShowProvinceGreenCarbon(true);
                      setShowProvinceBlueCarbon(false);
                      setShowCarbonStock(false);
                      setShowRestorationLayer(false);
                    } else {
                      setShowProvinceGreenCarbon(false);
                    }
                  }}
                  className={`w-full px-3 py-2 text-xs font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                    showProvinceGreenCarbon
                      ? "bg-linear-to-r from-green-600 to-emerald-600 text-white shadow-lg"
                      : "bg-white text-green-700 border border-green-200 hover:bg-green-50"
                  }`}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 3c3.5 0 5.5 2.5 5.5 5.5S13.5 14 12 14s-5.5-2.5-5.5-5.5S8.5 3 12 3z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 10c2.5 0 4.5 2 4.5 4.5S12 19 12 19s-4.5-2-4.5-4.5S9.5 10 12 10z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 14v7"
                    />
                  </svg>
                  {showProvinceGreenCarbon && (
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
                  {showProvinceGreenCarbon ? "Aktif:" : ""} Green Carbon
                </button>

                {/* Province Blue Carbon Button */}
                <button
                  onClick={() => {
                    if (!showProvinceBlueCarbon) {
                      setShowProvinceBlueCarbon(true);
                      setShowProvinceGreenCarbon(false);
                      setShowCarbonStock(false);
                      setShowRestorationLayer(false);
                    } else {
                      setShowProvinceBlueCarbon(false);
                    }
                  }}
                  className={`w-full px-3 py-2 text-xs font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                    showProvinceBlueCarbon
                      ? "bg-linear-to-r from-blue-600 to-cyan-600 text-white shadow-lg"
                      : "bg-white text-blue-700 border border-blue-200 hover:bg-blue-50"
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
                      d="M12 3.5c-3.5 4-6 6.5-6 10 0 3.3 2.7 6 6 6s6-2.7 6-6c0-3.5-2.5-6-6-10z"
                    />
                  </svg>
                  {showProvinceBlueCarbon && (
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
                  {showProvinceBlueCarbon ? "Aktif:" : ""} Blue Carbon
                </button>

                {/* Restoration Button */}
                <button
                  onClick={() => {
                    if (!showRestorationLayer) {
                      setShowRestorationLayer(true);
                      setShowCarbonStock(false);
                      setShowProvinceGreenCarbon(false);
                      setShowProvinceBlueCarbon(false);
                    } else {
                      setShowRestorationLayer(false);
                    }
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

            {/* Carbon Stock Info */}
            {showCarbonStock && (
              <div className="bg-linear-to-br from-amber-50 to-yellow-50 p-3 rounded-xl border border-amber-200 animate-fadeIn">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 bg-amber-600 rounded-full flex items-center justify-center">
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
                  <h4 className="font-bold text-sm text-amber-800">
                    Stok Karbon Aktif
                  </h4>
                </div>
                <p className="text-xs text-amber-700 leading-relaxed">
                  Menampilkan distribusi stok karbon di provinsi-provinsi Pulau
                  Sumatera (10 provinsi). Warna coklat menunjukkan tingkat stok
                  karbon per hektar.
                </p>
              </div>
            )}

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
                  2025 di Pulau Sumatera (10 provinsi).
                </p>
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
                Statistik & Analisis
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

          {/* Content */}
          <StatisticsPanel
            provinceName={selectedProvince}
            activeLayer={activeLayer}
          />
        </div>
      )}

      {/* Legend - Carbon Stock (only show when carbon stock is enabled) */}
      {!selectedProvince &&
        !showRestorationLayer &&
        activeLayer === "none" &&
        showCarbonStock &&
        isLegendVisible && (
          <div
            className="absolute bottom-6 left-44 backdrop-blur-lg bg-white/90 p-4 rounded-xl shadow-lg border border-white/20 transition-all duration-300 ease-out"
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
                  style={{ backgroundColor: "#DC2626" }}
                ></div>
                <span className="text-gray-600">&lt; 36 (Sangat Rendah)</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#F59E0B" }}
                ></div>
                <span className="text-gray-600">36 - 40 (Rendah)</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#EAB308" }}
                ></div>
                <span className="text-gray-600">41 - 45 (Sedang)</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#84CC16" }}
                ></div>
                <span className="text-gray-600">46 - 50 (Tinggi)</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#22C55E" }}
                ></div>
                <span className="text-gray-600">&gt; 50 (Sangat Tinggi)</span>
              </div>
            </div>
          </div>
        )}

      {/* Legend - Restoration Potential */}
      {showRestorationLayer && !selectedProvince && isLegendVisible && (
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
                style={{ backgroundColor: "rgba(255, 193, 7, 0.7)" }}
              ></div>
              <span className="text-gray-600">
                7,000 - 15,000 Ton CO₂ (Rendah)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "rgba(255, 152, 0, 0.75)" }}
              ></div>
              <span className="text-gray-600">
                15,000 - 25,000 Ton CO₂ (Sedang)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "rgba(255, 87, 34, 0.8)" }}
              ></div>
              <span className="text-gray-600">
                25,000 - 33,000 Ton CO₂ (Tinggi)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "rgba(244, 67, 54, 0.85)" }}
              ></div>
              <span className="text-gray-600">
                &gt; 33,000 Ton CO₂ (Sangat Tinggi)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Legend - Province Green Carbon */}
      {showProvinceGreenCarbon && !selectedProvince && isLegendVisible && (
        <div
          className="absolute bottom-6 left-44 backdrop-blur-lg bg-white/90 p-4 rounded-xl shadow-lg border border-white/20 transition-all duration-300 ease-out"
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
                d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                clipRule="evenodd"
              />
            </svg>
            Green Carbon Provinsi
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#d4edda" }}
              ></div>
              <span className="text-gray-600">35 - 42 (Sangat Rendah)</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#a8d5ba" }}
              ></div>
              <span className="text-gray-600">42 - 48 (Rendah)</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#7bc96f" }}
              ></div>
              <span className="text-gray-600">48 - 53 (Sedang)</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#4caf50" }}
              ></div>
              <span className="text-gray-600">53 - 55 (Tinggi)</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#2e7d32" }}
              ></div>
              <span className="text-gray-600">&gt; 55 (Sangat Tinggi)</span>
            </div>
          </div>
        </div>
      )}

      {/* Legend - Province Blue Carbon */}
      {showProvinceBlueCarbon && !selectedProvince && isLegendVisible && (
        <div
          className="absolute bottom-6 left-44 backdrop-blur-lg bg-white/90 p-4 rounded-xl shadow-lg border border-white/20 transition-all duration-300 ease-out"
          style={{
            zIndex: 9,
          }}
        >
          <h4 className="font-bold text-sm text-gray-800 mb-3 flex items-center gap-2">
            <svg
              className="w-4 h-4 text-blue-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                clipRule="evenodd"
              />
            </svg>
            Blue Carbon Provinsi
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#2196f3" }}
              ></div>
              <span className="text-gray-600">30 - 40 (Sangat Rendah)</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#1976d2" }}
              ></div>
              <span className="text-gray-600">40 - 44 (Rendah)</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#1565c0" }}
              ></div>
              <span className="text-gray-600">44 - 52 (Sedang)</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#0d47a1" }}
              ></div>
              <span className="text-gray-600">52 - 63 (Tinggi)</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#01579b" }}
              ></div>
              <span className="text-gray-600">&gt; 63 (Sangat Tinggi)</span>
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

      {/* Map Wrapper for Tour */}
      <div className="absolute inset-0 map-container">
        <Map
          ref={mapRef}
          initialViewState={{
            longitude: SUMATERA_CENTER.longitude,
            latitude: SUMATERA_CENTER.latitude,
            zoom: SUMATERA_ZOOM,
          }}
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

          {/* Scale Control - Bottom Right, sebelah kiri tombol chatbot */}
          <ScaleControl
            position="bottom-right"
            maxWidth={150}
            unit="metric"
            style={{
              right: "5.5rem",
              bottom: "1.5rem",
              position: "absolute",
              padding: "8px 4px",
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(8px)",
              borderRadius: "8px",
              border: "1px solid #e5e7eb",
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              fontSize: "12px",
              fontWeight: "500",
              textAlign: "center",
              color: "#374151",
              minWidth: "150px",
              width: "150px",
            }}
          />

          {/* Combined Basemap & Legend Control Card - Bottom Left */}
          <div className="absolute bottom-6 left-6 z-10">
            <div className="backdrop-blur-lg bg-white/90 rounded-xl shadow-lg border border-white/20 overflow-hidden">
              {/* Basemap Toggle */}
              <button
                onClick={() =>
                  setBasemapStyle(
                    basemapStyle === "streets" ? "satellite" : "streets"
                  )
                }
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors border-b border-gray-200"
                title={
                  basemapStyle === "streets"
                    ? "Tampilkan Citra Satelit"
                    : "Tampilkan Peta Jalan"
                }
              >
                {basemapStyle === "streets" ? (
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
                        d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span>Satelit</span>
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
                        d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                      />
                    </svg>
                    <span>Peta</span>
                  </>
                )}
              </button>

              {/* Legend Toggle */}
              <button
                onClick={() => setIsLegendVisible(!isLegendVisible)}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                title={
                  isLegendVisible ? "Sembunyikan Legenda" : "Tampilkan Legenda"
                }
              >
                <svg
                  className={`w-5 h-5 transition-transform duration-300 ${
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
                <span>Legenda</span>
              </button>
            </div>
          </div>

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
                filter={["in", "PROVINSI", ...SUMATERA_PROVINCES]}
              />
              <Layer
                {...restorationOutlineLayerStyle}
                layout={{
                  visibility: "visible",
                }}
                filter={["in", "PROVINSI", ...SUMATERA_PROVINCES]}
              />
            </Source>
          )}

          <Source
            id="provinces-data"
            type="geojson"
            data="/data/indonesia_provinces_enriched.geojson"
            generateId={true}
          >
            <Layer
              {...provinceLayerStyle}
              layout={{
                visibility: "visible",
              }}
              paint={{
                ...provinceLayerStyle.paint,
                "fill-opacity": showCarbonStock
                  ? provinceLayerStyle.paint?.["fill-opacity"] || 0.7
                  : 0,
              }}
              filter={["in", "PROVINSI", ...SUMATERA_PROVINCES]}
            />
            <Layer
              {...provinceGreenCarbonLayerStyle}
              layout={{
                visibility: "visible",
              }}
              paint={{
                ...provinceGreenCarbonLayerStyle.paint,
                "fill-opacity": showProvinceGreenCarbon
                  ? provinceGreenCarbonLayerStyle.paint?.["fill-opacity"] || 0.7
                  : 0,
              }}
              filter={["in", "PROVINSI", ...SUMATERA_PROVINCES]}
            />
            <Layer
              {...provinceBlueCarbonLayerStyle}
              layout={{
                visibility: "visible",
              }}
              paint={{
                ...provinceBlueCarbonLayerStyle.paint,
                "fill-opacity": showProvinceBlueCarbon
                  ? provinceBlueCarbonLayerStyle.paint?.["fill-opacity"] || 0.7
                  : 0,
              }}
              filter={["in", "PROVINSI", ...SUMATERA_PROVINCES]}
            />
            <Layer
              {...provinceOutlineLayerStyle}
              paint={{
                ...provinceOutlineLayerStyle.paint,
                "line-opacity": mapSettings.showBorders ? 1 : 0,
              }}
              filter={["in", "PROVINSI", ...SUMATERA_PROVINCES]}
            />
            {hoveredProvinceId && (
              <Layer
                {...provinceHighlightLayerStyle}
                filter={["==", ["id"], hoveredProvinceId]}
              />
            )}
          </Source>

          {/* Province-level Heatmap - Show only selected province regencies */}
          {selectedProvince && (
            <Source
              id="regencies-data"
              type="geojson"
              data="/data/indonesia_regencies_enriched.geojson"
            >
              <Layer
                {...greenHeatmapLayerStyle}
                layout={{
                  visibility: activeLayer === "green" ? "visible" : "none",
                }}
                filter={["==", "WADMPR", selectedProvince]}
              />
              <Layer
                {...blueHeatmapLayerStyle}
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

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="backdrop-blur-lg bg-white/95 rounded-2xl shadow-2xl border border-gray-200 max-w-md w-full mx-4 overflow-hidden">
            <div className="bg-linear-to-r from-blue-500 to-blue-600 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-white">Bagikan Peta</h3>
                </div>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  <svg
                    className="w-6 h-6"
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

            <div className="p-6">
              <p className="text-sm text-gray-600 mb-4">
                Bagikan tampilan peta saat ini dengan orang lain melalui link
                berikut:
              </p>

              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={shareLink}
                  readOnly
                  className="flex-1 px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={copyShareLink}
                  className={`px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                    copySuccess
                      ? "bg-green-500 text-white"
                      : "bg-blue-500 hover:bg-blue-600 text-white"
                  }`}
                >
                  {copySuccess ? (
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
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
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
                        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                  )}
                </button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-xs text-blue-800">
                  <strong>Tip:</strong> Link ini akan membuka peta dengan
                  pengaturan yang sama seperti yang Anda lihat saat ini
                  {selectedProvince && ` (Provinsi: ${selectedProvince})`}
                  {activeLayer !== "none" &&
                    ` (Layer: ${
                      activeLayer === "green" ? "Green Carbon" : "Blue Carbon"
                    })`}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="backdrop-blur-lg bg-white/95 rounded-2xl shadow-2xl border border-gray-200 max-w-md w-full mx-4 overflow-hidden">
            <div className="bg-linear-to-r from-purple-500 to-purple-600 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Pengaturan Peta
                  </h3>
                </div>
                <button
                  onClick={() => setShowSettingsModal(false)}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  <svg
                    className="w-6 h-6"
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

            <div className="p-6 space-y-4">
              {/* Show Labels Toggle */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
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
                      d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                    />
                  </svg>
                  <div>
                    <p className="font-medium text-gray-800">
                      Tampilkan Nama Wilayah
                    </p>
                    <p className="text-xs text-gray-500">
                      Label nama provinsi dan kabupaten
                    </p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    updateMapSetting("showLabels", !mapSettings.showLabels)
                  }
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    mapSettings.showLabels ? "bg-green-500" : "bg-gray-300"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                      mapSettings.showLabels ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Show Borders Toggle */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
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
                      d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                    />
                  </svg>
                  <div>
                    <p className="font-medium text-gray-800">
                      Tampilkan Batas Wilayah
                    </p>
                    <p className="text-xs text-gray-500">
                      Garis batas politik provinsi
                    </p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    updateMapSetting("showBorders", !mapSettings.showBorders)
                  }
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    mapSettings.showBorders ? "bg-green-500" : "bg-gray-300"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                      mapSettings.showBorders
                        ? "translate-x-6"
                        : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Dark Mode Toggle */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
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
                      d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                    />
                  </svg>
                  <div>
                    <p className="font-medium text-gray-800">
                      Mode Gelap Basemap
                    </p>
                    <p className="text-xs text-gray-500">
                      Tampilan peta dengan warna gelap
                    </p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    updateMapSetting("darkMode", !mapSettings.darkMode)
                  }
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    mapSettings.darkMode ? "bg-green-500" : "bg-gray-300"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                      mapSettings.darkMode ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500 text-center">
                  Pengaturan ini akan mempengaruhi tampilan visual peta Anda
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="backdrop-blur-lg bg-white/95 rounded-2xl shadow-2xl border border-gray-200 max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden flex flex-col">
            <div className="bg-linear-to-r from-green-500 to-emerald-600 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Pusat Bantuan
                  </h3>
                </div>
                <button
                  onClick={() => setShowHelpModal(false)}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  <svg
                    className="w-6 h-6"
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

            <div className="p-6 overflow-y-auto flex-1">
              <div className="space-y-6">
                {/* FAQ Item 1 */}
                <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                  <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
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
                        d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Bagaimana cara melihat data karbon suatu provinsi?
                  </h4>
                  <p className="text-sm text-gray-600">
                    Klik pada provinsi di peta untuk melihat detail data karbon.
                    Panel akan muncul menampilkan statistik lengkap termasuk
                    Green Carbon dan Blue Carbon.
                  </p>
                </div>

                {/* FAQ Item 2 */}
                <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                  <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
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
                        d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                      />
                    </svg>
                    Apa perbedaan Green Carbon dan Blue Carbon?
                  </h4>
                  <p className="text-sm text-gray-600">
                    <strong>Green Carbon</strong> adalah karbon yang disimpan
                    oleh ekosistem daratan seperti hutan dan vegetasi.
                    <strong className="ml-1">Blue Carbon</strong> adalah karbon
                    yang disimpan oleh ekosistem pesisir seperti mangrove,
                    padang lamun, dan rawa bakau.
                  </p>
                </div>

                {/* FAQ Item 3 */}
                <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                  <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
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
                        d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                      />
                    </svg>
                    Bagaimana cara mengubah tampilan basemap?
                  </h4>
                  <p className="text-sm text-gray-600">
                    Gunakan menu Basemap di pojok kiri bawah untuk memilih
                    antara tampilan OSM, Satellite, atau Terrain. Anda juga bisa
                    mengaktifkan mode gelap melalui menu Pengaturan.
                  </p>
                </div>

                {/* FAQ Item 4 */}
                <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                  <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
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
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                      />
                    </svg>
                    Bagaimana cara mengekspor peta?
                  </h4>
                  <p className="text-sm text-gray-600">
                    Klik tombol "Ekspor" di panel kontrol, lalu pilih "Ekspor
                    sebagai Gambar (PNG)" untuk menyimpan tampilan peta saat ini
                    sebagai file gambar.
                  </p>
                </div>

                {/* FAQ Item 5 */}
                <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                  <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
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
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                    Apa itu area prioritas restorasi?
                  </h4>
                  <p className="text-sm text-gray-600">
                    Area prioritas restorasi adalah wilayah dengan stok karbon
                    rendah yang membutuhkan perhatian khusus untuk program
                    reboisasi dan konservasi. Area ini ditandai dengan warna
                    orange pada peta.
                  </p>
                </div>

                {/* CTA Section */}
                <div className="bg-linear-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg p-6 mt-6">
                  <div className="text-center">
                    <h4 className="font-bold text-gray-800 mb-2">
                      Tidak menemukan yang Anda inginkan?
                    </h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Ikuti tur peta untuk panduan lengkap atau kunjungi
                      dokumentasi kami
                    </p>
                    <div className="flex gap-3 justify-center">
                      <button
                        onClick={() => {
                          setShowHelpModal(false);
                          setShowTutorial(true);
                        }}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                      >
                        Mulai Tur Peta
                      </button>
                      <button
                        onClick={() =>
                          window.open(
                            "https://github.com/rezaluthfi/geoai-carbon",
                            "_blank"
                          )
                        }
                        className="px-4 py-2 bg-white hover:bg-gray-50 text-green-600 border border-green-600 rounded-lg font-medium transition-colors"
                      >
                        Kunjungi Pusat Bantuan
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapComponent;
