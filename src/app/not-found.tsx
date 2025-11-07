"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Home, Search, ArrowLeft } from "lucide-react";

type Language = "en" | "id";

const content = {
  en: {
    title: "404 - Page Not Found",
    subtitle: "Oops! The page you're looking for doesn't exist.",
    description:
      "It seems like you've ventured into uncharted territory. The page you were looking for might have been moved, deleted, or you might have mistyped the URL.",
    backToHome: "Back to Home",
    exploreMap: "Explore the Map",
    searchArticles: "Browse Articles",
  },
  id: {
    title: "404 - Halaman Tidak Ditemukan",
    subtitle: "Ups! Halaman yang Anda cari tidak ada.",
    description:
      "Sepertinya Anda telah memasuki wilayah yang belum dipetakan. Halaman yang Anda cari mungkin telah dipindahkan, dihapus, atau Anda mungkin salah mengetik URL.",
    backToHome: "Kembali ke Beranda",
    exploreMap: "Jelajahi Peta",
    searchArticles: "Jelajahi Artikel",
  },
};

export default function NotFound() {
  const router = useRouter();
  const [particles, setParticles] = useState<
    Array<{ id: number; x: number; y: number; duration: number }>
  >([]);

  // Simple language detection based on pathname or default to English
  const language: Language =
    typeof window !== "undefined" && window.location.pathname.startsWith("/id")
      ? "id"
      : "en";

  // Generate particles on client side only to avoid hydration mismatch
  useEffect(() => {
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: Math.random() * 3 + 2,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        {/* Floating particles effect */}
        <div className="absolute inset-0">
          {particles.map((particle) => (
            <motion.div
              key={particle.id}
              className="absolute w-2 h-2 bg-emerald-400/20 rounded-full"
              animate={{
                x: [0, Math.random() * 100 - 50],
                y: [0, Math.random() * 100 - 50],
                opacity: [0.2, 0.8, 0.2],
              }}
              transition={{
                duration: particle.duration,
                repeat: Infinity,
                repeatType: "reverse",
              }}
              style={{
                left: `${particle.x}%`,
                top: `${particle.y}%`,
              }}
            />
          ))}
        </div>

        {/* Gradient overlays */}
        <div className="absolute top-0 left-0 w-full h-full bg-linear-to-br from-emerald-900/20 via-transparent to-slate-900/40"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl"></div>
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-emerald-400/5 rounded-full blur-2xl"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-6 py-12">
        <div className="max-w-4xl mx-auto text-center">
          {/* 404 Number */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mb-8"
          >
            <div className="text-8xl md:text-9xl font-bold text-transparent bg-clip-text bg-linear-to-r from-emerald-400 to-emerald-600 mb-4">
              404
            </div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              <Search className="w-16 h-16 md:w-20 md:h-20 text-emerald-400/60 mx-auto mb-6" />
            </motion.div>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="space-y-6"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-white">
              {content[language].title}
            </h1>

            <h2 className="text-xl md:text-2xl text-emerald-400 font-semibold">
              {content[language].subtitle}
            </h2>

            <p className="text-white/70 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
              {content[language].description}
            </p>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            className="mt-12 space-y-4 md:space-y-0 md:space-x-4 md:flex md:justify-center"
          >
            <button
              onClick={() => router.push("/")}
              className="group w-full md:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold cursor-pointer"
            >
              <Home className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
              {content[language].backToHome}
            </button>

            <button
              onClick={() => router.push("/map")}
              className="group w-full md:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 backdrop-blur-sm border border-white/20 font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform rotate-180" />
              {content[language].exploreMap}
            </button>
          </motion.div>
        </div>
      </div>

      {/* Bottom decoration */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-linear-to-t from-slate-900 to-transparent"></div>
    </div>
  );
}
