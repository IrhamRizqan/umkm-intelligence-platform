"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BarChart3, Brain, TrendingUp, Package, Shield, Zap } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 text-white">
      <nav className="container mx-auto px-6 py-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold gradient-text">UMKM Intelligence</h1>
        <div className="flex gap-4">
          <Link href="/login" className="px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors">
            Sign In
          </Link>
          <Link href="/register" className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 transition-colors">
            Get Started
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center pt-20 pb-16"
        >
          <h2 className="text-6xl font-bold mb-6 leading-tight">
            Empower Your UMKM with<br />
            <span className="gradient-text">AI-Driven Insights</span>
          </h2>
          <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
            Transform your business data into actionable insights. Forecast demand,
            optimize stock, and grow your business with intelligent analytics.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/register"
              className="px-8 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 font-medium transition-colors"
            >
              Start Free Trial
            </Link>
            <Link
              href="#features"
              className="px-8 py-3 rounded-lg border border-slate-700 hover:bg-slate-800 font-medium transition-colors"
            >
              Learn More
            </Link>
          </div>
        </motion.div>

        <motion.div
          id="features"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 py-20"
        >
          <FeatureCard
            icon={<BarChart3 size={24} />}
            title="Advanced Analytics"
            description="Visualize your business performance with interactive charts and real-time metrics"
          />
          <FeatureCard
            icon={<Brain size={24} />}
            title="AI Consultation"
            description="Get intelligent business advice and strategy recommendations from our AI assistant"
          />
          <FeatureCard
            icon={<TrendingUp size={24} />}
            title="Stock Forecasting"
            description="Predict future demand using Prophet and machine learning algorithms"
          />
          <FeatureCard
            icon={<Package size={24} />}
            title="Inventory Management"
            description="Track stock levels, get low-stock alerts, and optimize your inventory"
          />
          <FeatureCard
            icon={<Shield size={24} />}
            title="Secure & Private"
            description="Enterprise-grade security with role-based access control"
          />
          <FeatureCard
            icon={<Zap size={24} />}
            title="Lightning Fast"
            description="Real-time data processing with responsive dashboard experience"
          />
        </motion.div>
      </main>

      <footer className="border-t border-slate-800 py-8">
        <div className="container mx-auto px-6 text-center text-slate-500">
          © 2026 UMKM Intelligence. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="glass rounded-2xl p-6 glow"
    >
      <div className="w-12 h-12 rounded-lg bg-indigo-600/20 flex items-center justify-center text-indigo-400 mb-4">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-slate-400">{description}</p>
    </motion.div>
  );
}
