"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  ArrowUp,
  ArrowDown,
  Eye,
  Check,
  Save,
  RotateCcw,
  ExternalLink,
  Search,
} from "lucide-react";
import { isValidImageSrc } from "@/lib/format";

interface ShowroomItem {
  id: string;
  productCode?: string | null;
  name: string;
  slug: string;
  basePrice: number;
  salePrice?: number | null;
  isPublished?: boolean;
  inShowroom: boolean;
  showroomOrder: number;
  images: {
    url: string;
    isFront: boolean;
    isBack: boolean;
  }[];
}

export default function ShowroomManagerPage() {
  const [items, setItems] = useState<ShowroomItem[]>([]);
  const [search, setSearch] = useState("");
  const [activeOnly, setActiveOnly] = useState(false);
  const [tickerText, setTickerText] = useState("");
  const [tickerSpeed, setTickerSpeed] = useState(35);
  const [tickerActive, setTickerActive] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchShowroom() {
      try {
        const res = await fetch("/api/products?includeUnpublished=true", {
          cache: "no-store",
        });
        const data = await res.json();
        if (data.success) {
          // Sort by showroomOrder
          const sorted = [...data.products].sort(
            (a, b) => a.showroomOrder - b.showroomOrder
          );
          setItems(sorted);
        }

        const settingsRes = await fetch("/api/settings", { cache: "no-store" });
        const settingsData = await settingsRes.json();
        if (settingsData.success) {
          setTickerText(
            settingsData.settings.neonTickerText ||
              "ENDI CLOTHING — MADE TO BE WORN • DISCOVER THE COLLECTION"
          );
          setTickerSpeed(
            settingsData.settings.tickerSpeed
              ? parseInt(settingsData.settings.tickerSpeed, 10)
              : 35
          );
          setTickerActive(settingsData.settings.tickerActive !== "false");
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    fetchShowroom();
  }, []);

  const moveItem = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= items.length) return;

    const updated = [...items];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    // re-index showroomOrder
    const reindexed = updated.map((item, idx) => ({
      ...item,
      showroomOrder: idx + 1,
    }));

    setItems(reindexed);
  };

  const toggleShowroom = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, inShowroom: !item.inShowroom } : item
      )
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    setSaveError(null);

    try {
      const payload = {
        items: items.map((i) => ({
          id: i.id,
          order: i.showroomOrder,
          inShowroom: i.inShowroom,
        })),
        tickerText,
        tickerSpeed,
        tickerActive,
      };

      const res = await fetch("/api/showroom", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3500);
      } else {
        setSaveError(data?.error || "Failed to publish showroom changes.");
      }
    } catch (e) {
      console.error(e);
      setSaveError("Network error publishing showroom changes.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center text-xs text-[#888888]">
        Loading showroom architecture...
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#2A2A2A] gap-4">
        <div>
          <span className="text-[10px] tracking-[0.3em] uppercase text-[#39FF14] font-bold block mb-1">
            HOMEPAGE CURATOR
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#F5F3EE]">
            Showroom & Neon Ticker Studio
          </h1>
          <p className="text-xs text-[#888888] mt-1">
            Control the mannequins, ordering, and animated neon marquee on the homepage.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-1.5 border border-[#333333] px-3.5 py-2 text-xs uppercase tracking-wider text-[#AAAAAA] hover:text-[#F5F3EE] hover:border-[#F5F3EE] transition-colors"
          >
            <span>Live Preview</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-[#39FF14] text-[#111111] px-6 py-2 text-xs tracking-wider uppercase font-bold hover:bg-[#32e012] disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            {isSaving ? (
              <span>SAVING...</span>
            ) : saveSuccess ? (
              <>
                <Check className="w-4 h-4" />
                <span>SAVED TO LIVE!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>PUBLISH CHANGES</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 1. Neon Ticker Configuration */}
      {saveError && (
        <div className="bg-rose-950/60 border border-rose-500/50 p-3 text-xs text-rose-200">
          {saveError}
        </div>
      )}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#2A2A2A]">
          <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#F5F3EE] flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#39FF14]" />
            <span>NEON-GREEN TICKER SETTINGS</span>
          </h2>

          <label className="flex items-center gap-2 cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={tickerActive}
              onChange={(e) => setTickerActive(e.target.checked)}
              className="accent-[#39FF14]"
            />
            <span className="text-[#AAAAAA]">Visible on Homepage</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 text-xs">
          <div className="md:col-span-8">
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1.5">
              Marquee Ticker Text (Separated by bullet • points)
            </label>
            <textarea
              rows={3}
              value={tickerText}
              onChange={(e) => setTickerText(e.target.value)}
              className="w-full bg-[#111111] border border-[#333333] p-3 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
            />
          </div>

          <div className="md:col-span-4 space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1.5 text-[11px] font-semibold text-[#888888]">
                <span>CYCLE SPEED</span>
                <span className="text-[#39FF14]">{tickerSpeed}s</span>
              </div>
              <input
                type="range"
                min="15"
                max="60"
                value={tickerSpeed}
                onChange={(e) => setTickerSpeed(parseInt(e.target.value, 10))}
                className="w-full accent-[#39FF14]"
              />
              <p className="text-[10px] text-[#666666] mt-1">
                Lower = faster marquee scroll. Default is 35 seconds.
              </p>
            </div>

            {/* Live Ticker Preview */}
            <div className="pt-2">
              <span className="text-[10px] text-[#777777] block mb-1">
                TICKER REALTIME PREVIEW:
              </span>
              <div className="bg-[#39FF14] text-[#111111] p-2 text-[10px] tracking-widest font-bold uppercase truncate">
                {tickerText}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Showroom Mannequins Reordering & Selection */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#2A2A2A] gap-3">
          <div>
            <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#F5F3EE]">
              MANNEQUIN DISPLAY SEQUENCE
            </h2>
            <p className="text-[11px] text-[#777777] mt-0.5">
              The first published mannequin is the default centered look on the homepage.
            </p>
          </div>
          <span className="text-xs text-[#39FF14] font-semibold">
            {items.filter((i) => i.inShowroom && i.isPublished !== false).length} Live in Showroom
          </span>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product code or name..."
              className="w-full bg-[#111111] border border-[#333333] pl-9 pr-4 py-2 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
            />
          </div>
          <button
            type="button"
            onClick={() => setActiveOnly((prev) => !prev)}
            className={`px-3 py-2 text-[10px] tracking-wider uppercase font-semibold border cursor-pointer ${
              activeOnly
                ? "bg-[#39FF14] text-[#111111] border-[#39FF14]"
                : "bg-[#111111] text-[#888888] border-[#333333]"
            }`}
          >
            {activeOnly ? "Showing Active Only" : "Show Active Only"}
          </button>
        </div>

        <div className="space-y-3">
          {items
            .map((item, originalIndex) => ({ item, originalIndex }))
            .filter(({ item }) => {
              if (activeOnly && !item.inShowroom) return false;
              const q = search.toLowerCase().trim();
              if (!q) return true;
              return (
                item.name.toLowerCase().includes(q) ||
                (item.productCode || "").toLowerCase().includes(q) ||
                item.slug.toLowerCase().includes(q)
              );
            })
            .map(({ item, originalIndex: index }) => {
            const frontImg =
              item.images.find((img) => img.isFront)?.url ||
              item.images[0]?.url;
            const backImg =
              item.images.find((img) => img.isBack)?.url ||
              item.images[1]?.url;

            return (
              <div
                key={item.id}
                className={`p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  item.inShowroom
                    ? "bg-[#202020] border-[#39FF14]/50"
                    : "bg-[#161616] border-[#2A2A2A] opacity-60"
                }`}
              >
                {/* Left: Position & Thumbnail */}
                <div className="flex items-center gap-4">
                  <span className="w-8 h-8 rounded-full bg-[#111111] text-[#F5F3EE] font-mono text-xs flex items-center justify-center font-bold border border-[#333333] shrink-0">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  {/* Front Thumbnail */}
                  {isValidImageSrc(frontImg) && (
                    <div className="relative w-12 h-16 bg-[#111111] border border-[#333333] shrink-0 overflow-hidden" title="Front Asset">
                      <Image
                        src={frontImg}
                        alt="Front view"
                        fill
                        sizes="48px"
                        className="object-cover object-top"
                      />
                    </div>
                  )}

                  {/* Back Thumbnail */}
                  {isValidImageSrc(backImg) && (
                    <div className="relative w-12 h-16 bg-[#111111] border border-[#333333] shrink-0 overflow-hidden" title="Back Asset">
                      <Image
                        src={backImg}
                        alt="Back view"
                        fill
                        sizes="48px"
                        className="object-cover object-top"
                      />
                    </div>
                  )}

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-sm sm:text-base text-[#F5F3EE]">
                        {item.name}
                      </h3>
                      {item.productCode && (
                        <span className="text-[10px] font-mono text-[#39FF14] bg-[#111111] border border-[#39FF14]/40 px-1.5 py-0.5">
                          {item.productCode}
                        </span>
                      )}
                      {item.isPublished === false && (
                        <span className="text-[9px] font-bold uppercase text-amber-300 bg-amber-950/60 border border-amber-500/40 px-1.5 py-0.5">
                          DRAFT (Hidden)
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#888888]">
                      ₹{(item.salePrice || item.basePrice).toLocaleString("en-IN")} • /{item.slug}
                    </p>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-3 self-end sm:self-auto">
                  {/* Reorder Buttons */}
                  <div className="flex items-center border border-[#333333] bg-[#111111]">
                    <button
                      onClick={() => moveItem(index, "up")}
                      disabled={index === 0}
                      className="p-1.5 text-[#888888] hover:text-[#F5F3EE] disabled:opacity-20"
                      title="Move up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveItem(index, "down")}
                      disabled={index === items.length - 1}
                      className="p-1.5 text-[#888888] hover:text-[#F5F3EE] disabled:opacity-20"
                      title="Move down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Showroom Toggle */}
                  <button
                    onClick={() => toggleShowroom(item.id)}
                    className={`px-3 py-1.5 text-[10px] tracking-wider uppercase font-bold border transition-colors ${
                      item.inShowroom
                        ? "bg-[#39FF14] text-[#111111] border-[#39FF14]"
                        : "bg-transparent text-[#888888] border-[#333333] hover:border-[#888888]"
                    }`}
                  >
                    {item.inShowroom ? "ACTIVE IN SHOWROOM" : "DISABLED"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
