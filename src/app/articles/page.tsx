"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  Tag,
  ArrowRight,
  User,
  Home,
  FileText,
} from "lucide-react";
import Link from "next/link";
import LoadingSpinner from "@/components/LoadingSpinner";

type Language = "en" | "id";

const translations = {
  en: {
    title: "Articles & News",
    subtitle:
      "Stay updated with the latest insights, research, and developments in carbon assessment and environmental restoration",
    backToHome: "Back to Home",
    allCategories: "All",
    loading: "Loading articles...",
    noArticles: "No articles found",
    noArticlesDesc: "No articles have been published yet",
    noArticlesCategory: "No articles in this category",
    readMore: "Read More",
    minRead: "min read",
    by: "By",
  },
  id: {
    title: "Artikel & Berita",
    subtitle:
      "Dapatkan wawasan terbaru, penelitian, dan perkembangan dalam penilaian karbon dan restorasi lingkungan",
    backToHome: "Kembali ke Beranda",
    allCategories: "Semua",
    loading: "Memuat artikel...",
    noArticles: "Artikel tidak ditemukan",
    noArticlesDesc: "Belum ada artikel yang dipublikasikan",
    noArticlesCategory: "Tidak ada artikel dalam kategori ini",
    readMore: "Baca Selengkapnya",
    minRead: "menit baca",
    by: "Oleh",
  },
};

interface Article {
  id: string;
  slug: string;
  title: string;
  content: string;
  author: string;
  featured_image?: string;
  category?: string;
  published_date?: string;
  read_time?: number;
  created_at: string;
}

export default function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<Language>("en");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  useEffect(() => {
    // Get language from localStorage
    const getLanguage = (): Language => {
      try {
        const saved = localStorage.getItem("language") as Language | null;
        if (saved === "en" || saved === "id") return saved;
      } catch (e) {
        /* ignore */
      }
      return "en";
    };

    const currentLang = getLanguage();
    setLanguage(currentLang);

    // Set selectedCategory to match current language
    setSelectedCategory(translations[currentLang].allCategories);

    fetchArticles();

    // Listen for language changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "language") {
        const newLang = e.newValue as Language;
        if (newLang === "en" || newLang === "id") {
          setLanguage(newLang);
          setSelectedCategory(translations[newLang].allCategories);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const fetchArticles = async () => {
    try {
      const response = await fetch("/api/articles");
      if (response.ok) {
        const data = await response.json();
        setArticles(data);
      }
    } catch (error) {
      console.error("Error fetching articles:", error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    translations[language].allCategories,
    ...Array.from(
      new Set(
        articles.map((a) => a.category).filter((c): c is string => Boolean(c))
      )
    ),
  ];

  const filteredArticles =
    selectedCategory === translations[language].allCategories
      ? articles
      : articles.filter((a) => a.category === selectedCategory);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const t = translations[language];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-50 bg-linear-to-br from-slate-900 via-blue-950 to-emerald-950 overflow-auto custom-scrollbar"
      suppressHydrationWarning
    >
      {/* Animated Background Particles */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        suppressHydrationWarning
      >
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
          style={{ top: "-12rem", left: "-12rem" }}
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
          style={{ top: "33%", right: "-12rem" }}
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
          style={{ bottom: "-12rem", left: "25%" }}
        />
      </div>

      <div className="relative z-10 min-h-screen">
        <div className="h-screen overflow-y-auto">
          {/* Hero Section */}
          <div className="bg-linear-to-b from-slate-900/80 to-slate-900/60 backdrop-blur-sm border-b border-slate-800/50 shadow-2xl">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
              >
                <h1 className="text-5xl font-bold bg-linear-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent mb-4">
                  {t.title}
                </h1>
                <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                  {t.subtitle}
                </p>

                {/* Back to Home Button */}
                <div className="mt-8">
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gray-800/50 backdrop-blur-xl border border-gray-700 text-gray-300 rounded-xl hover:bg-gray-700 hover:text-white transition-all group"
                  >
                    <Home className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    {t.backToHome}
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* Category Filter */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-8"
            >
              <div className="flex flex-wrap gap-3">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-6 py-2 rounded-full font-medium transition-all ${
                      selectedCategory === category
                        ? "bg-linear-to-r from-emerald-600 to-teal-600 text-white shadow-lg"
                        : "bg-gray-800/50 text-gray-300 hover:bg-gray-700 border border-gray-700"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Loading State */}
            {loading && <LoadingSpinner text={t.loading} />}

            {/* Articles Grid */}
            {!loading && filteredArticles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredArticles.map((article, index) => (
                  <Link
                    href={`/articles/${article.slug || article.id}`}
                    key={article.id}
                  >
                    <motion.article
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ y: -8, scale: 1.02 }}
                      className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden group hover:border-emerald-400/30 transition-all duration-300 cursor-pointer h-full"
                    >
                      {/* Article Image */}
                      <div className="relative h-48 overflow-hidden">
                        {article.featured_image ? (
                          <img
                            src={article.featured_image}
                            alt={article.title}
                            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-linear-to-br from-emerald-400/20 to-emerald-500/20 flex items-center justify-center">
                            <FileText className="w-16 h-16 text-emerald-400/60" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-linear-to-t from-slate-900 via-slate-900/50 to-transparent"></div>

                        {/* Category Badge */}
                        {article.category && (
                          <div className="absolute top-4 right-4">
                            <span className="px-3 py-1 bg-emerald-500/90 text-white text-xs font-semibold rounded-full">
                              {article.category}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Article Content */}
                      <div className="p-6">
                        <div className="flex items-center gap-2 text-white/50 text-xs mb-3">
                          {article.published_date && (
                            <>
                              <Calendar className="w-3 h-3" />
                              <span>{formatDate(article.published_date)}</span>
                            </>
                          )}
                          {article.published_date && article.read_time && (
                            <span>•</span>
                          )}
                          {article.read_time && (
                            <>
                              <Clock className="w-3 h-3" />
                              <span>
                                {article.read_time} {t.minRead}
                              </span>
                            </>
                          )}
                        </div>

                        <h2 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-300 transition-colors line-clamp-2">
                          {article.title}
                        </h2>

                        <p className="text-white/70 text-sm leading-relaxed mb-4 line-clamp-3">
                          {article.content}
                        </p>

                        <div className="flex items-center justify-between">
                          <span className="text-white/50 text-xs flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {article.author}
                          </span>
                          <span className="inline-flex items-center gap-2 text-emerald-400 font-semibold text-sm group-hover:gap-3 transition-all">
                            {t.readMore}
                            <ArrowRight className="w-4 h-4" />
                          </span>
                        </div>
                      </div>
                    </motion.article>
                  </Link>
                ))}
              </div>
            )}

            {/* Empty State */}
            {!loading && filteredArticles.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <FileText className="w-24 h-24 text-gray-700 mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-gray-100 mb-2">
                  {t.noArticles}
                </h3>
                <p className="text-gray-400">
                  {selectedCategory === t.allCategories
                    ? t.noArticlesDesc
                    : `${t.noArticlesCategory} ${selectedCategory}`}
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
