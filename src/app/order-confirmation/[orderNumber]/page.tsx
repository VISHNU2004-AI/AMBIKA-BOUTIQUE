import React from "react";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle,
  Truck,
  Package,
  Calendar,
  Printer,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import ConfettiTrigger from "./ConfettiTrigger";
import PurchaseTracker from "./PurchaseTracker";
import { formatOrderDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

interface OrderConfirmationProps {
  params: Promise<{
    orderNumber: string;
  }>;
}

export default async function OrderConfirmationPage({
  params,
}: OrderConfirmationProps) {
  const { orderNumber } = await params;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
    },
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="bg-[#F5F3EE] min-h-screen py-12 px-4 sm:px-8 max-w-[1200px] mx-auto">
      {/* Confetti Celebration & GTM Purchase Event on mount */}
      <ConfettiTrigger />
      <PurchaseTracker
        orderNumber={order.orderNumber}
        totalAmount={order.totalAmount}
        shippingFee={order.shippingFee}
        items={order.items.map((item) => ({
          id: item.productCode || item.productId || item.id,
          name: item.productName,
          price: item.unitPrice,
          quantity: item.quantity,
          variant: `${item.size} / ${item.color}`,
        }))}
      />

      {/* Header Banner */}
      <div className="text-center max-w-xl mx-auto mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#111111] text-[#39FF14] mb-4">
          <CheckCircle className="w-8 h-8 stroke-[1.5]" />
        </div>
        <span className="text-[10px] tracking-[0.35em] uppercase text-[#777777] block mb-1">
          RESERVATION CONFIRMED
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#111111]">
          Thank You for Your Order
        </h1>
        <p className="text-xs sm:text-sm text-[#555555] mt-3 font-light leading-relaxed">
          Your order has been recorded in our atelier ledger under reference{" "}
          <strong className="font-semibold text-[#111111]">{order.orderNumber}</strong>
          {" "}on <strong className="text-[#111111]">{formatOrderDateTime(order.createdAt)} IST</strong>.
          An email confirmation has been dispatched to {order.customerEmail}.
        </p>
      </div>

      {/* Fulfillment Status Timeline */}
      <div className="bg-white border border-[#D6D2CA] p-6 sm:p-8 mb-10 shadow-xs">
        <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#111111] mb-6">
          ATELIER FULFILLMENT TIMELINE
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {/* Step 1 */}
          <div className="flex flex-col items-center">
            <div className="w-9 h-9 rounded-full bg-[#111111] text-[#39FF14] flex items-center justify-center text-xs font-bold mb-2">
              ✓
            </div>
            <p className="text-xs font-semibold text-[#111111]">Order Confirmed</p>
            <p className="text-[10px] text-[#777777]">
              {order.paymentStatus === "COMPLETED"
                ? "Payment Verified"
                : order.paymentMethod === "UPI" && order.paymentScreenshotUrl
                ? "Payment Proof Submitted"
                : "Awaiting Payment Verification"}
            </p>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col items-center">
            <div className="w-9 h-9 rounded-full bg-[#39FF14] text-[#111111] flex items-center justify-center text-xs font-bold mb-2 border-2 border-[#111111]">
              ●
            </div>
            <p className="text-xs font-semibold text-[#111111]">Atelier Tailoring</p>
            <p className="text-[10px] text-[#777777]">Finishing & Inspection</p>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col items-center opacity-40">
            <div className="w-9 h-9 rounded-full bg-[#EAE7E0] border border-[#D6D2CA] text-[#777777] flex items-center justify-center text-xs font-bold mb-2">
              3
            </div>
            <p className="text-xs font-semibold text-[#111111]">Express Dispatch</p>
            <p className="text-[10px] text-[#777777]">{order.trackingCourier || "BlueDart Express"}</p>
          </div>

          {/* Step 4 */}
          <div className="flex flex-col items-center opacity-40">
            <div className="w-9 h-9 rounded-full bg-[#EAE7E0] border border-[#D6D2CA] text-[#777777] flex items-center justify-center text-xs font-bold mb-2">
              4
            </div>
            <p className="text-xs font-semibold text-[#111111]">Doorstep Delivery</p>
            <p className="text-[10px] text-[#777777]">2-4 Business Days</p>
          </div>
        </div>

        {order.trackingNumber && (
          <div className="mt-8 pt-4 border-t border-[#D6D2CA] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#111111]" />
              <span className="text-[#666666]">Insured Tracking AWB:</span>
              <code className="font-bold text-[#111111] bg-[#F5F3EE] px-2 py-0.5 border border-[#D6D2CA]">
                {order.trackingNumber}
              </code>
            </div>
            <span className="text-[11px] text-[#777777]">
              Carrier: {order.trackingCourier} Air Express
            </span>
          </div>
        )}
      </div>

      {/* Itemized Order Receipt */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Ordered Pieces */}
        <div className="lg:col-span-8 bg-white border border-[#D6D2CA] p-6 sm:p-8">
          <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#111111] pb-4 border-b border-[#D6D2CA] mb-6">
            ORDERED SILHOUETTES ({order.items.length})
          </h2>

          <div className="divide-y divide-[#D6D2CA]">
            {order.items.map((item) => (
              <div key={item.id} className="py-4 flex gap-4 text-xs">
                {item.productImage && (
                  <div className="relative w-16 h-20 bg-[#EAE7E0] border border-[#D6D2CA] shrink-0 overflow-hidden">
                    <Image
                      src={item.productImage}
                      alt={item.productName}
                      fill
                      sizes="64px"
                      className="object-cover object-top"
                    />
                  </div>
                )}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-base text-[#111111]">
                      {item.productName}
                    </h3>
                    {item.productCode && (
                      <p className="text-[10px] font-mono text-[#555555]">
                        Product Code: {item.productCode}
                      </p>
                    )}
                    <p className="text-[11px] text-[#666666] mt-0.5">
                      Size: {item.size} • Color: {item.color}
                    </p>
                  </div>
                  <div className="flex justify-between items-baseline mt-2">
                    <span className="text-[11px] text-[#777777]">
                      Qty: {item.quantity} × ₹{item.unitPrice.toLocaleString("en-IN")}
                    </span>
                    <span className="font-semibold text-xs text-[#111111]">
                      ₹{item.totalPrice.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pricing Totals */}
          <div className="pt-6 border-t border-[#D6D2CA] space-y-2 text-xs">
            <div className="flex justify-between text-[#666666]">
              <span>Subtotal</span>
              <span className="text-[#111111]">
                ₹{order.subtotal.toLocaleString("en-IN")}
              </span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-800 font-medium">
                <span>Promotional Privilege Deduction</span>
                <span>-₹{order.discountAmount.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div className="flex justify-between text-[#666666]">
              <span>Insured Express Shipping</span>
              <span className="text-[#111111]">
                {order.shippingFee === 0 ? "FREE" : `₹${order.shippingFee}`}
              </span>
            </div>
            <div className="pt-3 border-t border-[#D6D2CA] flex justify-between items-baseline">
              <span className="font-bold uppercase tracking-wider text-sm text-[#111111]">
                Total Paid
              </span>
              <span className="font-serif text-2xl font-bold text-[#111111]">
                ₹{order.totalAmount.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>

        {/* Client & Shipping Metadata */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#EAE7E0]/50 border border-[#D6D2CA] p-6 space-y-4 text-xs">
            <h3 className="text-xs tracking-[0.2em] uppercase font-bold text-[#111111] pb-2 border-b border-[#D6D2CA]">
              DISPATCH DESTINATION
            </h3>
            <div>
              <p className="font-semibold text-[#111111]">{order.customerName}</p>
              <p className="text-[#555555] mt-1 leading-relaxed">
                {order.shippingAddress}
              </p>
              <p className="text-[#666666] mt-2">Phone: {order.customerPhone}</p>
              <p className="text-[#666666]">Email: {order.customerEmail}</p>
            </div>

            <div className="pt-3 border-t border-[#D6D2CA] space-y-2">
              <span className="text-[10px] tracking-wider uppercase font-semibold text-[#777777] block">
                PAYMENT METHOD:
              </span>
              <span className="font-semibold text-[#111111] uppercase tracking-wider block">
                {order.paymentMethod} •{" "}
                {order.paymentStatus === "COMPLETED"
                  ? "VERIFIED"
                  : order.paymentMethod === "UPI" && order.paymentScreenshotUrl
                  ? "UNDER VERIFICATION"
                  : order.paymentStatus}
              </span>
              {order.paymentUtr && (
                <p className="text-[11px] font-mono text-[#555555]">
                  UTR Ref: <strong className="text-[#111111]">{order.paymentUtr}</strong>
                </p>
              )}
              {order.paymentScreenshotUrl && (
                <div className="pt-1 space-y-1.5">
                  <span className="text-[10px] tracking-wider uppercase text-[#777777] block">
                    Uploaded Payment Proof:
                  </span>
                  <a
                    href={order.paymentScreenshotUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block border border-[#D6D2CA] bg-white p-1 hover:border-[#111111] transition-colors"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={order.paymentScreenshotUrl}
                      alt="Uploaded payment screenshot"
                      className="h-24 w-auto object-contain"
                    />
                  </a>
                </div>
              )}
            </div>

            {order.notes && (
              <div className="pt-3 border-t border-[#D6D2CA]">
                <span className="text-[10px] tracking-wider uppercase font-semibold text-[#777777] block mb-1">
                  BESPOKE NOTES:
                </span>
                <p className="text-[#555555] italic">{order.notes}</p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <Link
              href="/"
              className="w-full bg-[#111111] text-[#F5F3EE] py-3.5 text-xs tracking-[0.2em] uppercase font-semibold text-center hover:bg-[#333333] transition-colors flex items-center justify-center gap-2"
            >
              <span>RETURN TO SHOWROOM</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/account"
              className="w-full border border-[#D6D2CA] bg-white py-3 text-xs tracking-wider uppercase font-medium text-center text-[#111111] hover:border-[#111111]"
            >
              VIEW ALL MY ORDERS
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
