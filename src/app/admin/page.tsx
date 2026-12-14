import React from "react";
import prisma from "@/lib/prisma";
import Link from "next/link";
import {
  TrendingUp,
  ShoppingBag,
  Shirt,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Layers,
  Settings,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [orders, products, lowStockVariants] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    prisma.product.findMany({
      include: {
        variants: true,
        images: true,
      },
    }),
    prisma.productVariant.findMany({
      where: { stock: { lte: 5 } },
      include: { product: true },
    }),
  ]);

  const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0);
  const showroomProducts = products.filter((p) => p.inShowroom);

  return (
    <div className="space-y-10">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#2A2A2A] gap-4">
        <div>
          <span className="text-[10px] tracking-[0.3em] uppercase text-[#39FF14] font-bold block mb-1">
            EXECUTIVE ATELIER SUITE
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#F5F3EE]">
            Boutique Operations & Analytics
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="bg-[#39FF14] text-[#111111] px-4 py-2 text-xs tracking-wider uppercase font-bold hover:bg-[#32e012] transition-colors"
          >
            + New Silhouette
          </Link>
          <Link
            href="/admin/showroom"
            className="border border-[#333333] bg-[#1E1E1E] text-[#F5F3EE] px-4 py-2 text-xs tracking-wider uppercase font-semibold hover:border-[#F5F3EE] transition-colors"
          >
            Curate Showroom
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1 */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 space-y-2">
          <div className="flex items-center justify-between text-[#888888] text-xs">
            <span className="tracking-widest uppercase font-semibold">
              TOTAL REVENUE
            </span>
            <TrendingUp className="w-4 h-4 text-[#39FF14]" />
          </div>
          <p className="font-serif text-3xl font-bold text-[#F5F3EE]">
            ₹{totalRevenue.toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] text-[#777777]">
            Across {orders.length} confirmed atelier transactions
          </p>
        </div>

        {/* Metric 2 */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 space-y-2">
          <div className="flex items-center justify-between text-[#888888] text-xs">
            <span className="tracking-widest uppercase font-semibold">
              ORDERS FULFILLED
            </span>
            <ShoppingBag className="w-4 h-4 text-[#39FF14]" />
          </div>
          <p className="font-serif text-3xl font-bold text-[#F5F3EE]">
            {orders.length}
          </p>
          <p className="text-[11px] text-[#777777]">
            BlueDart Air Express tracking active
          </p>
        </div>

        {/* Metric 3 */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 space-y-2">
          <div className="flex items-center justify-between text-[#888888] text-xs">
            <span className="tracking-widest uppercase font-semibold">
              ACTIVE SILHOUETTES
            </span>
            <Shirt className="w-4 h-4 text-[#39FF14]" />
          </div>
          <p className="font-serif text-3xl font-bold text-[#F5F3EE]">
            {products.length}
          </p>
          <p className="text-[11px] text-[#39FF14]">
            {showroomProducts.length} featured on homepage showroom
          </p>
        </div>

        {/* Metric 4 */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 space-y-2">
          <div className="flex items-center justify-between text-[#888888] text-xs">
            <span className="tracking-widest uppercase font-semibold">
              LOW STOCK ALERTS
            </span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <p className="font-serif text-3xl font-bold text-amber-400">
            {lowStockVariants.length}
          </p>
          <p className="text-[11px] text-[#777777]">
            Variants under 5 pieces in stock
          </p>
        </div>
      </div>

      {/* Recent Orders Ledger */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#2A2A2A]">
          <div>
            <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#F5F3EE]">
              RECENT ATELIER ORDERS
            </h2>
            <p className="text-[11px] text-[#777777] mt-0.5">
              Live customer reservations from Mumbai, Delhi & Pan-India
            </p>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs text-[#39FF14] hover:underline tracking-wider uppercase font-semibold"
          >
            VIEW ALL ({orders.length}) →
          </Link>
        </div>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#2A2A2A] text-[#888888] text-[10px] tracking-wider uppercase">
                <th className="py-3 px-3">Order Ref</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Items</th>
                <th className="py-3 px-3">Total Amount</th>
                <th className="py-3 px-3">Payment</th>
                <th className="py-3 px-3">Fulfillment Status</th>
                <th className="py-3 px-3">Tracking</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242424]">
              {orders.slice(0, 5).map((order) => (
                <tr key={order.id} className="hover:bg-[#202020] transition-colors">
                  <td className="py-3.5 px-3 font-mono font-bold text-[#F5F3EE]">
                    {order.orderNumber}
                  </td>
                  <td className="py-3.5 px-3">
                    <p className="font-medium text-[#F5F3EE]">{order.customerName}</p>
                    <p className="text-[11px] text-[#777777]">{order.customerEmail}</p>
                  </td>
                  <td className="py-3.5 px-3 text-[#AAAAAA]">
                    {order.items.length} {order.items.length === 1 ? "piece" : "pieces"}
                  </td>
                  <td className="py-3.5 px-3 font-serif font-semibold text-[#F5F3EE]">
                    ₹{order.totalAmount.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-[#252525] text-[#AAAAAA]">
                      {order.paymentMethod}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="inline-block bg-[#111111] text-[#39FF14] text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 border border-[#39FF14]/40">
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-[11px] text-[#888888]">
                    {order.trackingNumber || "Pending"}
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <Link
                      href="/admin/orders"
                      className="text-[#39FF14] hover:underline font-semibold"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Access Tiles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/admin/showroom"
          className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 hover:border-[#39FF14] transition-all group"
        >
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-5 h-5 text-[#39FF14]" />
            <h3 className="text-xs font-bold tracking-widest uppercase text-[#F5F3EE]">
              Showroom Curation
            </h3>
          </div>
          <p className="text-xs text-[#777777] leading-relaxed">
            Reorder the full-body mannequins, select default active looks, and customize the live neon marquee ticker.
          </p>
          <span className="inline-block mt-4 text-xs font-semibold text-[#39FF14] group-hover:translate-x-1 transition-transform">
            Open Showroom Studio →
          </span>
        </Link>

        <Link
          href="/admin/inventory"
          className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 hover:border-[#39FF14] transition-all group"
        >
          <div className="flex items-center gap-3 mb-2">
            <Layers className="w-5 h-5 text-[#39FF14]" />
            <h3 className="text-xs font-bold tracking-widest uppercase text-[#F5F3EE]">
              Inventory Controller
            </h3>
          </div>
          <p className="text-xs text-[#777777] leading-relaxed">
            Manage stock levels across sizes XS–XL, review low-inventory warnings, and prevent out-of-stock orders.
          </p>
          <span className="inline-block mt-4 text-xs font-semibold text-[#39FF14] group-hover:translate-x-1 transition-transform">
            Inspect Stock Levels →
          </span>
        </Link>

        <Link
          href="/admin/settings"
          className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 hover:border-[#39FF14] transition-all group"
        >
          <div className="flex items-center gap-3 mb-2">
            <Settings className="w-5 h-5 text-[#39FF14]" />
            <h3 className="text-xs font-bold tracking-widest uppercase text-[#F5F3EE]">
              Boutique Settings
            </h3>
          </div>
          <p className="text-xs text-[#777777] leading-relaxed">
            Edit announcement text, free shipping thresholds, concierge WhatsApp numbers, and physical showroom address.
          </p>
          <span className="inline-block mt-4 text-xs font-semibold text-[#39FF14] group-hover:translate-x-1 transition-transform">
            Configure Parameters →
          </span>
        </Link>
      </div>
    </div>
  );
}
