// components/StatisticsPanel.tsx
"use client";

import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

interface RegencyData {
  name: string;
  green_score: number;
  blue_score: number;
  carbon_stock?: number;
}

interface StatisticsPanelProps {
  provinceName: string;
  activeLayer: "none" | "green" | "blue";
}

const StatisticsPanel: React.FC<StatisticsPanelProps> = ({
  provinceName,
  activeLayer,
}) => {
  const [regencyData, setRegencyData] = useState<RegencyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalRegencies: 0,
    avgGreenScore: 0,
    avgBlueScore: 0,
    highSuitability: 0,
    mediumSuitability: 0,
    lowSuitability: 0,
  });

  useEffect(() => {
    setLoading(true);
    setError(null);

    // Fetch and process regencies data
    fetch("/data/indonesia_regencies_enriched.geojson")
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memuat data statistik");
        return res.json();
      })
      .then((data) => {
        // Filter data for selected province
        const provinceFeatures = data.features.filter(
          (f: any) => f.properties.WADMPR === provinceName
        );

        // Data aggregation by regency (group by WADMKK)
        const regencyMap = new Map<
          string,
          {
            green_scores: number[];
            blue_scores: number[];
            carbon_stocks: number[];
          }
        >();

        provinceFeatures.forEach((f: any) => {
          const kabupatenName = f.properties.WADMKK || "Unknown";
          if (!regencyMap.has(kabupatenName)) {
            regencyMap.set(kabupatenName, {
              green_scores: [],
              blue_scores: [],
              carbon_stocks: [],
            });
          }
          const entry = regencyMap.get(kabupatenName)!;
          entry.green_scores.push(f.properties.green_score || 0);
          entry.blue_scores.push(f.properties.blue_score || 0);
          entry.carbon_stocks.push(f.properties.carbon_stock || 0);
        });

        // Average every regency
        const regencies = Array.from(regencyMap.entries())
          .map(([name, scores]) => ({
            name,
            green_score:
              scores.green_scores.reduce((a, b) => a + b, 0) /
              scores.green_scores.length,
            blue_score:
              scores.blue_scores.reduce((a, b) => a + b, 0) /
              scores.blue_scores.length,
            carbon_stock:
              scores.carbon_stocks.reduce((a, b) => a + b, 0) /
              scores.carbon_stocks.length,
          }))
          .sort((a: RegencyData, b: RegencyData) => {
            const scoreA =
              activeLayer === "green" ? a.green_score : a.blue_score;
            const scoreB =
              activeLayer === "green" ? b.green_score : b.blue_score;
            return scoreB - scoreA;
          })
          .slice(0, 10); // Top 10 regencies

        setRegencyData(regencies);

        // Statistics count - use aggregation regency data
        const totalReg = regencyMap.size; // Sum of unique regency

        const allRegencies = Array.from(regencyMap.entries()).map(
          ([name, scores]) => ({
            green:
              scores.green_scores.reduce((a, b) => a + b, 0) /
              scores.green_scores.length,
            blue:
              scores.blue_scores.reduce((a, b) => a + b, 0) /
              scores.blue_scores.length,
          })
        );

        const scores = allRegencies;

        const avgGreen =
          scores.reduce((sum: number, s: any) => sum + s.green, 0) /
          scores.length;
        const avgBlue =
          scores.reduce((sum: number, s: any) => sum + s.blue, 0) /
          scores.length;

        const currentScores = scores.map((s: any) =>
          activeLayer === "green" ? s.green : s.blue
        );
        const high = currentScores.filter((s: number) => s >= 0.7).length;
        const medium = currentScores.filter(
          (s: number) => s >= 0.3 && s < 0.7
        ).length;
        const low = currentScores.filter((s: number) => s < 0.3).length;

        setStats({
          totalRegencies: totalReg,
          avgGreenScore: avgGreen,
          avgBlueScore: avgBlue,
          highSuitability: high,
          mediumSuitability: medium,
          lowSuitability: low,
        });

        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading regency data:", err);
        setError("Gagal memuat data statistik");
        setLoading(false);
      });
  }, [provinceName, activeLayer]);

  const pieData = [
    {
      name: "Kesesuaian Tinggi",
      value: stats.highSuitability,
      color: activeLayer === "green" ? "#10b981" : "#3b82f6",
    },
    {
      name: "Kesesuaian Sedang",
      value: stats.mediumSuitability,
      color: activeLayer === "green" ? "#84cc16" : "#60a5fa",
    },
    {
      name: "Kesesuaian Rendah",
      value: stats.lowSuitability,
      color: activeLayer === "green" ? "#fbbf24" : "#93c5fd",
    },
  ];

  // Export Functions
  const exportToJSON = () => {
    const exportData = {
      province: provinceName,
      layer: activeLayer,
      statistics: stats,
      topRegencies: regencyData,
      exportDate: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${provinceName.replace(
      /\s+/g,
      "_"
    )}_${activeLayer}_carbon_data.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportToCSV = () => {
    const headers = [
      "Kabupaten",
      "Green Score",
      "Blue Score",
      "Carbon Stock (Ton/Ha)",
    ];
    const rows = regencyData.map((r) => [
      r.name,
      r.green_score.toFixed(3),
      r.blue_score.toFixed(3),
      r.carbon_stock?.toFixed(2) || "N/A",
    ]);

    const csvContent = [
      `Province: ${provinceName}`,
      `Layer: ${activeLayer}`,
      `Export Date: ${new Date().toLocaleString()}`,
      "",
      headers.join(","),
      ...rows.map((row) => row.join(",")),
      "",
      "Summary Statistics:",
      `Total Regencies,${stats.totalRegencies}`,
      `Average Green Score,${stats.avgGreenScore.toFixed(3)}`,
      `Average Blue Score,${stats.avgBlueScore.toFixed(3)}`,
      `High Suitability,${stats.highSuitability}`,
      `Medium Suitability,${stats.mediumSuitability}`,
      `Low Suitability,${stats.lowSuitability}`,
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${provinceName.replace(
      /\s+/g,
      "_"
    )}_${activeLayer}_carbon_data.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-green-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <svg
              className="w-6 h-6 text-green-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
            </svg>
          </div>
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-gray-700">
            Memuat Data Statistik...
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Menganalisis {provinceName}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
          <svg
            className="w-8 h-8 text-red-600"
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
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-red-700 mb-1">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-xs text-red-600 hover:text-red-800 underline"
          >
            Muat Ulang Halaman
          </button>
        </div>
      </div>
    );
  }

  if (regencyData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center">
          <svg
            className="w-8 h-8 text-yellow-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-gray-700">Tidak Ada Data</p>
          <p className="text-xs text-gray-500 mt-1">
            Data untuk provinsi {provinceName} belum tersedia
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Export Buttons */}
      <div className="flex gap-2 pb-3 border-b border-gray-200">
        <button
          onClick={exportToJSON}
          className="flex-1 px-3 py-2 bg-linear-to-r from-emerald-500 to-green-500 text-white rounded-lg text-xs font-semibold hover:from-emerald-600 hover:to-green-600 transition-all duration-300 shadow-sm hover:shadow-md flex items-center justify-center gap-2"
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
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          JSON
        </button>
        <button
          onClick={exportToCSV}
          className="flex-1 px-3 py-2 bg-linear-to-r from-blue-500 to-cyan-500 text-white rounded-lg text-xs font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 shadow-sm hover:shadow-md flex items-center justify-center gap-2"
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
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          CSV
        </button>
      </div>

      {/* Summary Cards - Clean & Modern */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-linear-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200 hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center gap-2 mb-2">
            <svg
              className="w-4 h-4 text-blue-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
            </svg>
            <div className="text-xs text-blue-600 font-semibold uppercase tracking-wide">
              Total Kabupaten
            </div>
          </div>
          <div className="text-3xl font-bold text-blue-900">
            {stats.totalRegencies}
          </div>
        </div>
        <div
          className={`bg-linear-to-br p-4 rounded-xl border hover:shadow-md transition-shadow duration-300 ${
            activeLayer === "green"
              ? "from-green-50 to-green-100 border-green-200"
              : "from-blue-50 to-blue-100 border-blue-200"
          }`}
        >
          <div className="flex items-center gap-2 mb-2">
            <svg
              className={`w-4 h-4 ${
                activeLayer === "green" ? "text-green-600" : "text-blue-600"
              }`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"
                clipRule="evenodd"
              />
            </svg>
            <div
              className={`text-xs font-semibold uppercase tracking-wide ${
                activeLayer === "green" ? "text-green-600" : "text-blue-600"
              }`}
            >
              Rata-rata Skor
            </div>
          </div>
          <div
            className={`text-3xl font-bold ${
              activeLayer === "green" ? "text-green-900" : "text-blue-900"
            }`}
          >
            {(
              (activeLayer === "green"
                ? stats.avgGreenScore
                : stats.avgBlueScore) * 100
            ).toFixed(0)}
            %
          </div>
        </div>
      </div>

      {/* Pie Chart - Distribusi Kesesuaian */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
        <h4 className="font-bold text-sm text-gray-800 mb-4 flex items-center gap-2">
          <svg
            className={`w-4 h-4 ${
              activeLayer === "green" ? "text-green-600" : "text-blue-600"
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
          </svg>
          Distribusi Kesesuaian Lahan
        </h4>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={4}
              dataKey="value"
              animationBegin={0}
              animationDuration={800}
            >
              {pieData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  stroke="#fff"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: `1px solid ${
                  activeLayer === "green" ? "#10b981" : "#3b82f6"
                }`,
                borderRadius: "8px",
                padding: "8px 12px",
                fontSize: "12px",
              }}
              formatter={(value: any) => [
                `${value} kabupaten (${(
                  (value / stats.totalRegencies) *
                  100
                ).toFixed(1)}%)`,
              ]}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              iconSize={8}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Bar Chart - Top Kabupaten */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
        <h4 className="font-bold text-sm text-gray-800 mb-4 flex items-center gap-2">
          <svg
            className={`w-4 h-4 ${
              activeLayer === "green" ? "text-green-600" : "text-blue-600"
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 0l-2 2a1 1 0 101.414 1.414L8 10.414l1.293 1.293a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          Top 10 Kabupaten Terbaik
        </h4>
        <ResponsiveContainer width="100%" height={380}>
          <BarChart
            data={regencyData}
            margin={{ top: 10, right: 20, left: 10, bottom: 70 }}
          >
            <defs>
              <linearGradient id="colorGreen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#059669" stopOpacity={0.7} />
              </linearGradient>
              <linearGradient id="colorBlue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#2563eb" stopOpacity={0.7} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#e5e7eb"
              vertical={false}
            />
            <XAxis
              dataKey="name"
              angle={-45}
              textAnchor="end"
              height={70}
              tick={{ fontSize: 9, fill: "#6b7280" }}
              interval={0}
              stroke="#9ca3af"
            />
            <YAxis
              domain={[0, 1]}
              tickFormatter={(value) => value.toFixed(1)}
              tick={{ fontSize: 10, fill: "#6b7280" }}
              stroke="#9ca3af"
            />
            <Tooltip
              cursor={{
                fill:
                  activeLayer === "green"
                    ? "rgba(16, 185, 129, 0.1)"
                    : "rgba(59, 130, 246, 0.1)",
              }}
              contentStyle={{
                backgroundColor: "rgba(255, 255, 255, 0.98)",
                border: `2px solid ${
                  activeLayer === "green" ? "#10b981" : "#3b82f6"
                }`,
                borderRadius: "10px",
                padding: "10px 14px",
                boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
              }}
              labelStyle={{
                color: "#1f2937",
                fontWeight: "bold",
                fontSize: "12px",
                marginBottom: "4px",
              }}
              itemStyle={{
                color: activeLayer === "green" ? "#059669" : "#2563eb",
                fontWeight: "600",
                fontSize: "12px",
              }}
              formatter={(value: any) => [
                `${(value * 100).toFixed(1)}%`,
                "Tingkat Kesesuaian",
              ]}
            />
            <Bar
              dataKey={activeLayer === "green" ? "green_score" : "blue_score"}
              fill={
                activeLayer === "green" ? "url(#colorGreen)" : "url(#colorBlue)"
              }
              radius={[8, 8, 0, 0]}
              maxBarSize={50}
              animationDuration={800}
            >
              {regencyData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  style={{
                    filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e: any) => {
                    e.target.style.opacity = "0.8";
                    e.target.style.filter =
                      activeLayer === "green"
                        ? "drop-shadow(0 4px 12px rgba(16, 185, 129, 0.5))"
                        : "drop-shadow(0 4px 12px rgba(59, 130, 246, 0.5))";
                  }}
                  onMouseLeave={(e: any) => {
                    e.target.style.opacity = "1";
                    e.target.style.filter =
                      "drop-shadow(0 2px 4px rgba(0,0,0,0.1))";
                  }}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="flex items-center justify-center gap-1.5">
            <svg
              className="w-4 h-4 text-gray-500 shrink-0"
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
            <p className="text-xs text-gray-500 text-center">
              <span className="font-medium">Tip:</span> Hover pada bar untuk
              melihat detail lengkap
            </p>
          </div>
        </div>
      </div>

      {/* Stats Summary - Clean with Progress Bars */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
        <h4 className="font-bold text-sm text-gray-800 mb-4 flex items-center gap-2">
          <svg
            className="w-4 h-4 text-purple-600"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
            <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
          </svg>
          Ringkasan Distribusi
        </h4>
        <div className="space-y-3">
          {/* High Suitability */}
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="text-xs font-semibold text-gray-700">
                  Kesesuaian Tinggi
                </span>
              </div>
              <span className="text-xs font-bold text-green-700">
                {((stats.highSuitability / stats.totalRegencies) * 100).toFixed(
                  0
                )}
                %
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      (stats.highSuitability / stats.totalRegencies) * 100
                    }%`,
                  }}
                ></div>
              </div>
              <span className="text-xs font-semibold text-gray-600 min-w-12 text-right">
                {stats.highSuitability} kab.
              </span>
            </div>
          </div>

          {/* Medium Suitability */}
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                <span className="text-xs font-semibold text-gray-700">
                  Kesesuaian Sedang
                </span>
              </div>
              <span className="text-xs font-bold text-yellow-700">
                {(
                  (stats.mediumSuitability / stats.totalRegencies) *
                  100
                ).toFixed(0)}
                %
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-yellow-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      (stats.mediumSuitability / stats.totalRegencies) * 100
                    }%`,
                  }}
                ></div>
              </div>
              <span className="text-xs font-semibold text-gray-600 min-w-12 text-right">
                {stats.mediumSuitability} kab.
              </span>
            </div>
          </div>

          {/* Low Suitability */}
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                <span className="text-xs font-semibold text-gray-700">
                  Kesesuaian Rendah
                </span>
              </div>
              <span className="text-xs font-bold text-orange-700">
                {((stats.lowSuitability / stats.totalRegencies) * 100).toFixed(
                  0
                )}
                %
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-orange-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      (stats.lowSuitability / stats.totalRegencies) * 100
                    }%`,
                  }}
                ></div>
              </div>
              <span className="text-xs font-semibold text-gray-600 min-w-12 text-right">
                {stats.lowSuitability} kab.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatisticsPanel;
