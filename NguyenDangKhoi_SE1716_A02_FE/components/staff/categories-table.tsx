"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { getCategories, deleteCategory } from "@/lib/api";
import DataTable from "@/components/ui/data-table";
import CategoryModal from "@/components/staff/category-modal";
import DeleteConfirmation from "@/components/ui/delete-confirmation";
import type { Category } from "@/lib/types";

export default function CategoriesTable() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      fetchCategories();
    }
  }, [mounted]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await getCategories();
      // Ensure data is array and filter out invalid items with type guard
      const validCategories = (Array.isArray(data) ? data : []).filter(
        (c): c is Category => c != null && typeof c.id === "string"
      );
      setCategories(validCategories);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to load categories",
        variant: "destructive",
      });
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteCategory(deleteId);
      setCategories(categories.filter((c) => c.id !== deleteId));
      setDeleteId(null);
      toast({
        title: "Success",
        description: "Category deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to delete category",
        variant: "destructive",
      });
    }
  };

  const handleAddSuccess = async () => {
    setShowModal(false);
    setEditingCategory(null);
    await fetchCategories();
    toast({
      title: "Success",
      description: editingCategory ? "Category updated" : "Category created",
    });
  };

  const filteredCategories = categories.filter((category) => {
    if (!category || !category.name) return false;
    return category.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <Input
          placeholder="Search categories..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1"
        />
        <Button
          onClick={() => {
            setEditingCategory(null);
            setShowModal(true);
          }}
        >
          Create Category
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : !mounted ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <DataTable<Category>
          data={filteredCategories}
          columns={[
            { key: "name", label: "Name" },
            { key: "description", label: "Description" },
            {
              key: "isActive",
              label: "Status",
              render: (value) => (value ? "Active" : "Inactive"),
            },
          ]}
          actions={(category) => (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditingCategory(category);
                  setShowModal(true);
                }}
              >
                Edit
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteId(category.id)}
              >
                Delete
              </Button>
            </div>
          )}
        />
      )}

      {showModal && (
        <CategoryModal
          category={editingCategory}
          onClose={() => {
            setShowModal(false);
            setEditingCategory(null);
          }}
          onSuccess={handleAddSuccess}
        />
      )}

      {deleteId && (
        <DeleteConfirmation
          title="Delete Category"
          description="Are you sure you want to delete this category? Note: Categories that are being used by news articles cannot be deleted."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
