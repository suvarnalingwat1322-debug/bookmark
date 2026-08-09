'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Bell, Heart, ShoppingCart } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export default function Navbar() {
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session)).catch(() => setSession(null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="text-lg font-semibold tracking-[0.15em] text-white">BookMart</Link>
        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/browse" className="transition hover:text-cyan-300">Browse</Link>
          <Link href="/sell" className="transition hover:text-cyan-300">Sell a Book</Link>
          <Link href="/wishlist" className="transition hover:text-cyan-300">Wishlist</Link>
          <Link href="/orders" className="transition hover:text-cyan-300">Orders</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/cart" className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 transition hover:bg-white/10"><ShoppingCart className="inline-block h-4 w-4" /></Link>
          <Link href="/notifications" className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 transition hover:bg-white/10"><Bell className="inline-block h-4 w-4" /></Link>
          <Link href="/wishlist" className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 transition hover:bg-white/10"><Heart className="inline-block h-4 w-4" /></Link>
          {session ? (
            <Link href="/dashboard" className="rounded-full bg-cyan-400/10 px-4 py-2 text-sm text-cyan-200 transition hover:bg-cyan-300/15">{session.user?.email?.split('@')[0] || 'Profile'}</Link>
          ) : (
            <Link href="/auth/login" className="rounded-full bg-gradient-to-r from-violet-600 to-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:shadow-glow">Login</Link>
          )}
        </div>
      </div>
    </header>
  );
}
