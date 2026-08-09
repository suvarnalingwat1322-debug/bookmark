'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBook, getSession, uploadBookImages } from '../../lib/supabaseHelpers';

const categories = ['Fiction', 'Non-Fiction', 'Self Help', 'Finance', 'Technology', 'History', 'Fantasy', 'Academic'];
const conditions = ['New', 'Like New', 'Good', 'Acceptable'];

export default function SellPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [form, setForm] = useState({
    title: '', author: '', isbn: '', category: '', language: '', publisher: '', publicationYear: '', pages: '', condition: '', price: '', originalPrice: '', description: '', details: '', city: '', state: '', pincode: '', images: [] as File[],
  });

  const discount = form.originalPrice && form.price ? Math.round(((Number(form.originalPrice) - Number(form.price)) / Number(form.originalPrice)) * 100) : 0;

  const handleInput = (field: string, value: string | File[]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const publishBook = async () => {
    const session = await getSession();
    if (!session) {
      router.push('/auth/login?next=/sell');
      return;
    }
    if (!form.title || !form.author || !form.category || !form.language || !form.condition || !form.price) {
      setError('Please complete the required listing details before publishing.');
      return;
    }
    setError('');
    setPublishing(true);
    try {
      const uploadedImages = form.images.length ? await uploadBookImages(form.images) : [];
      // Pass only the fields that exist in the books schema
      await createBook({
        title: form.title,
        author: form.author,
        isbn: form.isbn || null,
        category: form.category,
        language: form.language,
        publisher: form.publisher || null,
        publicationYear: Number(form.publicationYear) || null,
        pages: Number(form.pages) || null,
        condition: form.condition,
        price: Number(form.price),
        originalPrice: Number(form.originalPrice) || Number(form.price),
        description: [form.description, form.details].filter(Boolean).join('\n\n') || null,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        images: uploadedImages,
      });
      setSuccess('Your listing is live! Buyers can now discover it in BookMart.');
    } catch (err: any) {
      setError(err.message || 'Unable to publish your book. Please try again.');
    } finally {
      setPublishing(false);
    }
  };


  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm text-slate-300">Book title</label>
              <input value={form.title} onChange={(e) => handleInput('title', e.target.value)} className="mt-2 w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
            </div>
            <div>
              <label className="block text-sm text-slate-300">Author</label>
              <input value={form.author} onChange={(e) => handleInput('author', e.target.value)} className="mt-2 w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm text-slate-300">ISBN</label>
                <input value={form.isbn} onChange={(e) => handleInput('isbn', e.target.value)} className="mt-2 w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
              </div>
              <div>
                <label className="block text-sm text-slate-300">Category</label>
                <select value={form.category} onChange={(e) => handleInput('category', e.target.value)} className="mt-2 w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none">
                  <option value="">Select category</option>
                  {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm text-slate-300">Language</label>
                <input value={form.language} onChange={(e) => handleInput('language', e.target.value)} className="mt-2 w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
              </div>
              <div>
                <label className="block text-sm text-slate-300">Publisher</label>
                <input value={form.publisher} onChange={(e) => handleInput('publisher', e.target.value)} className="mt-2 w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm text-slate-300">Publication year</label>
                <input type="number" value={form.publicationYear} onChange={(e) => handleInput('publicationYear', e.target.value)} className="mt-2 w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
              </div>
              <div>
                <label className="block text-sm text-slate-300">Pages</label>
                <input type="number" value={form.pages} onChange={(e) => handleInput('pages', e.target.value)} className="mt-2 w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div>
              <p className="text-sm text-slate-300">Condition</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {conditions.map((option) => (
                  <button key={option} type="button" className={`rounded-3xl border px-4 py-4 text-left text-sm transition ${form.condition === option ? 'border-cyan-300 bg-cyan-400/10 text-white' : 'border-white/10 text-slate-300 hover:border-cyan-300 hover:text-white'}`} onClick={() => handleInput('condition', option)}>{option}</button>
                ))}
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm text-slate-300">Selling price</label>
                <input type="number" value={form.price} onChange={(e) => handleInput('price', e.target.value)} className="mt-2 w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
              </div>
              <div>
                <label className="block text-sm text-slate-300">Original price</label>
                <input type="number" value={form.originalPrice} onChange={(e) => handleInput('originalPrice', e.target.value)} className="mt-2 w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
              </div>
            </div>
            <div className="rounded-3xl bg-slate-900/80 p-4 text-slate-300">Discount: <span className="text-white">{discount}%</span></div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <label className="block text-sm text-slate-300">Book images</label>
            <input type="file" multiple accept="image/*" onChange={(e) => handleInput('images', Array.from(e.target.files || []))} className="w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
            <div className="grid gap-3 sm:grid-cols-3">
              {form.images.map((file, index) => (
                <div key={index} className="rounded-3xl border border-white/10 bg-slate-950/80 p-4 text-sm text-slate-300">{file.name}</div>
              ))}
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm text-slate-300">Book description</label>
              <textarea value={form.description} onChange={(e) => handleInput('description', e.target.value)} className="mt-2 h-40 w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
            </div>
            <div>
              <label className="block text-sm text-slate-300">Condition details</label>
              <textarea value={form.details} onChange={(e) => handleInput('details', e.target.value)} className="mt-2 h-32 w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
            </div>
          </div>
        );
      case 6:
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm text-slate-300">City</label>
                <input value={form.city} onChange={(e) => handleInput('city', e.target.value)} className="mt-2 w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
              </div>
              <div>
                <label className="block text-sm text-slate-300">State</label>
                <input value={form.state} onChange={(e) => handleInput('state', e.target.value)} className="mt-2 w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
              </div>
              <div>
                <label className="block text-sm text-slate-300">Pincode</label>
                <input value={form.pincode} onChange={(e) => handleInput('pincode', e.target.value)} className="mt-2 w-full rounded-3xl border border-white/10 bg-slate-900/90 px-4 py-4 text-white outline-none" />
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <main className="min-h-screen bg-midnight px-6 py-10 text-white">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="rounded-[2.5rem] border border-white/10 bg-white/5 p-8 shadow-glow backdrop-blur-xl">
          <h1 className="text-4xl font-semibold">Sell a Book</h1>
          <p className="mt-3 text-slate-400">Create a premium listing with all the details buyers need to trust your listing.</p>
        </div>

        <div className="rounded-[2.5rem] border border-white/10 bg-slate-950/80 p-8 shadow-xl shadow-slate-900/30">
          <div className="mb-8 grid gap-3 sm:grid-cols-6">
            {['Book Info', 'Condition', 'Pricing', 'Images', 'Description', 'Location'].map((label, index) => (
              <div key={label} className={`rounded-3xl border px-4 py-3 text-center text-xs uppercase tracking-[0.2em] ${step === index + 1 ? 'border-cyan-300 bg-cyan-400/10 text-white' : 'border-white/10 text-slate-400'}`}>{label}</div>
            ))}
          </div>

          <form className="space-y-6">{renderStep()}</form>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button type="button" className="rounded-3xl border border-white/10 bg-white/5 px-6 py-4 text-sm text-white transition hover:border-cyan-300" disabled={step === 1} onClick={() => setStep((s) => Math.max(1, s - 1))}>Back</button>
            {step < 6 ? (
              <button type="button" className="rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-6 py-4 text-sm font-semibold text-slate-950 transition hover:shadow-glow" onClick={() => setStep((s) => Math.min(6, s + 1))}>Next step</button>
            ) : (
              <button type="button" disabled={publishing} onClick={publishBook} className="rounded-3xl bg-cyan-400/10 px-6 py-4 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-400/15 disabled:opacity-60">{publishing ? 'Publishing…' : 'Publish Book'}</button>
            )}
            {error && <p className="text-sm text-rose-400">{error}</p>}
            {success && <p className="text-sm text-emerald-400">{success}</p>}
          </div>
        </div>
      </div>
    </main>
  );
}
