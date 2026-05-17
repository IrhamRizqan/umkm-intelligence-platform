"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/store/auth-context";
import { adminAPI } from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Building2, Package, DollarSign, FileText, Brain, ShieldAlert, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { useRouter } from "next/navigation";

interface DashboardData {
  totalUsers: number;
  totalBusinesses: number;
  totalProducts: number;
  totalRevenue: number;
  totalFiles: number;
  totalTokens: number;
  estimatedCost: number;
  recentUsers: { id: string; name: string; email: string; role: string }[];
  recentFiles: { id: string; file_name: string; processed: boolean }[];
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [usersList, setUsersList] = useState<{ id: string; name: string; email: string; role: string }[]>([]);
  const [businessesList, setBusinessesList] = useState<{ id: string; business_name: string; user?: { name: string; email: string }; products?: { id: string; product_name: string; stock: number; price: number }[] }[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "businesses">("overview");
  const [expandedBusiness, setExpandedBusiness] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (user.role !== "ADMIN") {
      router.push("/dashboard");
      return;
    }
    loadData();
  }, [user, router]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashRes, usersRes, bizRes] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getUsers(),
        adminAPI.getBusinesses(),
      ]);
      setData(dashRes.data);
      setUsersList(usersRes.data);
      setBusinessesList(bizRes.data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id: string, name: string) => {
    if (!confirm(`Hapus pengguna ${name}? Semua data dan bisnisnya akan terhapus permanen.`)) return;
    try {
      await adminAPI.deleteUser(id);
      await loadData();
    } catch {
      alert("Gagal menghapus pengguna.");
    }
  };

  const handleDeleteBusiness = async (id: string, name: string) => {
    if (!confirm(`Hapus bisnis ${name}? Semua produk dan riwayat penjualan akan terhapus.`)) return;
    try {
      await adminAPI.deleteBusiness(id);
      await loadData();
    } catch {
      alert("Gagal menghapus bisnis.");
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Hapus produk ${name}?`)) return;
    try {
      await adminAPI.deleteProduct(id);
      await loadData();
    } catch {
      alert("Gagal menghapus produk.");
    }
  };

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (user?.role !== "ADMIN") {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <ShieldAlert size={48} className="mx-auto mb-4 text-amber-400" aria-hidden="true" />
        <h2 className="text-xl font-semibold mb-2">Akses Ditolak</h2>
        <p className="text-slate-400">Anda memerlukan hak akses admin untuk melihat halaman ini.</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold gradient-text">Dashboard Admin</h1>
        <p className="text-slate-400 mt-1">Pemantauan dan pengelolaan platform</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
            activeTab === "overview" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white hover:bg-slate-800"
          }`}
        >
          Ringkasan
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
            activeTab === "users" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white hover:bg-slate-800"
          }`}
        >
          Kelola Pengguna
        </button>
        <button
          onClick={() => setActiveTab("businesses")}
          className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
            activeTab === "businesses" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white hover:bg-slate-800"
          }`}
        >
          Kelola Bisnis & Produk
        </button>
      </div>

      {activeTab === "overview" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
            <StatCard icon={<Users />} title="Total Pengguna" value={data?.totalUsers || 0} />
            <StatCard icon={<Building2 />} title="Total Bisnis" value={data?.totalBusinesses || 0} />
            <StatCard icon={<Package />} title="Total Produk" value={data?.totalProducts || 0} />
            <StatCard icon={<DollarSign />} title="Total Pendapatan" value={`Rp ${(data?.totalRevenue || 0).toLocaleString("id-ID")}`} />
            <StatCard icon={<FileText />} title="File Diunggah" value={data?.totalFiles || 0} />
            <StatCard icon={<Brain />} title="Token AI Digunakan" value={(data?.totalTokens || 0).toLocaleString()} />
            <div className="glass rounded-2xl p-4 lg:p-6 lg:col-span-2">
              <p className="text-sm text-slate-400">Estimasi Biaya AI</p>
              <p className="text-2xl font-bold mt-1 text-purple-400">${(data?.estimatedCost || 0).toFixed(2)}</p>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === "users" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-800">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Users size={20} className="text-indigo-400" />
              Daftar Pengguna
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-800/50 text-slate-400">
                <tr>
                  <th className="p-4 font-medium">Nama</th>
                  <th className="p-4 font-medium">Email</th>
                  <th className="p-4 font-medium">Role</th>
                  <th className="p-4 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {usersList.map((u) => (
                  <tr key={u.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                    <td className="p-4 font-medium text-white">{u.name}</td>
                    <td className="p-4 text-slate-300">{u.email}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs ${u.role === "ADMIN" ? "bg-purple-900/50 text-purple-400" : "bg-slate-700 text-slate-300"}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDeleteUser(u.id, u.name)}
                        className="text-red-400 hover:text-red-300 p-2 rounded hover:bg-red-900/30 transition-colors"
                        title="Hapus Pengguna"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {activeTab === "businesses" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-800">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Building2 size={20} className="text-indigo-400" />
              Daftar Bisnis & Produk
            </h2>
          </div>
          <div className="divide-y divide-slate-800">
            {businessesList.map((biz) => (
              <div key={biz.id} className="p-4 hover:bg-slate-800/20 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex-1 cursor-pointer" onClick={() => setExpandedBusiness(expandedBusiness === biz.id ? null : biz.id)}>
                    <h3 className="font-semibold text-lg text-white flex items-center gap-2">
                      {biz.business_name}
                      <span className="text-xs font-normal px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                        {biz.products?.length || 0} Produk
                      </span>
                    </h3>
                    <p className="text-sm text-slate-400 mt-1">Pemilik: {biz.user?.name} ({biz.user?.email})</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleDeleteBusiness(biz.id, biz.business_name)}
                      className="text-red-400 hover:text-red-300 p-2 rounded hover:bg-red-900/30 transition-colors flex items-center gap-1 text-sm"
                    >
                      <Trash2 size={16} /> <span className="hidden sm:inline">Hapus Bisnis</span>
                    </button>
                    <button
                      onClick={() => setExpandedBusiness(expandedBusiness === biz.id ? null : biz.id)}
                      className="p-2 text-slate-400 hover:text-white"
                    >
                      {expandedBusiness === biz.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {expandedBusiness === biz.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 pt-4 border-t border-slate-800/50 pl-4 sm:pl-8">
                        <h4 className="text-sm font-medium text-slate-400 mb-3 flex items-center gap-2">
                          <Package size={16} /> Daftar Produk
                        </h4>
                        {biz.products?.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {biz.products.map((p: { id: string; product_name: string; stock: number; price: number }) => (
                              <div key={p.id} className="p-3 rounded-lg bg-slate-900/50 border border-slate-800 flex justify-between items-center group">
                                <div className="min-w-0 pr-2">
                                  <p className="font-medium text-slate-200 truncate">{p.product_name}</p>
                                  <p className="text-xs text-slate-500">Stok: {p.stock} | Rp {p.price?.toLocaleString("id-ID")}</p>
                                </div>
                                <button
                                  onClick={() => handleDeleteProduct(p.id, p.product_name)}
                                  className="text-red-400/50 hover:text-red-400 p-1.5 rounded hover:bg-red-900/30 transition-colors opacity-0 group-hover:opacity-100"
                                  title="Hapus Produk"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-slate-500 italic">Belum ada produk untuk bisnis ini.</p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
            {businessesList.length === 0 && (
              <div className="p-8 text-center text-slate-500">Belum ada data bisnis.</div>
            )}
          </div>
        </motion.div>
      )}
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
