"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  Search,
  Plus,
  Minus,
  Check,
  AlertCircle,
  X,
  Download,
  RefreshCw,
} from "lucide-react";
import { downloadCsv, isValidImageSrc } from "@/lib/format";

interface VariantRecord {
  id: string;
  size: string;
  color: string;
  sku: string;
  stock: number;
  product: {
    id: string;
    productCode?: string | null;
    name: string;
    slug: string;
    basePrice: number;
    isPublished?: boolean;
    images: { url: string }[];
  };
}

export default function AdminInventoryPage() {
  const [variants, setVariants] = useState<VariantRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "LOW" | "OUT">("ALL");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  const loadInventory = async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    try {
      const res = await fetch("/api/inventory", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setVariants(data.variants);
      } else {
        showToast("error", data.error || "Failed to load inventory.");
      }
    } catch {
      showToast("error", "Network error loading inventory.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadInventory(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStockUpdate = async (variantId: string, rawStock: number) => {
    const newStock = Math.max(0, Number.isNaN(rawStock) ? 0 : Math.floor(rawStock));
    const previous = variants;
    setSavingId(variantId);

    setVariants((prev) =>
      prev.map((v) => (v.id === variantId ? { ...v, stock: newStock } : v))
    );

    try {
      const res = await fetch("/api/inventory", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId, stock: newStock }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setVariants(previous);
        showToast("error", data?.error || "Failed to update stock.");
      } else {
        showToast("success", `Stock updated to ${newStock} pcs.`);
      }
    } catch {
      setVariants(previous);
      showToast("error", "Network error updating stock.");
    } finally {
      setSavingId(null);
    }
  };

  const filtered = variants.filter((v) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      v.product.name.toLowerCase().includes(q) ||
      (v.product.productCode || "").toLowerCase().includes(q) ||
      v.sku.toLowerCase().includes(q) ||
      v.size.toLowerCase().includes(q);

    if (filter === "LOW") return matchesSearch && v.stock > 0 && v.stock <= 5;
    if (filter === "OUT") return matchesSearch && v.stock === 0;
    return matchesSearch;
  });

  const handleExportCsv = () => {
    downloadCsv(
      `endi-inventory-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Product Code", "Product Name", "Size", "Color", "SKU", "Stock"],
      filtered.map((v) => [
        v.product.productCode || "",
        v.product.name,
        v.size,
        v.color,
        v.sku,
        v.stock,
      ])
    );
    showToast("success", `Exported ${filtered.length} inventory rows to CSV.`);
  };

  const lowStockCount = variants.filter(
    (v) => v.stock > 0 && v.stock <= 5
  ).length;
  const outOfStockCount = variants.filter((v) => v.stock === 0).length;

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[60] max-w-md px-4 py-3 border shadow-2xl flex items-center gap-3 text-xs ${
            toast.type === "success"
              ? "bg-[#141414] border-[#39FF14] text-[#39FF14]"
              : "bg-rose-950 border-rose-500 text-rose-200"
          }`}
        >
          {toast.type === "success" ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#2A2A2A] gap-4">
        <div>
          <span className="text-[10px] tracking-[0.3em] uppercase text-[#39FF14] font-bold block mb-1">
            STOCK CONTROLLER
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#F5F3EE]">
            Inventory & Size Reserves
          </h1>
          <p className="text-xs text-[#888888] mt-1">
            Manage real-time stock quantities by product code, SKU, or size variant.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="bg-[#1A1A1A] border border-amber-500/40 px-3 py-2 text-amber-400 font-semibold">
            {lowStockCount} Low Stock
          </div>
          <div className="bg-[#1A1A1A] border border-rose-500/40 px-3 py-2 text-rose-400 font-semibold">
            {outOfStockCount} Out of Stock
          </div>
          <button
            type="button"
            onClick={() => loadInventory()}
            disabled={isRefreshing}
            className="border border-[#333333] bg-[#1A1A1A] hover:border-[#F5F3EE] text-[#AAAAAA] hover:text-[#F5F3EE] px-3 py-2 uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            />
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="border border-[#39FF14]/50 bg-[#1A1A1A] hover:bg-[#39FF14] text-[#39FF14] hover:text-[#111111] px-3.5 py-2 font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="relative flex-1 min-w-[260px]">
          <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Product Code, SKU, silhouette name, or size..."
            className="w-full bg-[#111111] border border-[#333333] pl-9 pr-4 py-2 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilter("ALL")}
            className={`px-3 py-1.5 text-[10px] tracking-wider uppercase font-semibold border transition-colors cursor-pointer ${
              filter === "ALL"
                ? "bg-[#39FF14] text-[#111111] border-[#39FF14]"
                : "bg-[#111111] text-[#888888] border-[#333333]"
            }`}
          >
            ALL ({variants.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("LOW")}
            className={`px-3 py-1.5 text-[10px] tracking-wider uppercase font-semibold border transition-colors cursor-pointer ${
              filter === "LOW"
                ? "bg-[#39FF14] text-[#111111] border-[#39FF14]"
                : "bg-[#111111] text-[#888888] border-[#333333]"
            }`}
          >
            LOW ({lowStockCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("OUT")}
            className={`px-3 py-1.5 text-[10px] tracking-wider uppercase font-semibold border transition-colors cursor-pointer ${
              filter === "OUT"
                ? "bg-[#39FF14] text-[#111111] border-[#39FF14]"
                : "bg-[#111111] text-[#888888] border-[#333333]"
            }`}
          >
            OUT ({outOfStockCount})
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] overflow-hidden">
        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#2A2A2A] text-[#888888] text-[10px] tracking-wider uppercase bg-[#141414]">
                <th className="py-3 px-4">Preview</th>
                <th className="py-3 px-4">Product Code</th>
                <th className="py-3 px-4">Silhouette Name</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Available</th>
                <th className="py-3 px-4 text-right">Adjust Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242424]">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#777777]">
                    Loading stock metrics...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#777777]">
                    No variants matching filter.
                  </td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <tr
                    key={v.id}
                    className="hover:bg-[#202020] transition-colors"
                  >
                    <td className="py-3 px-4">
                      {isValidImageSrc(v.product.images[0]?.url) && (
                        <div className="relative w-10 h-14 bg-[#111111] border border-[#333333] overflow-hidden">
                          <Image
                            src={v.product.images[0].url}
                            alt={v.product.name}
                            fill
                            sizes="40px"
                            className="object-cover object-top"
                          />
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-[#39FF14] whitespace-nowrap">
                      {v.product.productCode || "—"}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-serif text-sm text-[#F5F3EE]">
                        {v.product.name}
                      </span>
                      <span className="block text-[10px] text-[#777777]">
                        {v.color}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-[#F5F3EE]">
                      {v.size}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-[#777777] whitespace-nowrap">
                      {v.sku}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`font-semibold font-mono text-sm ${
                          v.stock === 0
                            ? "text-rose-400"
                            : v.stock <= 5
                            ? "text-amber-400"
                            : "text-[#39FF14]"
                        }`}
                      >
                        {v.stock} pcs
                      </span>
                      {v.stock <= 5 && v.stock > 0 && (
                        <span className="block text-[9px] uppercase tracking-wider text-amber-500">
                          Low inventory
                        </span>
                      )}
                      {v.stock === 0 && (
                        <span className="block text-[9px] uppercase tracking-wider text-rose-500">
                          Sold out
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center border border-[#333333] bg-[#111111]">
                        <button
                          type="button"
                          onClick={() =>
                            handleStockUpdate(v.id, Math.max(0, v.stock - 1))
                          }
                          disabled={savingId === v.id}
                          className="px-2 py-1.5 text-[#888888] hover:text-[#F5F3EE] cursor-pointer"
                          title="Decrease 1"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          min="0"
                          value={v.stock}
                          onChange={(e) => {
                            const val = Math.max(
                              0,
                              parseInt(e.target.value || "0", 10)
                            );
                            setVariants((prev) =>
                              prev.map((item) =>
                                item.id === v.id
                                  ? { ...item, stock: val }
                                  : item
                              )
                            );
                          }}
                          onBlur={(e) =>
                            handleStockUpdate(
                              v.id,
                              parseInt(e.target.value || "0", 10)
                            )
                          }
                          className="w-14 bg-transparent text-center font-mono font-bold text-xs text-[#F5F3EE] focus:outline-none py-1 border-x border-[#222222]"
                          aria-label={`Stock for ${v.product.name} ${v.size}`}
                        />
                        <button
                          type="button"
                          onClick={() => handleStockUpdate(v.id, v.stock + 1)}
                          disabled={savingId === v.id}
                          className="px-2 py-1.5 text-[#888888] hover:text-[#F5F3EE] cursor-pointer"
                          title="Increase 1"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStockUpdate(v.id, v.stock + 5)}
                          disabled={savingId === v.id}
                          className="px-2 py-1.5 text-[10px] text-[#39FF14] hover:bg-[#222222] border-l border-[#333333] cursor-pointer font-bold"
                          title="Add 5 pieces"
                        >
                          +5
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
