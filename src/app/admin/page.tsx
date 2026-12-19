import React from "react";
import prisma from "@/lib/prisma";
import Link from "next/link";
import {
  TrendingUp,
  ShoppingBag,
  Shirt,
  AlertTriangle,
  Sparkles,
  Layers,
  Settings,
  Tag,
  Calendar,
} from "lucide-react";
import {
  formatOrderDate,
  formatOrderTime,
  formatINR,
  getOrderStatusBadgeClass,
  getPaymentStatusBadgeClass,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [orders, products, lowStockVariants] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    prisma.product.findMany({
      select: {
        id: true,
        isPublished: true,
        inShowroom: true,
      },
    }),
    prisma.productVariant.findMany({
      where: { stock: { lte: 5 } },
      orderBy: { stock: "asc" },
      take: 12,
      include: {
        product: {
          select: {
            id: true,
            name: true,
            productCode: true,
            slug: true,
          },
        },
      },
    }),
  ]);

  const activeOrders = orders.filter(
    (o) => o.orderStatus !== "CANCELLED" && o.orderStatus !== "REFUNDED"
  );
  const totalRevenue = activeOrders.reduce((acc, o) => acc + o.totalAmount, 0);
  const avgOrderValue =
    activeOrders.length > 0 ? Math.round(totalRevenue / activeOrders.length) : 0;

  const pendingCount = orders.filter(
    (o) => o.orderStatus === "CONFIRMED" || o.orderStatus === "PROCESSING"
  ).length;
  const deliveredCount = orders.filter((o) => o.orderStatus === "DELIVERED").length;
  const shippedCount = orders.filter((o) => o.orderStatus === "SHIPPED").length;

  const publishedProducts = products.filter((p) => p.isPublished);
  const showroomProducts = products.filter((p) => p.inShowroom && p.isPublished);
  const outOfStockCount = lowStockVariants.filter((v) => v.stock === 0).length;

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#2A2A2A] gap-4">
        <div>
          <span className="text-[10px] tracking-[0.3em] uppercase text-[#39FF14] font-bold block mb-1">
            EXECUTIVE ATELIER SUITE
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#F5F3EE]">
            Boutique Operations & Analytics
          </h1>
          <p className="text-xs text-[#888888] mt-1">
            Real-time revenue, orders, inventory health, and catalogue status for ENDI CLOTHING.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/products"
            className="bg-[#39FF14] text-[#111111] px-4 py-2 text-xs tracking-wider uppercase font-bold hover:bg-[#32e012] transition-colors"
          >
            + New Silhouette
          </Link>
          <Link
            href="/admin/orders"
            className="border border-[#333333] bg-[#1E1E1E] text-[#F5F3EE] px-4 py-2 text-xs tracking-wider uppercase font-semibold hover:border-[#F5F3EE] transition-colors"
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Metric 1: Active Revenue */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 space-y-2">
          <div className="flex items-center justify-between text-[#888888] text-[10px]">
            <span className="tracking-widest uppercase font-semibold">
              NET REVENUE
            </span>
            <TrendingUp className="w-4 h-4 text-[#39FF14]" />
          </div>
          <p className="font-serif text-3xl font-bold text-[#F5F3EE]">
            {formatINR(totalRevenue)}
          </p>
          <p className="text-[11px] text-[#777777]">
            {activeOrders.length} active orders • AOV {formatINR(avgOrderValue)}
          </p>
        </div>

        {/* Metric 2: Order Pipeline */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 space-y-2">
          <div className="flex items-center justify-between text-[#888888] text-[10px]">
            <span className="tracking-widest uppercase font-semibold">
              ORDER PIPELINE
            </span>
            <ShoppingBag className="w-4 h-4 text-[#39FF14]" />
          </div>
          <p className="font-serif text-3xl font-bold text-[#F5F3EE]">
            {orders.length}
          </p>
          <p className="text-[11px] text-[#777777]">
            {pendingCount} pending • {shippedCount} shipped • {deliveredCount} delivered
          </p>
        </div>

        {/* Metric 3: Catalogue */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 space-y-2">
          <div className="flex items-center justify-between text-[#888888] text-[10px]">
            <span className="tracking-widest uppercase font-semibold">
              CATALOGUE STATUS
            </span>
            <Shirt className="w-4 h-4 text-[#39FF14]" />
          </div>
          <p className="font-serif text-3xl font-bold text-[#F5F3EE]">
            {publishedProducts.length}
            <span className="text-sm font-sans font-normal text-[#777777] ml-1">
              / {products.length}
            </span>
          </p>
          <p className="text-[11px] text-[#39FF14]">
            {showroomProducts.length} live in homepage showroom
          </p>
        </div>

        {/* Metric 4: Stock Alerts */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 space-y-2">
          <div className="flex items-center justify-between text-[#888888] text-[10px]">
            <span className="tracking-widest uppercase font-semibold">
              LOW STOCK ALERTS
            </span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <p className="font-serif text-3xl font-bold text-amber-400">
            {lowStockVariants.length}
          </p>
          <p className="text-[11px] text-[#777777]">
            Variants at ≤ 5 pcs ({outOfStockCount} sold out)
          </p>
        </div>
      </div>

      {/* Recent Orders Ledger */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-5 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#2A2A2A] gap-2">
          <div>
            <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#F5F3EE]">
              RECENT ATELIER ORDERS
            </h2>
            <p className="text-[11px] text-[#777777] mt-0.5">
              Latest reservations with auto-generated order references & IST timestamps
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
                <th className="py-3 px-3">Order Date</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Items</th>
                <th className="py-3 px-3">Total</th>
                <th className="py-3 px-3">Payment</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242424]">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-[#777777]">
                    No orders received yet.
                  </td>
                </tr>
              ) : (
                orders.slice(0, 8).map((order) => (
                  <tr key={order.id} className="hover:bg-[#202020] transition-colors">
                    <td className="py-3.5 px-3 font-mono font-bold text-[#F5F3EE] whitespace-nowrap">
                      {order.orderNumber}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="text-[#EEEEEE] font-medium flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 text-[#39FF14]" />
                        {formatOrderDate(order.createdAt)}
                      </span>
                      <span className="block text-[10px] text-[#777777] pl-4">
                        {formatOrderTime(order.createdAt)} IST
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-medium text-[#F5F3EE]">{order.customerName}</p>
                      <p className="text-[11px] text-[#777777]">{order.customerPhone}</p>
                    </td>
                    <td className="py-3.5 px-3 text-[#AAAAAA] whitespace-nowrap">
                      {order.items.reduce((sum, item) => sum + item.quantity, 0)} pcs
                    </td>
                    <td className="py-3.5 px-3 font-serif font-semibold text-[#F5F3EE] whitespace-nowrap">
                      {formatINR(order.totalAmount)}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-[#252525] text-[#CCCCCC] mr-1">
                        {order.paymentMethod}
                      </span>
                      <span
                        className={`inline-block text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 border ${getPaymentStatusBadgeClass(
                          order.paymentStatus
                        )}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 border ${getOrderStatusBadgeClass(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/orders?order=${order.orderNumber}`}
                        className="text-[#39FF14] hover:underline font-semibold"
                      >
                        Manage →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Actionable Low Stock Panel */}
      {lowStockVariants.length > 0 && (
        <div className="bg-[#1A1A1A] border border-amber-500/30 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#2A2A2A]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-amber-300">
                REPLENISHMENT NEEDED (≤ 5 PCS)
              </h2>
            </div>
            <Link
              href="/admin/inventory"
              className="text-xs text-[#39FF14] hover:underline font-semibold uppercase tracking-wider"
            >
              Restock Now →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {lowStockVariants.slice(0, 6).map((v) => (
              <div
                key={v.id}
                className="bg-[#141414] border border-[#2A2A2A] p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-serif text-sm text-[#F5F3EE] truncate">
                    {v.product.name}
                  </p>
                  <p className="text-[10px] text-[#777777] font-mono">
                    {v.product.productCode || v.sku} • Size {v.size}
                  </p>
                </div>
                <span
                  className={`font-mono font-bold text-xs px-2 py-1 border shrink-0 ${
                    v.stock === 0
                      ? "bg-rose-950/60 text-rose-300 border-rose-500/40"
                      : "bg-amber-950/60 text-amber-300 border-amber-500/40"
                  }`}
                >
                  {v.stock === 0 ? "OUT" : `${v.stock} left`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Access Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Link
          href="/admin/showroom"
          className="bg-[#1A1A1A] border border-[#2A2A2A] p-5 hover:border-[#39FF14] transition-colors group"
        >
          <Sparkles className="w-5 h-5 text-[#39FF14] mb-2" />
          <h3 className="text-xs font-bold tracking-widest uppercase text-[#F5F3EE]">
            Showroom Curation
          </h3>
          <p className="text-[11px] text-[#777777] mt-1 leading-relaxed">
            Reorder homepage mannequins & customize the neon marquee ticker.
          </p>
        </Link>

        <Link
          href="/admin/inventory"
          className="bg-[#1A1A1A] border border-[#2A2A2A] p-5 hover:border-[#39FF14] transition-colors group"
        >
          <Layers className="w-5 h-5 text-[#39FF14] mb-2" />
          <h3 className="text-xs font-bold tracking-widest uppercase text-[#F5F3EE]">
            Inventory Controller
          </h3>
          <p className="text-[11px] text-[#777777] mt-1 leading-relaxed">
            Quick restock across XS–XL sizes with direct stock input & CSV export.
          </p>
        </Link>

        <Link
          href="/admin/coupons"
          className="bg-[#1A1A1A] border border-[#2A2A2A] p-5 hover:border-[#39FF14] transition-colors group"
        >
          <Tag className="w-5 h-5 text-[#39FF14] mb-2" />
          <h3 className="text-xs font-bold tracking-widest uppercase text-[#F5F3EE]">
            Promo Codes
          </h3>
          <p className="text-[11px] text-[#777777] mt-1 leading-relaxed">
            Create, pause, or delete percentage and flat discount coupon codes.
          </p>
        </Link>

        <Link
          href="/admin/settings"
          className="bg-[#1A1A1A] border border-[#2A2A2A] p-5 hover:border-[#39FF14] transition-colors group"
        >
          <Settings className="w-5 h-5 text-[#39FF14] mb-2" />
          <h3 className="text-xs font-bold tracking-widest uppercase text-[#F5F3EE]">
            Store Settings
          </h3>
          <p className="text-[11px] text-[#777777] mt-1 leading-relaxed">
            Configure shipping thresholds, concierge contacts, and showroom address.
          </p>
        </Link>
      </div>
    </div>
  );
}
