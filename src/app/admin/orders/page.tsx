"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  ShoppingBag,
  Search,
  Truck,
  CheckCircle,
  Clock,
  X,
  Save,
  Filter,
} from "lucide-react";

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
  customerPhone: string;
  shippingAddress: string;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  trackingNumber?: string | null;
  trackingCourier?: string | null;
  notes?: string | null;
  createdAt: string;
  items: OrderItem[];
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  // Edit status modal state
  const [editStatus, setEditStatus] = useState("CONFIRMED");
  const [editCourier, setEditCourier] = useState("BlueDart Express");
  const [editTracking, setEditTracking] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const loadOrders = async () => {
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const openOrderModal = (order: OrderRecord) => {
    setSelectedOrder(order);
    setEditStatus(order.orderStatus);
    setEditCourier(order.trackingCourier || "BlueDart Express");
    setEditTracking(order.trackingNumber || "");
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
          trackingCourier: editCourier,
          trackingNumber: editTracking,
        }),
      });

      if (res.ok) {
        setSelectedOrder(null);
        loadOrders();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsUpdating(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerEmail.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" || o.orderStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8">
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
            Manage dispatch statuses, assign courier tracking numbers, and view order breakdowns.
          </p>
        </div>

        <div className="text-xs text-[#888888] font-mono">
          TOTAL ORDERS: <span className="text-[#39FF14] font-bold">{orders.length}</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
        {/* Search */}
        <div className="relative flex-1 min-w-[260px]">
          <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by order ref, customer name, email..."
            className="w-full bg-[#111111] border border-[#333333] pl-9 pr-4 py-2 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            "ALL",
            "CONFIRMED",
            "PROCESSING",
            "SHIPPED",
            "DELIVERED",
            "CANCELLED",
          ].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-[10px] tracking-wider uppercase font-semibold border transition-colors ${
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
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Pieces</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">AWB Tracking</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242424]">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#777777]">
                    Loading orders...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#777777]">
                    No orders matching filter criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#202020] transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#F5F3EE]">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#F5F3EE]">{order.customerName}</p>
                      <p className="text-[11px] text-[#777777]">{order.customerEmail}</p>
                    </td>
                    <td className="py-3 px-4 text-[#AAAAAA]">
                      {order.items.length} {order.items.length === 1 ? "item" : "items"}
                    </td>
                    <td className="py-3 px-4 font-serif text-sm font-semibold text-[#F5F3EE]">
                      ₹{order.totalAmount.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-[#252525] text-[#CCCCCC]">
                        {order.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block bg-[#111111] text-[#39FF14] text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 border border-[#39FF14]/50">
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-[#888888]">
                      {order.trackingNumber || "Not assigned"}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => openOrderModal(order)}
                        className="bg-[#2A2A2A] hover:bg-[#333333] text-[#F5F3EE] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors"
                      >
                        MANAGE
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail & Status Editor Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1A1A1A] border border-[#333333] max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-2xl relative text-xs">
            <button
              onClick={() => setSelectedOrder(null)}
              className="absolute top-6 right-6 text-lg text-[#888888] hover:text-[#F5F3EE]"
            >
              ✕
            </button>

            <span className="text-[10px] tracking-widest uppercase text-[#39FF14] font-bold block mb-1">
              ORDER DISPATCH CONSOLE
            </span>
            <h2 className="font-serif text-2xl text-[#F5F3EE] mb-4">
              Manage {selectedOrder.orderNumber}
            </h2>

            {/* Client and Destination details */}
            <div className="bg-[#141414] border border-[#2A2A2A] p-4 space-y-2 mb-6">
              <p className="text-sm font-semibold text-[#F5F3EE]">
                {selectedOrder.customerName}
              </p>
              <p className="text-[#888888] leading-relaxed">
                {selectedOrder.shippingAddress}
              </p>
              <p className="text-[#888888]">
                Phone: {selectedOrder.customerPhone} • Email: {selectedOrder.customerEmail}
              </p>
              {selectedOrder.notes && (
                <p className="text-amber-300 italic pt-2 border-t border-[#2A2A2A]">
                  Client note: "{selectedOrder.notes}"
                </p>
              )}
            </div>

            {/* Ordered Items List */}
            <div className="mb-6 space-y-2">
              <h3 className="text-[10px] tracking-widest uppercase font-bold text-[#888888]">
                ORDERED SILHOUETTES
              </h3>
              <div className="divide-y divide-[#2A2A2A] border border-[#2A2A2A] bg-[#141414]">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="p-3 flex justify-between items-center">
                    <div>
                      <p className="font-serif text-sm text-[#F5F3EE]">
                        {item.productName}
                      </p>
                      <p className="text-[10px] text-[#777777]">
                        Size: {item.size} • Color: {item.color} • Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono font-semibold text-[#F5F3EE]">
                      ₹{item.totalPrice.toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Update Status & Courier Form */}
            <form onSubmit={handleUpdateOrder} className="space-y-4 pt-4 border-t border-[#2A2A2A]">
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                  Fulfillment Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full bg-[#111111] border border-[#333333] p-3 text-xs text-[#F5F3EE] focus:outline-none focus:border-[#39FF14]"
                >
                  <option value="CONFIRMED">CONFIRMED (Atelier Reservation)</option>
                  <option value="PROCESSING">PROCESSING (Tailoring & Inspection)</option>
                  <option value="SHIPPED">SHIPPED (Handed to Express Courier)</option>
                  <option value="DELIVERED">DELIVERED (Client Received)</option>
                  <option value="CANCELLED">CANCELLED</option>
                  <option value="REFUNDED">REFUNDED</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#888888] mb-1">
                    Air Courier Carrier
                  </label>
                  <input
                    type="text"
                    value={editCourier}
                    onChange={(e) => setEditCourier(e.target.value)}
                    placeholder="BlueDart Express"
                    className="w-full bg-[#111111] border border-[#333333] p-2.5 text-xs text-[#F5F3EE]"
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
                    placeholder="e.g. BD-9942-IN"
                    className="w-full bg-[#111111] border border-[#333333] p-2.5 text-xs text-[#F5F3EE] font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-[#333333]">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 text-xs uppercase tracking-wider text-[#888888] hover:text-[#F5F3EE]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="bg-[#39FF14] text-[#111111] px-6 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[#32e012]"
                >
                  {isUpdating ? "SAVING..." : "UPDATE ORDER STATUS"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
