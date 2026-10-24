"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export interface CartItem {
  id: string; // unique item id
  productId: string;
  productSlug: string;
  productName: string;
  productImage: string;
  variantId: string;
  size: string;
  color: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
}

export interface AppliedCoupon {
  code: string;
  discountType: "PERCENT" | "FIXED";
  discountValue: number;
  minOrderValue: number;
}

interface CartWishlistContextType {
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, "id">) => void;
  removeFromCart: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  appliedCoupon: AppliedCoupon | null;
  applyCoupon: (coupon: AppliedCoupon) => void;
  removeCoupon: () => void;
  discountAmount: number;
  shippingFee: number;
  freeShippingThreshold: number;
  totalAmount: number;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const CartWishlistContext = createContext<CartWishlistContextType | undefined>(
  undefined
);

export function CartWishlistProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState<number>(5000);

  // Load from local storage
  useEffect(() => {
    try {
      const storedCart =
        localStorage.getItem("ambica_cart") || localStorage.getItem("endi_cart");
      if (storedCart) {
        setCart(JSON.parse(storedCart));
      }
      const storedWishlist =
        localStorage.getItem("ambica_wishlist") ||
        localStorage.getItem("endi_wishlist");
      if (storedWishlist) {
        setWishlist(JSON.parse(storedWishlist));
      }
      const storedCoupon =
        localStorage.getItem("ambica_coupon") ||
        localStorage.getItem("endi_coupon");
      if (storedCoupon) {
        setAppliedCoupon(JSON.parse(storedCoupon));
      }
    } catch (e) {
      console.error("Failed to load local storage", e);
    }
  }, []);

  // Sync cart to local storage
  useEffect(() => {
    try {
      localStorage.setItem("ambica_cart", JSON.stringify(cart));
    } catch (e) {
      console.error("Failed to save cart", e);
    }
  }, [cart]);

  // Sync wishlist to local storage
  useEffect(() => {
    try {
      localStorage.setItem("ambica_wishlist", JSON.stringify(wishlist));
    } catch (e) {
      console.error("Failed to save wishlist", e);
    }
  }, [wishlist]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const addToCart = (newItem: Omit<CartItem, "id">) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.variantId === newItem.variantId
      );

      if (existingIndex > -1) {
        const existing = prev[existingIndex];
        const newQty = Math.min(
          existing.quantity + newItem.quantity,
          existing.maxStock
        );
        const updated = [...prev];
        updated[existingIndex] = {
          ...existing,
          quantity: newQty,
        };
        showToast(`Updated "${newItem.productName}" quantity to ${newQty}`);
        return updated;
      } else {
        const itemWithId: CartItem = {
          ...newItem,
          id: `${newItem.variantId}-${Date.now()}`,
        };
        showToast(`Added "${newItem.productName}" (${newItem.size}) to your bag`);
        return [...prev, itemWithId];
      }
    });

    setIsCartOpen(true);
  };

  const removeFromCart = (variantId: string) => {
    setCart((prev) => prev.filter((item) => item.variantId !== variantId));
    showToast("Item removed from your bag");
  };

  const updateQuantity = (variantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(variantId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.variantId === variantId) {
          const validQty = Math.min(quantity, item.maxStock);
          return { ...item, quantity: validQty };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
    localStorage.removeItem("ambica_cart");
    localStorage.removeItem("endi_cart");
    localStorage.removeItem("ambica_coupon");
    localStorage.removeItem("endi_coupon");
  };

  const applyCoupon = (coupon: AppliedCoupon) => {
    setAppliedCoupon(coupon);
    localStorage.setItem("ambica_coupon", JSON.stringify(coupon));
    showToast(`Coupon ${coupon.code} applied successfully!`);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    localStorage.removeItem("ambica_coupon");
    localStorage.removeItem("endi_coupon");
    showToast("Coupon removed");
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        showToast("Removed from wishlist");
        return prev.filter((id) => id !== productId);
      } else {
        showToast("Added to wishlist");
        return [...prev, productId];
      }
    });
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce(
    (acc, item) => acc + item.unitPrice * item.quantity,
    0
  );

  let discountAmount = 0;
  if (appliedCoupon && subtotal >= appliedCoupon.minOrderValue) {
    if (appliedCoupon.discountType === "PERCENT") {
      discountAmount = Math.round((subtotal * appliedCoupon.discountValue) / 100);
    } else {
      discountAmount = Math.min(appliedCoupon.discountValue, subtotal);
    }
  }

  const shippingFee = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 250;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  return (
    <CartWishlistContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        subtotal,
        isCartOpen,
        setIsCartOpen,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        discountAmount,
        shippingFee,
        freeShippingThreshold,
        totalAmount,
        wishlist,
        toggleWishlist,
        isInWishlist,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </CartWishlistContext.Provider>
  );
}

export function useCartWishlist() {
  const context = useContext(CartWishlistContext);
  if (!context) {
    throw new Error(
      "useCartWishlist must be used within a CartWishlistProvider"
    );
  }
  return context;
}
