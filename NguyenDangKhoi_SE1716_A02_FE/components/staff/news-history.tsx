"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { getNewsArticles } from "@/lib/api";
import { getUserFromStorage } from "@/lib/auth";
import type { Article } from "@/lib/types";
import { CalendarIcon, EyeIcon, EditIcon } from "lucide-react";

interface NewsHistoryProps {
  onEditArticle?: (article: Article) => void;
}

export default function NewsHistory({ onEditArticle }: NewsHistoryProps) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const currentUser = getUserFromStorage();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      fetchUserArticles();
    }
  }, [mounted]);

  const fetchUserArticles = async () => {
    try {
      setLoading(true);
      const data = await getNewsArticles();

      // Filter articles by current user's ID and ensure type safety
      const validArticles = (Array.isArray(data) ? data : [])
        .filter(
          (a): a is Article =>
            a != null &&
            typeof a.id === "string" &&
            a.author?.id === currentUser?.id
        )
        .sort((a, b) => {
          // Sort by creation date (newest first)
          const dateA = new Date(a.createdAt || 0);
          const dateB = new Date(b.createdAt || 0);
          return dateB.getTime() - dateA.getTime();
        });

      setArticles(validArticles);
    } catch (error) {
      console.error("Failed to fetch user articles:", error);
      toast({
        title: "Error",
        description: "Failed to load your articles",
        variant: "destructive",
      });
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredArticles = articles.filter((article) => {
    if (!article || !article.title) return false;
    return article.title.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleViewArticle = (article: Article) => {
    router.push(`/news/${article.id}`);
  };

  const getStatusBadge = (status?: string | boolean) => {
    // Handle both boolean and string status
    let statusValue: string;

    if (typeof status === "boolean") {
      statusValue = status ? "active" : "inactive";
    } else {
      statusValue = (status || "active").toLowerCase();
    }

    switch (statusValue) {
      case "active":
      case "true":
        return <Badge variant="default">Active</Badge>;
      case "inactive":
      case "false":
        return <Badge variant="secondary">Inactive</Badge>;
      case "draft":
        return <Badge variant="outline">Draft</Badge>;
      default:
        return <Badge variant="secondary">{statusValue || "Unknown"}</Badge>;
    }
  };

  if (loading || !mounted) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Loading your articles...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">My Articles</h2>
          <p className="text-muted-foreground">
            {articles.length} article{articles.length !== 1 ? "s" : ""} created
            by you
          </p>
        </div>
        <div className="w-full sm:w-auto">
          <Input
            placeholder="Search my articles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64"
          />
        </div>
      </div>

      {filteredArticles.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground text-lg">
              {searchQuery
                ? "No articles match your search"
                : "You haven't created any articles yet"}
            </p>
            {!searchQuery && (
              <p className="text-sm text-muted-foreground mt-2">
                Start creating articles to see them here
              </p>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredArticles.map((article) => (
            <Card
              key={article.id}
              className="h-full hover:shadow-lg transition-shadow"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="line-clamp-2 text-base">
                    {article.title || "Untitled"}
                  </CardTitle>
                  {getStatusBadge(article.newsStatus)}
                </div>
                <CardDescription className="flex items-center gap-2 text-sm">
                  <CalendarIcon className="h-4 w-4" />
                  {article.createdAt
                    ? new Date(article.createdAt).toLocaleDateString()
                    : "Unknown date"}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {article.content || "No content available"}
                </p>

                <div className="flex flex-wrap gap-2">
                  {article.category?.name && (
                    <Badge variant="secondary">{article.category.name}</Badge>
                  )}
                  {article.tags?.slice(0, 2).map((tag) => (
                    <Badge key={tag.id} variant="outline" className="text-xs">
                      {tag.name}
                    </Badge>
                  ))}
                  {article.tags && article.tags.length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{article.tags.length - 2} more
                    </Badge>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewArticle(article)}
                    className="flex-1 h-8"
                  >
                    <EyeIcon className="h-3 w-3 mr-1" />
                    View
                  </Button>
                  {onEditArticle && (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => onEditArticle(article)}
                      className="flex-1 h-8"
                    >
                      <EditIcon className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
