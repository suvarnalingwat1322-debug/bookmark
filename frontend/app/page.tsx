'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, BookOpen, Sparkles, ShieldCheck } from 'lucide-react';
import BookCard from '../components/BookCard';
import { fetchBooks } from '../lib/supabaseHelpers';
import { isSupabaseConfigured } from '../lib/supabase/client';

const stats = [
  { label: 'Books Listed', value: '10K+' },
  { label: 'Happy Buyers', value: '5K+' },
  { label: 'Active Sellers', value: '2K+' },
];

const categories = ['Self Help', 'Finance', 'Fiction', 'Fantasy', 'History'];

const features = [
  { title: 'Buyer Protection', subtitle: 'Secure payments and trusted sellers.', icon: ShieldCheck },
  { title: 'Verified Books', subtitle: 'Quality verified listings every day.', icon: BookOpen },
  { title: 'Easy Returns', subtitle: 'Hassle-free returns for eligible orders.', icon: Sparkles },
];

// Fallback demo books — used only when Supabase is NOT configured
const DEMO_BOOKS = [
  { id: '1', title: 'Atomic Habits', author: 'James Clear', price: 299, original: 499, condition: 'Like New' },
  { id: '2', title: 'Sapiens', author: 'Yuval Noah Harari', price: 349, original: 599, condition: 'Like New' },
  { id: '4', title: 'Deep Work', author: 'Cal Newport', price: 279, original: 449, condition: 'New' },
];

export default function Home() {
  const [featuredBooks, setFeaturedBooks] = useState<any[]>([]);
  const [booksLoading, setBooksLoading] = useState(true);

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        const result = await fetchBooks();
        if (result && result.length > 0) {
          // Use real Supabase books (first 3)
          setFeaturedBooks(
            result.slice(0, 3).map((book: any) => ({
              id: book.id,
              title: book.title,
              author: book.author,
              price: book.price,
              original: book.original_price || book.price,
              condition: book.condition,
            })),
          );
        } else {
          // No books in DB — only show demo books if Supabase is not configured
          if (!isSupabaseConfigured) {
            setFeaturedBooks(DEMO_BOOKS);
          } else {
            setFeaturedBooks([]); // DB empty — show empty state
          }
        }
      } catch {
        if (!isSupabaseConfigured) {
          setFeaturedBooks(DEMO_BOOKS);
        } else {
          setFeaturedBooks([]);
        }
      } finally {
        setBooksLoading(false);
      }
    };
    loadFeatured();
  }, []);

  return (
    <main className="min-h-screen bg-midnight text-white">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <header className="sticky top-0 z-50 mb-10 rounded-3xl border border-white/10 bg-slate-950/80 p-5 backdrop-blur-xl shadow-glow">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-3 text-cyan-300">
                <div className="rounded-2xl bg-white/10 px-3 py-2 text-sm font-semibold tracking-[0.15em] uppercase text-white/80">BookMart</div>
                <span className="text-sm text-slate-400">Premium Book Marketplace</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
              <Link href="/browse" className="transition hover:text-white">Browse</Link>
              <Link href="/sell" className="transition hover:text-white">Sell a Book</Link>
              <Link href="/wishlist" className="transition hover:text-white">Wishlist</Link>
              <Link href="/auth/login" className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-white transition hover:bg-white/10">Login / Register</Link>
            </div>
          </div>
        </header>

        <section className="grid gap-10 lg:grid-cols-[1.2fr_.8fr]">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="max-w-2xl space-y-6">
              <span className="inline-flex items-center rounded-full bg-violet-500/20 px-4 py-2 text-sm text-cyan-200 ring-1 ring-cyan-300/20">
                Buy &amp; Sell Books. Smarter, Not Harder.
              </span>
              <h1 className="text-5xl font-semibold leading-tight text-white sm:text-6xl">
                Connect with thousands of readers and discover new, used and rare books at great prices.
              </h1>
              <p className="max-w-xl text-lg text-slate-300">
                BookMart brings premium marketplace tools to every reader, seller and collector with secure checkout, verified listings and personalized search.
              </p>
              <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                <div className="relative rounded-3xl border border-white/10 bg-white/5 p-4 shadow-xl shadow-cyan-500/10 backdrop-blur-xl">
                  <div className="flex items-center gap-3">
                    <Search className="h-6 w-6 text-cyan-300" />
                    <input type="text" placeholder="Search titles, authors, ISBN..." className="w-full bg-transparent text-white outline-none placeholder:text-slate-500" />
                  </div>
                </div>
                <Link href="/browse" className="flex items-center justify-center rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-8 py-4 text-sm font-semibold text-slate-950 transition hover:shadow-glow">
                  Search Books
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/sell" className="rounded-3xl bg-white px-6 py-4 text-sm font-semibold text-slate-950 transition hover:bg-slate-100">Start Selling Today</Link>
                <Link href="/browse" className="rounded-3xl border border-white/10 px-6 py-4 text-sm text-white transition hover:bg-white/5">Browse Books</Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {features.map((feature) => (
                  <div key={feature.title} className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl shadow-violet-500/10 backdrop-blur-xl transition hover:-translate-y-1">
                    <feature.icon className="mb-4 h-8 w-8 text-cyan-300" />
                    <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
                    <p className="mt-2 text-slate-400">{feature.subtitle}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }} className="space-y-6">
            <div className="overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur-xl">
              <h2 className="text-xl font-semibold text-white">Top categories</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {categories.map((category) => (
                  <Link key={category} href={`/browse?category=${encodeURIComponent(category)}`} className="rounded-3xl bg-slate-950/70 px-4 py-5 text-left text-sm text-slate-200 transition hover:bg-slate-900/90">
                    {category}
                  </Link>
                ))}
              </div>
            </div>
            <div className="rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-slate-950/90 to-slate-900/60 p-6 shadow-glow backdrop-blur-xl">
              <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">Marketplace stats</p>
              <div className="mt-6 grid gap-4">
                {stats.map((stat) => (
                  <div key={stat.label} className="rounded-3xl bg-white/5 p-5 text-white shadow-sm shadow-cyan-500/10">
                    <p className="text-3xl font-semibold text-cyan-200">{stat.value}</p>
                    <p className="mt-2 text-sm text-slate-400">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </section>

        {/* How it works */}
        <section id="browse" className="mt-20 rounded-[2.5rem] border border-white/10 bg-slate-950/70 p-8 shadow-glow backdrop-blur-xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">How BookMart Works</p>
              <h2 className="text-3xl font-semibold text-white">Discover books, connect with sellers and complete purchases with confidence.</h2>
            </div>
            <Link href="/browse" className="inline-flex items-center gap-3 rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-6 py-4 text-sm font-semibold text-slate-950 transition hover:shadow-glow">
              Explore Marketplace
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { step: '1', title: 'Browse categories', desc: 'Filter books based on genre, condition, price and seller ratings.' },
              { step: '2', title: 'Select a premium listing', desc: 'View detailed book pages with seller info, reviews and pricing.' },
              { step: '3', title: 'Checkout securely', desc: 'Complete payment with trusted methods and track orders in your dashboard.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl shadow-violet-500/10">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/20 text-cyan-300 font-bold">{step}</div>
                <h3 className="text-xl font-semibold text-white">{title}</h3>
                <p className="mt-3 text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Featured books */}
        <section className="mt-20">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">Featured listings</p>
              <h2 className="text-3xl font-semibold text-white">Handpicked books for your next read</h2>
            </div>
            <Link href="/browse" className="text-sm font-semibold text-cyan-300 transition hover:text-white">
              View all books →
            </Link>
          </div>

          {booksLoading ? (
            <div className="grid gap-6 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse rounded-[2rem] border border-white/10 bg-white/5 h-64" />
              ))}
            </div>
          ) : featuredBooks.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-3">
              {featuredBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          ) : (
            /* Supabase connected but no books yet */
            <div className="rounded-[2.5rem] border border-white/10 bg-white/5 p-12 text-center">
              <BookOpen className="mx-auto mb-4 h-12 w-12 text-slate-600" />
              <h3 className="text-xl font-semibold text-white">No listings yet</h3>
              <p className="mt-2 text-slate-400">Be the first to list a book on BookMart!</p>
              <Link href="/sell" className="mt-6 inline-flex rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-6 py-4 text-sm font-semibold text-slate-950 transition hover:shadow-glow">
                Sell a Book
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
