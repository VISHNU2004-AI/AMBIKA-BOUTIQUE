"use client";

import React from "react";

interface NeonTickerProps {
  text?: string;
  speed?: number; // seconds
}

export default function NeonTicker({
  text = "ENDI CLOTHING — MADE TO BE WORN • DISCOVER THE COLLECTION • NEW SEASON / NEW STORIES • TIMELESS CRAFT & MODERN SILHOUETTES • COMPLIMENTARY EXPRESS SHIPPING ACROSS INDIA",
  speed = 35,
}: NeonTickerProps) {
  // We duplicate the message so it loops seamlessly
  const messages = [text, text, text];

  return (
    <div
      className="w-full bg-[#39FF14] text-[#111111] overflow-hidden py-3 border-y border-[#111111] relative select-none font-medium tracking-[0.25em] text-xs sm:text-sm uppercase"
      style={{ willChange: "transform" }}
      role="region"
      aria-label="Brand announcements"
    >
      <div
        className="animate-ticker flex whitespace-nowrap gap-12"
        style={{
          animationDuration: `${speed}s`,
        }}
      >
        {messages.map((msg, index) => (
          <span key={index} className="flex items-center gap-12">
            <span>{msg}</span>
            <span className="w-2 h-2 rounded-full bg-[#111111] inline-block shrink-0" />
          </span>
        ))}
      </div>
    </div>
  );
}
