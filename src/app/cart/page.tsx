"use client";

import React, { useState } from "react";
import Link from "next/image";
import NextLink from "next/link";
import Image from "next/image";
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Tag,
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
} from "lucide-react";
import { useCartWishlist } from "@/context/CartWishlistContext";

export default function CartPage() {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    clearCart,
    subtotal,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    discountAmount,
    shippingFee,
    freeShippingThreshold,
    totalAmount,
    showToast,
  } = useCartWishlist();

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponError(null);
    setIsValidatingCoupon(true);

    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput.trim().toUpperCase(),
          subtotal,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setCouponError(data.error || "Invalid coupon code");
      } else {
        applyCoupon(data.coupon);
        setCouponInput("");
        setCouponError(null);
      }
    } catch {
      setCouponError("Could not validate coupon");
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const progressPercentage = Math.min(
    100,
    Math.round((subtotal / freeShippingThreshold) * 100)
  );
  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);

  if (cart.length === 0) {
    return (
      <div className="bg-[#F5F3EE] min-h-[70vh] flex flex-col items-center justify-center py-20 px-4 text-center">
        <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block mb-2">
          CLIENT BAG
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#111111] mb-3">
          Your Shopping Bag is Empty
        </h1>
        <p className="text-xs sm:text-sm text-[#666666] max-w-md mb-8 font-light">
          You haven't added any pieces to your bag yet. Explore our interactive showroom to discover contemporary silhouettes.
        </p>
        <NextLink
          href="/"
          className="bg-[#111111] text-[#F5F3EE] px-8 py-4 text-xs tracking-[0.25em] uppercase font-semibold hover:bg-[#333333] transition-colors"
        >
          EXPLORE THE SHOWROOM
        </NextLink>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F3EE] min-h-screen py-10 px-4 sm:px-8 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="mb-8 pb-6 border-b border-[#D6D2CA] flex items-baseline justify-between">
        <div>
          <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block mb-1">
            BAG REVIEW
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#111111]">
            Your Shopping Bag
          </h1>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-[#888888] hover:text-[#111111] tracking-wider uppercase underline"
        >
          Clear All Items
        </button>
      </div>

      {/* Free Shipping Tracker */}
      <div className="bg-[#EAE7E0] p-4 border border-[#D6D2CA] mb-8 text-xs max-w-4xl">
        {remainingForFree > 0 ? (
          <div>
            <p className="text-[#333333] tracking-wide mb-2">
              Add{" "}
              <span className="font-semibold text-[#111111]">
                ₹{remainingForFree.toLocaleString("en-IN")}
              </span>{" "}
              more for Complimentary Express Shipping across India
            </p>
            <div className="w-full h-2 bg-[#D6D2CA] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#111111] transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-[#111111] font-semibold tracking-wide">
            <span className="w-2.5 h-2.5 rounded-full bg-[#39FF14]" />
            <span>Complimentary Express Shipping has been unlocked on your order!</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Cart Items List */}
        <div className="lg:col-span-8 divide-y divide-[#D6D2CA] border-t border-b border-[#D6D2CA]">
          {cart.map((item) => (
            <div key={item.id} className="py-6 flex flex-col sm:flex-row gap-6">
              {/* Product Thumbnail */}
              <NextLink
                href={`/products/${item.productSlug}`}
                className="relative w-28 h-36 bg-[#EAE7E0] border border-[#D6D2CA] shrink-0 overflow-hidden"
              >
                <Image
                  src={item.productImage}
                  alt={item.productName}
                  fill
                  sizes="112px"
                  className="object-cover object-top hover:scale-105 transition-transform"
                />
              </NextLink>

              {/* Product Information */}
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <NextLink
                      href={`/products/${item.productSlug}`}
                      className="font-serif text-xl text-[#111111] hover:underline"
                    >
                      {item.productName}
                    </NextLink>
                    <button
                      onClick={() => removeFromCart(item.variantId)}
                      className="text-[#888888] hover:text-rose-700 p-1"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-[#666666] mt-1">
                    Size: <span className="font-semibold text-[#111111]">{item.size}</span> | Color: {item.color}
                  </p>
                  <p className="text-xs text-[#666666] mt-0.5">
                    SKU: {item.variantId.slice(0, 12)}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] tracking-wider uppercase text-[#777777]">
                      QTY:
                    </span>
                    <div className="flex items-center border border-[#D6D2CA] bg-white">
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        className="px-3 py-1 text-xs text-[#555555] hover:text-[#111111]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 py-1 text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        disabled={item.quantity >= item.maxStock}
                        className="px-3 py-1 text-xs text-[#555555] hover:text-[#111111] disabled:opacity-30"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="text-right">
                    <span className="font-serif text-lg font-semibold text-[#111111]">
                      ₹{(item.unitPrice * item.quantity).toLocaleString("en-IN")}
                    </span>
                    {item.quantity > 1 && (
                      <p className="text-[10px] text-[#777777]">
                        (₹{item.unitPrice.toLocaleString("en-IN")} each)
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Order Summary & Coupon */}
        <div className="lg:col-span-4">
          <div className="bg-[#EAE7E0]/50 border border-[#D6D2CA] p-6 sm:p-8 space-y-6">
            <h2 className="text-xs tracking-[0.25em] uppercase font-semibold text-[#111111] pb-3 border-b border-[#D6D2CA]">
              ORDER SUMMARY
            </h2>

            {/* Calculations */}
            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-[#666666]">Cart Subtotal</span>
                <span className="font-semibold text-[#111111]">
                  ₹{subtotal.toLocaleString("en-IN")}
                </span>
              </div>

              {appliedCoupon && (
                <div className="flex justify-between text-emerald-800 font-medium">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    <span>Coupon ({appliedCoupon.code})</span>
                  </span>
                  <span>-₹{discountAmount.toLocaleString("en-IN")}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-[#666666]">Insured Express Shipping</span>
                <span className="font-semibold text-[#111111]">
                  {shippingFee === 0 ? (
                    <span className="text-emerald-800 uppercase text-[11px] font-bold">
                      FREE
                    </span>
                  ) : (
                    `₹${shippingFee}`
                  )}
                </span>
              </div>

              <div className="pt-4 border-t border-[#D6D2CA] flex justify-between items-baseline">
                <span className="text-sm font-semibold tracking-wider uppercase text-[#111111]">
                  ESTIMATED TOTAL
                </span>
                <span className="font-serif text-2xl font-bold text-[#111111]">
                  ₹{totalAmount.toLocaleString("en-IN")}
                </span>
              </div>

              <p className="text-[10px] text-[#777777] tracking-wide">
                All applicable taxes and customs duties are included.
              </p>
            </div>

            {/* Coupon Code Input */}
            <div className="pt-4 border-t border-[#D6D2CA]">
              <span className="text-[10px] tracking-wider uppercase font-semibold text-[#111111] block mb-2">
                PROMOTIONAL CODE / PRIVILEGE PASS
              </span>

              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-white border border-emerald-600 p-2.5 text-xs text-emerald-900">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{appliedCoupon.code} Applied</span>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-[10px] text-rose-700 underline uppercase"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="e.g. AMBICA10"
                    className="bg-white border border-r-0 border-[#D6D2CA] px-3 py-2 text-xs uppercase w-full focus:outline-none focus:border-[#111111]"
                  />
                  <button
                    type="submit"
                    disabled={isValidatingCoupon}
                    className="bg-[#111111] text-[#F5F3EE] px-4 py-2 text-xs tracking-wider uppercase font-semibold hover:bg-[#333333] transition-colors"
                  >
                    {isValidatingCoupon ? "..." : "APPLY"}
                  </button>
                </form>
              )}

              {couponError && (
                <p className="text-xs text-rose-700 mt-1.5">{couponError}</p>
              )}

              <p className="text-[10px] text-[#888888] mt-2">
                Try codes: <code className="bg-white px-1 font-bold">AMBICA10</code> (10% off) or <code className="bg-white px-1 font-bold">FIRSTBUY</code> (15% off)
              </p>
            </div>

            {/* Checkout CTA */}
            <NextLink
              href="/checkout"
              className="w-full bg-[#111111] text-[#F5F3EE] py-4 text-xs tracking-[0.25em] uppercase font-semibold text-center flex items-center justify-center gap-2 hover:bg-[#333333] transition-colors"
            >
              <span>PROCEED TO SECURE CHECKOUT</span>
              <ArrowRight className="w-4 h-4" />
            </NextLink>

            <NextLink
              href="/shop"
              className="block text-center text-xs tracking-wider uppercase text-[#555555] hover:text-[#111111] hover:underline"
            >
              ← Continue Browsing Silhouettes
            </NextLink>

            {/* Security note */}
            <div className="pt-4 border-t border-[#D6D2CA] space-y-2 text-[10px] text-[#666666]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#111111]" />
                <span>256-bit Bank Grade SSL Encryption</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-3.5 h-3.5 text-[#111111]" />
                <span>Express Insured BlueDart & Delhivery Courier</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-3.5 h-3.5 text-[#111111]" />
                <span>Complimentary 7-Day Doorstep Size Exchange</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
