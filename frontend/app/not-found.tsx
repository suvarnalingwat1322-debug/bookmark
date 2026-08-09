import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-midnight px-6 py-24 text-white">
      <div className="mx-auto max-w-xl rounded-[2rem] border border-white/10 bg-slate-950/90 p-10 text-center shadow-glow backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Page not found</p>
        <h1 className="mt-6 text-5xl font-semibold">404</h1>
        <p className="mt-4 text-slate-400">The page you are looking for doesn’t exist or has moved.</p>
        <Link href="/" className="mt-8 inline-flex rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950">Return Home</Link>
      </div>
    </main>
  );
}
