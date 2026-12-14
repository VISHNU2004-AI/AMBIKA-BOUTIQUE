import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, Shield, Clock, Award } from "lucide-react";
import prisma from "@/lib/prisma";
import InteractiveShowroom, {
  ShowroomProduct,
} from "@/components/showroom/InteractiveShowroom";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Fetch showroom products from Prisma
  const showroomRaw = await prisma.product.findMany({
    where: {
      inShowroom: true,
      isPublished: true,
    },
    orderBy: {
      showroomOrder: "asc",
    },
    include: {
      images: {
        orderBy: {
          displayOrder: "asc",
        },
      },
      variants: {
        orderBy: {
          size: "asc",
        },
      },
      category: {
        select: {
          name: true,
          slug: true,
        },
      },
      collection: {
        select: {
          name: true,
          slug: true,
        },
      },
    },
  });

  // Fetch store settings for neon ticker and announcements
  const tickerSetting = await prisma.storeSetting.findUnique({
    where: { key: "neonTickerText" },
  });
  const speedSetting = await prisma.storeSetting.findUnique({
    where: { key: "tickerSpeed" },
  });
  const activeSetting = await prisma.storeSetting.findUnique({
    where: { key: "tickerActive" },
  });

  const tickerText = tickerSetting?.value;
  const tickerSpeed = speedSetting ? parseInt(speedSetting.value, 10) : 35;
  const tickerActive = activeSetting ? activeSetting.value === "true" : true;

  // Fetch featured collections
  const collections = await prisma.collection.findMany({
    where: { isPublished: true },
    orderBy: { displayOrder: "asc" },
    include: {
      products: {
        where: { isPublished: true },
        take: 3,
        include: {
          images: { take: 1 },
        },
      },
    },
  });

  // Fetch categories
  const categories = await prisma.category.findMany({
    orderBy: { displayOrder: "asc" },
    include: {
      _count: {
        select: { products: { where: { isPublished: true } } },
      },
    },
  });

  return (
    <div className="bg-[#F5F3EE] min-h-screen">
      {/* 1. HERO: Interactive Boutique Mannequin Showroom */}
      <InteractiveShowroom
        products={showroomRaw as unknown as ShowroomProduct[]}
        tickerText={tickerText}
        tickerSpeed={tickerSpeed}
        tickerActive={tickerActive}
      />

      {/* 2. Editorial Campaign Feature */}
      <section className="py-20 sm:py-28 px-4 sm:px-8 max-w-[1600px] mx-auto border-b border-[#D6D2CA]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-2 text-[10px] tracking-[0.3em] uppercase text-[#777777]">
              <span>EDITORIAL CAMPAIGN</span>
              <span>/</span>
              <span>AUTUMN 2026</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#111111] leading-tight tracking-wide">
              Sculpted Silhouettes.
              <br />
              Heirloom Textiles.
            </h2>

            <p className="text-xs sm:text-sm text-[#555555] leading-relaxed font-light">
              Rooted in the ancient weaving sanctuaries of Madhya Pradesh and Rajasthan, AMBICA reimagines heritage Chanderi silks, raw Matka weaves, and liquid satins for the modern discerning woman.
            </p>

            <blockquote className="font-serif italic text-base sm:text-lg text-[#111111] border-l-2 border-[#111111] pl-4 py-1">
              "We craft garments not merely to be admired on hangers, but to celebrate the grace, motion, and quiet sovereignty of the wearer."
            </blockquote>

            <div className="pt-4 flex flex-wrap gap-4">
              <Link
                href="/shop"
                className="bg-[#111111] text-[#F5F3EE] px-8 py-3.5 text-xs tracking-[0.25em] uppercase font-semibold hover:bg-[#333333] transition-colors flex items-center gap-2 group"
              >
                <span>EXPLORE ALL SILHOUETTES</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/about"
                className="border border-[#D6D2CA] text-[#111111] px-6 py-3.5 text-xs tracking-[0.2em] uppercase font-medium hover:border-[#111111] transition-colors bg-white/50"
              >
                OUR ATELIER STORY
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative aspect-[16/9] w-full border border-[#D6D2CA] overflow-hidden group shadow-lg">
              <Image
                src="/images/branding/campaign-banner.jpg"
                alt="AMBICA Campaign Atelier Banner"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-6 left-6 text-white">
                <p className="text-[10px] tracking-[0.3em] uppercase opacity-80">
                  PHOTOGRAPHED AT AMBICA ATELIER
                </p>
                <p className="font-serif text-xl sm:text-2xl tracking-wide">
                  The Modern Minimalist Wardrobe
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Shop by Category (Atelier Silhouettes) */}
      <section className="py-20 px-4 sm:px-8 max-w-[1600px] mx-auto border-b border-[#D6D2CA]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block mb-2 font-bold">
              ATELIER ARCHIVE
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#111111]">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs tracking-[0.2em] uppercase font-semibold text-[#111111] hover:underline flex items-center gap-1.5"
          >
            <span>VIEW ALL SILHOUETTES</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group border border-[#D6D2CA] bg-[#EAE7E0]/40 overflow-hidden flex flex-col justify-between transition-all hover:border-[#111111] hover:shadow-lg"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#EAE7E0]">
                <Image
                  src={cat.image || "/images/products/lilac-chanderi-front.jpg"}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5">
                  <span className="text-[10px] tracking-[0.25em] uppercase font-bold text-[#39FF14] flex items-center gap-1.5">
                    <span>EXPLORE SILHOUETTES</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>

              <div className="p-5 flex flex-col justify-between flex-1 bg-white">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-serif text-xl font-normal text-[#111111] group-hover:text-black">
                      {cat.name}
                    </h3>
                    <span className="text-[9px] tracking-wider uppercase font-semibold text-[#666666] bg-[#F5F3EE] px-2 py-0.5 border border-[#D6D2CA]">
                      {cat._count.products} PIECES
                    </span>
                  </div>
                  <p className="text-xs text-[#666666] line-clamp-2 mt-1.5 font-light leading-relaxed">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#F0ECE1] flex items-center justify-between text-[11px] tracking-wider uppercase font-semibold text-[#111111]">
                  <span>DISCOVER</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#111111] group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Curated Collections Showcase */}
      <section className="py-20 px-4 sm:px-8 max-w-[1600px] mx-auto border-b border-[#D6D2CA]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block mb-2">
              CURATED CAPSULES
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#111111]">
              Explore by Collection
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs tracking-[0.2em] uppercase font-semibold text-[#111111] hover:underline flex items-center gap-1.5"
          >
            <span>VIEW COMPLETE CATALOGUE</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {collections.map((col) => (
            <Link
              key={col.id}
              href={`/collections/${col.slug}`}
              className="group border border-[#D6D2CA] bg-[#EAE7E0]/40 overflow-hidden flex flex-col justify-between transition-all hover:border-[#111111]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAE7E0]">
                <Image
                  src={col.coverImage || "/images/branding/campaign-banner.jpg"}
                  alt={col.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <span className="text-[9px] tracking-[0.3em] uppercase text-[#777777] block mb-1">
                  CAPSULE {col.slug.toUpperCase()}
                </span>
                <h3 className="font-serif text-2xl font-normal text-[#111111] group-hover:text-black transition-colors">
                  {col.name}
                </h3>
                <p className="text-xs text-[#666666] mt-2 line-clamp-2">
                  {col.description}
                </p>
                <div className="mt-4 flex items-center gap-2 text-xs tracking-[0.2em] uppercase font-semibold text-[#111111]">
                  <span>DISCOVER PIECES</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Atelier Pillars */}
      <section className="py-20 px-4 sm:px-8 max-w-[1600px] mx-auto">
        <div className="text-center max-w-xl mx-auto mb-16">
          <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block mb-2">
            THE HOUSE CODE
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#111111]">
            Artisanal Integrity & Client Care
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-center sm:text-left">
          <div className="border border-[#D6D2CA] p-8 bg-[#EAE7E0]/30 space-y-3">
            <div className="w-10 h-10 rounded-full bg-[#111111] text-[#39FF14] flex items-center justify-center mb-4">
              <Award className="w-5 h-5 stroke-[1.5]" />
            </div>
            <h3 className="text-xs tracking-[0.2em] uppercase font-semibold text-[#111111]">
              NOBLE RAW TEXTILES
            </h3>
            <p className="text-xs text-[#555555] leading-relaxed">
              100% natural handloom Chanderi silks, certified mulberry silks, and breathable organic cotton voiles.
            </p>
          </div>

          <div className="border border-[#D6D2CA] p-8 bg-[#EAE7E0]/30 space-y-3">
            <div className="w-10 h-10 rounded-full bg-[#111111] text-[#39FF14] flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5 stroke-[1.5]" />
            </div>
            <h3 className="text-xs tracking-[0.2em] uppercase font-semibold text-[#111111]">
              MASTER HAND-EMBROIDERY
            </h3>
            <p className="text-xs text-[#555555] leading-relaxed">
              Authentic Zardozi, resham threadwork, and artisanal lace handcrafted by generational master embroiderers.
            </p>
          </div>

          <div className="border border-[#D6D2CA] p-8 bg-[#EAE7E0]/30 space-y-3">
            <div className="w-10 h-10 rounded-full bg-[#111111] text-[#39FF14] flex items-center justify-center mb-4">
              <Clock className="w-5 h-5 stroke-[1.5]" />
            </div>
            <h3 className="text-xs tracking-[0.2em] uppercase font-semibold text-[#111111]">
              EXPRESS ATELIER DISPATCH
            </h3>
            <p className="text-xs text-[#555555] leading-relaxed">
              Complimentary air courier delivery across India on orders over ₹5,000, insured from our atelier to your hands.
            </p>
          </div>

          <div className="border border-[#D6D2CA] p-8 bg-[#EAE7E0]/30 space-y-3">
            <div className="w-10 h-10 rounded-full bg-[#111111] text-[#39FF14] flex items-center justify-center mb-4">
              <Shield className="w-5 h-5 stroke-[1.5]" />
            </div>
            <h3 className="text-xs tracking-[0.2em] uppercase font-semibold text-[#111111]">
              BESPOKE CONCIERGE & RETURNS
            </h3>
            <p className="text-xs text-[#555555] leading-relaxed">
              Complimentary 7-day doorstep size exchange, personal stylist WhatsApp concierge, and bespoke fittings.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
