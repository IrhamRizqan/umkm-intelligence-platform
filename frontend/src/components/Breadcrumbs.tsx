"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";

const labelMap: Record<string, string> = {
  dashboard: "Dashboard",
  upload: "Unggah Data",
  forecast: "Prediksi",
  products: "Produk",
  admin: "Admin",
};

export default function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0 || pathname === "/setup" || pathname === "/dashboard") return null;

  const breadcrumbs = segments.map((segment, index) => {
    const href = "/" + segments.slice(0, index + 1).join("/");
    const label = labelMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);
    const isLast = index === segments.length - 1;

    return { href, label, isLast };
  });

  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex items-center gap-2 text-sm text-slate-400">
        <li>
          <Link
            href="/dashboard"
            className="flex items-center gap-1 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-1"
            aria-label="Go to Dashboard"
          >
            <Home size={16} aria-hidden="true" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
        </li>
        {breadcrumbs.slice(1).map((crumb) => (
          <li key={crumb.href} className="flex items-center gap-2">
            <ChevronRight size={14} aria-hidden="true" />
            {crumb.isLast ? (
              <span className="text-white font-medium" aria-current="page">
                {crumb.label}
              </span>
            ) : (
              <Link
                href={crumb.href}
                className="hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-1"
              >
                {crumb.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
