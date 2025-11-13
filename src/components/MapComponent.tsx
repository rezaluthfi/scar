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
import { MapPin, Leaf, TreeDeciduous, Droplets } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import OnboardingTutorial from "./OnboardingTutorial";
import { agamTiffReader } from "@/utils/tiffReader";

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

// Data Deforestasi Sumatera - updated with real figures (hektar)
// Note: source values provided in 'kha' (thousand hectares). Converted to hectares below.
const deforestationData = [
  { year: 2020, area: 82940 },
  { year: 2021, area: 69460 },
  { year: 2022, area: 77650 },
  { year: 2023, area: 82620 },
  { year: 2024, area: 95080 },
];

// Ranking Provinsi berdasarkan Stok Karbon Rerata (dari data riil TonC/Ha)
const provinceRanking = [
  { name: "Aceh", totalCarbon: 56.41, rank: 1, trend: "up" },
  { name: "Sumatera Barat", totalCarbon: 46.13, rank: 2, trend: "stable" },
  { name: "Sumatera Utara", totalCarbon: 46.38, rank: 3, trend: "up" },
  { name: "Bengkulu", totalCarbon: 46.36, rank: 4, trend: "stable" },
  { name: "Sumatera Selatan", totalCarbon: 42.56, rank: 5, trend: "down" },
  { name: "Jambi", totalCarbon: 39.48, rank: 6, trend: "stable" },
  { name: "Kepulauan Riau", totalCarbon: 38.86, rank: 7, trend: "down" },
  {
    name: "Kepulauan Bangka Belitung",
    totalCarbon: 38.37,
    rank: 8,
    trend: "stable",
  },
  { name: "Riau", totalCarbon: 37.18, rank: 9, trend: "down" },
  { name: "Lampung", totalCarbon: 28.36, rank: 10, trend: "down" },
];

// Ensure ranking is consistent with the numeric `totalCarbon` values.
// We'll derive a sorted copy so display and ranks always match data.
const orderedProvinceRanking = [...provinceRanking]
  .sort((a, b) => b.totalCarbon - a.totalCarbon)
  .map((p, i) => ({ ...p, rank: i + 1 }));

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
  // Language support: 'en' or 'id'
  type Language = "en" | "id";
  // Initialize language from localStorage or browser locale on first render
  const [language, setLanguage] = useState<Language>(() => {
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
  });

  const translations: Record<Language, Record<string, string>> = {
    en: {
      loadingTitle: "Loading map...",
      loadingSubtitle: "Please wait a moment",
      errorTitle: "An error occurred",
      dismiss: "Dismiss",

      statsLabel: "Statistics",
      startExploreTitle: "Start Exploring:",
      startExploreDesc:
        "Choose the data layers you want to view on the Sumatera map",
      satellite: "Satellite",
      mapLabel: "Map",
      legendLabel: "Legend",
      unitTonCPerHa: "Unit: Ton C/ha",
      visualRealDataTitle: "Real Data Visualization",
      visualRealDataDesc: "Show 2024 carbon stock GIS overlays",
      backToMap: "Back to Sumatera Map",
      exportPngLabel: "Export PNG",
      ofTotalArea: "of total area",
      low: "Low",
      high: "High",
      activeLabel: "Active:",
      statsPanelTitle: "Statistics & Analysis",
      islandStatsTitle: "Sumatera Island Statistics",
      islandStatsSubtitle: "10 Provinces • 2024 Data",
      deforestationTrendTitle: "Deforestation Trend",
      deforestationSubtitle: "Deforested Area per Year",
      declineLabel: "Total Decline",
      searchPlaceholder: "Search Regency...",
      notFoundTitle: "Regency not found",
      tryAnother: "Try a different keyword",
      fullscreen: "Fullscreen",
      exit: "Exit",
      share: "Share",
      shareMapTitle: "Share Map",
      settings: "Settings",
      tutorial: "Tutorial",
      // Errors / status
      errLoadTreeRecommendations: "Failed to load tree recommendations",
      processingMap: "Processing map...",
      downloadedAs: "Map downloaded as",
      downloadFailed: "Failed to download map. Please try again.",
      downloadingGeoJSON: "Downloading GeoJSON...",
      geojsonDownloaded: "GeoJSON downloaded",
      geojsonDownloadFailed: "Failed to export GeoJSON. Please try again.",
      errLoadMap: "Failed to load map. Check your internet connection.",
      // Toolbar / menu
      helpTitle: "Help Center",
      helpLabel: "Help",
      hideMenuTitle: "Hide menu",
      showMenuTitle: "Show menu",
      hidePanel: "Hide panel",
      showPanel: "Show panel",
      // Panels
      restorationTitle: "Restoration Potential",
      restorationDesc:
        "Map shows priority areas for vegetation restoration to increase carbon stocks, focusing on regions with lower carbon stock as restoration priority.",
      statsTitle: "Regional Statistics",
      dataRealBadge: "REAL DATA",
      districtsLabel: "Districts",
      avgCarbonLabel: "Ton C/Ha (Avg)",
      recommendTitle: "🌳 Tree Recommendations",
      recommendInstruction:
        "Tree species predictions are only available for Kabupaten Agam. Please select Agam to access detailed tree recommendations based on real geospatial data.",
      backToProvince: "Back to",
      exporting: "Downloading...",
      exportButtonLabel: "Download Map",
      overlayCarbonToggle: "Show 2024 carbon stock overlay",
      statsToggleShow: "Show Statistics",
      statsToggleHide: "Hide Statistics",
      statsInstruction:
        "Click a regency/city on the map to view detailed regional statistics.",
      provinceAnalysis: "Province Analysis",
      analysisRestoration: "Restoration Potential Analysis",
      analysisRegency: "Regency Analysis",
      realData2024: "Real data 2024",
      // Additional UI
      dataUnavailable: "Data not available",
      adminAreaLabel: "Administrative area",
      pieChartTitle: "Land Cover Types",
      land_tree: "Forest",
      land_shrub: "Shrubland",
      land_grass: "Grassland",
      land_cropland: "Cropland",
      land_built: "Built-up",
      land_bare: "Bare/Sparse Vegetation",
      land_water: "Water",
      land_wetland: "Herbaceous Wetland",
      land_mangrove: "Mangroves",
      analysisDetail: "Detailed Analysis:",
      totalDecline: "Total Change",
      provinceRankingTitle: "Province Ranking",
      provinceRankingSubtitle: "Based on Average Carbon Stock",
      infoFooter:
        "This data reflects aggregated conditions across Sumatera. Select a province for more details.",
      agamVeryHigh: "Very High Restoration Need",
      agamHigh: "High Restoration Need",
      agamRestoration: "Restoration",
      agamLow: "Low Restoration Need",
      agamVeryLow: "Very Low Restoration Need",
      agamPredictionTitle: "Tree Species Prediction",
      agamPredictionSubtitle: "Agam Restoration Area",
      carbonLegendTitle: "Average Carbon Stock (TonC/Ha)",
      toncPerHa: "TonC/Ha",
      veryLow: "Very low",
      medium: "Medium",
      veryHigh: "Very high",
      provinceLabel: "Province",
      suitability: "Suitability",
      restorationLegendTitle: "Restoration Potential 2025",
      greenCarbonLabel: "Green Carbon",
      greenCarbonDesc: "Forest restoration",
      greenCarbonProvinceLabel: "Green Carbon Province",
      blueCarbonLabel: "Blue Carbon",
      blueCarbonDesc: "Coastal ecosystems",
      blueCarbonProvinceLabel: "Blue Carbon Province",
      activeCarbonTitle: "Active Carbon Stock",
      activeCarbonDesc:
        "Shows distribution of carbon stock across Sumatera provinces (10 provinces). Brown indicates carbon per hectare levels.",
      activeRestorationTitle: "Active Restoration Areas",
      activeRestorationDesc:
        "This layer shows restoration potential for 2025 across Sumatera (10 provinces).",
      // Share / Settings / Help / Stats UI
      shareDescription:
        "Share the current map view with others using the link below:",
      shareTipBase:
        "This link will open the map with the same visible settings.",
      settingsShowLabelsTitle: "Show administrative names",
      settingsShowLabelsDesc: "Province and regency name labels",
      settingsShowBordersTitle: "Show boundaries",
      settingsShowBordersDesc: "Administrative boundary lines",
      settingsDarkModeTitle: "Basemap dark mode",
      settingsDarkModeDesc: "Toggle dark-colored basemap",
      settingsFooter: "These settings affect your map's visual appearance",
      helpFaq1Q: "How can I view a province's carbon data?",
      helpFaq1A:
        "Click a province on the map to open a detailed panel with Green Carbon and Blue Carbon statistics.",
      helpFaq2Q: "What's the difference between Green Carbon and Blue Carbon?",
      helpFaq2A:
        "Green Carbon is stored by terrestrial ecosystems such as forests. Blue Carbon is stored by coastal ecosystems like mangroves and seagrass.",
      helpFaq3Q: "How do I change the basemap?",
      helpFaq3A:
        "Use the Basemap menu in the lower-left to switch between OSM and Satellite. You can also enable dark mode in Settings.",
      helpFaq4Q: "How can I export the map?",
      helpFaq4A:
        "Use the Export button in the control panel and choose 'Export as PNG' to save the current map view as an image.",
      helpFaq5Q: "What are restoration priority areas?",
      helpFaq5A:
        "Restoration priority areas are regions with lower carbon stock that are recommended for reforestation and conservation.",
      helpVisit: "Visit Help Center",
      helpCtaTitle: "Can't find what you're looking for?",
      helpCtaDesc:
        "Follow the guided map tour for a complete walkthrough or visit our documentation.",
      startTourButton: "Start Map Tour",
      helpDocLink: "View documentation",
      // Additional small UI translations
      analysisProvinceInstruction:
        "Click a province to view regency-level data.",
      provinceOverviewInfo:
        "This shows an overview of province conditions. For per-regency details, click a regency on the map.",
      infoLabel: "💡 Info:",
    },
    id: {
      loadingTitle: "Memuat Peta...",
      loadingSubtitle: "Mohon tunggu sebentar",
      errorTitle: "Terjadi Kesalahan",
      dismiss: "Tutup",

      statsLabel: "Statistik",
      startExploreTitle: "Mulai Eksplorasi:",
      startExploreDesc:
        "Pilih jenis data yang ingin Anda lihat di peta Pulau Sumatera",
      satellite: "Satelit",
      mapLabel: "Peta",
      legendLabel: "Legenda",
      unitTonCPerHa: "Satuan: Ton C/ha",
      visualRealDataTitle: "Visualisasi Data Riil",
      visualRealDataDesc: "Tampilkan overlay peta stok karbon 2024",
      backToMap: "Kembali ke Peta Sumatera",
      exportPngLabel: "Ekspor PNG",
      ofTotalArea: "dari total area",
      low: "Rendah",
      high: "Tinggi",
      activeLabel: "Aktif:",
      statsPanelTitle: "Statistik & Analisis",
      islandStatsTitle: "Statistik Pulau Sumatera",
      islandStatsSubtitle: "10 Provinsi • Data 2024",
      deforestationTrendTitle: "Tren Deforestasi",
      deforestationSubtitle: "Luas Deforestasi per Tahun",
      declineLabel: "Penurunan Total",
      searchPlaceholder: "Cari Kabupaten...",
      notFoundTitle: "Kabupaten tidak ditemukan",
      tryAnother: "Coba kata kunci lain",
      fullscreen: "Layar Penuh",
      exit: "Keluar",
      share: "Bagikan",
      shareMapTitle: "Bagikan Peta",
      settings: "Pengaturan",
      tutorial: "Tutorial",
      // Errors / status
      errLoadTreeRecommendations: "Gagal memuat data rekomendasi pohon",
      processingMap: "Memproses peta...",
      downloadedAs: "Peta berhasil diunduh sebagai",
      downloadFailed: "Gagal mengunduh peta. Silakan coba lagi.",
      downloadingGeoJSON: "Mengunduh data GeoJSON...",
      geojsonDownloaded: "Data GeoJSON berhasil diunduh",
      geojsonDownloadFailed: "Gagal mengekspor data. Silakan coba lagi.",
      errLoadMap: "Gagal memuat peta. Periksa koneksi internet Anda.",
      // Toolbar / menu
      helpTitle: "Pusat Bantuan",
      helpLabel: "Bantuan",
      hideMenuTitle: "Sembunyikan Menu",
      showMenuTitle: "Tampilkan Menu",
      hidePanel: "Sembunyikan Panel",
      showPanel: "Tampilkan Panel",
      // Panels
      restorationTitle: "Potensi Restorasi",
      restorationDesc:
        "Peta menunjukkan prioritas wilayah pemulihan tutupan vegetasi guna meningkatkan stok karbon dengan fokus pada area yang memiliki tingkat stok karbon rendah sebagai prioritas restorasi.",
      statsTitle: "Statistik Wilayah",
      dataRealBadge: "DATA RIIL",
      districtsLabel: "Kecamatan",
      avgCarbonLabel: "Ton C/Ha (Rata-rata)",
      recommendTitle: "🌳 Rekomendasi Pohon",
      recommendInstruction:
        "Prediksi spesies pohon hanya tersedia untuk Kabupaten Agam. Silakan pilih Agam untuk mengakses rekomendasi pohon detail berdasarkan data geospasial riil.",
      backToProvince: "Kembali ke",
      exporting: "Mengunduh...",
      exportButtonLabel: "Unduh Peta",
      overlayCarbonToggle: "Tampilkan overlay peta stok karbon 2024",
      statsToggleShow: "Lihat Statistik",
      statsToggleHide: "Sembunyikan Statistik",
      statsInstruction:
        "Klik kabupaten/kota di peta untuk melihat detail statistik wilayah.",
      provinceAnalysis: "Analisis Provinsi",
      analysisRestoration: "Analisis Potensi Restorasi",
      analysisRegency: "Analisis Kabupaten",
      realData2024: "Data Riil 2024",
      // Additional UI
      dataUnavailable: "Data tidak tersedia",
      adminAreaLabel: "Wilayah administratif",
      pieChartTitle: "Jenis Tutupan Lahan",
      land_tree: "Hutan",
      land_shrub: "Semak Belukar",
      land_grass: "Padang Rumput",
      land_cropland: "Lahan Pertanian",
      land_built: "Lahan Terbangun",
      land_bare: "Tanah Terbuka",
      land_water: "Perairan",
      land_wetland: "Lahan Basah",
      land_mangrove: "Mangrove",
      analysisDetail: "Analisis Detail:",
      analysisProvinceInstruction:
        "Klik provinsi untuk melihat data kabupaten.",
      provinceOverviewInfo:
        "Statistik ini menampilkan gambaran umum kondisi provinsi. Untuk data lebih detail per kabupaten, klik pada wilayah kabupaten di peta.",
      infoLabel: "💡 Info:",
      totalDecline: "Perubahan Total",
      provinceRankingTitle: "Peringkat Provinsi",
      provinceRankingSubtitle: "Berdasarkan Stok Karbon Rerata",
      infoFooter:
        "Data mencerminkan kondisi agregat seluruh Pulau Sumatera. Pilih provinsi untuk melihat detail lebih lanjut.",
      agamVeryHigh: "Sangat Perlu Restorasi",
      agamHigh: "Perlu Restorasi",
      agamRestoration: "Restorasi",
      agamLow: "Tidak Perlu Restorasi",
      agamVeryLow: "Sangat Tidak Perlu Restorasi",
      agamPredictionTitle: "Prediksi Spesies Pohon",
      agamPredictionSubtitle: "Kawasan Restorasi Agam",
      carbonLegendTitle: "Stok Karbon Rerata (TonC/Ha)",
      toncPerHa: "TonC/Ha",
      veryLow: "Sangat Rendah",
      medium: "Sedang",
      veryHigh: "Sangat Tinggi",
      provinceLabel: "Provinsi",
      suitability: "Kesesuaian",
      restorationLegendTitle: "Potensi Restorasi 2025",
      greenCarbonLabel: "Karbon Hijau",
      greenCarbonDesc: "Restorasi Hutan",
      greenCarbonProvinceLabel: "Karbon Hijau Provinsi",
      blueCarbonLabel: "Karbon Biru",
      blueCarbonDesc: "Ekosistem Pesisir",
      blueCarbonProvinceLabel: "Karbon Biru Provinsi",
      activeCarbonTitle: "Stok Karbon Aktif",
      activeCarbonDesc:
        "Menampilkan distribusi stok karbon di provinsi-provinsi Pulau Sumatera (10 provinsi). Warna coklat menunjukkan tingkat stok karbon per hektar.",
      activeRestorationTitle: "Area Restorasi Aktif",
      activeRestorationDesc:
        "Layer ini menampilkan potensi restorasi karbon untuk tahun 2025 di Pulau Sumatera (10 provinsi).",
      // Share / Settings / Help / Stats UI
      shareDescription:
        "Bagikan tampilan peta saat ini dengan orang lain melalui link berikut:",
      shareTipBase:
        "Link ini akan membuka peta dengan pengaturan yang sama seperti yang Anda lihat.",
      settingsShowLabelsTitle: "Tampilkan Nama Wilayah",
      settingsShowLabelsDesc: "Label nama provinsi dan kabupaten",
      settingsShowBordersTitle: "Tampilkan Batas Wilayah",
      settingsShowBordersDesc: "Garis batas administratif",
      settingsDarkModeTitle: "Mode Gelap Basemap",
      settingsDarkModeDesc: "Tampilan peta dengan warna gelap",
      settingsFooter:
        "Pengaturan ini akan mempengaruhi tampilan visual peta Anda",
      helpFaq1Q: "Bagaimana cara melihat data karbon suatu provinsi?",
      helpFaq1A:
        "Klik pada provinsi di peta untuk melihat detail data karbon. Panel akan menampilkan Green Carbon dan Blue Carbon.",
      helpFaq2Q: "Apa perbedaan Green Carbon dan Blue Carbon?",
      helpFaq2A:
        "Green Carbon disimpan oleh ekosistem daratan seperti hutan. Blue Carbon disimpan oleh ekosistem pesisir seperti mangrove dan lamun.",
      helpFaq3Q: "Bagaimana cara mengubah tampilan basemap?",
      helpFaq3A:
        "Gunakan menu Basemap di pojok kiri bawah untuk memilih OSM atau Satellite. Anda juga bisa mengaktifkan mode gelap di Pengaturan.",
      helpFaq4Q: "Bagaimana cara mengekspor peta?",
      helpFaq4A:
        "Klik tombol 'Ekspor' di panel kontrol, lalu pilih 'Ekspor sebagai Gambar (PNG)' untuk menyimpan tampilan peta saat ini sebagai file gambar.",
      helpFaq5Q: "Apa itu area prioritas restorasi?",
      helpFaq5A:
        "Area prioritas restorasi adalah wilayah dengan stok karbon rendah yang disarankan untuk reboisasi dan konservasi.",
      helpVisit: "Kunjungi Pusat Bantuan",
      helpCtaTitle: "Tidak menemukan yang Anda inginkan?",
      helpCtaDesc:
        "Ikuti tur peta untuk panduan lengkap atau kunjungi dokumentasi kami",
      startTourButton: "Mulai Tur Peta",
      helpDocLink: "Kunjungi Pusat Bantuan",
    },
  };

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

  useEffect(() => {
    const preferred = getPreferredLanguage();
    setLanguage(preferred);

    const onStorage = (e: StorageEvent) => {
      if (e.key === "language") {
        const newLang = (e.newValue as Language) || getPreferredLanguage();
        if (newLang === "en" || newLang === "id") setLanguage(newLang);
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  // Emit an in-page event whenever language changes so other components in the
  // same tab can react immediately (storage events don't fire in the same
  // document). We still keep writing to localStorage for persistence and
  // cross-tab sync.
  useEffect(() => {
    try {
      localStorage.setItem("language", language);
    } catch (err) {
      // ignore
    }
    try {
      window.dispatchEvent(
        new CustomEvent("scar-language-change", { detail: language })
      );
    } catch (err) {
      // ignore
    }
  }, [language]);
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
  const [selectedRegency, setSelectedRegency] = useState<string | null>(null); // New: for regency selection
  const [hoveredProvinceId, setHoveredProvinceId] = useState<
    string | number | null
  >(null);
  const [isPanelVisible, setIsPanelVisible] = useState<boolean>(true);
  const [isLegendVisible, setIsLegendVisible] = useState<boolean>(true);
  const [isStatsVisible, setIsStatsVisible] = useState<boolean>(false);
  const [isIslandStatsVisible, setIsIslandStatsVisible] =
    useState<boolean>(false);
  const [activeStatsTab, setActiveStatsTab] =
    useState<"statistics">("statistics");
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

  // Agam restoration data state
  const [showAgamRestoration, setShowAgamRestoration] =
    useState<boolean>(false);
  const [agamBoundaryData, setAgamBoundaryData] = useState<any>(null);

  // Agam tree prediction state
  const [isTiffLoaded, setIsTiffLoaded] = useState<boolean>(false);
  const [treePredictionPopup, setTreePredictionPopup] = useState<{
    show: boolean;
    longitude: number;
    latitude: number;
    prediction: any;
  } | null>(null);

  // NOTE: keep statistics panels visible under overlays; overlays must simply
  // cover them. We removed the previous behavior that hid the stats panel
  // and instead ensure overlays render above via their own z-index styles.

  // Regency stats data
  const [regencyStats, setRegencyStats] = useState<any>(null);

  // Province carbon stats - Real data
  const [provinceCarbonStats, setProvinceCarbonStats] = useState<any>(null);

  // Pie chart hover state
  const [hoveredLandCover, setHoveredLandCover] = useState<string | null>(null);

  // Province overlay data (Aceh & Babel)
  const [provinceOverlayData, setProvinceOverlayData] = useState<{
    [key: string]: {
      blue: any;
      green: any;
      total: any;
    };
  }>({});
  const [showProvinceOverlay, setShowProvinceOverlay] = useState<{
    blue: boolean;
    green: boolean;
    total: boolean;
  }>({ blue: false, green: false, total: false });

  // Store loaded green carbon data for tree recommendations
  const [loadedGreenCarbonData, setLoadedGreenCarbonData] = useState<any>(null);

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

  // Deforestation summary (compute percent change between first and last points)
  const defFirst = deforestationData.length ? deforestationData[0].area : 0;
  const defLast = deforestationData.length
    ? deforestationData[deforestationData.length - 1].area
    : 0;
  const defPercentChange = defFirst
    ? ((defLast - defFirst) / defFirst) * 100
    : 0;
  const defArrow = defPercentChange >= 0 ? "↑" : "↓";
  const defChangeClass =
    defPercentChange >= 0 ? "text-red-600" : "text-green-600";
  const defChangeLabel = `${defArrow} ${Math.abs(defPercentChange).toFixed(
    1
  )}% (${deforestationData[0]?.year}-${
    deforestationData[deforestationData.length - 1]?.year
  })`;

  // Check if user has seen the tutorial before - only show after map is ready
  useEffect(() => {
    if (mapReady) {
      const hasSeenTutorial = localStorage.getItem("scar-tutorial-seen");
      if (!hasSeenTutorial) {
        // Add slight delay to ensure all UI elements are rendered
        setTimeout(() => {
          setShowTutorial(true);
        }, 500);
      }
    }
  }, [mapReady]);

  const handleTutorialComplete = () => {
    localStorage.setItem("scar-tutorial-seen", "true");
    setShowTutorial(false);
  };

  useEffect(() => {
    setIsLoadingTrees(true);
    fetch("/data/trees.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load tree data");
        return res.json();
      })
      .then((data) => {
        setTreeData(data);
        setIsLoadingTrees(false);
      })
      .catch((err) => {
        console.error("Error loading trees:", err);
        setError(translations[language].errLoadTreeRecommendations);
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

  // Load Agam boundary data (image overlay loaded directly by Source)
  useEffect(() => {
    fetch("/data/agam_boundary.geojson")
      .then((res) => res.json())
      .then((boundaryData) => {
        setAgamBoundaryData(boundaryData);
        console.log("✅ Agam boundary data loaded successfully");
      })
      .catch((err) => {
        console.error("Error loading Agam boundary data:", err);
      });
  }, []);

  // Load Agam TIFF prediction data
  useEffect(() => {
    const loadTiff = async () => {
      try {
        console.log("🔄 Loading Agam TIFF prediction data...");
        await agamTiffReader.initialize(
          "/data/agam_prediction.tif",
          "/data/agam_prediction_metadata.json"
        );
        setIsTiffLoaded(true);
        console.log("✅ Agam TIFF prediction data loaded successfully");
      } catch (error) {
        console.error("❌ Error loading Agam TIFF:", error);
        setIsTiffLoaded(false);
      }
    };

    loadTiff();
  }, []);

  // Load regency statistics
  useEffect(() => {
    fetch("/data/regencies/regency_stats.json")
      .then((res) => res.json())
      .then((stats) => {
        setRegencyStats(stats);
        console.log("✅ Regency stats loaded successfully");
      })
      .catch((err) => {
        console.error("Error loading regency stats:", err);
      });
  }, []);

  // Load province carbon statistics - Real data
  useEffect(() => {
    fetch("/data/provinces/carbon_stats.json")
      .then((res) => res.json())
      .then((stats) => {
        setProvinceCarbonStats(stats);
        console.log("✅ Province carbon stats loaded successfully");
      })
      .catch((err) => {
        console.error("Error loading province carbon stats:", err);
      });
  }, []);

  // Load province overlay data when province is selected (Aceh or Babel only)
  useEffect(() => {
    if (!selectedProvince) {
      setProvinceOverlayData({});
      setShowProvinceOverlay({ blue: false, green: false, total: false });
      return;
    } // Only load for provinces with real data
    const provinceFolderMap: { [key: string]: string } = {
      Aceh: "aceh",
      "Kepulauan Bangka Belitung": "babel",
      Bengkulu: "bengkulu",
      Jambi: "jambi",
      "Kepulauan Riau": "kepri",
      Lampung: "lampung",
      Riau: "riau",
      "Sumatera Barat": "sumbar",
      "Sumatera Selatan": "sumsel",
      "Sumatera Utara": "sumut",
    };

    const provinceFolder = provinceFolderMap[selectedProvince];

    if (!provinceFolder) return;

    console.log(`📊 Loading overlay data for ${selectedProvince}...`);

    // Don't auto-show any overlay by default - let user choose
    // setShowProvinceOverlay({ blue: false, green: false, total: false });

    Promise.all([
      fetch(`/data/provinces/${provinceFolder}/blue_carbon.geojson`).then(
        (res) => res.json()
      ),
      fetch(`/data/provinces/${provinceFolder}/green_carbon.geojson`).then(
        (res) => res.json()
      ),
      fetch(`/data/provinces/${provinceFolder}/total_carbon.geojson`).then(
        (res) => res.json()
      ),
    ])
      .then(([blue, green, total]) => {
        setProvinceOverlayData({
          [selectedProvince]: { blue, green, total },
        });
        // Store green carbon data for tree recommendations
        setLoadedGreenCarbonData(green);
        console.log(`✅ Overlay data loaded for ${selectedProvince}`);
        console.log(
          `   Blue: ${blue.features.length} tiles, Green: ${green.features.length} tiles, Total: ${total.features.length} tiles`
        );
      })
      .catch((err) => {
        console.error(
          `Error loading overlay data for ${selectedProvince}:`,
          err
        );
      });
  }, [selectedProvince]);

  const onMapClick = (event: MapLayerMouseEvent) => {
    const features = event.features;

    // Debug: Log all features and current state
    console.log("=== Map Click Debug ===");
    console.log("Features:", features);
    console.log("Selected Province:", selectedProvince);
    console.log("Selected Regency:", selectedRegency);
    if (features && features.length > 0) {
      console.log(
        "Feature layers:",
        features.map((f) => f.layer.id)
      );
      console.log(
        "Feature properties:",
        features.map((f) => f.properties)
      );
    }
    console.log("======================");

    // Priority 0: Check for Agam tree prediction (if Agam is selected and TIFF is loaded)
    if (selectedRegency === "Agam" && isTiffLoaded && showAgamRestoration) {
      const { lng, lat } = event.lngLat;

      // Check if click is within Agam TIFF bounds
      if (agamTiffReader.isWithinBounds(lng, lat)) {
        const prediction = agamTiffReader.getTreePrediction(lng, lat);

        if (prediction) {
          console.log("🌳 Tree prediction at clicked location:", prediction);

          // Handle unknown class translation
          let processedPrediction = prediction;
          if (prediction.name.startsWith("Unknown Class")) {
            processedPrediction = {
              ...prediction,
              name:
                language === "id"
                  ? `Kelas Tidak Dikenal ${prediction.value}`
                  : `Unknown Class ${prediction.value}`,
              description:
                language === "id"
                  ? `Nilai prediksi: ${prediction.value}`
                  : `Prediction value: ${prediction.value}`,
            };
          }

          setTreePredictionPopup({
            show: true,
            longitude: lng,
            latitude: lat,
            prediction: processedPrediction,
          });
          return;
        } else {
          console.log("No prediction data at this location");
        }
      }
    }

    if (!features || features.length === 0) return;

    // Priority 1: Check if clicked on heatmap for tree recommendations (only for Agam)
    // Tree recommendations are now only available for Agam through TIFF data
    // Heatmap layers (green/blue) are disabled for all regencies except Agam
    const heatmapFeature = features.find(
      (f) => f.layer.id === "green-heatmap" || f.layer.id === "blue-heatmap"
    );

    if (heatmapFeature) {
      console.log("🗺️ Heatmap clicked:", {
        selectedRegency,
        layerId: heatmapFeature.layer.id,
        isAgam: selectedRegency === "Agam",
      });

      if (selectedRegency !== "Agam") {
        console.warn("⚠️ Heatmap click ignored - not Agam regency");
        return;
      }
    }

    if (heatmapFeature && selectedRegency === "Agam") {
      if (isLoadingTrees) return;

      try {
        const treeIds = JSON.parse(heatmapFeature.properties?.trees || "[]");
        const recommendedTrees = findMatchingTrees(treeIds);

        if (recommendedTrees.length > 0) {
          console.log(
            `✅ Showing ${recommendedTrees.length} tree recommendations for Agam`
          );
          setPopupInfo({
            longitude: event.lngLat.lng,
            latitude: event.lngLat.lat,
            trees: recommendedTrees,
          });
        } else {
          console.warn(`⚠️ No matching trees found for IDs:`, treeIds);
          setPopupInfo(null);
        }
      } catch (e) {
        console.error("Failed to parse tree data:", e);
        setPopupInfo(null);
      }
      return;
    }

    // Priority 2: Check if clicked on regency (allow switching between regencies or selecting new regency)
    const regencyFeature = features.find(
      (f) =>
        f.layer.id === "regency-fill-clickable" ||
        f.layer.id === "regency-boundaries-line"
    );

    if (regencyFeature && selectedProvince) {
      const regencyName = regencyFeature.properties?.WADMKK;
      const regencyProvince = regencyFeature.properties?.WADMPR;

      if (regencyName) {
        // Check if this is a different regency than currently selected
        const isDifferentRegency = regencyName !== selectedRegency;

        // If clicking regency from different province, switch to that province first
        if (regencyProvince && regencyProvince !== selectedProvince) {
          console.log(
            `🔄 Switching from ${selectedProvince} to ${regencyProvince}`
          );
          setSelectedProvince(regencyProvince);
        }

        // If clicking a different regency, update selection and close popup
        if (isDifferentRegency) {
          console.log(`📍 Selecting regency: ${regencyName}`);
          setSelectedRegency(regencyName);
          setPopupInfo(null); // Close any open popup

          // Special handling for Agam - show restoration overlay
          if (regencyName === "Agam") {
            console.log("🔵 Agam selected - enabling restoration mode");
            setShowAgamRestoration(true);
            setActiveLayer("none"); // Start with no heatmap layer for Agam
          } else {
            console.log(`🔵 ${regencyName} selected - standard mode`);
            setShowAgamRestoration(false);
            // Let user manually select which layer to view
            // setActiveLayer("green"); // Removed auto-activation
          }

          return;
        }

        // If clicking the SAME regency (already selected), try to show tree recommendations
        // Tree recommendations only available for Agam
        if (!isLoadingTrees && regencyName === "Agam") {
          console.log(`🎯 Checking for tree recommendations in ${regencyName}`);

          try {
            // Get tree IDs from the regency feature properties
            const treeIds = JSON.parse(
              regencyFeature.properties?.trees || "[]"
            );

            if (treeIds.length > 0) {
              const recommendedTrees = findMatchingTrees(treeIds);

              if (recommendedTrees.length > 0) {
                console.log(
                  `✅ Found ${recommendedTrees.length} tree recommendations for ${regencyName}`
                );
                setPopupInfo({
                  longitude: event.lngLat.lng,
                  latitude: event.lngLat.lat,
                  trees: recommendedTrees,
                });
                return;
              } else {
                console.log(
                  `⚠️ Tree IDs found but no matching trees in database:`,
                  treeIds
                );
              }
            } else {
              console.log(
                `ℹ️ No tree recommendations available for ${regencyName}`
              );
            }
          } catch (e) {
            console.error("Failed to parse tree recommendations:", e);
          }
        }

        return;
      }
    }

    // Priority 3: Handle province click (allow switching between provinces directly)
    const provinceFeature = features.find(
      (f) => f.layer.id === "provinces-fill"
    );

    if (provinceFeature) {
      const provinceName = provinceFeature.properties?.PROVINSI;
      if (!provinceName) return;

      console.log(`🗺️ Switching to province: ${provinceName}`);

      setSelectedProvince(provinceName);
      setSelectedRegency(null); // Reset regency selection
      setShowAgamRestoration(false); // Hide Agam overlay when selecting province
      setShowRestorationLayer(false); // Hide restoration layer when zooming to province
      setActiveLayer("none"); // Reset heatmap layer when going back to province level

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

  // Helper function to get province carbon data (real or dummy)
  const getProvinceCarbonData = (provinceName: string) => {
    // Return real data with proper names
    const realData: Record<string, any> = {
      Aceh: {
        green_carbon: "53.29",
        blue_carbon: "44.4",
        avg_carbon_stock: "56.41",
        restoration_potential: "15.3",
        regencies: 23,
      },
      "Bangka Belitung": {
        green_carbon: "43.37",
        blue_carbon: "64.19",
        avg_carbon_stock: "38.37",
        restoration_potential: "12.5",
        regencies: 7,
      },
      Bengkulu: {
        green_carbon: "48.69",
        blue_carbon: "35.49",
        avg_carbon_stock: "46.36",
        restoration_potential: "13.1",
        regencies: 10,
      },
      Jambi: {
        green_carbon: "42.19",
        blue_carbon: "42.89",
        avg_carbon_stock: "39.48",
        restoration_potential: "12.8",
        regencies: 11,
      },
      "Kepulauan Riau": {
        green_carbon: "43.69",
        blue_carbon: "48.56",
        avg_carbon_stock: "38.86",
        restoration_potential: "8.9",
        regencies: 7,
      },
      Lampung: {
        green_carbon: "37.59",
        blue_carbon: "45.27",
        avg_carbon_stock: "28.36",
        restoration_potential: "7.8",
        regencies: 15,
      },
      Riau: {
        green_carbon: "42.19",
        blue_carbon: "50.7",
        avg_carbon_stock: "37.18",
        restoration_potential: "14.2",
        regencies: 12,
      },
      "Sumatera Barat": {
        green_carbon: "49.9",
        blue_carbon: "47.12",
        avg_carbon_stock: "46.13",
        restoration_potential: "15.3",
        regencies: 19,
      },
      "Sumatera Utara": {
        green_carbon: "50.42",
        blue_carbon: "48.49",
        avg_carbon_stock: "46.38",
        restoration_potential: "18.5",
        regencies: 33,
      },
      "Sumatera Selatan": {
        green_carbon: "45.87",
        blue_carbon: "70.39",
        avg_carbon_stock: "42.56",
        restoration_potential: "10.5",
        regencies: 17,
      },
    };

    return (
      realData[provinceName] || {
        green_carbon: "45.0",
        blue_carbon: "50.0",
        avg_carbon_stock: "42.5",
        restoration_potential: "10.0",
        regencies: 15,
      }
    );
  };

  // Helper function to get land cover data per province (from CSV)
  const getLandCoverData = (provinceName: string) => {
    const landCoverData: Record<string, any> = {
      "Bangka Belitung": {
        "Tree cover": 78.5,
        Shrubland: 0.55,
        Grassland: 10.65,
        Cropland: 0.65,
        "Built-up": 1.15,
        "Bare/sparse vegetation": 1.76,
        "Permanent water bodies": 3.11,
        "Herbaceous wetland": 0.11,
        Mangroves: 3.53,
      },
      "Sumatera Selatan": {
        "Tree cover": 79.23,
        Shrubland: 1.57,
        Grassland: 8.64,
        Cropland: 6.06,
        "Built-up": 0.85,
        "Bare/sparse vegetation": 0.14,
        "Permanent water bodies": 1.32,
        "Herbaceous wetland": 0.37,
        Mangroves: 1.82,
      },
      "Kepulauan Riau": {
        "Tree cover": 68.89,
        Shrubland: 0.2,
        Grassland: 9.34,
        Cropland: 0.13,
        "Built-up": 1.99,
        "Bare/sparse vegetation": 1.42,
        "Permanent water bodies": 11.27,
        "Herbaceous wetland": 0.17,
        Mangroves: 6.59,
      },
      Riau: {
        "Tree cover": 87.33,
        Shrubland: 0.81,
        Grassland: 6.38,
        Cropland: 0.86,
        "Built-up": 0.64,
        "Bare/sparse vegetation": 0.14,
        "Permanent water bodies": 1.65,
        "Herbaceous wetland": 0.12,
        Mangroves: 2.08,
      },
      Aceh: {
        "Tree cover": 89.25,
        Shrubland: 0.12,
        Grassland: 4.26,
        Cropland: 3.03,
        "Built-up": 0.68,
        "Bare/sparse vegetation": 0.17,
        "Permanent water bodies": 1.8,
        "Herbaceous wetland": 0.14,
        Mangroves: 0.55,
      },
      Bengkulu: {
        "Tree cover": 93.51,
        Shrubland: 0.03,
        Grassland: 2.06,
        Cropland: 1.67,
        "Built-up": 0.78,
        "Bare/sparse vegetation": 0.14,
        "Permanent water bodies": 1.72,
        "Herbaceous wetland": 0.02,
        Mangroves: 0.08,
      },
      Jambi: {
        "Tree cover": 90.83,
        Shrubland: 0.58,
        Grassland: 5.4,
        Cropland: 1.24,
        "Built-up": 0.64,
        "Bare/sparse vegetation": 0.16,
        "Permanent water bodies": 0.93,
        "Herbaceous wetland": 0.07,
        Mangroves: 0.15,
      },
      Lampung: {
        "Tree cover": 73.02,
        Shrubland: 0.16,
        Grassland: 6.32,
        Cropland: 15.22,
        "Built-up": 3.0,
        "Bare/sparse vegetation": 0.09,
        "Permanent water bodies": 1.49,
        "Herbaceous wetland": 0.48,
        Mangroves: 0.22,
      },
      "Sumatera Barat": {
        "Tree cover": 90.0,
        Shrubland: 0.03,
        Grassland: 2.97,
        Cropland: 3.18,
        "Built-up": 0.93,
        "Bare/sparse vegetation": 0.08,
        "Permanent water bodies": 2.49,
        "Herbaceous wetland": 0.01,
        Mangroves: 0.31,
      },
      "Sumatera Utara": {
        "Tree cover": 84.21,
        Shrubland: 0.08,
        Grassland: 6.57,
        Cropland: 4.28,
        "Built-up": 1.38,
        "Bare/sparse vegetation": 0.1,
        "Permanent water bodies": 2.63,
        "Herbaceous wetland": 0.04,
        Mangroves: 0.71,
      },
    };

    return landCoverData[provinceName] || null;
  };

  // Helper function to get regency data
  // Helper function to normalize names for lookup
  const normalizeName = (name: string): string => {
    return name.trim().toLowerCase().replace(/\s+/g, ""); // Remove all spaces for matching
  };

  // Helper function to find matching trees with fallback matching
  const findMatchingTrees = (treeIds: string[]): Tree[] => {
    const matchedTrees: Tree[] = [];
    const normalizeForMatch = (str: string) =>
      str.toLowerCase().replace(/[_\s-]/g, "");

    for (const searchId of treeIds) {
      // Try exact match first
      let tree = treeData.find((t) => t.id === searchId);

      // If no exact match, try fuzzy matching by normalized names
      if (!tree) {
        const normalizedSearchId = normalizeForMatch(searchId);
        tree = treeData.find((t) => {
          return (
            normalizeForMatch(t.id) === normalizedSearchId ||
            normalizeForMatch(t.local_name || "") === normalizedSearchId ||
            normalizeForMatch(t.scientific_name || "") === normalizedSearchId
          );
        });
      }

      if (tree && !matchedTrees.find((t) => t.id === tree!.id)) {
        matchedTrees.push(tree);
      }
    }

    return matchedTrees;
  };

  // Manual mapping for regency names with different spellings between GeoJSON and stats
  const regencyNameMapping: { [key: string]: string } = {
    "Kota Padang Sidempuan": "Kota Padangsidimpuan",
    "Kota Tanjung Balai": "Kota Tanjungbalai",
    "Batu Bara": "Batubara",
    "Kota Padang Panjang": "Kota Padangpanjang",
    "Muko Muko": "Mukomuko",
  };

  const getRegencyData = (
    provinceName: string | null,
    regencyName: string | null
  ) => {
    // Special case for Agam with real data
    if (regencyName === "Agam" && provinceName === "Sumatera Barat") {
      return {
        districts: 16,
        area_km2: 2232.3,
        avg_carbon_stock: 38.72,
        blue_carbon: 41.55,
        green_carbon: 42.8,
        restoration_potential: 2.5,
        has_real_data: true,
      };
    }

    // Helper to generate varied dummy data based on regency name
    const generateDummyData = (name: string, districts: number = 12) => {
      // Use name length as seed for variation
      const seed = name ? name.length : 10;
      const variance = (seed % 5) + 1; // 1-5

      return {
        districts,
        area_km2: 1800.0 + variance * 300, // 2100 - 3300
        avg_carbon_stock: 38.5 + variance * 4.2, // ~38 - 59
        blue_carbon: 28.3 + variance * 5.5, // ~28 - 56
        green_carbon: 115.6 + variance * 12.8, // ~115 - 180
        restoration_potential: 1.8 + variance * 0.35, // ~1.8 - 3.5
        has_real_data: false,
      };
    };

    // Return dummy data if either parameter is null
    if (!provinceName || !regencyName) {
      return generateDummyData("default", 12);
    }

    // Apply manual mapping if exists
    const mappedRegencyName = regencyNameMapping[regencyName] || regencyName;

    let foundData = null;

    // Try exact match first
    if (
      regencyStats &&
      regencyStats[provinceName] &&
      regencyStats[provinceName][mappedRegencyName]
    ) {
      foundData = regencyStats[provinceName][mappedRegencyName];
    }

    // Try fuzzy match with normalized names if exact match fails
    if (!foundData && regencyStats && regencyStats[provinceName]) {
      const normalizedSearchName = normalizeName(mappedRegencyName);

      // Find matching regency with normalized comparison
      const matchedRegencyName = Object.keys(regencyStats[provinceName]).find(
        (key) => normalizeName(key) === normalizedSearchName
      );

      if (matchedRegencyName) {
        console.log(
          `✅ Found fuzzy match: "${regencyName}" -> "${matchedRegencyName}"`
        );
        foundData = regencyStats[provinceName][matchedRegencyName];
      }
    }

    // If data found, enrich with dummy data for fields that are 0
    if (foundData) {
      const dummyData = generateDummyData(regencyName, foundData.districts);

      // Check if we have real carbon data (all non-zero)
      const hasRealCarbonData =
        foundData.area_km2 > 0 &&
        foundData.avg_carbon_stock > 0 &&
        foundData.blue_carbon > 0 &&
        foundData.green_carbon > 0;

      return {
        districts: foundData.districts, // Always use real districts count
        area_km2:
          foundData.area_km2 > 0 ? foundData.area_km2 : dummyData.area_km2,
        avg_carbon_stock:
          foundData.avg_carbon_stock > 0
            ? foundData.avg_carbon_stock
            : dummyData.avg_carbon_stock,
        blue_carbon:
          foundData.blue_carbon > 0
            ? foundData.blue_carbon
            : dummyData.blue_carbon,
        green_carbon:
          foundData.green_carbon > 0
            ? foundData.green_carbon
            : dummyData.green_carbon,
        restoration_potential:
          foundData.restoration_potential > 0
            ? foundData.restoration_potential
            : dummyData.restoration_potential,
        has_real_data: hasRealCarbonData, // Only true if all carbon data is real
      };
    }

    console.warn(
      `⚠️ No data found for ${regencyName}, ${provinceName} - using dummy data`
    );

    // Return full dummy data
    return generateDummyData(regencyName, 12);
  };

  const handleResetView = () => {
    setSelectedProvince(null);
    setSelectedRegency(null);
    setShowAgamRestoration(false);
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
    setExportStatus({
      show: true,
      message: translations[language].processingMap,
      type: "info",
    });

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
          message: `${translations[language].downloadedAs} ${fileName}`,
          type: "success",
        });
      } catch (err) {
        console.error("Error exporting map:", err);
        setExportStatus({
          show: true,
          message: translations[language].downloadFailed,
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
  };

  const handleExportProvinceData = async () => {
    if (!selectedProvince) return;

    setIsExporting(true);
    setExportStatus({
      show: true,
      message: translations[language].downloadingGeoJSON,
      type: "info",
    });

    try {
      const response = await fetch(
        "/data/indonesia_regencies_enriched.geojson"
      );

      if (!response.ok) throw new Error("Failed to load data");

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
        message: `${translations[language].geojsonDownloaded} (${provinceFeatures.length} features)`,
        type: "success",
      });
    } catch (err) {
      console.error("Error exporting data:", err);
      setExportStatus({
        show: true,
        message: translations[language].geojsonDownloadFailed,
        type: "error",
      });
    } finally {
      setIsExporting(false);
      setTimeout(
        () => setExportStatus({ show: false, message: "", type: "info" }),
        3000
      );
    }
  };

  const onMapMouseMove = (event: MapLayerMouseEvent) => {
    const map = mapRef.current?.getMap();
    if (!map) return;

    if (event.features && event.features.length > 0) {
      // Debug: Log features on hover
      console.log(
        "Hover features:",
        event.features.map((f) => f.layer.id)
      );

      // Check for province hover
      const provinceFeature = event.features.find(
        (f) => f.layer.id === "provinces-fill"
      );
      if (provinceFeature && !selectedProvince) {
        setHoveredProvinceId(provinceFeature.id || null);
        map.getCanvas().style.cursor = "pointer";
        return;
      }

      // Check for regency hover when province is selected
      const regencyFeature = event.features.find(
        (f) =>
          f.layer.id === "regency-fill-clickable" ||
          f.layer.id === "regency-boundaries-line"
      );
      if (regencyFeature && selectedProvince) {
        const regencyName = regencyFeature.properties?.WADMKK;

        // Show pointer cursor for all regencies (both for selection and tree recommendations)
        if (!selectedRegency || regencyName !== selectedRegency) {
          // Hovering over different regency - show pointer for selection
          console.log("REGENCY HOVER (selection):", regencyName);
        } else {
          // Hovering over same regency - show pointer for tree recommendations
          console.log("REGENCY HOVER (tree recommendations):", regencyName);
        }

        map.getCanvas().style.cursor = "pointer";
        setHoveredProvinceId(null);
        return;
      }

      // Check for heatmap hover
      const heatmapFeature = event.features.find(
        (f) => f.layer.id === "green-heatmap" || f.layer.id === "blue-heatmap"
      );
      if (heatmapFeature && selectedRegency) {
        map.getCanvas().style.cursor = "pointer";
        return;
      }

      setHoveredProvinceId(null);
      map.getCanvas().style.cursor = "";
    } else {
      setHoveredProvinceId(null);
      map.getCanvas().style.cursor = "";
    }
  };

  const onMapMouseLeave = () => {
    setHoveredProvinceId(null);
    const map = mapRef.current?.getMap();
    if (map) {
      map.getCanvas().style.cursor = "";
    }
  };

  const handleMapLoad = () => {
    setIsLoadingMap(false);
    setMapReady(true);
  };

  const handleMapError = (evt: any) => {
    console.error("Map error:", evt);
    console.error("Error details:", {
      error: evt.error,
      message: evt.error?.message,
      stack: evt.error?.stack,
      type: evt.type,
      target: evt.target,
      sourceId: evt.sourceId,
      isSourceLoaded: evt.isSourceLoaded,
    });

    // Don't show error to user for minor/expected issues
    const errorMessage = evt.error?.message || "";
    if (
      errorMessage.includes("remove") ||
      errorMessage.includes("source") ||
      errorMessage.includes("layer") ||
      errorMessage.includes("Style is not done loading") ||
      errorMessage.includes("does not exist")
    ) {
      console.warn("Non-critical map error, continuing...");
      return;
    }

    setError(translations[language].errLoadMap);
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

    // Show Agam restoration layer if applicable
    if (regencyName === "Agam") {
      setShowAgamRestoration(true);
    } else {
      setShowAgamRestoration(false);
    }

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

      // Set province and regency AFTER calculating bounds
      // This prevents useEffect from interfering with zoom
      setSelectedProvince(provinceName);
      setSelectedRegency(regencyName);

      // Delay zoom slightly to ensure state is set
      setTimeout(() => {
        mapRef.current?.fitBounds(
          [
            [bounds.minLng, bounds.minLat],
            [bounds.maxLng, bounds.maxLat],
          ],
          { padding: 80, duration: 1500, maxZoom: 11 }
        );
      }, 100);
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

  // Whether overlay data for the currently selected province is available
  const provinceOverlayAvailable =
    selectedProvince && provinceOverlayData[selectedProvince] ? true : false;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-linear-to-br from-slate-50 to-slate-100">
      {/* Onboarding Tutorial */}
      {showTutorial && (
        <OnboardingTutorial onComplete={handleTutorialComplete} />
      )}

      {/* Legend - Province Total Carbon (gradient red -> green) */}
      {showProvinceOverlay.total &&
        selectedProvince &&
        !selectedRegency &&
        isLegendVisible && (
          <div
            className="absolute bottom-6 left-44 backdrop-blur-lg bg-white/90 p-4 rounded-xl shadow-lg border border-white/20 transition-all duration-300 ease-out"
            style={{
              zIndex: 9,
            }}
          >
            <h4 className="font-bold text-sm text-gray-800 mb-3 flex items-center gap-2">
              <svg
                className="w-4 h-4 text-purple-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M3 12v3c0 1.657 3.134 3 7 3s7-1.343 7-3v-3c0 1.657-3.134 3-7 3s-7-1.343-7-3z" />
                <path d="M3 7v3c0 1.657 3.134 3 7 3s7-1.343 7-3V7c0 1.657-3.134 3-7 3S3 8.657 3 7z" />
                <path d="M17 5c0 1.657-3.134 3-7 3S3 6.657 3 5s3.134-3 7-3 7 1.343 7 3z" />
              </svg>
              {translations[language].carbonLegendTitle}
            </h4>
            <div className="space-y-3">
              {/* Gradient Bar */}
              <div className="relative">
                <div
                  className="h-6 rounded-lg bg-linear-to-r from-red-500 via-yellow-400 to-emerald-500"
                  style={{
                    boxShadow: "inset 0 1px 3px rgba(0,0,0,0.1)",
                  }}
                ></div>
                <div className="flex justify-between mt-2 text-xs text-gray-600">
                  <span className="font-semibold">
                    {translations[language].low}
                  </span>
                  <span className="font-semibold">
                    {translations[language].high}
                  </span>
                </div>
              </div>
            </div>
          </div>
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
              {translations[language].loadingTitle}
            </h3>
            <p className="text-sm text-gray-600">
              {translations[language].loadingSubtitle}
            </p>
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
                  {translations[language].errorTitle}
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
          <div
            className="backdrop-blur-lg bg-white/95 rounded-xl shadow-lg border border-gray-200 px-2 py-2"
            data-tour="toolbar"
          >
            <div className="flex items-center gap-1">
              {/* Search Button/Field */}
              <div className="relative" data-tour="search-box">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  onFocus={() =>
                    searchResults.length > 0 && setShowSearchResults(true)
                  }
                  placeholder={translations[language].searchPlaceholder}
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
                          {translations[language].notFoundTitle}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {translations[language].tryAnother}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Vertical Divider */}
              <div className="w-px h-8 bg-gray-300"></div>

              {/* Language selector */}
              <div className="flex items-center px-2">
                <label htmlFor="scar-lang" className="sr-only">
                  Language
                </label>
                <select
                  id="scar-lang"
                  value={language}
                  onChange={(e) => {
                    const v = e.target.value as Language;
                    setLanguage(v);
                    try {
                      localStorage.setItem("language", v);
                    } catch (err) {
                      /* ignore */
                    }
                  }}
                  className="text-sm bg-white/95 text-gray-700 border border-gray-200 rounded px-2 py-1 focus:outline-none"
                  title="Language"
                >
                  <option value="id">ID</option>
                  <option value="en">EN</option>
                </select>
              </div>

              {/* Vertical Divider */}
              <div className="w-px h-8 bg-gray-300"></div>

              {/* Fullscreen Button */}
              <button
                data-tour="fullscreen-button"
                onClick={toggleFullscreen}
                className="group relative px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-all duration-200"
                title={translations[language].fullscreen}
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
                    {isFullscreen
                      ? translations[language].exit
                      : translations[language].fullscreen}
                  </span>
                </div>
              </button>

              {/* Vertical Divider */}
              <div className="w-px h-8 bg-gray-300"></div>

              {/* Share Button */}
              <button
                onClick={handleShare}
                className="group relative px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-all duration-200"
                title={translations[language].shareMapTitle}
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
                    {translations[language].share}
                  </span>
                </div>
              </button>

              {/* Vertical Divider */}
              <div className="w-px h-8 bg-gray-300"></div>

              {/* Settings Button */}
              <button
                onClick={() => setShowSettingsModal(true)}
                className="group relative px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-all duration-200"
                title={translations[language].settings}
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
                    {translations[language].settings}
                  </span>
                </div>
              </button>

              {/* Vertical Divider */}
              <div className="w-px h-8 bg-gray-300"></div>

              {/* Help Button */}
              <button
                onClick={() => setShowHelpModal(true)}
                className="group relative px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-all duration-200"
                title={translations[language].helpTitle}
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
                    {translations[language].helpLabel}
                  </span>
                </div>
              </button>

              {/* Vertical Divider */}
              <div className="w-px h-8 bg-gray-300"></div>

              {/* Hide Toolbar Button */}
              <button
                onClick={() => setIsToolbarVisible(false)}
                className="group relative px-3 py-2.5 rounded-lg hover:bg-gray-100 transition-all duration-200"
                title={translations[language].hideMenuTitle}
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
          title={translations[language].showMenuTitle}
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
        title={
          isPanelVisible
            ? translations[language].hidePanel
            : translations[language].showPanel
        }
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
        className={`absolute top-6 left-24 z-10 backdrop-blur-lg bg-white/90 p-6 rounded-2xl shadow-2xl border border-white/20 max-w-sm overflow-y-auto transition-all duration-500 ease-in-out ${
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
        {selectedRegency ? (
          // Panel for Regency (Kabupaten) Level
          <div className="space-y-4">
            {/* Header */}
            <div className="border-b border-gray-200 pb-3">
              {selectedRegency === "Agam" ? (
                <>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                    {translations[language].analysisRestoration}
                  </span>
                  <h3 className="font-bold text-2xl text-gray-800 leading-tight">
                    Kabupaten {selectedRegency}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Provinsi {selectedProvince}
                  </p>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      {translations[language].analysisRegency}
                    </span>
                  </div>
                  <h3 className="font-bold text-2xl text-gray-800 leading-tight">
                    {selectedRegency}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {selectedProvince}
                  </p>
                </>
              )}
            </div>

            {/* Restoration Potential - Only for Agam, placed right after title */}
            {selectedRegency === "Agam" && showAgamRestoration && (
              <>
                <div className="bg-linear-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
                  <h4 className="font-semibold text-sm text-gray-800 mb-2 flex items-center gap-2">
                    <svg
                      className="w-4 h-4 text-green-600"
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
                    {translations[language].restorationTitle}
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {translations[language].restorationDesc}
                  </p>
                </div>

                {/* Tree Prediction Available Notice - Only for Agam */}
                <div className="bg-linear-to-r from-emerald-50 via-green-50 to-teal-50 p-4 rounded-xl border-2 border-green-300">
                  <div className="flex items-start gap-3">
                    <div className="shrink-0 w-10 h-10 bg-linear-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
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
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-sm text-green-800 mb-1.5 flex items-center gap-1">
                        {language === "id"
                          ? "🌳 Prediksi Spesies Pohon Tersedia!"
                          : "🌳 Tree Species Prediction Available!"}
                      </h4>
                      <p className="text-xs text-gray-700 leading-relaxed mb-2">
                        {language === "id"
                          ? "Klik di mana saja pada peta Agam untuk melihat prediksi spesies pohon yang cocok untuk lokasi tersebut berdasarkan data geospasial riil."
                          : "Click anywhere on Agam map to see tree species predictions suitable for that location based on real geospatial data."}
                      </p>
                      <div className="flex items-center gap-1.5 text-xs text-green-700 font-medium">
                        <svg
                          className="w-3.5 h-3.5"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                            clipRule="evenodd"
                          />
                        </svg>
                        {language === "id"
                          ? "Data dari analisis TIFF geospasial"
                          : "Data from geospatial TIFF analysis"}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Statistics Summary */}
            <div className="bg-linear-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
              <h4 className="font-semibold text-sm text-gray-800 mb-3 flex items-center gap-2">
                <svg
                  className="w-4 h-4 text-blue-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                </svg>
                {translations[language].statsTitle}
                {getRegencyData(selectedProvince, selectedRegency)
                  .has_real_data && (
                  <span className="ml-auto px-2 py-0.5 bg-blue-600 text-white text-[9px] font-bold rounded">
                    {translations[language].dataRealBadge}
                  </span>
                )}
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="text-2xl font-bold text-blue-600">
                    {
                      getRegencyData(selectedProvince, selectedRegency)
                        .districts
                    }
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    {translations[language].districtsLabel}
                  </div>
                </div>
                <div className="bg-white p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Leaf className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    {getRegencyData(
                      selectedProvince,
                      selectedRegency
                    ).avg_carbon_stock.toFixed(1)}
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    {translations[language].avgCarbonLabel}
                  </div>
                </div>
              </div>
            </div>

            {/* Carbon Stock Cards */}
            <div className="grid grid-cols-2 gap-3">
              {/* Green Carbon */}
              <div className="bg-linear-to-br from-green-50 to-green-100 p-3 rounded-xl border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <svg
                    className="w-3 h-3 text-green-600"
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
                  <h4 className="font-semibold text-xs text-green-800">
                    {translations[language].greenCarbonLabel}
                  </h4>
                </div>
                <div className="text-xl font-bold text-green-700">
                  {getRegencyData(
                    selectedProvince,
                    selectedRegency
                  ).green_carbon.toFixed(1)}
                </div>
                <div className="text-[10px] text-green-600 mt-1">TonC/Ha</div>
              </div>

              {/* Blue Carbon */}
              <div className="bg-linear-to-br from-blue-50 to-blue-100 p-3 rounded-xl border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <svg
                    className="w-3 h-3 text-blue-600"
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
                  <h4 className="font-semibold text-xs text-blue-800">
                    {translations[language].blueCarbonLabel}
                  </h4>
                </div>
                <div className="text-xl font-bold text-blue-700">
                  {getRegencyData(
                    selectedProvince,
                    selectedRegency
                  ).blue_carbon.toFixed(1)}
                </div>
                <div className="text-[10px] text-blue-600 mt-1">TonC/Ha</div>
              </div>
            </div>

            {/* Tree Recommendations Hint - for non-Agam regencies */}
            {selectedRegency !== "Agam" && (
              <div className="bg-linear-to-r from-emerald-50 via-green-50 to-teal-50 p-4 rounded-xl border-2 border-green-200 shadow-sm animate-pulse-slow">
                <div className="flex items-start gap-3">
                  <div className="shrink-0 w-10 h-10 bg-linear-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-md">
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
                        d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
                      />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-sm text-gray-800 mb-1.5">
                      {translations[language].recommendTitle}
                    </h4>
                    <p className="text-xs text-gray-700 leading-relaxed">
                      {translations[language].recommendInstruction}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Back to Province Button */}
            <button
              onClick={() => {
                setSelectedRegency(null);
                setShowAgamRestoration(false);
                setActiveLayer("none"); // Reset heatmap when going back to province
              }}
              className="w-full px-5 py-3 rounded-xl font-semibold text-sm bg-linear-to-r from-gray-600 to-gray-500 text-white hover:from-gray-700 hover:to-gray-600 shadow-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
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
              {translations[language].backToProvince} {selectedProvince}
            </button>

            {/* Export Button */}
            <button
              onClick={handleExportMapImage}
              disabled={isExporting}
              className={`w-full px-5 py-3 rounded-xl font-semibold text-sm transition-all duration-300 transform flex items-center justify-center gap-2 ${
                isExporting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-linear-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 shadow-lg hover:scale-[1.02] active:scale-[0.98]"
              }`}
            >
              {isExporting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  {translations[language].exporting}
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
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  {translations[language].exportButtonLabel}
                </>
              )}
            </button>
          </div>
        ) : selectedProvince ? (
          // Panel for Province Level
          <div className="space-y-4">
            {/* Header */}
            <div className="border-b border-gray-200 pb-3">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {translations[language].provinceAnalysis}
                </span>
              </div>
              <h3 className="font-bold text-2xl text-gray-800 leading-tight">
                {selectedProvince}
              </h3>
              {/* Badge Data Riil - All 10 provinces */}
              {[
                "Aceh",
                "Kepulauan Bangka Belitung",
                "Bengkulu",
                "Jambi",
                "Kepulauan Riau",
                "Lampung",
                "Riau",
                "Sumatera Barat",
                "Sumatera Selatan",
                "Sumatera Utara",
              ].includes(selectedProvince) && (
                <div className="mt-2 inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                  <svg
                    className="w-3 h-3"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="text-[10px] font-semibold">
                    Data Riil 2024
                  </span>
                </div>
              )}
            </div>

            {/* Stok Karbon Cards */}
            <div className="grid grid-cols-2 gap-3">
              {/* Green Carbon */}
              <div className="bg-linear-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <svg
                    className="w-4 h-4 text-green-600"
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
                  <h4 className="font-semibold text-xs text-green-800">
                    {translations[language].greenCarbonLabel}
                  </h4>
                </div>
                <div className="text-2xl font-bold text-green-700">
                  {getProvinceCarbonData(selectedProvince).green_carbon}
                </div>
                <div className="text-[10px] text-green-600 mt-1">TonC/Ha</div>
              </div>

              {/* Blue Carbon */}
              <div className="bg-linear-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <svg
                    className="w-4 h-4 text-blue-600"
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
                  <h4 className="font-semibold text-xs text-blue-800">
                    {translations[language].blueCarbonLabel}
                  </h4>
                </div>
                <div className="text-2xl font-bold text-blue-700">
                  {getProvinceCarbonData(selectedProvince).blue_carbon}
                </div>
                <div className="text-[10px] text-blue-600 mt-1">TonC/Ha</div>
              </div>

              {/* Stok Karbon Rerata */}
              <div className="bg-linear-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
                <div className="flex items-center gap-2 mb-2">
                  <svg
                    className="w-4 h-4 text-purple-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                  </svg>
                  <h4 className="font-semibold text-xs text-purple-800">
                    {translations[language].carbonLegendTitle}
                  </h4>
                </div>
                <div className="text-2xl font-bold text-purple-700">
                  {getProvinceCarbonData(selectedProvince).avg_carbon_stock}
                </div>
                <div className="text-[10px] text-purple-600 mt-1">TonC/Ha</div>
              </div>
            </div>

            {/* Carbon Overlay Controls - All 10 Provinces with Real Data */}
            {[
              "Aceh",
              "Kepulauan Bangka Belitung",
              "Bengkulu",
              "Jambi",
              "Kepulauan Riau",
              "Lampung",
              "Riau",
              "Sumatera Barat",
              "Sumatera Selatan",
              "Sumatera Utara",
            ].includes(selectedProvince) && (
              <div className="bg-linear-to-br from-indigo-50 to-indigo-100 p-4 rounded-xl border border-indigo-200">
                <div className="flex items-center gap-2 mb-3">
                  <svg
                    className="w-4 h-4 text-indigo-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M3 12v3c0 1.657 3.134 3 7 3s7-1.343 7-3v-3c0 1.657-3.134 3-7 3s-7-1.343-7-3z" />
                    <path d="M3 7v3c0 1.657 3.134 3 7 3s7-1.343 7-3V7c0 1.657-3.134 3-7 3S3 8.657 3 7z" />
                    <path d="M17 5c0 1.657-3.134 3-7 3S3 6.657 3 5s3.134-3 7-3 7 1.343 7 3z" />
                  </svg>
                  <h4 className="font-semibold text-sm text-indigo-800">
                    {translations[language].visualRealDataTitle}
                  </h4>
                </div>
                <p className="text-xs text-indigo-700 mb-3">
                  {translations[language].visualRealDataDesc}
                </p>
                <div className="space-y-2">
                  {/* Green Carbon Toggle */}
                  <button
                    onClick={() => {
                      if (!provinceOverlayAvailable) return;
                      setShowProvinceOverlay((prev) => ({
                        ...prev,
                        green: !prev.green,
                        blue: false,
                        total: false,
                      }));
                    }}
                    disabled={!provinceOverlayAvailable}
                    className={`w-full px-3 py-2 rounded-lg font-medium text-xs transition-all ${
                      showProvinceOverlay.green
                        ? "bg-green-600 text-white shadow-md"
                        : "bg-white text-green-700 hover:bg-green-50 border border-green-200"
                    } ${
                      !provinceOverlayAvailable
                        ? "opacity-60 cursor-not-allowed"
                        : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>🌳 {translations[language].greenCarbonLabel}</span>{" "}
                      {showProvinceOverlay.green && <span>✓</span>}
                    </div>
                  </button>

                  {/* Blue Carbon Toggle */}
                  <button
                    onClick={() => {
                      if (!provinceOverlayAvailable) return;
                      setShowProvinceOverlay((prev) => ({
                        ...prev,
                        blue: !prev.blue,
                        green: false,
                        total: false,
                      }));
                    }}
                    disabled={!provinceOverlayAvailable}
                    className={`w-full px-3 py-2 rounded-lg font-medium text-xs transition-all ${
                      showProvinceOverlay.blue
                        ? "bg-blue-600 text-white shadow-md"
                        : "bg-white text-blue-700 hover:bg-blue-50 border border-blue-200"
                    } ${
                      !provinceOverlayAvailable
                        ? "opacity-60 cursor-not-allowed"
                        : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>🌊 {translations[language].blueCarbonLabel}</span>{" "}
                      {showProvinceOverlay.blue && <span>✓</span>}
                    </div>
                  </button>

                  {/* Total Carbon Toggle */}
                  <button
                    onClick={() => {
                      if (!provinceOverlayAvailable) return;
                      setShowProvinceOverlay((prev) => ({
                        ...prev,
                        total: !prev.total,
                        blue: false,
                        green: false,
                      }));
                    }}
                    disabled={!provinceOverlayAvailable}
                    className={`w-full px-3 py-2 rounded-lg font-medium text-xs transition-all ${
                      showProvinceOverlay.total
                        ? "bg-purple-600 text-white shadow-md"
                        : "bg-white text-purple-700 hover:bg-purple-50 border border-purple-200"
                    } ${
                      !provinceOverlayAvailable
                        ? "opacity-60 cursor-not-allowed"
                        : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>📊 Total Carbon</span>
                      {showProvinceOverlay.total && <span>✓</span>}
                    </div>
                  </button>
                </div>
                <div className="mt-3 pt-3 border-t border-indigo-200">
                  <p className="text-[11px] text-indigo-600 font-medium">
                    {translations[language].unitTonCPerHa}
                  </p>
                  <p className="text-[10px] text-indigo-600 italic mt-1">
                    {provinceCarbonStats?.[selectedProvince]?.tiles?.total || 0}{" "}
                    tiles • Data GIS 2024
                  </p>
                  {/* gradient moved to the legend panel (kept out of this control) */}
                </div>
              </div>
            )}

            {/* Lihat Statistik Button */}
            <button
              data-tour="stats-button"
              onClick={() => setIsStatsVisible(!isStatsVisible)}
              className={`w-full px-5 py-3 rounded-xl font-semibold text-sm transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 ${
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
              {isStatsVisible
                ? translations[language].statsToggleHide
                : translations[language].statsToggleShow}
            </button>

            {/* Helpful Instructions */}
            <div className="space-y-2">
              {/* Province-level green hint removed per request */}

              {/* Kabupaten Click Hint */}
              <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                <p className="text-xs text-blue-800 leading-relaxed">
                  {translations[language].statsInstruction}
                </p>
              </div>
            </div>

            {/* Reset Button */}
            <button
              data-tour="reset-button"
              onClick={handleResetView}
              className="w-full px-5 py-3 rounded-xl font-semibold text-sm bg-linear-to-r from-red-500 to-pink-500 text-white hover:from-red-600 hover:to-pink-600 shadow-lg shadow-red-500/30 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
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
              {translations[language].backToMap}
            </button>

            {/* Export Button */}
            <button
              onClick={handleExportMapImage}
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
                  {translations[language].exporting}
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
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  {translations[language].exportPngLabel}
                </>
              )}
            </button>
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
                  SCAR
                </h3>
                <p className="text-xs text-gray-500 font-medium">
                  Restoration Map
                </p>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-linear-to-r from-transparent via-gray-300 to-transparent"></div>

            {/* Action Buttons Row */}
            <div className="grid grid-cols-2 gap-2">
              {/* Panduan Button */}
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
                {translations[language].tutorial}
              </button>

              {/* Statistik Pulau Button */}
              <button
                onClick={() => setIsIslandStatsVisible(!isIslandStatsVisible)}
                className={`w-full px-3 py-2 text-xs font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                  isIslandStatsVisible
                    ? "bg-purple-600 hover:bg-purple-700 text-white"
                    : "bg-white hover:bg-purple-50 text-purple-600 border border-purple-200 hover:border-purple-300"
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
                {translations[language].statsLabel}
              </button>
            </div>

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
                    {translations[language].startExploreTitle}
                  </span>
                  <br />
                  {translations[language].startExploreDesc}
                </p>
              </div>

              {/* Action Buttons - Clear primary actions */}
              <div className="space-y-2" data-tour="layer-buttons">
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
                  {showCarbonStock
                    ? `${translations[language].activeLabel} `
                    : ""}
                  {translations[language].carbonLegendTitle}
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
                  <Leaf className="w-4 h-4" />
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
                  {showProvinceGreenCarbon
                    ? `${translations[language].activeLabel} `
                    : ""}
                  {translations[language].greenCarbonLabel}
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
                  <Droplets className="w-4 h-4" />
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
                  {showProvinceBlueCarbon
                    ? `${translations[language].activeLabel} `
                    : ""}
                  {translations[language].blueCarbonLabel}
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
                      <span className="font-semibold">
                        {translations[language].analysisDetail}
                      </span>{" "}
                      {translations[language].analysisProvinceInstruction}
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
                  {translations[language].greenCarbonLabel}
                </div>
                <div className="text-green-600 text-xs">
                  {translations[language].greenCarbonDesc}
                </div>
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
                  {translations[language].blueCarbonLabel}
                </div>
                <div className="text-blue-600 text-xs">
                  {translations[language].blueCarbonDesc}
                </div>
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

      {/* Statistics Panel - Right Side - Only show at province level, not regency level */}
      {selectedProvince && !selectedRegency && isStatsVisible && (
        <div
          className="statistics-panel absolute top-24 right-6 backdrop-blur-lg bg-white/95 p-6 rounded-2xl shadow-2xl border border-white/20 w-96 max-h-[calc(100vh-8rem)] overflow-y-auto transition-all duration-500 animate-fadeIn"
          style={{ zIndex: 10001 }}
        >
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200">
            <div>
              <h3 className="font-bold text-lg text-gray-800">
                {translations[language].statsPanelTitle}
              </h3>
              <p className="text-xs text-gray-500 mt-1">{selectedProvince}</p>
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

          {/* Statistics Summary Cards - Horizontal Layout */}
          <div className="grid grid-cols-1 gap-3 mb-6">
            {/* Total Kabupaten/Kota */}
            <div className="bg-linear-to-br from-blue-50 to-blue-100 p-3 rounded-xl border border-blue-200">
              <div className="flex items-center gap-1.5 mb-2">
                <svg
                  className="w-4 h-4 text-blue-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                </svg>
                <h4 className="font-semibold text-xs text-blue-800">
                  {language === "en" ? "Regency/City" : "Kabupaten/Kota"}
                </h4>
              </div>
              <div className="text-2xl font-bold text-blue-700">
                {getProvinceCarbonData(selectedProvince).regencies}
              </div>
              <div className="text-[10px] text-blue-600 mt-1">
                {translations[language].adminAreaLabel}
              </div>
            </div>
          </div>

          {/* Pie Chart - Jenis Tutupan Lahan */}
          <div className="bg-white p-4 rounded-xl border border-gray-300 shadow-sm">
            <h4 className="font-semibold text-sm text-gray-900 mb-4 flex items-center gap-2">
              <svg
                className="w-5 h-5 text-gray-700"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
                <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
              </svg>
              {translations[language].pieChartTitle}
            </h4>

            {/* Pie Chart SVG - Dynamic from real data */}
            {(() => {
              const landCoverData = getLandCoverData(selectedProvince);
              if (!landCoverData) {
                return (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    {translations[language].dataUnavailable}
                  </div>
                );
              }

              // Map land cover categories to display names and colors
              const categories = [
                {
                  key: "Tree cover",
                  name: translations[language].land_tree,
                  color: "#059669",
                  hoverColor: "#047857",
                },
                {
                  key: "Shrubland",
                  name: translations[language].land_shrub,
                  color: "#a3e635",
                  hoverColor: "#84cc16",
                },
                {
                  key: "Grassland",
                  name: translations[language].land_grass,
                  color: "#84cc16",
                  hoverColor: "#65a30d",
                },
                {
                  key: "Cropland",
                  name: translations[language].land_cropland,
                  color: "#eab308",
                  hoverColor: "#ca8a04",
                },
                {
                  key: "Built-up",
                  name: translations[language].land_built,
                  color: "#ef4444",
                  hoverColor: "#dc2626",
                },
                {
                  key: "Bare/sparse vegetation",
                  name: translations[language].land_bare,
                  color: "#9ca3af",
                  hoverColor: "#6b7280",
                },
                {
                  key: "Permanent water bodies",
                  name: translations[language].land_water,
                  color: "#3b82f6",
                  hoverColor: "#2563eb",
                },
                {
                  key: "Herbaceous wetland",
                  name: translations[language].land_wetland,
                  color: "#10b981",
                  hoverColor: "#059669",
                },
                {
                  key: "Mangroves",
                  name: translations[language].land_mangrove,
                  color: "#14b8a6",
                  hoverColor: "#0d9488",
                },
              ];

              // Calculate cumulative offsets for each segment
              const radius = 75;
              const circumference = 2 * Math.PI * radius;
              let cumulativeOffset = 0;

              return (
                <>
                  <div className="flex justify-center mb-4 py-2 relative">
                    <svg viewBox="0 0 240 240" className="w-56 h-56">
                      {categories.map((category, index) => {
                        const percentage = landCoverData[category.key] || 0;
                        if (percentage === 0) return null;

                        const dashLength = (percentage / 100) * circumference;
                        const segmentOffset = cumulativeOffset;
                        cumulativeOffset += dashLength;

                        return (
                          <circle
                            key={category.key}
                            cx="120"
                            cy="120"
                            r={radius}
                            fill="transparent"
                            stroke={category.color}
                            strokeWidth="50"
                            strokeDasharray={`${dashLength} ${circumference}`}
                            strokeDashoffset={-segmentOffset}
                            transform="rotate(-90 120 120)"
                            className="cursor-pointer transition-all duration-200"
                            style={{
                              opacity:
                                hoveredLandCover === null ||
                                hoveredLandCover === category.name
                                  ? 1
                                  : 0.3,
                              filter:
                                hoveredLandCover === category.name
                                  ? `drop-shadow(0 0 8px ${category.color}dd)`
                                  : "none",
                              pointerEvents: "visibleStroke",
                            }}
                            onMouseEnter={() =>
                              setHoveredLandCover(category.name)
                            }
                            onMouseLeave={() => setHoveredLandCover(null)}
                          />
                        );
                      })}
                    </svg>

                    {/* Tooltip */}
                    {hoveredLandCover && (
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-xl pointer-events-none z-10">
                        <div className="text-sm font-bold">
                          {hoveredLandCover}
                        </div>
                        <div className="text-xs">
                          {(() => {
                            const cat = categories.find(
                              (c) => c.name === hoveredLandCover
                            );
                            const val = cat
                              ? landCoverData[cat.key]?.toFixed(2)
                              : "0";
                            return `${val}% ${translations[language].ofTotalArea}`;
                          })()}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Legend with real data - sorted by percentage */}
                  <div className="space-y-2.5 text-sm">
                    {categories
                      .map((category) => ({
                        ...category,
                        percentage: landCoverData[category.key] || 0,
                      }))
                      .filter((cat) => cat.percentage > 0)
                      .sort((a, b) => b.percentage - a.percentage)
                      .map((category) => {
                        return (
                          <div
                            key={category.key}
                            className="flex items-center justify-between cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-all"
                            onMouseEnter={() =>
                              setHoveredLandCover(category.name)
                            }
                            onMouseLeave={() => setHoveredLandCover(null)}
                            style={{
                              backgroundColor:
                                hoveredLandCover === category.name
                                  ? `${category.color}15`
                                  : "transparent",
                            }}
                          >
                            <div className="flex items-center gap-2.5">
                              <div
                                className="w-4 h-4 rounded shadow-sm"
                                style={{ backgroundColor: category.color }}
                              ></div>
                              <span className="text-gray-900 font-medium">
                                {category.name}
                              </span>
                            </div>
                            <span className="font-bold text-gray-900">
                              {category.percentage.toFixed(2)}%
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </>
              );
            })()}
          </div>

          {/* Additional Info */}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-xs text-blue-800 leading-relaxed">
              <span className="font-semibold">
                {translations[language].infoLabel}
              </span>{" "}
              {translations[language].infoFooter}
            </p>
          </div>
        </div>
      )}

      {/* Island Statistics Panel - Right Side - Show when no province selected */}
      {!selectedProvince && isIslandStatsVisible && (
        <div
          className="statistics-panel absolute top-24 right-6 backdrop-blur-lg bg-white/95 p-6 rounded-2xl shadow-2xl border border-white/20 w-[450px] max-h-[calc(100vh-8rem)] overflow-y-auto transition-all duration-500 animate-fadeIn"
          style={{ zIndex: 10001 }}
        >
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200">
            <div>
              <h3 className="font-bold text-lg text-gray-800">
                {translations[language].islandStatsTitle}
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {translations[language].islandStatsSubtitle}
              </p>
            </div>
            <button
              onClick={() => setIsIslandStatsVisible(false)}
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

          {/* Deforestation Chart */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-linear-to-br from-red-400 to-orange-500 rounded-lg flex items-center justify-center">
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
                    d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"
                  />
                </svg>
              </div>
              <div>
                <h4 className="font-bold text-base text-gray-800">
                  {translations[language].deforestationTrendTitle}
                </h4>
                <p className="text-xs text-gray-500">
                  {translations[language].deforestationSubtitle}
                </p>
              </div>
            </div>
            <div className="bg-linear-to-br from-red-50 to-orange-50 p-4 rounded-xl border border-red-200">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={deforestationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="year"
                    stroke="#6b7280"
                    style={{ fontSize: "11px" }}
                    interval={0}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                    tick={{ fill: "#374151" }}
                  />
                  <YAxis
                    stroke="#6b7280"
                    style={{ fontSize: "11px" }}
                    tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(255, 255, 255, 0.95)",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    labelStyle={{ color: "#1f2937", fontWeight: "bold" }}
                    formatter={(value: number) => [
                      `${value.toLocaleString()} ha`,
                      translations[language].deforestationTrendTitle,
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="area"
                    stroke="#DC2626"
                    strokeWidth={3}
                    dot={{ fill: "#DC2626", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="mt-3 pt-3 border-t border-red-200">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">
                    {translations[language].totalDecline}
                  </span>
                  <span className={`font-bold ${defChangeClass}`}>
                    {defChangeLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Province Ranking */}
          <div>
            <div className="flex items-center gap-2 mb-3">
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
                    d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                  />
                </svg>
              </div>
              <div>
                <h4 className="font-bold text-sm text-gray-800">
                  {translations[language].provinceRankingTitle}
                </h4>
                <p className="text-xs text-gray-500">
                  {translations[language].provinceRankingSubtitle}
                </p>
              </div>
            </div>
            <div className="space-y-2">
              {orderedProvinceRanking.map((province, index) => (
                <div
                  key={province.rank}
                  className={`p-3 rounded-lg border transition-all duration-200 hover:shadow-md ${
                    index < 3
                      ? "bg-linear-to-r from-green-50 to-emerald-50 border-green-200"
                      : "bg-white border-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                          index < 3
                            ? "bg-green-500 text-white"
                            : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {province.rank}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-gray-800">
                          {province.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {province.totalCarbon.toFixed(1)} TonC/Ha
                        </p>
                      </div>
                    </div>
                    {/* trend indicator removed per request */}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Info Footer */}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-xs text-blue-800 leading-relaxed">
              <span className="font-semibold">
                {translations[language].infoLabel}
              </span>{" "}
              {translations[language].infoFooter}
            </p>
          </div>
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
              {translations[language].carbonLegendTitle}
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#22C55E" }}
                ></div>
                <span className="text-gray-600">
                  &gt; 50 ({translations[language].veryHigh})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#84CC16" }}
                ></div>
                <span className="text-gray-600">
                  46 - 50 ({translations[language].high})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#EAB308" }}
                ></div>
                <span className="text-gray-600">
                  41 - 45 ({translations[language].medium})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#F59E0B" }}
                ></div>
                <span className="text-gray-600">
                  36 - 40 ({translations[language].low})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#DC2626" }}
                ></div>
                <span className="text-gray-600">
                  &lt; 36 ({translations[language].veryLow})
                </span>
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
            {translations[language].restorationLegendTitle}
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "rgba(255, 193, 7, 0.7)" }}
              ></div>
              <span className="text-gray-600">
                {translations[language].low}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "rgba(255, 152, 0, 0.75)" }}
              ></div>
              <span className="text-gray-600">
                {translations[language].medium}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "rgba(255, 87, 34, 0.8)" }}
              ></div>
              <span className="text-gray-600">
                {translations[language].high}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "rgba(244, 67, 54, 0.85)" }}
              ></div>
              <span className="text-gray-600">
                {translations[language].veryHigh}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Legend - Green Carbon Provinsi (categorical) */}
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
            {translations[language].greenCarbonLabel} (TonC/Ha)
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#2e7d32" }}
              ></div>
              <span className="text-gray-600">
                &gt; 50 ({translations[language].veryHigh})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#4caf50" }}
              ></div>
              <span className="text-gray-600">
                46 - 50 ({translations[language].high})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#7bc96f" }}
              ></div>
              <span className="text-gray-600">
                41 - 45 ({translations[language].medium})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#a8d5ba" }}
              ></div>
              <span className="text-gray-600">
                36 - 40 ({translations[language].low})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#d4edda" }}
              ></div>
              <span className="text-gray-600">
                &lt; 36 ({translations[language].veryLow})
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Legend - Blue Carbon Provinsi (categorical) */}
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
            {translations[language].blueCarbonLabel} (TonC/Ha)
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#01579b" }}
              ></div>
              <span className="text-gray-600">
                &gt; 50 ({translations[language].veryHigh})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#0d47a1" }}
              ></div>
              <span className="text-gray-600">
                46 - 50 ({translations[language].high})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#1565c0" }}
              ></div>
              <span className="text-gray-600">
                41 - 45 ({translations[language].medium})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#1976d2" }}
              ></div>
              <span className="text-gray-600">
                36 - 40 ({translations[language].low})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-4 rounded"
                style={{ backgroundColor: "#2196f3" }}
              ></div>
              <span className="text-gray-600">
                &lt; 36 ({translations[language].veryLow})
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Legend - Province Green Carbon */}
      {showProvinceOverlay.green &&
        selectedProvince &&
        !selectedRegency &&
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
                  d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                  clipRule="evenodd"
                />
              </svg>
              {translations[language].greenCarbonProvinceLabel}
            </h4>
            <div className="space-y-3">
              {/* Gradient Bar */}
              <div className="relative">
                <div
                  className="h-6 rounded-lg bg-linear-to-r from-white via-green-300 to-green-600"
                  style={{
                    boxShadow: "inset 0 1px 3px rgba(0,0,0,0.1)",
                  }}
                ></div>
                <div className="flex justify-between mt-2 text-xs text-gray-600">
                  <span className="font-semibold">
                    {translations[language].low}
                  </span>
                  <span className="font-semibold">
                    {translations[language].high}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

      {/* Legend - Province Blue Carbon */}
      {showProvinceOverlay.blue &&
        selectedProvince &&
        !selectedRegency &&
        isLegendVisible && (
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
              {translations[language].blueCarbonProvinceLabel}
            </h4>
            <div className="space-y-3">
              {/* Gradient Bar */}
              <div className="relative">
                <div
                  className="h-6 rounded-lg bg-linear-to-r from-white via-blue-300 to-blue-600"
                  style={{
                    boxShadow: "inset 0 1px 3px rgba(0,0,0,0.1)",
                  }}
                ></div>
                <div className="flex justify-between mt-2 text-xs text-gray-600">
                  <span className="font-semibold">
                    {translations[language].low}
                  </span>
                  <span className="font-semibold">
                    {translations[language].high}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

      {/* Legend - Suitability Score */}
      {selectedProvince &&
        selectedRegency &&
        activeLayer !== "none" &&
        isLegendVisible && (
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
            <div className="space-y-3">
              {/* Gradient Bar */}
              <div className="relative">
                <div
                  className={`h-6 rounded-lg ${
                    activeLayer === "green"
                      ? "bg-linear-to-r from-white via-green-300 to-green-600"
                      : "bg-linear-to-r from-white via-blue-300 to-blue-600"
                  }`}
                  style={{
                    boxShadow: "inset 0 1px 3px rgba(0,0,0,0.1)",
                  }}
                ></div>
                <div className="flex justify-between mt-2 text-xs text-gray-600">
                  <span className="font-semibold">Rendah</span>
                  <span className="font-semibold">Tinggi</span>
                </div>
              </div>
            </div>
          </div>
        )}

      {/* Legend - Kabupaten Agam Restoration */}
      {showAgamRestoration && isLegendVisible && (
        <div
          className="absolute bottom-6 left-44 backdrop-blur-lg bg-white/90 p-4 rounded-xl shadow-lg border border-white/20 transition-all duration-300 ease-out"
          style={{
            zIndex: 9,
          }}
        >
          <div className="space-y-3">
            <div className="space-y-2 text-xs">
              {/* 5 Restoration Classes (Agam) - no borders on swatches */}
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#DC2626" }}
                ></div>
                <span className="text-gray-600">
                  {translations[language].agamVeryHigh}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#F97316" }}
                ></div>
                <span className="text-gray-600">
                  {translations[language].agamHigh}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#FCD34D" }}
                ></div>
                <span className="text-gray-600">
                  {translations[language].agamRestoration}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#86EFAC" }}
                ></div>
                <span className="text-gray-600">
                  {translations[language].agamLow}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-4 rounded"
                  style={{ backgroundColor: "#059669" }}
                ></div>
                <span className="text-gray-600">
                  {translations[language].agamVeryLow}
                </span>
              </div>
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
            "regency-fill-clickable",
            "regency-boundaries-line",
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
                    ? translations[language].satellite
                    : translations[language].mapLabel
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
                    <span>{translations[language].satellite}</span>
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
                    <span>{translations[language].mapLabel}</span>
                  </>
                )}
              </button>

              {/* Legend Toggle */}
              <button
                onClick={() => setIsLegendVisible(!isLegendVisible)}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                title={
                  isLegendVisible
                    ? `${translations[language].legendLabel} - ${translations[language].dismiss}`
                    : translations[language].legendLabel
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
                <span>{translations[language].legendLabel}</span>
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
                "fill-opacity": selectedProvince
                  ? 0 // Hide selected province but keep clickable
                  : showCarbonStock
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
                "fill-opacity": selectedProvince
                  ? 0 // Hide when province selected
                  : showProvinceGreenCarbon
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
                "fill-opacity": selectedProvince
                  ? 0 // Hide when province selected
                  : showProvinceBlueCarbon
                  ? provinceBlueCarbonLayerStyle.paint?.["fill-opacity"] || 0.7
                  : 0,
              }}
              filter={["in", "PROVINSI", ...SUMATERA_PROVINCES]}
            />
            <Layer
              {...provinceOutlineLayerStyle}
              layout={{
                visibility: "visible",
              }}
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

          {/* Agam Restoration Layer - Real Data with Image Overlay */}
          {showAgamRestoration && agamBoundaryData && (
            <>
              {/* Agam Boundary - Batas Kabupaten */}
              <Source id="agam-boundary" type="geojson" data={agamBoundaryData}>
                <Layer
                  id="agam-boundary-line"
                  type="line"
                  paint={{
                    "line-color": "#DC2626", // Red for regency boundary
                    "line-width": 3,
                    "line-dasharray": [2, 2],
                  }}
                />
                <Layer
                  id="agam-boundary-label"
                  type="symbol"
                  layout={{
                    "text-field": "KABUPATEN AGAM",
                    "text-font": ["Open Sans Bold", "Arial Unicode MS Bold"],
                    "text-size": 14,
                    "text-offset": [0, 0],
                  }}
                  paint={{
                    "text-color": "#DC2626",
                    "text-halo-color": "#ffffff",
                    "text-halo-width": 2,
                  }}
                />
              </Source>

              {/* Agam Restoration Raster Overlay - Image from KMZ */}
              <Source
                id="agam-restoration-raster"
                type="image"
                url="/data/agam_restoration_overlay.png"
                coordinates={[
                  [99.77061731400005, -0.03081347199995998], // top-left
                  [100.544617314, -0.03081347199995998], // top-right
                  [100.544617314, -0.4790134719999605], // bottom-right
                  [99.77061731400005, -0.4790134719999605], // bottom-left
                ]}
              >
                <Layer
                  id="agam-restoration-overlay"
                  type="raster"
                  paint={{
                    "raster-opacity": 0.7,
                    "raster-fade-duration": 0,
                  }}
                />
              </Source>
            </>
          )}

          {/* Province Carbon Overlay - Aceh & Babel (Real Data Visualization with PNG Tiles) */}
          {selectedProvince &&
            provinceOverlayData[selectedProvince] &&
            (showProvinceOverlay.blue ||
              showProvinceOverlay.green ||
              showProvinceOverlay.total) && (
              <>
                {/* Render each PNG tile as image source */}
                {showProvinceOverlay.blue &&
                  provinceOverlayData[selectedProvince].blue?.features.map(
                    (feature: any, index: number) => {
                      const coords = feature.geometry.coordinates[0];
                      const imageName = feature.properties.image;

                      const provinceFolderMap: { [key: string]: string } = {
                        Aceh: "aceh",
                        "Kepulauan Bangka Belitung": "babel",
                        Bengkulu: "bengkulu",
                        Jambi: "jambi",
                        "Kepulauan Riau": "kepri",
                        Lampung: "lampung",
                        Riau: "riau",
                        "Sumatera Barat": "sumbar",
                        "Sumatera Selatan": "sumsel",
                        "Sumatera Utara": "sumut",
                      };

                      const provinceFolder =
                        provinceFolderMap[selectedProvince];

                      if (!provinceFolder || !imageName) return null;

                      return (
                        <Source
                          key={`blue-${index}`}
                          id={`blue-tile-${index}`}
                          type="image"
                          url={`/data/provinces/${provinceFolder}/tiles/blue/${imageName}`}
                          coordinates={[
                            [coords[0][0], coords[0][1]], // top-left
                            [coords[1][0], coords[1][1]], // top-right
                            [coords[2][0], coords[2][1]], // bottom-right
                            [coords[3][0], coords[3][1]], // bottom-left
                          ]}
                        >
                          <Layer
                            id={`blue-tile-layer-${index}`}
                            type="raster"
                            paint={{
                              "raster-opacity": 0.8,
                              "raster-fade-duration": 0,
                            }}
                          />
                        </Source>
                      );
                    }
                  )}

                {showProvinceOverlay.green &&
                  provinceOverlayData[selectedProvince].green?.features.map(
                    (feature: any, index: number) => {
                      const coords = feature.geometry.coordinates[0];
                      const imageName = feature.properties.image;

                      const provinceFolderMap: { [key: string]: string } = {
                        Aceh: "aceh",
                        "Kepulauan Bangka Belitung": "babel",
                        Bengkulu: "bengkulu",
                        Jambi: "jambi",
                        "Kepulauan Riau": "kepri",
                        Lampung: "lampung",
                        Riau: "riau",
                        "Sumatera Barat": "sumbar",
                        "Sumatera Selatan": "sumsel",
                        "Sumatera Utara": "sumut",
                      };

                      const provinceFolder =
                        provinceFolderMap[selectedProvince];

                      if (!provinceFolder || !imageName) return null;

                      return (
                        <Source
                          key={`green-${index}`}
                          id={`green-tile-${index}`}
                          type="image"
                          url={`/data/provinces/${provinceFolder}/tiles/green/${imageName}`}
                          coordinates={[
                            [coords[0][0], coords[0][1]], // top-left
                            [coords[1][0], coords[1][1]], // top-right
                            [coords[2][0], coords[2][1]], // bottom-right
                            [coords[3][0], coords[3][1]], // bottom-left
                          ]}
                        >
                          <Layer
                            id={`green-tile-layer-${index}`}
                            type="raster"
                            paint={{
                              "raster-opacity": 0.8,
                              "raster-fade-duration": 0,
                            }}
                          />
                        </Source>
                      );
                    }
                  )}

                {showProvinceOverlay.total &&
                  provinceOverlayData[selectedProvince].total?.features.map(
                    (feature: any, index: number) => {
                      const coords = feature.geometry.coordinates[0];
                      const imageName = feature.properties.image;

                      const provinceFolderMap: { [key: string]: string } = {
                        Aceh: "aceh",
                        "Kepulauan Bangka Belitung": "babel",
                        Bengkulu: "bengkulu",
                        Jambi: "jambi",
                        "Kepulauan Riau": "kepri",
                        Lampung: "lampung",
                        Riau: "riau",
                        "Sumatera Barat": "sumbar",
                        "Sumatera Selatan": "sumsel",
                        "Sumatera Utara": "sumut",
                      };

                      const provinceFolder =
                        provinceFolderMap[selectedProvince];

                      if (!provinceFolder || !imageName) return null;

                      return (
                        <Source
                          key={`total-${index}`}
                          id={`total-tile-${index}`}
                          type="image"
                          url={`/data/provinces/${provinceFolder}/tiles/total/${imageName}`}
                          coordinates={[
                            [coords[0][0], coords[0][1]], // top-left
                            [coords[1][0], coords[1][1]], // top-right
                            [coords[2][0], coords[2][1]], // bottom-right
                            [coords[3][0], coords[3][1]], // bottom-left
                          ]}
                        >
                          <Layer
                            id={`total-tile-layer-${index}`}
                            type="raster"
                            paint={{
                              "raster-opacity": 0.8,
                              "raster-fade-duration": 0,
                            }}
                          />
                        </Source>
                      );
                    }
                  )}
              </>
            )}

          {/* Province-level Regency Boundaries - MOVED HERE TO BE ON TOP OF PNG TILES */}
          {selectedProvince && (
            <Source
              id="regencies-data"
              type="geojson"
              data="/data/indonesia_regencies_enriched.geojson"
            >
              {/* Regency Fill - Invisible but clickable layer */}
              <Layer
                id="regency-fill-clickable"
                type="fill"
                paint={{
                  "fill-color": "#ffffff",
                  "fill-opacity": 0.001, // Almost invisible but still clickable
                }}
                filter={["==", "WADMPR", selectedProvince]}
              />

              {/* Regency Boundaries - Show as lines */}
              <Layer
                id="regency-boundaries-line"
                type="line"
                paint={{
                  "line-color": "#1e40af", // Blue color for regency boundaries
                  "line-width": 2.5,
                  "line-opacity": 1,
                }}
                filter={["==", "WADMPR", selectedProvince]}
              />

              {/* Regency Boundaries - Highlight on hover */}
              <Layer
                id="regency-boundaries-hover"
                type="line"
                paint={{
                  "line-color": "#DC2626", // Red on hover
                  "line-width": 3,
                  "line-opacity": 0,
                }}
                filter={["==", "WADMPR", selectedProvince]}
              />

              {/* Heatmap layers are disabled - tree recommendations only available through Agam TIFF data */}
              {selectedRegency === "Agam" &&
                mapReady &&
                activeLayer !== "none" && (
                  <>
                    <Layer
                      {...greenHeatmapLayerStyle}
                      layout={{
                        visibility:
                          activeLayer === "green" ? "visible" : "none",
                      }}
                      filter={["==", "WADMKK", "Agam"]}
                    />
                    <Layer
                      {...blueHeatmapLayerStyle}
                      layout={{
                        visibility: activeLayer === "blue" ? "visible" : "none",
                      }}
                      filter={["==", "WADMKK", "Agam"]}
                    />
                  </>
                )}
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
                    <TreeDeciduous className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-base text-gray-800">
                      {language === "en"
                        ? "Vegetation Recommendations"
                        : "Rekomendasi Vegetasi"}
                    </h4>
                    <p className="text-xs text-gray-500">
                      {language === "en"
                        ? "Tailored to local ecological characteristics"
                        : "Disesuaikan dengan karakteristik alam"}
                    </p>
                  </div>
                </div>

                {/* Tree List */}
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {popupInfo.trees.map((tree, index) => {
                    const displayName =
                      language === "en" && (tree as any).local_name_en
                        ? (tree as any).local_name_en
                        : tree.local_name;
                    const displayDesc =
                      language === "en" && (tree as any).description_en
                        ? (tree as any).description_en
                        : tree.description;

                    return (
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
                              {displayName}
                            </p>
                            <p className="text-xs italic text-gray-500 mt-0.5">
                              {tree.scientific_name}
                            </p>
                            <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                              {displayDesc}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Popup>
          )}

          {/* Tree Prediction Popup for Agam */}
          {treePredictionPopup?.show && (
            <Popup
              longitude={treePredictionPopup.longitude}
              latitude={treePredictionPopup.latitude}
              onClose={() => setTreePredictionPopup(null)}
              closeOnClick={false}
              anchor="bottom"
              className="custom-popup"
            >
              <div className="p-4 max-w-sm bg-white rounded-lg shadow-xl">
                {/* Header */}
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-200">
                  <div className="w-8 h-8 bg-linear-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center">
                    <TreeDeciduous className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-base text-gray-800">
                      {translations[language].agamPredictionTitle}
                    </h4>
                    <p className="text-xs text-gray-500">
                      {translations[language].agamPredictionSubtitle}
                    </p>
                  </div>
                </div>

                {/* Tree Prediction - Same format as tree recommendations */}
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  <div className="group p-3 bg-linear-to-br from-gray-50 to-white rounded-lg border border-gray-200 hover:border-green-300 hover:shadow-md transition-all duration-300">
                    <div className="flex items-start gap-2">
                      <div
                        className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                        style={{
                          backgroundColor: treePredictionPopup.prediction.color,
                        }}
                      >
                        {treePredictionPopup.prediction.value}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-gray-800 group-hover:text-green-700 transition-colors">
                          {language === "en" &&
                          treePredictionPopup.prediction.name_en
                            ? treePredictionPopup.prediction.name_en
                            : treePredictionPopup.prediction.name}
                        </p>
                        <p className="text-xs italic text-gray-500 mt-0.5">
                          {treePredictionPopup.prediction.scientificName}
                        </p>
                        <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                          {language === "en" &&
                          treePredictionPopup.prediction.description_en
                            ? treePredictionPopup.prediction.description_en
                            : treePredictionPopup.prediction.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Popup>
          )}
        </Map>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          style={{ zIndex: 11000 }}
        >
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
                  <h3 className="text-xl font-bold text-white">
                    {translations[language].shareMapTitle}
                  </h3>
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
                {translations[language].shareDescription}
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
                  <strong>Tip:</strong> {translations[language].shareTipBase}
                  {selectedProvince && ` (Provinsi: ${selectedProvince})`}
                  {activeLayer !== "none" &&
                    ` (Layer: ${
                      activeLayer === "green"
                        ? translations[language].greenCarbonLabel
                        : translations[language].blueCarbonLabel
                    })`}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          style={{ zIndex: 11000 }}
        >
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
                    {translations[language].settings}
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
                      {translations[language].settingsShowLabelsTitle}
                    </p>
                    <p className="text-xs text-gray-500">
                      {translations[language].settingsShowLabelsDesc}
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
                      {translations[language].settingsShowBordersTitle}
                    </p>
                    <p className="text-xs text-gray-500">
                      {translations[language].settingsShowBordersDesc}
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
                      {translations[language].settingsDarkModeTitle}
                    </p>
                    <p className="text-xs text-gray-500">
                      {translations[language].settingsDarkModeDesc}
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
                  {translations[language].settingsFooter}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelpModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          style={{ zIndex: 11000 }}
        >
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
                    {translations[language].helpTitle}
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
                    {translations[language].helpFaq1Q}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {translations[language].helpFaq1A}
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
                    {translations[language].helpFaq2Q}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {translations[language].helpFaq2A}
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
                    {translations[language].helpFaq3Q}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {translations[language].helpFaq3A}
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
                    {translations[language].helpFaq4Q}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {translations[language].helpFaq4A}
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
                    {translations[language].helpFaq5Q}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {translations[language].helpFaq5A}
                  </p>
                </div>

                {/* CTA Section */}
                <div className="bg-linear-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg p-6 mt-6">
                  <div className="text-center">
                    <h4 className="font-bold text-gray-800 mb-2">
                      {translations[language].helpCtaTitle}
                    </h4>
                    <p className="text-sm text-gray-600 mb-4">
                      {translations[language].helpCtaDesc}
                    </p>
                    <div className="flex gap-3 justify-center">
                      <button
                        onClick={() => {
                          setShowHelpModal(false);
                          setShowTutorial(true);
                        }}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                      >
                        {translations[language].startTourButton}
                      </button>
                      <button
                        onClick={() =>
                          window.open(
                            "https://github.com/rezaluthfi/scar",
                            "_blank"
                          )
                        }
                        className="px-4 py-2 bg-white hover:bg-gray-50 text-green-600 border border-green-600 rounded-lg font-medium transition-colors"
                      >
                        {translations[language].helpDocLink}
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
