"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { trackAddToCart, trackAddToWishlist } from "@/lib/gtm";

export interface CartItem {
  id: string;
  productId: string;
  productCode?: string | null;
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
  addToCart: (
    item: Omit<CartItem, "id">,
    options?: { openDrawer?: boolean }
  ) => void;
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

function sanitizeCartImage(img?: string): string {
  if (!img || (img.startsWith("data:image/") && img.length > 4096)) {
    return "/images/products/lilac-chanderi-front.jpg";
  }
  return img;
}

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
  const freeShippingThreshold = 5000;

  const hasHydratedRef = useRef(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load from localStorage once on mount
  useEffect(() => {
    try {
      const storedCart =
        localStorage.getItem("ambica_cart") || localStorage.getItem("endi_cart");
      if (storedCart) {
        const parsed = JSON.parse(storedCart) as CartItem[];
        setCart(
          Array.isArray(parsed)
            ? parsed.map((item) => ({
                ...item,
                productImage: sanitizeCartImage(item.productImage),
              }))
            : []
        );
      }
      const storedWishlist =
        localStorage.getItem("ambica_wishlist") ||
        localStorage.getItem("endi_wishlist");
      if (storedWishlist) {
        const parsedW = JSON.parse(storedWishlist);
        if (Array.isArray(parsedW)) setWishlist(parsedW);
      }
      const storedCoupon =
        localStorage.getItem("ambica_coupon") ||
        localStorage.getItem("endi_coupon");
      if (storedCoupon) {
        setAppliedCoupon(JSON.parse(storedCoupon));
      }
    } catch (e) {
      console.error("Failed to load local storage", e);
    } finally {
      hasHydratedRef.current = true;
    }
  }, []);

  // Sync cart to localStorage after hydration
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      localStorage.setItem("ambica_cart", JSON.stringify(cart));
    } catch (e) {
      console.error("Failed to save cart", e);
    }
  }, [cart]);

  // Sync wishlist to localStorage after hydration
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      localStorage.setItem("ambica_wishlist", JSON.stringify(wishlist));
    } catch (e) {
      console.error("Failed to save wishlist", e);
    }
  }, [wishlist]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  const addToCart = useCallback(
    (newItem: Omit<CartItem, "id">, options?: { openDrawer?: boolean }) => {
      const safeItem = {
        ...newItem,
        productImage: sanitizeCartImage(newItem.productImage),
      };

      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.variantId === safeItem.variantId
        );

        if (existingIndex > -1) {
          const existing = prev[existingIndex];
          const newQty = Math.min(
            existing.quantity + safeItem.quantity,
            existing.maxStock
          );
          const updated = [...prev];
          updated[existingIndex] = {
            ...existing,
            quantity: newQty,
          };
          showToast(`Updated "${safeItem.productName}" quantity to ${newQty}`);
          return updated;
        } else {
          const itemWithId: CartItem = {
            ...safeItem,
            id: `${safeItem.variantId}-${Date.now()}`,
          };
          showToast(`Added "${safeItem.productName}" (${safeItem.size}) to your bag`);
          return [...prev, itemWithId];
        }
      });

      trackAddToCart({
        id: safeItem.productCode || safeItem.productId,
        name: safeItem.productName,
        price: safeItem.unitPrice,
        quantity: safeItem.quantity,
        variant: `${safeItem.size} / ${safeItem.color}`,
      });

      if (options?.openDrawer !== false) {
        setIsCartOpen(true);
      }
    },
    [showToast]
  );

  const removeFromCart = useCallback(
    (variantId: string) => {
      setCart((prev) => prev.filter((item) => item.variantId !== variantId));
      showToast("Item removed from your bag");
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    (variantId: string, quantity: number) => {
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
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
    localStorage.removeItem("ambica_cart");
    localStorage.removeItem("endi_cart");
    localStorage.removeItem("ambica_coupon");
    localStorage.removeItem("endi_coupon");
  }, []);

  const applyCoupon = useCallback(
    (coupon: AppliedCoupon) => {
      setAppliedCoupon(coupon);
      localStorage.setItem("ambica_coupon", JSON.stringify(coupon));
      showToast(`Coupon ${coupon.code} applied successfully!`);
    },
    [showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    localStorage.removeItem("ambica_coupon");
    localStorage.removeItem("endi_coupon");
    showToast("Coupon removed");
  }, [showToast]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        if (prev.includes(productId)) {
          showToast("Removed from wishlist");
          return prev.filter((id) => id !== productId);
        } else {
          showToast("Added to wishlist");
          trackAddToWishlist(productId);
          return [...prev, productId];
        }
      });
    },
    [showToast]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const { cartCount, subtotal, discountAmount, shippingFee, totalAmount } =
    useMemo(() => {
      const count = cart.reduce((acc, item) => acc + item.quantity, 0);
      const sub = cart.reduce(
        (acc, item) => acc + item.unitPrice * item.quantity,
        0
      );

      let discount = 0;
      if (appliedCoupon && sub >= appliedCoupon.minOrderValue) {
        if (appliedCoupon.discountType === "PERCENT") {
          discount = Math.round((sub * appliedCoupon.discountValue) / 100);
        } else {
          discount = Math.min(appliedCoupon.discountValue, sub);
        }
      }

      const fee = sub >= freeShippingThreshold || sub === 0 ? 0 : 250;
      const total = Math.max(0, sub - discount + fee);

      return {
        cartCount: count,
        subtotal: sub,
        discountAmount: discount,
        shippingFee: fee,
        totalAmount: total,
      };
    }, [cart, appliedCoupon, freeShippingThreshold]);

  const value = useMemo<CartWishlistContextType>(
    () => ({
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
    }),
    [
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      cartCount,
      subtotal,
      isCartOpen,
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
    ]
  );

  return (
    <CartWishlistContext.Provider value={value}>
      {children}
    </CartWishlistContext.Provider>
  );
}

export function useCartWishlist() {
  const context = useContext(CartWishlistContext);
  if (context === undefined) {
    throw new Error("useCartWishlist must be used within a CartWishlistProvider");
  }
  return context;
}
