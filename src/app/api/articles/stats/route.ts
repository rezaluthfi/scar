import { NextResponse } from "next/server";
import { supabase } from "@/utils/supabase";

export async function GET() {
  try {
    // Get total articles count
    const { count: totalArticles, error: countError } = await supabase
      .from("articles")
      .select("*", { count: "exact", head: true });

    if (countError) throw countError;

    // Get articles by category
    const { data: articles, error: articlesError } = await supabase
      .from("articles")
      .select("category, created_at, author");

    if (articlesError) throw articlesError;

    // Count by category
    const categoryCount: Record<string, number> = {};
    articles?.forEach((article) => {
      const category = article.category || "Uncategorized";
      categoryCount[category] = (categoryCount[category] || 0) + 1;
    });

    // Count by author
    const authorCount: Record<string, number> = {};
    articles?.forEach((article) => {
      const author = article.author || "Unknown";
      authorCount[author] = (authorCount[author] || 0) + 1;
    });

    // Get recent articles count (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentArticles =
      articles?.filter(
        (article) => new Date(article.created_at) >= sevenDaysAgo
      ).length || 0;

    return NextResponse.json({
      totalArticles: totalArticles || 0,
      recentArticles,
      categoryCount,
      authorCount,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch statistics" },
      { status: 500 }
    );
  }
}
