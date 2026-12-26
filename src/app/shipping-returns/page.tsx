import React from "react";
import { Truck, RotateCcw, Clock } from "lucide-react";
import { getSettingsMapCached } from "@/lib/catalog-cache";

export const revalidate = 60;

export const metadata = {
  title: "Shipping & Complimentary Returns | ENDI CLOTHING Luxury Fashion",
  description: "Express air delivery, doorstep size exchange, and insured shipping policies.",
};

export default async function ShippingReturnsPage() {
  let settings: Record<string, string> = {};
  try {
    settings = await getSettingsMapCached();
  } catch {
    settings = {};
  }
  const threshold = Number(settings.freeShippingThreshold || 5000).toLocaleString("en-IN");
  const standardFee = Number(settings.standardShippingFee || 250).toLocaleString("en-IN");
  const contactPhone = settings.contactPhone || "+91 98200 12345";
  const contactEmail = settings.contactEmail || "concierge@endi.fashion";
  return (
    <div className="bg-[#F5F3EE] min-h-screen py-12 px-4 sm:px-8 max-w-[1200px] mx-auto">
      {/* Header */}
      <div className="mb-12 pb-8 border-b border-[#D6D2CA]">
        <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block mb-2">
          CLIENT PRIVILEGES & POLICIES
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#111111]">
          Shipping, Delivery & Returns
        </h1>
        <p className="text-xs sm:text-sm text-[#555555] mt-2 font-light max-w-xl leading-relaxed">
          At ENDI CLOTHING, every silhouette is hand-checked by master craftsmen, packaged in breathable protective dust bags, and delivered via express insured air courier.
        </p>
      </div>

      <div className="space-y-12 text-xs">
        {/* Shipping Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#D6D2CA] p-6 space-y-2 shadow-xs">
            <Truck className="w-6 h-6 text-[#111111] mb-2" />
            <h3 className="font-bold text-sm text-[#111111] tracking-wider uppercase">
              COMPLIMENTARY SHIPPING
            </h3>
            <p className="text-[#555555] leading-relaxed">
              All orders with a subtotal above ₹{threshold} enjoy complimentary express insured air delivery across all 19,000+ PIN codes in India.
            </p>
          </div>

          <div className="bg-white border border-[#D6D2CA] p-6 space-y-2 shadow-xs">
            <Clock className="w-6 h-6 text-[#111111] mb-2" />
            <h3 className="font-bold text-sm text-[#111111] tracking-wider uppercase">
              24–48 HOUR DISPATCH
            </h3>
            <p className="text-[#555555] leading-relaxed">
              In-stock showroom pieces are dispatched from our Mumbai atelier within 24 to 48 business hours with live BlueDart SMS tracking.
            </p>
          </div>

          <div id="returns" className="bg-white border border-[#D6D2CA] p-6 space-y-2 shadow-xs">
            <RotateCcw className="w-6 h-6 text-[#111111] mb-2" />
            <h3 className="font-bold text-sm text-[#111111] tracking-wider uppercase">
              7-DAY DOORSTEP EXCHANGE
            </h3>
            <p className="text-[#555555] leading-relaxed">
              If your chosen size does not drape to perfection, our courier will collect the garment from your doorstep for a seamless exchange.
            </p>
          </div>
        </div>

        {/* Detailed Shipping Policy */}
        <div className="bg-white border border-[#D6D2CA] p-8 space-y-6">
          <h2 className="text-sm tracking-[0.25em] uppercase font-bold text-[#111111] pb-3 border-b border-[#D6D2CA]">
            DOMESTIC SHIPPING TIMELINES & CHARGES
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse border border-[#D6D2CA]">
              <thead>
                <tr className="bg-[#EAE7E0] border-b border-[#D6D2CA] text-[#111111]">
                  <th className="p-3 font-semibold">DESTINATION</th>
                  <th className="p-3 font-semibold">ESTIMATED TRANSIT</th>
                  <th className="p-3 font-semibold">ORDERS OVER ₹{threshold}</th>
                  <th className="p-3 font-semibold">ORDERS UNDER ₹{threshold}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D6D2CA] text-[#555555]">
                <tr>
                  <td className="p-3 font-semibold text-[#111111]">Metro Cities (Mumbai, Delhi, Bangalore, etc.)</td>
                  <td className="p-3">2 – 3 Business Days</td>
                  <td className="p-3 font-bold text-emerald-800">FREE</td>
                  <td className="p-3">₹{standardFee}</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-[#111111]">Tier 2 & Tier 3 Regional Hubs</td>
                  <td className="p-3">3 – 5 Business Days</td>
                  <td className="p-3 font-bold text-emerald-800">FREE</td>
                  <td className="p-3">₹{standardFee}</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-[#111111]">Special Remote & Hill Stations</td>
                  <td className="p-3">5 – 7 Business Days</td>
                  <td className="p-3 font-bold text-emerald-800">FREE</td>
                  <td className="p-3">₹{standardFee}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Returns & Exchange Process */}
        <div className="bg-white border border-[#D6D2CA] p-8 space-y-6">
          <h2 className="text-sm tracking-[0.25em] uppercase font-bold text-[#111111] pb-3 border-b border-[#D6D2CA]">
            RETURN & EXCHANGE PROTOCOL
          </h2>

          <ol className="list-decimal pl-5 space-y-3 text-[#555555] leading-relaxed">
            <li>
              <strong>Initiation:</strong> Notify our concierge within 7 calendar days of delivery via WhatsApp ({contactPhone}) or email (<code className="text-[#111111]">{contactEmail}</code>) with your Order Reference.
            </li>
            <li>
              <strong>Garment Condition:</strong> Garments must be unworn, unwashed, unaltered, and accompanied by all original ENDI CLOTHING tags, brand ribbons, and dust bags intact.
            </li>
            <li>
              <strong>Complimentary Reverse Pickup:</strong> Our BlueDart logistics partner will schedule a convenient pickup from your delivery address at no extra cost.
            </li>
            <li>
              <strong>Resolution:</strong> Once the garment passes atelier inspection, your replacement size or store credit will be dispatched within 48 hours.
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
