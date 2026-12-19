"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Shirt,
  Sparkles,
  ShoppingBag,
  Layers,
  Settings,
  ExternalLink,
  Lock,
  LogOut,
  ShieldAlert,
  Menu,
  X,
  Database,
  AlertTriangle,
  Tag,
} from "lucide-react";

interface HealthStatus {
  isVercel: boolean;
  isEphemeralVercelDb: boolean;
  storageMode: "cloudinary" | "inline" | "local";
  productCount: number;
  orderCount: number;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [health, setHealth] = useState<HealthStatus | null>(null);

  // Check existing session
  useEffect(() => {
    const auth =
      sessionStorage.getItem("ambica_admin_auth") ||
      sessionStorage.getItem("endi_admin_auth");
    if (auth === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetch("/api/admin/health", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data?.success) setHealth(data);
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === "Vishnu2004") {
      sessionStorage.setItem("endi_admin_auth", "true");
      setIsAuthenticated(true);
      setErrorMsg("");
    } else {
      setErrorMsg("Invalid administrative passkey. Please try again.");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("ambica_admin_auth");
    sessionStorage.removeItem("endi_admin_auth");
    setIsAuthenticated(false);
  };

  // If not authenticated, render Staff Security Gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#111111] text-[#F5F3EE] flex items-center justify-center p-4">
        <div className="bg-[#1A1A1A] border border-[#333333] p-8 sm:p-10 max-w-md w-full shadow-2xl">
          <div className="text-center mb-8">
            <span className="font-serif text-3xl tracking-[0.25em] text-[#F5F3EE] uppercase block">
              ENDI CLOTHING
            </span>
            <span className="text-[9px] tracking-[0.4em] uppercase text-[#39FF14] font-bold block mt-1">
              ATELIER PORTAL ACCESS
            </span>
            <p className="text-xs text-[#888888] mt-3">
              Protected administrative control system for store managers, creative directors, and inventory controllers.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[10px] tracking-widest uppercase font-semibold text-[#AAAAAA] mb-1.5">
                Staff Passkey / Security PIN
              </label>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter passkey..."
                autoFocus
                className="w-full bg-[#111111] border border-[#333333] p-3 text-sm text-center tracking-widest text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-400 text-center">{errorMsg}</p>
            )}

            <button
              type="submit"
              className="w-full bg-[#39FF14] text-[#111111] py-3.5 text-xs tracking-[0.2em] uppercase font-bold hover:bg-[#32e012] transition-colors cursor-pointer"
            >
              AUTHORIZE ACCESS
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#333333] text-center">
            <Link
              href="/"
              className="text-xs text-[#888888] hover:text-[#F5F3EE] underline tracking-wider uppercase"
            >
              ← Return to Public Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { label: "Overview", href: "/admin", icon: LayoutDashboard },
    { label: "Products", href: "/admin/products", icon: Shirt },
    { label: "Showroom Manager", href: "/admin/showroom", icon: Sparkles },
    { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
    { label: "Inventory", href: "/admin/inventory", icon: Layers },
    { label: "Coupons", href: "/admin/coupons", icon: Tag },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ];

  const SidebarContent = () => (
    <>
      <div>
        {/* Brand Wordmark */}
        <div className="pb-6 border-b border-[#2A2A2A] mb-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-serif text-2xl tracking-[0.2em] text-[#F5F3EE] uppercase">
                ENDI CLOTHING
              </span>
              <span className="block text-[8px] tracking-[0.35em] uppercase text-[#39FF14] font-bold">
                ADMIN ATELIER
              </span>
            </div>
            <span className="w-2 h-2 rounded-full bg-[#39FF14]" title="Authenticated" />
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5 text-xs font-medium">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-3 tracking-wider uppercase transition-colors ${
                  isActive
                    ? "bg-[#222222] text-[#39FF14] font-bold border-l-2 border-[#39FF14]"
                    : "text-[#888888] hover:text-[#F5F3EE] hover:bg-[#1E1E1E]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer Controls */}
      <div className="pt-6 border-t border-[#2A2A2A] space-y-3 text-xs">
        {health && (
          <div className="bg-[#111111] border border-[#2A2A2A] p-3 space-y-1 text-[10px]">
            <div className="flex items-center justify-between text-[#888888]">
              <span className="flex items-center gap-1.5 uppercase tracking-wider font-semibold">
                <Database className="w-3 h-3 text-[#39FF14]" />
                <span>Environment</span>
              </span>
              <span
                className={
                  health.isEphemeralVercelDb
                    ? "text-amber-400 font-bold"
                    : "text-[#39FF14] font-bold"
                }
              >
                {health.isEphemeralVercelDb ? "DEMO (/tmp)" : "PERSISTENT"}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#666666]">
              <span>Media Mode:</span>
              <span className="uppercase font-mono text-[#AAAAAA]">
                {health.storageMode}
              </span>
            </div>
          </div>
        )}

        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between text-[#888888] hover:text-[#F5F3EE] p-2 hover:bg-[#1E1E1E] transition-colors"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Public Store</span>
          </span>
          <span className="text-[10px] text-[#39FF14]">Live</span>
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 text-rose-400 hover:text-rose-300 p-2 text-left cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Lock Admin Portal</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#111111] text-[#F5F3EE] flex flex-col md:flex-row">
      {/* Mobile Header Bar */}
      <div className="md:hidden bg-[#161616] border-b border-[#2A2A2A] px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div>
          <span className="font-serif text-xl tracking-[0.2em] text-[#F5F3EE] uppercase">
            ENDI CLOTHING
          </span>
          <span className="block text-[8px] tracking-[0.35em] uppercase text-[#39FF14] font-bold">
            ADMIN ATELIER
          </span>
        </div>
        <button
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
          className="p-2 border border-[#333333] text-[#F5F3EE]"
          aria-label="Toggle admin menu"
        >
          {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="md:hidden bg-[#161616] border-b border-[#2A2A2A] p-5 space-y-6">
          <SidebarContent />
        </div>
      )}

      {/* Desktop Admin Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#161616] border-r border-[#2A2A2A] p-6 flex-col justify-between shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Main Admin Content Body */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 overflow-y-auto max-w-[1600px]">
        {health?.isEphemeralVercelDb && (
          <div className="mb-6 bg-amber-950/40 border border-amber-500/40 p-4 text-xs text-amber-200 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold uppercase tracking-wider text-amber-300 text-[11px]">
                Temporary Vercel SQLite Mode Active
              </p>
              <p className="text-amber-100/80 leading-relaxed">
                This deployment is using an ephemeral <code className="text-white">/tmp/dev.db</code> SQLite copy because no external database is connected. Changes made in Admin are temporary per serverless container. Connect a persistent PostgreSQL database (e.g. Neon / Vercel Postgres) and Cloudinary for permanent live updates across all visitors.
              </p>
            </div>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
