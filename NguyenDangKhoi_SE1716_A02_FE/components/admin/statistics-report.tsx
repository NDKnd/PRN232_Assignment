"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { calculateStatistics, StatisticsData } from "@/lib/statistics";
import { Spinner } from "@/components/ui/spinner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  CalendarIcon,
  TrendingUpIcon,
  UsersIcon,
  FileTextIcon,
} from "lucide-react";

export default function StatisticsReport() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [stats, setStats] = useState<StatisticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleGenerateReport = async () => {
    if (!startDate || !endDate) {
      toast({
        title: "Invalid Date Range",
        description: "Please select both start date and end date.",
        variant: "destructive",
      });
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      toast({
        title: "Invalid Date Range",
        description: "Start date must be before or equal to end date.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const statisticsData = await calculateStatistics(startDate, endDate);
      setStats(statisticsData);

      toast({
        title: "Report Generated",
        description: `Statistics calculated for period ${startDate} to ${endDate}`,
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to generate statistics";
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const resetReport = () => {
    setStats(null);
    setError(null);
    setStartDate("");
    setEndDate("");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Generate Statistics Report
          </CardTitle>
          <CardDescription>
            Select a date range to view detailed statistics about news articles,
            accounts, and categories
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Start Date</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                disabled={loading}
              />
            </div>
            <div>
              <label className="text-sm font-medium">End Date</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleGenerateReport}
              className="flex-1"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" />
                  Generating...
                </>
              ) : (
                <>
                  <TrendingUpIcon className="mr-2 h-4 w-4" />
                  Generate Report
                </>
              )}
            </Button>
            {stats && (
              <Button
                variant="outline"
                onClick={resetReport}
                disabled={loading}
              >
                Reset
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {stats && (
        <>
          {/* Overview Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Articles
                </CardTitle>
                <FileTextIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalArticles}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.articlesInDateRange} in selected period
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Accounts
                </CardTitle>
                <UsersIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalAccounts}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.totalCategories} categories
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Active Articles
                </CardTitle>
                <TrendingUpIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {stats.activeArticles}
                </div>
                <p className="text-xs text-muted-foreground">
                  {stats.inactiveArticles} inactive
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Staff Members
                </CardTitle>
                <UsersIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.staffMembers}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.adminMembers} admins, {stats.lecturerMembers} lecturers
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Articles by Category */}
          {stats.articlesByCategory.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Articles by Category</CardTitle>
                <CardDescription>
                  Distribution of articles across categories
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {stats.articlesByCategory
                    .slice(0, 10)
                    .map((category, index) => (
                      <div
                        key={category.categoryName}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">#{index + 1}</Badge>
                          <span className="font-medium">
                            {category.categoryName}
                          </span>
                        </div>
                        <Badge>{category.count} articles</Badge>
                      </div>
                    ))}
                  {stats.articlesByCategory.length > 10 && (
                    <p className="text-sm text-muted-foreground mt-2">
                      ... and {stats.articlesByCategory.length - 10} more
                      categories
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Articles by Author */}
          {stats.articlesByAuthor.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Top Authors</CardTitle>
                <CardDescription>Most active content creators</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {stats.articlesByAuthor.slice(0, 10).map((author, index) => (
                    <div
                      key={author.authorName}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">#{index + 1}</Badge>
                        <span className="font-medium">{author.authorName}</span>
                      </div>
                      <Badge variant="secondary">{author.count} articles</Badge>
                    </div>
                  ))}
                  {stats.articlesByAuthor.length > 10 && (
                    <p className="text-sm text-muted-foreground mt-2">
                      ... and {stats.articlesByAuthor.length - 10} more authors
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Daily Activity */}
          {stats.dailyArticleStats.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Daily Activity</CardTitle>
                <CardDescription>
                  Articles published per day in selected period (sorted by date,
                  newest first)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {stats.dailyArticleStats.map((day) => (
                    <div
                      key={day.date}
                      className="flex items-center justify-between py-1"
                    >
                      <span className="text-sm font-mono">{day.date}</span>
                      <div className="flex items-center gap-2">
                        <div
                          className="bg-primary h-2 rounded"
                          style={{
                            width: `${Math.max(
                              8,
                              (day.count /
                                Math.max(
                                  ...stats.dailyArticleStats.map((d) => d.count)
                                )) *
                                100
                            )}px`,
                          }}
                        />
                        <Badge variant="outline">{day.count}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
