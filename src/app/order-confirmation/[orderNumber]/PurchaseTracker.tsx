"use client";

import { useEffect } from "react";
import { trackPurchase, type GtmCatalogItem } from "@/lib/gtm";

interface PurchaseTrackerProps {
  orderNumber: string;
  totalAmount: number;
  shippingFee: number;
  items: GtmCatalogItem[];
}

export default function PurchaseTracker({
  orderNumber,
  totalAmount,
  shippingFee,
  items,
}: PurchaseTrackerProps) {
  useEffect(() => {
    trackPurchase({
      orderNumber,
      value: totalAmount,
      shipping: shippingFee,
      items,
    });
  }, [orderNumber, totalAmount, shippingFee, items]);

  return null;
}
