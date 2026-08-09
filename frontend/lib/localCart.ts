/**
 * localCart.ts
 * Client-side cart & wishlist store using localStorage.
 * Used for demo books (non-UUID IDs) and as a fallback when Supabase is not configured.
 * For real Supabase books, Supabase DB is the source of truth.
 */

export interface LocalCartItem {
  id: string;          // book id
  title: string;
  author: string;
  price: number;
  originalPrice: number;
  condition: string;
  quantity: number;
  image?: string;
}

export interface LocalWishlistItem {
  id: string;
  title: string;
  author: string;
  price: number;
  originalPrice: number;
  condition: string;
  image?: string;
}

const CART_KEY = 'bookmart_cart';
const WISHLIST_KEY = 'bookmart_wishlist';

/* ── Cart ── */

export function getLocalCart(): LocalCartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  } catch {
    return [];
  }
}

export function addToLocalCart(book: Omit<LocalCartItem, 'quantity'>): void {
  const cart = getLocalCart();
  const existing = cart.find((i) => i.id === book.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...book, quantity: 1 });
  }
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

export function removeFromLocalCart(bookId: string): void {
  const cart = getLocalCart().filter((i) => i.id !== bookId);
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

export function clearLocalCart(): void {
  localStorage.setItem(CART_KEY, JSON.stringify([]));
}

export function getLocalCartCount(): number {
  return getLocalCart().reduce((sum, i) => sum + i.quantity, 0);
}

/* ── Wishlist ── */

export function getLocalWishlist(): LocalWishlistItem[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
  } catch {
    return [];
  }
}

export function addToLocalWishlist(book: LocalWishlistItem): boolean {
  const list = getLocalWishlist();
  if (list.find((i) => i.id === book.id)) return false; // already in wishlist
  list.push(book);
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
  return true;
}

export function removeFromLocalWishlist(bookId: string): void {
  const list = getLocalWishlist().filter((i) => i.id !== bookId);
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
}

export function isInLocalWishlist(bookId: string): boolean {
  return getLocalWishlist().some((i) => i.id === bookId);
}
