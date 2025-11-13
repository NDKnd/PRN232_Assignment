"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { getNewsArticles, deleteNewsArticle } from "@/lib/api";
import DataTable from "@/components/ui/data-table";
import ArticleModal from "@/components/staff/article-modal";
import DeleteConfirmation from "@/components/ui/delete-confirmation";
import type { ArticleListItem } from "@/lib/types";

export default function ArticlesTable() {
  const [articles, setArticles] = useState<ArticleListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState<ArticleListItem | null>(
    null
  );
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      fetchArticles();
    }
  }, [mounted]);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const data = await getNewsArticles();
      // Ensure data is array and filter out invalid items, type guard for ArticleListItem
      const validArticles = (Array.isArray(data) ? data : []).filter(
        (a): a is ArticleListItem =>
          a != null &&
          typeof a.id === "string" &&
          a.category != null &&
          typeof a.category.id === "string" &&
          typeof a.category.name === "string"
      );
      setArticles(validArticles);
    } catch (error) {
      console.error("Failed to fetch articles:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to load articles",
        variant: "destructive",
      });
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteNewsArticle(deleteId);
      setArticles(articles.filter((a) => a.id !== deleteId));
      setDeleteId(null);
      toast({
        title: "Success",
        description: "Article deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to delete article",
        variant: "destructive",
      });
    }
  };

  const handleAddSuccess = async () => {
    setShowModal(false);
    setEditingArticle(null);
    await fetchArticles();
    toast({
      title: "Success",
      description: editingArticle ? "Article updated" : "Article created",
    });
  };

  const filteredArticles = articles.filter((article) => {
    if (!article || !article.title) return false;
    return article.title.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleRowClick = (article: ArticleListItem) => {
    router.push(`/news/${article.id}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <Input
          placeholder="Search articles..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1"
        />
        <Button
          onClick={() => {
            setEditingArticle(null);
            setShowModal(true);
          }}
        >
          Create Article
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : !mounted ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <DataTable<ArticleListItem>
          data={filteredArticles}
          columns={[
            { key: "title", label: "Title" },
            {
              key: "category",
              label: "Category",
              render: (cat: any) => cat?.name || "N/A",
            },
            {
              key: "newsStatus",
              label: "Status",
              render: (value) => (
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    value === true
                      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                      : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                  }`}
                >
                  {value === true ? "Active" : "Inactive"}
                </span>
              ),
            },
            {
              key: "createdAt",
              label: "Created",
              render: (value) => new Date(value as string).toLocaleDateString(),
            },
          ]}
          onRowClick={handleRowClick}
          actions={(article) => (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditingArticle(article);
                  setShowModal(true);
                }}
              >
                Edit
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteId(article.id)}
              >
                Delete
              </Button>
            </div>
          )}
        />
      )}

      {showModal && (
        <ArticleModal
          article={editingArticle}
          onClose={() => {
            setShowModal(false);
            setEditingArticle(null);
          }}
          onSuccess={handleAddSuccess}
        />
      )}

      {deleteId && (
        <DeleteConfirmation
          title="Delete Article"
          description="Are you sure you want to delete this article?"
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
