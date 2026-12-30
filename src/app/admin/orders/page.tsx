"use client";

import React, { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  Search,
  X,
  Check,
  AlertCircle,
  Calendar,
  Copy,
  Download,
  RefreshCw,
  Trash2,
  Printer,
  MessageCircle,
  Loader2,
  ImageIcon,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import {
  formatOrderDate,
  formatOrderTime,
  formatOrderDateTime,
  formatINR,
  getOrderStatusBadgeClass,
  getPaymentStatusBadgeClass,
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  downloadCsv,
  isValidImageSrc,
} from "@/lib/format";

interface OrderItem {
  id: string;
  productName: string;
  productCode?: string | null;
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
  customerPhone: string;
  shippingAddress: string;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  paymentScreenshotUrl?: string | null;
  paymentUtr?: string | null;
  orderStatus: string;
  trackingNumber?: string | null;
  trackingCourier?: string | null;
  notes?: string | null;
  createdAt: string;
  items: OrderItem[];
}

function AdminOrdersContent() {
  const searchParams = useSearchParams();
  const initialOrderRef = searchParams?.get("order") || "";

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchQuery] = useState(initialOrderRef);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState<"ALL" | "TODAY" | "7D" | "30D">(
    "ALL"
  );
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<OrderRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Edit modal state
  const [editStatus, setEditStatus] = useState("CONFIRMED");
  const [editPaymentStatus, setEditPaymentStatus] = useState("PENDING");
  const [editCourier, setEditCourier] = useState("BlueDart Express");
  const [editTracking, setEditTracking] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // Toast feedback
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

  const loadOrders = async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders);
      } else {
        showToast("error", data.error || "Failed to load orders.");
      }
    } catch {
      showToast("error", "Network error loading orders.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadOrders(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openOrderModal = (order: OrderRecord) => {
    setSelectedOrder(order);
    setEditStatus(order.orderStatus);
    setEditPaymentStatus(order.paymentStatus);
    setEditCourier(order.trackingCourier || "BlueDart Express");
    setEditTracking(order.trackingNumber || "");
    setEditNotes(order.notes || "");
  };

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("success", `${label} copied: ${text}`);
    } catch {
      showToast("error", "Could not copy to clipboard.");
    }
  };

  const handleUpdateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setIsUpdating(true);

    try {
      const res = await fetch(`/api/orders/${selectedOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderStatus: editStatus,
          paymentStatus: editPaymentStatus,
          trackingCourier: editCourier,
          trackingNumber: editTracking,
          notes: editNotes,
        }),
      });

      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setOrders((prev) =>
          prev.map((o) => (o.id === selectedOrder.id ? data.order : o))
        );
        setSelectedOrder(null);
        showToast("success", `Order ${selectedOrder.orderNumber} updated.`);
      } else {
        showToast("error", data?.error || "Failed to update order.");
      }
    } catch {
      showToast("error", "Network error updating order.");
    } finally {
      setIsUpdating(false);
    }
  };

  const confirmDeleteOrder = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/orders/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setOrders((prev) => prev.filter((o) => o.id !== deleteTarget.id));
        if (selectedOrder?.id === deleteTarget.id) setSelectedOrder(null);
        showToast(
          "success",
          `Order ${deleteTarget.orderNumber} removed from ledger.`
        );
        setDeleteTarget(null);
      } else {
        showToast("error", data?.error || "Failed to delete order.");
      }
    } catch {
      showToast("error", "Network error deleting order.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePrintSlip = () => {
    if (!selectedOrder) return;
    const win = window.open("", "_blank", "width=760,height=900");
    if (!win) return;

    const itemRows = selectedOrder.items
      .map(
        (item) => `
          <tr>
            <td style="padding:8px;border-bottom:1px solid #ddd;">
              <strong>${item.productName}</strong>
              ${item.productCode ? `<div style="font-size:11px;color:#666;">Code: ${item.productCode}</div>` : ""}
            </td>
            <td style="padding:8px;border-bottom:1px solid #ddd;">${item.size} / ${item.color}</td>
            <td style="padding:8px;border-bottom:1px solid #ddd;text-align:center;">${item.quantity}</td>
            <td style="padding:8px;border-bottom:1px solid #ddd;text-align:right;">₹${item.totalPrice.toLocaleString("en-IN")}</td>
          </tr>
        `
      )
      .join("");

    win.document.write(`
      <html>
        <head>
          <title>ENDI CLOTHING — Order ${selectedOrder.orderNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #111; padding: 32px; }
            h1 { letter-spacing: 4px; margin: 0; font-size: 24px; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
            th { text-align: left; padding: 8px; background: #f3f1ec; border-bottom: 2px solid #111; font-size: 11px; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #111;padding-bottom:16px;">
            <div>
              <h1>ENDI CLOTHING</h1>
              <div style="font-size:11px;color:#555;margin-top:4px;">Atelier Dispatch Slip & Invoice</div>
            </div>
            <div style="text-align:right;font-size:12px;">
              <div><strong>Order #:</strong> ${selectedOrder.orderNumber}</div>
              <div><strong>Order Date:</strong> ${formatOrderDateTime(selectedOrder.createdAt)} IST</div>
              <div><strong>Payment:</strong> ${selectedOrder.paymentMethod} (${selectedOrder.paymentStatus})</div>
            </div>
          </div>
          <div style="margin-top:20px;font-size:13px;line-height:1.6;">
            <strong>Ship To:</strong><br/>
            ${selectedOrder.customerName}<br/>
            ${selectedOrder.shippingAddress}<br/>
            Phone: ${selectedOrder.customerPhone} • Email: ${selectedOrder.customerEmail}
            ${selectedOrder.trackingNumber ? `<br/><strong>Tracking:</strong> ${selectedOrder.trackingCourier || "BlueDart Express"} — ${selectedOrder.trackingNumber}` : ""}
          </div>
          <table>
            <thead>
              <tr>
                <th>Item & Product Code</th>
                <th>Size / Color</th>
                <th style="text-align:center;">Qty</th>
                <th style="text-align:right;">Total</th>
              </tr>
            </thead>
            <tbody>${itemRows}</tbody>
          </table>
          <div style="margin-top:20px;margin-left:auto;max-width:260px;font-size:13px;">
            <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Subtotal</span><span>₹${selectedOrder.subtotal.toLocaleString("en-IN")}</span></div>
            <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Discount</span><span>-₹${selectedOrder.discountAmount.toLocaleString("en-IN")}</span></div>
            <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Shipping</span><span>${selectedOrder.shippingFee === 0 ? "FREE" : `₹${selectedOrder.shippingFee.toLocaleString("en-IN")}`}</span></div>
            <div style="display:flex;justify-content:space-between;padding:8px 0;border-top:2px solid #111;font-weight:bold;font-size:15px;"><span>Total</span><span>₹${selectedOrder.totalAmount.toLocaleString("en-IN")}</span></div>
          </div>
          ${selectedOrder.notes ? `<div style="margin-top:20px;padding:10px;background:#f7f5f0;font-size:12px;"><strong>Note:</strong> ${selectedOrder.notes}</div>` : ""}
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
  };

  const nowMs = Date.now();
  const filteredOrders = orders.filter((o) => {
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerEmail.toLowerCase().includes(q) ||
      o.customerPhone.toLowerCase().includes(q) ||
      (o.trackingNumber || "").toLowerCase().includes(q) ||
      (o.paymentUtr || "").toLowerCase().includes(q) ||
      o.items.some(
        (item) =>
          item.productName.toLowerCase().includes(q) ||
          (item.productCode || "").toLowerCase().includes(q)
      );

    const matchesStatus =
      statusFilter === "ALL" || o.orderStatus === statusFilter;

    let matchesDate = true;
    if (dateFilter !== "ALL") {
      const orderTime = new Date(o.createdAt).getTime();
      const diffHours = (nowMs - orderTime) / (1000 * 60 * 60);
      if (dateFilter === "TODAY") matchesDate = diffHours <= 24;
      else if (dateFilter === "7D") matchesDate = diffHours <= 24 * 7;
      else if (dateFilter === "30D") matchesDate = diffHours <= 24 * 30;
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const handleExportCsv = () => {
    downloadCsv(
      `endi-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "Order Number",
        "Order Date (IST)",
        "Customer Name",
        "Phone",
        "Email",
        "Shipping Address",
        "Items",
        "Subtotal",
        "Discount",
        "Shipping Fee",
        "Total Amount",
        "Payment Method",
        "Payment Status",
        "Payment UTR",
        "Payment Screenshot",
        "Order Status",
        "Courier",
        "Tracking AWB",
        "Notes",
      ],
      filteredOrders.map((o) => [
        o.orderNumber,
        formatOrderDateTime(o.createdAt),
        o.customerName,
        o.customerPhone,
        o.customerEmail,
        o.shippingAddress,
        o.items
          .map(
            (i) =>
              `${i.productName}${i.productCode ? ` [${i.productCode}]` : ""} (${i.size} x${i.quantity})`
          )
          .join(" | "),
        o.subtotal,
        o.discountAmount,
        o.shippingFee,
        o.totalAmount,
        o.paymentMethod,
        o.paymentStatus,
        o.paymentUtr || "",
        o.paymentScreenshotUrl || "",
        o.orderStatus,
        o.trackingCourier || "",
        o.trackingNumber || "",
        o.notes || "",
      ])
    );
    showToast("success", `Exported ${filteredOrders.length} orders to CSV.`);
  };

  const activeRevenue = orders
    .filter((o) => o.orderStatus !== "CANCELLED" && o.orderStatus !== "REFUNDED")
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingOrders = orders.filter(
    (o) => o.orderStatus === "CONFIRMED" || o.orderStatus === "PROCESSING"
  ).length;
  const shippedOrDelivered = orders.filter(
    (o) => o.orderStatus === "SHIPPED" || o.orderStatus === "DELIVERED"
  ).length;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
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
            FULFILLMENT & LEDGER
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#F5F3EE]">
            Client Orders & Logistics
          </h1>
          <p className="text-xs text-[#888888] mt-1">
            Auto-generated order numbers, IST order dates, payment verification, tracking dispatch, and printable slips.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => loadOrders()}
            disabled={isRefreshing}
            className="border border-[#333333] bg-[#1A1A1A] hover:border-[#F5F3EE] text-[#AAAAAA] hover:text-[#F5F3EE] px-3.5 py-2 text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredOrders.length === 0}
            className="border border-[#39FF14]/50 bg-[#1A1A1A] hover:bg-[#39FF14] text-[#39FF14] hover:text-[#111111] px-4 py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-4">
          <span className="text-[10px] tracking-widest uppercase text-[#888888] block">
            Total Orders
          </span>
          <span className="font-serif text-2xl font-bold text-[#F5F3EE] mt-1 block">
            {orders.length}
          </span>
        </div>
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-4">
          <span className="text-[10px] tracking-widest uppercase text-[#888888] block">
            Net Revenue
          </span>
          <span className="font-serif text-2xl font-bold text-[#39FF14] mt-1 block">
            {formatINR(activeRevenue)}
          </span>
        </div>
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-4">
          <span className="text-[10px] tracking-widest uppercase text-[#888888] block">
            Awaiting Dispatch
          </span>
          <span className="font-serif text-2xl font-bold text-amber-400 mt-1 block">
            {pendingOrders}
          </span>
        </div>
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-4">
          <span className="text-[10px] tracking-widest uppercase text-[#888888] block">
            Shipped / Delivered
          </span>
          <span className="font-serif text-2xl font-bold text-sky-300 mt-1 block">
            {shippedOrDelivered}
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-4 space-y-3 text-xs">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search order #, customer, phone, email, tracking, or product code..."
              className="w-full bg-[#111111] border border-[#333333] pl-9 pr-4 py-2 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
            />
          </div>

          <select
            value={dateFilter}
            onChange={(e) =>
              setDateFilter(e.target.value as "ALL" | "TODAY" | "7D" | "30D")
            }
            className="bg-[#111111] border border-[#333333] px-3 py-2 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14] cursor-pointer"
          >
            <option value="ALL">All Dates</option>
            <option value="TODAY">Last 24 Hours</option>
            <option value="7D">Last 7 Days</option>
            <option value="30D">Last 30 Days</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {["ALL", ...ORDER_STATUS_OPTIONS].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-[10px] tracking-wider uppercase font-semibold border transition-colors cursor-pointer ${
                statusFilter === status
                  ? "bg-[#39FF14] text-[#111111] border-[#39FF14]"
                  : "bg-[#111111] text-[#888888] border-[#333333] hover:text-[#F5F3EE]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] overflow-hidden">
        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#2A2A2A] text-[#888888] text-[10px] tracking-wider uppercase bg-[#141414]">
                <th className="py-3 px-4">Order Ref</th>
                <th className="py-3 px-4">Order Date (IST)</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">AWB Tracking</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242424]">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#777777]">
                    Loading orders...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#777777]">
                    No orders matching filter criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-[#202020] transition-colors"
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleCopy(order.orderNumber, "Order #")}
                        className="font-mono font-bold text-[#F5F3EE] hover:text-[#39FF14] flex items-center gap-1.5 cursor-pointer"
                        title="Click to copy order number"
                      >
                        <span>{order.orderNumber}</span>
                        <Copy className="w-3 h-3 opacity-50" />
                      </button>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-[#EEEEEE] font-medium flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 text-[#39FF14]" />
                        {formatOrderDate(order.createdAt)}
                      </span>
                      <span className="block text-[10px] text-[#777777] pl-4">
                        {formatOrderTime(order.createdAt)} IST
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#F5F3EE]">
                        {order.customerName}
                      </p>
                      <p className="text-[11px] text-[#777777]">
                        {order.customerPhone}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-[#AAAAAA]">
                      <span className="font-semibold text-[#F5F3EE]">
                        {order.items.reduce((s, i) => s + i.quantity, 0)} pcs
                      </span>
                      {order.items[0]?.productCode && (
                        <span className="block text-[10px] font-mono text-[#777777]">
                          {order.items[0].productCode}
                          {order.items.length > 1
                            ? ` +${order.items.length - 1}`
                            : ""}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-serif text-sm font-semibold text-[#F5F3EE] whitespace-nowrap">
                      {formatINR(order.totalAmount)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap space-y-1">
                      <span className="block text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-[#252525] text-[#CCCCCC] w-fit">
                        {order.paymentMethod}
                      </span>
                      <span
                        className={`block text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 border w-fit ${getPaymentStatusBadgeClass(
                          order.paymentStatus
                        )}`}
                      >
                        {order.paymentStatus}
                      </span>
                      {order.paymentScreenshotUrl && (
                        <button
                          type="button"
                          onClick={() => setLightboxImage(order.paymentScreenshotUrl!)}
                          className={`flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 border w-fit cursor-pointer ${
                            order.paymentStatus === "PENDING"
                              ? "bg-[#39FF14]/15 border-[#39FF14] text-[#39FF14]"
                              : "bg-sky-950/60 border-sky-500/40 text-sky-300"
                          }`}
                          title="View customer payment screenshot"
                        >
                          <ImageIcon className="w-2.5 h-2.5" />
                          <span>
                            {order.paymentStatus === "PENDING"
                              ? "VERIFY PROOF"
                              : "VIEW PROOF"}
                          </span>
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 border ${getOrderStatusBadgeClass(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-[#888888] whitespace-nowrap">
                      {order.trackingNumber || "Not assigned"}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => openOrderModal(order)}
                        className="bg-[#2A2A2A] hover:bg-[#39FF14] hover:text-[#111111] text-[#F5F3EE] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        MANAGE
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(order)}
                        className="p-1.5 text-rose-400 hover:text-rose-300 cursor-pointer"
                        title="Delete order"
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

      {/* Delete Order Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#1A1A1A] border border-[#333333] max-w-md w-full p-6 space-y-5 shadow-2xl text-xs">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-rose-950 border border-rose-500/40 text-rose-400 shrink-0">
                <Trash2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif text-xl text-[#F5F3EE]">
                  Delete Order {deleteTarget.orderNumber}?
                </h3>
                <p className="text-[#999999] mt-1 leading-relaxed">
                  This permanently removes the order placed on{" "}
                  <strong className="text-[#F5F3EE]">
                    {formatOrderDateTime(deleteTarget.createdAt)} IST
                  </strong>{" "}
                  for {deleteTarget.customerName}.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#2A2A2A]">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="px-4 py-2 uppercase tracking-wider text-[#888888] hover:text-[#F5F3EE] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteOrder}
                disabled={isDeleting}
                className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2 font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>DELETING...</span>
                  </>
                ) : (
                  <span>CONFIRM DELETE</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Detail & Status Editor Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#1A1A1A] border border-[#333333] max-w-2xl w-full p-6 sm:p-8 max-h-[92vh] overflow-y-auto shadow-2xl relative text-xs">
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="absolute top-6 right-6 text-lg text-[#888888] hover:text-[#F5F3EE] cursor-pointer"
            >
              ✕
            </button>

            <span className="text-[10px] tracking-widest uppercase text-[#39FF14] font-bold block mb-1">
              ORDER DISPATCH CONSOLE
            </span>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pr-6">
              <div>
                <h2 className="font-serif text-2xl text-[#F5F3EE] flex items-center gap-2">
                  <span>{selectedOrder.orderNumber}</span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(selectedOrder.orderNumber, "Order #")
                    }
                    className="text-[#888888] hover:text-[#39FF14] cursor-pointer"
                    title="Copy order number"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </h2>
                <p className="text-[11px] text-[#AAAAAA] mt-0.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#39FF14]" />
                  <span>
                    Ordered on {formatOrderDateTime(selectedOrder.createdAt)} IST
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={handlePrintSlip}
                className="border border-[#333333] bg-[#111111] hover:border-[#39FF14] text-[#F5F3EE] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#39FF14]" />
                <span>Print Slip</span>
              </button>
            </div>

            {/* Client and Destination details */}
            <div className="bg-[#141414] border border-[#2A2A2A] p-4 space-y-2 mb-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#F5F3EE]">
                  {selectedOrder.customerName}
                </p>
                <a
                  href={`https://wa.me/${selectedOrder.customerPhone.replace(/\D/g, "")}?text=${encodeURIComponent(
                    `Hello ${selectedOrder.customerName}, regarding your ENDI CLOTHING order ${selectedOrder.orderNumber}:`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 px-2.5 py-1 uppercase tracking-wider font-bold flex items-center gap-1 hover:bg-emerald-900/60"
                >
                  <MessageCircle className="w-3 h-3" />
                  <span>WhatsApp Client</span>
                </a>
              </div>
              <p className="text-[#AAAAAA] leading-relaxed">
                {selectedOrder.shippingAddress}
              </p>
              <p className="text-[#888888]">
                Phone:{" "}
                <a
                  href={`tel:${selectedOrder.customerPhone}`}
                  className="text-[#CCCCCC] hover:underline"
                >
                  {selectedOrder.customerPhone}
                </a>{" "}
                • Email:{" "}
                <a
                  href={`mailto:${selectedOrder.customerEmail}`}
                  className="text-[#CCCCCC] hover:underline"
                >
                  {selectedOrder.customerEmail}
                </a>
              </p>
            </div>

            {/* Ordered Items List */}
            <div className="mb-5 space-y-2">
              <h3 className="text-[10px] tracking-widest uppercase font-bold text-[#888888]">
                ORDERED SILHOUETTES ({selectedOrder.items.length})
              </h3>
              <div className="divide-y divide-[#2A2A2A] border border-[#2A2A2A] bg-[#141414]">
                {selectedOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 flex justify-between items-center gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {isValidImageSrc(item.productImage) && (
                        <div className="relative w-10 h-14 bg-[#0A0A0A] border border-[#333333] shrink-0 overflow-hidden">
                          <Image
                            src={item.productImage}
                            alt={item.productName}
                            fill
                            sizes="40px"
                            className="object-cover object-top"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-serif text-sm text-[#F5F3EE] truncate">
                          {item.productName}
                        </p>
                        {item.productCode && (
                          <p className="text-[10px] font-mono text-[#39FF14]">
                            Code: {item.productCode}
                          </p>
                        )}
                        <p className="text-[10px] text-[#777777]">
                          Size: {item.size} • Color: {item.color} • Qty:{" "}
                          {item.quantity} × {formatINR(item.unitPrice)}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono font-semibold text-[#F5F3EE] shrink-0">
                      {formatINR(item.totalPrice)}
                    </span>
                  </div>
                ))}
              </div>
              {/* Totals Breakdown */}
              <div className="bg-[#141414] border border-[#2A2A2A] p-3 space-y-1 text-[11px]">
                <div className="flex justify-between text-[#888888]">
                  <span>Subtotal</span>
                  <span className="font-mono">
                    {formatINR(selectedOrder.subtotal)}
                  </span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Coupon Discount</span>
                    <span className="font-mono">
                      -{formatINR(selectedOrder.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#888888]">
                  <span>Express Shipping</span>
                  <span className="font-mono">
                    {selectedOrder.shippingFee === 0
                      ? "FREE"
                      : formatINR(selectedOrder.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-[#F5F3EE] font-bold text-sm pt-1.5 border-t border-[#2A2A2A]">
                  <span>Grand Total ({selectedOrder.paymentMethod})</span>
                  <span className="font-mono text-[#39FF14]">
                    {formatINR(selectedOrder.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* UPI Payment Proof / Screenshot Verification */}
            {(selectedOrder.paymentScreenshotUrl || selectedOrder.paymentUtr) && (
              <div className="mb-5 bg-[#141414] border border-[#39FF14]/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[10px] tracking-widest uppercase font-bold text-[#39FF14] flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>UPI PAYMENT PROOF &amp; VERIFICATION</span>
                  </h3>
                  {editPaymentStatus !== "COMPLETED" && (
                    <button
                      type="button"
                      onClick={() => setEditPaymentStatus("COMPLETED")}
                      className="text-[10px] font-bold uppercase tracking-wider bg-emerald-950 border border-emerald-500/50 text-emerald-300 px-2.5 py-1 hover:bg-emerald-900 flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Mark Verified (Click Update)</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  {selectedOrder.paymentScreenshotUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxImage(selectedOrder.paymentScreenshotUrl!)
                      }
                      className="border border-[#333333] hover:border-[#39FF14] bg-black p-1 transition-colors shrink-0 cursor-pointer"
                      title="Click to zoom screenshot"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selectedOrder.paymentScreenshotUrl}
                        alt={`Payment screenshot for ${selectedOrder.orderNumber}`}
                        className="w-28 h-36 object-contain"
                      />
                    </button>
                  )}

                  <div className="space-y-2 text-xs flex-1 min-w-0">
                    {selectedOrder.paymentUtr && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[#888888]">UTR / Ref ID:</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(selectedOrder.paymentUtr!, "UTR Ref")
                          }
                          className="font-mono font-bold text-[#F5F3EE] hover:text-[#39FF14] flex items-center gap-1 cursor-pointer"
                        >
                          <span>{selectedOrder.paymentUtr}</span>
                          <Copy className="w-3 h-3 opacity-60" />
                        </button>
                      </div>
                    )}
                    <p className="text-[11px] text-[#888888]">
                      Verify that{" "}
                      <strong className="text-[#F5F3EE]">
                        {formatINR(selectedOrder.totalAmount)}
                      </strong>{" "}
                      has been received in your bank/UPI app before marking payment status as{" "}
                      <strong className="text-emerald-300">COMPLETED</strong>.
                    </p>
                    {selectedOrder.paymentScreenshotUrl && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxImage(selectedOrder.paymentScreenshotUrl!)
                          }
                          className="border border-[#333333] bg-[#111111] text-[#F5F3EE] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider hover:border-[#39FF14] cursor-pointer"
                        >
                          Zoom Screenshot
                        </button>
                        <a
                          href={selectedOrder.paymentScreenshotUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="border border-[#333333] bg-[#111111] text-[#F5F3EE] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider hover:border-[#39FF14] flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Open Full Image</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Update Status, Payment & Courier Form */}
            <form
              onSubmit={handleUpdateOrder}
              className="space-y-4 pt-4 border-t border-[#2A2A2A]"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                    Fulfillment Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full bg-[#111111] border border-[#333333] p-2.5 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14] cursor-pointer"
                  >
                    <option value="CONFIRMED">
                      CONFIRMED (Atelier Reservation)
                    </option>
                    <option value="PROCESSING">
                      PROCESSING (Tailoring & Inspection)
                    </option>
                    <option value="SHIPPED">
                      SHIPPED (Handed to Express Courier)
                    </option>
                    <option value="DELIVERED">
                      DELIVERED (Client Received)
                    </option>
                    <option value="CANCELLED">CANCELLED</option>
                    <option value="REFUNDED">REFUNDED</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                    Payment Status
                  </label>
                  <select
                    value={editPaymentStatus}
                    onChange={(e) => setEditPaymentStatus(e.target.value)}
                    className="w-full bg-[#111111] border border-[#333333] p-2.5 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14] cursor-pointer"
                  >
                    {PAYMENT_STATUS_OPTIONS.map((ps) => (
                      <option key={ps} value={ps}>
                        {ps}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                    Air Courier Carrier
                  </label>
                  <input
                    type="text"
                    value={editCourier}
                    onChange={(e) => setEditCourier(e.target.value)}
                    placeholder="BlueDart Express"
                    className="w-full bg-[#111111] border border-[#333333] p-2.5 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                    Courier Tracking AWB #
                  </label>
                  <input
                    type="text"
                    value={editTracking}
                    onChange={(e) => setEditTracking(e.target.value)}
                    placeholder="e.g. BD-20261219-0001"
                    className="w-full bg-[#111111] border border-[#333333] p-2.5 text-xs text-[#F5F3EE] font-mono focus:outline-none focus:border-[#39FF14]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                  Order / Atelier Notes
                </label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Gift note, tailoring measurements, delivery remarks..."
                  className="w-full bg-[#111111] border border-[#333333] p-2.5 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-[#333333]">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 text-xs uppercase tracking-wider text-[#888888] hover:text-[#F5F3EE] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="bg-[#39FF14] text-[#111111] px-6 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[#32e012] cursor-pointer disabled:opacity-50"
                >
                  {isUpdating ? "SAVING..." : "UPDATE ORDER"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Screenshot Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[70] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-2xl w-full max-h-[90vh] bg-[#141414] border border-[#333333] p-3 flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-xs pb-2 border-b border-[#2A2A2A]">
              <span className="uppercase tracking-wider font-bold text-[#39FF14]">
                Customer UPI Payment Proof
              </span>
              <div className="flex items-center gap-3">
                <a
                  href={lightboxImage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] uppercase tracking-wider text-[#CCCCCC] hover:text-[#39FF14] flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Open Original</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  className="text-[#888888] hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto flex items-center justify-center bg-black p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxImage}
                alt="Payment screenshot full view"
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-xs text-[#888888]">
          Loading orders console...
        </div>
      }
    >
      <AdminOrdersContent />
    </Suspense>
  );
}
