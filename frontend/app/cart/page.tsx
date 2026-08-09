'use client';
import { useEffect, useMemo, useState } from 'react';
import { ShoppingCart, Trash2, ArrowLeft, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { fetchCartItems, removeCartItem } from '../../lib/supabaseHelpers';
import { getLocalCart, removeFromLocalCart, LocalCartItem } from '../../lib/localCart';

interface DisplayItem {
  id: string;
  cartRowId?: string;       // Supabase cart_items.id (undefined for local)
  title: string;
  author: string;
  price: number;
  originalPrice: number;
  condition: string;
  quantity: number;
  image?: string;
  isLocal: boolean;
}

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<DisplayItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCart = async () => {
      setLoading(true);
      const displayItems: DisplayItem[] = [];

      // 1. Load Supabase cart items (real books)
      try {
        const dbItems = await fetchCartItems();
        if (dbItems && dbItems.length > 0) {
          dbItems.forEach((item: any) => {
            displayItems.push({
              id: item.book_id || item.id,
              cartRowId: item.id,
              title: item.books?.title || 'Unknown',
              author: item.books?.author || '',
              price: item.books?.price || 0,
              originalPrice: item.books?.original_price || item.books?.price || 0,
              condition: item.books?.condition || '',
              quantity: item.quantity || 1,
              image: item.books?.images?.[0],
              isLocal: false,
            });
          });
        }
      } catch {
        // Not signed in or Supabase not configured — fine, fall through to local
      }

      // 2. Load local cart items (demo books not already in Supabase cart)
      const localItems = getLocalCart();
      localItems.forEach((local: LocalCartItem) => {
        const alreadyAdded = displayItems.some((d) => d.id === local.id);
        if (!alreadyAdded) {
          displayItems.push({
            id: local.id,
            title: local.title,
            author: local.author,
            price: local.price,
            originalPrice: local.originalPrice,
            condition: local.condition,
            quantity: local.quantity,
            image: local.image,
            isLocal: true,
          });
        }
      });

      setItems(displayItems);
      setLoading(false);
    };

    loadCart();
  }, []);

  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.price * i.quantity, 0), [items]);
  const deliveryFee = items.length > 0 ? 49 : 0;
  const discount = items.length > 0 ? Math.floor(subtotal * 0.05) : 0;
  const total = subtotal + deliveryFee - discount;

  const handleRemove = async (item: DisplayItem) => {
    if (!item.isLocal && item.cartRowId) {
      await removeCartItem(item.cartRowId).catch(() => {});
    }
    if (item.isLocal) {
      removeFromLocalCart(item.id);
    }
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  };

  return (
    <main className="min-h-screen bg-midnight px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl space-y-8">

        {/* Header */}
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="inline-flex items-center gap-2 rounded-3xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-300 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        </div>

        <div className="rounded-[2.5rem] border border-white/10 bg-white/5 p-8 shadow-glow backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <ShoppingCart className="h-7 w-7 text-cyan-300" />
            <h1 className="text-3xl font-semibold">Your Cart</h1>
            {items.length > 0 && (
              <span className="rounded-full bg-cyan-400/20 px-3 py-1 text-sm font-semibold text-cyan-300">
                {items.length} item{items.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <p className="mt-2 text-slate-400">Review your selected books before checkout.</p>
        </div>

        {loading ? (
          <div className="grid gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="animate-pulse h-32 rounded-[2rem] bg-slate-800" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-6 rounded-[2.5rem] border border-white/10 bg-white/5 p-16 text-center">
            <div className="rounded-full bg-slate-900 p-6">
              <BookOpen className="h-12 w-12 text-slate-600" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-white">Your cart is empty</h2>
              <p className="mt-2 text-slate-400">Explore our marketplace and find your next great read.</p>
            </div>
            <Link href="/browse" className="rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-8 py-4 text-sm font-semibold text-slate-950 transition hover:shadow-glow">
              Browse Books
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.4fr_.6fr]">

            {/* Cart items */}
            <div className="space-y-4">
              {items.map((item) => {
                const itemDiscount = item.originalPrice > item.price
                  ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                  : 0;

                return (
                  <div key={item.id} className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-xl shadow-slate-900/20 transition hover:border-white/20">
                    <div className="flex gap-5">
                      {/* Book cover */}
                      <div className="flex h-24 w-20 flex-shrink-0 items-center justify-center rounded-2xl bg-slate-900/80 text-3xl">
                        {item.image ? (
                          <img src={item.image} alt={item.title} className="h-full w-full rounded-2xl object-cover" />
                        ) : '📚'}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-xl font-semibold text-white">{item.title}</p>
                            <p className="mt-1 text-sm text-slate-400">by {item.author}</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              <span className="rounded-full bg-slate-900 px-3 py-1 text-xs text-slate-400">{item.condition}</span>
                              {item.isLocal && (
                                <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs text-violet-300">Demo</span>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => handleRemove(item)}
                            className="flex-shrink-0 rounded-2xl bg-rose-400/10 p-2 text-rose-400 transition hover:bg-rose-400/20"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-4 flex items-center gap-4">
                          <div>
                            <span className="text-2xl font-bold text-white">₹{item.price}</span>
                            {itemDiscount > 0 && (
                              <>
                                <span className="ml-2 text-sm text-slate-500 line-through">₹{item.originalPrice}</span>
                                <span className="ml-2 text-sm font-semibold text-emerald-400">{itemDiscount}% off</span>
                              </>
                            )}
                          </div>
                          <span className="ml-auto text-sm text-slate-400">Qty: {item.quantity}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order summary */}
            <div className="h-fit rounded-[2rem] border border-white/10 bg-slate-950/80 p-6 shadow-xl shadow-slate-900/30 sticky top-6">
              <h2 className="text-2xl font-semibold text-white">Order Summary</h2>

              <div className="mt-6 space-y-4 text-slate-300">
                <div className="flex justify-between">
                  <span>Subtotal ({items.length} item{items.length > 1 ? 's' : ''})</span>
                  <span className="font-medium text-white">₹{subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery fee</span>
                  <span className="font-medium text-white">₹{deliveryFee}</span>
                </div>
                <div className="flex justify-between">
                  <span>Discount (5%)</span>
                  <span className="font-medium text-emerald-400">−₹{discount}</span>
                </div>
                <div className="border-t border-white/10 pt-4 flex items-center justify-between">
                  <span className="text-lg font-semibold text-white">Total</span>
                  <span className="text-2xl font-bold text-white">₹{total}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-6 py-4 text-sm font-bold text-slate-950 transition hover:scale-[1.02] hover:shadow-glow"
              >
                Proceed to Checkout →
              </Link>

              <Link href="/browse" className="mt-3 flex w-full items-center justify-center rounded-3xl border border-white/10 px-6 py-3 text-sm text-slate-300 transition hover:border-cyan-300 hover:text-white">
                Continue Shopping
              </Link>

              <div className="mt-6 flex flex-wrap gap-2 text-center text-xs text-slate-600">
                {['🔒 Secure checkout', '📦 Fast delivery', '↩️ Easy returns'].map((f) => (
                  <span key={f} className="flex-1 rounded-full bg-white/5 px-2 py-1">{f}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
