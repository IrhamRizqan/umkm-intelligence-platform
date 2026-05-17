"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/store/auth-context";
import {
  LayoutDashboard,
  Upload,
  TrendingUp,
  Package,
  Shield,
  LogOut,
  Menu,
  X,
  Bot,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
  { href: "/upload", label: "Unggah Data", icon: <Upload size={20} /> },
  { href: "/forecast", label: "Prediksi", icon: <TrendingUp size={20} /> },
  { href: "/products", label: "Produk", icon: <Package size={20} /> },
  { href: "/admin", label: "Admin", icon: <Shield size={20} />, adminOnly: true },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  const filteredItems = navItems.filter(
    (item) => !item.adminOnly || user.role === "ADMIN"
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 p-2 rounded-lg bg-slate-800 border border-slate-700 text-white xl:hidden focus:outline-none focus:ring-2 focus:ring-indigo-500"
        aria-label="Open navigation menu"
        aria-expanded={mobileOpen}
      >
        <Menu size={24} />
      </button>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/60 z-40 xl:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 z-50 flex flex-col glass border-r border-slate-800 transition-transform duration-300 xl:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Main navigation"
      >
        {/* Close button (mobile) */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 xl:hidden">
          <Link
            href="/dashboard"
            className="text-xl font-bold gradient-text"
            onClick={() => setMobileOpen(false)}
          >
            UMKM Intelligence
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="p-2 rounded-lg hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Logo (desktop) */}
        <div className="hidden xl:flex items-center p-6 border-b border-slate-800">
          <Link href="/dashboard" className="text-xl font-bold gradient-text">
            UMKM Intelligence
          </Link>
        </div>

        {/* Nav items */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {filteredItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                isActive(item.href)
                  ? "bg-indigo-600/20 text-indigo-400 border border-indigo-600/30"
                  : "text-slate-300 hover:bg-slate-800/50 hover:text-white border border-transparent"
              }`}
              aria-current={isActive(item.href) ? "page" : undefined}
            >
              <span className="flex-shrink-0" aria-hidden="true">
                {item.icon}
              </span>
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* AI assistant button */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={() => {
              const evt = new CustomEvent("toggle-ai-chat");
              window.dispatchEvent(evt);
              setMobileOpen(false);
            }}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-300 hover:bg-slate-800/50 hover:text-white transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="Open AI Business Assistant"
          >
            <Bot size={20} aria-hidden="true" />
            <span className="text-sm font-medium">Asisten AI</span>
          </button>
        </div>

        {/* User info & logout */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-3 px-2">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-sm font-medium text-white">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-200 truncate">
                {user.name}
              </p>
              <p className="text-xs text-slate-400 truncate">{user.email}</p>
            </div>
            {user.role === "ADMIN" && (
              <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-purple-900/50 text-purple-400 uppercase">
                Admin
              </span>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-300 hover:bg-red-900/20 hover:text-red-400 transition-all focus:outline-none focus:ring-2 focus:ring-red-500"
            aria-label="Logout"
          >
            <LogOut size={20} aria-hidden="true" />
            <span className="text-sm font-medium">Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}


