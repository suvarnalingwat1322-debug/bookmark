import { supabase } from './supabaseClient';
import { isSupabaseConfigured } from './supabase/client';

const requireSupabaseConfiguration = () => {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to frontend/.env.local, then restart the development server.');
  }
};

export const getSession = async () => {
  const { data } = await supabase.auth.getSession();
  return data.session;
};

export const signIn = async (email: string, password: string) => {
  requireSupabaseConfiguration();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.session;
};

export const signUp = async (name: string, email: string, password: string) => {
  requireSupabaseConfiguration();
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } });
  if (error) throw error;
  if (data.user) {
    await supabase.from('profiles').upsert({ id: data.user.id, full_name: name, email, role: 'buyer' });
  }
  return data;
};

export const signOut = async () => {
  requireSupabaseConfiguration();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const requestPasswordReset = async (email: string) => {
  requireSupabaseConfiguration();
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/auth/reset-password' });
  if (error) throw error;
};

export const fetchCategories = async () => {
  const { data, error } = await supabase.from('categories').select('*').order('name');
  if (error) throw error;
  return data;
};

export const fetchBooks = async () => {
  const { data, error } = await supabase
    .from('books')
    .select('*, profiles!books_seller_id_fkey(id,full_name,location,seller_rating,profile_image)')
    .eq('status', 'active')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const fetchBookById = async (id: string) => {
  const { data, error } = await supabase
    .from('books')
    .select('*, profiles!books_seller_id_fkey(id,full_name,location,seller_rating,profile_image)')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
};

export const getProfile = async () => {
  const session = await getSession();
  if (!session?.user?.id) return null;
  const { data, error } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
  if (error) throw error;
  return data;
};

export const createBook = async (input: any) => {
  const session = await getSession();
  if (!session?.user?.id) throw new Error('You must be logged in to list a book.');

  // ── Validate all NOT NULL fields per the actual books schema ──
  if (!input.title?.trim())     throw new Error('Book title is required (Step 1).');
  if (!input.author?.trim())    throw new Error('Author name is required (Step 1).');
  if (!input.isbn?.trim())      throw new Error('ISBN is required (Step 1).');
  if (!input.language?.trim())  throw new Error('Language is required (Step 1).');
  if (!input.category?.trim())  throw new Error('Category is required (Step 1).');
  if (!input.condition)         throw new Error('Condition is required (Step 2).');
  if (!input.price || Number(input.price) <= 0) throw new Error('A valid selling price is required (Step 3).');

  // ── Resolve category_id (public SELECT is allowed by RLS) ──
  const { data: categoryRow, error: catError } = await supabase
    .from('categories')
    .select('id')
    .eq('name', input.category.trim())
    .maybeSingle();

  if (catError) throw new Error(`Category lookup failed: ${catError.message}`);
  if (!categoryRow) {
    throw new Error(
      `Category "${input.category}" was not found. Please run the seed SQL in your Supabase dashboard first (supabase/seed_categories.sql), then try again.`
    );
  }

  // ── Build payload with only the exact columns in the books table ──
  const payload: Record<string, any> = {
    seller_id:        session.user.id,
    category_id:      categoryRow.id,
    title:            input.title.trim(),
    author:           input.author.trim(),
    isbn:             input.isbn.trim(),
    language:         input.language.trim(),
    publisher:        input.publisher?.trim() || null,
    publication_year: input.publicationYear ? Number(input.publicationYear) : null,
    pages:            input.pages ? Number(input.pages) : null,
    condition:        input.condition,
    price:            Number(input.price),
    original_price:   input.originalPrice ? Number(input.originalPrice) : Number(input.price),
    images:           Array.isArray(input.images) ? input.images : [],
    description:      input.description?.trim() || null,
    location:         [input.city, input.state, input.pincode].filter(Boolean).join(', ') || null,
    status:           'active',
  };

  const { data, error } = await supabase.from('books').insert([payload]).select();
  if (error) throw new Error(`Failed to publish book: ${error.message}`);
  return data?.[0];
};




export const uploadBookImages = async (files: File[]) => {
  const session = await getSession();
  if (!session?.user) throw new Error('Please sign in to upload images');
  return Promise.all(files.map(async (file) => {
    const path = `${session.user.id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
    const { error } = await supabase.storage.from('book-images').upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    return supabase.storage.from('book-images').getPublicUrl(path).data.publicUrl;
  }));
};

export const fetchWishlist = async () => {
  const session = await getSession();
  if (!session?.user?.id) return [];
  const { data, error } = await supabase.from('wishlist').select('*, books(*)').eq('user_id', session.user.id).order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const addWishlist = async (bookId: string) => {
  const session = await getSession();
  if (!session?.user?.id) throw new Error('Not authenticated');
  const { data, error } = await supabase.from('wishlist').insert([{ user_id: session.user.id, book_id: bookId }]);
  if (error) throw error;
  return data;
};

export const removeWishlist = async (id: string) => {
  const { error } = await supabase.from('wishlist').delete().eq('id', id);
  if (error) throw error;
};

export const fetchCartItems = async () => {
  const session = await getSession();
  if (!session?.user?.id) return [];
  const { data, error } = await supabase.from('cart_items').select('*, books(*)').eq('user_id', session.user.id).order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const addToCart = async (bookId: string) => {
  const session = await getSession();
  if (!session?.user?.id) throw new Error('Not authenticated');
  const { data, error } = await supabase.from('cart_items').upsert([{ user_id: session.user.id, book_id: bookId, quantity: 1 }]);
  if (error) throw error;
  return data;
};

export const removeCartItem = async (id: string) => {
  const { error } = await supabase.from('cart_items').delete().eq('id', id);
  if (error) throw error;
};

export const fetchOrders = async () => {
  const session = await getSession();
  if (!session?.user?.id) return [];
  const { data, error } = await supabase.from('orders').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const fetchSellerBooks = async () => {
  const session = await getSession();
  if (!session?.user?.id) return [];
  const { data, error } = await supabase.from('books').select('*').eq('seller_id', session.user.id).order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const fetchProfileOrders = async () => {
  const session = await getSession();
  if (!session?.user?.id) return [];
  const { data, error } = await supabase.from('orders').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const updateProfile = async (payload: any) => {
  const session = await getSession();
  if (!session?.user?.id) throw new Error('Not authenticated');
  const { data, error } = await supabase.from('profiles').update(payload).eq('id', session.user.id);
  if (error) throw error;
  return data;
};

export const createOrder = async (payload: any) => {
  const { data, error } = await supabase.from('orders').insert([payload]);
  if (error) throw error;
  return data?.[0];
};

/* ── Admin Functions ── */

export const checkIsAdmin = async () => {
  const profile = await getProfile();
  return profile?.role === 'admin';
};

export const fetchAllUsers = async () => {
  const isAdmin = await checkIsAdmin();
  if (!isAdmin) throw new Error('Unauthorized');
  const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const fetchAllBooksForAdmin = async () => {
  const isAdmin = await checkIsAdmin();
  if (!isAdmin) throw new Error('Unauthorized');
  const { data, error } = await supabase.from('books').select('*, profiles!books_seller_id_fkey(full_name)').order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const fetchAllOrdersForAdmin = async () => {
  const isAdmin = await checkIsAdmin();
  if (!isAdmin) throw new Error('Unauthorized');
  const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const deleteBookAsAdmin = async (bookId: string) => {
  const isAdmin = await checkIsAdmin();
  if (!isAdmin) throw new Error('Unauthorized');
  const { error } = await supabase.from('books').delete().eq('id', bookId);
  if (error) throw error;
};
