"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Save,
  Check,
  ShieldCheck,
  AlertCircle,
  X,
  QrCode,
  Upload,
  Trash2,
  Loader2,
} from "lucide-react";
import { uploadPaymentImage } from "@/lib/image-upload";
import { isValidImageSrc } from "@/lib/format";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    announcementBar: "",
    neonTickerText: "",
    freeShippingThreshold: "5000",
    standardShippingFee: "250",
    contactEmail: "concierge@endi.fashion",
    contactPhone: "+91 98200 12345",
    boutiqueAddress:
      "ENDI CLOTHING Atelier & Showroom, 14 Kala Ghoda, Fort, Mumbai 400001",
    upiQrImageUrl: "",
    upiId: "",
    upiPayeeName: "ENDI CLOTHING",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingQr, setIsUploadingQr] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const qrInputRef = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4000);
  };

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch("/api/settings", { cache: "no-store" });
        const data = await res.json();
        if (data.success && data.settings) {
          setSettings((prev) => ({ ...prev, ...data.settings }));
        } else {
          showToast("error", data.error || "Failed to load settings.");
        }
      } catch {
        showToast("error", "Network error loading settings.");
      } finally {
        setIsLoading(false);
      }
    }
    fetchSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingQr(true);
    try {
      const url = await uploadPaymentImage(file, "qr");
      const next = { ...settings, upiQrImageUrl: url };
      setSettings(next);

      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upiQrImageUrl: url }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        showToast("success", "UPI QR Code uploaded and published live.");
      } else {
        showToast(
          "error",
          data?.error || "QR uploaded, please click Save Settings to apply."
        );
      }
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to upload UPI QR image."
      );
    } finally {
      setIsUploadingQr(false);
      if (qrInputRef.current) qrInputRef.current.value = "";
    }
  };

  const handleRemoveQr = async () => {
    setSettings((prev) => ({ ...prev, upiQrImageUrl: "" }));
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upiQrImageUrl: "" }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        showToast("success", "UPI QR Code removed from checkout.");
      } else {
        showToast("error", data?.error || "Failed to remove UPI QR.");
      }
    } catch {
      showToast("error", "Network error removing UPI QR.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json().catch(() => null);

      if (res.ok && data?.success) {
        setSaveSuccess(true);
        showToast("success", "Store settings saved & synced live.");
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        showToast("error", data?.error || "Failed to save settings.");
      }
    } catch {
      showToast("error", "Network error saving settings.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center text-xs text-[#888888]">
        Loading store parameters...
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[60] max-w-md px-4 py-3 border shadow-2xl flex items-center gap-3 text-xs ${
            toast.type === "success"
              ? "bg-[#141414] border-[#39FF14] text-[#39FF14]"
              : "bg-rose-950 border-rose-500 text-rose-200"
          }`}
        >
          {toast.type === "success" ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#2A2A2A] gap-4">
        <div>
          <span className="text-[10px] tracking-[0.3em] uppercase text-[#39FF14] font-bold block mb-1">
            BOUTIQUE CONFIGURATION
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#F5F3EE]">
            Store & Atelier Parameters
          </h1>
          <p className="text-xs text-[#888888] mt-1">
            Configure announcements, marquee ticker, shipping rules, and customer care channels.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="bg-[#39FF14] text-[#111111] px-6 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[#32e012] disabled:opacity-50 transition-colors flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          {isSaving ? (
            <span>SAVING...</span>
          ) : saveSuccess ? (
            <>
              <Check className="w-4 h-4" />
              <span>SAVED!</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>SAVE SETTINGS</span>
            </>
          )}
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-8 text-xs">
        {/* 1. Header Announcement Bar & Ticker */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 sm:p-8 space-y-5">
          <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#F5F3EE] pb-3 border-b border-[#2A2A2A]">
            STOREFRONT ANNOUNCEMENTS & TICKER
          </h2>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1.5">
              Top Announcement Strip
            </label>
            <input
              type="text"
              name="announcementBar"
              value={settings.announcementBar}
              onChange={handleChange}
              className="w-full bg-[#111111] border border-[#333333] p-3 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1.5">
              Homepage Neon Ticker Text
            </label>
            <textarea
              rows={2}
              name="neonTickerText"
              value={settings.neonTickerText}
              onChange={handleChange}
              className="w-full bg-[#111111] border border-[#333333] p-3 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
            />
          </div>
        </div>

        {/* 2. Shipping & Thresholds */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 sm:p-8 space-y-4">
          <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#F5F3EE] pb-3 border-b border-[#2A2A2A]">
            SHIPPING & DISPATCH RULES
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1.5">
                Complimentary Free Shipping Threshold (INR)
              </label>
              <input
                type="number"
                min="0"
                name="freeShippingThreshold"
                value={settings.freeShippingThreshold}
                onChange={handleChange}
                className="w-full bg-[#111111] border border-[#333333] p-3 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
              />
              <p className="text-[10px] text-[#666666] mt-1">
                Orders at or above this value receive free express delivery.
              </p>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1.5">
                Standard Shipping Charge (INR)
              </label>
              <input
                type="number"
                min="0"
                name="standardShippingFee"
                value={settings.standardShippingFee}
                onChange={handleChange}
                className="w-full bg-[#111111] border border-[#333333] p-3 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
              />
              <p className="text-[10px] text-[#666666] mt-1">
                Charged when order subtotal is below the free shipping threshold.
              </p>
            </div>
          </div>
        </div>

        {/* 3. Concierge & Location */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 sm:p-8 space-y-4">
          <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#F5F3EE] pb-3 border-b border-[#2A2A2A]">
            CLIENT CONCIERGE & ATELIER ADDRESS
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1.5">
                Concierge Email Address
              </label>
              <input
                type="email"
                name="contactEmail"
                value={settings.contactEmail}
                onChange={handleChange}
                className="w-full bg-[#111111] border border-[#333333] p-3 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1.5">
                Concierge WhatsApp / Phone Number
              </label>
              <input
                type="text"
                name="contactPhone"
                value={settings.contactPhone}
                onChange={handleChange}
                className="w-full bg-[#111111] border border-[#333333] p-3 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1.5">
              Flagship Showroom Physical Address
            </label>
            <textarea
              rows={2}
              name="boutiqueAddress"
              value={settings.boutiqueAddress}
              onChange={handleChange}
              className="w-full bg-[#111111] border border-[#333333] p-3 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
            />
          </div>
        </div>

        {/* 4. Direct UPI Payment QR Code Upload */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#2A2A2A]">
            <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#F5F3EE] flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[#39FF14]" />
              <span>UPI PAYMENT QR & DETAILS</span>
            </h2>
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border ${
                isValidImageSrc(settings.upiQrImageUrl)
                  ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300"
                  : "bg-amber-950/60 border-amber-500/40 text-amber-300"
              }`}
            >
              {isValidImageSrc(settings.upiQrImageUrl)
                ? "QR ACTIVE ON CHECKOUT"
                : "NO QR UPLOADED"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-5 space-y-3">
              <div className="aspect-square w-full max-w-[240px] bg-[#111111] border border-dashed border-[#444444] flex items-center justify-center overflow-hidden p-3">
                {isValidImageSrc(settings.upiQrImageUrl) ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={settings.upiQrImageUrl}
                    alt="UPI Payment QR Code"
                    className="w-full h-full object-contain bg-white p-2"
                  />
                ) : (
                  <div className="text-center space-y-2 text-[#666666] p-4">
                    <QrCode className="w-10 h-10 mx-auto opacity-40" />
                    <p className="text-[11px]">
                      Upload your GPay / PhonePe / Paytm QR code image
                    </p>
                  </div>
                )}
              </div>

              <input
                ref={qrInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif"
                onChange={handleQrUpload}
                className="hidden"
              />

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => qrInputRef.current?.click()}
                  disabled={isUploadingQr}
                  className="bg-[#39FF14] text-[#111111] px-4 py-2 text-[11px] font-bold uppercase tracking-wider hover:bg-[#32e012] disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                >
                  {isUploadingQr ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>UPLOADING...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {isValidImageSrc(settings.upiQrImageUrl)
                          ? "REPLACE QR"
                          : "UPLOAD UPI QR"}
                      </span>
                    </>
                  )}
                </button>

                {isValidImageSrc(settings.upiQrImageUrl) && (
                  <button
                    type="button"
                    onClick={handleRemoveQr}
                    className="border border-rose-500/40 bg-rose-950/40 text-rose-300 px-3 py-2 text-[11px] font-bold uppercase tracking-wider hover:bg-rose-900/60 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>REMOVE</span>
                  </button>
                )}
              </div>
              <p className="text-[10px] text-[#666666]">
                PNG / JPG / WebP (max 4 MB). Uploads save immediately and appear live on customer checkout.
              </p>
            </div>

            <div className="md:col-span-7 space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1.5">
                  Merchant UPI ID (VPA) — Shown to Customers
                </label>
                <input
                  type="text"
                  name="upiId"
                  value={settings.upiId}
                  onChange={handleChange}
                  placeholder="e.g. endiclothing@okaxis"
                  className="w-full bg-[#111111] border border-[#333333] p-3 text-xs text-[#F5F3EE] font-mono focus:outline-none focus:border-[#39FF14]"
                />
                <p className="text-[10px] text-[#666666] mt-1">
                  Customers can copy this ID or tap &quot;Open UPI App&quot; on mobile to pay the exact order total.
                </p>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1.5">
                  Payee / Business Name
                </label>
                <input
                  type="text"
                  name="upiPayeeName"
                  value={settings.upiPayeeName}
                  onChange={handleChange}
                  placeholder="ENDI CLOTHING"
                  className="w-full bg-[#111111] border border-[#333333] p-3 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
                />
              </div>

              <div className="bg-[#141414] border border-[#2A2A2A] p-3.5 text-[11px] text-[#999999] space-y-1">
                <p className="font-semibold text-[#F5F3EE]">
                  How Payment Verification Works:
                </p>
                <p>1. Customer selects UPI at checkout, scans your QR, and pays.</p>
                <p>2. Customer uploads their payment screenshot (and optional UTR).</p>
                <p>3. Order arrives in Admin → Orders as <strong className="text-amber-300">PENDING</strong> with a screenshot preview for you to verify &amp; mark <strong className="text-emerald-300">COMPLETED</strong>.</p>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Payment Integrations Summary */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-[#F5F3EE]">
            <ShieldCheck className="w-4 h-4 text-[#39FF14]" />
            <span>ACTIVE PAYMENT METHODS</span>
          </div>
          <div className="bg-[#141414] border border-[#2A2A2A] p-4 text-xs space-y-1 text-[#888888]">
            <p>
              • Enabled Checkout Options:{" "}
              <strong className="text-[#39FF14]">
                UPI (Google Pay, PhonePe, Paytm, BHIM) & Cash on Delivery (COD)
              </strong>
            </p>
            <p className="text-[11px] text-[#666666] pt-1">
              Order numbers (`ENDI-YYYYMMDD-NNNN`) and product codes (`ENDI-XX-NNNN`) are generated automatically on every new order and silhouette.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
