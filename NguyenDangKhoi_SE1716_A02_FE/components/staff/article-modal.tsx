"use client";

import type React from "react";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  createNewsArticle,
  updateNewsArticle,
  getCategories,
  getTags,
  getNewsArticle,
} from "@/lib/api";
import { getDetailedErrorMessage } from "@/lib/error-handler";
import type { Article, Tag, Category } from "@/lib/types";

interface ArticleModalProps {
  article: Article | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ArticleModal({
  article,
  onClose,
  onSuccess,
}: ArticleModalProps) {
  const [formData, setFormData] = useState({
    title: article?.title || "",
    headline: article?.headline || "",
    content: article?.content || "",
    newsSource: article?.newsSource || "",
    categoryId: article?.categoryId || article?.category?.id || "",
    newsStatus: article?.newsStatus !== undefined ? article?.newsStatus : true,
    tagIds: article?.tags?.map((t) => t.id) || [],
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingArticle, setLoadingArticle] = useState(false);
  const { toast } = useToast();

  const toggleTag = (tagId: string) => {
    setFormData((prev) => ({
      ...prev,
      tagIds: prev.tagIds.includes(tagId)
        ? prev.tagIds.filter((id) => id !== tagId)
        : [...prev.tagIds, tagId],
    }));
  };

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [catData, tagData] = await Promise.all([
          getCategories(),
          getTags(),
        ]);
        // Filter out null values and ensure type safety
        const validCategories = (Array.isArray(catData) ? catData : []).filter(
          (c): c is Category => c != null && typeof c.id === "string"
        );
        const validTags = (Array.isArray(tagData) ? tagData : []).filter(
          (t): t is Tag => t != null && typeof t.id === "string"
        );

        setCategories(validCategories);
        setTags(validTags);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load options",
          variant: "destructive",
        });
      }
    };
    fetchOptions();
  }, [toast]);

  // Fetch full article details if editing (to get content if not provided)
  useEffect(() => {
    const fetchArticleDetails = async () => {
      if (article?.id && !article.content) {
        setLoadingArticle(true);
        try {
          const fullArticle = await getNewsArticle(article.id);
          if (fullArticle) {
            setFormData({
              title: fullArticle.title || "",
              headline: fullArticle.headline || "",
              content: fullArticle.content || "",
              newsSource: fullArticle.newsSource || "",
              categoryId:
                fullArticle.categoryId || fullArticle.category?.id || "",
              newsStatus:
                fullArticle.newsStatus !== undefined
                  ? fullArticle.newsStatus
                  : true,
              tagIds: fullArticle.tags?.map((t: any) => t.id) || [],
            });
          }
        } catch (error) {
          toast({
            title: "Error",
            description: "Failed to load article details",
            variant: "destructive",
          });
        } finally {
          setLoadingArticle(false);
        }
      }
    };
    fetchArticleDetails();
  }, [article, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent multiple submissions
    if (loading) {
      console.log("⚠️ Already submitting, ignoring duplicate request");
      return;
    }

    setLoading(true);

    console.log("📤 Submitting article data:", formData);

    try {
      if (article) {
        console.log("🔄 Updating article:", article.id);
        await updateNewsArticle(article.id, formData);
        toast({
          title: "Success",
          description: "Article updated successfully",
        });
      } else {
        console.log("➕ Creating new article");
        await createNewsArticle(formData);
        toast({
          title: "Success",
          description: "Article created successfully",
        });
      }
      onSuccess();
    } catch (error) {
      console.error("❌ Article operation failed:", error);
      const errorMessage = getDetailedErrorMessage(error);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {article ? "Edit Article" : "Create Article"}
          </DialogTitle>
          <DialogDescription>
            {article ? "Update article details" : "Create a new news article"}
          </DialogDescription>
        </DialogHeader>

        {loadingArticle ? (
          <div className="py-8 text-center">Loading article details...</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium">Title *</label>
              <Input
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium">Headline</label>
              <Input
                value={formData.headline}
                onChange={(e) =>
                  setFormData({ ...formData, headline: e.target.value })
                }
                placeholder="Optional subtitle or short description"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Content *</label>
              <Textarea
                value={formData.content}
                onChange={(e) =>
                  setFormData({ ...formData, content: e.target.value })
                }
                rows={6}
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium">News Source</label>
              <Input
                value={formData.newsSource}
                onChange={(e) =>
                  setFormData({ ...formData, newsSource: e.target.value })
                }
                placeholder="e.g., VnExpress, Tuổi Trẻ, University News"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Category *</label>
                <Select
                  value={formData.categoryId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, categoryId: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Status</label>
                <Select
                  value={formData.newsStatus ? "true" : "false"}
                  onValueChange={(value) =>
                    setFormData({ ...formData, newsStatus: value === "true" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Active</SelectItem>
                    <SelectItem value="false">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-3 block">Tags</label>
              <div className="space-y-3">
                {/* Selected Tags Display */}
                {formData.tagIds.length > 0 && (
                  <div className="flex flex-wrap gap-2 p-3 bg-muted/50 rounded-lg">
                    {formData.tagIds.map((tagId) => {
                      const tag = tags.find((t) => t.id === tagId);
                      return tag ? (
                        <Badge
                          key={tagId}
                          variant="secondary"
                          className="flex items-center gap-1"
                        >
                          {tag.name}
                          <button
                            type="button"
                            onClick={() => toggleTag(tagId)}
                            className="ml-1 text-muted-foreground hover:text-foreground"
                          >
                            ×
                          </button>
                        </Badge>
                      ) : null;
                    })}
                  </div>
                )}

                {/* Available Tags */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-32 overflow-y-auto border rounded-lg p-3">
                  {tags.map((tag) => (
                    <div key={tag.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`tag-${tag.id}`}
                        checked={formData.tagIds.includes(tag.id)}
                        onCheckedChange={() => toggleTag(tag.id)}
                      />
                      <label
                        htmlFor={`tag-${tag.id}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {tag.name}
                      </label>
                    </div>
                  ))}
                </div>

                {tags.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No tags available
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
