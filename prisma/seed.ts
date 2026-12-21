import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌸 Seeding ENDI CLOTHING Luxury Fashion database...");

  // Clean existing data
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.category.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.storeSetting.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();

  // 1. Users
  const admin = await prisma.user.create({
    data: {
      email: "admin@endi.fashion",
      name: "ENDI CLOTHING Creative Director",
      phone: "+91 98200 12345",
      passwordHash: "Vishnu2004",
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.create({
    data: {
      email: "client@endi.fashion",
      name: "Aanya Sharma",
      phone: "+91 98111 22334",
      passwordHash: "client123",
      role: "CUSTOMER",
    },
  });

  await prisma.address.create({
    data: {
      userId: customer.id,
      fullName: "Aanya Sharma",
      phone: "+91 98111 22334",
      addressLine1: "Penthouse 12B, Lodha Bellissimo",
      addressLine2: "N.M. Joshi Marg, Mahalaxmi",
      city: "Mumbai",
      state: "Maharashtra",
      postalCode: "400011",
      country: "India",
      isDefault: true,
    },
  });

  // 2. Categories requested by user
  const catBlouse = await prisma.category.create({
    data: {
      name: "Blouse",
      slug: "blouse",
      description: "Structured raw silk blouses, liquid satin wrap tops, and artisanal statement cholis.",
      image: "/images/products/magenta-crop-front.jpg",
      displayOrder: 1,
    },
  });

  const catSuitKurti = await prisma.category.create({
    data: {
      name: "Suit & Kurti Sets",
      slug: "suit-kurti-sets",
      description: "Handloom Chanderi silk kurtas, tailored dhoti salwars, and delicate zardozi sets.",
      image: "/images/products/lilac-chanderi-front.jpg",
      displayOrder: 2,
    },
  });

  const catLehengaCouture = await prisma.category.create({
    data: {
      name: "Lehenga & Couture",
      slug: "lehenga-couture",
      description: "Grand 32-kali kalidar anarkalis, bridal lehengas, and heirloom hand-embroidered ensembles.",
      image: "/images/products/emerald-anarkali-front.jpg",
      displayOrder: 3,
    },
  });

  const catIndoWestern = await prisma.category.create({
    data: {
      name: "Indo-Western & Gowns",
      slug: "indo-western-gowns",
      description: "Asymmetric raw silk co-ords, fluid evening gowns, and contemporary fusion silhouettes.",
      image: "/images/products/ivory-coord-front.jpg",
      displayOrder: 4,
    },
  });

  await prisma.category.createMany({
    data: [
      {
        name: "Short Dress",
        slug: "short-dress",
        description: "Tailored mini silhouettes, airy cocktail dresses, and contemporary day-to-evening short dresses.",
        displayOrder: 5,
      },
      {
        name: "Anarkali",
        slug: "anarkali",
        description: "Floor-grazing kalidar anarkalis, hand-embroidered festive flares, and timeless flowing silhouettes.",
        displayOrder: 6,
      },
      {
        name: "Body Cone",
        slug: "body-cone",
        description: "Sculpted figure-hugging silhouettes, evening statement cuts, and modern minimalist body cone dresses.",
        displayOrder: 7,
      },
    ],
  });

  // 3. Collections
  const colSummerAtelier = await prisma.collection.create({
    data: {
      name: "Summer / Autumn Atelier 2026",
      slug: "summer-autumn-2026",
      description: "An homage to modern minimalism and artisanal heritage.",
      coverImage: "/images/branding/campaign-banner.jpg",
      isPublished: true,
      displayOrder: 1,
    },
  });

  const colFestiveOccasion = await prisma.collection.create({
    data: {
      name: "Festive Occasion",
      slug: "festive-occasion",
      description: "Luminous jewel tones and opulent metallic embellishments.",
      coverImage: "/images/products/emerald-anarkali-front.jpg",
      isPublished: true,
      displayOrder: 2,
    },
  });

  // 4. Products with Mannequin Front & Back Photos
  const productsData = [
    {
      name: "Lilac Chanderi Silk Kurta & Flared Palazzo Set",
      slug: "lilac-chanderi-kurta-set",
      headline: "Artisanal Chanderi Silk • Delicate Zari Resham Embroidery",
      description:
        "Woven in handspun Chanderi silk, this ensemble marries regal delicacy with modern ease. Features a clean V-neckline framed with intricate golden zardozi embroidery, quarter sleeves with border accents, and fluid wide-leg palazzo pants. Accompanied by a diaphanous organza dupatta with scalloped borders and scattered sequin spray. Finished at the back with a keyhole cut-out and handmade artisanal tassels.",
      fabricCare:
        "Fabric: 100% Handloom Chanderi Silk with Mulmul Cotton lining. Dupatta: Pure Silk Organza. Care: Professional Dry Clean Only. Store in breathable muslin bag away from direct sunlight.",
      details:
        "• V-neckline with gold threadwork\n• Three-quarter sleeves with scalloped cuffs\n• Flared palazzo with elasticated back waist & drawstrings\n• Sheer dupatta with subtle sequin droplets\n• Back keyhole closure with dual artisanal tassels\n• Made in India by master artisans",
      basePrice: 9500,
      salePrice: 7850,
      isPublished: true,
      isFeatured: true,
      inShowroom: true,
      showroomOrder: 1,
      categoryId: catSuitKurti.id,
      collectionId: colSummerAtelier.id,
      frontImage: "/images/products/lilac-chanderi-front.jpg",
      backImage: "/images/products/lilac-chanderi-back.jpg",
      color: "Lilac Lavender",
      colorHex: "#C3B1E1",
      sizes: [
        { size: "XS", stock: 8 },
        { size: "S", stock: 14 },
        { size: "M", stock: 12 },
        { size: "L", stock: 7 },
        { size: "XL", stock: 4 },
      ],
    },
    {
      name: "Blush Pink Hand-Laced Salwar Suit Set",
      slug: "blush-pink-salwar-suit",
      headline: "Mulmul Silk Blend • Vintage Crochet Lace Details",
      description:
        "An ode to romantic nostalgia, cut from breathable mulmul silk in an ethereal blush pink palette. Accented with delicate cotton-crochet lace bordering the square scoop neckline, bell sleeves, and side slits. Paired with billowy dhoti-style gathered salwars detailed with playful tassel ties at the ankles, and a coordinated lightweight dupatta.",
      fabricCare:
        "Fabric: Premium Cotton-Silk Blend with soft voile lining. Care: Hand wash separately in cold water with gentle detergent or Dry Clean.",
      details:
        "• Modest scoop neck with white crochet lace\n• Relaxed straight silhouette tunic\n• Dhoti salwar pants with ankle drawstring tassels\n• Lightweight drape dupatta\n• Breathable all-season fabric\n• Master tailored silhouette",
      basePrice: 7200,
      salePrice: 6450,
      isPublished: true,
      isFeatured: true,
      inShowroom: true,
      showroomOrder: 2,
      categoryId: catSuitKurti.id,
      collectionId: colSummerAtelier.id,
      frontImage: "/images/products/blush-salwar-front.jpg",
      backImage: "/images/products/blush-salwar-back.jpg",
      color: "Blush Rose",
      colorHex: "#FADADD",
      sizes: [
        { size: "XS", stock: 5 },
        { size: "S", stock: 10 },
        { size: "M", stock: 15 },
        { size: "L", stock: 9 },
        { size: "XL", stock: 3 },
      ],
    },
    {
      name: "Wine Silk Cropped Blouse with Sheer Bishop Sleeves",
      slug: "wine-silk-cropped-blouse",
      headline: "Structured Raw Silk • Organza Sleeves • Beaded Trim",
      description:
        "A striking statement piece designed for modern festive styling. Structured in heavyweight magenta wine raw silk, this cropped jacket-blouse features an architectural notched lapel collar edged with micro-gold beading, concealed front closure, and dramatic sheer organza bishop sleeves that taper into fitted buttoned cuffs.",
      fabricCare:
        "Fabric: Bodice: 100% Pure Raw Silk. Sleeves: Lightweight Silk Organza. Care: Specialist Dry Clean Only.",
      details:
        "• Structured cropped torso silhouette\n• Notched collar with golden pearl border\n• Sheer bishop sleeves with structured cuff buttons\n• Concealed front hook closure\n• Clean vertical princess seams\n• Pair with high-waisted lehengas or tailored trousers",
      basePrice: 5500,
      salePrice: 4890,
      isPublished: true,
      isFeatured: true,
      inShowroom: true,
      showroomOrder: 3,
      categoryId: catBlouse.id,
      collectionId: colFestiveOccasion.id,
      frontImage: "/images/products/magenta-crop-front.jpg",
      backImage: "/images/products/magenta-crop-back.jpg",
      color: "Wine Magenta",
      colorHex: "#8B004F",
      sizes: [
        { size: "XS", stock: 6 },
        { size: "S", stock: 12 },
        { size: "M", stock: 10 },
        { size: "L", stock: 5 },
        { size: "XL", stock: 2 },
      ],
    },
    {
      name: "Midnight Navy Satin Wrap Blouse with Sash",
      slug: "midnight-navy-satin-wrap-blouse",
      headline: "High-Lustre Liquid Satin • Wrap Tie Silhouette",
      description:
        "Effortless evening elegance. Crafted from heavyweight liquid satin that drapes fluidly against the silhouette. Features a flattering surplice crossover front, generous puffed balloon sleeves, and an elongated self-fabric sash that ties gracefully at the waist or side. Rich, deep midnight navy with luminous sheen.",
      fabricCare:
        "Fabric: Heavyweight Viscose Silk Satin. Care: Gentle dry clean or cool hand wash. Steam on reverse low heat.",
      details:
        "• Classic wrap silhouette with adjustable waist sash\n• Elegant surplice V-neckline\n• Voluminous sleeves with buttoned cuffs\n• Hip-length fluted hem\n• Luxurious liquid sheen finish\n• Transitions seamlessly from boutique soirées to formal dinners",
      basePrice: 4800,
      salePrice: 4250,
      isPublished: true,
      isFeatured: true,
      inShowroom: true,
      showroomOrder: 4,
      categoryId: catBlouse.id,
      collectionId: colSummerAtelier.id,
      frontImage: "/images/products/navy-wrap-front.jpg",
      backImage: "/images/products/navy-wrap-back.jpg",
      color: "Midnight Navy",
      colorHex: "#1B2A4A",
      sizes: [
        { size: "XS", stock: 7 },
        { size: "S", stock: 15 },
        { size: "M", stock: 12 },
        { size: "L", stock: 8 },
        { size: "XL", stock: 4 },
      ],
    },
    {
      name: "Emerald Silk Anarkali Gown with Zardozi Work",
      slug: "emerald-silk-anarkali-gown",
      headline: "Pure Silk Anarkali • Heritage Floral Zari Borders",
      description:
        "A showstopper for celebratory evenings. Tailored from opulent emerald green mulberry silk with a grand 32-kali flare. The yoke is richly ornamented with hand-worked dabka, nakshi, and resham thread embroidery. Accompanied by a scalloped sheer organza dupatta with intricate floral vine borders and tone-on-tone churidar pants.",
      fabricCare:
        "Fabric: Pure Mulberry Silk. Yoke: Hand-embroidered Zardozi. Dupatta: Silk Organza. Care: Premium Dry Clean Only.",
      details:
        "• Kalidar flared floor-length silhouette\n• Intricately embellished yoke & sleeve borders\n• Back keyhole neck with jeweled latkan tassels\n• Includes embroidered sheer dupatta & matching churidar\n• Internal soft lining for ultimate comfort\n• Designed for heirloom longevity",
      basePrice: 16800,
      salePrice: 14500,
      isPublished: true,
      isFeatured: true,
      inShowroom: true,
      showroomOrder: 5,
      categoryId: catLehengaCouture.id,
      collectionId: colFestiveOccasion.id,
      frontImage: "/images/products/emerald-anarkali-front.jpg",
      backImage: "/images/products/emerald-anarkali-back.jpg",
      color: "Emerald Green",
      colorHex: "#0D5C3A",
      sizes: [
        { size: "XS", stock: 4 },
        { size: "S", stock: 8 },
        { size: "M", stock: 9 },
        { size: "L", stock: 6 },
        { size: "XL", stock: 3 },
      ],
    },
    {
      name: "Ivory & Champagne Gold Raw Silk Asymmetric Co-ord Set",
      slug: "ivory-gold-silk-coord-set",
      headline: "Raw Silk Tailoring • Asymmetric Hemline • Wide Trousers",
      description:
        "The epitome of contemporary Indian couture. An ivory raw silk longline vest blouse featuring a high mandarin collar and a dramatic sweeping asymmetric cascade on one side, adorned with subtle champagne gold floral vine embroidery. Paired with high-waisted, double-pleated wide-leg trousers tailored to perfection.",
      fabricCare:
        "Fabric: 100% Handwoven Raw Silk (Matka Silk). Care: Professional Dry Clean Only.",
      details:
        "• Mandarin collar with asymmetric cascading front panel\n• Delicate champagne gold thread embroidery\n• High-waisted wide-leg tailored trousers with deep pleats\n• Functional side pockets on trousers\n• Fully lined in breathable mulmul cotton\n• Bold editorial silhouette",
      basePrice: 12900,
      salePrice: 11200,
      isPublished: true,
      isFeatured: true,
      inShowroom: true,
      showroomOrder: 6,
      categoryId: catIndoWestern.id,
      collectionId: colSummerAtelier.id,
      frontImage: "/images/products/ivory-coord-front.jpg",
      backImage: "/images/products/ivory-coord-back.jpg",
      color: "Ivory & Champagne",
      colorHex: "#F3EDE2",
      sizes: [
        { size: "XS", stock: 5 },
        { size: "S", stock: 11 },
        { size: "M", stock: 10 },
        { size: "L", stock: 7 },
        { size: "XL", stock: 2 },
      ],
    },
  ];

  for (const item of productsData) {
    const product = await prisma.product.create({
      data: {
        name: item.name,
        slug: item.slug,
        headline: item.headline,
        description: item.description,
        fabricCare: item.fabricCare,
        details: item.details,
        basePrice: item.basePrice,
        salePrice: item.salePrice,
        isPublished: item.isPublished,
        isFeatured: item.isFeatured,
        inShowroom: item.inShowroom,
        showroomOrder: item.showroomOrder,
        categoryId: item.categoryId,
        collectionId: item.collectionId,
      },
    });

    // Create Front Image
    await prisma.productImage.create({
      data: {
        productId: product.id,
        url: item.frontImage,
        alt: `${item.name} - Front View`,
        isFront: true,
        isBack: false,
        displayOrder: 1,
      },
    });

    // Create Back Image
    await prisma.productImage.create({
      data: {
        productId: product.id,
        url: item.backImage,
        alt: `${item.name} - Back View`,
        isFront: false,
        isBack: true,
        displayOrder: 2,
      },
    });

    // Create Variants
    for (const s of item.sizes) {
      await prisma.productVariant.create({
        data: {
          productId: product.id,
          size: s.size,
          color: item.color,
          colorHex: item.colorHex,
          sku: `${item.slug.toUpperCase().slice(0, 8)}-${s.size}`,
          stock: s.stock,
          priceAdjustment: 0,
        },
      });
    }
  }

  // 5. Coupons
  await prisma.coupon.createMany({
    data: [
      {
        code: "ENDI10",
        discountType: "PERCENT",
        discountValue: 10,
        minOrderValue: 2000,
        isActive: true,
      },
      {
        code: "FESTIVE500",
        discountType: "FIXED",
        discountValue: 500,
        minOrderValue: 4000,
        isActive: true,
      },
      {
        code: "FIRSTBUY",
        discountType: "PERCENT",
        discountValue: 15,
        minOrderValue: 3000,
        isActive: true,
      },
    ],
  });

  // 6. Store Settings
  const settings = [
    {
      key: "neonTickerText",
      value:
        "ENDI CLOTHING — MADE TO BE WORN • DISCOVER THE COLLECTION • NEW SEASON / NEW STORIES • TIMELESS CRAFT & MODERN SILHOUETTES • COMPLIMENTARY EXPRESS SHIPPING ACROSS INDIA",
      description: "Neon-green horizontal marquee ticker messages",
    },
    {
      key: "tickerSpeed",
      value: "35",
      description: "Speed in seconds for one complete marquee cycle",
    },
    {
      key: "tickerActive",
      value: "true",
      description: "Show or hide the neon ticker",
    },
    {
      key: "announcementBar",
      value: "Complimentary express shipping across India on orders above ₹5,000",
      description: "Top slim announcement banner text",
    },
    {
      key: "freeShippingThreshold",
      value: "5000",
      description: "Minimum cart subtotal for free shipping in INR",
    },
    {
      key: "standardShippingFee",
      value: "250",
      description: "Flat shipping charge when below threshold",
    },
    {
      key: "contactEmail",
      value: "concierge@endi.fashion",
      description: "Store customer care email",
    },
    {
      key: "contactPhone",
      value: "+91 98200 12345",
      description: "Concierge WhatsApp and phone line",
    },
    {
      key: "boutiqueAddress",
      value: "ENDI CLOTHING Atelier & Showroom, 14 Kala Ghoda, Fort, Mumbai 400001",
      description: "Physical showroom address",
    },
  ];

  for (const s of settings) {
    await prisma.storeSetting.create({
      data: s,
    });
  }

  // 7. Seed sample orders so Admin Dashboard has real data from day one
  const lilac = await prisma.product.findUnique({
    where: { slug: "lilac-chanderi-kurta-set" },
    include: { variants: true },
  });

  const navy = await prisma.product.findUnique({
    where: { slug: "midnight-navy-satin-wrap-blouse" },
    include: { variants: true },
  });

  if (lilac && navy) {
    const order1 = await prisma.order.create({
      data: {
        orderNumber: "ENDI-2026-9041",
        userId: customer.id,
        customerName: "Aanya Sharma",
        customerEmail: "client@endi.fashion",
        customerPhone: "+91 98111 22334",
        shippingAddress:
          "Penthouse 12B, Lodha Bellissimo, N.M. Joshi Marg, Mahalaxmi, Mumbai, Maharashtra 400011",
        subtotal: 7850,
        shippingFee: 0,
        discountAmount: 785,
        totalAmount: 7065,
        paymentMethod: "UPI",
        paymentStatus: "COMPLETED",
        orderStatus: "PROCESSING",
        trackingNumber: "DEL-9041-IN",
        trackingCourier: "BlueDart Express",
        notes: "Gift packaging requested with handwritten ENDI CLOTHING calligraphy note.",
      },
    });

    await prisma.orderItem.create({
      data: {
        orderId: order1.id,
        productId: lilac.id,
        variantId: lilac.variants[1]?.id,
        productName: lilac.name,
        productImage: "/images/products/lilac-chanderi-front.jpg",
        size: "S",
        color: "Lilac Lavender",
        unitPrice: 7850,
        quantity: 1,
        totalPrice: 7850,
      },
    });

    const order2 = await prisma.order.create({
      data: {
        orderNumber: "ENDI-2026-9042",
        customerName: "Rhea Kapur",
        customerEmail: "rhea.kapur@gmail.com",
        customerPhone: "+91 99201 55667",
        shippingAddress: "Bungalow 4, Golf Links, New Delhi, Delhi 110003",
        subtotal: 4250,
        shippingFee: 250,
        discountAmount: 0,
        totalAmount: 4500,
        paymentMethod: "PHONEPE",
        paymentStatus: "COMPLETED",
        orderStatus: "SHIPPED",
        trackingNumber: "BD-8849-ND",
        trackingCourier: "BlueDart Express",
      },
    });

    await prisma.orderItem.create({
      data: {
        orderId: order2.id,
        productId: navy.id,
        variantId: navy.variants[1]?.id,
        productName: navy.name,
        productImage: "/images/products/navy-wrap-front.jpg",
        size: "S",
        color: "Midnight Navy",
        unitPrice: 4250,
        quantity: 1,
        totalPrice: 4250,
      },
    });
  }

  console.log("✅ Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
