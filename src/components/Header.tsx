"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, ShoppingBag, Heart, User, Menu, X, ArrowRight } from "lucide-react";
import { useCartWishlist } from "@/context/CartWishlistContext";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlist, setIsCartOpen } = useCartWishlist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  };

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-[#111111] text-[#F5F3EE] text-[11px] tracking-[0.2em] uppercase py-2 px-4 text-center font-normal flex items-center justify-center gap-2">
        <span>COMPLIMENTARY EXPRESS SHIPPING ACROSS INDIA ON ORDERS ABOVE ₹5,000</span>
        <span className="hidden sm:inline text-[#39FF14] text-[9px]">●</span>
        <span className="hidden sm:inline">DISPATCHED IN RECYCLABLE BESPOKE PACKAGING</span>
      </div>

      {/* Main Luxury Header */}
      <header className="sticky top-0 z-40 bg-[#F5F3EE] border-b border-[#D6D2CA]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
          
          {/* Left Navigation (Desktop) */}
          <nav className="hidden lg:flex items-center gap-8 text-[12px] tracking-[0.2em] uppercase font-medium">
            <Link
              href="/"
              className={`hover:text-[#111111] transition-colors relative py-1 ${
                pathname === "/" ? "text-[#111111] font-semibold" : "text-[#555555]"
              }`}
            >
              SHOWROOM
              {pathname === "/" && (
                <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-[#111111]" />
              )}
            </Link>
            <div className="relative group py-1">
              <Link
                href="/shop"
                className={`hover:text-[#111111] transition-colors relative py-1 flex items-center gap-1 ${
                  pathname === "/shop" ? "text-[#111111] font-semibold" : "text-[#555555]"
                }`}
              >
                <span>SHOP ALL</span>
                {pathname === "/shop" && (
                  <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-[#111111]" />
                )}
              </Link>
              {/* Category Dropdown */}
              <div className="absolute top-full left-0 w-64 bg-[#F5F3EE] border border-[#D6D2CA] shadow-2xl py-3 px-4 hidden group-hover:flex flex-col gap-2 z-50 animate-in fade-in slide-in-from-top-1 duration-200">
                <span className="text-[9px] tracking-[0.3em] uppercase text-[#888888] font-bold pb-1 border-b border-[#D6D2CA]">
                  CURATED CATEGORIES
                </span>
                <Link
                  href="/shop?category=blouse"
                  className="text-[11px] tracking-wider uppercase text-[#555555] hover:text-[#111111] hover:translate-x-1 transition-all"
                >
                  Blouse
                </Link>
                <Link
                  href="/shop?category=suit-kurti-sets"
                  className="text-[11px] tracking-wider uppercase text-[#555555] hover:text-[#111111] hover:translate-x-1 transition-all"
                >
                  Suit & Kurti Sets
                </Link>
                <Link
                  href="/shop?category=lehenga-couture"
                  className="text-[11px] tracking-wider uppercase text-[#555555] hover:text-[#111111] hover:translate-x-1 transition-all"
                >
                  Lehenga & Couture
                </Link>
                <Link
                  href="/shop?category=indo-western-gowns"
                  className="text-[11px] tracking-wider uppercase text-[#555555] hover:text-[#111111] hover:translate-x-1 transition-all"
                >
                  Indo-Western & Gowns
                </Link>
                <Link
                  href="/shop?category=short-dress"
                  className="text-[11px] tracking-wider uppercase text-[#555555] hover:text-[#111111] hover:translate-x-1 transition-all"
                >
                  Short Dress
                </Link>
                <Link
                  href="/shop?category=anarkali"
                  className="text-[11px] tracking-wider uppercase text-[#555555] hover:text-[#111111] hover:translate-x-1 transition-all"
                >
                  Anarkali
                </Link>
                <Link
                  href="/shop?category=body-cone"
                  className="text-[11px] tracking-wider uppercase text-[#555555] hover:text-[#111111] hover:translate-x-1 transition-all"
                >
                  Body Cone
                </Link>
                <Link
                  href="/shop"
                  className="text-[10px] tracking-widest uppercase font-bold text-[#111111] pt-2 border-t border-[#D6D2CA] flex items-center justify-between"
                >
                  <span>VIEW ALL PIECES</span>
                  <ArrowRight className="w-3 h-3 text-[#39FF14]" />
                </Link>
              </div>
            </div>
            <Link
              href="/collections/summer-autumn-2026"
              className={`hover:text-[#111111] transition-colors relative py-1 ${
                pathname.startsWith("/collections") ? "text-[#111111] font-semibold" : "text-[#555555]"
              }`}
            >
              COLLECTIONS
            </Link>
            <Link
              href="/about"
              className={`hover:text-[#111111] transition-colors relative py-1 ${
                pathname === "/about" ? "text-[#111111] font-semibold" : "text-[#555555]"
              }`}
            >
              ATELIER
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 -ml-2 text-[#111111] hover:opacity-70 transition-opacity"
            >
              <Menu className="w-5 h-5 stroke-[1.5]" />
            </button>
          </div>

          {/* Center Brand Wordmark */}
          <div className="text-center">
            <Link href="/" className="inline-block group">
              <h1 className="font-serif text-3xl sm:text-4xl tracking-[0.22em] uppercase text-[#111111] font-normal leading-none">
                ENDI
              </h1>
              <p className="text-[8px] sm:text-[9px] tracking-[0.45em] uppercase text-[#555555] -mt-0.5 group-hover:text-[#111111] transition-colors">
                CLOTHING
              </p>
            </Link>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search catalogue"
              className="p-1.5 text-[#111111] hover:text-[#555555] transition-colors"
            >
              <Search className="w-5 h-5 stroke-[1.5]" />
            </button>

            <Link
              href="/account"
              aria-label="Customer account"
              className="hidden sm:inline-block p-1.5 text-[#111111] hover:text-[#555555] transition-colors"
            >
              <User className="w-5 h-5 stroke-[1.5]" />
            </Link>

            <Link
              href="/account?tab=wishlist"
              aria-label="View wishlist"
              className="relative p-1.5 text-[#111111] hover:text-[#555555] transition-colors"
            >
              <Heart className="w-5 h-5 stroke-[1.5]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#111111] text-[#F5F3EE] text-[9px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative p-1.5 text-[#111111] hover:text-[#555555] transition-colors flex items-center gap-1.5"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
              <span className="text-xs font-semibold tracking-wider">
                ({cartCount})
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Interactive Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-[#111111]/60 backdrop-blur-sm flex items-start justify-center pt-24 px-4">
          <div className="bg-[#F5F3EE] w-full max-w-2xl border border-[#D6D2CA] p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setSearchOpen(false)}
              className="absolute top-6 right-6 p-2 text-[#555555] hover:text-[#111111]"
              aria-label="Close search"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xs tracking-[0.25em] uppercase text-[#777777] mb-4">
              SEARCH THE CATALOGUE
            </h3>

            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by silhouette, fabric, color (e.g. Chanderi, Silk, Lilac)..."
                autoFocus
                className="w-full bg-transparent border-b-2 border-[#111111] py-3 pr-10 text-lg sm:text-xl font-light focus:outline-none placeholder:text-[#999999]"
              />
              <button
                type="submit"
                className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-[#111111] hover:translate-x-1 transition-transform"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-[#555555]">
              <span className="tracking-wider uppercase text-[10px] text-[#888888]">
                POPULAR:
              </span>
              {["Chanderi Kurta", "Anarkali Gown", "Raw Silk Co-ord", "Wine Blouse", "Navy Satin"].map(
                (term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setSearchQuery(term);
                      router.push(`/shop?search=${encodeURIComponent(term)}`);
                      setSearchOpen(false);
                    }}
                    className="border border-[#D6D2CA] px-2.5 py-1 text-[11px] hover:border-[#111111] hover:text-[#111111] transition-colors bg-[#EAE7E0]/50 cursor-pointer"
                  >
                    {term}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-sm lg:hidden">
          <div className="bg-[#F5F3EE] w-[85%] max-w-sm h-full flex flex-col justify-between p-6 sm:p-8 border-r border-[#D6D2CA]">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#D6D2CA]">
                <div>
                  <span className="font-serif text-2xl tracking-[0.2em] uppercase font-normal text-[#111111]">
                    ENDI
                  </span>
                  <span className="block text-[8px] tracking-[0.4em] uppercase text-[#777777]">
                    CLOTHING
                  </span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-[#111111] hover:opacity-60"
                  aria-label="Close menu"
                >
                  <X className="w-6 h-6 stroke-[1.5]" />
                </button>
              </div>

              <nav className="flex flex-col gap-6 mt-8 text-base tracking-[0.2em] uppercase font-medium">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:text-[#777777] transition-colors flex items-center justify-between"
                >
                  <span>SHOWROOM</span>
                  <span className="w-2 h-2 rounded-full bg-[#39FF14]" />
                </Link>
                <div>
                  <Link
                    href="/shop"
                    onClick={() => setMobileMenuOpen(false)}
                    className="hover:text-[#777777] transition-colors block"
                  >
                    SHOP ALL
                  </Link>
                  <div className="pl-4 pt-2 pb-1 flex flex-col gap-2 border-l border-[#D6D2CA] mt-2 text-xs text-[#666666]">
                    <Link
                      href="/shop?category=blouse"
                      onClick={() => setMobileMenuOpen(false)}
                      className="hover:text-[#111111]"
                    >
                      Blouse
                    </Link>
                    <Link
                      href="/shop?category=suit-kurti-sets"
                      onClick={() => setMobileMenuOpen(false)}
                      className="hover:text-[#111111]"
                    >
                      Suit & Kurti Sets
                    </Link>
                    <Link
                      href="/shop?category=lehenga-couture"
                      onClick={() => setMobileMenuOpen(false)}
                      className="hover:text-[#111111]"
                    >
                      Lehenga & Couture
                    </Link>
                    <Link
                      href="/shop?category=indo-western-gowns"
                      onClick={() => setMobileMenuOpen(false)}
                      className="hover:text-[#111111]"
                    >
                      Indo-Western & Gowns
                    </Link>
                    <Link
                      href="/shop?category=short-dress"
                      onClick={() => setMobileMenuOpen(false)}
                      className="hover:text-[#111111]"
                    >
                      Short Dress
                    </Link>
                    <Link
                      href="/shop?category=anarkali"
                      onClick={() => setMobileMenuOpen(false)}
                      className="hover:text-[#111111]"
                    >
                      Anarkali
                    </Link>
                    <Link
                      href="/shop?category=body-cone"
                      onClick={() => setMobileMenuOpen(false)}
                      className="hover:text-[#111111]"
                    >
                      Body Cone
                    </Link>
                  </div>
                </div>
                <Link
                  href="/collections/summer-autumn-2026"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:text-[#777777] transition-colors"
                >
                  COLLECTIONS
                </Link>
                <Link
                  href="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:text-[#777777] transition-colors"
                >
                  ATELIER & PHILOSOPHY
                </Link>
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:text-[#777777] transition-colors"
                >
                  MY ACCOUNT & ORDERS
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs text-[#888888] pt-4 border-t border-[#D6D2CA] flex items-center gap-2"
                >
                  <span>BOUTIQUE ADMIN PORTAL</span>
                  <span className="text-[10px] bg-[#111111] text-[#F5F3EE] px-1.5 py-0.5">
                    STAFF
                  </span>
                </Link>
              </nav>
            </div>

            <div className="pt-6 border-t border-[#D6D2CA] text-xs text-[#666666]">
              <p className="font-serif italic text-sm text-[#111111] mb-1">
                "Made to be worn."
              </p>
              <p>Mumbai • Delhi • International</p>
              <p className="text-[11px] text-[#888888] mt-2">
                Concierge: +91 98200 12345
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
