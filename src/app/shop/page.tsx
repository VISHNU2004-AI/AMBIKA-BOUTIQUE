import React from "react";
import { getShopCatalogData } from "@/lib/catalog-cache";
import ProductCard from "@/components/products/ProductCard";
import ShopFilterBar from "@/components/shop/ShopFilterBar";
import Link from "next/link";
import { Filter, SlidersHorizontal, X } from "lucide-react";

export const revalidate = 60;

interface ShopPageProps {
  searchParams: Promise<{
    category?: string;
    collection?: string;
    sort?: string;
    search?: string;
    size?: string;
    price?: string;
  }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const categorySlug = params.category;
  const collectionSlug = params.collection;
  const sort = params.sort || "featured";
  const search = params.search;
  const size = params.size;
  const priceRange = params.price;

  const { products, categories, collections } = await getShopCatalogData({
    categorySlug,
    collectionSlug,
    sort,
    search,
    size,
    priceRange,
  });

  const hasActiveFilters = Boolean(
    categorySlug || collectionSlug || search || size || priceRange
  );

  return (
    <div className="bg-[#F5F3EE] min-h-screen py-10 px-4 sm:px-8 max-w-[1600px] mx-auto">
      {/* Editorial Header */}
      <div className="mb-10 pb-8 border-b border-[#D6D2CA]">
        <div className="flex items-center gap-2 text-[10px] tracking-[0.3em] uppercase text-[#777777] mb-2">
          <Link href="/" className="hover:underline">
            HOME
          </Link>
          <span>/</span>
          <span>SHOP ALL</span>
          {categorySlug && (
            <>
              <span>/</span>
              <span className="text-[#111111] font-semibold">
                {categories.find((c) => c.slug === categorySlug)?.name ||
                  categorySlug}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#111111] tracking-wide">
              {search
                ? `Search Results for "${search}"`
                : categories.find((c) => c.slug === categorySlug)?.name ||
                  "The Complete Wardrobe"}
            </h1>
            <p className="text-xs sm:text-sm text-[#666666] mt-2 font-light max-w-xl">
              {categories.find((c) => c.slug === categorySlug)?.description ||
                "Artisanal silk sets, tailored co-ords, and sculpted statement blouses crafted by master Indian ateliers."}
            </p>
          </div>

          <div className="text-xs tracking-[0.2em] uppercase text-[#777777]">
            SHOWING {products.length} {products.length === 1 ? "PIECE" : "PIECES"}
          </div>
        </div>
      </div>

      {/* Filter and Sort Toolbar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 bg-[#EAE7E0]/50 p-4 border border-[#D6D2CA]">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href="/shop"
            className={`px-3 py-1.5 uppercase tracking-wider text-[11px] font-medium border transition-colors ${
              !categorySlug
                ? "bg-[#111111] text-[#F5F3EE] border-[#111111]"
                : "bg-white text-[#555555] border-[#D6D2CA] hover:border-[#111111]"
            }`}
          >
            ALL ({products.length})
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}${sort ? `&sort=${sort}` : ""}`}
              className={`px-3 py-1.5 uppercase tracking-wider text-[11px] font-medium border transition-colors ${
                categorySlug === cat.slug
                  ? "bg-[#111111] text-[#F5F3EE] border-[#111111]"
                  : "bg-white text-[#555555] border-[#D6D2CA] hover:border-[#111111]"
              }`}
            >
              {cat.name} ({cat._count.products})
            </Link>
          ))}
        </div>

        {/* Filter / Sort Selects */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <ShopFilterBar
            currentCategory={categorySlug}
            currentPrice={priceRange}
            currentSort={sort}
            currentSearch={search}
          />

          {/* Clear Active Filters */}
          {hasActiveFilters && (
            <Link
              href="/shop"
              className="text-[11px] tracking-wider uppercase font-semibold text-rose-700 hover:underline flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>CLEAR</span>
            </Link>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="py-24 text-center border border-dashed border-[#D6D2CA] p-8">
          <p className="font-serif italic text-2xl text-[#777777] mb-3">
            No silhouettes match your selection
          </p>
          <p className="text-xs text-[#888888] tracking-wider uppercase mb-6">
            Try adjusting your category, price range, or search keyword.
          </p>
          <Link
            href="/shop"
            className="inline-block bg-[#111111] text-[#F5F3EE] px-8 py-3 text-xs tracking-[0.2em] uppercase font-semibold"
          >
            VIEW ALL PIECES
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
