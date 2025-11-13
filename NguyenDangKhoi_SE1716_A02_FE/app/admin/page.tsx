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
import AccountsTable from "@/components/admin/accounts-table";
import StatisticsReport from "@/components/admin/statistics-report";

export default function AdminDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("accounts");
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const currentUser = getUserFromStorage();
    const token = getTokenFromStorage();

    if (!token || !currentUser || currentUser.role !== "Admin") {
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

  if (!mounted || loading)
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );

  return (
    <AdminLayout user={user} onLogout={handleLogout}>
      <div className="space-y-6">
        <div className="flex gap-2 border-b">
          <button
            onClick={() => setActiveTab("accounts")}
            className={`px-4 py-2 font-medium ${
              activeTab === "accounts"
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground"
            }`}
          >
            Accounts
          </button>
          <button
            onClick={() => setActiveTab("statistics")}
            className={`px-4 py-2 font-medium ${
              activeTab === "statistics"
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground"
            }`}
          >
            Statistics
          </button>
        </div>

        {activeTab === "accounts" && <AccountsTable />}
        {activeTab === "statistics" && <StatisticsReport />}
      </div>
    </AdminLayout>
  );
}
