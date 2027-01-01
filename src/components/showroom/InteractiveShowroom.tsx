"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ShoppingBag,
  Heart,
  Eye,
  Check,
  Sparkles,
} from "lucide-react";
import { useCartWishlist } from "@/context/CartWishlistContext";
import NeonTicker from "@/components/NeonTicker";

export interface ShowroomProduct {
  id: string;
  productCode?: string | null;
  name: string;
  slug: string;
  headline?: string | null;
  description: string;
  basePrice: number;
  salePrice?: number | null;
  images: {
    id: string;
    url: string;
    alt?: string | null;
    isFront: boolean;
    isBack: boolean;
  }[];
  variants: {
    id: string;
    size: string;
    color: string;
    stock: number;
    sku: string;
  }[];
  category?: { name: string; slug: string } | null;
  collection?: { name: string; slug: string } | null;
}

interface InteractiveShowroomProps {
  products: ShowroomProduct[];
  tickerText?: string;
  tickerSpeed?: number;
  tickerActive?: boolean;
}

export default function InteractiveShowroom({
  products,
  tickerText,
  tickerSpeed = 35,
  tickerActive = true,
}: InteractiveShowroomProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewAngle, setViewAngle] = useState<"FRONT" | "BACK">("FRONT");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const { addToCart, toggleWishlist, isInWishlist } = useCartWishlist();
  const stageRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const safeIndex =
    products.length > 0 ? activeIndex % products.length : 0;
  const activeProduct = products[safeIndex] || products[0];

  // Set default size when active product changes
  useEffect(() => {
    if (activeProduct?.variants?.length > 0) {
      setSelectedSize(activeProduct.variants[0].size);
    }
    setViewAngle("FRONT");
    setIsQuickAddOpen(false);
  }, [safeIndex, activeProduct]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    };
  }, []);

  const triggerStepTransition = useCallback(() => {
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    setIsTransitioning(true);
    transitionTimerRef.current = setTimeout(() => {
      setIsTransitioning(false);
    }, 150);
  }, []);

  const handleNext = useCallback(() => {
    if (products.length <= 1) return;
    triggerStepTransition();
    setActiveIndex((prev) => (prev + 1) % products.length);
  }, [products.length, triggerStepTransition]);

  const handlePrev = useCallback(() => {
    if (products.length <= 1) return;
    triggerStepTransition();
    setActiveIndex((prev) => (prev - 1 + products.length) % products.length);
  }, [products.length, triggerStepTransition]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, handlePrev]);

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (diff > 50) {
      handleNext();
    } else if (diff < -50) {
      handlePrev();
    }
    touchStartX.current = null;
  };

  // Resolve front and back image urls
  const frontImage =
    activeProduct?.images.find((img) => img.isFront)?.url ||
    activeProduct?.images[0]?.url ||
    "/images/products/lilac-chanderi-front.jpg";

  const backImage =
    activeProduct?.images.find((img) => img.isBack)?.url ||
    activeProduct?.images[1]?.url ||
    null;

  const currentImageUrl =
    viewAngle === "BACK" && backImage ? backImage : frontImage;

  const activeVariant =
    activeProduct?.variants.find((v) => v.size === selectedSize) ||
    activeProduct?.variants[0];

  const handleQuickAdd = () => {
    if (!activeProduct || !activeVariant) return;
    addToCart({
      productId: activeProduct.id,
      productCode: activeProduct.productCode,
      productSlug: activeProduct.slug,
      productName: activeProduct.name,
      productImage: frontImage,
      variantId: activeVariant.id,
      size: activeVariant.size,
      color: activeVariant.color,
      unitPrice: activeProduct.salePrice || activeProduct.basePrice,
      quantity: 1,
      maxStock: activeVariant.stock,
    });
    setIsQuickAddOpen(false);
  };

  if (!products || products.length === 0) {
    return (
      <div className="py-24 text-center">
        <p className="font-serif text-2xl text-[#777777]">
          Curating showroom pieces...
        </p>
      </div>
    );
  }

  return (
    <section
      className="relative w-full bg-[#F5F3EE] overflow-hidden pt-3 sm:pt-4 pb-12 sm:pb-16 border-b border-[#D6D2CA]"
      aria-label="Interactive Fashion Showroom"
    >
      {/* Editorial Showroom Stage Header */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 mb-2 sm:mb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-[#39FF14]" />
          <span className="text-[11px] tracking-[0.25em] uppercase font-semibold text-[#111111]">
            LIVE INTERACTIVE SHOWROOM
          </span>
          <span className="hidden sm:inline text-xs text-[#888888]">/</span>
          <span className="hidden sm:inline text-xs tracking-wider uppercase text-[#777777]">
            AUTUMN ATELIER 2026
          </span>
        </div>

        {/* Counter and Look Indicator */}
        <div className="flex items-center gap-4 text-xs tracking-[0.2em] font-medium text-[#111111]">
          <span>
            LOOK {String(safeIndex + 1).padStart(2, "0")} /{" "}
            {String(products.length).padStart(2, "0")}
          </span>
          <div className="hidden sm:flex items-center gap-1.5">
            {products.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Go to look ${idx + 1}`}
                className={`h-1.5 transition-all duration-200 cursor-pointer ${
                  safeIndex === idx
                    ? "w-8 bg-[#111111]"
                    : "w-2 bg-[#D6D2CA] hover:bg-[#888888]"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main Mannequin Stage */}
      <div
        ref={stageRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full max-w-[1600px] mx-auto flex items-center justify-center select-none"
      >
        {/* Navigation Arrows */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous silhouette"
          className="absolute left-2 sm:left-6 lg:left-12 z-30 p-3 sm:p-4 rounded-full bg-[#F5F3EE]/95 border border-[#D6D2CA] text-[#111111] hover:bg-[#111111] hover:text-[#F5F3EE] hover:border-[#111111] transition-colors shadow-md group focus:outline-none cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[1.5]" />
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next silhouette"
          className="absolute right-2 sm:right-6 lg:right-12 z-30 p-3 sm:p-4 rounded-full bg-[#F5F3EE]/95 border border-[#D6D2CA] text-[#111111] hover:bg-[#111111] hover:text-[#F5F3EE] hover:border-[#111111] transition-colors shadow-md group focus:outline-none cursor-pointer"
        >
          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[1.5]" />
        </button>

        {/* Mannequin Stage Layout: Surrounding mannequins + Centered Active Mannequin */}
        <div className="w-full flex items-center justify-center gap-4 sm:gap-10 lg:gap-16 px-4">
          
          {/* Previous Mannequin (Visible on Desktop & Tablet) */}
          {products.length > 1 && (
            <div
              onClick={handlePrev}
              className="hidden md:flex flex-col items-center cursor-pointer transition-opacity duration-200 scale-75 opacity-35 hover:opacity-65 max-w-[200px] lg:max-w-[260px] shrink-0"
              title="Click to view previous silhouette"
            >
              <div className="relative w-44 sm:w-52 lg:w-60 h-[clamp(210px,calc(100svh-310px),420px)]">
                <Image
                  src={
                    products[(safeIndex - 1 + products.length) % products.length]
                      .images[0]?.url || frontImage
                  }
                  alt="Previous mannequin look"
                  fill
                  sizes="(max-width: 1024px) 200px, 240px"
                  className="object-contain object-bottom"
                />
              </div>
              <p className="mt-2 text-[10px] tracking-[0.2em] uppercase text-[#777777] line-clamp-1 text-center font-medium">
                {
                  products[(safeIndex - 1 + products.length) % products.length]
                    .name
                }
              </p>
            </div>
          )}

          {/* ACTIVE CENTERED MANNEQUIN */}
          <div className="relative flex flex-col items-center z-20 max-w-[340px] sm:max-w-[420px] lg:max-w-[460px] w-full">
            {/* Mannequin Display Stage Grounding */}
            <div className="relative w-full h-[clamp(290px,calc(100svh-240px),540px)] flex items-center justify-center">
              {/* Product Wishlist Quick Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWishlist(activeProduct.id);
                }}
                className={`absolute top-2 right-2 sm:top-3 sm:right-3 z-20 p-2 sm:p-2.5 rounded-full border transition-colors cursor-pointer ${
                  isInWishlist(activeProduct.id)
                    ? "bg-[#111111] text-[#39FF14] border-[#111111]"
                    : "bg-[#F5F3EE]/95 text-[#111111] border-[#D6D2CA] hover:border-[#111111]"
                }`}
                aria-label="Save to wishlist"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isInWishlist(activeProduct.id) ? "fill-[#39FF14]" : ""
                  }`}
                />
              </button>

              {/* High-Resolution Mannequin Image */}
              <div className="relative w-full h-full">
                <Image
                  src={currentImageUrl}
                  alt={`${activeProduct.name} - ${viewAngle} View on Mannequin`}
                  fill
                  priority
                  sizes="(max-width: 640px) 340px, (max-width: 1024px) 420px, 460px"
                  className={`object-contain object-bottom transition-opacity duration-150 ${
                    isTransitioning ? "opacity-60" : "opacity-100"
                  }`}
                />
              </div>
            </div>

            {/* FRONT | BACK Segmented Viewing Control */}
            <div className="mt-2.5 sm:mt-3 flex items-center bg-[#EAE7E0] border border-[#D6D2CA] p-1 rounded-none shadow-sm">
              <button
                type="button"
                onClick={() => setViewAngle("FRONT")}
                className={`px-6 py-1.5 text-xs tracking-[0.2em] uppercase font-semibold transition-colors cursor-pointer ${
                  viewAngle === "FRONT"
                    ? "bg-[#111111] text-[#F5F3EE] shadow-sm"
                    : "text-[#555555] hover:text-[#111111]"
                }`}
              >
                FRONT
              </button>
              <button
                type="button"
                onClick={() => {
                  if (backImage) {
                    setViewAngle("BACK");
                  }
                }}
                disabled={!backImage}
                className={`px-6 py-1.5 text-xs tracking-[0.2em] uppercase font-semibold transition-colors cursor-pointer ${
                  viewAngle === "BACK"
                    ? "bg-[#111111] text-[#F5F3EE] shadow-sm"
                    : "text-[#555555] hover:text-[#111111]"
                } ${!backImage ? "opacity-30 cursor-not-allowed" : ""}`}
              >
                BACK
              </button>
            </div>
          </div>

          {/* Next Mannequin (Visible on Desktop & Tablet) */}
          {products.length > 1 && (
            <div
              onClick={handleNext}
              className="hidden md:flex flex-col items-center cursor-pointer transition-opacity duration-200 scale-75 opacity-35 hover:opacity-65 max-w-[200px] lg:max-w-[260px] shrink-0"
              title="Click to view next silhouette"
            >
              <div className="relative w-44 sm:w-52 lg:w-60 h-[clamp(210px,calc(100svh-310px),420px)]">
                <Image
                  src={
                    products[(safeIndex + 1) % products.length].images[0]
                      ?.url || frontImage
                  }
                  alt="Next mannequin look"
                  fill
                  sizes="(max-width: 1024px) 200px, 240px"
                  className="object-contain object-bottom"
                />
              </div>
              <p className="mt-2 text-[10px] tracking-[0.2em] uppercase text-[#777777] line-clamp-1 text-center font-medium">
                {products[(safeIndex + 1) % products.length].name}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Product Information Editorial Card (Below the Selected Mannequin) */}
      <div className="max-w-2xl mx-auto px-4 text-center mt-4 sm:mt-5">
        {/* Category & Collection Tag */}
        <div className="flex items-center justify-center gap-2 mb-2 text-[10px] tracking-[0.3em] uppercase text-[#777777]">
          {activeProduct.category && <span>{activeProduct.category.name}</span>}
          {activeProduct.collection && (
            <>
              <span>•</span>
              <span>{activeProduct.collection.name}</span>
            </>
          )}
        </div>

        {/* Product Title */}
        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal text-[#111111] tracking-wide leading-tight">
          {activeProduct.name}
        </h2>

        {/* Price & Discount */}
        <div className="mt-3 flex items-center justify-center gap-3">
          <span className="text-xl sm:text-2xl font-serif font-semibold text-[#111111]">
            ₹
            {(activeProduct.salePrice || activeProduct.basePrice).toLocaleString(
              "en-IN"
            )}
          </span>
          {activeProduct.salePrice && (
            <>
              <span className="text-sm text-[#888888] line-through font-light">
                ₹{activeProduct.basePrice.toLocaleString("en-IN")}
              </span>
              <span className="text-[10px] tracking-wider uppercase font-semibold bg-[#111111] text-[#39FF14] px-2 py-0.5">
                {Math.round(
                  ((activeProduct.basePrice - activeProduct.salePrice) /
                    activeProduct.basePrice) *
                    100
                )}
                % OFF
              </span>
            </>
          )}
        </div>

        {/* Editorial Headline / Description */}
        <p className="text-xs sm:text-sm text-[#555555] font-light mt-3 max-w-xl mx-auto leading-relaxed">
          {activeProduct.headline || activeProduct.description.slice(0, 160) + "..."}
        </p>

        {/* Availability / In-Stock Indicator */}
        <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-[#555555]">
          <span className="w-2 h-2 rounded-full bg-[#39FF14]" />
          <span>In Stock • Ready for Atelier Dispatch</span>
        </div>

        {/* Interactive Action Controls */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href={`/products/${activeProduct.slug}`}
            className="w-full sm:w-auto min-w-[200px] border border-[#111111] bg-transparent text-[#111111] px-8 py-3.5 text-xs tracking-[0.25em] uppercase font-semibold hover:bg-[#111111] hover:text-[#F5F3EE] transition-colors flex items-center justify-center gap-2 group"
          >
            <span>VIEW SILHOUETTE</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>

          {/* Quick Add with Size Selector Toggle */}
          <div className="relative w-full sm:w-auto">
            {!isQuickAddOpen ? (
              <button
                type="button"
                onClick={() => setIsQuickAddOpen(true)}
                className="w-full sm:w-auto min-w-[200px] bg-[#111111] text-[#F5F3EE] px-8 py-3.5 text-xs tracking-[0.25em] uppercase font-semibold hover:bg-[#333333] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>QUICK ADD TO BAG</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-[#EAE7E0] border border-[#111111] p-1.5 shadow-lg">
                <span className="text-[10px] tracking-wider uppercase font-semibold px-2 text-[#555555]">
                  SIZE:
                </span>
                <div className="flex gap-1">
                  {activeProduct.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedSize(v.size)}
                      disabled={v.stock <= 0}
                      className={`w-7 h-7 text-xs font-semibold flex items-center justify-center border transition-colors cursor-pointer ${
                        selectedSize === v.size
                          ? "bg-[#111111] text-[#F5F3EE] border-[#111111]"
                          : "bg-white text-[#111111] border-[#D6D2CA] hover:border-[#111111]"
                      } ${v.stock <= 0 ? "opacity-30 line-through cursor-not-allowed" : ""}`}
                    >
                      {v.size}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className="bg-[#111111] text-[#39FF14] px-3 py-1.5 text-xs tracking-wider uppercase font-bold hover:bg-black transition-colors ml-1 cursor-pointer"
                >
                  CONFIRM
                </button>
                <button
                  type="button"
                  onClick={() => setIsQuickAddOpen(false)}
                  className="text-xs text-[#666666] hover:text-[#111111] px-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Continuous Neon-Green Horizontal Ticker at the bottom of the showroom */}
      {tickerActive && (
        <div className="mt-14">
          <NeonTicker text={tickerText} speed={tickerSpeed} />
        </div>
      )}
    </section>
  );
}
