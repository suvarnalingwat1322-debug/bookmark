const supabase = require('../config/supabase');

const fail = (res, error) => res.status(400).json({ message: error.message });
const selectBooks = '*, categories(id,name), profiles!books_seller_id_fkey(id,full_name,location,seller_rating,profile_image)';

const getAllBooks = async (req, res) => {
  const { category, condition, minPrice, maxPrice, location, language, search, sort } = req.query;
  let query = supabase.from('books').select(selectBooks).eq('status', 'active');
  if (category) query = query.eq('categories.name', category);
  if (condition) query = query.eq('condition', condition);
  if (language) query = query.ilike('language', `%${language}%`);
  if (location) query = query.ilike('location', `%${location}%`);
  if (minPrice) query = query.gte('price', Number(minPrice));
  if (maxPrice) query = query.lte('price', Number(maxPrice));
  if (search) query = query.or(`title.ilike.%${search}%,author.ilike.%${search}%,isbn.ilike.%${search}%`);
  if (sort === 'priceAsc') query = query.order('price', { ascending: true });
  else if (sort === 'priceDesc') query = query.order('price', { ascending: false });
  else query = query.order('created_at', { ascending: false });
  const { data, error } = await query.limit(80);
  if (error) return fail(res, error);
  res.json({ books: data });
};

const getBookById = async (req, res) => {
  const { data, error } = await supabase.from('books').select(selectBooks).eq('id', req.params.id).single();
  if (error) return res.status(404).json({ message: 'Book not found' });
  res.json({ book: data });
};

const createBook = async (req, res) => {
  const { data, error } = await supabase.from('books').insert({ ...req.body, seller_id: req.user.id }).select().single();
  if (error) return fail(res, error);
  res.status(201).json({ book: data });
};

const updateBook = async (req, res) => {
  const { data: existing } = await supabase.from('books').select('seller_id').eq('id', req.params.id).single();
  if (!existing) return res.status(404).json({ message: 'Book not found' });
  if (existing.seller_id !== req.user.id && req.user.profile?.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const { seller_id, id, ...payload } = req.body;
  const { data, error } = await supabase.from('books').update(payload).eq('id', req.params.id).select().single();
  if (error) return fail(res, error);
  res.json({ book: data });
};

const deleteBook = async (req, res) => {
  const { data: existing } = await supabase.from('books').select('seller_id').eq('id', req.params.id).single();
  if (!existing) return res.status(404).json({ message: 'Book not found' });
  if (existing.seller_id !== req.user.id && req.user.profile?.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const { error } = await supabase.from('books').delete().eq('id', req.params.id);
  if (error) return fail(res, error);
  res.json({ message: 'Book deleted' });
};

module.exports = { getAllBooks, getBookById, createBook, updateBook, deleteBook };
