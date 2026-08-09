'use client';
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, MapPin, ChevronDown, BookOpen, Search } from 'lucide-react';
import Link from 'next/link';
import { fetchBooks } from '../../lib/supabaseHelpers';
import { isSupabaseConfigured } from '../../lib/supabase/client';

const categories = ['Fiction', 'Non-Fiction', 'Self Help', 'Finance', 'Technology', 'History', 'Fantasy', 'Academic'];
const conditions = ['New', 'Like New', 'Good', 'Acceptable'];
const sortOptions = [
  { value: '', label: 'Recommended' },
  { value: 'priceAsc', label: 'Price: Low to High' },
  { value: 'priceDesc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest' },
  { value: 'bestRated', label: 'Best Rated' },
];

// Demo data only shown when Supabase is NOT configured or DB is empty
const mockBooks = [
  { id: '1', title: 'Atomic Habits', author: 'James Clear', price: 299, original: 499, condition: 'Like New', location: 'Mumbai', category: 'Self Help', language: 'English', isMock: true, seller_name: 'BookWorm' },
  { id: '2', title: 'Sapiens', author: 'Yuval Noah Harari', price: 349, original: 599, condition: 'Like New', location: 'Bengaluru', category: 'History', language: 'English', isMock: true, seller_name: 'HistoryBuff' },
  { id: '3', title: 'Harry Potter', author: 'J.K. Rowling', price: 399, original: 599, condition: 'Good', location: 'Delhi', category: 'Fantasy', language: 'English', isMock: true, seller_name: 'MagicReads' },
  { id: '4', title: 'Deep Work', author: 'Cal Newport', price: 279, original: 449, condition: 'New', location: 'Chennai', category: 'Self Help', language: 'English', isMock: true, seller_name: 'FocusBooks' },
];

export default function BrowsePage() {
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCondition, setSelectedCondition] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [location, setLocation] = useState('');
  const [language, setLanguage] = useState('');
  const [sort, setSort] = useState('');
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingMockData, setUsingMockData] = useState(false);
  const [fetchError, setFetchError] = useState('');

  useEffect(() => {
    const loadBooks = async () => {
      setLoading(true);
      setFetchError('');
      try {
        const result = await fetchBooks();
        if (result && result.length > 0) {
          // Real books from Supabase — map to display shape
          setBooks(result.map((book: any) => ({
            id: book.id,
            title: book.title,
            author: book.author,
            isbn: book.isbn || '',
            price: book.price,
            original: book.original_price || book.price,
            condition: book.condition,
            location: book.location || 'India',
            category: book.category || book.categories?.name || 'Uncategorized',
            language: book.language || 'English',
            seller_name: book.profiles?.full_name || '',
            isMock: false,
          })));
          setUsingMockData(false);
        } else {
          // DB is empty or not configured — fall back to demo books
          setBooks(mockBooks);
          setUsingMockData(true);
        }
      } catch {
        // If fetch fails, use demo books so the UI stays useful
        setBooks(mockBooks);
        setUsingMockData(true);
      } finally {
        setLoading(false);
      }
    };
    loadBooks();
  }, []);

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      // Global Search
      if (globalSearch) {
        const query = globalSearch.toLowerCase();
        const matches = 
          book.title.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query) ||
          (book.isbn && book.isbn.toLowerCase().includes(query)) ||
          book.category.toLowerCase().includes(query) ||
          (book.seller_name && book.seller_name.toLowerCase().includes(query));
        if (!matches) return false;
      }

      // Faceted Filters
      if (selectedCategory && book.category !== selectedCategory) return false;
      if (selectedCondition && book.condition !== selectedCondition) return false;
      if (location && !book.location.toLowerCase().includes(location.toLowerCase())) return false;
      if (language && !book.language?.toLowerCase().includes(language.toLowerCase())) return false;
      if (minPrice && book.price < Number(minPrice)) return false;
      if (maxPrice && book.price > Number(maxPrice)) return false;
      return true;
    }).sort((a, b) => {
      if (sort === 'priceAsc') return a.price - b.price;
      if (sort === 'priceDesc') return b.price - a.price;
      // Mocking 'newest' and 'bestRated' since we don't have created_at/ratings in the mapped state for simplicity
      if (sort === 'newest') return b.id.localeCompare(a.id);
      return 0;
    });
  }, [books, globalSearch, selectedCategory, selectedCondition, location, language, minPrice, maxPrice, sort]);

  return (
    <main className="min-h-screen bg-midnight px-6 py-8 text-white">
      <div className="mx-auto max-w-7xl">

        {/* Demo mode banner — only shown when Supabase has no real books */}
        {usingMockData && (
          <div className="mb-6 rounded-3xl border border-violet-400/20 bg-violet-500/10 px-5 py-3 text-sm text-violet-300">
            <span className="font-semibold">Demo mode:</span> Showing sample listings.{' '}
            {!isSupabaseConfigured
              ? 'Add your Supabase credentials to frontend/.env.local to load real books.'
              : 'No books found in your database yet. Start selling to populate the marketplace!'}
          </div>
        )}

        <div className="mb-8 rounded-[2.5rem] border border-white/10 bg-slate-950/80 p-8 shadow-glow backdrop-blur-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-violet-600/10 to-cyan-400/10 opacity-50 blur-3xl rounded-[2.5rem]"></div>
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-4xl font-semibold">Browse Books</h1>
              <p className="mt-3 max-w-2xl text-slate-400">Find the perfect book from our premium marketplace with curated filters and sorted results.</p>
            </div>
            
            <div className="relative w-full md:w-96 shrink-0">
               <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                 <Search className="h-5 w-5 text-slate-400" />
               </div>
               <input 
                 type="text" 
                 placeholder="Search by title, author, ISBN..." 
                 value={globalSearch}
                 onChange={(e) => setGlobalSearch(e.target.value)}
                 className="w-full bg-slate-900/90 border border-white/20 rounded-full pl-12 pr-4 py-4 text-sm text-white outline-none focus:border-cyan-300 transition shadow-inner"
               />
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
          <aside className="space-y-6 rounded-[2.5rem] border border-white/10 bg-white/5 p-6 shadow-xl shadow-slate-900/30 backdrop-blur-xl h-fit sticky top-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                 <h2 className="text-lg font-semibold text-white">Filters</h2>
                 <button 
                   onClick={() => { setSelectedCategory(''); setSelectedCondition(''); setLocation(''); setMinPrice(''); setMaxPrice(''); setLanguage(''); setGlobalSearch(''); }}
                   className="text-xs text-cyan-300 hover:text-cyan-200 uppercase tracking-wider"
                 >
                   Reset
                 </button>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="mb-2 text-sm uppercase tracking-[0.2em] text-slate-400">Category</p>
                  <div className="grid gap-2">
                    {categories.map((category) => (
                      <button key={category} className={`w-full rounded-2xl border px-4 py-3 text-left text-sm transition ${selectedCategory === category ? 'border-cyan-300 bg-cyan-400/10 text-white' : 'border-white/10 text-slate-300 hover:border-cyan-300 hover:text-white'}`} onClick={() => setSelectedCategory(selectedCategory === category ? '' : category)}>{category}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm uppercase tracking-[0.2em] text-slate-400">Condition</p>
                  <div className="grid gap-2">
                    {conditions.map((option) => (
                      <button key={option} className={`w-full rounded-2xl border px-4 py-3 text-left text-sm transition ${selectedCondition === option ? 'border-violet-400 bg-violet-500/10 text-white' : 'border-white/10 text-slate-300 hover:border-violet-400 hover:text-white'}`} onClick={() => setSelectedCondition(selectedCondition === option ? '' : option)}>{option}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm uppercase tracking-[0.2em] text-slate-400">Price</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input type="number" placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="rounded-2xl border border-white/10 bg-slate-900/90 px-4 py-3 text-white outline-none" />
                    <input type="number" placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="rounded-2xl border border-white/10 bg-slate-900/90 px-4 py-3 text-white outline-none" />
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm uppercase tracking-[0.2em] text-slate-400">Location</p>
                  <input type="text" placeholder="City or state" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-slate-900/90 px-4 py-3 text-white outline-none" />
                </div>
                <div>
                  <p className="mb-2 text-sm uppercase tracking-[0.2em] text-slate-400">Language</p>
                  <input type="text" placeholder="English, Hindi..." value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-slate-900/90 px-4 py-3 text-white outline-none" />
                </div>
              </div>
            </div>
          </aside>

          <section>
            <div className="mb-6 flex flex-col gap-4 rounded-[2.5rem] border border-white/10 bg-white/5 p-6 shadow-xl shadow-slate-900/30 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">Sort by</p>
                <div className="mt-3 flex items-center gap-3 rounded-3xl border border-white/10 bg-slate-900/80 px-4 py-3">
                  <select className="w-full bg-transparent text-white outline-none cursor-pointer" value={sort} onChange={(e) => setSort(e.target.value)}>
                    {sortOptions.map((option) => (<option key={option.value} value={option.value}>{option.label}</option>))}
                  </select>
                  <ChevronDown className="h-5 w-5 text-slate-400 pointer-events-none" />
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <Heart className="h-5 w-5 text-cyan-300" />
                <span>{filteredBooks.length} books available</span>
              </div>
            </div>

            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="animate-pulse rounded-[2rem] border border-white/10 bg-white/5 p-6 h-64" />
                ))}
              </div>
            ) : (
              <motion.div layout className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filteredBooks.map((book) => (
                  <motion.div key={book.id} whileHover={{ y: -4 }} className="flex flex-col rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-xl shadow-violet-500/5 transition hover:border-white/20">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-cyan-300 font-semibold">{book.category}</p>
                        <h3 className="mt-2 text-xl font-semibold text-white leading-tight">{book.title}</h3>
                        <p className="mt-1 text-sm text-slate-400">by {book.author}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex-grow space-y-3">
                      <div className="flex items-center justify-between">
                         <div className="rounded-2xl bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-300">{book.condition}</div>
                         <div className="flex items-center gap-1 text-xs text-slate-400"><MapPin className="h-3 w-3" />{book.location}</div>
                      </div>
                      <div className="flex items-end gap-3 pt-2">
                        <p className="text-2xl font-bold text-white">₹{book.price}</p>
                        {book.original > book.price && <p className="text-sm text-slate-500 line-through pb-1">₹{book.original}</p>}
                        {book.original > book.price && (
                          <span className="ml-auto rounded-full bg-cyan-400/10 px-2.5 py-1 text-xs font-bold text-cyan-300 mb-1">
                            {Math.round(((book.original - book.price) / book.original) * 100)}% OFF
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link href={`/book/${book.id}`} className="flex-1 rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-4 py-3.5 text-center text-sm font-bold text-slate-950 transition hover:shadow-glow">View Details</Link>
                    </div>
                  </motion.div>
                ))}
                {filteredBooks.length === 0 && !loading && (
                  <div className="col-span-full rounded-[2rem] border border-white/10 bg-white/5 p-12 text-center text-slate-300 flex flex-col items-center justify-center min-h-[300px]">
                    <Search className="mb-4 h-12 w-12 text-slate-600" />
                    <h3 className="text-2xl font-semibold text-white mb-2">No books found</h3>
                    <p className="text-slate-400 max-w-sm">We couldn't find any books matching your search and filter criteria. Try adjusting them.</p>
                    <button onClick={() => { setSelectedCategory(''); setSelectedCondition(''); setLocation(''); setMinPrice(''); setMaxPrice(''); setLanguage(''); setGlobalSearch(''); }} className="mt-6 px-6 py-3 bg-white/10 rounded-full hover:bg-white/20 transition text-sm font-semibold">
                      Clear all filters
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
