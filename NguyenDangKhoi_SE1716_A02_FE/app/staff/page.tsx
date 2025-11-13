"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import {
  getUserFromStorage,
  getTokenFromStorage,
  clearStorage,
} from "@/lib/auth";
import AdminLayout from "@/components/layouts/admin-layout";
import StaffLayout from "@/components/layouts/staff-layout";
import CategoriesTable from "@/components/staff/categories-table";
import ArticlesTable from "@/components/staff/articles-table";
import ProfileSection from "@/components/staff/profile-section";
import NewsHistory from "@/components/staff/news-history";

export default function StaffDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("articles");
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState<any>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const currentUser = getUserFromStorage();
    const token = getTokenFromStorage();

    if (!token || !currentUser || currentUser.role !== "Staff") {
      router.push("/login");
      return;
    }

    setUser(currentUser);
    setLoading(false);
  }, [router, mounted]);

  const handleLogout = () => {
    clearStorage();
    router.push("/login");
  };

  const handleEditArticle = (article: any) => {
    setEditingArticle(article);
    setShowModal(true);
    setActiveTab("articles"); // Switch to articles tab for editing
  };

  const handleUserUpdate = (updatedUser: any) => {
    setUser(updatedUser);
  };

  if (!mounted || loading)
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );

  return (
    <StaffLayout user={user} onLogout={handleLogout}>
      <div className="space-y-6">
        <div className="flex gap-2 border-b">
          <button
            onClick={() => setActiveTab("articles")}
            className={`px-4 py-2 font-medium ${
              activeTab === "articles"
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground"
            }`}
          >
            Manage Articles
          </button>
          <button
            onClick={() => setActiveTab("myarticles")}
            className={`px-4 py-2 font-medium ${
              activeTab === "myarticles"
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground"
            }`}
          >
            My Articles
          </button>
          <button
            onClick={() => setActiveTab("categories")}
            className={`px-4 py-2 font-medium ${
              activeTab === "categories"
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground"
            }`}
          >
            Categories
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`px-4 py-2 font-medium ${
              activeTab === "profile"
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground"
            }`}
          >
            Profile
          </button>
        </div>

        {activeTab === "articles" && <ArticlesTable />}
        {activeTab === "myarticles" && (
          <NewsHistory onEditArticle={handleEditArticle} />
        )}
        {activeTab === "categories" && <CategoriesTable />}
        {activeTab === "profile" && (
          <ProfileSection user={user} onUserUpdate={handleUserUpdate} />
        )}
      </div>
    </StaffLayout>
  );
}
