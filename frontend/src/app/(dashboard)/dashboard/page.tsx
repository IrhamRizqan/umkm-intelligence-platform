"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/store/auth-context";
import { businessAPI, productsAPI, salesAPI, forecastAPI } from "@/services/api";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Package, AlertTriangle, Upload, LineChart } from "lucide-react";
import {
  LineChart as RechartLine, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import EmptyState from "@/components/EmptyState";

export default function DashboardPage() {
  const { user, businessId } = useAuth();
  const [analytics, setAnalytics] = useState<{ totalRevenue: number; totalProducts: number; salesCount: number; lowStock: number } | null>(null);
  const [topProducts, setTopProducts] = useState<{ id: string; product_name: string; totalSold: number }[]>([]);
  const [salesTrend, setSalesTrend] = useState<{ sale_date: string; _sum: { revenue: number; quantity_sold: number } }[]>([]);
  const [forecasts, setForecasts] = useState<{ id: string; product: { product_name: string }; predicted_quantity: number; confidence_score: number; trend: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasData, setHasData] = useState<boolean | null>(null);

  useEffect(() => {
    if (!businessId) return;
    loadData();
  }, [businessId]);

  const loadData = async () => {
    try {
      const [analyticsRes, productsRes, rawSalesRes, forecastsRes] = await Promise.all([
        businessAPI.getAnalytics(businessId!),
        productsAPI.getTopSelling(businessId!),
        salesAPI.getByBusiness(businessId!),
        forecastAPI.getByBusiness(businessId!),
      ]);
      setAnalytics(analyticsRes.data);
      setTopProducts(productsRes.data);
      
      const rawSales = rawSalesRes.data || [];
      const grouped: Record<string, { revenue: number; quantity_sold: number }> = {};
      
      rawSales.forEach((sale: { sale_date: string | number | Date; revenue: number; quantity_sold: number }) => {
        const dateStr = new Date(sale.sale_date).toISOString().split('T')[0];
        if (!grouped[dateStr]) {
          grouped[dateStr] = { revenue: 0, quantity_sold: 0 };
        }
        grouped[dateStr].revenue += Number(sale.revenue) || 0;
        grouped[dateStr].quantity_sold += Number(sale.quantity_sold) || 0;
      });

      const formattedTrend = Object.keys(grouped)
        .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
        .map(dateStr => ({
          sale_date: dateStr,
          _sum: {
            revenue: grouped[dateStr].revenue,
            quantity_sold: grouped[dateStr].quantity_sold
          }
        }));

      setSalesTrend(formattedTrend);
      setForecasts(forecastsRes.data);
      setHasData(analyticsRes.data?.salesCount > 0);
    } catch {
      setHasData(false);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="flex items-center gap-3 text-slate-400">
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span>Memuat dashboard...</span>
        </div>
      </div>
    );
  }

  if (!hasData) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <EmptyState
          icon={<Upload size={32} />}
          title="Selamat Datang di UMKM Intelligence"
          description="Mulai dengan mengunggah data penjualan Anda untuk melihat ringkasan dan prediksi usaha."
          actionLabel="Unggah Data Penjualan"
          actionHref="/upload"
        />
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold gradient-text">Dashboard</h1>
        <p className="text-slate-400 mt-1">Selamat datang kembali, {user?.name}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
        <StatCard icon={<BarChart3 />} title="Total Pendapatan" value={`Rp ${(analytics?.totalRevenue || 0).toLocaleString("id-ID")}`} />
        <StatCard icon={<Package />} title="Jumlah Produk" value={analytics?.totalProducts || 0} />
        <StatCard icon={<TrendingUp />} title="Total Penjualan" value={analytics?.salesCount || 0} />
        <StatCard icon={<AlertTriangle />} title="Stok Menipis" value={analytics?.lowStock || 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <section className="glass rounded-2xl p-4 lg:p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <LineChart size={20} className="text-indigo-400" aria-hidden="true" />
            Grafik Pendapatan
          </h2>
          {salesTrend.length > 0 ? (
            <div className="h-[300px]" role="img" aria-label="Grafik tren pendapatan">
              <ResponsiveContainer width="100%" height="100%">
                <RechartLine data={salesTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="sale_date" stroke="#94a3b8" tick={{ fontSize: 12 }} tickFormatter={(v) => new Date(v).toLocaleDateString("id-ID", { day: "2-digit", month: "short" })} />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: "8px" }} formatter={(value: number) => [`Rp ${value.toLocaleString("id-ID")}`, "Pendapatan"]} />
                  <Line type="monotone" dataKey="_sum.revenue" stroke="#818cf8" strokeWidth={2} dot={{ fill: "#818cf8", r: 3 }} activeDot={{ r: 5 }} />
                </RechartLine>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-slate-500 text-center py-12">Belum ada data penjualan. Unggah file untuk melihat grafik.</p>
          )}
        </section>

        <section className="glass rounded-2xl p-4 lg:p-6">
          <h2 className="text-lg font-semibold mb-4">Produk Terlaris</h2>
          {topProducts.length > 0 ? (
            <div className="space-y-3">
              {topProducts.map((product, idx) => (
                <div key={product.id} className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-sm font-medium">{idx + 1}</span>
                    <span className="font-medium">{product.product_name}</span>
                  </div>
                  <span className="text-slate-400 text-sm">{product.totalSold} terjual</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-center py-12">Belum ada data produk.</p>
          )}
        </section>
      </div>

      <section className="glass rounded-2xl p-4 lg:p-6">
        <h2 className="text-lg font-semibold mb-4">Prediksi Terbaru</h2>
        {forecasts.length > 0 ? (
          <div className="space-y-3">
            {forecasts.slice(0, 5).map((f) => {
              const cp = Math.round(f.confidence_score > 1 ? f.confidence_score : f.confidence_score * 100);
              const cc = cp >= 85 ? "text-green-400" : cp >= 70 ? "text-yellow-400" : "text-red-400";
              const tl = f.trend === "increasing" ? "Naik" : f.trend === "decreasing" ? "Turun" : "Stabil";
              return (
                <div key={f.id} className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-3 rounded-lg bg-slate-800/50 gap-2">
                  <span className="font-medium">{f.product?.product_name}</span>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-indigo-400">~{Math.round(f.predicted_quantity)} unit diperkirakan</span>
                    <span className={cc}>{cp}% akurasi</span>
                    {f.trend && (
                      <span className={`px-2 py-0.5 rounded-full text-xs ${f.trend === "increasing" ? "bg-green-900/50 text-green-400" : f.trend === "decreasing" ? "bg-red-900/50 text-red-400" : "bg-slate-800 text-slate-400"}`}>
                        {tl}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-500 mb-4">Belum ada prediksi.</p>
            <a href="/forecast" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900">
              Buat Prediksi Pertama
            </a>
          </div>
        )}
      </section>
    </motion.div>
  );
}

function StatCard({ icon, title, value }: { icon: React.ReactNode; title: string; value: string | number }) {
  return (
    <motion.div whileHover={{ y: -4 }} className="glass rounded-2xl p-4 lg:p-6 glow">
      <div className="flex items-center gap-3 mb-3 text-indigo-400" aria-hidden="true">{icon}</div>
      <p className="text-sm text-slate-400">{title}</p>
      <p className="text-xl lg:text-2xl font-bold mt-1">{value}</p>
    </motion.div>
  );
}
