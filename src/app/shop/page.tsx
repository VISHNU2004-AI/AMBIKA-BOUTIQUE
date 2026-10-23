import React from "react";
import prisma from "@/lib/prisma";
import ProductCard from "@/components/products/ProductCard";
import Link from "next/link";
import { Filter, SlidersHorizontal, X } from "lucide-react";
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

  // Build Prisma where query
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = {
    isPublished: true,
  };

  if (categorySlug) {
    where.category = { slug: categorySlug };
  }

  if (collectionSlug) {
    where.collection = { slug: collectionSlug };
  }

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
      { headline: { contains: search } },
    ];
  }

  if (size) {
    where.variants = {
      some: {
        size: size,
        stock: { gt: 0 },
      },
    };
  }

  if (priceRange === "under-5000") {
    where.basePrice = { lte: 5000 };
  } else if (priceRange === "5000-10000") {
    where.basePrice = { gte: 5000, lte: 10000 };
  } else if (priceRange === "above-10000") {
    where.basePrice = { gte: 10000 };
  }

  // Determine Order By
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let orderBy: any = { createdAt: "desc" };
  if (sort === "price-asc") {
    orderBy = { basePrice: "asc" };
  } else if (sort === "price-desc") {
    orderBy = { basePrice: "desc" };
  } else if (sort === "featured") {
    orderBy = [{ isFeatured: "desc" }, { showroomOrder: "asc" }];
  }

  const [products, categories, collections] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      include: {
        images: { orderBy: { displayOrder: "asc" } },
        variants: { orderBy: { size: "asc" } },
        category: true,
        collection: true,
      },
    }),
    prisma.category.findMany({
      include: {
        _count: { select: { products: true } },
      },
    }),
    prisma.collection.findMany({
      where: { isPublished: true },
    }),
  ]);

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
              {search ? `Search Results for "${search}"` : "The Complete Wardrobe"}
            </h1>
            <p className="text-xs sm:text-sm text-[#666666] mt-2 font-light max-w-xl">
              Artisanal silk sets, tailored co-ords, and sculpted statement blouses crafted by master Indian ateliers.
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
          {/* Price Filter dropdown */}
          <form method="GET" action="/shop" className="flex items-center gap-2">
            {categorySlug && (
              <input type="hidden" name="category" value={categorySlug} />
            )}
            {search && <input type="hidden" name="search" value={search} />}

            <select
              name="price"
              defaultValue={priceRange || ""}
              // @ts-expect-error form submission on change
              onChange="this.form.submit()"
              className="bg-white border border-[#D6D2CA] px-3 py-1.5 text-xs text-[#111111] focus:outline-none"
            >
              <option value="">All Prices</option>
              <option value="under-5000">Under ₹5,000</option>
              <option value="5000-10000">₹5,000 - ₹10,000</option>
              <option value="above-10000">Above ₹10,000</option>
            </select>

            {/* Sort Select */}
            <select
              name="sort"
              defaultValue={sort}
              // @ts-expect-error form submission on change
              onChange="this.form.submit()"
              className="bg-white border border-[#D6D2CA] px-3 py-1.5 text-xs text-[#111111] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Sort: Newest</option>
            </select>

            <noscript>
              <button
                type="submit"
                className="bg-[#111111] text-white px-3 py-1.5 text-xs"
              >
                Apply
              </button>
            </noscript>
          </form>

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
