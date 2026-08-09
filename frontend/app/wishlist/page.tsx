'use client';
import { useEffect, useState } from 'react';
import { Heart, ShoppingCart, Trash2, ArrowLeft, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { fetchWishlist, removeWishlist, addToCart } from '../../lib/supabaseHelpers';
import { getLocalWishlist, removeFromLocalWishlist, addToLocalCart, LocalWishlistItem } from '../../lib/localCart';

interface DisplayWishItem {
  id: string;
  dbRowId?: string;
  title: string;
  author: string;
  price: number;
  originalPrice: number;
  condition: string;
  image?: string;
  isLocal: boolean;
}

export default function WishlistPage() {
  const router = useRouter();
  const [items, setItems] = useState<DisplayWishItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cartAdding, setCartAdding] = useState<string | null>(null);
  const [cartSuccess, setCartSuccess] = useState<string | null>(null);

  useEffect(() => {
    const loadWishlist = async () => {
      setLoading(true);
      const display: DisplayWishItem[] = [];

      // Supabase wishlist (real books)
      try {
        const dbItems = await fetchWishlist();
        if (dbItems && dbItems.length > 0) {
          dbItems.forEach((item: any) => {
            display.push({
              id: item.book_id || item.id,
              dbRowId: item.id,
              title: item.books?.title || 'Unknown',
              author: item.books?.author || '',
              price: item.books?.price || 0,
              originalPrice: item.books?.original_price || item.books?.price || 0,
              condition: item.books?.condition || '',
              image: item.books?.images?.[0],
              isLocal: false,
            });
          });
        }
      } catch {
        // Not signed in or not configured
      }

      // Local wishlist (demo books)
      const localItems = getLocalWishlist();
      localItems.forEach((local: LocalWishlistItem) => {
        if (!display.some((d) => d.id === local.id)) {
          display.push({
            id: local.id,
            title: local.title,
            author: local.author,
            price: local.price,
            originalPrice: local.originalPrice,
            condition: local.condition,
            image: local.image,
            isLocal: true,
          });
        }
      });

      setItems(display);
      setLoading(false);
    };

    loadWishlist();
  }, []);

  const handleRemove = async (item: DisplayWishItem) => {
    if (!item.isLocal && item.dbRowId) {
      await removeWishlist(item.dbRowId).catch(() => {});
    }
    if (item.isLocal) removeFromLocalWishlist(item.id);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  };

  const handleAddToCart = async (item: DisplayWishItem) => {
    setCartAdding(item.id);
    try {
      if (!item.isLocal) {
        await addToCart(item.id);
      }
      addToLocalCart({
        id: item.id,
        title: item.title,
        author: item.author,
        price: item.price,
        originalPrice: item.originalPrice,
        condition: item.condition,
        image: item.image,
      });
      setCartSuccess(item.id);
      setTimeout(() => setCartSuccess(null), 2000);
    } catch {
      // Silently ignore
    } finally {
      setCartAdding(null);
    }
  };

  return (
    <main className="min-h-screen bg-midnight px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl space-y-8">

        <button onClick={() => router.back()} className="inline-flex items-center gap-2 rounded-3xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-300 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        <div className="rounded-[2.5rem] border border-white/10 bg-white/5 p-8 shadow-glow backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <Heart className="h-7 w-7 fill-rose-400 text-rose-400" />
            <h1 className="text-3xl font-semibold">My Wishlist</h1>
            {items.length > 0 && (
              <span className="rounded-full bg-rose-400/20 px-3 py-1 text-sm font-semibold text-rose-300">
                {items.length} saved
              </span>
            )}
          </div>
          <p className="mt-2 text-slate-400">Books you love, saved for later.</p>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse h-64 rounded-[2rem] bg-slate-800" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-6 rounded-[2.5rem] border border-white/10 bg-white/5 p-16 text-center">
            <div className="rounded-full bg-slate-900 p-6">
              <BookOpen className="h-12 w-12 text-slate-600" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold">Your wishlist is empty</h2>
              <p className="mt-2 text-slate-400">Browse books and tap the heart icon to save them here.</p>
            </div>
            <Link href="/browse" className="rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-8 py-4 text-sm font-bold text-slate-950 transition hover:shadow-glow">
              Browse Books
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const discount = item.originalPrice > item.price
                ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                : 0;

              return (
                <div key={item.id} className="group flex flex-col rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-xl shadow-slate-900/20 transition hover:-translate-y-1 hover:border-white/20">
                  {/* Cover */}
                  <Link href={`/book/${item.id}`} className="flex h-44 items-center justify-center rounded-2xl bg-slate-900/80 text-5xl transition group-hover:bg-slate-800/80">
                    {item.image ? (
                      <img src={item.image} alt={item.title} className="h-full w-full rounded-2xl object-cover" />
                    ) : '📚'}
                  </Link>

                  <div className="mt-4 flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link href={`/book/${item.id}`} className="text-lg font-semibold text-white hover:text-cyan-300 transition">
                          {item.title}
                        </Link>
                        <p className="text-sm text-slate-400">by {item.author}</p>
                      </div>
                      <button
                        onClick={() => handleRemove(item)}
                        className="flex-shrink-0 rounded-2xl bg-rose-400/10 p-2 text-rose-400 transition hover:bg-rose-400/20"
                        aria-label="Remove from wishlist"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold text-white">₹{item.price}</span>
                      {discount > 0 && (
                        <>
                          <span className="text-sm text-slate-500 line-through">₹{item.originalPrice}</span>
                          <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-xs font-semibold text-emerald-300">{discount}% off</span>
                        </>
                      )}
                    </div>

                    <span className="inline-block rounded-full bg-slate-900 px-3 py-1 text-xs text-slate-400">{item.condition}</span>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleAddToCart(item)}
                      disabled={cartAdding === item.id}
                      className={`flex items-center justify-center gap-1.5 rounded-2xl px-3 py-3 text-xs font-semibold transition ${
                        cartSuccess === item.id
                          ? 'bg-emerald-400/10 text-emerald-300'
                          : 'bg-white/5 text-white hover:bg-white/10'
                      }`}
                    >
                      <ShoppingCart className="h-4 w-4" />
                      {cartSuccess === item.id ? 'Added!' : cartAdding === item.id ? '…' : 'Add to Cart'}
                    </button>
                    <Link
                      href={`/book/${item.id}`}
                      className="flex items-center justify-center rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-400 px-3 py-3 text-xs font-bold text-slate-950 transition hover:shadow-glow"
                    >
                      View Book
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
