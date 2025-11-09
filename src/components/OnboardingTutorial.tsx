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
  disableMapClick?: boolean; // Disable map click interaction on this step
}

const OnboardingTutorial: React.FC<OnboardingTutorialProps> = ({
  onComplete,
  onStepChange,
}) => {
  // Language support
  type Language = "en" | "id";
  const translations: Record<Language, Record<string, string>> = {
    en: {
      welcomeTitle: "Welcome to SCAR! 🌏",
      welcomeDesc:
        "Sumatra Carbon Analysis & Restoration - an interactive mapping and carbon analysis platform for Sumatra. Let's take a quick tour to get familiar with the features.",
      startAction: "Click 'Next' to begin the tour",
      mapTitle: "Interactive Sumatra Map",
      mapDesc:
        "This interactive map shows 10 provinces of Sumatra. Use zoom and pan to explore. In the next step you'll learn how to select carbon data layers.",
      mapAction: "Explore the map (zoom/pan), then click 'Next'",
      layerTitle: "Choose Carbon Data",
      layerDesc:
        "Select one of the data layers: (1) Average Carbon Stock, (2) Green Carbon (terrestrial), (3) Blue Carbon (coastal). Click a button to enable an overlay.",
      layerAction: "Click one of the layer buttons",
      clickProvinceTitle: "Click a Province for Details",
      clickProvinceDesc:
        "Click a province to view detailed regency-level statistics and analyses. Each province includes per-regency data.",
      clickProvinceAction: "Click any province on the map",
      statsButtonTitle: "Province Statistics Panel",
      statsButtonDesc:
        "Open the statistics panel to see: (1) Number of regencies, (2) Land cover pie chart with category percentages. Click to open the panel.",
      statsButtonAction: "Click 'Show Statistics' to open the panel",
      analysisTitle: "Land Cover Analysis",
      analysisDesc:
        "The statistics panel displays: total regencies, interactive land cover pie chart with 9 categories, and detailed percentages. Hover the chart for more details.",
      analysisAction: "Explore the data, then click 'Next'",
      resetTitle: "Back to Sumatra Map",
      resetDesc:
        "Use the 'Back to Sumatra map' button to reset the view and clear province selection — useful when analyzing another province or the island overview.",
      resetAction: "You can click this button and then 'Next'",
      toolbarTitle: "Full-feature Toolbar! 🎉",
      toolbarDesc:
        "The toolbar includes: (1) Regency search, (2) Language dropdown to switch English/Indonesian, (3) Fullscreen mode, (4) Share link/embed, (5) Settings for basemap, (6) Help and documentation. Happy analyzing!",
      toolbarAction: "Click 'Finish' to start exploring",
      skip: "Skip",
      next: "Next",
      prev: "Previous",
      finish: "Finish",
      clickAnyProvinceHint: "Click any province!",
      actionCompleted: "Action completed!",
      stepCounter: "Step {current} of {total}",
    },
    id: {
      welcomeTitle: "Selamat Datang di SCAR! 🌏",
      welcomeDesc:
        "Sumatra Carbon Analysis & Restoration - Platform pemetaan dan analisis karbon Pulau Sumatera. Mari kita mulai tur singkat untuk mengenal fitur-fitur yang tersedia.",
      startAction: "Klik 'Lanjut' untuk memulai tur",
      mapTitle: "Peta Interaktif Pulau Sumatera",
      mapDesc:
        "Ini adalah peta interaktif Pulau Sumatera dengan 10 provinsi. Anda dapat zoom, pan, dan eksplorasi peta sesuai kebutuhan. Pada step selanjutnya, Anda akan belajar memilih jenis data karbon.",
      mapAction: "Jelajahi peta dengan zoom/pan, lalu klik 'Lanjut'",
      layerTitle: "Pilih Jenis Data Karbon",
      layerDesc:
        "Pilih jenis data yang ingin ditampilkan: (1) Stok Karbon Rerata - distribusi keseluruhan, (2) Green Carbon - karbon terestrial (hutan), (3) Blue Carbon - karbon pesisir (mangrove, lamun). Klik salah satu untuk mengaktifkan overlay di peta.",
      layerAction: "Klik salah satu tombol untuk melihat data",
      clickProvinceTitle: "Klik Provinsi untuk Detail",
      clickProvinceDesc:
        "Sempurna! Sekarang Anda bisa melihat distribusi karbon di peta. Untuk melihat data detail tingkat kabupaten/kota, klik pada provinsi yang ingin Anda analisis. Setiap provinsi memiliki data lengkap per kabupaten.",
      clickProvinceAction: "Klik salah satu provinsi di peta",
      statsButtonTitle: "Panel Statistik Provinsi",
      statsButtonDesc:
        "Setelah memilih provinsi, Anda dapat membuka panel statistik untuk melihat data detail: (1) Jumlah Kabupaten/Kota, (2) Grafik pie chart Jenis Tutupan Lahan dengan persentase per kategori. Klik tombol ini untuk membuka panel.",
      statsButtonAction: "Klik 'Lihat Statistik' untuk membuka panel",
      analysisTitle: "Analisis Tutupan Lahan",
      analysisDesc:
        "Panel statistik menampilkan: (1) Total Kabupaten/Kota di provinsi, (2) Grafik interaktif Jenis Tutupan Lahan dengan 9 kategori, (3) Persentase detail setiap kategori. Hover pada grafik untuk melihat informasi lebih detail.",
      analysisAction: "Jelajahi data, lalu klik 'Lanjut'",
      resetTitle: "Kembali ke Peta Sumatera",
      resetDesc:
        "Gunakan tombol 'Kembali ke Peta Sumatera' untuk reset tampilan dan menghapus pilihan provinsi. Tombol ini berguna ketika ingin menganalisis provinsi lain atau melihat gambaran keseluruhan Pulau Sumatera.",
      resetAction: "Anda bisa klik tombol ini dan 'Lanjut'",
      toolbarTitle: "Toolbar Fitur Lengkap! 🎉",
      toolbarDesc:
        "Toolbar ini menyediakan berbagai fitur: (1) Pencarian Kabupaten - cari lokasi dengan cepat, (2) Dropdown bahasa untuk mengganti Bahasa Indonesia / Inggris, (3) Layar Penuh - mode fullscreen untuk fokus analisis, (4) Bagikan - bagikan peta via link/embed, (5) Pengaturan - mengatur view basemap, (6) Bantuan - dokumentasi dan panduan. Selamat menganalisis!",
      toolbarAction: "Klik 'Selesai' untuk mulai eksplorasi",
      skip: "Lewati",
      next: "Lanjut",
      prev: "Sebelumnya",
      finish: "Selesai",
      clickAnyProvinceHint: "Klik provinsi mana saja!",
      actionCompleted: "Aksi selesai!",
      stepCounter: "Langkah {current} dari {total}",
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

  const [language, setLanguage] = useState<Language>(() =>
    getPreferredLanguage()
  );

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "language") {
        const newLang = (e.newValue as Language) || getPreferredLanguage();
        if (newLang === "en" || newLang === "id") setLanguage(newLang);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  const [currentStep, setCurrentStep] = useState(0);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [actionCompleted, setActionCompleted] = useState(false);

  const steps: TourStep[] = [
    {
      target: "body",
      title: translations[language].welcomeTitle,
      description: translations[language].welcomeDesc,
      position: "bottom",
      action: translations[language].startAction,
    },
    {
      target: ".map-container",
      title: translations[language].mapTitle,
      description: translations[language].mapDesc,
      position: "left",
      action: translations[language].mapAction,
      highlightPulse: false,
      disableMapClick: true,
    },
    {
      target: '[data-tour="layer-buttons"]',
      title: translations[language].layerTitle,
      description: translations[language].layerDesc,
      position: "right",
      action: translations[language].layerAction,
      highlightPulse: true,
      waitForAction: true,
      actionSelector: '[data-tour="layer-buttons"] button',
    },
    {
      target: ".map-container",
      title: translations[language].clickProvinceTitle,
      description: translations[language].clickProvinceDesc,
      position: "left",
      action: translations[language].clickProvinceAction,
      highlightPulse: true,
      waitForAction: true,
      actionSelector: "canvas.maplibregl-canvas",
    },
    {
      target: '[data-tour="stats-button"]',
      title: translations[language].statsButtonTitle,
      description: translations[language].statsButtonDesc,
      position: "right",
      action: translations[language].statsButtonAction,
      highlightPulse: true,
      waitForAction: true,
      actionSelector: '[data-tour="stats-button"]',
    },
    {
      target: ".statistics-panel",
      title: translations[language].analysisTitle,
      description: translations[language].analysisDesc,
      position: "left",
      action: translations[language].analysisAction,
      highlightPulse: false,
    },
    {
      target: '[data-tour="reset-button"]',
      title: translations[language].resetTitle,
      description: translations[language].resetDesc,
      position: "right",
      action: translations[language].resetAction,
      highlightPulse: true,
    },
    {
      target: '[data-tour="toolbar"]',
      title: translations[language].toolbarTitle,
      description: translations[language].toolbarDesc,
      position: "bottom",
      action: translations[language].toolbarAction,
      highlightPulse: false,
    },
  ];

  const currentStepData = steps[currentStep];

  useEffect(() => {
    updateTooltipPosition();

    // Re-update position after a short delay to ensure DOM is ready
    const timer = setTimeout(updateTooltipPosition, 100);

    // Auto-close statistics panel when reaching Step 8 (toolbar step)
    if (currentStep === 7) {
      // Step 8 - close panel if visible
      const statsPanel = document.querySelector(".statistics-panel");
      if (statsPanel) {
        // Find and click the toggle panel button to hide it. Try matching title or text
        const allButtons = Array.from(document.querySelectorAll("button"));
        const toggleButton = allButtons.find((b) => {
          const t = (b.getAttribute("title") || "").trim();
          const text = (b.textContent || "").trim();
          return (
            t === translations[language].skip ||
            text === translations[language].skip ||
            t === translations[language].next ||
            text === translations[language].next ||
            t === translations[language].prev ||
            text === translations[language].prev
          );
        }) as HTMLElement | undefined;
        if (toggleButton) {
          setTimeout(() => {
            toggleButton.click();
            console.log("Auto-closed statistics panel for Step 8");
          }, 300);
        }
      }
    }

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

    // Disable map clicks if specified (e.g., Step 2)
    if (currentStepData.disableMapClick) {
      const preventMapClick = (e: Event) => {
        const target = e.target as HTMLElement;
        // Check if click is on the map canvas
        if (
          target.classList.contains("maplibregl-canvas") ||
          target.closest(".maplibregl-canvas")
        ) {
          e.stopPropagation();
          e.preventDefault();
          console.log("Map click prevented in tutorial step", currentStep + 1);
        }
      };

      // Only prevent click events, not mousedown (needed for drag/pan)
      document.addEventListener("click", preventMapClick, true);

      return () => {
        document.removeEventListener("click", preventMapClick, true);
      };
    }

    // Setup event listener for interactive steps
    if (currentStepData.waitForAction && currentStepData.actionSelector) {
      const handleAction = (e: Event) => {
        const target = e.target as HTMLElement;
        const selector = currentStepData.actionSelector!;

        console.log("Click detected:", {
          target: target.tagName,
          targetClass: target.className,
          selector: selector,
        });

        // Check if clicked element matches the selector
        if (target.matches(selector) || target.closest(selector)) {
          console.log("Action completed! Selector matched:", selector);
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

    // Scroll target into view if needed (for sidebar elements that might need scrolling)
    if (
      currentStepData.target === '[data-tour="stats-button"]' ||
      currentStepData.target === '[data-tour="reset-button"]'
    ) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });

      // Wait for scroll animation to complete before positioning tooltip
      setTimeout(() => {
        const rect = target.getBoundingClientRect();
        const tooltipWidth = 384;
        const tooltipHeight = 350;

        // Position tooltip to the right of sidebar element
        let top = rect.top + rect.height / 2;
        let left = rect.right + 30;

        // Ensure doesn't go off right side
        if (left + tooltipWidth > window.innerWidth - 20) {
          left = window.innerWidth - tooltipWidth - 20;
        }

        // Ensure doesn't go off bottom
        if (top + tooltipHeight / 2 > window.innerHeight - 20) {
          top = window.innerHeight - tooltipHeight / 2 - 20;
        }

        // Ensure doesn't go off top
        if (top - tooltipHeight / 2 < 20) {
          top = tooltipHeight / 2 + 20;
        }

        setTooltipPosition({ top, left });
      }, 500);
      return;
    }

    const rect = target.getBoundingClientRect();
    const tooltipWidth = 384; // max-w-sm = 384px (24rem)
    const tooltipHeight = 350; // Approximate height with content
    let top = 0;
    let left = 0;

    // Special handling for map-container (full screen element)
    if (currentStepData.target === ".map-container") {
      // Check if sidebar is visible (expanded)
      const sidebar = document.querySelector(".absolute.top-6.left-6");
      const sidebarWidth = sidebar ? sidebar.getBoundingClientRect().width : 0;

      // Position tooltip on the LEFT side, avoiding sidebar
      if (currentStep === 1) {
        // Step 2 - position higher, not too close to bottom
        top = window.innerHeight / 2 - 50; // Slightly above center
        left = sidebarWidth + 30;
      } else if (currentStep === 3) {
        // Step 4 - position lower to avoid "Klik provinsi mana saja" hint
        top = window.innerHeight - tooltipHeight - 80;
        left = sidebarWidth + 30;
      } else {
        // Other map steps - center vertically
        top = window.innerHeight / 2;
        left = Math.max(280, sidebarWidth + 30);
      }

      setTooltipPosition({ top, left });
      return;
    }

    // Special handling for layer-buttons (doesn't need scroll)
    if (currentStepData.target === '[data-tour="layer-buttons"]') {
      // Position tooltip to the right of sidebar element
      top = rect.top + rect.height / 2;
      left = rect.right + 30;

      // Ensure doesn't go off right side
      if (left + tooltipWidth > window.innerWidth - 20) {
        left = window.innerWidth - tooltipWidth - 20;
      }

      // Ensure doesn't go off bottom
      if (top + tooltipHeight / 2 > window.innerHeight - 20) {
        top = window.innerHeight - tooltipHeight / 2 - 20;
      }

      // Ensure doesn't go off top
      if (top - tooltipHeight / 2 < 20) {
        top = tooltipHeight / 2 + 20;
      }

      setTooltipPosition({ top, left });
      return;
    }

    // Special handling for statistics panel (right side)
    if (currentStepData.target === ".statistics-panel") {
      // Position tooltip to the left of panel, centered vertically on panel
      top = rect.top + rect.height / 2;
      left = rect.left - 30;

      // Ensure doesn't go off left side
      if (left - tooltipWidth < 20) {
        // Position below panel instead
        top = rect.bottom + 20;
        left = rect.left + rect.width / 2;
      }

      // Ensure doesn't go off bottom
      if (top + tooltipHeight / 2 > window.innerHeight - 20) {
        top = window.innerHeight - tooltipHeight / 2 - 20;
      }

      // Ensure doesn't go off top
      if (top - tooltipHeight / 2 < 20) {
        top = tooltipHeight / 2 + 20;
      }

      setTooltipPosition({ top, left });
      return;
    }

    // Special handling for toolbar (final step)
    if (currentStepData.target === '[data-tour="toolbar"]') {
      // Position tooltip below toolbar, centered
      top = rect.bottom + 20;
      left = rect.left + rect.width / 2;

      // Ensure doesn't go off right side
      if (left + tooltipWidth / 2 > window.innerWidth - 20) {
        left = window.innerWidth - tooltipWidth / 2 - 20;
      }

      // Ensure doesn't go off left side
      if (left - tooltipWidth / 2 < 20) {
        left = tooltipWidth / 2 + 20;
      }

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

    // Final boundary checks - prevent tooltip from going off-screen
    // Horizontal boundaries
    if (left + tooltipWidth / 2 > window.innerWidth - 20) {
      left = window.innerWidth - tooltipWidth / 2 - 20;
    }
    if (left - tooltipWidth / 2 < 20) {
      left = tooltipWidth / 2 + 20;
    }

    // Vertical boundaries
    if (top + tooltipHeight > window.innerHeight - 20) {
      top = window.innerHeight - tooltipHeight - 20;
    }
    if (top < 20) {
      top = 20;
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
      // Check if sidebar is visible and expanded
      const sidebar = document.querySelector(".absolute.top-6.left-6");
      const sidebarRect = sidebar?.getBoundingClientRect();
      const sidebarWidth = sidebarRect ? sidebarRect.width : 0;

      // Calculate available space for highlight (excluding sidebar)
      const availableLeft =
        sidebarWidth > 0 && sidebarRect ? sidebarRect.right + 20 : rect.left;
      const availableWidth = rect.width - (availableLeft - rect.left);

      const highlightWidth = Math.min(800, availableWidth * 0.8);
      const highlightHeight = Math.min(600, rect.height * 0.7);

      return {
        top: rect.top + (rect.height - highlightHeight) / 2,
        left: availableLeft + (availableWidth - highlightWidth) / 2,
        width: highlightWidth,
        height: highlightHeight,
      };
    }

    // For statistics panel, highlight the whole panel
    if (currentStepData.target === ".statistics-panel") {
      return {
        top: rect.top - 8,
        left: rect.left - 8,
        width: rect.width + 16,
        height: rect.height + 16,
      };
    }

    // For buttons (stats, reset), extend highlight area
    if (
      currentStepData.target === '[data-tour="stats-button"]' ||
      currentStepData.target === '[data-tour="reset-button"]'
    ) {
      return {
        top: rect.top - 12,
        left: rect.left - 12,
        width: rect.width + 24,
        height: rect.height + 24,
      };
    }

    // For layer buttons container - handle sidebar expanded state
    if (currentStepData.target === '[data-tour="layer-buttons"]') {
      // In step 3, sidebar might be expanded after province click in step 2
      // Make sure highlight covers the actual element position
      return {
        top: rect.top - 12,
        left: rect.left - 12,
        width: rect.width + 24,
        height: rect.height + 24,
      };
    }

    // For toolbar (final step)
    if (currentStepData.target === '[data-tour="toolbar"]') {
      return {
        top: rect.top - 8,
        left: rect.left - 8,
        width: rect.width + 16,
        height: rect.height + 16,
      };
    }

    // Default highlight
    return {
      top: rect.top - 8,
      left: rect.left - 8,
      width: rect.width + 16,
      height: rect.height + 16,
    };
  };

  const getTooltipClass = () => {
    const baseClass = "absolute transform transition-all duration-300";

    // For welcome screen, center it
    if (currentStepData.target === "body") {
      return `${baseClass} -translate-x-1/2 -translate-y-1/2`;
    }

    // For map-container, no translation (absolute positioning)
    if (currentStepData.target === ".map-container") {
      return `${baseClass}`;
    }

    // For sidebar elements (layer buttons, stats, reset), no horizontal translation
    if (
      currentStepData.target === '[data-tour="layer-buttons"]' ||
      currentStepData.target === '[data-tour="stats-button"]' ||
      currentStepData.target === '[data-tour="reset-button"]'
    ) {
      return `${baseClass} -translate-y-1/2`;
    }

    // For statistics panel (right side), check if we need left or bottom positioning
    if (currentStepData.target === ".statistics-panel") {
      const target = document.querySelector(currentStepData.target);
      if (target) {
        const rect = target.getBoundingClientRect();
        const tooltipWidth = 384;

        // If not enough space on left, position below (no translation)
        if (rect.left - 30 - tooltipWidth < 20) {
          return `${baseClass} -translate-x-1/2`;
        }
      }
      return `${baseClass} -translate-x-full -translate-y-1/2`;
    }

    // For toolbar (final step), center horizontally below
    if (currentStepData.target === '[data-tour="toolbar"]') {
      return `${baseClass} -translate-x-1/2`;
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
      <div className="fixed inset-0 z-50 animate-fadeIn pointer-events-none">
        {currentStepData.target === "body" ? (
          // Full overlay for welcome screen
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm pointer-events-auto"></div>
        ) : (
          // Four-panel overlay creating a hole for the highlighted element
          <>
            {(() => {
              const style = getHighlightStyle();
              // If no valid style (element not found), don't render overlay
              if (!style.width || !style.height) {
                return (
                  <div className="absolute inset-0 bg-black/70 backdrop-blur-sm pointer-events-none"></div>
                );
              }
              return (
                <>
                  {/* Top panel - BLOCKS clicks */}
                  <div
                    className="absolute left-0 right-0 bg-black/70 backdrop-blur-sm pointer-events-auto cursor-not-allowed"
                    style={{
                      top: 0,
                      height: `${style.top}px`,
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                  {/* Bottom panel - BLOCKS clicks */}
                  <div
                    className="absolute left-0 right-0 bg-black/70 backdrop-blur-sm pointer-events-auto cursor-not-allowed"
                    style={{
                      top: `${(style.top || 0) + (style.height || 0)}px`,
                      bottom: 0,
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                  {/* Left panel - BLOCKS clicks */}
                  <div
                    className="absolute top-0 bottom-0 bg-black/70 backdrop-blur-sm pointer-events-auto cursor-not-allowed"
                    style={{
                      left: 0,
                      width: `${style.left}px`,
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                  {/* Right panel - BLOCKS clicks */}
                  <div
                    className="absolute top-0 bottom-0 bg-black/70 backdrop-blur-sm pointer-events-auto cursor-not-allowed"
                    style={{
                      left: `${(style.left || 0) + (style.width || 0)}px`,
                      right: 0,
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />

                  {/* IMPORTANT: Highlighted area - ALLOWS clicks to pass through */}
                  {/* This transparent div sits on top of the highlighted element */}
                  {/* pointer-events-none makes it invisible to clicks */}
                  <div className="absolute pointer-events-none" style={style} />
                </>
              );
            })()}
          </>
        )}

        {/* Highlight border for the cutout */}
        {currentStepData.target !== "body" &&
          (() => {
            const style = getHighlightStyle();
            if (!style.width || !style.height) return null;

            return (
              <>
                {/* Visual border - pointer-events-none allows clicks through */}
                <div
                  className={`absolute border-4 rounded-lg transition-all duration-500 pointer-events-none ${
                    currentStepData.highlightPulse && !actionCompleted
                      ? "border-blue-400 animate-pulse"
                      : actionCompleted
                      ? "border-green-400"
                      : "border-blue-400"
                  }`}
                  style={style}
                >
                  {/* Click hint for map step - only show when waiting for action */}
                  {currentStepData.target === ".map-container" &&
                    currentStepData.waitForAction &&
                    !actionCompleted && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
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
                            {translations[language].clickAnyProvinceHint}
                          </span>
                        </div>
                      </div>
                    )}
                </div>
              </>
            );
          })()}
      </div>

      {/* Tooltip */}
      <div
        className={`${getTooltipClass()} animate-fadeIn`}
        style={{
          top: `${tooltipPosition.top}px`,
          left: `${tooltipPosition.left}px`,
          zIndex: 10000,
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
                {translations[language].skip}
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
                      {translations[language].actionCompleted}
                    </span>
                  ) : (
                    currentStepData.action
                  )}
                </p>
              </div>
            )}

            <div className="text-xs text-gray-400 text-center mb-4">
              {translations[language].stepCounter
                .replace("{current}", String(currentStep + 1))
                .replace("{total}", String(steps.length))}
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
                {translations[language].prev}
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
                {currentStep === steps.length - 1
                  ? translations[language].finish
                  : translations[language].next}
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
