// components/TemporalDataPanel.tsx
"use client";

import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface CarbonTemporalData {
  year: number;
  carbonStock: number;
  carbonSequestration: number;
  forestArea: number;
  deforestation: number;
}

interface RestorationData {
  category: string;
  area: number;
  carbonPotential: number;
  [key: string]: string | number; // Index signature for Chart compatibility
}

interface TemporalDataPanelProps {
  provinceName: string;
  selectedYear?: number;
  onYearChange?: (year: number) => void;
  activeLayer?: "none" | "green" | "blue";
  onTemporalTabChange?: (tab: "green" | "blue") => void;
  onActiveTabChange?: (tab: "temporal" | "restoration") => void;
  initialActiveTab?: "temporal" | "restoration";
}

const TemporalDataPanel: React.FC<TemporalDataPanelProps> = ({
  provinceName,
  selectedYear = 2025,
  onYearChange,
  activeLayer = "none",
  onTemporalTabChange,
  onActiveTabChange,
  initialActiveTab = "restoration",
}) => {
  const [activeTab, setActiveTab] = useState<"temporal" | "restoration">(
    initialActiveTab
  );
  const [activeTemporalTab, setActiveTemporalTab] = useState<"green" | "blue">(
    activeLayer === "blue" ? "blue" : "green"
  );
  const [carbonData, setCarbonData] = useState<CarbonTemporalData[]>([]);
  const [restorationData, setRestorationData] = useState<RestorationData[]>([]);
  const [loading, setLoading] = useState(true);

  // Sync activeTab with parent's activePanelTab
  useEffect(() => {
    setActiveTab(initialActiveTab);
  }, [initialActiveTab]);

  // Update activeTemporalTab when activeLayer changes from parent
  useEffect(() => {
    if (activeLayer === "green" || activeLayer === "blue") {
      setActiveTemporalTab(activeLayer);
    }
  }, [activeLayer]);

  // Handle temporal tab change and notify parent
  const handleTemporalTabChange = (tab: "green" | "blue") => {
    setActiveTemporalTab(tab);
    if (onTemporalTabChange) {
      onTemporalTabChange(tab);
    }
  };

  // Notify parent when activeTab changes
  useEffect(() => {
    if (onActiveTabChange) {
      onActiveTabChange(activeTab);
    }
  }, [activeTab, onActiveTabChange]);

  useEffect(() => {
    setLoading(true);
    // Simulate data loading - replace with actual API call
    setTimeout(() => {
      // Determine if this is national data or province data
      const isNational = provinceName === "Indonesia";
      const multiplier = isNational ? 34 : 1; // Indonesia has ~34 provinces

      // Generate dummy temporal data for 5 years (2021-2025)
      const temporalData: CarbonTemporalData[] = [];
      const baseCarbon = isNational
        ? 280000 + Math.random() * 50000 // National scale
        : 8000 + Math.random() * 4000; // Province scale

      for (let year = 2021; year <= 2025; year++) {
        const trend = (year - 2021) * (isNational ? 5000 : 150); // Increasing trend
        const variance = (Math.random() - 0.5) * (isNational ? 15000 : 500); // Random variance

        temporalData.push({
          year,
          carbonStock: baseCarbon + trend + variance,
          carbonSequestration: (500 + Math.random() * 300) * multiplier,
          forestArea:
            (50000 + (year - 2021) * 500 + Math.random() * 1000) * multiplier,
          deforestation:
            (1000 - (year - 2021) * 100 + Math.random() * 200) * multiplier,
        });
      }

      // Generate dummy restoration data for 2025
      const restoration: RestorationData[] = [
        {
          category: "Mangrove",
          area: (2500 + Math.random() * 500) * multiplier,
          carbonPotential: (15000 + Math.random() * 3000) * multiplier,
        },
        {
          category: "Hutan Gambut",
          area: (3000 + Math.random() * 600) * multiplier,
          carbonPotential: (18000 + Math.random() * 4000) * multiplier,
        },
        {
          category: "Hutan Tropis",
          area: (4500 + Math.random() * 800) * multiplier,
          carbonPotential: (25000 + Math.random() * 5000) * multiplier,
        },
        {
          category: "Agroforestri",
          area: (1800 + Math.random() * 400) * multiplier,
          carbonPotential: (8000 + Math.random() * 2000) * multiplier,
        },
      ];

      setCarbonData(temporalData);
      setRestorationData(restoration);
      setLoading(false);
    }, 800);
  }, [provinceName]);

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("id-ID").format(Math.round(num));
  };

  const calculateTrend = () => {
    if (carbonData.length < 2) return 0;
    const first = carbonData[0].carbonStock;
    const last = carbonData[carbonData.length - 1].carbonStock;
    return ((last - first) / first) * 100;
  };

  const getTotalRestoration = () => {
    return restorationData.reduce((sum, item) => sum + item.area, 0);
  };

  const getTotalCarbonPotential = () => {
    return restorationData.reduce((sum, item) => sum + item.carbonPotential, 0);
  };

  const COLORS = ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b"];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-emerald-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <svg
              className="w-6 h-6 text-emerald-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-gray-700">
            Memuat Data Temporal...
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Menganalisis {provinceName}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Tab Navigation */}
      <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab("restoration")}
          className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
            activeTab === "restoration"
              ? "bg-white text-emerald-700 shadow-md"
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
              d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
            />
          </svg>
          Restorasi 2025
        </button>
        <button
          onClick={() => setActiveTab("temporal")}
          className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
            activeTab === "temporal"
              ? "bg-white text-emerald-700 shadow-md"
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
          Data Temporal
        </button>
      </div>

      {/* Temporal Data Tab */}
      {activeTab === "temporal" && (
        <div className="space-y-5 animate-fadeIn">
          {/* Carbon Type Selector (Green vs Blue) */}
          <div className="flex gap-2 bg-linear-to-r from-green-50 to-blue-50 p-1 rounded-xl border border-gray-200">
            <button
              onClick={() => handleTemporalTabChange("green")}
              className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
                activeTemporalTab === "green"
                  ? "bg-linear-to-r from-green-600 to-green-500 text-white shadow-lg"
                  : "text-gray-700 hover:bg-green-100"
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
              Green Carbon
            </button>
            <button
              onClick={() => handleTemporalTabChange("blue")}
              className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
                activeTemporalTab === "blue"
                  ? "bg-linear-to-r from-blue-600 to-blue-500 text-white shadow-lg"
                  : "text-gray-700 hover:bg-blue-100"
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
                  d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5"
                />
              </svg>
              Blue Carbon
            </button>
          </div>

          {/* Year Selector */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-emerald-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <h4 className="text-sm font-bold text-gray-800">Pilih Tahun</h4>
              </div>
              <span className="text-xs text-gray-500">2021 - 2025</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[2021, 2022, 2023, 2024, 2025].map((year) => (
                <button
                  key={year}
                  onClick={() => onYearChange && onYearChange(year)}
                  className={`px-3 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${
                    selectedYear === year
                      ? activeTemporalTab === "green"
                        ? "bg-linear-to-br from-green-600 to-emerald-600 text-white shadow-lg scale-110"
                        : "bg-linear-to-br from-blue-600 to-cyan-600 text-white shadow-lg scale-110"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:scale-105"
                  }`}
                >
                  {year}
                </button>
              ))}
            </div>
            <div className="flex items-start justify-center gap-1.5 mt-3">
              <svg
                className="w-4 h-4 text-gray-500 shrink-0 mt-0.5"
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
              <p className="text-xs text-gray-500">
                Pilih tahun untuk melihat perubahan{" "}
                {activeTemporalTab === "green" ? "Green Carbon" : "Blue Carbon"}{" "}
                pada peta
              </p>
            </div>
            {selectedYear && (
              <div className="mt-2 px-3 py-2 bg-linear-to-r from-emerald-50 to-cyan-50 rounded-lg border border-emerald-200">
                <p className="text-xs font-semibold text-center text-emerald-700">
                  📍 Peta menampilkan data tahun:{" "}
                  <span className="font-bold text-emerald-900">
                    {selectedYear}
                  </span>
                </p>
              </div>
            )}
          </div>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-linear-to-br from-emerald-50 to-emerald-100 p-4 rounded-xl border border-emerald-200 hover:shadow-lg transition-all duration-300">
              <div className="flex items-center gap-2 mb-2">
                <svg
                  className="w-5 h-5 text-emerald-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z"
                    clipRule="evenodd"
                  />
                </svg>
                <div className="text-xs text-emerald-700 font-semibold">
                  Trend 5 Tahun
                </div>
              </div>
              <div className="text-2xl font-bold text-emerald-900">
                {calculateTrend() > 0 ? "+" : ""}
                {calculateTrend().toFixed(1)}%
              </div>
              <div className="text-xs text-emerald-600 mt-1">Carbon Stock</div>
            </div>

            <div className="bg-linear-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200 hover:shadow-lg transition-all duration-300">
              <div className="flex items-center gap-2 mb-2">
                <svg
                  className="w-5 h-5 text-purple-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 0l-2 2a1 1 0 101.414 1.414L8 10.414l1.293 1.293a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <div className="text-xs text-purple-700 font-semibold">
                  Sekuestrasi Avg
                </div>
              </div>
              <div className="text-2xl font-bold text-purple-900">
                {formatNumber(
                  carbonData.reduce(
                    (sum, d) => sum + d.carbonSequestration,
                    0
                  ) / carbonData.length
                )}
              </div>
              <div className="text-xs text-purple-600 mt-1">Ton CO₂/Tahun</div>
            </div>
          </div>

          {/* Stock Saat Ini - Full Width untuk angka besar */}
          <div className="bg-linear-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center gap-2 mb-2">
              <svg
                className="w-5 h-5 text-blue-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
              </svg>
              <div className="text-xs text-blue-700 font-semibold">
                Stock Karbon Saat Ini
              </div>
            </div>
            <div className="text-3xl font-bold text-blue-900 wrap-break-word">
              {carbonData.length > 0
                ? formatNumber(carbonData[carbonData.length - 1].carbonStock)
                : "0"}
            </div>
            <div className="text-xs text-blue-600 mt-1">Ton/Ha (2025)</div>
          </div>

          {/* Carbon Stock Trend Chart */}
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-linear-to-br from-emerald-500 to-green-600 rounded-lg flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">
                  Trend Stok Karbon
                </h3>
                <p className="text-xs text-gray-500">
                  Data 5 tahun terakhir (2021-2025)
                </p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart
                data={carbonData}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorCarbon" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="year"
                  stroke="#6b7280"
                  style={{ fontSize: "12px" }}
                />
                <YAxis
                  stroke="#6b7280"
                  style={{ fontSize: "12px" }}
                  tickFormatter={(value) => `${(value / 1000).toFixed(1)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(255, 255, 255, 0.95)",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "12px",
                    color: "#1f2937",
                  }}
                  labelStyle={{ color: "#1f2937", fontWeight: "600" }}
                  formatter={(value: number) => [
                    `${formatNumber(value)} Ton/Ha`,
                    "Stok Karbon",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="carbonStock"
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorCarbon)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Carbon Sequestration - Full Width */}
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-linear-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-800">
                  Sekuestrasi CO₂
                </h4>
                <p className="text-xs text-gray-500">Per tahun</p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={carbonData}
                margin={{ top: 5, right: 30, bottom: 5, left: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="year"
                  stroke="#6b7280"
                  style={{ fontSize: "11px" }}
                />
                <YAxis stroke="#6b7280" style={{ fontSize: "11px" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(255, 255, 255, 0.95)",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "8px",
                    color: "#1f2937",
                  }}
                  labelStyle={{ color: "#1f2937", fontWeight: "600" }}
                  formatter={(value: number) => [
                    `${formatNumber(value)} Ton`,
                    "",
                  ]}
                />
                <Bar
                  dataKey="carbonSequestration"
                  fill="#10b981"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Deforestation - Full Width */}
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-linear-to-br from-red-500 to-orange-600 rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-800">Deforestasi</h4>
                <p className="text-xs text-gray-500">Luas per tahun (Ha)</p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart
                data={carbonData}
                margin={{ top: 5, right: 30, bottom: 5, left: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="year"
                  stroke="#6b7280"
                  style={{ fontSize: "11px" }}
                />
                <YAxis stroke="#6b7280" style={{ fontSize: "11px" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(255, 255, 255, 0.95)",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "8px",
                    color: "#1f2937",
                  }}
                  labelStyle={{ color: "#1f2937", fontWeight: "600" }}
                  formatter={(value: number) => [
                    `${formatNumber(value)} Ha`,
                    "",
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="deforestation"
                  stroke="#ef4444"
                  strokeWidth={3}
                  dot={{ fill: "#ef4444", r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Restoration Data Tab */}
      {activeTab === "restoration" && (
        <div className="space-y-5 animate-fadeIn">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-linear-to-br from-green-50 to-emerald-100 p-4 rounded-xl border border-green-200 hover:shadow-lg transition-all duration-300">
              <div className="flex items-center gap-2 mb-2">
                <svg
                  className="w-5 h-5 text-green-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <div className="text-xs text-green-700 font-semibold">
                  Total Area Restorasi
                </div>
              </div>
              <div className="text-3xl font-bold text-green-900">
                {formatNumber(getTotalRestoration())}
              </div>
              <div className="text-xs text-green-600 mt-1">Hektar (2025)</div>
            </div>

            <div className="bg-linear-to-br from-cyan-50 to-blue-100 p-4 rounded-xl border border-cyan-200 hover:shadow-lg transition-all duration-300">
              <div className="flex items-center gap-2 mb-2">
                <svg
                  className="w-5 h-5 text-cyan-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM14 11a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0v-1h-1a1 1 0 110-2h1v-1a1 1 0 011-1z" />
                </svg>
                <div className="text-xs text-cyan-700 font-semibold">
                  Potensi Karbon
                </div>
              </div>
              <div className="text-3xl font-bold text-cyan-900">
                {formatNumber(getTotalCarbonPotential())}
              </div>
              <div className="text-xs text-cyan-600 mt-1">Ton CO₂</div>
            </div>
          </div>

          {/* Restoration by Category - Pie Chart */}
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-linear-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">
                  Distribusi Area Restorasi
                </h3>
                <p className="text-xs text-gray-500">
                  Berdasarkan kategori ekosistem
                </p>
              </div>
            </div>
            <div className="flex flex-col items-center gap-4">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={restorationData}
                    dataKey="area"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={false}
                    labelLine={false}
                  >
                    {restorationData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(255, 255, 255, 0.95)",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      padding: "8px",
                      color: "#1f2937",
                    }}
                    labelStyle={{ color: "#1f2937", fontWeight: "600" }}
                    formatter={(value: any) =>
                      `${formatNumber(Number(value))} Ha`
                    }
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Legend */}
              <div className="w-full grid grid-cols-2 gap-3">
                {restorationData.map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded shrink-0"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    ></div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-gray-700 truncate">
                        {item.category}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formatNumber(item.area)} Ha
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Carbon Potential by Category */}
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-linear-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                </svg>
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-800">
                  Potensi Karbon per Kategori
                </h4>
                <p className="text-xs text-gray-500">Estimasi penyerapan CO₂</p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={restorationData}
                layout="vertical"
                margin={{ top: 5, right: 30, bottom: 5, left: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  type="number"
                  stroke="#6b7280"
                  style={{ fontSize: "11px" }}
                  tickFormatter={(value) => formatNumber(value)}
                />
                <YAxis
                  dataKey="category"
                  type="category"
                  stroke="#6b7280"
                  style={{ fontSize: "11px" }}
                  width={115}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(255, 255, 255, 0.95)",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "8px",
                    color: "#1f2937",
                  }}
                  labelStyle={{ color: "#1f2937", fontWeight: "600" }}
                  formatter={(value: number) => [
                    `${formatNumber(value)} Ton CO₂`,
                    "Potensi",
                  ]}
                />
                <Bar dataKey="carbonPotential" radius={[0, 8, 8, 0]}>
                  {restorationData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default TemporalDataPanel;
