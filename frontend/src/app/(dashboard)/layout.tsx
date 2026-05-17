"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/store/auth-context";
import Sidebar from "@/components/Sidebar";
import Breadcrumbs from "@/components/Breadcrumbs";
import AIChat from "@/components/ai-chat";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, businessId, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/login");
      } else if (user.role !== "ADMIN" && !businessId && pathname !== "/setup") {
        router.push("/setup");
      }
    }
  }, [user, businessId, isLoading, pathname, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-400">
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Sidebar />
      <AIChat businessId={businessId || ""} />

      <div className="xl:ml-64 min-h-screen">
        <main className="p-4 sm:p-6 lg:p-8 pt-16 xl:pt-8 max-w-7xl mx-auto">
          <Breadcrumbs />
          {children}
        </main>
      </div>
    </div>
  );
}
