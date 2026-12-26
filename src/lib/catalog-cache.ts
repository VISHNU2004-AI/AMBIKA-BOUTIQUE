import { unstable_cache, revalidatePath, revalidateTag } from "next/cache";
import prisma from "@/lib/prisma";

export const CATALOG_TAG = "catalog";

export function revalidateCatalog() {
  revalidateTag(CATALOG_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/shop");
}

export const getHomePageData = unstable_cache(
  async () => {
    const [
      showroomRaw,
      tickerSetting,
      speedSetting,
      activeSetting,
      collections,
      categories,
    ] = await Promise.all([
      prisma.product.findMany({
        where: {
          inShowroom: true,
          isPublished: true,
        },
        orderBy: [{ showroomOrder: "asc" }, { createdAt: "desc" }],
        include: {
          images: { orderBy: { displayOrder: "asc" } },
          variants: { orderBy: { size: "asc" } },
          category: { select: { name: true, slug: true } },
          collection: { select: { name: true, slug: true } },
        },
      }),
      prisma.storeSetting.findUnique({ where: { key: "neonTickerText" } }),
      prisma.storeSetting.findUnique({ where: { key: "tickerSpeed" } }),
      prisma.storeSetting.findUnique({ where: { key: "tickerActive" } }),
      prisma.collection.findMany({
        where: { isPublished: true },
        orderBy: { displayOrder: "asc" },
        include: {
          products: {
            where: { isPublished: true },
            take: 3,
            include: { images: { take: 1, orderBy: { displayOrder: "asc" } } },
          },
        },
      }),
      prisma.category.findMany({
        orderBy: { displayOrder: "asc" },
        include: {
          _count: {
            select: { products: { where: { isPublished: true } } },
          },
          products: {
            where: {
              isPublished: true,
              images: { some: {} },
            },
            orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
            take: 3,
            select: {
              images: {
                orderBy: { displayOrder: "asc" },
                take: 1,
                select: { url: true },
              },
            },
          },
        },
      }),
    ]);

    const categoriesWithProductImages = categories.map(({ products, ...cat }) => {
      const realProductImage = products
        .map((p) => p.images[0]?.url?.trim())
        .find((url): url is string => Boolean(url));

      return {
        ...cat,
        image: realProductImage || cat.image,
      };
    });

    return {
      showroomRaw,
      tickerText: tickerSetting?.value,
      tickerSpeed: speedSetting ? parseInt(speedSetting.value, 10) : 35,
      tickerActive: activeSetting ? activeSetting.value === "true" : true,
      collections,
      categories: categoriesWithProductImages,
    };
  },
  ["home-page-data"],
  { tags: [CATALOG_TAG], revalidate: 60 }
);

export const getPublishedProducts = unstable_cache(
  async (categorySlug?: string, showroomOnly?: boolean) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = { isPublished: true };
    if (categorySlug) where.category = { slug: categorySlug };
    if (showroomOnly) where.inShowroom = true;

    return prisma.product.findMany({
      where,
      orderBy: [{ showroomOrder: "asc" }, { createdAt: "desc" }],
      include: {
        images: { orderBy: { displayOrder: "asc" } },
        variants: { orderBy: { size: "asc" } },
        category: true,
        collection: true,
      },
    });
  },
  ["published-products"],
  { tags: [CATALOG_TAG], revalidate: 60 }
);

export const getCategoriesCached = unstable_cache(
  async () => {
    const categories = await prisma.category.findMany({
      orderBy: { displayOrder: "asc" },
      include: {
        _count: {
          select: { products: { where: { isPublished: true } } },
        },
        products: {
          where: {
            isPublished: true,
            images: { some: {} },
          },
          orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
          take: 3,
          select: {
            images: {
              orderBy: { displayOrder: "asc" },
              take: 1,
              select: { url: true },
            },
          },
        },
      },
    });

    return categories.map(({ products, ...cat }) => {
      const realProductImage = products
        .map((p) => p.images[0]?.url?.trim())
        .find((url): url is string => Boolean(url));

      return {
        ...cat,
        image: realProductImage || cat.image,
      };
    });
  },
  ["categories-list"],
  { tags: [CATALOG_TAG], revalidate: 60 }
);

export const getCollectionsCached = unstable_cache(
  async () => {
    return prisma.collection.findMany({
      orderBy: { displayOrder: "asc" },
      include: {
        _count: {
          select: { products: { where: { isPublished: true } } },
        },
      },
    });
  },
  ["collections-list"],
  { tags: [CATALOG_TAG], revalidate: 60 }
);

export const getShopCatalogData = unstable_cache(
  async (params: {
    categorySlug?: string;
    collectionSlug?: string;
    sort?: string;
    search?: string;
    size?: string;
    priceRange?: string;
  }) => {
    const {
      categorySlug,
      collectionSlug,
      sort = "featured",
      search,
      size,
      priceRange,
    } = params;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = { isPublished: true };

    if (categorySlug) where.category = { slug: categorySlug };
    if (collectionSlug) where.collection = { slug: collectionSlug };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { headline: { contains: search } },
        { productCode: { contains: search } },
      ];
    }

    if (size) {
      where.variants = {
        some: { size, stock: { gt: 0 } },
      };
    }

    if (priceRange === "under-5000") {
      where.basePrice = { lte: 5000 };
    } else if (priceRange === "5000-10000") {
      where.basePrice = { gte: 5000, lte: 10000 };
    } else if (priceRange === "above-10000") {
      where.basePrice = { gte: 10000 };
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let orderBy: any = { createdAt: "desc" };
    if (sort === "price-asc") {
      orderBy = { basePrice: "asc" };
    } else if (sort === "price-desc") {
      orderBy = { basePrice: "desc" };
    } else if (sort === "featured") {
      orderBy = [{ isFeatured: "desc" }, { showroomOrder: "asc" }];
    }

    const [products, categories, collections] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        include: {
          images: { orderBy: { displayOrder: "asc" } },
          variants: { orderBy: { size: "asc" } },
          category: true,
          collection: true,
        },
      }),
      prisma.category.findMany({
        orderBy: { displayOrder: "asc" },
        include: {
          _count: { select: { products: { where: { isPublished: true } } } },
        },
      }),
      prisma.collection.findMany({
        where: { isPublished: true },
        orderBy: { displayOrder: "asc" },
      }),
    ]);

    return { products, categories, collections };
  },
  ["shop-catalog-data"],
  { tags: [CATALOG_TAG], revalidate: 60 }
);

export const getProductBySlugCached = unstable_cache(
  async (slug: string) => {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        images: { orderBy: { displayOrder: "asc" } },
        variants: { orderBy: { size: "asc" } },
        category: { select: { name: true, slug: true } },
        collection: { select: { name: true, slug: true } },
      },
    });

    if (!product) return null;

    const orConditions = [
      ...(product.categoryId ? [{ categoryId: product.categoryId }] : []),
      ...(product.collectionId ? [{ collectionId: product.collectionId }] : []),
    ];

    const relatedProducts = await prisma.product.findMany({
      where: {
        isPublished: true,
        NOT: { id: product.id },
        ...(orConditions.length > 0 ? { OR: orConditions } : {}),
      },
      take: 4,
      include: {
        images: { orderBy: { displayOrder: "asc" } },
        variants: { orderBy: { size: "asc" } },
        category: true,
      },
    });

    return { product, relatedProducts };
  },
  ["product-by-slug"],
  { tags: [CATALOG_TAG], revalidate: 60 }
);

export const getCollectionBySlugCached = unstable_cache(
  async (slug: string) => {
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

    if (!collection) return null;

    const otherCollections = await prisma.collection.findMany({
      where: {
        isPublished: true,
        NOT: { id: collection.id },
      },
    });

    return { collection, otherCollections };
  },
  ["collection-by-slug"],
  { tags: [CATALOG_TAG], revalidate: 60 }
);

export const getSettingsMapCached = unstable_cache(
  async () => {
    const settings = await prisma.storeSetting.findMany();
    const map: Record<string, string> = {};
    settings.forEach((s) => {
      map[s.key] = s.value;
    });
    return map;
  },
  ["store-settings-map"],
  { tags: [CATALOG_TAG], revalidate: 60 }
);
