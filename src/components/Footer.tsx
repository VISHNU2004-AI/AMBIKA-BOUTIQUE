"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

interface FooterProps {
  contactEmail?: string;
  contactPhone?: string;
  boutiqueAddress?: string;
}

export default function Footer({
  contactEmail = "concierge@endi.fashion",
  contactPhone = "+91 98200 12345",
  boutiqueAddress = "14 Kala Ghoda, Fort, Mumbai 400001",
}: FooterProps) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const telHref = `tel:${contactPhone.replace(/[^\d+]/g, "")}`;

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="bg-[#EAE7E0] border-t border-[#D6D2CA] text-[#111111]">
      {/* Newsletter Section */}
      <div className="border-b border-[#D6D2CA] py-14 px-4 sm:px-8">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-xl">
            <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block mb-2">
              PRIVATE CLIENTELE
            </span>
            <h3 className="font-serif text-3xl sm:text-4xl font-normal tracking-wide text-[#111111]">
              The ENDI Salon
            </h3>
            <p className="text-xs text-[#555555] mt-2 leading-relaxed">
              Subscribe to receive private previews of seasonal silhouettes, bespoke trunk shows, and editorial chronicles before public release.
            </p>
          </div>

          <div className="w-full md:w-auto md:min-w-[380px]">
            {subscribed ? (
              <div className="flex items-center gap-2 text-xs font-medium text-[#111111] bg-[#F5F3EE] border border-[#D6D2CA] p-4">
                <Check className="w-4 h-4 text-[#39FF14] bg-[#111111] rounded-full p-0.5" />
                <span>You are now subscribed to The ENDI Salon.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  required
                  className="bg-[#F5F3EE] border border-r-0 border-[#D6D2CA] px-4 py-3 text-xs w-full focus:outline-none focus:border-[#111111] placeholder:text-[#888888]"
                />
                <button
                  type="submit"
                  className="bg-[#111111] text-[#F5F3EE] px-6 py-3 text-xs tracking-[0.2em] uppercase font-semibold flex items-center gap-2 hover:bg-[#333333] transition-colors shrink-0"
                >
                  <span>JOIN</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Columns */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 text-xs">
        {/* Column 1: Brand & Atelier */}
        <div className="space-y-4">
          <Link href="/" className="inline-block">
            <span className="font-serif text-2xl tracking-[0.2em] uppercase text-[#111111]">
              ENDI
            </span>
            <span className="block text-[8px] tracking-[0.4em] uppercase text-[#777777]">
              CLOTHING
            </span>
          </Link>
          <p className="text-[#555555] leading-relaxed">
            Minimalist women's silhouettes rooted in artisanal Indian craftsmanship, noble natural textiles, and contemporary editorial design.
          </p>
          <div className="pt-2 text-[11px] text-[#666666] space-y-1">
            <p className="font-medium text-[#111111]">FLAGSHIP ATELIER:</p>
            <p>{boutiqueAddress}</p>
            <p>
              Direct:{" "}
              <a href={telHref} className="hover:text-[#111111] transition-colors">
                {contactPhone}
              </a>
            </p>
            <p>
              Concierge:{" "}
              <a
                href={`mailto:${contactEmail}`}
                className="hover:text-[#111111] transition-colors"
              >
                {contactEmail}
              </a>
            </p>
          </div>
        </div>

        {/* Column 2: Explore */}
        <div>
          <h4 className="font-semibold text-xs tracking-[0.25em] uppercase text-[#111111] mb-5">
            COLLECTIONS
          </h4>
          <ul className="space-y-3 text-[#555555]">
            <li>
              <Link href="/" className="hover:text-[#111111] transition-colors">
                Interactive Showroom
              </Link>
            </li>
            <li>
              <Link href="/shop" className="hover:text-[#111111] transition-colors">
                Shop All Silhouettes
              </Link>
            </li>
            <li>
              <Link
                href="/collections/summer-autumn-2026"
                className="hover:text-[#111111] transition-colors"
              >
                Summer / Autumn Atelier 2026
              </Link>
            </li>
            <li>
              <Link
                href="/collections/festive-occasion"
                className="hover:text-[#111111] transition-colors"
              >
                Festive Occasion
              </Link>
            </li>
            <li>
              <Link
                href="/shop?category=ethnic-couture"
                className="hover:text-[#111111] transition-colors"
              >
                Handloom Chanderi Silks
              </Link>
            </li>
            <li>
              <Link
                href="/shop?category=contemporary-coords"
                className="hover:text-[#111111] transition-colors"
              >
                Contemporary Co-ords
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Customer Care */}
        <div>
          <h4 className="font-semibold text-xs tracking-[0.25em] uppercase text-[#111111] mb-5">
            CLIENT CONCIERGE
          </h4>
          <ul className="space-y-3 text-[#555555]">
            <li>
              <Link
                href="/shipping-returns"
                className="hover:text-[#111111] transition-colors"
              >
                Shipping & Express Delivery
              </Link>
            </li>
            <li>
              <Link
                href="/shipping-returns#returns"
                className="hover:text-[#111111] transition-colors"
              >
                Complimentary 7-Day Returns
              </Link>
            </li>
            <li>
              <Link href="/account" className="hover:text-[#111111] transition-colors">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link href="/about#craft" className="hover:text-[#111111] transition-colors">
                Artisanal Care Guide
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#111111] transition-colors">
                Boutique Appointments & Concierge
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: House of ENDI */}
        <div>
          <h4 className="font-semibold text-xs tracking-[0.25em] uppercase text-[#111111] mb-5">
            HOUSE OF ENDI
          </h4>
          <ul className="space-y-3 text-[#555555]">
            <li>
              <Link href="/about" className="hover:text-[#111111] transition-colors">
                The Atelier Story & Manifesto
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-[#111111] transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-[#111111] transition-colors">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Legal & Payment strip */}
      <div className="border-t border-[#D6D2CA] py-6 px-4 sm:px-8 text-[11px] text-[#777777]">
        <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 ENDI CLOTHING ATELIER. ALL RIGHTS RESERVED.</p>
          <div className="flex items-center gap-4 tracking-wider uppercase text-[10px]">
            <span>UPI • CASH ON DELIVERY</span>
            <span className="text-[#39FF14]">●</span>
            <span>HANDCRAFTED IN INDIA</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
