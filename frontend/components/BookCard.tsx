import Link from 'next/link';

interface BookCardProps {
  book: {
    id?: string | number;
    title: string;
    author: string;
    price: number;
    original: number;
    condition: string;
  };
}

export default function BookCard({ book }: BookCardProps) {
  const href = book.id ? `/book/${book.id}` : '/browse';
  return (
    <Link href={href} className="group block rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-xl shadow-violet-500/10 transition hover:-translate-y-1 hover:border-cyan-300/30 hover:bg-white/10">
      <div className="h-52 rounded-3xl bg-slate-900/80 flex items-center justify-center text-4xl">📚</div>
      <div className="mt-6">
        <p className="text-sm text-cyan-300">{book.condition}</p>
        <h3 className="mt-3 text-xl font-semibold text-white">{book.title}</h3>
        <p className="mt-2 text-sm text-slate-400">by {book.author}</p>
        <div className="mt-4 flex items-center gap-3 text-white">
          <span className="text-2xl font-semibold">₹{book.price}</span>
          <span className="text-sm text-slate-500 line-through">₹{book.original}</span>
          <span className="ml-auto rounded-full bg-cyan-400/10 px-3 py-1 text-xs text-cyan-300">
            {Math.round(((book.original - book.price) / book.original) * 100)}% off
          </span>
        </div>
      </div>
    </Link>
  );
}
