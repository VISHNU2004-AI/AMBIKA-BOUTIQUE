"use client";

import React, { useState, useEffect } from "react";
import { Settings, Save, Check, ShieldCheck } from "lucide-react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    announcementBar: "",
    freeShippingThreshold: "5000",
    standardShippingFee: "250",
    contactEmail: "concierge@endi.fashion",
    contactPhone: "+91 98200 12345",
    boutiqueAddress: "ENDI CLOTHING Atelier & Showroom, 14 Kala Ghoda, Fort, Mumbai 400001",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch("/api/settings", { cache: "no-store" });
        const data = await res.json();
        if (data.success && data.settings) {
          setSettings((prev) => ({ ...prev, ...data.settings }));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    fetchSettings();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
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

      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3500);
      }
    } catch (e) {
      console.error(e);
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
            Configure announcement banners, shipping rules, and customer care channels without code deployments.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-[#39FF14] text-[#111111] px-6 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[#32e012] disabled:opacity-50 transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          {isSaving ? (
            <span>SAVING...</span>
          ) : saveSuccess ? (
            <>
              <Check className="w-4 h-4" />
              <span>SAVED TO DATABASE!</span>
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
        {/* 1. Header Announcement Bar */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 sm:p-8 space-y-4">
          <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#F5F3EE] pb-3 border-b border-[#2A2A2A]">
            STOREFRONT ANNOUNCEMENT STRIP
          </h2>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1.5">
              Top Announcement Text
            </label>
            <input
              type="text"
              name="announcementBar"
              value={settings.announcementBar}
              onChange={handleChange}
              className="w-full bg-[#111111] border border-[#333333] p-3 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
            />
            <p className="text-[10px] text-[#666666] mt-1">
              Appears at the very top of all store pages above the header.
            </p>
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
                name="freeShippingThreshold"
                value={settings.freeShippingThreshold}
                onChange={handleChange}
                className="w-full bg-[#111111] border border-[#333333] p-3 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
              />
              <p className="text-[10px] text-[#666666] mt-1">
                Bags at or above this value receive free express insured courier delivery.
              </p>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1.5">
                Standard Shipping Charge (INR)
              </label>
              <input
                type="number"
                name="standardShippingFee"
                value={settings.standardShippingFee}
                onChange={handleChange}
                className="w-full bg-[#111111] border border-[#333333] p-3 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
              />
              <p className="text-[10px] text-[#666666] mt-1">
                Charged when bag subtotal is below the free shipping threshold.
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

        {/* 4. Payment Integrations Summary */}
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-[#F5F3EE]">
            <ShieldCheck className="w-4 h-4 text-[#39FF14]" />
            <span>PAYMENT GATEWAY STATUS</span>
          </div>
          <div className="bg-[#141414] border border-[#2A2A2A] p-4 text-xs space-y-1 text-[#888888]">
            <p>
              • Mode: <strong className="text-[#39FF14]">Sandbox Developer Mode Active</strong>
            </p>
            <p>
              • Integrations: <strong>UPI (All Apps), Cash on Delivery</strong>
            </p>
            <p className="text-[11px] text-[#666666] pt-1">
              To activate live production Razorpay or PhonePe keys, update the corresponding <code className="text-[#F5F3EE]">.env</code> variables without needing code changes.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
