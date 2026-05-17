"use client";

import Link from "next/link";
import { useAuth } from "@/store/auth-context";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LayoutDashboard, Upload, TrendingUp, MessageSquare, LogOut } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <nav className="glass border-b border-slate-800 sticky top-0 z-40">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link href="/dashboard" className="text-xl font-bold gradient-text">
          UMKM Intelligence
        </Link>

        <div className="flex items-center gap-6">
          <NavLink href="/dashboard" icon={<LayoutDashboard size={18} />} label="Dashboard" />
          <NavLink href="/upload" icon={<Upload size={18} />} label="Upload" />
          <NavLink href="/forecast" icon={<TrendingUp size={18} />} label="Forecast" />
          {user.role === "ADMIN" && (
            <NavLink href="/admin" icon={<MessageSquare size={18} />} label="Admin" />
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors text-slate-300"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors text-slate-300 hover:text-white"
    >
      {icon}
      {label}
    </Link>
  );
}
