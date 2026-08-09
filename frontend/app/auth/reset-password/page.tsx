'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { useSearchParams, useRouter } from 'next/navigation';

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [accessToken, setAccessToken] = useState('');

  useEffect(() => {
    const token = searchParams?.get('access_token') || '';
    setAccessToken(token);
  }, [searchParams]);

  const handleReset = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setMessage('Password reset complete. Redirecting to login...');
      setTimeout(() => router.push('/auth/login'), 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-midnight px-6 py-12 text-white">
      <div className="mx-auto max-w-md rounded-[2rem] border border-white/10 bg-slate-950/80 p-8 shadow-glow backdrop-blur-xl">
        <h1 className="text-3xl font-semibold">Reset Password</h1>
        <p className="mt-3 text-slate-400">Set a new password for your BookMart account.</p>
        <form className="mt-8 space-y-5" onSubmit={handleReset}>
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="New password" required className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
          {message && <p className="text-sm text-emerald-400">{message}</p>}
          {error && <p className="text-sm text-rose-400">{error}</p>}
          <button type="submit" disabled={loading || !accessToken} className="w-full rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-4 py-4 text-sm font-semibold text-slate-950 transition hover:shadow-glow">{loading ? 'Resetting...' : 'Reset password'}</button>
        </form>
      </div>
    </main>
  );
}
