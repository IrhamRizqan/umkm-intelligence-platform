"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/store/auth-context";
import { productsAPI, forecastAPI } from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, TrendingUp, Package, Trash2, CheckSquare, Square, XSquare } from "lucide-react";
import EmptyState from "@/components/EmptyState";

export default function ForecastPage() {
  const { user, businessId } = useAuth();
  const [products, setProducts] = useState<{ id: string; product_name: string }[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [forecasts, setForecasts] = useState<{ id: string; forecast_date: string | Date; predicted_quantity: number; confidence_score: number; trend: string; product: { product_name: string } }[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!businessId) return;
    Promise.all([loadProducts(), loadForecasts()]).finally(() =>
      setLoading(false)
    );
  }, [businessId]);

  const loadProducts = async () => {
    if (!businessId) return;
    try {
      const { data } = await productsAPI.getByBusiness(businessId);
      setProducts(data);
    } catch {
      // silent
    }
  };

  const loadForecasts = async () => {
    if (!businessId) return;
    try {
      const { data } = await forecastAPI.getByBusiness(businessId);
      setForecasts(data);
    } catch {
      // silent
    }
  };

  const handleGenerate = async () => {
    if (!selectedProduct) return;
    setGenerating(true);
    try {
      await forecastAPI.generate({
        business_id: businessId!,
        product_id: selectedProduct,
      });
      await loadForecasts();
    } catch (error) {
      const err = error as { response?: { data?: { message?: string } } };
      alert(
        err.response?.data?.message ||
          "Gagal membuat prediksi. Silakan coba lagi."
      );
    } finally {
      setGenerating(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (selected.size === forecasts.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(forecasts.map((f) => f.id)));
    }
  };

  const handleDeleteSelected = async () => {
    if (selected.size === 0) return;
    const confirmMsg =
      selected.size === 1
        ? "Hapus 1 prediksi yang dipilih?"
        : `Hapus ${selected.size} prediksi yang dipilih?`;
    if (!confirm(confirmMsg)) return;

    setDeleting(true);
    try {
      await Promise.all(
        Array.from(selected).map((id) => forecastAPI.deleteOne(id))
      );
      setSelected(new Set());
      await loadForecasts();
    } catch {
      alert("Gagal menghapus. Silakan coba lagi.");
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteAll = async () => {
    if (!businessId) return;
    if (!confirm("Hapus semua riwayat prediksi? Tindakan ini tidak bisa dibatalkan.")) return;

    setDeleting(true);
    try {
      await forecastAPI.deleteAll(businessId);
      setSelected(new Set());
      setForecasts([]);
    } catch {
      alert("Gagal menghapus. Silakan coba lagi.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="flex items-center gap-3 text-slate-400">
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span>Memuat data...</span>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <EmptyState
          icon={<Package size={32} />}
          title="Belum ada produk"
          description="Unggah data penjualan terlebih dahulu. Produk akan otomatis dibuat dari file CSV yang diunggah."
          actionLabel="Unggah Data"
          actionHref="/upload"
        />
      </motion.div>
    );
  }

  const allSelected = forecasts.length > 0 && selected.size === forecasts.length;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold gradient-text">Prediksi Stok</h1>
        <p className="text-slate-400 mt-1">
          Perkirakan kebutuhan produk Anda ke depan berdasarkan data penjualan
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="glass rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Brain size={20} className="text-indigo-400" aria-hidden="true" />
            Buat Prediksi
          </h2>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="product-select"
                className="block text-sm text-slate-400 mb-2"
              >
                Pilih Produk
              </label>
              <select
                id="product-select"
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Pilih produk...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.product_name}
                  </option>
                ))}
              </select>
              {!selectedProduct && (
                <p className="text-xs text-slate-500 mt-1">
                  {products.length} produk tersedia
                </p>
              )}
            </div>
            <button
              onClick={handleGenerate}
              disabled={!selectedProduct || generating}
              className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              {generating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Sedang memproses...
                </>
              ) : (
                <>
                  <Brain size={18} aria-hidden="true" />
                  Buat Prediksi
                </>
              )}
            </button>
          </div>
        </section>

        <section className="lg:col-span-2 glass rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <TrendingUp size={20} className="text-indigo-400" aria-hidden="true" />
              Hasil Prediksi
              {forecasts.length > 0 && (
                <span className="text-sm font-normal text-slate-500">
                  ({forecasts.length})
                </span>
              )}
            </h2>

            {forecasts.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={selectAll}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  title={allSelected ? "Batal pilih semua" : "Pilih semua"}
                >
                  {allSelected ? <XSquare size={16} /> : <CheckSquare size={16} />}
                  {allSelected ? "Batal Pilih" : "Pilih Semua"}
                </button>

                {selected.size > 0 && (
                  <button
                    onClick={handleDeleteSelected}
                    disabled={deleting}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-900/30 text-red-400 hover:bg-red-900/50 border border-red-800/50 transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                    Hapus ({selected.size})
                  </button>
                )}

                <button
                  onClick={handleDeleteAll}
                  disabled={deleting}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-red-400 hover:bg-red-900/20 transition-colors disabled:opacity-50"
                  title="Hapus semua riwayat prediksi"
                >
                  <Trash2 size={14} />
                  Hapus Semua
                </button>
              </div>
            )}
          </div>

          {forecasts.length > 0 ? (
            <div className="space-y-4">
              <AnimatePresence>
                {forecasts.map((f) => {
                  const confidencePercent = Math.round(
                    f.confidence_score > 1
                      ? f.confidence_score
                      : f.confidence_score * 100
                  );
                  const confidenceLabel =
                    confidencePercent >= 85
                      ? "Tinggi"
                      : confidencePercent >= 70
                        ? "Sedang"
                        : "Rendah";
                  const confidenceColor =
                    confidencePercent >= 85
                      ? "text-green-400"
                      : confidencePercent >= 70
                        ? "text-yellow-400"
                        : "text-red-400";
                  const confidenceBarColor =
                    confidencePercent >= 85
                      ? "bg-green-500"
                      : confidencePercent >= 70
                        ? "bg-yellow-500"
                        : "bg-red-500";

                  const trendLabel =
                    f.trend === "increasing"
                      ? "Permintaan Naik"
                      : f.trend === "decreasing"
                        ? "Permintaan Turun"
                        : "Permintaan Stabil";
                  const trendAdvice =
                    f.trend === "increasing"
                      ? "Pastikan ketersediaan bahan atau stok mencukupi untuk memenuhi lonjakan permintaan ini."
                      : f.trend === "decreasing"
                        ? "Pertimbangkan untuk menyesuaikan persediaan bahan atau stok agar tidak menumpuk."
                        : "Permintaan cenderung stabil, pertahankan ketersediaan bahan atau stok seperti biasa.";

                  const predictedQty = Math.round(f.predicted_quantity);
                  const isSelected = selected.has(f.id);

                  return (
                    <motion.div
                      key={f.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20, height: 0 }}
                      className={`p-5 rounded-xl border transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-indigo-950/30 border-indigo-700/50"
                          : "bg-slate-800/50 border-slate-700 hover:border-slate-600"
                      }`}
                      onClick={() => toggleSelect(f.id)}
                    >
                      {/* Header */}
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-4">
                        <div className="flex items-start gap-3">
                          <div className="mt-1 flex-shrink-0">
                            {isSelected ? (
                              <CheckSquare size={18} className="text-indigo-400" />
                            ) : (
                              <Square size={18} className="text-slate-600" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">
                              {f.product?.product_name}
                            </h3>
                            <p className="text-sm text-slate-500">
                              Dibuat pada{" "}
                              {new Date(f.forecast_date).toLocaleDateString(
                                "id-ID",
                                {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                }
                              )}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`inline-flex self-start items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${
                            f.trend === "increasing"
                              ? "bg-green-900/40 text-green-400 border border-green-800/50"
                              : f.trend === "decreasing"
                                ? "bg-red-900/40 text-red-400 border border-red-800/50"
                                : "bg-slate-800 text-slate-400 border border-slate-700"
                          }`}
                        >
                          {trendLabel}
                        </span>
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                        <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-700/50">
                          <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">
                            Perkiraan Kebutuhan (7 Hari ke Depan)
                          </p>
                          <p className="text-2xl font-bold text-indigo-400">
                            {predictedQty}{" "}
                            <span className="text-sm font-normal text-slate-500">
                              permintaan
                            </span>
                          </p>
                        </div>
                        <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-700/50">
                          <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">
                            Tingkat Akurasi
                          </p>
                          <div className="flex items-baseline gap-2">
                            <p className={`text-2xl font-bold ${confidenceColor}`}>
                              {confidencePercent}%
                            </p>
                            <span className={`text-sm font-medium ${confidenceColor}`}>
                              {confidenceLabel}
                            </span>
                          </div>
                          <div className="mt-2 w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${confidenceBarColor} transition-all`}
                              style={{ width: `${confidencePercent}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Saran */}
                      <div className="p-3 rounded-lg bg-indigo-950/30 border border-indigo-900/30">
                        <p className="text-sm text-slate-300">
                          <span className="font-medium text-indigo-400">
                            Saran:{" "}
                          </span>
                          Diperkirakan akan ada{" "}
                          <span className="font-semibold text-white">
                            {predictedQty} permintaan
                          </span>{" "}
                          untuk{" "}
                          <span className="font-semibold text-white">
                            {f.product?.product_name}
                          </span>{" "}
                          dalam 7 hari ke depan. {trendAdvice}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          ) : (
            <div className="text-center py-12">
              <TrendingUp
                size={48}
                className="mx-auto mb-4 text-slate-600"
                aria-hidden="true"
              />
              <p className="text-slate-400 mb-2">Belum ada hasil prediksi.</p>
              <p className="text-sm text-slate-500 mb-6">
                Pilih produk lalu klik &quot;Buat Prediksi&quot; untuk memulai.
              </p>
              <button
                onClick={() =>
                  document.getElementById("product-select")?.focus()
                }
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                Buat Prediksi Pertama
              </button>
            </div>
          )}
        </section>
      </div>
    </motion.div>
  );
}
