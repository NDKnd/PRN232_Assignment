"use client";

import type React from "react";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/layouts/main-layout";
import { Badge } from "@/components/ui/badge";

interface StaffLayoutProps {
  children: React.ReactNode;
  user: any;
  onLogout: () => void;
}

export default function StaffLayout({
  children,
  user,
  onLogout,
}: StaffLayoutProps) {
  const router = useRouter();

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              Staff Dashboard
              <Badge variant="secondary">{user?.role || "Staff"}</Badge>
            </h1>
            <p className="text-muted-foreground">
              Manage content, categories, and your profile
            </p>
          </div>
        </div>

        <div>{children}</div>
      </div>
    </MainLayout>
  );
}
