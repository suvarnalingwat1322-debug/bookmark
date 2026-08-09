import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Keep the marketplace UI available during local setup. Auth and database calls
// remain unavailable until real browser-safe Supabase credentials are provided.
export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase = createClient(
  url || 'https://bookmart-local-setup.invalid',
  anonKey || 'bookmart-local-setup-anon-key',
);
