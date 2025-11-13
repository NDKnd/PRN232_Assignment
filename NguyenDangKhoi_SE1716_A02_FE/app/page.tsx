"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { getNewsArticles, getCategories } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import MainLayout from "@/components/layouts/main-layout";
import type { Article } from "@/lib/types/article";
import type { Category } from "@/lib/types/category";

export default function HomePage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true); // Đánh dấu component đã được mount, tránh SSR issues
  }, []);
  useEffect(() => {
    if (!mounted) return;

    const fetchData = async () => {
      try {
        const [articlesData, categoriesData] = await Promise.all([
          getNewsArticles(),
          getCategories(),
        ]);

        const validArticles = (
          Array.isArray(articlesData) ? articlesData : []
        ).filter((a): a is Article => a != null && typeof a.id === "string");
        setArticles(validArticles);
        const validCategories = (
          Array.isArray(categoriesData) ? categoriesData : []
        ).filter((c): c is Category => c != null && typeof c.id === "string");
        setCategories(validCategories);
      } catch (error) {
        console.error("❌ Error fetching home page data:", error);
        toast({
          title: "Failed to load data",
          description: "Check console for details",
          variant: "destructive",
        });
        setArticles([]);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [mounted, toast]);

  const filteredArticles = articles.filter((article) => {
    if (!article || !article.title) return false;
    const matchesSearch = article.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      !selectedCategory || article.category?.id === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-foreground mb-2">
            Latest News & Updates
          </h2>
          <p className="text-muted-foreground">
            Stay informed with our latest articles and announcements
          </p>
        </div>
        <div className="mb-8 space-y-4">
          <Input
            placeholder="Search articles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              onClick={() => setSelectedCategory(null)}
            >
              All Categories
            </Button>
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={
                  selectedCategory === category.id ? "default" : "outline"
                }
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.name}
              </Button>
            ))}
          </div>
        </div>

        {loading || !mounted ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading articles...</p>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No articles found</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article) => (
              <Card
                key={article.id}
                className="h-full hover:shadow-lg transition-shadow cursor-pointer"
              >
                <CardHeader>
                  <CardTitle className="line-clamp-2">
                    {article.title || "Untitled"}
                  </CardTitle>
                  <CardDescription>
                    {article.author?.name || "Unknown Author"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                    {article.content || "No content available"}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {article.category?.name && (
                      <Badge>{article.category.name}</Badge>
                    )}
                    {article.tags?.map((tag) => (
                      <Badge key={tag.id} variant="outline">
                        {tag.name}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {article.createdAt
                      ? new Date(article.createdAt).toLocaleDateString()
                      : "Unknown date"}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
