'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchSellerBooks, fetchOrders, getSession, fetchWishlist } from '../../lib/supabaseHelpers';
import Link from 'next/link';
import { Loader2, BookOpen, Package, Heart, TrendingUp, Edit, Trash2 } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [books, setBooks] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const session = await getSession();
        if (!session) {
          router.push('/auth/login?next=/dashboard');
          return;
        }
        setUser(session.user);

        // Fetch each section independently so one failure doesn't break the whole dashboard
        const [booksResult, ordersResult, wishlistResult] = await Promise.allSettled([
          fetchSellerBooks(),
          fetchOrders(),
          fetchWishlist(),
        ]);

        setBooks(booksResult.status === 'fulfilled' ? (booksResult.value || []) : []);
        setOrders(ordersResult.status === 'fulfilled' ? (ordersResult.value || []) : []);
        setWishlist(wishlistResult.status === 'fulfilled' ? (wishlistResult.value || []) : []);

        // Log any individual failures for debugging without crashing
        if (booksResult.status === 'rejected') console.warn('Could not load listings:', booksResult.reason);
        if (ordersResult.status === 'rejected') console.warn('Could not load orders:', ordersResult.reason);
        if (wishlistResult.status === 'rejected') console.warn('Could not load wishlist:', wishlistResult.reason);

      } catch (err) {
        console.error('Session error on dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [router]);

  const totalListings = books.length;
  const activeListings = books.filter((b) => b.status === 'active').length;
  const soldBooks = books.filter((b) => b.status === 'sold').length;
  const totalEarnings = books
    .filter((b) => b.status === 'sold')
    .reduce((sum, b) => sum + (Number(b.price) || 0), 0);

  const stats = [
    { label: 'Total Listings', value: totalListings, icon: BookOpen },
    { label: 'Active Listings', value: activeListings, icon: TrendingUp },
    { label: 'Sold Books', value: soldBooks, icon: Package },
    { label: 'Total Earnings', value: `₹${totalEarnings.toLocaleString()}`, icon: TrendingUp },
  ];

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-midnight text-white">
        <Loader2 className="h-10 w-10 animate-spin text-cyan-300" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-midnight px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="rounded-[2.5rem] border border-white/10 bg-white/5 p-8 shadow-glow backdrop-blur-xl">
          <h1 className="text-4xl font-semibold">My Dashboard</h1>
          <p className="mt-3 text-slate-400">Overview of your listings, sales activity and order performance.</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_.9fr]">
          <aside className="rounded-[2.5rem] border border-white/10 bg-slate-950/80 p-8 shadow-xl shadow-slate-900/30 lg:sticky lg:top-8 lg:h-fit">
            <nav className="space-y-3">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'myBooks', label: 'My Listings' },
                { id: 'orders', label: 'My Orders' },
                { id: 'wishlist', label: 'Wishlist' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full rounded-3xl px-5 py-4 text-left text-sm transition ${
                    activeTab === tab.id
                      ? 'bg-cyan-400/10 text-white border border-cyan-300/20'
                      : 'bg-slate-900/80 text-slate-300 border border-white/10 hover:border-cyan-300/50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </aside>
          
          <section className="rounded-[2.5rem] border border-white/10 bg-white/5 p-8 shadow-xl shadow-slate-900/30">
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="grid gap-6 md:grid-cols-2">
                  {stats.map((stat) => (
                    <div key={stat.label} className="flex items-center gap-4 rounded-3xl bg-slate-950/80 p-6 text-white shadow-sm shadow-cyan-500/10">
                      <div className="rounded-2xl bg-cyan-400/10 p-4 text-cyan-300">
                        <stat.icon className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-3xl font-semibold">{stat.value}</p>
                        <p className="text-sm text-slate-400">{stat.label}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="rounded-3xl bg-slate-900/80 p-6">
                  <h2 className="text-xl font-semibold text-white">Recent activity</h2>
                  <p className="mt-3 text-slate-400">Your latest listings and orders are displayed here. Manage inventory from the My Listings tab.</p>
                  <div className="mt-6 flex gap-4">
                     <Link href="/sell" className="rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:shadow-glow">
                       List a New Book
                     </Link>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'myBooks' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-semibold text-white">My Books</h2>
                  <Link href="/sell" className="rounded-3xl bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/20">Add Book</Link>
                </div>
                {books.length === 0 ? (
                  <div className="rounded-3xl bg-slate-950/80 p-8 text-center text-slate-400">
                    You haven't listed any books yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {books.map((book) => (
                      <div key={book.id} className="rounded-3xl border border-white/10 bg-slate-950/80 p-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
                        <div>
                          <Link href={`/book/${book.id}`} className="text-lg font-semibold text-white hover:text-cyan-300 transition">{book.title}</Link>
                          <div className="mt-1 flex flex-wrap gap-2 text-sm text-slate-400">
                            <span>₹{book.price}</span>
                            <span>·</span>
                            <span className={book.status === 'active' ? 'text-emerald-400' : 'text-slate-500 capitalize'}>{book.status || 'Active'}</span>
                            <span>·</span>
                            <span>{new Date(book.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          <button className="flex items-center gap-2 rounded-3xl bg-white/5 px-4 py-2 text-sm text-white hover:bg-white/10 transition">
                            <Edit className="h-4 w-4" /> Edit
                          </button>
                          <button className="flex items-center gap-2 rounded-3xl bg-rose-500/10 px-4 py-2 text-sm text-rose-200 hover:bg-rose-500/20 transition">
                            <Trash2 className="h-4 w-4" /> Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-white">My Orders</h2>
                {orders.length === 0 ? (
                  <div className="rounded-3xl bg-slate-950/80 p-8 text-center text-slate-400">
                    You haven't placed any orders yet.
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950/80">
                    <table className="min-w-full text-left text-sm text-slate-300">
                      <thead className="border-b border-white/10 bg-slate-900/90 text-slate-400">
                        <tr>
                          <th className="px-5 py-4">Order ID</th>
                          <th className="px-5 py-4">Date</th>
                          <th className="px-5 py-4">Total</th>
                          <th className="px-5 py-4">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => (
                          <tr key={order.id} className="border-b border-white/10">
                            <td className="px-5 py-4 font-mono text-xs">{order.id.split('-')[0]}...</td>
                            <td className="px-5 py-4">{new Date(order.created_at).toLocaleDateString()}</td>
                            <td className="px-5 py-4">₹{order.total_amount}</td>
                            <td className="px-5 py-4 text-cyan-300 capitalize">{order.order_status || 'Processing'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-white">Wishlist</h2>
                {wishlist.length === 0 ? (
                  <div className="rounded-3xl bg-slate-950/80 p-8 text-center text-slate-400">
                    You haven’t added any wishlist items yet. Start browsing books and save favorites for later.
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {wishlist.map((item) => (
                      <div key={item.id} className="rounded-3xl border border-white/10 bg-slate-950/80 p-5">
                         <div className="flex justify-between items-start">
                            <div>
                              <Link href={`/book/${item.book_id}`} className="font-semibold text-white hover:text-cyan-300">{item.books?.title}</Link>
                              <p className="text-sm text-slate-400">₹{item.books?.price}</p>
                            </div>
                            <Heart className="h-5 w-5 fill-rose-400 text-rose-400" />
                         </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
