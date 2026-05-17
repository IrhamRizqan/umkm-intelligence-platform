"use client";

import { useState } from "react";
import { useAuth } from "@/store/auth-context";
import { uploadsAPI } from "@/services/api";
import { motion } from "framer-motion";
import { UploadCloud, CheckCircle, AlertCircle, ArrowRight, RotateCcw } from "lucide-react";
import Link from "next/link";

export default function UploadPage() {
  const { user } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{ success?: string; error?: string }>({});

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setResult({});

    try {
      await uploadsAPI.upload(user?.id || "", file);
      setResult({ success: "Data penjualan berhasil diunggah." });
      setFile(null);
    } catch (error) {
      const err = error as { response?: { data?: { message?: string } } };
      setResult({ error: err.response?.data?.message || "Gagal mengunggah. Periksa kembali format file Anda." });
    } finally {
      setUploading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !uploading && file) {
      handleUpload();
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold gradient-text">Unggah Data Penjualan</h1>
        <p className="text-slate-400 mt-1">Impor riwayat penjualan dari file CSV atau Excel</p>
      </div>

      {!result.success ? (
        <div className="max-w-2xl">
          <div className="glass rounded-2xl p-6 lg:p-8">
            <h2 className="text-xl font-semibold mb-2">Pilih file untuk diunggah</h2>

            <div className="mb-6 p-4 rounded-xl bg-slate-800/50 border border-slate-700">
              <p className="text-sm text-slate-400 mb-2">Format yang diterima — CSV atau Excel (.csv, .xlsx):</p>
              <code className="block text-xs text-indigo-300 bg-slate-900/50 rounded-lg p-3 overflow-x-auto whitespace-pre font-mono">
date,product_name,quantity,revenue{'\n'}
2026-03-02,Oil Change,4,600000{'\n'}
2026-03-03,Brake Pad Replacement,2,700000{'\n'}
2026-03-04,Tire Change,3,900000
              </code>
            </div>

            <div
              className="border-2 border-dashed border-slate-600 hover:border-indigo-500 rounded-xl p-8 text-center transition-colors focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500"
              role="region"
              aria-label="Area unggah file"
            >
              <UploadCloud className="mx-auto mb-4 text-indigo-400" size={48} aria-hidden="true" />
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="sr-only"
                id="file-upload"
                aria-describedby="file-format-hint"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    document.getElementById("file-upload")?.click();
                  }
                }}
              >
                <UploadCloud size={20} aria-hidden="true" />
                Pilih File
              </label>
              <p id="file-format-hint" className="mt-3 text-sm text-slate-500">
                atau seret dan lepas file di sini
              </p>
              {file && (
                <div className="mt-4 p-3 rounded-lg bg-indigo-900/30 border border-indigo-800 inline-flex items-center gap-2">
                  <span className="text-indigo-300 text-sm font-medium">{file.name}</span>
                  <span className="text-indigo-400 text-xs">
                    ({(file.size / 1024).toFixed(1)} KB)
                  </span>
                </div>
              )}
            </div>

            {result.error && (
              <div
                className="mt-4 p-4 rounded-lg bg-red-900/30 border border-red-800 flex items-center gap-3"
                role="alert"
              >
                <AlertCircle className="text-red-400 flex-shrink-0" size={20} />
                <span className="text-red-200 text-sm">{result.error}</span>
              </div>
            )}

            <button
              onClick={handleUpload}
              onKeyDown={handleKeyDown}
              disabled={!file || uploading}
              className="mt-6 w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900"
              aria-busy={uploading}
            >
              {uploading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Mengunggah...
                </span>
              ) : (
                "Unggah Data Penjualan"
              )}
            </button>
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg"
        >
          <div className="glass rounded-2xl p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-green-600/20 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="text-green-400" size={32} aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">Berhasil Diunggah</h2>
            <p className="text-slate-400 mb-8">{result.success}</p>

            <div className="space-y-3">
              <Link
                href="/dashboard"
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900"
              >
                <ArrowRight size={18} aria-hidden="true" />
                Lihat Dashboard
              </Link>
              <Link
                href="/forecast"
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900"
              >
                <ArrowRight size={18} aria-hidden="true" />
                Buat Prediksi
              </Link>
              <button
                onClick={() => setResult({})}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-slate-400 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900"
              >
                <RotateCcw size={18} aria-hidden="true" />
                Unggah File Lain
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
