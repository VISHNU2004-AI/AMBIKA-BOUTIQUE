"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Plus, Minus, Trash2, ArrowRight, ShieldCheck } from "lucide-react";
import { useCartWishlist } from "@/context/CartWishlistContext";

export default function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    freeShippingThreshold,
    cartCount,
  } = useCartWishlist();

  if (!isCartOpen) return null;

  const progressPercentage = Math.min(
    100,
    Math.round((subtotal / freeShippingThreshold) * 100)
  );
  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#111111]/60 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#F5F3EE] border-l border-[#D6D2CA] flex flex-col justify-between shadow-2xl relative">
          
          {/* Header */}
          <div className="p-6 border-b border-[#D6D2CA] flex items-center justify-between">
            <div>
              <h2 className="text-sm tracking-[0.25em] uppercase font-semibold text-[#111111]">
                YOUR SHOPPING BAG
              </h2>
              <p className="text-xs text-[#666666] tracking-wider uppercase mt-0.5">
                {cartCount} {cartCount === 1 ? "PIECE" : "PIECES"}
              </p>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 text-[#555555] hover:text-[#111111] transition-colors"
              aria-label="Close bag"
            >
              <X className="w-5 h-5 stroke-[1.5]" />
            </button>
          </div>

          {/* Free Shipping Progress Indicator */}
          <div className="bg-[#EAE7E0] p-4 border-b border-[#D6D2CA] text-xs">
            {remainingForFree > 0 ? (
              <div>
                <p className="text-[#333333] tracking-wide mb-2">
                  Add <span className="font-semibold text-[#111111]">₹{remainingForFree.toLocaleString("en-IN")}</span> more for Complimentary Express Shipping
                </p>
                <div className="w-full h-1.5 bg-[#D6D2CA] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#111111] transition-all duration-300"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[#111111] font-medium tracking-wide">
                <span className="w-2 h-2 rounded-full bg-[#39FF14]" />
                <span>You unlocked Complimentary Express Shipping!</span>
              </div>
            )}
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 divide-y divide-[#D6D2CA]">
            {cart.length === 0 ? (
              <div className="py-20 text-center">
                <p className="font-serif italic text-2xl text-[#777777] mb-3">
                  Your bag is empty
                </p>
                <p className="text-xs text-[#888888] tracking-wider uppercase mb-8">
                  Discover curated silhouettes in our interactive showroom
                </p>
                <Link
                  href="/"
                  onClick={() => setIsCartOpen(false)}
                  className="inline-block bg-[#111111] text-[#F5F3EE] px-8 py-3.5 text-xs tracking-[0.2em] uppercase font-medium hover:bg-[#333333] transition-colors"
                >
                  ENTER SHOWROOM
                </Link>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="py-5 flex gap-4">
                  {/* Thumbnail */}
                  <Link
                    href={`/products/${item.productSlug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="relative w-20 h-28 bg-[#EAE7E0] shrink-0 border border-[#D6D2CA] overflow-hidden"
                  >
                    <Image
                      src={item.productImage}
                      alt={item.productName}
                      fill
                      sizes="80px"
                      className="object-cover object-top hover:scale-105 transition-transform duration-300"
                    />
                  </Link>

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <Link
                          href={`/products/${item.productSlug}`}
                          onClick={() => setIsCartOpen(false)}
                          className="text-xs font-medium tracking-wider uppercase text-[#111111] hover:underline line-clamp-1"
                        >
                          {item.productName}
                        </Link>
                        <button
                          onClick={() => removeFromCart(item.variantId)}
                          className="text-[#888888] hover:text-[#111111] p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-[11px] text-[#666666] mt-1">
                        Size: <span className="font-medium text-[#111111]">{item.size}</span> | {item.color}
                      </p>

                      <p className="text-xs font-semibold text-[#111111] mt-2">
                        ₹{(item.unitPrice * item.quantity).toLocaleString("en-IN")}
                        {item.quantity > 1 && (
                          <span className="text-[10px] text-[#777777] font-normal ml-1">
                            (₹{item.unitPrice.toLocaleString("en-IN")} each)
                          </span>
                        )}
                      </p>
                    </div>

                    {/* Quantity Stepper */}
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center border border-[#D6D2CA] bg-white">
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="p-1 px-2.5 text-[#555555] hover:text-[#111111] transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs px-2 font-medium min-w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="p-1 px-2.5 text-[#555555] hover:text-[#111111] disabled:opacity-30 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      {item.quantity >= item.maxStock && (
                        <span className="text-[10px] text-amber-700 font-medium">
                          Max available
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Checkout Summary */}
          {cart.length > 0 && (
            <div className="p-6 border-t border-[#D6D2CA] bg-[#EAE7E0]/40">
              <div className="flex justify-between items-baseline mb-2">
                <span className="text-xs tracking-[0.2em] uppercase text-[#666666]">
                  SUBTOTAL
                </span>
                <span className="text-lg font-serif font-bold text-[#111111]">
                  ₹{subtotal.toLocaleString("en-IN")}
                </span>
              </div>
              <p className="text-[10px] text-[#777777] mb-5 tracking-wide">
                Taxes calculated at checkout. Express delivery and insurance included.
              </p>

              <div className="flex flex-col gap-2.5">
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full bg-[#111111] text-[#F5F3EE] py-4 text-xs tracking-[0.25em] uppercase font-semibold text-center flex items-center justify-center gap-2 hover:bg-[#333333] transition-colors"
                >
                  <span>PROCEED TO CHECKOUT</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/cart"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full border border-[#D6D2CA] bg-white py-3 text-xs tracking-[0.2em] uppercase font-medium text-center text-[#111111] hover:border-[#111111] transition-colors"
                >
                  VIEW BAG & APPLY COUPON
                </Link>
              </div>

              <div className="flex items-center justify-center gap-2 mt-4 text-[10px] text-[#666666] tracking-wider uppercase">
                <ShieldCheck className="w-3.5 h-3.5 text-[#111111]" />
                <span>100% AUTHENTIC ATELIER CRAFT & SECURE CHECKOUT</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
