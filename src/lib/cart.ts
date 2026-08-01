import type { LineItem } from "./pricing";

const KEY = "ottisk_cart_v1";

export function saveCart(items: LineItem[]) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* ignore */
  }
}

export function loadCart(): LineItem[] {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function clearCart() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
