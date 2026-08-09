'use client';
import { useState } from 'react';
import { signIn } from '../../../lib/supabaseHelpers';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signIn(email, password);
      const next = searchParams?.get('next');
      router.push(next?.startsWith('/') ? next : '/');
    } catch (err: any) {
      setError(err.message === 'Invalid login credentials' ? 'Email or password is incorrect. Create an account or reset your password if needed.' : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-midnight px-6 py-12 text-white">
      <div className="mx-auto max-w-md rounded-[2rem] border border-white/10 bg-slate-950/80 p-8 shadow-glow backdrop-blur-xl">
        <h1 className="text-3xl font-semibold">Sign in</h1>
        <p className="mt-3 text-slate-400">Access your BookMart account to manage listings, orders and wishlist.</p>
        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <label className="block text-sm text-slate-300">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
          <label className="block text-sm text-slate-300">Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
          {error && <p className="text-sm text-rose-400">{error}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-4 py-4 text-sm font-semibold text-slate-950 transition hover:shadow-glow">
            {loading ? 'Signing in...' : 'Continue'}
          </button>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-400">
            <Link href="/auth/forgot-password" className="transition hover:text-cyan-300">Forgot password?</Link>
            <Link href="/auth/register" className="font-medium text-cyan-300 transition hover:text-white">Create an account</Link>
          </div>
        </form>
      </div>
    </main>
  );
}
