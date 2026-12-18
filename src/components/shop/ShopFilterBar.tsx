"use client";

import React, { useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";

interface ShopFilterBarProps {
  currentCategory?: string;
  currentPrice?: string;
  currentSort?: string;
  currentSearch?: string;
}

export default function ShopFilterBar({
  currentCategory,
  currentPrice = "",
  currentSort = "featured",
  currentSearch,
}: ShopFilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams?.toString() || "");

    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    // Keep active category and search if present
    if (currentCategory && !params.has("category")) {
      params.set("category", currentCategory);
    }
    if (currentSearch && !params.has("search")) {
      params.set("search", currentSearch);
    }

    const queryString = params.toString();
    startTransition(() => {
      router.push(`/shop${queryString ? `?${queryString}` : ""}`);
    });
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-3 text-xs transition-opacity ${
        isPending ? "opacity-60 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Price Filter dropdown */}
      <div className="relative">
        <select
          value={currentPrice}
          onChange={(e) => handleFilterChange("price", e.target.value)}
          className="bg-white border border-[#D6D2CA] px-3 py-1.5 text-xs text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
          aria-label="Filter by Price"
        >
          <option value="">All Prices</option>
          <option value="under-5000">Under ₹5,000</option>
          <option value="5000-10000">₹5,000 - ₹10,000</option>
          <option value="above-10000">Above ₹10,000</option>
        </select>
      </div>

      {/* Sort Select */}
      <div className="relative">
        <select
          value={currentSort}
          onChange={(e) => handleFilterChange("sort", e.target.value)}
          className="bg-white border border-[#D6D2CA] px-3 py-1.5 text-xs text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
          aria-label="Sort silhouettes"
        >
          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="newest">Sort: Newest</option>
        </select>
      </div>
    </div>
  );
}
