"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getNewsArticle } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import MainLayout from "@/components/layouts/main-layout";
import type { Article } from "@/lib/types/article";

export default function ArticleDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const fetchArticle = async () => {
      try {
        const data = await getNewsArticle(id);
        setArticle(data || null);
      } catch (error) {
        console.error("Failed to fetch article:", error);
        toast({
          title: "Error",
          description:
            error instanceof Error ? error.message : "Failed to load article",
          variant: "destructive",
        });
        setArticle(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchArticle();
  }, [id, mounted, toast]);

  if (!mounted || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading article...</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Article not found</p>
        </div>
      </div>
    );
  }

  return (
    <MainLayout showBackToNews={true}>
      <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-4xl mb-4">
              {article.title || "Untitled Article"}
            </CardTitle>
            {article.headline && (
              <p className="text-xl text-muted-foreground mb-4 italic">
                {article.headline}
              </p>
            )}
            <CardDescription className="text-base space-y-1">
              <div>
                By {article.author?.name || "Unknown Author"} on{" "}
                {article.createdAt
                  ? new Date(article.createdAt).toLocaleDateString()
                  : "Unknown date"}
              </div>
              {article.newsSource && (
                <div className="text-sm">
                  Source:{" "}
                  <span className="font-medium">{article.newsSource}</span>
                </div>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {article.category?.name && (
                <Badge className="text-base px-3 py-1">
                  {article.category.name}
                </Badge>
              )}
              {article.tags?.map((tag) => (
                <Badge
                  key={tag.id}
                  variant="outline"
                  className="text-base px-3 py-1"
                >
                  {tag.name}
                </Badge>
              ))}
            </div>

            <div className="prose prose-lg max-w-none">
              <p className="text-lg text-foreground whitespace-pre-wrap leading-relaxed">
                {article.content || "No content available"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
