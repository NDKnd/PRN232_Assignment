"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import {
  getUserFromStorage,
  getTokenFromStorage,
  clearStorage,
} from "@/lib/auth";
import {
  UserIcon,
  LogOutIcon,
  SettingsIcon,
  HomeIcon,
  ShieldIcon,
  UsersIcon,
} from "lucide-react";

interface MainLayoutProps {
  children: React.ReactNode;
  showBackToNews?: boolean;
}

export default function MainLayout({
  children,
  showBackToNews = false,
}: MainLayoutProps) {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);

    // Check authentication status
    const token = getTokenFromStorage();
    const user = getUserFromStorage();
    setIsAuthenticated(!!token);
    setCurrentUser(user);
  }, []);

  const handleLogout = () => {
    clearStorage();
    setIsAuthenticated(false);
    setCurrentUser(null);
    toast({
      title: "Logged out",
      description: "You have been successfully logged out",
    });
    router.push("/login");
  };

  const getDashboardUrl = () => {
    if (!currentUser) return "/login";

    switch (currentUser.role) {
      case "Admin":
        return "/admin";
      case "Staff":
        return "/staff";
      default:
        return "/login";
    }
  };

  if (!mounted) {
    return null; // Prevent hydration mismatch
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-6">
              <Link
                href="/"
                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <HomeIcon className="h-6 w-6" />
                <div>
                  <h1 className="text-2xl font-bold text-foreground">
                    News & Updates
                  </h1>
                </div>
              </Link>

              {showBackToNews && (
                <Link href="/">
                  <Button variant="ghost" size="sm">
                    ← Back to News
                  </Button>
                </Link>
              )}
            </div>

            <div className="flex items-center gap-3">
              {isAuthenticated && currentUser ? (
                <div className="flex items-center gap-3">
                  <Link href={getDashboardUrl()}>
                    <Button variant="outline" size="sm">
                      Dashboard
                    </Button>
                  </Link>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <UserIcon className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuLabel>
                        <div>
                          <p className="font-medium">{currentUser.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {currentUser.email}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {currentUser.role}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => router.push("/")}>
                        <HomeIcon className="mr-2 h-4 w-4" />
                        <span>Home</span>
                      </DropdownMenuItem>
                      {currentUser.role === "Admin" && (
                        <DropdownMenuItem onClick={() => router.push("/admin")}>
                          <ShieldIcon className="mr-2 h-4 w-4" />
                          <span>Admin Panel</span>
                        </DropdownMenuItem>
                      )}
                      {currentUser.role === "Staff" && (
                        <DropdownMenuItem onClick={() => router.push("/staff")}>
                          <UsersIcon className="mr-2 h-4 w-4" />
                          <span>Staff Panel</span>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout}>
                        <LogOutIcon className="mr-2 h-4 w-4" />
                        <span>Log out</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ) : (
                <Link href="/login">
                  <Button variant="outline" size="sm">
                    Sign In
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      <main>{children}</main>
    </div>
  );
}
