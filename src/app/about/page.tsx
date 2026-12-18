import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, Award, Shield } from "lucide-react";

export const metadata = {
  title: "About ENDI CLOTHING — The Atelier & Craftsmanship Philosophy",
  description:
    "Discover the house of ENDI CLOTHING. Noble natural textiles, master handloom Chanderi silks, and minimalist Indian couture.",
};

export default function AboutPage() {
  return (
    <div className="bg-[#F5F3EE] min-h-screen">
      {/* Hero Banner */}
      <div className="relative w-full h-[360px] sm:h-[480px] bg-[#111111] overflow-hidden border-b border-[#D6D2CA]">
        <Image
          src="/images/branding/campaign-banner.jpg"
          alt="ENDI CLOTHING Atelier Craft"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end">
          <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-8 pb-14 text-white">
            <span className="text-[10px] tracking-[0.35em] uppercase text-[#39FF14] block mb-2 font-bold">
              HOUSE OF ENDI CLOTHING
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal tracking-wide">
              The Architecture of Quiet Luxury
            </h1>
            <p className="text-xs sm:text-sm text-[#EAE7E0] max-w-xl mt-3 font-light leading-relaxed">
              Founded on the belief that true luxury resides in the purity of natural fibre, the reverence of generational craft, and sovereign modern design.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-16 sm:py-24 space-y-20">
        {/* Section 1: The Origin */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="md:col-span-6 space-y-4">
            <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block">
              OUR ORIGIN
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#111111]">
              Born in Kala Ghoda, Rooted in Handloom Sanctuaries
            </h2>
            <p className="text-xs sm:text-sm text-[#555555] leading-relaxed font-light">
              ENDI CLOTHING was established in Mumbai's historic arts district with a singular vision: to dismantle the excess of traditional bridal wear while elevating the peerless subtlety of Indian textile artistry.
            </p>
            <p className="text-xs sm:text-sm text-[#555555] leading-relaxed font-light">
              Each garment is conceived not as seasonal fashion, but as a wearable chronicle of Indian weavers, dyers, and master tailors whose lineages span centuries.
            </p>
          </div>

          <div className="md:col-span-6">
            <div className="relative aspect-[4/3] bg-[#EAE7E0] border border-[#D6D2CA] overflow-hidden shadow-sm">
              <Image
                src="/images/products/lilac-chanderi-front.jpg"
                alt="Chanderi Handloom Craft"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-top"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Craftsmanship Pillars */}
        <div id="craft" className="pt-12 border-t border-[#D6D2CA]">
          <div className="text-center max-w-xl mx-auto mb-16">
            <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block mb-1">
              PILLARS OF THE ATELIER
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#111111]">
              Materials of Consequence
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
            <div className="border border-[#D6D2CA] p-8 bg-[#EAE7E0]/40 space-y-3">
              <span className="font-serif text-2xl text-[#111111]">01</span>
              <h3 className="font-semibold uppercase tracking-wider text-[#111111]">
                HANDSPUN CHANDERI SILK
              </h3>
              <p className="text-[#555555] leading-relaxed font-light">
                Woven on traditional pit looms using raw silk warp and fine Egyptian cotton weft, giving each piece its characteristic sheer lustre and weightless drape.
              </p>
            </div>

            <div className="border border-[#D6D2CA] p-8 bg-[#EAE7E0]/40 space-y-3">
              <span className="font-serif text-2xl text-[#111111]">02</span>
              <h3 className="font-semibold uppercase tracking-wider text-[#111111]">
                ZARDOZI & RESHAM NEEDLEWORK
              </h3>
              <p className="text-[#555555] leading-relaxed font-light">
                Rendered with metallic gold dabka wires, micro sequins, and fine silk floss by master artisans in Lucknow and Old Delhi.
              </p>
            </div>

            <div className="border border-[#D6D2CA] p-8 bg-[#EAE7E0]/40 space-y-3">
              <span className="font-serif text-2xl text-[#111111]">03</span>
              <h3 className="font-semibold uppercase tracking-wider text-[#111111]">
                BREATHABLE ORGANIC LININGS
              </h3>
              <p className="text-[#555555] leading-relaxed font-light">
                Every ensemble is lined exclusively in pure mulmul cotton or fine silk voile, ensuring day-to-night comfort and gentle skin affinity.
              </p>
            </div>
          </div>
        </div>

        {/* Section 3: Showroom Invitation */}
        <div className="bg-[#111111] text-[#F5F3EE] p-8 sm:p-14 text-center space-y-4">
          <span className="text-[10px] tracking-[0.35em] uppercase text-[#39FF14] font-bold block">
            VISIT OUR SPACES
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#F5F3EE]">
            Experience ENDI CLOTHING in Person
          </h2>
          <p className="text-xs sm:text-sm text-[#AAAAAA] max-w-lg mx-auto font-light leading-relaxed">
            Our atelier showrooms in Mumbai and New Delhi welcome private consultations, personalized bespoke fittings, and archival previews.
          </p>
          <div className="pt-4 flex flex-wrap justify-center gap-4">
            <Link
              href="/contact"
              className="bg-[#39FF14] text-[#111111] px-8 py-3.5 text-xs tracking-wider uppercase font-bold hover:bg-[#32e012] transition-colors"
            >
              BOOK ATELIER APPOINTMENT
            </Link>
            <Link
              href="/shop"
              className="border border-[#444444] text-[#F5F3EE] px-8 py-3.5 text-xs tracking-wider uppercase font-semibold hover:border-[#F5F3EE] transition-colors"
            >
              EXPLORE CURRENT WARDROBE
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
