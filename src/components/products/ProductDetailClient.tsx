"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  ShoppingBag,
  Ruler,
  Check,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Maximize2,
  ZoomIn,
  X,
} from "lucide-react";
import { useCartWishlist } from "@/context/CartWishlistContext";
import { trackViewItem } from "@/lib/gtm";
import ProductCard from "./ProductCard";

export interface FullProduct {
  id: string;
  productCode?: string | null;
  name: string;
  slug: string;
  headline?: string | null;
  description: string;
  fabricCare?: string | null;
  details?: string | null;
  basePrice: number;
  salePrice?: number | null;
  category?: { name: string; slug: string } | null;
  collection?: { name: string; slug: string } | null;
  images: {
    id: string;
    url: string;
    alt?: string | null;
    isFront: boolean;
    isBack: boolean;
    displayOrder: number;
  }[];
  variants: {
    id: string;
    size: string;
    color: string;
    colorHex?: string | null;
    stock: number;
    sku: string;
  }[];
}

interface ProductDetailClientProps {
  product: FullProduct;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  relatedProducts: any[];
}

export default function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isInWishlist } = useCartWishlist();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>(
    product.variants.find((v) => v.stock > 0)?.size || product.variants[0]?.size || "S"
  );
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [activeAccordion, setActiveAccordion] = useState<
    "fabric" | "silhouette" | "shipping" | null
  >("fabric");

  const inWishlist = isInWishlist(product.id);

  // Active Variant
  const activeVariant =
    product.variants.find((v) => v.size === selectedSize) ||
    product.variants[0];

  const currentStock = activeVariant ? activeVariant.stock : 0;

  // Track recently viewed products in localStorage & push GTM view_item event
  useEffect(() => {
    try {
      const stored =
        localStorage.getItem("ambica_recently_viewed") ||
        localStorage.getItem("endi_recently_viewed");
      const list = stored ? JSON.parse(stored) : [];
      const updated = [
        product.id,
        ...list.filter((id: string) => id !== product.id),
      ].slice(0, 8);
      localStorage.setItem("ambica_recently_viewed", JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }

    trackViewItem({
      id: product.productCode || product.id,
      name: product.name,
      price: product.salePrice || product.basePrice,
      category: product.category?.name,
    });
  }, [
    product.id,
    product.productCode,
    product.name,
    product.salePrice,
    product.basePrice,
    product.category?.name,
  ]);

  const handleAddToCart = () => {
    if (!activeVariant || currentStock <= 0) return;

    addToCart({
      productId: product.id,
      productCode: product.productCode,
      productSlug: product.slug,
      productName: product.name,
      productImage: product.images[0]?.url || "/images/products/lilac-chanderi-front.jpg",
      variantId: activeVariant.id,
      size: activeVariant.size,
      color: activeVariant.color,
      unitPrice: product.salePrice || product.basePrice,
      quantity,
      maxStock: activeVariant.stock,
    });
  };

  const handleBuyNow = () => {
    if (!activeVariant || currentStock <= 0) return;
    addToCart(
      {
        productId: product.id,
        productCode: product.productCode,
        productSlug: product.slug,
        productName: product.name,
        productImage:
          product.images[0]?.url || "/images/products/lilac-chanderi-front.jpg",
        variantId: activeVariant.id,
        size: activeVariant.size,
        color: activeVariant.color,
        unitPrice: product.salePrice || product.basePrice,
        quantity,
        maxStock: activeVariant.stock,
      },
      { openDrawer: false }
    );
    router.push("/checkout");
  };

  const discountPercent = product.salePrice
    ? Math.round(
        ((product.basePrice - product.salePrice) / product.basePrice) * 100
      )
    : 0;

  return (
    <div className="bg-[#F5F3EE] min-h-screen py-8 px-4 sm:px-8 max-w-[1600px] mx-auto">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-[10px] tracking-[0.25em] uppercase text-[#777777] mb-8 pb-4 border-b border-[#D6D2CA]">
        <Link href="/" className="hover:underline">
          HOME
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:underline">
          SHOP
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="hover:underline"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#111111] font-semibold">{product.name}</span>
      </nav>

      {/* Main Two-Column Editorial Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        
        {/* Left Column: Editorial Image Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4 items-start lg:sticky lg:top-24">
          {/* Thumbnails list */}
          <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto shrink-0 pb-2 md:pb-0">
            {product.images.map((img, idx) => (
              <button
                key={img.id}
                onClick={() => setActiveImageIndex(idx)}
                className={`relative w-20 aspect-[3/4] bg-[#EAE7E0] border transition-all shrink-0 ${
                  activeImageIndex === idx
                    ? "border-[#111111] ring-1 ring-[#111111]"
                    : "border-[#D6D2CA] opacity-70 hover:opacity-100"
                }`}
                aria-label={`View image ${idx + 1}`}
              >
                <Image
                  src={img.url}
                  alt={img.alt || product.name}
                  fill
                  sizes="80px"
                  className="object-contain object-center p-0.5"
                />
                {img.isFront && (
                  <span className="absolute bottom-1 left-1 bg-[#111111] text-[#F5F3EE] text-[8px] font-bold px-1 uppercase">
                    FRONT
                  </span>
                )}
                {img.isBack && (
                  <span className="absolute bottom-1 left-1 bg-[#111111] text-[#F5F3EE] text-[8px] font-bold px-1 uppercase">
                    BACK
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Primary Viewport Image: 100% Uncropped Full Size */}
          <div 
            onClick={() => setIsLightboxOpen(true)}
            className="relative aspect-[3/4] flex-1 w-full bg-[#EAE7E0] border border-[#D6D2CA] overflow-hidden group shadow-xs cursor-zoom-in"
          >
            <Image
              src={
                product.images[activeImageIndex]?.url ||
                product.images[0]?.url ||
                "/images/products/lilac-chanderi-front.jpg"
              }
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            />

            {/* Front / Back Toggle Buttons on Image */}
            <div className="absolute top-4 left-4 flex gap-2 z-10" onClick={(e) => e.stopPropagation()}>
              {product.images.find((img) => img.isFront) && (
                <button
                  onClick={() => {
                    const frontIdx = product.images.findIndex((img) => img.isFront);
                    if (frontIdx > -1) setActiveImageIndex(frontIdx);
                  }}
                  className={`px-3 py-1 text-[10px] tracking-widest uppercase font-bold border transition-all shadow-xs ${
                    product.images[activeImageIndex]?.isFront
                      ? "bg-[#111111] text-[#F5F3EE] border-[#111111]"
                      : "bg-[#F5F3EE]/80 text-[#111111] border-[#D6D2CA] backdrop-blur-xs hover:border-[#111111]"
                  }`}
                >
                  FRONT VIEW
                </button>
              )}
              {product.images.find((img) => img.isBack) && (
                <button
                  onClick={() => {
                    const backIdx = product.images.findIndex((img) => img.isBack);
                    if (backIdx > -1) setActiveImageIndex(backIdx);
                  }}
                  className={`px-3 py-1 text-[10px] tracking-widest uppercase font-bold border transition-all shadow-xs ${
                    product.images[activeImageIndex]?.isBack
                      ? "bg-[#111111] text-[#F5F3EE] border-[#111111]"
                      : "bg-[#F5F3EE]/80 text-[#111111] border-[#D6D2CA] backdrop-blur-xs hover:border-[#111111]"
                  }`}
                >
                  BACK VIEW
                </button>
              )}
            </div>

            {/* Image Header Controls: Fullscreen Zoom & Wishlist */}
            <div className="absolute top-4 right-4 flex items-center gap-2 z-10" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setIsLightboxOpen(true)}
                className="p-2.5 rounded-full bg-[#F5F3EE]/90 hover:bg-[#111111] text-[#111111] hover:text-[#F5F3EE] border border-[#D6D2CA] hover:border-[#111111] transition-all shadow-xs"
                title="View Full Resolution Uncropped"
                aria-label="View Full Resolution"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`p-2.5 rounded-full border transition-all shadow-xs ${
                  inWishlist
                    ? "bg-[#111111] text-[#39FF14] border-[#111111]"
                    : "bg-[#F5F3EE]/90 text-[#111111] border-[#D6D2CA] hover:border-[#111111]"
                }`}
                aria-label="Wishlist toggle"
              >
                <Heart
                  className={`w-4 h-4 ${inWishlist ? "fill-[#39FF14]" : ""}`}
                />
              </button>
            </div>

            {/* Bottom Fullscreen Hint Badge */}
            <div className="absolute bottom-3 right-3 pointer-events-none z-10 hidden sm:flex items-center gap-1.5 bg-[#111111]/75 backdrop-blur-xs text-[#F5F3EE] px-2.5 py-1 text-[9px] tracking-widest uppercase font-medium shadow-xs">
              <ZoomIn className="w-3 h-3 text-[#39FF14]" />
              <span>FULL SIZE PREVIEW</span>
            </div>
          </div>
        </div>

        {/* Right Column: Purchasing & Storytelling */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div>
            {/* Category / Collection subtitle */}
            <div className="flex flex-wrap items-center gap-2 text-[10px] tracking-[0.3em] uppercase text-[#777777] mb-2">
              {product.category && <span>{product.category.name}</span>}
              {product.collection && (
                <>
                  <span>•</span>
                  <span>{product.collection.name}</span>
                </>
              )}
              {product.productCode && (
                <>
                  <span>•</span>
                  <span className="font-mono text-[#111111] font-semibold">
                    {product.productCode}
                  </span>
                </>
              )}
            </div>

            {/* Title */}
            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#111111] tracking-wide leading-tight">
              {product.name}
            </h1>

            {/* Price Block */}
            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-serif text-2xl sm:text-3xl font-semibold text-[#111111]">
                ₹
                {(product.salePrice || product.basePrice).toLocaleString(
                  "en-IN"
                )}
              </span>
              {product.salePrice && (
                <>
                  <span className="text-base text-[#888888] line-through font-light">
                    ₹{product.basePrice.toLocaleString("en-IN")}
                  </span>
                  <span className="bg-[#111111] text-[#39FF14] text-[10px] tracking-wider uppercase font-bold px-2 py-0.5">
                    SAVE {discountPercent}%
                  </span>
                </>
              )}
            </div>

            <p className="text-[11px] text-[#777777] mt-1 tracking-wide">
              Inclusive of all taxes. Free insured air shipping across India.
            </p>

            {/* Editorial Description */}
            <p className="text-xs sm:text-sm text-[#555555] font-light leading-relaxed mt-6 pb-6 border-b border-[#D6D2CA]">
              {product.description}
            </p>

            {/* Color Variant info */}
            <div className="mt-6">
              <div className="flex justify-between items-center text-xs mb-2">
                <span className="tracking-[0.2em] uppercase font-semibold text-[#111111]">
                  COLOR:
                </span>
                <span className="text-[#666666]">
                  {activeVariant?.color || "Artisanal Dye"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-full border-2 border-[#111111] shadow-xs"
                  style={{
                    backgroundColor: activeVariant?.colorHex || "#C3B1E1",
                  }}
                  title={activeVariant?.color}
                />
              </div>
            </div>

            {/* Size Selector */}
            <div className="mt-6">
              <div className="flex justify-between items-center text-xs mb-2">
                <span className="tracking-[0.2em] uppercase font-semibold text-[#111111]">
                  SELECT SIZE:
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="text-[11px] text-[#555555] hover:text-[#111111] underline flex items-center gap-1"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size & Measurements Guide</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const isAvailable = v.stock > 0;
                  const isSelected = selectedSize === v.size;

                  return (
                    <button
                      key={v.id}
                      onClick={() => {
                        if (isAvailable) setSelectedSize(v.size);
                      }}
                      disabled={!isAvailable}
                      className={`min-w-12 h-11 px-3 text-xs font-semibold tracking-wider uppercase border transition-all ${
                        isSelected
                          ? "bg-[#111111] text-[#F5F3EE] border-[#111111]"
                          : isAvailable
                          ? "bg-white text-[#111111] border-[#D6D2CA] hover:border-[#111111]"
                          : "bg-[#EAE7E0] text-[#999999] border-[#D6D2CA] line-through cursor-not-allowed opacity-40"
                      }`}
                    >
                      {v.size}
                    </button>
                  );
                })}
              </div>

              {/* Stock Warning Notice */}
              {currentStock > 0 && currentStock <= 5 && (
                <p className="mt-2 text-xs font-medium text-amber-800 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-ping" />
                  <span>Only {currentStock} pieces available in this size</span>
                </p>
              )}
              {currentStock === 0 && (
                <p className="mt-2 text-xs text-rose-700 font-medium">
                  Currently out of stock in this size. Please contact concierge.
                </p>
              )}
            </div>

            {/* Quantity Stepper */}
            <div className="mt-6 flex items-center gap-4">
              <span className="text-xs tracking-[0.2em] uppercase font-semibold text-[#111111]">
                QUANTITY:
              </span>
              <div className="flex items-center border border-[#D6D2CA] bg-white">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-1.5 text-xs text-[#555555] hover:text-[#111111]"
                >
                  -
                </button>
                <span className="px-4 py-1.5 text-xs font-semibold">
                  {quantity}
                </span>
                <button
                  onClick={() =>
                    setQuantity((q) => Math.min(currentStock, q + 1))
                  }
                  disabled={quantity >= currentStock}
                  className="px-3 py-1.5 text-xs text-[#555555] hover:text-[#111111] disabled:opacity-30"
                >
                  +
                </button>
              </div>
            </div>

            {/* Purchasing Action Buttons */}
            <div className="mt-8 flex flex-col gap-3">
              <button
                onClick={handleAddToCart}
                disabled={currentStock <= 0}
                className="w-full bg-[#111111] text-[#F5F3EE] py-4 text-xs tracking-[0.25em] uppercase font-semibold hover:bg-[#333333] disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {currentStock > 0 ? "ADD TO SHOPPING BAG" : "OUT OF STOCK"}
                </span>
              </button>

              <button
                onClick={handleBuyNow}
                disabled={currentStock <= 0}
                className="w-full bg-[#39FF14] text-[#111111] py-3.5 text-xs tracking-[0.25em] uppercase font-bold hover:bg-[#32e012] disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 border border-[#111111]"
              >
                <span>BUY NOW WITH 1-CLICK</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Atelier Guarantees */}
            <div className="mt-8 grid grid-cols-3 gap-2 pt-6 border-t border-[#D6D2CA] text-center text-[10px] text-[#666666]">
              <div className="flex flex-col items-center gap-1">
                <Truck className="w-4 h-4 text-[#111111]" />
                <span className="font-semibold text-[#111111]">AIR DISPATCH</span>
                <span>2-4 Business Days</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <RotateCcw className="w-4 h-4 text-[#111111]" />
                <span className="font-semibold text-[#111111]">7-DAY EXCHANGE</span>
                <span>Complimentary Doorstep</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-[#111111]" />
                <span className="font-semibold text-[#111111]">AUTHENTIC ATELIER</span>
                <span>Master Handloom</span>
              </div>
            </div>
          </div>

          {/* Accordion Tabs for Details, Care, Shipping */}
          <div className="mt-10 border-t border-[#D6D2CA] divide-y divide-[#D6D2CA] text-xs">
            {/* 1. Fabric & Care */}
            <div>
              <button
                onClick={() =>
                  setActiveAccordion(activeAccordion === "fabric" ? null : "fabric")
                }
                className="w-full py-4 flex items-center justify-between font-semibold tracking-[0.2em] uppercase text-[#111111] text-left"
              >
                <span>FABRIC & ARTISANAL CARE</span>
                {activeAccordion === "fabric" ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
              {activeAccordion === "fabric" && (
                <div className="pb-4 text-[#555555] font-light leading-relaxed whitespace-pre-line">
                  {product.fabricCare ||
                    "Crafted in noble handloom Chanderi silk with pure cotton lining. Dry Clean Only. Store in breathable muslin casing away from moisture and direct sunlight."}
                </div>
              )}
            </div>

            {/* 2. Silhouette Specs */}
            <div>
              <button
                onClick={() =>
                  setActiveAccordion(
                    activeAccordion === "silhouette" ? null : "silhouette"
                  )
                }
                className="w-full py-4 flex items-center justify-between font-semibold tracking-[0.2em] uppercase text-[#111111] text-left"
              >
                <span>SILHOUETTE DETAILS & FIT</span>
                {activeAccordion === "silhouette" ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
              {activeAccordion === "silhouette" && (
                <div className="pb-4 text-[#555555] font-light leading-relaxed whitespace-pre-line">
                  {product.details ||
                    "• Tailored fit through shoulders with fluid sweep\n• Fully lined in breathable mulmul cotton\n• Master pattern drafted by ENDI CLOTHING ateliers"}
                </div>
              )}
            </div>

            {/* 3. Shipping & Exchanges */}
            <div>
              <button
                onClick={() =>
                  setActiveAccordion(
                    activeAccordion === "shipping" ? null : "shipping"
                  )
                }
                className="w-full py-4 flex items-center justify-between font-semibold tracking-[0.2em] uppercase text-[#111111] text-left"
              >
                <span>SHIPPING, RETURNS & CONCIERGE</span>
                {activeAccordion === "shipping" ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
              {activeAccordion === "shipping" && (
                <div className="pb-4 text-[#555555] font-light leading-relaxed space-y-2">
                  <p>
                    • Complimentary express insured courier across all pincodes in India for orders over ₹5,000.
                  </p>
                  <p>
                    • Dispatched within 24–48 hours from our Mumbai atelier.
                  </p>
                  <p>
                    • Complimentary 7-day doorstep size exchange or boutique credit.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products Carousel */}
      {relatedProducts.length > 0 && (
        <section className="mt-28 pt-12 border-t border-[#D6D2CA]">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block mb-1">
                COMPLEMENTARY PIECES
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#111111]">
                Complete the Ensemble
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs tracking-wider uppercase font-semibold text-[#111111] hover:underline"
            >
              VIEW ALL →
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#F5F3EE] max-w-xl w-full border border-[#D6D2CA] p-6 sm:p-8 relative shadow-2xl">
            <button
              onClick={() => setSizeGuideOpen(false)}
              className="absolute top-6 right-6 text-xl text-[#777777] hover:text-[#111111]"
            >
              ✕
            </button>
            <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block mb-1">
              ENDI CLOTHING SIZE CHARTS
            </span>
            <h3 className="font-serif text-2xl text-[#111111] mb-4">
              Body Measurement Guide (Inches)
            </h3>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse border border-[#D6D2CA]">
                <thead>
                  <tr className="bg-[#EAE7E0] border-b border-[#D6D2CA] text-[#111111]">
                    <th className="p-2.5 font-semibold">SIZE</th>
                    <th className="p-2.5 font-semibold">BUST</th>
                    <th className="p-2.5 font-semibold">WAIST</th>
                    <th className="p-2.5 font-semibold">HIP</th>
                    <th className="p-2.5 font-semibold">KURTA LENGTH</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D6D2CA] text-[#555555]">
                  <tr>
                    <td className="p-2.5 font-semibold text-[#111111]">XS</td>
                    <td className="p-2.5">32 - 33"</td>
                    <td className="p-2.5">26 - 27"</td>
                    <td className="p-2.5">35 - 36"</td>
                    <td className="p-2.5">46"</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold text-[#111111]">S</td>
                    <td className="p-2.5">34 - 35"</td>
                    <td className="p-2.5">28 - 29"</td>
                    <td className="p-2.5">37 - 38"</td>
                    <td className="p-2.5">46.5"</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold text-[#111111]">M</td>
                    <td className="p-2.5">36 - 37"</td>
                    <td className="p-2.5">30 - 31"</td>
                    <td className="p-2.5">39 - 40"</td>
                    <td className="p-2.5">47"</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold text-[#111111]">L</td>
                    <td className="p-2.5">38 - 40"</td>
                    <td className="p-2.5">32 - 34"</td>
                    <td className="p-2.5">41 - 43"</td>
                    <td className="p-2.5">47"</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold text-[#111111]">XL</td>
                    <td className="p-2.5">41 - 43"</td>
                    <td className="p-2.5">35 - 37"</td>
                    <td className="p-2.5">44 - 46"</td>
                    <td className="p-2.5">47.5"</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="text-[11px] text-[#777777] mt-4 leading-relaxed">
              *All measurements are in inches. If you fall between sizes, we recommend selecting the larger size for a relaxed drape or reaching out to our atelier for custom tailoring.
            </p>

            <button
              onClick={() => setSizeGuideOpen(false)}
              className="mt-6 w-full bg-[#111111] text-[#F5F3EE] py-3 text-xs tracking-widest uppercase font-semibold"
            >
              GOT IT, RETURN TO PIECE
            </button>
          </div>
        </div>
      )}

      {/* Full-Screen High-Resolution Lightbox Modal */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#111111]/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full h-[88vh] flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsLightboxOpen(false)}
              className="absolute top-2 right-2 sm:-top-3 sm:-right-3 z-20 bg-white/10 hover:bg-white text-white hover:text-black p-2.5 rounded-full transition-all shadow-lg"
              aria-label="Close Fullscreen View"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="relative w-full h-full">
              <Image
                src={
                  product.images[activeImageIndex]?.url ||
                  product.images[0]?.url ||
                  "/images/products/lilac-chanderi-front.jpg"
                }
                alt={product.name}
                fill
                priority
                sizes="100vw"
                className="object-contain object-center"
              />
            </div>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-[#111111]/85 border border-[#333333] px-4 py-2 text-center text-xs text-[#F5F3EE] rounded-full backdrop-blur-xs flex items-center gap-2 shadow-lg">
              <span className="font-serif tracking-wider">{product.name}</span>
              <span className="text-[#888888]">•</span>
              <span className="text-[#39FF14] text-[10px] tracking-widest uppercase font-bold">
                100% UNCROPPED FULL RESOLUTION
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
