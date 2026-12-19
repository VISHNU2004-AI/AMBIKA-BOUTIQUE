"use client";

import React, { useState, useEffect } from "react";
import {
  Tag,
  Plus,
  Trash2,
  Check,
  AlertCircle,
  X,
  Loader2,
} from "lucide-react";
import { formatOrderDate, formatINR } from "@/lib/format";

interface CouponRecord {
  id: string;
  code: string;
  discountType: "PERCENT" | "FIXED";
  discountValue: number;
  minOrderValue: number;
  isActive: boolean;
  createdAt: string;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    code: "",
    discountType: "PERCENT" as "PERCENT" | "FIXED",
    discountValue: "10",
    minOrderValue: "2000",
  });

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

  const loadCoupons = async () => {
    try {
      const res = await fetch("/api/coupons", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setCoupons(data.coupons);
      } else {
        showToast("error", data.error || "Failed to load coupons.");
      }
    } catch {
      showToast("error", "Network error loading coupons.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      const res = await fetch("/api/coupons/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setForm({
          code: "",
          discountType: "PERCENT",
          discountValue: "10",
          minOrderValue: "2000",
        });
        showToast("success", `Coupon ${data.coupon.code} created.`);
        loadCoupons();
      } else {
        showToast("error", data?.error || "Failed to create coupon.");
      }
    } catch {
      showToast("error", "Network error creating coupon.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggle = async (coupon: CouponRecord) => {
    setTogglingId(coupon.id);
    try {
      const res = await fetch(`/api/coupons/${coupon.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !coupon.isActive }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setCoupons((prev) =>
          prev.map((c) =>
            c.id === coupon.id ? { ...c, isActive: !coupon.isActive } : c
          )
        );
        showToast(
          "success",
          `${coupon.code} ${!coupon.isActive ? "activated" : "paused"}.`
        );
      } else {
        showToast("error", data?.error || "Failed to update coupon.");
      }
    } catch {
      showToast("error", "Network error updating coupon.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (coupon: CouponRecord) => {
    setDeletingId(coupon.id);
    try {
      const res = await fetch(`/api/coupons/${coupon.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setCoupons((prev) => prev.filter((c) => c.id !== coupon.id));
        showToast("success", `Coupon ${coupon.code} deleted.`);
      } else {
        showToast("error", data?.error || "Failed to delete coupon.");
      }
    } catch {
      showToast("error", "Network error deleting coupon.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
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
      <div className="pb-6 border-b border-[#2A2A2A]">
        <span className="text-[10px] tracking-[0.3em] uppercase text-[#39FF14] font-bold block mb-1">
          PROMOTIONS & PRIVILEGE CODES
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#F5F3EE]">
          Coupons & Discounts
        </h1>
        <p className="text-xs text-[#888888] mt-1">
          Create, activate, pause, or remove discount promo codes valid in the ENDI CLOTHING bag & checkout.
        </p>
      </div>

      {/* Create Coupon Form */}
      <form
        onSubmit={handleCreate}
        className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 space-y-4 text-xs"
      >
        <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#F5F3EE] flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#39FF14]" />
          <span>Create New Promo Code</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#888888] mb-1">
              Code *
            </label>
            <input
              type="text"
              required
              value={form.code}
              onChange={(e) =>
                setForm({ ...form, code: e.target.value.toUpperCase() })
              }
              placeholder="e.g. FESTIVE15"
              className="w-full bg-[#111111] border border-[#333333] p-2.5 text-[#F5F3EE] font-mono uppercase focus:outline-none focus:border-[#39FF14]"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#888888] mb-1">
              Discount Type
            </label>
            <select
              value={form.discountType}
              onChange={(e) =>
                setForm({
                  ...form,
                  discountType: e.target.value as "PERCENT" | "FIXED",
                })
              }
              className="w-full bg-[#111111] border border-[#333333] p-2.5 text-[#F5F3EE] focus:outline-none focus:border-[#39FF14] cursor-pointer"
            >
              <option value="PERCENT">Percentage (%)</option>
              <option value="FIXED">Flat Amount (₹)</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#888888] mb-1">
              Value ({form.discountType === "PERCENT" ? "%" : "INR"}) *
            </label>
            <input
              type="number"
              required
              min="1"
              max={form.discountType === "PERCENT" ? "90" : undefined}
              value={form.discountValue}
              onChange={(e) =>
                setForm({ ...form, discountValue: e.target.value })
              }
              className="w-full bg-[#111111] border border-[#333333] p-2.5 text-[#F5F3EE] font-mono focus:outline-none focus:border-[#39FF14]"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#888888] mb-1">
              Min Order Value (INR)
            </label>
            <input
              type="number"
              min="0"
              value={form.minOrderValue}
              onChange={(e) =>
                setForm({ ...form, minOrderValue: e.target.value })
              }
              className="w-full bg-[#111111] border border-[#333333] p-2.5 text-[#F5F3EE] font-mono focus:outline-none focus:border-[#39FF14]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isCreating}
          className="bg-[#39FF14] text-[#111111] px-5 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[#32e012] transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isCreating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          <span>{isCreating ? "CREATING..." : "CREATE COUPON"}</span>
        </button>
      </form>

      {/* Coupons List */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] overflow-hidden">
        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#2A2A2A] text-[#888888] text-[10px] tracking-wider uppercase bg-[#141414]">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Discount</th>
                <th className="py-3 px-4">Min Order</th>
                <th className="py-3 px-4">Created</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242424]">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#777777]">
                    Loading coupons...
                  </td>
                </tr>
              ) : coupons.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#777777]">
                    No coupons created yet.
                  </td>
                </tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-[#202020] transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#39FF14]">
                      {c.code}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#F5F3EE]">
                      {c.discountType === "PERCENT"
                        ? `${c.discountValue}% OFF`
                        : `${formatINR(c.discountValue)} OFF`}
                    </td>
                    <td className="py-3 px-4 text-[#AAAAAA]">
                      {c.minOrderValue > 0
                        ? formatINR(c.minOrderValue)
                        : "No minimum"}
                    </td>
                    <td className="py-3 px-4 text-[#888888]">
                      {formatOrderDate(c.createdAt)}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggle(c)}
                        disabled={togglingId === c.id}
                        className={`text-[9px] font-bold px-2.5 py-1 border uppercase tracking-wider cursor-pointer transition-colors ${
                          c.isActive
                            ? "bg-emerald-950/60 text-emerald-300 border-emerald-500/50"
                            : "bg-[#111111] text-[#888888] border-[#333333]"
                        }`}
                      >
                        {togglingId === c.id
                          ? "..."
                          : c.isActive
                          ? "ACTIVE"
                          : "PAUSED"}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        disabled={deletingId === c.id}
                        className="text-rose-400 hover:text-rose-300 cursor-pointer disabled:opacity-50"
                        title="Delete coupon"
                      >
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
