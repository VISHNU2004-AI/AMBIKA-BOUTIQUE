import React from "react";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import ProductDetailClient, {
  FullProduct,
} from "@/components/products/ProductDetailClient";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { images: true },
  });

  if (!product) {
    return { title: "Product Not Found | AMBICA" };
  }

  return {
    title: `${product.name} | AMBICA Women's Luxury`,
    description: product.headline || product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 160),
      images: product.images[0]?.url ? [{ url: product.images[0].url }] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { displayOrder: "asc" } },
      variants: { orderBy: { size: "asc" } },
      category: { select: { name: true, slug: true } },
      collection: { select: { name: true, slug: true } },
    },
  });

  if (!product) {
    notFound();
  }

  // Fetch related products
  const relatedProducts = await prisma.product.findMany({
    where: {
      isPublished: true,
      NOT: { id: product.id },
      OR: [
        { categoryId: product.categoryId },
        { collectionId: product.collectionId },
      ],
    },
    take: 4,
    include: {
      images: { orderBy: { displayOrder: "asc" } },
      variants: { orderBy: { size: "asc" } },
      category: true,
    },
  });

  return (
    <ProductDetailClient
      product={product as unknown as FullProduct}
      relatedProducts={relatedProducts}
    />
  );
}
