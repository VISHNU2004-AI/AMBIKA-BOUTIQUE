"use client";

import React from "react";
import { useCartWishlist } from "@/context/CartWishlistContext";
import { Check } from "lucide-react";

export default function ToastNotification() {
  const { toastMessage } = useCartWishlist();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce duration-300">
      <div className="bg-[#111111] text-[#F5F3EE] px-5 py-3.5 border border-[#39FF14] shadow-2xl flex items-center gap-3 text-xs tracking-wider uppercase font-medium">
        <span className="w-2 h-2 rounded-full bg-[#39FF14]" />
        <span>{toastMessage}</span>
      </div>
    </div>
  );
}
