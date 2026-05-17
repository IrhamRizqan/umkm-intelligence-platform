"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/store/auth-context";
import { productsAPI } from "@/services/api";
import { motion } from "framer-motion";
import { Package, Plus, Loader2, PackageOpen, ArrowUpDown, Pencil, X, Check, Search, ChevronLeft, ChevronRight } from "lucide-react";
import EmptyState from "@/components/EmptyState";

export default function ProductsPage() {
  const { user, businessId } = useAuth();
  const [products, setProducts] = useState<{ id: string; product_name: string; category?: string; stock: number; price: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<"name" | "stock" | "price">("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  
  // Search and Pagination
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState({ category: "", stock: 0, price: 0 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!businessId) return;
    loadProducts();
  }, [businessId]);

  const loadProducts = async () => {
    try {
      const { data } = await productsAPI.getByBusiness(businessId!);
      setProducts(data || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const toggleSort = (field: "name" | "stock" | "price") => {
    if (sortBy === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir("asc");
    }
  };

  const handleEditClick = (product: { id: string; category?: string; stock: number; price: number }) => {
    setEditingId(product.id);
    setEditData({
      category: product.category || "",
      stock: product.stock || 0,
      price: product.price || 0,
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleSaveEdit = async (id: string) => {
    setSaving(true);
    try {
      await productsAPI.update(id, editData);
      await loadProducts();
      setEditingId(null);
    } catch {
      alert("Gagal memperbarui produk.");
    } finally {
      setSaving(false);
    }
  };

  // Filter and Sort
  const filteredProducts = products.filter((p) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      (p.product_name || "").toLowerCase().includes(searchLower) ||
      (p.category || "").toLowerCase().includes(searchLower)
    );
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];
    const cmp = typeof aVal === "string" ? aVal.localeCompare(bVal) : aVal - bVal;
    return sortDir === "asc" ? cmp : -cmp;
  });

  // Pagination
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
  const paginatedProducts = sortedProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1); // Reset to first page when search changes
  }, [searchQuery]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="animate-spin text-indigo-400" size={24} aria-label="Loading" />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <EmptyState
          icon={<PackageOpen size={32} />}
          title="Belum ada produk"
          description="Produk akan otomatis dibuat saat Anda mengunggah data penjualan. Mulai dengan mengunggah file CSV."
          actionLabel="Unggah Data Penjualan"
          actionHref="/upload"
        />
      </motion.div>
    );
  }

  const SortButton = ({
    field,
    label,
  }: {
    field: "name" | "stock" | "price";
    label: string;
  }) => (
    <button
      onClick={() => toggleSort(field)}
      className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-slate-400 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-1"
      aria-label={`Urutkan berdasarkan ${label}`}
    >
      {label}
      <ArrowUpDown size={12} aria-hidden="true" />
    </button>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Produk</h1>
          <p className="text-slate-400 mt-1">{products.length} total produk</p>
        </div>
        
        <div className="relative max-w-md w-full sm:w-auto">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-slate-700 rounded-xl leading-5 bg-slate-800/50 text-slate-300 placeholder-slate-400 focus:outline-none focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
            placeholder="Cari nama produk atau kategori..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="glass rounded-2xl overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" role="table" aria-label="Daftar produk">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left p-4" scope="col">
                  <SortButton field="name" label="Nama Produk" />
                </th>
                <th className="text-left p-4 hidden sm:table-cell" scope="col">Kategori</th>
                <th className="text-right p-4" scope="col">
                  <SortButton field="stock" label="Stok" />
                </th>
                <th className="text-right p-4" scope="col">
                  <SortButton field="price" label="Harga (Rp)" />
                </th>
                <th className="text-center p-4 text-xs font-medium uppercase tracking-wider text-slate-400" scope="col">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedProducts.length > 0 ? (
                paginatedProducts.map((product) => {
                  const isEditing = editingId === product.id;

                  return (
                    <tr
                      key={product.id}
                      className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="p-4 font-medium">{product.product_name}</td>
                      
                      <td className="p-4 text-slate-400 hidden sm:table-cell">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editData.category}
                            onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                            className="w-full px-2 py-1 text-sm rounded bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
                            placeholder="Kategori"
                          />
                        ) : (
                          product.category || "—"
                        )}
                      </td>
                      
                      <td className="p-4 text-right">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editData.stock}
                            onChange={(e) => setEditData({ ...editData, stock: parseInt(e.target.value) || 0 })}
                            className="w-20 px-2 py-1 text-sm text-right rounded bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-indigo-500 ml-auto"
                          />
                        ) : (
                          <span className={`font-medium ${product.stock < 10 ? "text-amber-400" : "text-slate-200"}`}>
                            {product.stock}
                          </span>
                        )}
                      </td>
                      
                      <td className="p-4 text-right text-slate-200">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editData.price}
                            onChange={(e) => setEditData({ ...editData, price: parseInt(e.target.value) || 0 })}
                            className="w-28 px-2 py-1 text-sm text-right rounded bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-indigo-500 ml-auto"
                          />
                        ) : (
                          `Rp ${product.price?.toLocaleString() || 0}`
                        )}
                      </td>
                      
                      <td className="p-4 text-center">
                        {isEditing ? (
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleSaveEdit(product.id)}
                              disabled={saving}
                              className="p-1.5 rounded text-green-400 hover:bg-green-400/20 transition-colors disabled:opacity-50"
                              title="Simpan"
                            >
                              {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              disabled={saving}
                              className="p-1.5 rounded text-slate-400 hover:bg-slate-700 hover:text-white transition-colors disabled:opacity-50"
                              title="Batal"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleEditClick(product)}
                            className="p-1.5 inline-flex rounded text-slate-400 hover:text-indigo-400 hover:bg-indigo-900/30 transition-colors"
                            title="Edit Produk"
                          >
                            <Pencil size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">
                    Tidak ada produk yang cocok dengan pencarian "{searchQuery}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-800 bg-slate-900/50">
            <div className="text-sm text-slate-400">
              Menampilkan <span className="font-medium text-slate-200">{(currentPage - 1) * itemsPerPage + 1}</span> hingga <span className="font-medium text-slate-200">{Math.min(currentPage * itemsPerPage, sortedProducts.length)}</span> dari <span className="font-medium text-slate-200">{sortedProducts.length}</span> hasil
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label="Previous Page"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="flex items-center gap-1 px-2">
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === i + 1 
                        ? "bg-indigo-600 text-white" 
                        : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label="Next Page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
