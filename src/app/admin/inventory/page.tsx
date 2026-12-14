"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Layers, Search, AlertTriangle, Plus, Minus, Check } from "lucide-react";

interface VariantRecord {
  id: string;
  size: string;
  color: string;
  sku: string;
  stock: number;
  product: {
    id: string;
    name: string;
    slug: string;
    basePrice: number;
    images: { url: string }[];
  };
}

export default function AdminInventoryPage() {
  const [variants, setVariants] = useState<VariantRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "LOW" | "OUT">("ALL");

  const loadInventory = async () => {
    try {
      const res = await fetch("/api/inventory", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setVariants(data.variants);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleStockUpdate = async (variantId: string, newStock: number) => {
    try {
      // optimistic update
      setVariants((prev) =>
        prev.map((v) => (v.id === variantId ? { ...v, stock: newStock } : v))
      );

      await fetch("/api/inventory", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId, stock: newStock }),
      });
    } catch (e) {
      console.error(e);
      loadInventory();
    }
  };

  const filtered = variants.filter((v) => {
    const matchesSearch =
      v.product.name.toLowerCase().includes(search.toLowerCase()) ||
      v.sku.toLowerCase().includes(search.toLowerCase()) ||
      v.size.toLowerCase().includes(search.toLowerCase());

    if (filter === "LOW") return matchesSearch && v.stock > 0 && v.stock <= 5;
    if (filter === "OUT") return matchesSearch && v.stock === 0;
    return matchesSearch;
  });

  const lowStockCount = variants.filter((v) => v.stock > 0 && v.stock <= 5).length;
  const outOfStockCount = variants.filter((v) => v.stock === 0).length;

  return (
    <div className="space-y-8">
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
            Manage real-time stock quantities across all size variants and monitor replenishment alerts.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="bg-[#1A1A1A] border border-[#2A2A2A] px-3.5 py-2 text-amber-400 font-semibold">
            {lowStockCount} Low Stock
          </div>
          <div className="bg-[#1A1A1A] border border-[#2A2A2A] px-3.5 py-2 text-rose-400 font-semibold">
            {outOfStockCount} Out of Stock
          </div>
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
            placeholder="Search by SKU, silhouette, or size..."
            className="w-full bg-[#111111] border border-[#333333] pl-9 pr-4 py-2 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setFilter("ALL")}
            className={`px-3 py-1.5 text-[10px] tracking-wider uppercase font-semibold border transition-colors ${
              filter === "ALL"
                ? "bg-[#39FF14] text-[#111111] border-[#39FF14]"
                : "bg-[#111111] text-[#888888] border-[#333333]"
            }`}
          >
            ALL VARIANTS ({variants.length})
          </button>
          <button
            onClick={() => setFilter("LOW")}
            className={`px-3 py-1.5 text-[10px] tracking-wider uppercase font-semibold border transition-colors ${
              filter === "LOW"
                ? "bg-[#39FF14] text-[#111111] border-[#39FF14]"
                : "bg-[#111111] text-[#888888] border-[#333333]"
            }`}
          >
            LOW STOCK ({lowStockCount})
          </button>
          <button
            onClick={() => setFilter("OUT")}
            className={`px-3 py-1.5 text-[10px] tracking-wider uppercase font-semibold border transition-colors ${
              filter === "OUT"
                ? "bg-[#39FF14] text-[#111111] border-[#39FF14]"
                : "bg-[#111111] text-[#888888] border-[#333333]"
            }`}
          >
            OUT OF STOCK ({outOfStockCount})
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
                <th className="py-3 px-4">Silhouette Name</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Color</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Available Stock</th>
                <th className="py-3 px-4 text-right">Quick Restock</th>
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
                  <tr key={v.id} className="hover:bg-[#202020] transition-colors">
                    <td className="py-3 px-4">
                      {v.product.images[0]?.url && (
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
                    <td className="py-3 px-4 font-serif text-sm text-[#F5F3EE]">
                      {v.product.name}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#F5F3EE]">
                      {v.size}
                    </td>
                    <td className="py-3 px-4 text-[#AAAAAA]">
                      {v.color}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-[#777777]">
                      {v.sku}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-semibold font-mono text-sm ${
                          v.stock === 0
                            ? "text-rose-400"
                            : v.stock <= 5
                            ? "text-amber-400"
                            : "text-[#39FF14]"
                        }`}
                      >
                        {v.stock} pieces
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
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center border border-[#333333] bg-[#111111]">
                        <button
                          onClick={() =>
                            handleStockUpdate(v.id, Math.max(0, v.stock - 1))
                          }
                          className="px-2 py-1 text-[#888888] hover:text-[#F5F3EE]"
                          title="Decrease 1"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 py-1 font-mono font-bold text-xs">
                          {v.stock}
                        </span>
                        <button
                          onClick={() => handleStockUpdate(v.id, v.stock + 1)}
                          className="px-2 py-1 text-[#888888] hover:text-[#F5F3EE]"
                          title="Increase 1"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleStockUpdate(v.id, v.stock + 5)}
                          className="px-2 py-1 text-[10px] text-[#39FF14] hover:bg-[#222222] border-l border-[#333333]"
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
