'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { requestPasswordReset } from '../../../lib/supabaseHelpers';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!cooldown) return;
    const timer = window.setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);
    try {
      await requestPasswordReset(email);
      setMessage('Password reset email sent. Check your inbox.');
      setCooldown(60);
    } catch (err: any) {
      if (String(err.message).toLowerCase().includes('rate limit')) {
        setCooldown(60);
        setError('Too many reset emails were requested. Please wait a few minutes before trying again.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-midnight px-6 py-12 text-white">
      <div className="mx-auto max-w-md rounded-[2rem] border border-white/10 bg-slate-950/80 p-8 shadow-glow backdrop-blur-xl">
        <h1 className="text-3xl font-semibold">Forgot Password</h1>
        <p className="mt-3 text-slate-400">Enter your email and we’ll send a reset link to recover your account.</p>
        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email address" required className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
          {message && <p className="text-sm text-emerald-400">{message}</p>}
          {error && <p className="text-sm text-rose-400">{error}</p>}
          <button type="submit" disabled={loading || cooldown > 0} className="w-full rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-4 py-4 text-sm font-semibold text-slate-950 transition hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-60">{loading ? 'Sending...' : cooldown ? `Try again in ${cooldown}s` : 'Send reset link'}</button>
          <p className="text-center text-sm text-slate-400">Remembered it? <Link href="/auth/login" className="text-cyan-300 transition hover:text-white">Return to sign in</Link></p>
        </form>
      </div>
    </main>
  );
}
