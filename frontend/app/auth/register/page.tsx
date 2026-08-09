'use client';
import { useState } from 'react';
import { signUp } from '../../../lib/supabaseHelpers';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const getFriendlyError = (message: string): string => {
    if (message.toLowerCase().includes('rate limit') || message.toLowerCase().includes('email rate limit')) {
      return 'Too many sign-up attempts. Please wait a few minutes before trying again, or use a different email address.';
    }
    if (message.toLowerCase().includes('already registered') || message.toLowerCase().includes('user already exists')) {
      return 'An account with this email already exists. Try logging in instead.';
    }
    if (message.toLowerCase().includes('password')) {
      return 'Password must be at least 6 characters long.';
    }
    return message;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const data = await signUp(name, email, password);
      // Supabase may require email confirmation before session is active
      if (data?.user && !data?.session) {
        setSuccess('Account created! Please check your email to confirm your account, then log in.');
      } else {
        router.push('/');
      }
    } catch (err: any) {
      setError(getFriendlyError(err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-midnight px-6 py-12 text-white">
      <div className="mx-auto max-w-md rounded-[2rem] border border-white/10 bg-slate-950/80 p-8 shadow-glow backdrop-blur-xl">
        <h1 className="text-3xl font-semibold">Create your account</h1>
        <p className="mt-3 text-slate-400">Start selling or buying books with a secure BookMart profile.</p>
        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <label className="block text-sm text-slate-300">Full name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
          <label className="block text-sm text-slate-300">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
          <label className="block text-sm text-slate-300">Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
          {error && <p className="text-sm text-rose-400">{error}</p>}
          {success && <p className="text-sm text-emerald-400">{success}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-4 py-4 text-sm font-semibold text-slate-950 transition hover:shadow-glow">
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>
      </div>
    </main>
  );
}
