export interface GtmCatalogItem {
  id: string; // Matches Meta Catalog <g:id> (productCode || productId)
  name: string;
  price: number;
  quantity?: number;
  category?: string;
  variant?: string;
}

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

const GTM_ID_REGEX = /^GTM-[A-Z0-9]+$/i;

export function normalizeGtmId(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().toUpperCase();
  if (!GTM_ID_REGEX.test(trimmed)) return null;
  return trimmed;
}

export function pushDataLayer(payload: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

export function trackPageView(path: string): void {
  if (typeof window === "undefined") return;
  pushDataLayer({
    event: "page_view",
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
}

function toGa4Items(items: GtmCatalogItem[]) {
  return items.map((item) => ({
    item_id: item.id,
    item_name: item.name,
    price: Number(item.price || 0),
    quantity: item.quantity ?? 1,
    ...(item.category ? { item_category: item.category } : {}),
    ...(item.variant ? { item_variant: item.variant } : {}),
  }));
}

export function trackViewItem(item: GtmCatalogItem): void {
  const value = Number(item.price || 0);
  pushDataLayer({ ecommerce: null });
  pushDataLayer({
    event: "view_item",
    content_type: "product",
    content_ids: [item.id],
    content_name: item.name,
    currency: "INR",
    value,
    ecommerce: {
      currency: "INR",
      value,
      items: toGa4Items([{ ...item, quantity: 1 }]),
    },
  });
}

export function trackAddToCart(item: GtmCatalogItem): void {
  const qty = item.quantity ?? 1;
  const value = Number(item.price || 0) * qty;
  pushDataLayer({ ecommerce: null });
  pushDataLayer({
    event: "add_to_cart",
    content_type: "product",
    content_ids: [item.id],
    content_name: item.name,
    currency: "INR",
    value,
    num_items: qty,
    ecommerce: {
      currency: "INR",
      value,
      items: toGa4Items([{ ...item, quantity: qty }]),
    },
  });
}

export function trackAddToWishlist(productId: string): void {
  pushDataLayer({
    event: "add_to_wishlist",
    content_type: "product",
    content_ids: [productId],
  });
}

export function trackBeginCheckout(
  items: GtmCatalogItem[],
  totalValue: number
): void {
  const contentIds = items.map((i) => i.id);
  const numItems = items.reduce((sum, i) => sum + (i.quantity ?? 1), 0);
  const value = Number(totalValue || 0);
  pushDataLayer({ ecommerce: null });
  pushDataLayer({
    event: "begin_checkout",
    content_type: "product",
    content_ids: contentIds,
    num_items: numItems,
    currency: "INR",
    value,
    ecommerce: {
      currency: "INR",
      value,
      items: toGa4Items(items),
    },
  });
}

export function trackPurchase(params: {
  orderNumber: string;
  value: number;
  shipping?: number;
  items: GtmCatalogItem[];
}): void {
  if (typeof window === "undefined") return;
  const storageKey = `endi_gtm_purchase_${params.orderNumber}`;
  try {
    if (sessionStorage.getItem(storageKey) === "1") return;
    sessionStorage.setItem(storageKey, "1");
  } catch {
    // Proceed even if sessionStorage is unavailable
  }

  const contentIds = params.items.map((i) => i.id);
  const numItems = params.items.reduce((sum, i) => sum + (i.quantity ?? 1), 0);
  const value = Number(params.value || 0);

  pushDataLayer({ ecommerce: null });
  pushDataLayer({
    event: "purchase",
    transaction_id: params.orderNumber,
    content_type: "product",
    content_ids: contentIds,
    num_items: numItems,
    currency: "INR",
    value,
    ecommerce: {
      transaction_id: params.orderNumber,
      currency: "INR",
      value,
      shipping: Number(params.shipping || 0),
      items: toGa4Items(params.items),
    },
  });
}
