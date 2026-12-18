import React from "react";
import { getProductBySlugCached } from "@/lib/catalog-cache";
import { notFound } from "next/navigation";
import ProductDetailClient, {
  FullProduct,
} from "@/components/products/ProductDetailClient";
import type { Metadata } from "next";

export const revalidate = 60;

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProductBySlugCached(slug);

  if (!data) {
    return { title: "Product Not Found | ENDI CLOTHING" };
  }

  const { product } = data;
  const ogImg = product.images[0]?.url;

  return {
    title: `${product.name} | ENDI CLOTHING Women's Luxury`,
    description: product.headline || product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 160),
      images: ogImg && !ogImg.startsWith("data:") ? [{ url: ogImg }] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const data = await getProductBySlugCached(slug);

  if (!data) {
    notFound();
  }

  const { product, relatedProducts } = data;

  return (
    <ProductDetailClient
      product={product as unknown as FullProduct}
      relatedProducts={relatedProducts}
    />
  );
}
