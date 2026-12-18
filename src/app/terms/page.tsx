import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Terms of Service | ENDI CLOTHING Luxury Fashion",
  description: "Terms and conditions governing purchases, bespoke orders, and client service.",
};

export default function TermsPage() {
  return (
    <div className="bg-[#F5F3EE] min-h-screen py-12 px-4 sm:px-8 max-w-[1000px] mx-auto text-xs leading-relaxed">
      <div className="mb-10 pb-6 border-b border-[#D6D2CA]">
        <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block mb-1">
          LEGAL & COMPLIANCE
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#111111]">
          Terms & Conditions of Service
        </h1>
        <p className="text-[#666666] mt-1">
          Effective: January 2026 • House of ENDI CLOTHING
        </p>
      </div>

      <div className="space-y-6 text-[#555555]">
        <section className="space-y-2">
          <h2 className="font-bold text-sm text-[#111111] uppercase tracking-wider">
            1. Preamble & Scope
          </h2>
          <p>
            By accessing the ENDI CLOTHING website, interacting with our digital showroom, or reserving atelier garments, you agree to comply with the terms set forth herein.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-bold text-sm text-[#111111] uppercase tracking-wider">
            2. Artisanal Variations & Authenticity
          </h2>
          <p>
            Because our garments utilize genuine handspun Chanderi silks, organic vegetal dyes, and hand-embroidered Zardozi wirework, subtle nuances in weave, slubs, and hue are hallmarks of genuine master craft rather than defects.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-bold text-sm text-[#111111] uppercase tracking-wider">
            3. Pricing & Currency
          </h2>
          <p>
            All listed prices are denominated in Indian Rupees (INR) and are inclusive of Goods & Services Tax (GST). ENDI CLOTHING reserves the right to adjust seasonal pricing prior to order confirmation.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-bold text-sm text-[#111111] uppercase tracking-wider">
            4. Intellectual Property
          </h2>
          <p>
            The ENDI CLOTHING wordmark, typography, garment designs, and editorial imagery displayed across the digital showroom are proprietary to ENDI CLOTHING Atelier.
          </p>
        </section>
      </div>
    </div>
  );
}
