"use client";

import React, { useState, useEffect } from "react";

interface OnboardingTutorialProps {
  onComplete: () => void;
  onStepChange?: (step: number) => void;
}

interface TourStep {
  target: string;
  title: string;
  description: string;
  position: "top" | "bottom" | "left" | "right";
  action?: string;
  highlightPulse?: boolean;
  waitForAction?: boolean; // Auto-advance when user performs the action
  actionSelector?: string; // Element to watch for clicks
}

const OnboardingTutorial: React.FC<OnboardingTutorialProps> = ({
  onComplete,
  onStepChange,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [actionCompleted, setActionCompleted] = useState(false);

  const steps: TourStep[] = [
    {
      target: "body",
      title: "Welcome to GeoAI Carbon! 🌍",
      description:
        "Mari kita mulai tur interaktif singkat untuk membantu Anda menjelajahi potensi restorasi karbon di seluruh Indonesia. Tur ini akan memandu Anda langkah demi langkah.",
      position: "bottom",
      action: "Klik 'Lanjut' untuk memulai tur interaktif",
    },
    {
      target: ".map-container",
      title: "Peta Interaktif",
      description:
        "Ini adalah area kerja utama Anda yang menampilkan semua provinsi di Indonesia. Setiap provinsi berisi data tentang potensi restorasi karbon.",
      position: "left",
      action: "Coba klik salah satu provinsi di peta untuk memilihnya",
      highlightPulse: true,
      waitForAction: true,
      actionSelector: "canvas.maplibregl-canvas",
    },
    {
      target: '[data-tour="layer-buttons"]',
      title: "Pilih Layer Karbon",
      description:
        "Bagus! Sekarang pilih jenis layer karbon. Green Carbon mewakili hutan terestrial, sedangkan Blue Carbon mewakili ekosistem pesisir.",
      position: "right",
      action: "Klik tombol 'Green Carbon' atau 'Blue Carbon'",
      highlightPulse: true,
      waitForAction: true,
      actionSelector: '[data-tour="layer-buttons"] button',
    },
    {
      target: '[data-tour="stats-button"]',
      title: "Lihat Statistik & Data Temporal",
      description:
        "Sempurna! Sekarang Anda bisa melihat heatmap. Klik tombol statistik untuk melihat analitik detail, grafik, data temporal 5 tahun terakhir, dan informasi restorasi terkini.",
      position: "right",
      action: "Klik 'Lihat Statistik' untuk membuka panel data",
      highlightPulse: true,
      waitForAction: true,
      actionSelector: '[data-tour="stats-button"]',
    },
    {
      target: ".statistics-panel",
      title: "Panel Data Lengkap",
      description:
        "Bagus! Ini panel statistik yang menampilkan skor kesesuaian karbon, distribusi berdasarkan kelas, dan wilayah dengan performa terbaik. Panel ini juga memiliki tab 'Data Temporal & Restorasi' yang menunjukkan data proyek restorasi terkini dan tren karbon 5 tahun terakhir (2021-2025). Gunakan tombol ekspor di atas untuk mengunduh data dalam format JSON atau CSV.",
      position: "left",
      action:
        "Jelajahi grafik, coba ekspor data, atau klik tab lain, lalu klik 'Lanjut'",
      highlightPulse: false,
    },
    {
      target: '[data-tour="export-button"]',
      title: "Ekspor Data & Peta",
      description:
        "Anda dapat mengekspor tampilan peta sebagai gambar PNG atau data provinsi lengkap dalam format GeoJSON. Klik tombol ini untuk membuka menu ekspor dan pilih format yang Anda inginkan untuk analisis lebih lanjut.",
      position: "right",
      action:
        "Coba klik tombol ekspor untuk melihat 2 opsi download, lalu klik 'Lanjut'",
      highlightPulse: true,
    },
    {
      target: '[data-tour="reset-button"]',
      title: "Reset Tampilan",
      description:
        "Kapan pun Anda ingin memulai dari awal, klik tombol reset ini untuk kembali ke tampilan nasional dan menghapus semua pilihan. Anda telah menyelesaikan tur!",
      position: "right",
      action: "Klik 'Selesai' untuk mulai menjelajah sendiri 🎉",
    },
  ];

  const currentStepData = steps[currentStep];

  useEffect(() => {
    updateTooltipPosition();

    // Re-update position after a short delay to ensure DOM is ready
    const timer = setTimeout(updateTooltipPosition, 100);

    window.addEventListener("resize", updateTooltipPosition);
    return () => {
      window.removeEventListener("resize", updateTooltipPosition);
      clearTimeout(timer);
    };
  }, [currentStep]);

  useEffect(() => {
    onStepChange?.(currentStep);

    // Reset action completed when moving to new step
    setActionCompleted(false);

    // Setup event listener for interactive steps
    if (currentStepData.waitForAction && currentStepData.actionSelector) {
      const handleAction = (e: Event) => {
        const target = e.target as HTMLElement;
        const selector = currentStepData.actionSelector!;

        // Check if clicked element matches the selector
        if (target.matches(selector) || target.closest(selector)) {
          setActionCompleted(true);
          // Auto-advance after a short delay
          setTimeout(() => {
            handleNext();
          }, 800);
        }
      };

      // Listen to clicks on the entire document
      document.addEventListener("click", handleAction, true);

      return () => {
        document.removeEventListener("click", handleAction, true);
      };
    }
  }, [currentStep]);

  const updateTooltipPosition = () => {
    const target = document.querySelector(currentStepData.target);

    console.log(
      "Tutorial Step",
      currentStep,
      "Target:",
      currentStepData.target,
      "Found:",
      !!target
    );

    // For welcome screen (body target), center the tooltip
    if (currentStepData.target === "body" || !target) {
      setTooltipPosition({
        top: window.innerHeight / 2 - 150,
        left: window.innerWidth / 2,
      });
      return;
    }

    const rect = target.getBoundingClientRect();
    let top = 0;
    let left = 0;

    // Special handling for map-container (full screen element)
    if (currentStepData.target === ".map-container") {
      // Position tooltip on the left side of the screen
      top = window.innerHeight / 2;
      left = 50; // Fixed left position
      setTooltipPosition({ top, left });
      return;
    }

    switch (currentStepData.position) {
      case "top":
        top = rect.top - 20;
        left = rect.left + rect.width / 2;
        break;
      case "bottom":
        top = rect.bottom + 20;
        left = rect.left + rect.width / 2;
        break;
      case "left":
        top = rect.top + rect.height / 2;
        left = rect.left - 20;
        break;
      case "right":
        top = rect.top + rect.height / 2;
        left = rect.right + 20;
        break;
    }

    setTooltipPosition({ top, left });
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const getHighlightStyle = () => {
    const target = document.querySelector(currentStepData.target);
    if (!target) return {};

    const rect = target.getBoundingClientRect();

    // For map-container, highlight a center portion instead of full screen
    if (currentStepData.target === ".map-container") {
      const highlightWidth = Math.min(600, rect.width * 0.5);
      const highlightHeight = Math.min(400, rect.height * 0.5);
      return {
        top: rect.top + (rect.height - highlightHeight) / 2,
        left: rect.left + (rect.width - highlightWidth) / 2,
        width: highlightWidth,
        height: highlightHeight,
      };
    }

    // For export button, extend highlight area downward to include dropdown menu
    if (currentStepData.target === '[data-tour="export-button"]') {
      return {
        top: rect.top - 8,
        left: rect.left - 8,
        width: rect.width + 16,
        height: rect.height + 200, // Extended to accommodate dropdown menu
      };
    }

    return {
      top: rect.top - 8,
      left: rect.left - 8,
      width: rect.width + 16,
      height: rect.height + 16,
    };
  };

  const getTooltipClass = () => {
    const baseClass =
      "absolute z-[10002] transform transition-all duration-300";

    // For welcome screen, center it
    if (currentStepData.target === "body") {
      return `${baseClass} -translate-x-1/2 -translate-y-1/2`;
    }

    // For map-container, position on left without translation
    if (currentStepData.target === ".map-container") {
      return `${baseClass} -translate-y-1/2`;
    }

    switch (currentStepData.position) {
      case "top":
        return `${baseClass} -translate-x-1/2 -translate-y-full`;
      case "bottom":
        return `${baseClass} -translate-x-1/2`;
      case "left":
        return `${baseClass} -translate-x-full -translate-y-1/2`;
      case "right":
        return `${baseClass} -translate-y-1/2`;
      default:
        return baseClass;
    }
  };

  return (
    <>
      {/* Dark Overlay with hole for highlighted element */}
      <div className="fixed inset-0 z-10000 animate-fadeIn pointer-events-none">
        {currentStepData.target === "body" ? (
          // Full overlay for welcome screen
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>
        ) : (
          // Four-panel overlay creating a hole for the highlighted element
          <>
            {(() => {
              const style = getHighlightStyle();
              return (
                <>
                  {/* Top panel */}
                  <div
                    className="absolute left-0 right-0 bg-black/70 backdrop-blur-sm"
                    style={{
                      top: 0,
                      height: `${style.top}px`,
                    }}
                  />
                  {/* Bottom panel */}
                  <div
                    className="absolute left-0 right-0 bg-black/70 backdrop-blur-sm"
                    style={{
                      top: `${(style.top || 0) + (style.height || 0)}px`,
                      bottom: 0,
                    }}
                  />
                  {/* Left panel */}
                  <div
                    className="absolute top-0 bottom-0 bg-black/70 backdrop-blur-sm"
                    style={{
                      left: 0,
                      width: `${style.left}px`,
                    }}
                  />
                  {/* Right panel */}
                  <div
                    className="absolute top-0 bottom-0 bg-black/70 backdrop-blur-sm"
                    style={{
                      left: `${(style.left || 0) + (style.width || 0)}px`,
                      right: 0,
                    }}
                  />
                </>
              );
            })()}
          </>
        )}

        {/* Highlight border for the cutout */}
        {currentStepData.target !== "body" && (
          <div
            className={`absolute border-4 rounded-lg transition-all duration-500 pointer-events-none ${
              currentStepData.highlightPulse && !actionCompleted
                ? "border-blue-400 animate-pulse"
                : actionCompleted
                ? "border-green-400"
                : "border-blue-400"
            }`}
            style={getHighlightStyle()}
          >
            {/* Click hint for map step */}
            {currentStepData.target === ".map-container" &&
              !actionCompleted && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-blue-500 text-white px-6 py-3 rounded-full shadow-lg animate-bounce flex items-center gap-2">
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
                        d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
                      />
                    </svg>
                    <span className="font-semibold">
                      Klik provinsi mana saja!
                    </span>
                  </div>
                </div>
              )}
          </div>
        )}
      </div>

      {/* Tooltip */}
      <div
        className={`${getTooltipClass()} animate-fadeIn`}
        style={{
          top: `${tooltipPosition.top}px`,
          left: `${tooltipPosition.left}px`,
        }}
      >
        <div className="bg-white rounded-xl shadow-2xl max-w-sm border-2 border-blue-400 overflow-hidden">
          {/* Header */}
          <div
            className={`text-white px-6 py-4 transition-colors ${
              actionCompleted
                ? "bg-linear-to-r from-green-600 to-emerald-600"
                : "bg-linear-to-r from-green-600 to-blue-600"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-bold flex items-center gap-2">
                {actionCompleted && (
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
                {currentStepData.title}
              </h3>
              <button
                onClick={handleSkip}
                className="text-white/80 hover:text-white text-sm font-medium"
              >
                Lewati
              </button>
            </div>
            <div className="flex gap-1">
              {steps.map((_, index) => (
                <div
                  key={index}
                  className={`h-1 flex-1 rounded-full transition-all ${
                    index < currentStep
                      ? "bg-white"
                      : index === currentStep
                      ? actionCompleted
                        ? "bg-white"
                        : "bg-white/70"
                      : "bg-white/30"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <p className="text-gray-700 text-sm leading-relaxed mb-3">
              {currentStepData.description}
            </p>

            {currentStepData.action && (
              <div
                className={`border rounded-lg p-3 mb-4 transition-colors ${
                  actionCompleted
                    ? "bg-green-50 border-green-200"
                    : "bg-blue-50 border-blue-200"
                }`}
              >
                <p
                  className={`text-xs font-semibold flex items-center gap-2 ${
                    actionCompleted ? "text-green-800" : "text-blue-800"
                  }`}
                >
                  {actionCompleted ? (
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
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
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  )}
                  {actionCompleted ? (
                    <span className="flex items-center gap-1.5">
                      <svg
                        className="w-4 h-4 text-green-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Aksi selesai!
                    </span>
                  ) : (
                    currentStepData.action
                  )}
                </p>
              </div>
            )}

            <div className="text-xs text-gray-400 text-center mb-4">
              Langkah {currentStep + 1} dari {steps.length}
            </div>

            {/* Navigation */}
            <div className="flex gap-3">
              <button
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className={`flex-1 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                  currentStep === 0
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                Sebelumnya
              </button>
              <button
                onClick={handleNext}
                disabled={currentStepData.waitForAction && !actionCompleted}
                className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-all text-sm shadow-lg ${
                  currentStepData.waitForAction && !actionCompleted
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-linear-to-r from-green-600 to-blue-600 text-white hover:from-green-700 hover:to-blue-700"
                }`}
              >
                {currentStep === steps.length - 1 ? "Selesai" : "Lanjut"}
              </button>
            </div>
          </div>
        </div>

        {/* Arrow pointing to element */}
        {currentStepData.target !== "body" && (
          <div
            className={`absolute w-0 h-0 transition-colors ${
              actionCompleted
                ? currentStepData.position === "top"
                  ? "bottom-0 left-1/2 -translate-x-1/2 translate-y-full border-l-8 border-r-8 border-t-8 border-transparent border-t-green-400"
                  : currentStepData.position === "bottom"
                  ? "top-0 left-1/2 -translate-x-1/2 -translate-y-full border-l-8 border-r-8 border-b-8 border-transparent border-b-green-400"
                  : currentStepData.position === "left"
                  ? "right-0 top-1/2 -translate-y-1/2 translate-x-full border-t-8 border-b-8 border-l-8 border-transparent border-l-green-400"
                  : "left-0 top-1/2 -translate-y-1/2 -translate-x-full border-t-8 border-b-8 border-r-8 border-transparent border-r-green-400"
                : currentStepData.position === "top"
                ? "bottom-0 left-1/2 -translate-x-1/2 translate-y-full border-l-8 border-r-8 border-t-8 border-transparent border-t-blue-400"
                : currentStepData.position === "bottom"
                ? "top-0 left-1/2 -translate-x-1/2 -translate-y-full border-l-8 border-r-8 border-b-8 border-transparent border-b-blue-400"
                : currentStepData.position === "left"
                ? "right-0 top-1/2 -translate-y-1/2 translate-x-full border-t-8 border-b-8 border-l-8 border-transparent border-l-blue-400"
                : "left-0 top-1/2 -translate-y-1/2 -translate-x-full border-t-8 border-b-8 border-r-8 border-transparent border-r-blue-400"
            }`}
          />
        )}
      </div>
    </>
  );
};

export default OnboardingTutorial;
