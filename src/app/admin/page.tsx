"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import LoadingSpinner from "@/components/LoadingSpinner";
import { supabase } from "@/utils/supabase";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import {
  FileText,
  PlusCircle,
  Edit,
  Trash2,
  LayoutDashboard,
  Calendar,
  Tag,
  X,
  Clock,
  ArrowLeft,
  Menu,
  ChevronLeft,
  LogOut,
  User,
} from "lucide-react";

interface Article {
  id: string;
  title: string;
  content: string;
  author: string;
  featured_image?: string;
  category?: string;
  published_date?: string;
  read_time?: number;
  created_at: string;
  updated_at: string;
}

interface Stats {
  totalArticles: number;
  recentArticles: number;
  categoryCount: Record<string, number>;
  authorCount: Record<string, number>;
}

export default function AdminDashboard() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [author, setAuthor] = useState("Admin");
  const [featuredImage, setFeaturedImage] = useState("");
  const [category, setCategory] = useState("");
  const [isNewCategory, setIsNewCategory] = useState(false);
  const [publishedDate, setPublishedDate] = useState("");
  const [readTime, setReadTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [articles, setArticles] = useState<Article[]>([]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [stats, setStats] = useState<Stats>({
    totalArticles: 0,
    recentArticles: 0,
    categoryCount: {},
    authorCount: {},
  });
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [activeView, setActiveView] = useState<"dashboard" | "create" | "list">(
    "dashboard"
  );
  const [user, setUser] = useState<any>(null);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    articleId: string | null;
    articleTitle: string;
  }>({ isOpen: false, articleId: null, articleTitle: "" });
  const [logoutModal, setLogoutModal] = useState<{
    isOpen: boolean;
  }>({ isOpen: false });
  const [actionLoading, setActionLoading] = useState<{
    delete: boolean;
    logout: boolean;
    create: boolean;
    update: boolean;
  }>({
    delete: false,
    logout: false,
    create: false,
    update: false,
  });
  const [chartData, setChartData] = useState<{
    categoryData: Array<{ name: string; value: number; fill: string }>;
    statusData: Array<{ name: string; published: number; draft: number }>;
    authorData: Array<{ name: string; count: number }>;
    timelineData: Array<{ date: string; articles: number }>;
  }>({
    categoryData: [],
    statusData: [{ name: "Status", published: 0, draft: 0 }],
    authorData: [],
    timelineData: [],
  });
  const router = useRouter();

  useEffect(() => {
    checkAuth();
    fetchArticles();
    fetchStats();
  }, []);

  const checkAuth = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }
    setUser(user);
    setLoading(false);
  };

  const handleLogout = () => {
    setLogoutModal({ isOpen: true });
  };

  const confirmLogout = async () => {
    setActionLoading((prev) => ({ ...prev, logout: true }));
    setLogoutModal({ isOpen: false });
    await supabase.auth.signOut();
    router.push("/login");
  };

  const fetchArticles = async () => {
    try {
      const response = await fetch("/api/articles");
      if (response.ok) {
        const data = await response.json();
        setArticles(data);
        processChartData(data);
      }
    } catch (error) {
      console.error("Error fetching articles:", error);
    }
  };

  const processChartData = (articlesData: Article[]) => {
    // Category pie chart data
    const categoryColors = [
      "#10b981", // emerald
      "#3b82f6", // blue
      "#f59e0b", // amber
      "#ef4444", // red
      "#8b5cf6", // violet
      "#06b6d4", // cyan
    ];

    const categoryData = Object.entries(
      articlesData.reduce((acc, article) => {
        const category = article.category || "Uncategorized";
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    ).map(([name, value], index) => ({
      name,
      value,
      fill: categoryColors[index % categoryColors.length],
    }));

    // Status bar chart data
    const published = articlesData.filter(
      (article) => article.published_date
    ).length;
    const draft = articlesData.filter(
      (article) => !article.published_date
    ).length;

    const statusData = [
      {
        name: "Articles",
        published,
        draft,
      },
    ];

    // Author bar chart data
    const authorData = Object.entries(
      articlesData.reduce((acc, article) => {
        const author = (article.author && article.author.trim()) || "Unknown";
        acc[author] = (acc[author] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    )
      .map(([name, count]) => ({
        name: name.trim(),
        count,
      }))
      .filter((item) => item.count > 0 && item.name !== "")
      .sort((a, b) => b.count - a.count); // Sort by count descending

    // Timeline line chart data (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const timelineData = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];

      const count = articlesData.filter((article) => {
        const articleDate = new Date(article.created_at)
          .toISOString()
          .split("T")[0];
        return articleDate === dateStr;
      }).length;

      timelineData.push({
        date: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        articles: count,
      });
    }

    setChartData({
      categoryData,
      statusData,
      authorData,
      timelineData,
    });
  };

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/articles/stats");
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const resetForm = () => {
    setTitle("");
    setContent("");
    setAuthor("Admin");
    setFeaturedImage("");
    setCategory("");
    setIsNewCategory(false);
    setPublishedDate("");
    setReadTime("");
    setEditingArticle(null);
  };

  // Get existing categories from articles
  const existingCategories = Array.from(
    new Set(
      articles.map((a) => a.category).filter((c): c is string => Boolean(c))
    )
  );

  const handleEdit = (article: Article) => {
    setEditingArticle(article);
    setTitle(article.title);
    setContent(article.content);
    setAuthor(article.author);
    setFeaturedImage(article.featured_image || "");
    setCategory(article.category || "");
    setIsNewCategory(false);
    setPublishedDate(article.published_date || "");
    setReadTime(article.read_time?.toString() || "");
    setActiveView("create");
  };

  const handleDelete = async (id: string) => {
    setActionLoading((prev) => ({ ...prev, delete: true }));
    try {
      const response = await fetch(`/api/articles/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setMessage("Article deleted successfully!");
        fetchArticles();
        fetchStats();
        setTimeout(() => setMessage(""), 3000);
      } else {
        setMessage("Error deleting article");
      }
    } catch (error) {
      setMessage("Error deleting article");
    }
    setActionLoading((prev) => ({ ...prev, delete: false }));
    setDeleteModal({ isOpen: false, articleId: null, articleTitle: "" });
  };

  const confirmDelete = (article: Article) => {
    setDeleteModal({
      isOpen: true,
      articleId: article.id,
      articleTitle: article.title,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isUpdate = !!editingArticle;
    setActionLoading((prev) => ({
      ...prev,
      [isUpdate ? "update" : "create"]: true,
    }));
    setMessage("");

    const articleData = {
      title,
      content,
      author,
      featured_image: featuredImage,
      category,
      published_date: publishedDate,
      read_time: readTime ? parseInt(readTime) : null,
    };

    try {
      const url = editingArticle
        ? `/api/articles/${editingArticle.id}`
        : "/api/articles";
      const method = editingArticle ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(articleData),
      });

      if (response.ok) {
        setMessage(
          editingArticle
            ? "Article updated successfully!"
            : "Article created successfully!"
        );
        resetForm();
        fetchArticles();
        fetchStats();
        setTimeout(() => {
          setMessage("");
          setActiveView("list");
        }, 2000);
      } else {
        const error = await response.json();
        setMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      setMessage("Error saving article");
    } finally {
      setActionLoading((prev) => ({
        ...prev,
        [isUpdate ? "update" : "create"]: false,
      }));
    }
  };

  if (loading) {
    return (
      <div className="h-screen bg-[#0a0a0a]">
        <LoadingSpinner text="Loading..." />
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#0a0a0a] flex overflow-hidden">
      {/* Dark Sidebar */}
      <aside
        className={`${
          isSidebarCollapsed ? "w-20" : "w-64"
        } bg-linear-to-b from-gray-900 via-gray-800 to-gray-900 border-r border-gray-700 flex flex-col shrink-0 transition-all duration-300 ease-in-out overflow-x-hidden`}
      >
        <div className="p-6 border-b border-gray-700 flex items-center justify-between min-h-[88px]">
          <div
            className={`${
              isSidebarCollapsed
                ? "opacity-0 invisible w-0"
                : "opacity-100 visible w-auto"
            } transition-all duration-200 overflow-hidden`}
          >
            <h1 className="text-2xl font-bold bg-linear-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent whitespace-nowrap">
              SCAR Admin
            </h1>
            <p className="text-gray-400 text-sm mt-1 whitespace-nowrap">
              Dashboard
            </p>
          </div>
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-all duration-200 text-gray-400 hover:text-white border border-gray-600 hover:border-gray-500 shadow-sm hover:shadow-md transform hover:scale-105 shrink-0"
            title={
              isSidebarCollapsed
                ? "Klik untuk memperluas sidebar"
                : "Klik untuk mengecilkan sidebar"
            }
          >
            {isSidebarCollapsed ? (
              <Menu className="w-5 h-5 transition-transform duration-200" />
            ) : (
              <ChevronLeft className="w-5 h-5 transition-transform duration-200 hover:-translate-x-0.5" />
            )}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <button
            onClick={() => setActiveView("dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
              activeView === "dashboard"
                ? "bg-linear-to-r from-emerald-600 to-teal-600 text-white shadow-lg"
                : "text-gray-300 hover:bg-gray-800 hover:text-white"
            }`}
            title="Dashboard"
          >
            <LayoutDashboard className="w-5 h-5 shrink-0" />
            <span
              className={`${
                isSidebarCollapsed
                  ? "opacity-0 invisible w-0"
                  : "opacity-100 visible w-auto"
              } transition-all duration-200 whitespace-nowrap overflow-hidden`}
            >
              Dashboard
            </span>
          </button>
          <button
            onClick={() => {
              setActiveView("create");
              resetForm();
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
              activeView === "create"
                ? "bg-linear-to-r from-emerald-600 to-teal-600 text-white shadow-lg"
                : "text-gray-300 hover:bg-gray-800 hover:text-white"
            }`}
            title="Create Article"
          >
            <PlusCircle className="w-5 h-5 shrink-0" />
            <span
              className={`${
                isSidebarCollapsed
                  ? "opacity-0 invisible w-0"
                  : "opacity-100 visible w-auto"
              } transition-all duration-200 whitespace-nowrap overflow-hidden`}
            >
              Create Article
            </span>
          </button>
          <button
            onClick={() => setActiveView("list")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
              activeView === "list"
                ? "bg-linear-to-r from-emerald-600 to-teal-600 text-white shadow-lg"
                : "text-gray-300 hover:bg-gray-800 hover:text-white"
            }`}
            title="All Articles"
          >
            <FileText className="w-5 h-5 shrink-0" />
            <span
              className={`${
                isSidebarCollapsed
                  ? "opacity-0 invisible w-0"
                  : "opacity-100 visible w-auto"
              } transition-all duration-200 whitespace-nowrap overflow-hidden`}
            >
              All Articles
            </span>
          </button>
        </nav>

        <div className="p-4 border-t border-gray-700">
          <a
            href="/"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-gray-300 hover:bg-gray-800 hover:text-white transition-all"
            title="Back to Home"
          >
            <ArrowLeft className="w-5 h-5 shrink-0" />
            <span
              className={`${
                isSidebarCollapsed
                  ? "opacity-0 invisible w-0"
                  : "opacity-100 visible w-auto"
              } transition-all duration-200 whitespace-nowrap overflow-hidden`}
            >
              Back to Home
            </span>
          </a>
        </div>

        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-gray-700 p-2 rounded-full">
              <User className="w-4 h-4 text-gray-300" />
            </div>
            <div
              className={`${
                isSidebarCollapsed
                  ? "opacity-0 invisible w-0"
                  : "opacity-100 visible w-auto"
              } min-w-0 flex-1 transition-all duration-200 overflow-hidden`}
            >
              <p
                className="text-sm font-medium text-white truncate"
                title={user?.email}
              >
                {user?.email}
              </p>
              <p className="text-xs text-gray-400 whitespace-nowrap">Admin</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-lg font-medium text-gray-300 hover:bg-red-600 hover:text-white transition-all"
            title="Logout"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span
              className={`${
                isSidebarCollapsed
                  ? "opacity-0 invisible w-0"
                  : "opacity-100 visible w-auto"
              } transition-all duration-200 whitespace-nowrap overflow-hidden`}
            >
              Logout
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Message Banner */}
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mb-6 p-4 rounded-xl shadow-lg ${
                message.includes("Error")
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : "bg-green-50 text-green-700 border border-green-200"
              }`}
            >
              {message}
            </motion.div>
          )}

          {/* Dashboard View */}
          {activeView === "dashboard" && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-gray-800/50 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-700 hover:shadow-xl transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-400">
                        Total Articles
                      </p>
                      <p className="text-3xl font-bold text-emerald-400 mt-2">
                        {stats.totalArticles}
                      </p>
                    </div>
                    <div className="bg-emerald-500/20 p-3 rounded-full">
                      <FileText className="w-6 h-6 text-emerald-400" />
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-gray-800/50 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-700 hover:shadow-xl transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-400">
                        Recent (7 days)
                      </p>
                      <p className="text-3xl font-bold text-teal-400 mt-2">
                        {stats.recentArticles}
                      </p>
                    </div>
                    <div className="bg-teal-500/20 p-3 rounded-full">
                      <Clock className="w-6 h-6 text-teal-400" />
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-gray-800/50 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-700 hover:shadow-xl transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-400">
                        Categories
                      </p>
                      <p className="text-3xl font-bold text-cyan-400 mt-2">
                        {Object.keys(stats.categoryCount).length}
                      </p>
                    </div>
                    <div className="bg-cyan-500/20 p-3 rounded-full">
                      <Tag className="w-6 h-6 text-cyan-400" />
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Category Distribution Pie Chart */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-gray-800/50 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-700"
                >
                  <h3 className="text-xl font-bold text-gray-100 mb-4">
                    Articles by Category
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData.categoryData}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {chartData.categoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#1f2937",
                            border: "1px solid #374151",
                            borderRadius: "8px",
                            color: "#f9fafb",
                          }}
                          labelStyle={{ color: "#f9fafb" }}
                          itemStyle={{ color: "#f9fafb" }}
                          formatter={(value) => [
                            Math.round(value as number),
                            "Articles",
                          ]}
                        />
                        <Legend wrapperStyle={{ color: "#d1d5db" }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>

                {/* Author Distribution Bar Chart */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="bg-gray-800/50 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-700"
                >
                  <h3 className="text-xl font-bold text-gray-100 mb-4">
                    Articles by Author
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData.authorData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="name" stroke="#d1d5db" />
                        <YAxis
                          stroke="#d1d5db"
                          tickFormatter={(value) =>
                            Math.round(value).toString()
                          }
                          domain={[
                            0,
                            (dataMax: number) => Math.max(dataMax, 1),
                          ]}
                          allowDecimals={false}
                          type="number"
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#1f2937",
                            border: "1px solid #374151",
                            borderRadius: "8px",
                            color: "#f9fafb",
                          }}
                          labelStyle={{ color: "#f9fafb" }}
                          formatter={(value) => [
                            Math.round(value as number),
                            "Articles",
                          ]}
                        />
                        <Legend wrapperStyle={{ color: "#d1d5db" }} />
                        <Bar dataKey="count" fill="#8b5cf6" name="Articles" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>
              </div>

              {/* Articles Timeline */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-gray-800/50 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-700 mb-6"
              >
                <h3 className="text-xl font-bold text-gray-100 mb-4">
                  Articles Created (Last 30 Days)
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData.timelineData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#d1d5db" />
                      <YAxis
                        stroke="#d1d5db"
                        tickFormatter={(value) => Math.round(value).toString()}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1f2937",
                          border: "1px solid #374151",
                          borderRadius: "8px",
                          color: "#f9fafb",
                        }}
                        labelStyle={{ color: "#f9fafb" }}
                        formatter={(value) => [
                          Math.round(value as number),
                          "Articles",
                        ]}
                      />
                      <Line
                        type="monotone"
                        dataKey="articles"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, stroke: "#3b82f6", strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              {/* Category Breakdown */}
              {Object.keys(stats.categoryCount).length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-gray-800/50 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-700"
                >
                  <h3 className="text-xl font-bold text-gray-100 mb-4">
                    Articles by Category
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.entries(stats.categoryCount).map(
                      ([category, count]) => (
                        <div
                          key={category}
                          className="bg-gray-700/50 p-4 rounded-xl border border-gray-600"
                        >
                          <p className="text-sm text-gray-300 font-medium">
                            {category}
                          </p>
                          <p className="text-2xl font-bold text-emerald-400 mt-1">
                            {count}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          )}

          {/* Create/Edit Article View */}
          {activeView === "create" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-800/50 backdrop-blur-xl rounded-2xl shadow-lg p-8 border border-gray-700"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-100">
                  {editingArticle ? "Edit Article" : "Create New Article"}
                </h2>
                {editingArticle && (
                  <button
                    onClick={resetForm}
                    className="text-gray-500 hover:text-gray-200"
                  >
                    <X className="w-6 h-6" />
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="title"
                      className="block text-sm font-medium text-gray-200 mb-2"
                    >
                      Title *
                    </label>
                    <input
                      type="text"
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter article title"
                      className="w-full px-4 py-3 rounded-lg bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="author"
                      className="block text-sm font-medium text-gray-200 mb-2"
                    >
                      Author
                    </label>
                    <input
                      type="text"
                      id="author"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="featuredImage"
                    className="block text-sm font-medium text-gray-200 mb-2"
                  >
                    Featured Image URL
                  </label>
                  <input
                    type="url"
                    id="featuredImage"
                    value={featuredImage}
                    onChange={(e) => setFeaturedImage(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label
                      htmlFor="category"
                      className="block text-sm font-medium text-gray-200 mb-2"
                    >
                      Category
                    </label>
                    <div className="space-y-2">
                      <select
                        value={isNewCategory ? "new" : category}
                        onChange={(e) => {
                          if (e.target.value === "new") {
                            setIsNewCategory(true);
                            setCategory("");
                          } else {
                            setIsNewCategory(false);
                            setCategory(e.target.value);
                          }
                        }}
                        className="w-full px-4 py-3 rounded-lg bg-gray-700/50 border border-gray-600 text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      >
                        <option value="">Select category...</option>
                        {existingCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                        <option value="new">+ Add new category</option>
                      </select>
                      {isNewCategory && (
                        <input
                          type="text"
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          placeholder="Enter new category name"
                          className="w-full px-4 py-3 rounded-lg bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="publishedDate"
                      className="block text-sm font-medium text-gray-200 mb-2"
                    >
                      Published Date
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        id="publishedDate"
                        value={publishedDate}
                        onChange={(e) => setPublishedDate(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg bg-gray-700/50 border border-gray-600 text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 scheme-dark"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="readTime"
                      className="block text-sm font-medium text-gray-200 mb-2"
                    >
                      Read Time (minutes)
                    </label>
                    <input
                      type="number"
                      id="readTime"
                      value={readTime}
                      onChange={(e) => setReadTime(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      placeholder="5"
                      min="1"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="content"
                    className="block text-sm font-medium text-gray-200 mb-2"
                  >
                    Content *
                  </label>
                  <textarea
                    id="content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={12}
                    className="w-full px-4 py-3 rounded-lg bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    required
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    disabled={actionLoading.create || actionLoading.update}
                    className="flex-1 py-3 px-6 bg-linear-to-r from-emerald-600 to-teal-600 text-white font-medium rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {actionLoading.create || actionLoading.update ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Saving...
                      </>
                    ) : editingArticle ? (
                      "Update Article"
                    ) : (
                      "Create Article"
                    )}
                  </button>
                  {editingArticle && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-6 py-3 bg-gray-600 text-white font-medium rounded-xl hover:bg-gray-500 transition-all"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </motion.div>
          )}

          {/* Article List View */}
          {activeView === "list" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-100">
                  All Articles ({articles.length})
                </h2>
                <button
                  onClick={() => {
                    setActiveView("create");
                    resetForm();
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all"
                >
                  <PlusCircle className="w-5 h-5" />
                  New Article
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {articles.map((article, index) => (
                  <motion.div
                    key={article.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-gray-800/50 backdrop-blur-xl rounded-2xl shadow-lg border border-gray-700 overflow-hidden hover:shadow-xl transition-shadow flex flex-col"
                  >
                    {article.featured_image && (
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={article.featured_image}
                          alt={article.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-100 mb-2 line-clamp-2">
                          {article.title}
                        </h3>
                        <p className="text-gray-300 text-sm mb-3 line-clamp-2">
                          {article.content}
                        </p>
                        <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-4">
                          <span className="flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            {article.author}
                          </span>
                          {article.category && (
                            <span className="flex items-center gap-1">
                              <Tag className="w-3 h-3" />
                              {article.category}
                            </span>
                          )}
                          {article.published_date && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(
                                article.published_date
                              ).toLocaleDateString()}
                            </span>
                          )}
                          {article.read_time && (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {article.read_time} min
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 pt-4 border-t border-gray-700">
                        <button
                          onClick={() => handleEdit(article)}
                          className="flex-1 flex items-center justify-center gap-2 p-2 text-emerald-400 hover:bg-gray-700/50 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                          <span className="text-sm">Edit</span>
                        </button>
                        <button
                          onClick={() => confirmDelete(article)}
                          className="flex-1 flex items-center justify-center gap-2 p-2 text-red-400 hover:bg-gray-700/50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span className="text-sm">Delete</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}

                {articles.length === 0 && (
                  <div className="text-center py-12 bg-gray-800/50 backdrop-blur-xl rounded-2xl shadow-lg">
                    <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-100 mb-2">
                      No articles yet
                    </h3>
                    <p className="text-gray-300 mb-6">
                      Create your first article to get started
                    </p>
                    <button
                      onClick={() => {
                        setActiveView("create");
                        resetForm();
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all"
                    >
                      <PlusCircle className="w-5 h-5" />
                      Create Article
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full border border-gray-700"
          >
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-red-500/20 p-3 rounded-full">
                  <Trash2 className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Confirm Delete</h3>
              </div>
              <p className="text-gray-300 mb-2">
                Are you sure you want to delete this article?
              </p>
              <p className="text-gray-400 text-sm mb-6 italic">
                "{deleteModal.articleTitle}"
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() =>
                    setDeleteModal({
                      isOpen: false,
                      articleId: null,
                      articleTitle: "",
                    })
                  }
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() =>
                    deleteModal.articleId && handleDelete(deleteModal.articleId)
                  }
                  disabled={actionLoading.delete}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-800 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  {actionLoading.delete ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Deleting...
                    </>
                  ) : (
                    "Delete"
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {logoutModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full border border-gray-700"
          >
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-amber-500/20 p-3 rounded-full">
                  <LogOut className="w-6 h-6 text-amber-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Confirm Logout</h3>
              </div>
              <p className="text-gray-300 mb-6">
                Are you sure you want to log out from your account?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setLogoutModal({ isOpen: false })}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmLogout}
                  disabled={actionLoading.logout}
                  className="flex-1 px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:bg-amber-800 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  {actionLoading.logout ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Logging out...
                    </>
                  ) : (
                    "Logout"
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
