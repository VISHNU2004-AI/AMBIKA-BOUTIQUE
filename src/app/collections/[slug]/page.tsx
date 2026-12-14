import React from "react";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";

export const dynamic = "force-dynamic";

interface CollectionPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;

  const collection = await prisma.collection.findUnique({
    where: { slug },
    include: {
      products: {
        where: { isPublished: true },
        include: {
          images: { orderBy: { displayOrder: "asc" } },
          variants: { orderBy: { size: "asc" } },
          category: true,
        },
      },
    },
  });

  if (!collection) {
    notFound();
  }

  const otherCollections = await prisma.collection.findMany({
    where: {
      isPublished: true,
      NOT: { id: collection.id },
    },
  });

  return (
    <div className="bg-[#F5F3EE] min-h-screen">
      {/* Editorial Collection Banner */}
      <div className="relative w-full h-[320px] sm:h-[420px] lg:h-[480px] bg-[#111111] overflow-hidden border-b border-[#D6D2CA]">
        <Image
          src={collection.coverImage || "/images/branding/campaign-banner.jpg"}
          alt={collection.name}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end">
          <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-8 pb-12 text-white">
            <span className="text-[10px] tracking-[0.35em] uppercase text-[#39FF14] block mb-2 font-bold">
              AMBICA CAPSULE EDITION
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal tracking-wide">
              {collection.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#EAE7E0] max-w-xl mt-3 font-light leading-relaxed">
              {collection.description}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-12">
        <div className="flex items-center justify-between pb-6 border-b border-[#D6D2CA] mb-8 text-xs">
          <div className="flex items-center gap-2 text-[10px] tracking-[0.3em] uppercase text-[#777777]">
            <Link href="/" className="hover:underline">
              HOME
            </Link>
            <span>/</span>
            <Link href="/shop" className="hover:underline">
              COLLECTIONS
            </Link>
            <span>/</span>
            <span className="text-[#111111] font-semibold">{collection.name}</span>
          </div>

          <div className="tracking-[0.2em] uppercase text-[#777777]">
            {collection.products.length}{" "}
            {collection.products.length === 1 ? "PIECE" : "PIECES"}
          </div>
        </div>

        {/* Collection Products Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
          {collection.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Other Collections Carousel */}
        {otherCollections.length > 0 && (
          <div className="mt-24 pt-12 border-t border-[#D6D2CA]">
            <h3 className="font-serif text-2xl font-normal text-[#111111] mb-6">
              More Capsules from the Atelier
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {otherCollections.map((col) => (
                <Link
                  key={col.id}
                  href={`/collections/${col.slug}`}
                  className="group border border-[#D6D2CA] p-6 bg-[#EAE7E0]/40 flex justify-between items-center hover:border-[#111111] transition-all"
                >
                  <div>
                    <span className="text-[9px] tracking-[0.3em] uppercase text-[#777777] block mb-1">
                      VIEW CAPSULE
                    </span>
                    <h4 className="font-serif text-xl font-normal text-[#111111]">
                      {col.name}
                    </h4>
                  </div>
                  <span className="text-xs tracking-wider uppercase font-semibold text-[#111111] group-hover:translate-x-1 transition-transform">
                    EXPLORE →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
