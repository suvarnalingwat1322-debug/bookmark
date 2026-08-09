'use client';
import { useEffect, useState } from 'react';
import { Heart, User, MapPin, Sparkles, ArrowLeft, BookOpen, ShoppingCart, Zap, CheckCircle } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { addToCart, addWishlist, getSession, fetchBookById } from '../../../lib/supabaseHelpers';
import { isSupabaseConfigured } from '../../../lib/supabase/client';
import {
  addToLocalCart,
  addToLocalWishlist,
  isInLocalWishlist,
  getLocalCart,
} from '../../../lib/localCart';

// UUID v4 format validation
const isValidUUID = (val: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

// Demo fallback data — used only when Supabase is not configured
const MOCK_BOOKS: Record<string, any> = {
  '1': {
    id: '1', title: 'Atomic Habits', author: 'James Clear', rating: 4.9, reviews: 1542,
    price: 299, original_price: 499, condition: 'Like New', location: 'Mumbai, India',
    listedDate: '2 days ago',
    description: 'Practical strategies to build good habits and break bad ones. A must-read for anyone looking to make lasting changes.',
    isbn: '9781847941831', publisher: 'Penguin', publication_year: 2018, pages: 320, language: 'English',
    categories: { name: 'Self Help' },
    profiles: { full_name: 'Aarya Sharma', seller_rating: 4.9, location: 'Mumbai' },
    isMock: true,
  },
  '2': {
    id: '2', title: 'Sapiens', author: 'Yuval Noah Harari', rating: 4.8, reviews: 2301,
    price: 349, original_price: 599, condition: 'Like New', location: 'Bengaluru, India',
    listedDate: '5 days ago',
    description: 'A brief history of humankind — from the Stone Age to the 21st century.',
    isbn: '9780062316097', publisher: 'Harper', publication_year: 2011, pages: 443, language: 'English',
    categories: { name: 'History' },
    profiles: { full_name: 'Rajan Mehta', seller_rating: 4.7, location: 'Bengaluru' },
    isMock: true,
  },
  '3': {
    id: '3', title: "Harry Potter and the Philosopher's Stone", author: 'J.K. Rowling', rating: 4.9, reviews: 5120,
    price: 399, original_price: 599, condition: 'Good', location: 'Delhi, India',
    listedDate: '1 week ago',
    description: 'The magical story that started it all. Follow Harry as he discovers he is a wizard.',
    isbn: '9780747532743', publisher: 'Bloomsbury', publication_year: 1997, pages: 223, language: 'English',
    categories: { name: 'Fantasy' },
    profiles: { full_name: 'Priya Singh', seller_rating: 4.6, location: 'Delhi' },
    isMock: true,
  },
  '4': {
    id: '4', title: 'Deep Work', author: 'Cal Newport', rating: 4.7, reviews: 890,
    price: 279, original_price: 449, condition: 'New', location: 'Chennai, India',
    listedDate: '3 days ago',
    description: 'Rules for focused success in a distracted world.',
    isbn: '9781455586691', publisher: 'Grand Central', publication_year: 2016, pages: 296, language: 'English',
    categories: { name: 'Self Help' },
    profiles: { full_name: 'Kiran Nair', seller_rating: 4.8, location: 'Chennai' },
    isMock: true,
  },
};

type ActionState = 'cart' | 'wishlist' | 'buy' | 'contact' | null;
type MsgType = 'success' | 'error' | 'info';

export default function BookDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const bookId = params?.id || '';

  const [book, setBook] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<MsgType>('info');
  const [actionLoading, setActionLoading] = useState<ActionState>(null);
  const [cartAdded, setCartAdded] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    const loadBook = async () => {
      setLoading(true);

      if (!isValidUUID(bookId)) {
        const mockBook = MOCK_BOOKS[bookId];
        if (mockBook) {
          setBook(mockBook);
          setWishlisted(isInLocalWishlist(bookId));
          // Check if already in local cart
          const cart = getLocalCart();
          setCartAdded(cart.some((i) => i.id === bookId));
        } else {
          setNotFound(true);
        }
        setLoading(false);
        return;
      }

      try {
        const data = await fetchBookById(bookId);
        if (!data) {
          setNotFound(true);
        } else {
          setBook(data);
          setWishlisted(isInLocalWishlist(bookId));
        }
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    if (bookId) loadBook();
  }, [bookId]);

  const showMsg = (text: string, type: MsgType = 'info') => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => setMessage(''), 4000);
  };

  const requireSignIn = async () => {
    const session = await getSession();
    if (session) return true;
    router.push(`/auth/login?next=${encodeURIComponent(`/book/${bookId}`)}`);
    return false;
  };

  /* ── Add to Cart ── */
  const handleCart = async (buyNow = false) => {
    if (book?.isMock) {
      // Demo book → use local cart
      addToLocalCart({
        id: book.id,
        title: book.title,
        author: book.author,
        price: book.price,
        originalPrice: book.original_price || book.price,
        condition: book.condition,
        image: book.images?.[0],
      });
      setCartAdded(true);
      if (buyNow) {
        router.push('/checkout');
      } else {
        showMsg('✓ Added to cart!', 'success');
      }
      return;
    }

    if (!(await requireSignIn())) return;
    setActionLoading(buyNow ? 'buy' : 'cart');
    setMessage('');
    try {
      await addToCart(bookId);
      // Also save to local cart for count badge
      addToLocalCart({
        id: book.id,
        title: book.title,
        author: book.author,
        price: book.price,
        originalPrice: book.original_price || book.price,
        condition: book.condition,
        image: book.images?.[0],
      });
      setCartAdded(true);
      if (buyNow) router.push('/checkout');
      else showMsg('✓ Added to cart!', 'success');
    } catch (error: any) {
      showMsg(error.message || 'Unable to update your cart.', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  /* ── Wishlist ── */
  const handleWishlist = async () => {
    if (book?.isMock) {
      // Demo book → use local wishlist
      if (wishlisted) {
        showMsg('Already in your wishlist.', 'info');
        return;
      }
      const added = addToLocalWishlist({
        id: book.id,
        title: book.title,
        author: book.author,
        price: book.price,
        originalPrice: book.original_price || book.price,
        condition: book.condition,
        image: book.images?.[0],
      });
      if (added) {
        setWishlisted(true);
        showMsg('♥ Saved to wishlist!', 'success');
      }
      return;
    }

    if (!(await requireSignIn())) return;
    setActionLoading('wishlist');
    setMessage('');
    try {
      await addWishlist(bookId);
      addToLocalWishlist({
        id: book.id,
        title: book.title,
        author: book.author,
        price: book.price,
        originalPrice: book.original_price || book.price,
        condition: book.condition,
        image: book.images?.[0],
      });
      setWishlisted(true);
      showMsg('♥ Saved to wishlist!', 'success');
    } catch (error: any) {
      const msg = error.message || '';
      if (msg.includes('duplicate key')) {
        setWishlisted(true);
        showMsg('Already in your wishlist.', 'info');
      } else {
        showMsg(msg || 'Unable to update your wishlist.', 'error');
      }
    } finally {
      setActionLoading(null);
    }
  };

  /* ── Contact seller ── */
  const handleContact = async () => {
    if (!book?.isMock && !(await requireSignIn())) return;
    setActionLoading('contact');
    showMsg('Seller contact ready. Messaging will be available once chat is enabled for this listing.', 'info');
    setActionLoading(null);
  };

  /* ── Loading skeleton ── */
  if (loading) {
    return (
      <main className="min-h-screen bg-midnight px-6 py-10 text-white">
        <div className="mx-auto max-w-6xl animate-pulse space-y-6">
          <div className="h-10 w-32 rounded-3xl bg-slate-800" />
          <div className="grid gap-8 lg:grid-cols-[1.2fr_.8fr]">
            <div className="h-[36rem] rounded-[2.5rem] bg-slate-800" />
            <div className="space-y-4">
              <div className="h-8 rounded-3xl bg-slate-800" />
              <div className="h-6 w-3/4 rounded-3xl bg-slate-800" />
              <div className="h-48 rounded-[2rem] bg-slate-800" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  /* ── Not found ── */
  if (notFound) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-midnight px-6 text-white">
        <div className="rounded-full bg-slate-900 p-6">
          <BookOpen className="h-12 w-12 text-slate-600" />
        </div>
        <h1 className="text-3xl font-semibold">Book not found</h1>
        <p className="max-w-sm text-center text-slate-400">This listing may have been removed or the link is invalid.</p>
        <Link href="/browse" className="rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-6 py-4 text-sm font-semibold text-slate-950 transition hover:shadow-glow">
          Browse All Books
        </Link>
      </main>
    );
  }

  /* ── Derived values ── */
  const category = book.category || book.categories?.name || 'Uncategorized';
  const sellerName = book.profiles?.full_name || 'Seller';
  const sellerRating = book.profiles?.seller_rating ?? '—';
  const sellerLocation = book.profiles?.location || '';
  const originalPrice = book.original_price || book.originalPrice || book.price;
  const discountPercent = originalPrice > book.price ? Math.round(((originalPrice - book.price) / originalPrice) * 100) : 0;

  const msgColor: Record<MsgType, string> = {
    success: 'text-emerald-400',
    error: 'text-rose-400',
    info: 'text-cyan-300',
  };

  return (
    <main className="min-h-screen bg-midnight px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl space-y-8">

        {/* Back */}
        <button onClick={() => router.back()} className="inline-flex items-center gap-2 rounded-3xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-300 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        {/* Demo banner — only when Supabase is NOT configured */}
        {book?.isMock && !isSupabaseConfigured && (
          <div className="rounded-3xl border border-violet-400/20 bg-violet-500/10 px-5 py-3 text-sm text-violet-300">
            <span className="font-semibold">Demo listing</span> — Add your Supabase credentials to{' '}
            <code className="rounded bg-white/10 px-1">frontend/.env.local</code> to browse real books.
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[1.2fr_.8fr]">

          {/* ── Left: Book detail ── */}
          <section className="rounded-[2.5rem] border border-white/10 bg-white/5 p-8 shadow-glow backdrop-blur-xl">
            <div className="flex flex-col gap-6 lg:flex-row">

              {/* Cover */}
              <div className="flex h-[28rem] min-w-[18rem] items-center justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 to-slate-800">
                {book.images?.[0] ? (
                  <img src={book.images[0]} alt={book.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="text-center p-8">
                    <div className="text-7xl mb-4">📚</div>
                    <p className="text-slate-500 text-sm">No image</p>
                  </div>
                )}
              </div>

              <div className="space-y-5 flex-1">
                {/* Badges */}
                <div className="flex flex-wrap items-center gap-3 text-sm text-cyan-300">
                  <span className="rounded-full bg-cyan-400/10 px-4 py-2">{category}</span>
                  <span className="rounded-full bg-violet-500/10 px-4 py-2">{book.condition}</span>
                </div>

                <h1 className="text-4xl font-semibold leading-tight">{book.title}</h1>
                <p className="text-lg text-slate-300">by {book.author}</p>

                <div className="flex flex-wrap items-center gap-4 text-slate-200">
                  {book.rating && <span className="rounded-3xl bg-white/5 px-4 py-2">{book.rating} ★</span>}
                  {book.reviews && <span>{book.reviews.toLocaleString()} reviews</span>}
                  {book.listedDate && <span className="text-slate-400">{book.listedDate}</span>}
                  {book.location && (
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <MapPin className="h-4 w-4" /> {book.location}
                    </span>
                  )}
                </div>

                {/* ── Price & Action Panel ── */}
                <div className="space-y-4 rounded-[2rem] bg-slate-950/80 p-6">
                  {/* Price row */}
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-3xl font-bold tracking-tight">₹{book.price}</p>
                      {discountPercent > 0 && (
                        <p className="mt-1 text-sm text-slate-500 line-through">₹{originalPrice}</p>
                      )}
                    </div>
                    {discountPercent > 0 && (
                      <div className="rounded-3xl bg-emerald-400/10 px-4 py-2 text-sm font-bold text-emerald-300">
                        {discountPercent}% OFF
                      </div>
                    )}
                  </div>

                  {/* Buy Now */}
                  <button
                    id="btn-buy-now"
                    onClick={() => handleCart(true)}
                    disabled={actionLoading !== null}
                    className="flex w-full items-center justify-center gap-2 rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-6 py-4 text-sm font-bold text-slate-950 shadow-lg transition hover:scale-[1.02] hover:shadow-glow disabled:opacity-60"
                  >
                    <Zap className="h-4 w-4" />
                    {actionLoading === 'buy' ? 'Preparing checkout…' : 'Buy Now'}
                  </button>

                  {/* Add to Cart */}
                  <button
                    id="btn-add-to-cart"
                    onClick={() => handleCart(false)}
                    disabled={actionLoading !== null}
                    className={`flex w-full items-center justify-center gap-2 rounded-3xl border px-6 py-4 text-sm font-semibold transition ${
                      cartAdded
                        ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'
                        : 'border-white/10 bg-white/5 text-white hover:border-cyan-300 hover:bg-white/10'
                    } disabled:opacity-60`}
                  >
                    {cartAdded ? (
                      <><CheckCircle className="h-4 w-4" /> Added to Cart</>
                    ) : (
                      <><ShoppingCart className="h-4 w-4" />
                        {actionLoading === 'cart' ? 'Adding…' : 'Add to Cart'}
                      </>
                    )}
                  </button>

                  {/* Wishlist */}
                  <button
                    id="btn-add-to-wishlist"
                    onClick={handleWishlist}
                    disabled={actionLoading !== null}
                    className={`flex w-full items-center justify-center gap-2 rounded-3xl border px-6 py-4 text-sm font-semibold transition ${
                      wishlisted
                        ? 'border-rose-400/40 bg-rose-400/10 text-rose-300'
                        : 'border-white/10 bg-slate-900/90 text-slate-200 hover:border-rose-300 hover:text-rose-200'
                    } disabled:opacity-60`}
                  >
                    <Heart className={`h-5 w-5 ${wishlisted ? 'fill-rose-400 text-rose-400' : 'text-slate-400'}`} />
                    {actionLoading === 'wishlist' ? 'Saving…' : wishlisted ? 'Saved to Wishlist' : 'Add to Wishlist'}
                  </button>

                  {/* Feedback message */}
                  {message && (
                    <p role="status" className={`text-center text-sm font-medium ${msgColor[messageType]}`}>
                      {message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Book info grid */}
            <div className="mt-10 rounded-[2rem] border border-white/10 bg-white/5 p-6">
              <h2 className="text-2xl font-semibold">Book Information</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  ['ISBN', book.isbn],
                  ['Publisher', book.publisher],
                  ['Publication Year', book.publication_year || book.publicationYear],
                  ['Pages', book.pages],
                  ['Language', book.language],
                  ['Category', category],
                ]
                  .filter(([, v]) => v !== undefined && v !== null && v !== '')
                  .map(([label, value]) => (
                    <div key={String(label)} className="rounded-3xl bg-slate-950/80 p-5">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</p>
                      <p className="mt-2 text-base text-white">{String(value)}</p>
                    </div>
                  ))}
              </div>
            </div>

            {/* Description */}
            {book.description && (
              <div className="mt-10 rounded-[2rem] border border-white/10 bg-white/5 p-6">
                <h2 className="text-2xl font-semibold">Description</h2>
                <p className="mt-4 leading-relaxed text-slate-300">{book.description}</p>
              </div>
            )}
          </section>

          {/* ── Right: Seller ── */}
          <aside className="space-y-6">
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-xl">
              <div className="flex items-center gap-4">
                <div className="rounded-3xl bg-slate-900/90 p-4 text-cyan-300">
                  <User className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Seller</p>
                  <p className="text-lg font-semibold">{sellerName}</p>
                </div>
              </div>
              <div className="mt-6 space-y-3 text-slate-300">
                <div className="flex justify-between rounded-3xl bg-slate-950/80 px-4 py-3">
                  <span>Rating</span><span>{sellerRating} ★</span>
                </div>
                {sellerLocation && (
                  <div className="flex justify-between rounded-3xl bg-slate-950/80 px-4 py-3">
                    <span>Location</span><span>{sellerLocation}</span>
                  </div>
                )}
              </div>
              <button
                id="btn-contact-seller"
                onClick={handleContact}
                disabled={actionLoading !== null}
                className="mt-6 w-full rounded-3xl bg-cyan-400/10 px-5 py-4 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-400/20 disabled:opacity-60"
              >
                {actionLoading === 'contact' ? 'Opening contact…' : 'Contact Seller'}
              </button>
            </div>

            {/* Quick add to cart CTA */}
            <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-violet-900/30 to-cyan-900/20 p-6">
              <p className="text-sm font-semibold text-cyan-300 uppercase tracking-widest">Secure Checkout</p>
              <p className="mt-2 text-slate-400 text-sm">Free delivery on orders above ₹499. Easy returns within 7 days.</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
                {['🔒 Secure payment', '📦 Tracked delivery', '↩️ Easy returns'].map((f) => (
                  <span key={f} className="rounded-full bg-white/5 px-3 py-1">{f}</span>
                ))}
              </div>
            </div>

            {/* Reviews */}
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
              <h2 className="text-xl font-semibold">Seller Reviews</h2>
              <div className="mt-5 space-y-4 text-slate-300">
                {[
                  { rating: '4.9', label: 'Excellent', text: 'Fast communication and great condition. Highly recommended seller.' },
                  { rating: '4.8', label: 'Trusted', text: 'Smooth checkout experience and prompt delivery.' },
                ].map((r) => (
                  <div key={r.label} className="rounded-3xl bg-slate-950/80 p-4">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-white">{r.rating}</span>
                      <span className="text-sm text-yellow-400">★★★★★</span>
                      <span className="text-xs text-slate-500">{r.label}</span>
                    </div>
                    <p className="mt-2 text-sm">&quot;{r.text}&quot;</p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
