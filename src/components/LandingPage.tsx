"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Bot } from "lucide-react";

const MapComponent = dynamic(() => import("./MapComponent"), { ssr: false });

type Language = "en" | "id";

const content = {
  en: {
    title: "SCAR (Sumatra Carbon Assessment & Restoration)",
    subtitle:
      "Carbon Stock Modeling & Restoration Potential Recommendations Platform for Sumatra",
    tagline: "Empowering Climate Action through Data-Driven Insights",
    description:
      "SCAR is a geospatial intelligence platform that integrates Artificial Intelligence (AI) with multi-source geospatial data to model green and blue carbon stocks, predict restoration potential, and optimize tree-species selection at the regency level across Sumatra.",
    mission: {
      title: "Our Mission",
      text: "To be the leading geospatial platform that facilitates increased restoration potential and climate adaptation capabilities through open, accessible AI-based carbon stock modeling.",
    },
    featuresTitle: "Our Features",
    features: [
      {
        title: "Interactive Map",
        desc: "Navigate visual maps of carbon distribution (green & blue carbon) across Sumatra provinces with zoom controls and detailed data layers.",
      },
      {
        title: "AI Chatbot Assistant",
        desc: "Provides instant, data-driven answers and basic insights about the site via an AI-powered chatbot.",
      },
      {
        title: "Carbon Stock Data",
        desc: "Contains estimated totals of stored carbon distribution used as primary inputs for spatial analysis and AI modeling.",
      },
      {
        title: "Tree Recommendations",
        desc: "Delivers AI-optimized species recommendations based on environmental conditions and carbon stock data for each location.",
      },
      {
        title: "Statistics data",
        desc: "Shows in-depth data statistics about carbon stocks, demographics, and environmental metrics to support analysis.",
      },
      {
        title: "Export Map Image",
        desc: "Users can download high-quality PNG images of the map view including all active layers.",
      },
    ],
    stats: [
      { value: "154", label: "Regencies Covered" },
      { value: "10", label: "Provinces" },
      { value: "BPS 2024", label: "Verified Source" },
    ],
    about: {
      title: "About This Platform",
      paragraphs: [
        "SCAR (Sumatra Carbon Assessment & Restoration) is a geospatial intelligence platform developed to support climate action implementation and to contribute toward the Sustainable Development Goals (SDGs).",
        "SCAR leverages Artificial Intelligence (AI) and a comprehensive collection of geospatial datasets to provide actionable insights for carbon stock management and forest restoration planning.",
        "SCAR integrates multi-source data to produce accurate Carbon Stock assessments, focusing on green carbon (terrestrial forests) and blue carbon (coastal and wetland ecosystems) across Sumatra's diverse landscapes.",
      ],
    },
    cta: "Explore the Map",
    ctaSecondary: "Try Demo",
    tryMap: "Try the Interactive Map",
    tryMapDesc: "Explore real carbon stock data across Sumatera provinces",
    languageLabel: "Language",
    footer: {
      about: {
        title: "SCAR (Sumatra Carbon Assessment & Restoration)",
        text: "Advanced geospatial platform for carbon stock analysis and forest restoration planning across Sumatera.",
      },
      quickLinks: {
        title: "Quick Links",
        links: [
          { text: "Interactive Map", href: "#map" },
          { text: "Data Sources", href: "#sources" },
          { text: "Methodology", href: "#methodology" },
        ],
      },
      dataSources: {
        title: "Data Sources",
        sources: [
          "BPS (Statistics Indonesia)",
          "Kemendagri RI",
          "Ministry of Environment",
          "Sentinel Satellite Data",
        ],
      },
      contact: {
        title: "Contact",
        email: "scar.id@gmail.com",
        location:
          "Bulaksumur, Caturtunggal, Depok, Sleman Regency, Special Region of Yogyakarta 55281",
      },
      copyright:
        "© 2025 SCAR (Sumatra Carbon Assessment & Restoration). All rights reserved.",
      disclaimer:
        "This platform is provided for research and planning purposes. Data accuracy is continuously validated against official sources.",
    },
  },
  id: {
    title: "SCAR (Sumatra Carbon Assessment & Restoration)",
    subtitle:
      "Platform Pemodelan Stok Karbon & Rekomendasi Potensi Restorasi Pulau Sumatera",
    tagline: "Memberdayakan Aksi Iklim melalui Wawasan Berbasis Data",
    description:
      "Platform kecerdasan geospasial yang mengintegrasikan model Artificial Intelligence (AI) dengan data geospasial untuk Pemodelan Stok Karbon (Green & Blue), prediksi potensi restorasi, dan optimalisasi pemilihan spesies pohon di tingkat kabupaten guna mitigasi perubahan iklim di Sumatera.",
    mission: {
      title: "Misi Kami",
      text: "Menjadi platform geospasial terkemuka yang memfasilitasi peningkatan kapabilitas potensi Restorasi dan Adaptasi Iklim melalui Pemodelan Cadangan Karbon berbasis Kecerdasan Buatan (AI) yang terbuka dan mudah diakses.",
    },
    featuresTitle: "Fitur Kami",
    features: [
      {
        title: "Interactive Map",
        desc: "Menavigasi visual peta distribusi karbon (blue and green carbon) di seluruh provinsi di Pulau Sumatera dengan kontrol zoom dan lapisan layer data terperinci.",
      },
      {
        title: "AI Chatbot Assistant",
        desc: "Menyediakan jawaban instan dan dasar wawasan terkait website berbasis data melalui chatbot yang didukung teknologi AI.",
      },
      {
        title: "Carbon Stock Data",
        desc: "Berisi total estimasi distribusi cadangan karbon yang tersimpan dan digunakan sebagai input utama untuk analisis spasial dan pemodelan AI.",
      },
      {
        title: "Tree Recommendations",
        desc: "Memberikan rekomendasi spesies atau jenis pohon yang dioptimalkan oleh AI berdasarkan kondisi lingkungan dan data stok karbon di suatu lokasi.",
      },
      {
        title: "Statistics data",
        desc: "Menampilkan statistik data mendalam tentang data stok karbon, demografi, dan metrik lingkungan untuk mendukung analisis.",
      },
      {
        title: "Export Map Image",
        desc: "Pengguna dapat mengunduh gambar peta PNG berkualitas tinggi dari tampilan peta, termasuk semua lapisan yang aktif.",
      },
    ],
    stats: [
      { value: "154", label: "Kabupaten/Kota" },
      { value: "10", label: "Provinsi" },
      { value: "BPS 2024", label: "Sumber Terverifikasi" },
    ],
    about: {
      title: "Tentang Platform Ini",
      paragraphs: [
        "SCAR (Sumatra Carbon Assessment & Restoration) merupakan platform kecerdasan geospasial yang dikembangkan untuk mendukung implementasi aksi iklim dan mencapai point Sustainable Development Goals (SDGs).",
        "SCAR memanfaatkan teknologi Kecerdasan Buatan (AI) dan himpunan data geospasial yang komprehensif untuk menyediakan wawasan yang dapat ditindaklanjuti (actionable insights) dalam pengelolaan stok karbon dan restorasi hutan.",
        "SCAR mengintegrasikan data multi source guna menghasilkan penilaian Cadangan Karbon yang akurat. SCAR berfokus pada Karbon Hijau (hutan darat) dan Karbon Biru (ekosistem pesisir dan lahan basah) di seluruh keragaman bentang alam Pulau Sumatera.",
      ],
    },
    cta: "Jelajahi Peta",
    ctaSecondary: "Coba Demo",
    tryMap: "Coba Peta Interaktif",
    tryMapDesc: "Jelajahi data stok karbon riil di seluruh provinsi Sumatera",
    languageLabel: "Bahasa",
    footer: {
      about: {
        title: "SCAR (Sumatra Carbon Assessment & Restoration)",
        text: "Platform geospasial canggih untuk analisis stok karbon dan perencanaan restorasi hutan di seluruh Sumatera.",
      },
      quickLinks: {
        title: "Tautan Cepat",
        links: [
          { text: "Peta Interaktif", href: "#map" },
          { text: "Sumber Data", href: "#sources" },
          { text: "Metodologi", href: "#methodology" },
        ],
      },
      dataSources: {
        title: "Sumber Data",
        sources: [
          "BPS (Badan Pusat Statistik)",
          "Kemendagri RI",
          "Kementerian Lingkungan Hidup",
          "Data Satelit Sentinel",
        ],
      },
      contact: {
        title: "Kontak",
        email: "scar.id@gmail.com",
        location:
          "Bulaksumur, Caturtunggal, Depok, Kab. Sleman, Daerah Istimewa Yogyakarta 55281",
      },
      copyright:
        "© 2025 SCAR (Sumatra Carbon Assessment & Restoration). Hak cipta dilindungi.",
      disclaimer:
        "Platform ini disediakan untuk tujuan penelitian dan perencanaan. Akurasi data terus divalidasi terhadap sumber resmi.",
    },
  },
};

// Icon components
const icons = {
  map: (
    <svg
      className="w-12 h-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
      />
    </svg>
  ),
  chatbot: <Bot className="w-12 h-12" />,
  tree: (
    <svg
      className="w-12 h-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
      />
    </svg>
  ),
  analytics: (
    <svg
      className="w-12 h-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
      />
    </svg>
  ),
  heatmap: (
    <svg
      className="w-12 h-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zM14 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1h-4a1 1 0 01-1-1v-3z"
      />
    </svg>
  ),
  carbon: (
    <svg
      className="w-12 h-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
  download: (
    <svg
      className="w-12 h-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
  ),
};

const LandingPage: React.FC = () => {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>("en");
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0.8]);
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

  const currentContent = content[language];

  const handleEnterMap = () => {
    router.push("/map");
  };

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    console.log("Language changed to:", lang);
  };

  const handleScrollToMap = () => {
    const mapSection = document.getElementById("map-preview");
    if (mapSection) {
      mapSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const getFeatureIcon = (index: number) => {
    // Order should match currentContent.features:
    // 0: Interactive Map, 1: AI Chatbot Assistant, 2: Carbon Stock Data,
    // 3: Tree Recommendations, 4: Statistics data, 5: Export Map Image
    const iconList = [
      icons.map,
      icons.chatbot,
      icons.carbon,
      icons.tree,
      icons.analytics,
      icons.download,
    ];

    // Fallback to map icon if index out of range
    return iconList[index] ?? icons.map;
  };

  // Scroll animation wrapper component
  const ScrollReveal = ({
    children,
    delay = 0,
  }: {
    children: React.ReactNode;
    delay?: number;
  }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 40 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.6, delay, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-50 bg-linear-to-br from-slate-900 via-blue-950 to-emerald-950 overflow-auto custom-scrollbar"
    >
      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"
          animate={{
            x: [-50, 0, -50],
            y: [-50, 0, -50],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ top: "-12rem", left: "-12rem", opacity }}
        />
        <motion.div
          className="absolute w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl"
          animate={{
            x: [0, 30, 0],
            y: [0, -30, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ top: "33%", right: "-12rem", opacity }}
        />
        <motion.div
          className="absolute w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"
          animate={{
            x: [0, -20, 0],
            y: [0, 20, 0],
            scale: [1, 1.12, 1],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ top: "66%", left: "25%", opacity }}
        />
        <motion.div
          className="absolute w-96 h-96 bg-teal-500/10 rounded-full blur-3xl"
          animate={{
            x: [0, 25, 0],
            y: [0, -25, 0],
            scale: [1, 1.08, 1],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ bottom: "-12rem", right: "25%", opacity }}
        />
      </div>

      {/* Language Selector */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="absolute top-6 right-6 z-50"
      >
        <div className="flex items-center gap-3 bg-white/5 backdrop-blur-xl rounded-full px-4 py-2 border border-white/10 shadow-lg">
          <span className="text-white/70 text-sm font-medium">
            {currentContent.languageLabel}:
          </span>
          <button
            onClick={() => handleLanguageChange("en")}
            className={`px-3 py-1 rounded-full text-sm font-semibold transition-all duration-300 cursor-pointer ${
              language === "en"
                ? "bg-linear-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/50"
                : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            EN
          </button>
          <button
            onClick={() => handleLanguageChange("id")}
            className={`px-3 py-1 rounded-full text-sm font-semibold transition-all duration-300 cursor-pointer ${
              language === "id"
                ? "bg-linear-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/50"
                : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            ID
          </button>
        </div>
      </motion.div>

      {/* Main Content Container */}
      <div className="relative z-10 px-6 py-12">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
            style={{ opacity, scale }}
            className="text-center mb-12"
          >
            {/* Logo/Icon */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                delay: 0.3,
                duration: 0.6,
                ease: "easeOut",
              }}
              className="mb-8 flex justify-center"
            >
              <div className="relative">
                <motion.div
                  className="absolute inset-0 bg-cyan-400/20 blur-2xl rounded-full"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
                <div className="relative bg-linear-to-br from-blue-500/20 to-emerald-500/20 backdrop-blur-xl p-6 rounded-3xl border-2 border-white/20 shadow-2xl">
                  <svg
                    className="w-20 h-20 text-cyan-300"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
            </motion.div>

            <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-linear-to-r from-blue-400 via-cyan-300 to-emerald-400 mb-4 tracking-tight">
              {currentContent.title}
            </h1>
            <p className="text-xl md:text-2xl text-blue-200 font-light mb-6">
              {currentContent.subtitle}
            </p>
            <p className="text-base md:text-lg text-white/80 max-w-3xl mx-auto leading-relaxed mb-8">
              {currentContent.description}
            </p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <motion.button
                whileHover={{ scale: 1.08, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleEnterMap}
                className="group relative inline-flex items-center gap-3 bg-linear-to-r from-blue-500 via-blue-500 to-cyan-500 text-white px-12 py-5 rounded-full text-lg font-bold shadow-2xl shadow-blue-500/50 hover:shadow-cyan-400/70 transition-all duration-300 overflow-hidden border-2 border-transparent hover:border-cyan-300/50 cursor-pointer"
              >
                <span className="absolute inset-0 bg-linear-to-r from-cyan-400 via-cyan-400 to-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                <span className="relative z-10 group-hover:scale-105 transition-transform duration-300">
                  {currentContent.cta}
                </span>
                <svg
                  className="relative z-10 w-6 h-6 group-hover:translate-x-2 group-hover:scale-110 transition-all duration-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
                {/* Shine effect on hover */}
                <span className="absolute inset-0 bg-linear-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleScrollToMap}
                className="group inline-flex items-center gap-2 bg-white/10 backdrop-blur-lg text-white px-8 py-5 rounded-full text-lg font-semibold border-2 border-white/20 hover:border-cyan-300/50 hover:bg-white/20 transition-all duration-300 cursor-pointer"
              >
                <span className="group-hover:scale-105 transition-transform duration-300">
                  {currentContent.ctaSecondary}
                </span>
                <svg
                  className="w-5 h-5 group-hover:translate-y-1 transition-transform duration-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 14l-7 7m0 0l-7-7m7 7V3"
                  />
                </svg>
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Stats Section */}
          <ScrollReveal delay={0.1}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-16 max-w-4xl mx-auto">
              {currentContent.stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.5 + index * 0.1,
                    duration: 0.5,
                    ease: "easeOut",
                  }}
                  whileHover={{
                    y: -5,
                    transition: { duration: 0.2 },
                  }}
                  className="relative group"
                >
                  <div className="absolute inset-0 bg-linear-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl blur-lg group-hover:blur-xl transition-all duration-300"></div>
                  <div className="relative bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 text-center hover:border-cyan-400/30 transition-all duration-300">
                    <motion.div
                      className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-linear-to-r from-blue-400 to-cyan-400 mb-2"
                      whileHover={{
                        scale: 1.05,
                        transition: { duration: 0.2 },
                      }}
                    >
                      {stat.value}
                    </motion.div>
                    <div className="text-sm text-blue-200">{stat.label}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </ScrollReveal>

          {/* Map Preview Section */}
          <ScrollReveal delay={0.2}>
            <div id="map-preview" className="mb-16">
              <div className="text-center mb-8">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
                  {currentContent.tryMap}
                </h2>
                <p className="text-white/70 text-base md:text-lg">
                  {currentContent.tryMapDesc}
                </p>
              </div>
              <div
                className="relative rounded-2xl border-4 border-white/30 shadow-2xl overflow-hidden bg-slate-900/50 backdrop-blur-sm flex items-center justify-center"
                style={{ height: "700px" }}
              >
                <div className="w-full h-full rounded-xl overflow-hidden flex items-center justify-center">
                  <div className="scale-[0.82]">
                    <MapComponent />
                  </div>
                </div>
                {/* Fullscreen Button */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleEnterMap}
                  className="absolute bottom-4 right-4 z-1000 bg-white/90 hover:bg-white text-slate-900 p-3 rounded-lg shadow-lg backdrop-blur-sm border border-white/20 transition-all duration-300 group"
                  title={
                    language === "en" ? "Open Full Map" : "Buka Peta Penuh"
                  }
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
                      d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                    />
                  </svg>
                </motion.button>
              </div>
            </div>
          </ScrollReveal>

          {/* Mission Section */}
          <ScrollReveal delay={0.1}>
            <div className="bg-linear-to-br from-blue-500/10 to-emerald-500/10 backdrop-blur-xl rounded-3xl p-8 md:p-12 border border-white/10 mb-16">
              <p className="text-cyan-300 text-sm font-semibold mb-2 text-center uppercase tracking-wide">
                {currentContent.tagline}
              </p>
              <h2 className="text-3xl font-bold text-white mb-4 text-center">
                {currentContent.mission.title}
              </h2>
              <p className="text-white/80 text-center leading-relaxed text-base md:text-lg max-w-4xl mx-auto">
                {currentContent.mission.text}
              </p>
            </div>
          </ScrollReveal>

          {/* Features Grid */}
          <ScrollReveal delay={0.2}>
            <div className="mb-16">
              <div className="text-center mb-8">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {currentContent.featuresTitle}
                </h2>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentContent.features.map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{
                      delay: index * 0.1,
                      duration: 0.5,
                      ease: "easeOut",
                    }}
                    whileHover={{
                      y: -8,
                      transition: { duration: 0.2 },
                    }}
                    className="relative group h-full"
                  >
                    <div className="absolute inset-0 bg-linear-to-br from-blue-500/20 to-emerald-500/20 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                    <div className="relative bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 hover:border-cyan-400/30 transition-all duration-300 h-full flex flex-col min-h-[200px]">
                      <motion.div
                        className="text-cyan-300 mb-4"
                        whileHover={{
                          scale: 1.1,
                          y: -2,
                          transition: { duration: 0.2 },
                        }}
                      >
                        {getFeatureIcon(index)}
                      </motion.div>
                      <h3 className="text-lg font-bold text-white mb-3">
                        {feature.title}
                      </h3>
                      <p className="text-white/70 text-sm leading-relaxed grow">
                        {feature.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* About Section */}
          <ScrollReveal delay={0.1}>
            <div className="bg-linear-to-br from-emerald-500/10 to-blue-500/10 backdrop-blur-xl rounded-3xl p-8 md:p-12 border border-white/10 mb-16">
              <h2 className="text-3xl font-bold text-white mb-6 text-center">
                {currentContent.about.title}
              </h2>
              <div className="space-y-4 max-w-4xl mx-auto">
                {currentContent.about.paragraphs.map((paragraph, index) => (
                  <p
                    key={index}
                    className="text-white/80 leading-relaxed text-sm md:text-base"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Comprehensive Footer */}
          <ScrollReveal delay={0.1}>
            <footer className="border-t border-white/10 pt-12 pb-8">
              <div className="grid md:grid-cols-4 gap-8 mb-8">
                {/* About Column */}
                <div>
                  <h3 className="text-white font-bold text-lg mb-3">
                    {currentContent.footer.about.title}
                  </h3>
                  <p className="text-white/70 text-sm leading-relaxed">
                    {currentContent.footer.about.text}
                  </p>
                </div>

                {/* Quick Links Column */}
                <div>
                  <h3 className="text-white font-bold text-lg mb-3">
                    {currentContent.footer.quickLinks.title}
                  </h3>
                  <ul className="space-y-2">
                    {currentContent.footer.quickLinks.links.map(
                      (link, index) => (
                        <li key={index}>
                          <a
                            href={link.href}
                            className="text-white/70 text-sm hover:text-cyan-300 transition-colors"
                          >
                            {link.text}
                          </a>
                        </li>
                      )
                    )}
                  </ul>
                </div>

                {/* Data Sources Column */}
                <div>
                  <h3 className="text-white font-bold text-lg mb-3">
                    {currentContent.footer.dataSources.title}
                  </h3>
                  <ul className="space-y-2">
                    {currentContent.footer.dataSources.sources.map(
                      (source, index) => (
                        <li key={index} className="text-white/70 text-sm">
                          {source}
                        </li>
                      )
                    )}
                  </ul>
                </div>

                {/* Contact Column */}
                <div>
                  <h3 className="text-white font-bold text-lg mb-3">
                    {currentContent.footer.contact.title}
                  </h3>
                  <div className="space-y-2">
                    <p className="text-white/70 text-sm">
                      {currentContent.footer.contact.email}
                    </p>
                    <p className="text-white/70 text-sm">
                      {currentContent.footer.contact.location}
                    </p>
                  </div>
                </div>
              </div>

              {/* Disclaimer */}
              <div className="bg-white/5 rounded-xl p-4 mb-6">
                <p className="text-white/60 text-xs leading-relaxed text-center">
                  {currentContent.footer.disclaimer}
                </p>
              </div>

              {/* Copyright */}
              <div className="text-center">
                <p className="text-white/50 text-sm">
                  {currentContent.footer.copyright}
                </p>
              </div>
            </footer>
          </ScrollReveal>
        </div>
      </div>

      {/* Custom Scrollbar Styles */}
      <style jsx global>{`
        /* Custom Scrollbar for Landing Page */
        .custom-scrollbar::-webkit-scrollbar {
          width: 12px;
        }

        .custom-scrollbar::-webkit-scrollbar-track {
          background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
          border-radius: 10px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #3b82f6 0%, #06b6d4 100%);
          border-radius: 10px;
          border: 2px solid #1e293b;
          transition: all 0.3s ease;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #2563eb 0%, #0891b2 100%);
          border: 1px solid #1e293b;
          box-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:active {
          background: linear-gradient(180deg, #1d4ed8 0%, #0e7490 100%);
          box-shadow: 0 0 15px rgba(6, 182, 212, 0.7);
        }

        /* Firefox scrollbar */
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #3b82f6 #1e293b;
        }
      `}</style>
    </motion.div>
  );
};

export default LandingPage;
