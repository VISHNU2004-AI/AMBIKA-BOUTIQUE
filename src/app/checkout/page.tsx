"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  CreditCard,
  Smartphone,
  Banknote,
  Lock,
  ArrowRight,
  CheckCircle,
  Truck,
  AlertCircle,
} from "lucide-react";
import { useCartWishlist } from "@/context/CartWishlistContext";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    subtotal,
    appliedCoupon,
    discountAmount,
    shippingFee,
    totalAmount,
    clearCart,
  } = useCartWishlist();

  // Customer & Shipping Form state
  const [formData, setFormData] = useState({
    name: "Aanya Sharma",
    email: "client@ambica.fashion",
    phone: "9811122334",
    addressLine1: "Penthouse 12B, Lodha Bellissimo",
    addressLine2: "N.M. Joshi Marg, Mahalaxmi",
    city: "Mumbai",
    state: "Maharashtra",
    postalCode: "400011",
    country: "India",
    notes: "",
  });

  const [paymentMethod, setPaymentMethod] = useState<
    "UPI" | "PHONEPE" | "CARD" | "COD"
  >("UPI");
  const [upiId, setUpiId] = useState("aanya@okaxis");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setErrorMessage("Your bag is empty. Please add items before checking out.");
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const payload = {
        customerName: formData.name,
        customerEmail: formData.email,
        customerPhone: `+91 ${formData.phone}`,
        shippingAddress: {
          addressLine1: formData.addressLine1,
          addressLine2: formData.addressLine2,
          city: formData.city,
          state: formData.state,
          postalCode: formData.postalCode,
          country: formData.country,
        },
        items: cart.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
        couponCode: appliedCoupon?.code,
        paymentMethod,
        notes: formData.notes,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMessage(data.error || "Failed to process order.");
        setIsSubmitting(false);
        return;
      }

      // Clear cart
      clearCart();

      // Redirect to confirmation
      router.push(`/order-confirmation/${data.orderNumber}`);
    } catch {
      setErrorMessage("Network error while placing order. Please try again.");
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="bg-[#F5F3EE] min-h-[70vh] flex flex-col items-center justify-center p-8 text-center">
        <h1 className="font-serif text-3xl text-[#111111] mb-2">
          Your Bag is Empty
        </h1>
        <p className="text-xs text-[#666666] mb-6">
          Add silhouettes to your bag before proceeding to checkout.
        </p>
        <Link
          href="/"
          className="bg-[#111111] text-[#F5F3EE] px-8 py-3.5 text-xs tracking-widest uppercase font-semibold"
        >
          RETURN TO SHOWROOM
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F3EE] min-h-screen py-10 px-4 sm:px-8 max-w-[1600px] mx-auto">
      {/* Test Sandbox Alert Notice */}
      <div className="mb-8 bg-[#111111] text-[#F5F3EE] border-l-4 border-[#39FF14] p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#39FF14] animate-ping" />
          <span className="font-semibold tracking-wider uppercase text-[#39FF14]">
            SECURE SANDBOX PAYMENT INTEGRATION ACTIVE
          </span>
          <span className="hidden md:inline text-[#888888]">•</span>
          <span className="text-[#CCCCCC]">
            Simulated checkout with live database stock deduction & instant order confirmation.
          </span>
        </div>
        <span className="text-[10px] tracking-widest uppercase bg-white/10 px-2 py-0.5 text-white/80 self-start sm:self-auto">
          DEV SANDBOX
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Form & Payment Methods */}
        <div className="lg:col-span-7 space-y-8">
          <form onSubmit={handlePlaceOrder} id="checkout-form" className="space-y-8">
            
            {/* 1. Contact Information */}
            <div className="bg-white border border-[#D6D2CA] p-6 sm:p-8">
              <div className="flex items-center justify-between pb-4 border-b border-[#D6D2CA] mb-6">
                <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#111111]">
                  1. CLIENT CONTACT INFORMATION
                </h2>
                <span className="text-[10px] tracking-wider uppercase text-[#777777]">
                  REQUIRED
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 focus:outline-none focus:border-[#111111]"
                  />
                  <p className="text-[10px] text-[#888888] mt-1">
                    Order confirmation & receipt will be sent here
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1.5">
                    Phone Number (India) *
                  </label>
                  <div className="flex">
                    <span className="bg-[#EAE7E0] border border-r-0 border-[#D6D2CA] px-3 py-3 font-semibold text-[#555555]">
                      +91
                    </span>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 focus:outline-none focus:border-[#111111]"
                    />
                  </div>
                  <p className="text-[10px] text-[#888888] mt-1">
                    For express delivery updates via SMS/WhatsApp
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Shipping Address */}
            <div className="bg-white border border-[#D6D2CA] p-6 sm:p-8">
              <div className="flex items-center justify-between pb-4 border-b border-[#D6D2CA] mb-6">
                <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#111111]">
                  2. DELIVERY ADDRESS
                </h2>
                <span className="text-[10px] tracking-wider uppercase text-[#777777]">
                  INDIA ATELIER DISPATCH
                </span>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1.5">
                    Full Recipient Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 focus:outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1.5">
                    Address Line 1 (Flat, House No, Building, Street) *
                  </label>
                  <input
                    type="text"
                    name="addressLine1"
                    required
                    value={formData.addressLine1}
                    onChange={handleInputChange}
                    className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 focus:outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1.5">
                    Address Line 2 (Apartment, Suite, Landmark - Optional)
                  </label>
                  <input
                    type="text"
                    name="addressLine2"
                    value={formData.addressLine2}
                    onChange={handleInputChange}
                    className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 focus:outline-none focus:border-[#111111]"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1.5">
                      City *
                    </label>
                    <input
                      type="text"
                      name="city"
                      required
                      value={formData.city}
                      onChange={handleInputChange}
                      className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 focus:outline-none focus:border-[#111111]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1.5">
                      State *
                    </label>
                    <input
                      type="text"
                      name="state"
                      required
                      value={formData.state}
                      onChange={handleInputChange}
                      className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 focus:outline-none focus:border-[#111111]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1.5">
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      name="postalCode"
                      required
                      value={formData.postalCode}
                      onChange={handleInputChange}
                      className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 focus:outline-none focus:border-[#111111]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1.5">
                    Bespoke Gifting Instructions / Notes (Optional)
                  </label>
                  <textarea
                    name="notes"
                    rows={2}
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Handwritten greeting note, ribbon packaging, delivery instructions..."
                    className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>
            </div>

            {/* 3. Payment Selection */}
            <div className="bg-white border border-[#D6D2CA] p-6 sm:p-8">
              <div className="flex items-center justify-between pb-4 border-b border-[#D6D2CA] mb-6">
                <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#111111]">
                  3. PAYMENT METHOD
                </h2>
                <span className="flex items-center gap-1 text-[10px] text-emerald-800 font-bold uppercase tracking-wider">
                  <Lock className="w-3 h-3" />
                  <span>ENCRYPTED & VERIFIED</span>
                </span>
              </div>

              <div className="space-y-4">
                {/* Option 1: UPI */}
                <label
                  className={`flex items-start p-4 border cursor-pointer transition-all ${
                    paymentMethod === "UPI"
                      ? "border-[#111111] bg-[#F5F3EE]"
                      : "border-[#D6D2CA] bg-white hover:border-[#888888]"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="UPI"
                    checked={paymentMethod === "UPI"}
                    onChange={() => setPaymentMethod("UPI")}
                    className="mt-1"
                  />
                  <div className="ml-3 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#111111] flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-[#111111]" />
                        <span>UPI (Google Pay, PhonePe, Paytm, BHIM)</span>
                      </span>
                      <span className="text-[10px] bg-[#39FF14] text-[#111111] font-bold px-2 py-0.5">
                        RECOMMENDED
                      </span>
                    </div>
                    {paymentMethod === "UPI" && (
                      <div className="mt-3 pt-3 border-t border-[#D6D2CA] text-xs">
                        <label className="block text-[11px] font-medium text-[#666666] mb-1">
                          Enter your VPA / UPI ID:
                        </label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="username@okaxis or mobile@upi"
                          className="w-full max-w-sm bg-white border border-[#D6D2CA] p-2 text-xs focus:outline-none focus:border-[#111111]"
                        />
                        <p className="text-[10px] text-[#777777] mt-1">
                          A payment collect request will be sent to your UPI app upon placing order.
                        </p>
                      </div>
                    )}
                  </div>
                </label>

                {/* Option 2: PhonePe */}
                <label
                  className={`flex items-start p-4 border cursor-pointer transition-all ${
                    paymentMethod === "PHONEPE"
                      ? "border-[#111111] bg-[#F5F3EE]"
                      : "border-[#D6D2CA] bg-white hover:border-[#888888]"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="PHONEPE"
                    checked={paymentMethod === "PHONEPE"}
                    onChange={() => setPaymentMethod("PHONEPE")}
                    className="mt-1"
                  />
                  <div className="ml-3 flex-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#111111] flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-[#5f259f]" />
                      <span>PhonePe Direct Gateway</span>
                    </span>
                    {paymentMethod === "PHONEPE" && (
                      <p className="text-[11px] text-[#666666] mt-2">
                        You will be redirected securely to the PhonePe sandbox payment gateway to complete payment.
                      </p>
                    )}
                  </div>
                </label>

                {/* Option 3: Credit/Debit Card */}
                <label
                  className={`flex items-start p-4 border cursor-pointer transition-all ${
                    paymentMethod === "CARD"
                      ? "border-[#111111] bg-[#F5F3EE]"
                      : "border-[#D6D2CA] bg-white hover:border-[#888888]"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="CARD"
                    checked={paymentMethod === "CARD"}
                    onChange={() => setPaymentMethod("CARD")}
                    className="mt-1"
                  />
                  <div className="ml-3 flex-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#111111] flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#111111]" />
                      <span>Credit or Debit Card (Visa, MasterCard, RuPay, Amex)</span>
                    </span>
                    {paymentMethod === "CARD" && (
                      <div className="mt-3 pt-3 border-t border-[#D6D2CA] space-y-3 text-xs">
                        <input
                          type="text"
                          placeholder="Card Number (4000 1234 5678 9010)"
                          defaultValue="4000 1234 5678 9010"
                          className="w-full bg-white border border-[#D6D2CA] p-2 text-xs"
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="MM / YY"
                            defaultValue="12/28"
                            className="bg-white border border-[#D6D2CA] p-2 text-xs"
                          />
                          <input
                            type="password"
                            placeholder="CVV"
                            defaultValue="789"
                            maxLength={4}
                            className="bg-white border border-[#D6D2CA] p-2 text-xs"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </label>

                {/* Option 4: COD */}
                <label
                  className={`flex items-start p-4 border cursor-pointer transition-all ${
                    paymentMethod === "COD"
                      ? "border-[#111111] bg-[#F5F3EE]"
                      : "border-[#D6D2CA] bg-white hover:border-[#888888]"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                    className="mt-1"
                  />
                  <div className="ml-3 flex-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#111111] flex items-center gap-2">
                      <Banknote className="w-4 h-4 text-[#111111]" />
                      <span>Cash on Delivery (Pay at Doorstep)</span>
                    </span>
                    {paymentMethod === "COD" && (
                      <p className="text-[11px] text-[#666666] mt-2">
                        Pay with cash or UPI directly to the BlueDart courier partner upon arrival.
                      </p>
                    )}
                  </div>
                </label>
              </div>
            </div>

            {errorMessage && (
              <div className="bg-rose-50 border border-rose-300 p-4 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Place Order CTA */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#111111] text-[#F5F3EE] py-4 text-xs tracking-[0.25em] uppercase font-bold hover:bg-[#333333] disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              {isSubmitting ? (
                <span>AUTHORIZING & CONFIRMING ORDER...</span>
              ) : (
                <>
                  <span>COMPLETE ORDER — ₹{totalAmount.toLocaleString("en-IN")}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Order Summary Preview */}
        <div className="lg:col-span-5">
          <div className="bg-[#EAE7E0]/50 border border-[#D6D2CA] p-6 sm:p-8 sticky top-28 space-y-6">
            <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#111111] pb-3 border-b border-[#D6D2CA]">
              YOUR ATELIER ORDER ({cart.length})
            </h2>

            {/* Items list preview */}
            <div className="divide-y divide-[#D6D2CA] max-h-96 overflow-y-auto pr-2">
              {cart.map((item) => (
                <div key={item.id} className="py-3 flex gap-3 text-xs">
                  <div className="relative w-16 h-20 bg-[#EAE7E0] border border-[#D6D2CA] shrink-0 overflow-hidden">
                    <Image
                      src={item.productImage}
                      alt={item.productName}
                      fill
                      sizes="64px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <p className="font-serif text-sm font-normal text-[#111111] line-clamp-1">
                        {item.productName}
                      </p>
                      <p className="text-[11px] text-[#666666]">
                        Size: {item.size} • Qty: {item.quantity}
                      </p>
                    </div>
                    <p className="font-semibold text-xs text-[#111111]">
                      ₹{(item.unitPrice * item.quantity).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Calculations Breakdown */}
            <div className="pt-4 border-t border-[#D6D2CA] space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#666666]">Subtotal</span>
                <span className="font-semibold text-[#111111]">
                  ₹{subtotal.toLocaleString("en-IN")}
                </span>
              </div>

              {appliedCoupon && (
                <div className="flex justify-between text-emerald-800 font-medium">
                  <span>Coupon Deduction ({appliedCoupon.code})</span>
                  <span>-₹{discountAmount.toLocaleString("en-IN")}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-[#666666]">Insured Express Delivery</span>
                <span className="font-semibold text-[#111111]">
                  {shippingFee === 0 ? (
                    <span className="text-emerald-800 font-bold uppercase text-[10px]">
                      FREE
                    </span>
                  ) : (
                    `₹${shippingFee}`
                  )}
                </span>
              </div>

              <div className="pt-3 border-t border-[#D6D2CA] flex justify-between items-baseline">
                <span className="text-xs tracking-[0.2em] uppercase font-bold text-[#111111]">
                  TOTAL AMOUNT
                </span>
                <span className="font-serif text-2xl font-bold text-[#111111]">
                  ₹{totalAmount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#D6D2CA] space-y-2 text-[10px] text-[#666666]">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-700" />
                <span>Direct atelier provenance & quality control certification</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-3.5 h-3.5 text-[#111111]" />
                <span>Estimated dispatch: 24–48 hours</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
