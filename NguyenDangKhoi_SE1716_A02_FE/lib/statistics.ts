// Statistics calculation utilities
import { getNewsArticles, getAccounts, getCategories } from "./api";
import type { Article, Account, Category } from "./types";

export interface StatisticsData {
  totalArticles: number;
  totalAccounts: number;
  totalCategories: number;
  staffMembers: number;
  adminMembers: number;
  lecturerMembers: number;
  activeArticles: number;
  inactiveArticles: number;
  articlesInDateRange: number;
  articlesByCategory: Array<{
    categoryName: string;
    count: number;
  }>;
  articlesByAuthor: Array<{
    authorName: string;
    count: number;
  }>;
  dailyArticleStats: Array<{
    date: string;
    count: number;
  }>;
}

// Helper function to check if date is in range
function isDateInRange(
  dateStr: string,
  startDate: string,
  endDate: string
): boolean {
  if (!dateStr || !startDate || !endDate) return false;

  const date = new Date(dateStr);
  const start = new Date(startDate);
  const end = new Date(endDate);

  // Set time to beginning/end of day for accurate comparison
  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);

  return date >= start && date <= end;
}

// Helper function to format date as YYYY-MM-DD
function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

// Generate daily stats for date range
function generateDailyStats(
  articles: Article[],
  startDate: string,
  endDate: string
) {
  const dailyStats: { [key: string]: number } = {};

  // Initialize all dates in range with 0
  const start = new Date(startDate);
  const end = new Date(endDate);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    dailyStats[formatDate(d)] = 0;
  }

  // Count articles by date
  articles.forEach((article) => {
    if (
      article.createdAt &&
      isDateInRange(article.createdAt, startDate, endDate)
    ) {
      const articleDate = formatDate(new Date(article.createdAt));
      if (dailyStats.hasOwnProperty(articleDate)) {
        dailyStats[articleDate]++;
      }
    }
  });

  // Convert to array and sort by date (descending)
  return Object.entries(dailyStats)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function calculateStatistics(
  startDate?: string,
  endDate?: string
): Promise<StatisticsData> {
  try {
    // Fetch all data concurrently
    const [articles, accounts, categories] = await Promise.all([
      getNewsArticles(),
      getAccounts(),
      getCategories(),
    ]);

    // Type guard to ensure we have valid arrays
    const validArticles = (Array.isArray(articles) ? articles : []).filter(
      (a): a is Article => a != null && typeof a.id === "string"
    );

    const validAccounts = (Array.isArray(accounts) ? accounts : []).filter(
      (a): a is Account => a != null && typeof a.id === "string"
    );

    const validCategories = (
      Array.isArray(categories) ? categories : []
    ).filter((c): c is Category => c != null && typeof c.id === "string");

    // Filter articles by date range if provided
    const articlesInRange =
      startDate && endDate
        ? validArticles.filter(
            (article) =>
              article.createdAt &&
              isDateInRange(article.createdAt, startDate, endDate)
          )
        : validArticles;

    // Sort articles by creation date (descending)
    const sortedArticles = articlesInRange.sort((a, b) => {
      const dateA = new Date(a.createdAt || 0);
      const dateB = new Date(b.createdAt || 0);
      return dateB.getTime() - dateA.getTime();
    });

    // Count by role
    const roleStats = validAccounts.reduce((acc, account) => {
      acc[account.role] = (acc[account.role] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Count articles by status - handle both boolean and string status
    const activeArticles = validArticles.filter((a) => {
      if (typeof a.newsStatus === "boolean") {
        return a.newsStatus === true;
      }
      return a.newsStatus !== "inactive" && a.newsStatus !== "false";
    }).length;
    const inactiveArticles = validArticles.length - activeArticles;

    // Count articles by category
    const categoryStats = validArticles.reduce((acc, article) => {
      const categoryName = article.category?.name || "Uncategorized";
      acc[categoryName] = (acc[categoryName] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const articlesByCategory = Object.entries(categoryStats)
      .map(([categoryName, count]) => ({ categoryName, count }))
      .sort((a, b) => b.count - a.count);

    // Count articles by author
    const authorStats = validArticles.reduce((acc, article) => {
      const authorName = article.author?.name || "Unknown Author";
      acc[authorName] = (acc[authorName] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const articlesByAuthor = Object.entries(authorStats)
      .map(([authorName, count]) => ({ authorName, count }))
      .sort((a, b) => b.count - a.count);

    // Generate daily stats if date range provided
    const dailyArticleStats =
      startDate && endDate
        ? generateDailyStats(validArticles, startDate, endDate)
        : [];

    return {
      totalArticles: validArticles.length,
      totalAccounts: validAccounts.length,
      totalCategories: validCategories.length,
      staffMembers: roleStats.Staff || 0,
      adminMembers: roleStats.Admin || 0,
      lecturerMembers: roleStats.Lecturer || 0,
      activeArticles,
      inactiveArticles,
      articlesInDateRange: articlesInRange.length,
      articlesByCategory,
      articlesByAuthor,
      dailyArticleStats,
    };
  } catch (error) {
    console.error("Error calculating statistics:", error);
    throw new Error("Failed to calculate statistics");
  }
}
