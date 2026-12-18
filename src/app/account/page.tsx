"use client";

import React, { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  User,
  Package,
  Heart,
  MapPin,
  Lock,
  LogOut,
  Truck,
  CheckCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useCartWishlist } from "@/context/CartWishlistContext";

interface OrderItem {
  id: string;
  productName: string;
  productImage?: string | null;
  size: string;
  color: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  totalAmount: number;
  orderStatus: string;
  paymentMethod: string;
  trackingNumber?: string | null;
  trackingCourier?: string | null;
  createdAt: string;
  items: OrderItem[];
}

function AccountPageContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "orders";

  const { wishlist, toggleWishlist, addToCart } = useCartWishlist();

  // Simulated authenticated state (default to logged-in client for great out-of-the-box demo)
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [phoneInput, setPhoneInput] = useState("9811122334");
  const [otpInput, setOtpInput] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [wishlistProducts, setWishlistProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const clientProfile = {
    name: "Aanya Sharma",
    email: "client@endi.fashion",
    phone: "+91 98111 22334",
    tier: "ENDI CLOTHING Atelier Connoisseur",
    memberSince: "October 2025",
  };

  const addresses = [
    {
      id: "addr_1",
      name: "Aanya Sharma",
      line1: "Penthouse 12B, Lodha Bellissimo",
      line2: "N.M. Joshi Marg, Mahalaxmi",
      city: "Mumbai",
      state: "Maharashtra",
      pin: "400011",
      phone: "+91 98111 22334",
      isDefault: true,
    },
    {
      id: "addr_2",
      name: "Aanya Sharma (Studio)",
      line1: "Studio 402, High Street Phoenix",
      line2: "Lower Parel",
      city: "Mumbai",
      state: "Maharashtra",
      pin: "400013",
      phone: "+91 98111 22334",
      isDefault: false,
    },
  ];

  // Fetch orders from API
  useEffect(() => {
    async function loadOrders() {
      setIsLoading(true);
      try {
        const res = await fetch("/api/orders?email=client@endi.fashion");
        const data = await res.json();
        if (data.success) {
          setOrders(data.orders);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    loadOrders();
  }, []);

  // Fetch wishlist product details
  useEffect(() => {
    async function loadWishlist() {
      if (wishlist.length === 0) {
        setWishlistProducts([]);
        return;
      }
      try {
        const res = await fetch("/api/products");
        const data = await res.json();
        if (data.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const filtered = data.products.filter((p: any) =>
            wishlist.includes(p.id)
          );
          setWishlistProducts(filtered);
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadWishlist();
  }, [wishlist]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpSent(true);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggedIn(true);
    setOtpSent(false);
  };

  // If logged out, render Luxury OTP login screen
  if (!isLoggedIn) {
    return (
      <div className="bg-[#F5F3EE] min-h-[75vh] flex items-center justify-center py-16 px-4">
        <div className="bg-white border border-[#D6D2CA] p-8 sm:p-12 max-w-md w-full shadow-lg">
          <div className="text-center mb-8">
            <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block mb-1">
              HOUSE OF ENDI CLOTHING
            </span>
            <h1 className="font-serif text-3xl font-normal text-[#111111]">
              Client Access
            </h1>
            <p className="text-xs text-[#666666] mt-2">
              Sign in with your mobile number to view orders, private reservations, and bespoke addresses.
            </p>
          </div>

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1.5">
                  Mobile Number (India)
                </label>
                <div className="flex text-xs">
                  <span className="bg-[#EAE7E0] border border-r-0 border-[#D6D2CA] px-3 py-3 font-semibold text-[#555555]">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="98200 12345"
                    className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#111111] text-[#F5F3EE] py-3.5 text-xs tracking-[0.2em] uppercase font-semibold hover:bg-[#333333] transition-colors"
              >
                REQUEST VERIFICATION CODE
              </button>

              <p className="text-[10px] text-[#888888] text-center">
                Sandbox Mode Active: Click request to test instant verification code.
              </p>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="bg-[#EAE7E0]/60 p-3 text-xs text-[#333333] border border-[#D6D2CA]">
                <p>
                  Verification code sent to <strong>+91 {phoneInput}</strong>
                </p>
                <p className="text-[11px] text-[#777777] mt-1">
                  Test Sandbox Passcode: <code className="bg-white px-1 font-bold">123456</code>
                </p>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1.5">
                  Enter 6-Digit Passcode
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="123456"
                  className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 text-center tracking-[0.4em] text-lg font-bold focus:outline-none focus:border-[#111111]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#111111] text-[#F5F3EE] py-3.5 text-xs tracking-[0.2em] uppercase font-semibold hover:bg-[#333333] transition-colors"
              >
                VERIFY & ENTER ACCOUNT
              </button>

              <button
                type="button"
                onClick={() => setOtpSent(false)}
                className="w-full text-center text-xs text-[#777777] underline"
              >
                Change mobile number
              </button>
            </form>
          )}

          <div className="mt-8 pt-6 border-t border-[#D6D2CA] text-center">
            <Link
              href="/admin"
              className="text-xs text-[#555555] hover:text-[#111111] underline tracking-wider uppercase font-semibold"
            >
              Go to Boutique Staff / Admin Portal →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F3EE] min-h-screen py-10 px-4 sm:px-8 max-w-[1600px] mx-auto">
      {/* Top Banner */}
      <div className="mb-8 pb-6 border-b border-[#D6D2CA] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block mb-1">
            CLIENT SALON
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#111111]">
            Welcome, {clientProfile.name}
          </h1>
          <p className="text-xs text-[#666666] mt-1">
            {clientProfile.tier} • Member since {clientProfile.memberSince}
          </p>
        </div>

        <button
          onClick={() => setIsLoggedIn(false)}
          className="self-start sm:self-auto flex items-center gap-2 border border-[#D6D2CA] bg-white px-4 py-2 text-xs tracking-wider uppercase text-[#555555] hover:text-[#111111] hover:border-[#111111] transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>SIGN OUT</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3">
          <div className="bg-white border border-[#D6D2CA] p-2 divide-y divide-[#D6D2CA] text-xs">
            <button
              onClick={() => setActiveTab("orders")}
              className={`w-full p-4 flex items-center justify-between font-semibold tracking-wider uppercase transition-colors ${
                activeTab === "orders"
                  ? "bg-[#111111] text-[#F5F3EE]"
                  : "text-[#555555] hover:text-[#111111] hover:bg-[#F5F3EE]"
              }`}
            >
              <div className="flex items-center gap-3">
                <Package className="w-4 h-4" />
                <span>Orders & Tracking</span>
              </div>
              <span className="text-[11px] font-bold">({orders.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("wishlist")}
              className={`w-full p-4 flex items-center justify-between font-semibold tracking-wider uppercase transition-colors ${
                activeTab === "wishlist"
                  ? "bg-[#111111] text-[#F5F3EE]"
                  : "text-[#555555] hover:text-[#111111] hover:bg-[#F5F3EE]"
              }`}
            >
              <div className="flex items-center gap-3">
                <Heart className="w-4 h-4" />
                <span>Saved Wishlist</span>
              </div>
              <span className="text-[11px] font-bold">({wishlist.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("addresses")}
              className={`w-full p-4 flex items-center justify-between font-semibold tracking-wider uppercase transition-colors ${
                activeTab === "addresses"
                  ? "bg-[#111111] text-[#F5F3EE]"
                  : "text-[#555555] hover:text-[#111111] hover:bg-[#F5F3EE]"
              }`}
            >
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4" />
                <span>Address Book</span>
              </div>
              <span className="text-[11px] font-bold">(2)</span>
            </button>

            <button
              onClick={() => setActiveTab("profile")}
              className={`w-full p-4 flex items-center justify-between font-semibold tracking-wider uppercase transition-colors ${
                activeTab === "profile"
                  ? "bg-[#111111] text-[#F5F3EE]"
                  : "text-[#555555] hover:text-[#111111] hover:bg-[#F5F3EE]"
              }`}
            >
              <div className="flex items-center gap-3">
                <User className="w-4 h-4" />
                <span>Client Profile</span>
              </div>
            </button>
          </div>

          <div className="mt-6 bg-[#EAE7E0]/60 border border-[#D6D2CA] p-5 text-xs text-[#555555] space-y-2">
            <p className="font-semibold text-[#111111] uppercase tracking-wider">
              DEDICATED CONCIERGE:
            </p>
            <p>Direct WhatsApp Stylist: +91 98200 12345</p>
            <p>Hours: Mon–Sat, 10 AM – 8 PM IST</p>
          </div>
        </div>

        {/* Tab Content Display */}
        <div className="lg:col-span-9">
          
          {/* TAB 1: ORDERS */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#D6D2CA]">
                <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#111111]">
                  ORDER HISTORY & LIVE ATELIER STATUS
                </h2>
                <span className="text-xs text-[#777777]">
                  {orders.length} total orders recorded
                </span>
              </div>

              {isLoading ? (
                <div className="py-12 text-center text-xs text-[#777777]">
                  Loading your orders...
                </div>
              ) : orders.length === 0 ? (
                <div className="bg-white border border-[#D6D2CA] p-12 text-center">
                  <p className="font-serif text-xl text-[#777777] mb-2">
                    No orders placed yet
                  </p>
                  <p className="text-xs text-[#888888] mb-6">
                    Browse our interactive showroom to reserve your first silhouette.
                  </p>
                  <Link
                    href="/"
                    className="inline-block bg-[#111111] text-[#F5F3EE] px-6 py-3 text-xs tracking-wider uppercase font-semibold"
                  >
                    EXPLORE SHOWROOM
                  </Link>
                </div>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white border border-[#D6D2CA] p-6 sm:p-8 space-y-6 shadow-xs"
                  >
                    {/* Order header row */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#D6D2CA] text-xs">
                      <div>
                        <span className="text-[10px] tracking-wider uppercase text-[#777777] block">
                          ORDER NUMBER
                        </span>
                        <span className="font-bold text-[#111111] text-sm font-mono">
                          {order.orderNumber}
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] tracking-wider uppercase text-[#777777] block">
                          DATE PLACED
                        </span>
                        <span className="text-[#333333]">
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] tracking-wider uppercase text-[#777777] block">
                          TOTAL PAID
                        </span>
                        <span className="font-serif font-bold text-base text-[#111111]">
                          ₹{order.totalAmount.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] tracking-wider uppercase text-[#777777] block">
                          STATUS
                        </span>
                        <span className="inline-block bg-[#111111] text-[#39FF14] text-[10px] tracking-wider font-bold uppercase px-2.5 py-0.5">
                          {order.orderStatus}
                        </span>
                      </div>

                      <Link
                        href={`/order-confirmation/${order.orderNumber}`}
                        className="text-xs text-[#111111] hover:underline font-semibold flex items-center gap-1"
                      >
                        <span>VIEW RECEIPT</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    {/* Order Items */}
                    <div className="divide-y divide-[#D6D2CA]">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="py-3 flex items-center justify-between gap-4 text-xs"
                        >
                          <div className="flex items-center gap-4">
                            {item.productImage && (
                              <div className="relative w-14 h-18 bg-[#EAE7E0] border border-[#D6D2CA] shrink-0 overflow-hidden">
                                <Image
                                  src={item.productImage}
                                  alt={item.productName}
                                  fill
                                  sizes="56px"
                                  className="object-cover object-top"
                                />
                              </div>
                            )}
                            <div>
                              <p className="font-serif text-base text-[#111111]">
                                {item.productName}
                              </p>
                              <p className="text-[11px] text-[#666666]">
                                Size: {item.size} • Color: {item.color} • Qty: {item.quantity}
                              </p>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="font-semibold text-xs text-[#111111]">
                              ₹{item.totalPrice.toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Tracking strip */}
                    {order.trackingNumber && (
                      <div className="bg-[#EAE7E0]/50 p-3 border border-[#D6D2CA] flex flex-wrap items-center justify-between text-xs gap-2">
                        <div className="flex items-center gap-2">
                          <Truck className="w-4 h-4 text-[#111111]" />
                          <span>BlueDart Air AWB:</span>
                          <code className="font-bold text-[#111111]">
                            {order.trackingNumber}
                          </code>
                        </div>
                        <span className="text-[11px] text-emerald-800 font-medium flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-emerald-700" />
                          <span>Insured in transit to {order.shippingAddress.slice(0, 30)}...</span>
                        </span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 2: WISHLIST */}
          {activeTab === "wishlist" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#D6D2CA]">
                <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#111111]">
                  SAVED ATELIER WISHLIST ({wishlist.length})
                </h2>
              </div>

              {wishlistProducts.length === 0 ? (
                <div className="bg-white border border-[#D6D2CA] p-12 text-center">
                  <Heart className="w-8 h-8 text-[#888888] mx-auto mb-3" />
                  <p className="font-serif text-xl text-[#777777] mb-2">
                    Your wishlist is currently empty
                  </p>
                  <p className="text-xs text-[#888888] mb-6">
                    Click the heart icon on any silhouette in the showroom to save it here.
                  </p>
                  <Link
                    href="/"
                    className="inline-block bg-[#111111] text-[#F5F3EE] px-6 py-3 text-xs tracking-wider uppercase font-semibold"
                  >
                    DISCOVER PIECES
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {wishlistProducts.map((p) => (
                    <div
                      key={p.id}
                      className="bg-white border border-[#D6D2CA] overflow-hidden flex flex-col justify-between"
                    >
                      <div className="relative aspect-[3/4] bg-[#EAE7E0] overflow-hidden">
                        <Image
                          src={p.images[0]?.url || "/images/products/lilac-chanderi-front.jpg"}
                          alt={p.name}
                          fill
                          sizes="(max-width: 768px) 50vw, 25vw"
                          className="object-cover object-top"
                        />
                        <button
                          onClick={() => toggleWishlist(p.id)}
                          className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white text-rose-700 hover:scale-110 shadow-sm"
                          aria-label="Remove from wishlist"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="p-4">
                        <Link
                          href={`/products/${p.slug}`}
                          className="font-serif text-base text-[#111111] hover:underline line-clamp-1"
                        >
                          {p.name}
                        </Link>
                        <p className="text-xs font-semibold text-[#111111] mt-1">
                          ₹{(p.salePrice || p.basePrice).toLocaleString("en-IN")}
                        </p>

                        <div className="mt-4 flex gap-2">
                          <Link
                            href={`/products/${p.slug}`}
                            className="w-full bg-[#111111] text-[#F5F3EE] py-2 text-center text-[10px] tracking-wider uppercase font-semibold hover:bg-[#333333]"
                          >
                            SELECT SIZE & ADD
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ADDRESSES */}
          {activeTab === "addresses" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#D6D2CA]">
                <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#111111]">
                  SAVED ADDRESS BOOK
                </h2>
                <button className="border border-[#111111] px-3 py-1.5 text-xs font-semibold uppercase tracking-wider hover:bg-[#111111] hover:text-[#F5F3EE] transition-colors">
                  + Add New Address
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`bg-white border p-6 space-y-3 relative ${
                      addr.isDefault
                        ? "border-[#111111] ring-1 ring-[#111111]"
                        : "border-[#D6D2CA]"
                    }`}
                  >
                    {addr.isDefault && (
                      <span className="absolute top-3 right-3 bg-[#111111] text-[#39FF14] text-[9px] tracking-widest font-bold uppercase px-2 py-0.5">
                        DEFAULT
                      </span>
                    )}

                    <h3 className="font-semibold text-sm text-[#111111]">
                      {addr.name}
                    </h3>
                    <p className="text-[#555555] leading-relaxed">
                      {addr.line1}
                      <br />
                      {addr.line2}
                      <br />
                      {addr.city}, {addr.state} - {addr.pin}
                    </p>
                    <p className="text-[#777777]">Phone: {addr.phone}</p>

                    <div className="pt-3 border-t border-[#D6D2CA] flex items-center gap-4 text-[11px] text-[#555555]">
                      <button className="underline hover:text-[#111111]">
                        Edit
                      </button>
                      {!addr.isDefault && (
                        <button className="underline hover:text-[#111111]">
                          Set as Default
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: PROFILE */}
          {activeTab === "profile" && (
            <div className="bg-white border border-[#D6D2CA] p-6 sm:p-8 space-y-6 text-xs">
              <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#111111] pb-3 border-b border-[#D6D2CA]">
                CLIENT PROFILE CREDENTIALS
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    defaultValue={clientProfile.name}
                    className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    defaultValue={clientProfile.email}
                    className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1">
                    Primary Contact
                  </label>
                  <input
                    type="tel"
                    defaultValue={clientProfile.phone}
                    className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1">
                    Membership Privileges
                  </label>
                  <div className="bg-[#EAE7E0] border border-[#D6D2CA] p-3 font-semibold text-[#111111] flex items-center justify-between">
                    <span>{clientProfile.tier}</span>
                    <span className="text-[10px] text-emerald-800">ACTIVE</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  className="bg-[#111111] text-[#F5F3EE] px-6 py-3 text-xs tracking-wider uppercase font-semibold"
                >
                  SAVE PROFILE UPDATES
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-xs text-[#888888]">
          Loading client salon...
        </div>
      }
    >
      <AccountPageContent />
    </Suspense>
  );
}

