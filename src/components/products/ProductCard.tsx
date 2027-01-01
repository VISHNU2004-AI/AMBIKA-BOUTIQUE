"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Check } from "lucide-react";
import { useCartWishlist } from "@/context/CartWishlistContext";

export interface ProductCardProps {
  product: {
    id: string;
    productCode?: string | null;
    name: string;
    slug: string;
    basePrice: number;
    salePrice?: number | null;
    images: {
      url: string;
      isFront: boolean;
      isBack: boolean;
    }[];
    variants: {
      id: string;
      size: string;
      color: string;
      stock: number;
    }[];
    category?: {
      name: string;
      slug: string;
    } | null;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>(
    product.variants[0]?.size || "S"
  );
  const { addToCart, toggleWishlist, isInWishlist } = useCartWishlist();

  const frontImage =
    product.images.find((img) => img.isFront)?.url ||
    product.images[0]?.url ||
    "/images/products/lilac-chanderi-front.jpg";

  const backImage =
    product.images.find((img) => img.isBack)?.url || product.images[1]?.url;

  const displayImage = isHovered && backImage ? backImage : frontImage;
  const inWishlist = isInWishlist(product.id);

  const activeVariant =
    product.variants.find((v) => v.size === selectedSize) ||
    product.variants[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!activeVariant) return;

    addToCart({
      productId: product.id,
      productCode: product.productCode,
      productSlug: product.slug,
      productName: product.name,
      productImage: frontImage,
      variantId: activeVariant.id,
      size: activeVariant.size,
      color: activeVariant.color,
      unitPrice: product.salePrice || product.basePrice,
      quantity: 1,
      maxStock: activeVariant.stock,
    });
    setIsQuickAddOpen(false);
  };

  const discountPercent = product.salePrice
    ? Math.round(
        ((product.basePrice - product.salePrice) / product.basePrice) * 100
      )
    : 0;

  return (
    <div
      className="group relative flex flex-col justify-between"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsQuickAddOpen(false);
      }}
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] w-full bg-[#EAE7E0] overflow-hidden border border-[#D6D2CA] group-hover:border-[#111111] transition-colors">
        <Link href={`/products/${product.slug}`} className="relative block w-full h-full">
          <Image
            src={displayImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Sale / Discount Badge */}
        {discountPercent > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-[#111111] text-[#39FF14] text-[9px] tracking-widest uppercase font-bold px-2 py-0.5">
            {discountPercent}% OFF
          </span>
        )}

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          className={`absolute top-2.5 right-2.5 p-2 rounded-full border transition-all ${
            inWishlist
              ? "bg-[#111111] text-[#39FF14] border-[#111111]"
              : "bg-[#F5F3EE]/80 text-[#111111] border-[#D6D2CA] hover:border-[#111111] opacity-0 group-hover:opacity-100"
          }`}
          aria-label="Wishlist toggle"
        >
          <Heart className={`w-3.5 h-3.5 ${inWishlist ? "fill-[#39FF14]" : ""}`} />
        </button>

        {/* Quick Add Overlay on Hover */}
        <div className="absolute inset-x-2 bottom-2 z-10 hidden sm:block">
          {!isQuickAddOpen ? (
            <button
              onClick={(e) => {
                e.preventDefault();
                setIsQuickAddOpen(true);
              }}
              className="w-full bg-[#111111]/90 text-[#F5F3EE] backdrop-blur-xs py-2.5 text-[11px] tracking-[0.2em] uppercase font-semibold hover:bg-black opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>QUICK ADD</span>
            </button>
          ) : (
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#F5F3EE] border border-[#111111] p-2 shadow-xl flex items-center justify-between gap-1 text-xs"
            >
              <div className="flex gap-1">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedSize(v.size)}
                    disabled={v.stock <= 0}
                    className={`w-6 h-6 text-[10px] font-bold border transition-colors ${
                      selectedSize === v.size
                        ? "bg-[#111111] text-[#F5F3EE] border-[#111111]"
                        : "bg-white text-[#111111] border-[#D6D2CA]"
                    } ${v.stock <= 0 ? "opacity-30 line-through" : ""}`}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
              <button
                onClick={handleQuickAdd}
                className="bg-[#111111] text-[#39FF14] px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase hover:bg-black"
              >
                ADD
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Product Details Info */}
      <div className="pt-3 pb-1">
        {product.category && (
          <span className="text-[9px] tracking-[0.25em] uppercase text-[#777777] block mb-0.5">
            {product.category.name}
          </span>
        )}
        <Link
          href={`/products/${product.slug}`}
          className="font-serif text-base text-[#111111] font-normal hover:underline line-clamp-1"
        >
          {product.name}
        </Link>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-xs font-semibold text-[#111111]">
            ₹{(product.salePrice || product.basePrice).toLocaleString("en-IN")}
          </span>
          {product.salePrice && (
            <span className="text-[11px] text-[#888888] line-through font-light">
              ₹{product.basePrice.toLocaleString("en-IN")}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
