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
} from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Check existing session
  useEffect(() => {
    const auth = sessionStorage.getItem("endi_admin_auth");
    if (auth === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === "endi2026" || pinInput === "admin") {
      sessionStorage.setItem("endi_admin_auth", "true");
      setIsAuthenticated(true);
      setErrorMsg("");
    } else {
      setErrorMsg("Invalid administrative passkey. Please try again.");
    }
  };

  const handleLogout = () => {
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
              ENDI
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
              className="w-full bg-[#39FF14] text-[#111111] py-3.5 text-xs tracking-[0.2em] uppercase font-bold hover:bg-[#32e012] transition-colors"
            >
              AUTHORIZE ACCESS
            </button>

            <div className="bg-[#222222] p-3 text-[11px] text-[#777777] border border-[#333333] text-center">
              <span>Demo Passkey: </span>
              <code className="text-[#39FF14] font-bold">endi2026</code>
            </div>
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
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#111111] text-[#F5F3EE] flex flex-col md:flex-row">
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-[#161616] border-r border-[#2A2A2A] p-6 flex flex-col justify-between shrink-0">
        <div>
          {/* Brand Wordmark */}
          <div className="pb-6 border-b border-[#2A2A2A] mb-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-serif text-2xl tracking-[0.2em] text-[#F5F3EE] uppercase">
                  ENDI
                </span>
                <span className="block text-[8px] tracking-[0.35em] uppercase text-[#39FF14] font-bold">
                  ADMIN ATELIER
                </span>
              </div>
              <span className="w-2 h-2 rounded-full bg-[#39FF14]" />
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
            className="w-full flex items-center gap-2 text-rose-400 hover:text-rose-300 p-2 text-left"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock Admin Portal</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Content Body */}
      <main className="flex-1 p-6 sm:p-10 overflow-y-auto max-w-[1600px]">
        {children}
      </main>
    </div>
  );
}
