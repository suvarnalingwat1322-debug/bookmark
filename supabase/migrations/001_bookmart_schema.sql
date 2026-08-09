-- Supabase BookMart schema migration

-- Enable required extensions
create extension if not exists "pgcrypto";

-- Profiles table linked to Supabase auth users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  location text,
  role text not null default 'buyer' check (role in ('buyer','seller','admin')),
  profile_image text,
  seller_rating numeric(3,2) default 0 check (seller_rating >= 0 and seller_rating <= 5),
  books_listed int default 0 check (books_listed >= 0),
  books_sold int default 0 check (books_sold >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_profiles_email on public.profiles (lower(email));

-- Categories table
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

-- Books table
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete restrict,
  title text not null,
  author text not null,
  isbn text not null,
  language text not null,
  publisher text,
  publication_year int,
  pages int,
  condition text not null default 'Good' check (condition in ('New', 'Like New', 'Good', 'Acceptable')),
  price numeric(10,2) not null check (price > 0),
  original_price numeric(10,2) not null check (original_price >= 0),
  images text[] default array[]::text[],
  description text,
  location text,
  status text not null default 'active' check (status in ('active','sold','pending','inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_books_title on public.books (lower(title));
create index if not exists idx_books_author on public.books (lower(author));
create index if not exists idx_books_price on public.books (price);
create index if not exists idx_books_status on public.books (status);
create index if not exists idx_books_category on public.books (category_id);

-- Wishlist table
create table if not exists public.wishlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, book_id)
);

-- Cart items table
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  quantity int not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  unique(user_id, book_id)
);

-- Addresses table
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text,
  street text,
  city text,
  state text,
  postal_code text,
  country text,
  created_at timestamptz not null default now()
);

-- Orders table
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  shipping_address_id uuid references public.addresses(id) on delete set null,
  delivery_fee numeric(10,2) not null default 50 check (delivery_fee >= 0),
  discount numeric(10,2) not null default 0 check (discount >= 0),
  total_amount numeric(10,2) not null check (total_amount >= 0),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed')),
  order_status text not null default 'placed' check (order_status in ('placed','confirmed','shipped','out_for_delivery','delivered','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Order items table
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  price numeric(10,2) not null check (price >= 0),
  quantity int not null default 1 check (quantity > 0),
  created_at timestamptz not null default now()
);

-- Reviews table
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_reviews_buyer_book on public.reviews (buyer_id, book_id);

-- Notifications table
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'information',
  metadata jsonb,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Enable row level security on user-related tables
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.books enable row level security;
alter table public.wishlist enable row level security;
alter table public.cart_items enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;

-- Utility expression to identify admin users
create or replace function public.is_admin_user() returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Profiles policies
create policy "Profiles: authenticated users can insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Profiles: users can select own profile" on public.profiles for select using (auth.uid() = id or public.is_admin_user());
create policy "Profiles: users can update own profile" on public.profiles for update using (auth.uid() = id or public.is_admin_user()) with check (auth.uid() = id or public.is_admin_user());
create policy "Profiles: admins can delete profiles" on public.profiles for delete using (public.is_admin_user());

-- Categories policies
create policy "Categories: public read" on public.categories for select using (true);
create policy "Categories: admins can manage" on public.categories for all using (public.is_admin_user()) with check (public.is_admin_user());

-- Books policies
create policy "Books: public active listings" on public.books for select using (status = 'active' or seller_id = auth.uid() or public.is_admin_user());
create policy "Books: sellers can insert listings" on public.books for insert with check (seller_id = auth.uid() or public.is_admin_user());
create policy "Books: sellers can manage own books" on public.books for update using (seller_id = auth.uid() or public.is_admin_user()) with check (seller_id = auth.uid() or public.is_admin_user());
create policy "Books: sellers can delete own books" on public.books for delete using (seller_id = auth.uid() or public.is_admin_user());

-- Wishlist policies
create policy "Wishlist: users can manage own wishlist" on public.wishlist for all using (user_id = auth.uid() or public.is_admin_user()) with check (user_id = auth.uid() or public.is_admin_user());

-- Cart policies
create policy "Cart: users can manage own cart" on public.cart_items for all using (user_id = auth.uid() or public.is_admin_user()) with check (user_id = auth.uid() or public.is_admin_user());

-- Addresses policies
create policy "Addresses: users can manage own addresses" on public.addresses for all using (user_id = auth.uid() or public.is_admin_user()) with check (user_id = auth.uid() or public.is_admin_user());

-- Orders policies
create policy "Orders: customers can create own orders" on public.orders for insert with check (user_id = auth.uid() or public.is_admin_user());
create policy "Orders: customers can view own orders" on public.orders for select using (user_id = auth.uid() or public.is_admin_user() or exists (select 1 from public.order_items oi join public.books b on oi.book_id = b.id where oi.order_id = public.orders.id and b.seller_id = auth.uid()));
create policy "Orders: customers and admins can update orders" on public.orders for update using (user_id = auth.uid() or public.is_admin_user()) with check (user_id = auth.uid() or public.is_admin_user());

-- Order items policies
create policy "Order items: related order owners can view" on public.order_items for select using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin_user())) or exists (select 1 from public.books b where b.id = book_id and b.seller_id = auth.uid()));
create policy "Order items: insert by order owners" on public.order_items for insert with check (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()) or public.is_admin_user());

-- Reviews policies
create policy "Reviews: create after purchase" on public.reviews for insert with check (
  (buyer_id = auth.uid() or public.is_admin_user())
  and exists (
    select 1
    from public.orders o
    join public.order_items oi on oi.order_id = o.id
    where o.user_id = auth.uid()
      and oi.book_id = book_id
      and o.order_status in ('delivered', 'out_for_delivery', 'shipped', 'confirmed')
  )
);
create policy "Reviews: users can view reviews" on public.reviews for select using (true);
create policy "Reviews: users can update own review" on public.reviews for update using (buyer_id = auth.uid() or public.is_admin_user()) with check (buyer_id = auth.uid() or public.is_admin_user());
create policy "Reviews: users can delete own review" on public.reviews for delete using (buyer_id = auth.uid() or public.is_admin_user());

-- Notifications policies
create policy "Notifications: users can view own notifications" on public.notifications for select using (user_id = auth.uid() or public.is_admin_user());
create policy "Notifications: users can manage own notifications" on public.notifications for update using (user_id = auth.uid() or public.is_admin_user()) with check (user_id = auth.uid() or public.is_admin_user());
create policy "Notifications: notifications insert by admin" on public.notifications for insert with check (public.is_admin_user());

-- Storage policies for uploads (book-images and profile-images)
-- Note: Create storage buckets named book-images and profile-images in Supabase first.
create policy "Allow authenticated uploads to book-images" on storage.objects for insert with check (
  bucket_id = 'book-images' and auth.role() = 'authenticated'
);
create policy "Allow authenticated updates to book-images" on storage.objects for update using (
  bucket_id = 'book-images' and auth.role() = 'authenticated'
);
create policy "Allow read on book-images" on storage.objects for select using (bucket_id = 'book-images');

create policy "Allow authenticated uploads to profile-images" on storage.objects for insert with check (
  bucket_id = 'profile-images' and auth.role() = 'authenticated'
);
create policy "Allow authenticated updates to profile-images" on storage.objects for update using (
  bucket_id = 'profile-images' and auth.role() = 'authenticated'
);
create policy "Allow read on profile-images" on storage.objects for select using (bucket_id = 'profile-images');
