-- Seed categories and sample marketplace data for BookMart

insert into public.categories (name) values
('Fiction'),
('Non-Fiction'),
('Self Help'),
('Finance'),
('Technology'),
('History'),
('Fantasy'),
('Academic'),
('Competitive Exams'),
('Engineering')
on conflict (name) do nothing;

insert into public.profiles (id, full_name, email, role, location, seller_rating, books_listed, books_sold)
values
('11111111-1111-1111-1111-111111111111', 'Aarya Sharma', 'aarya@example.com', 'seller', 'Mumbai, India', 4.9, 12, 240),
('22222222-2222-2222-2222-222222222222', 'Rohan Patel', 'rohan@example.com', 'buyer', 'Delhi, India', 4.7, 0, 0),
('33333333-3333-3333-3333-333333333333', 'Priya Singh', 'priya@example.com', 'seller', 'Bengaluru, India', 4.8, 8, 176)
on conflict (id) do nothing;

insert into public.books (seller_id, category_id, title, author, isbn, language, publisher, publication_year, pages, condition, price, original_price, images, description, location, status)
values
('11111111-1111-1111-1111-111111111111', (select id from public.categories where name = 'Self Help'), 'Atomic Habits', 'James Clear', '9781847941831', 'English', 'Penguin', 2018, 320, 'Like New', 299, 499, array['https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800'], 'Practical strategies to build good habits and break bad ones.', 'Mumbai, India', 'active'),
('33333333-3333-3333-3333-333333333333', (select id from public.categories where name = 'Finance'), 'The Psychology of Money', 'Morgan Housel', '9780857197689', 'English', 'Harriman House', 2020, 256, 'Good', 249, 399, array['https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800'], 'Timeless lessons on wealth, greed, and happiness.', 'Bengaluru, India', 'active'),
('11111111-1111-1111-1111-111111111111', (select id from public.categories where name = 'Fantasy'), 'Harry Potter and the Sorcerer\'s Stone', 'J.K. Rowling', '9780439708180', 'English', 'Bloomsbury', 1997, 320, 'Good', 399, 599, array['https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800'], 'A young wizard begins his magical journey.', 'Mumbai, India', 'active'),
('33333333-3333-3333-3333-333333333333', (select id from public.categories where name = 'Self Help'), 'Deep Work', 'Cal Newport', '9781455586691', 'English', 'Grand Central Publishing', 2016, 304, 'New', 279, 449, array['https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=800'], 'Rules for focused success in a distracted world.', 'Bengaluru, India', 'active'),
('11111111-1111-1111-1111-111111111111', (select id from public.categories where name = 'History'), 'Sapiens', 'Yuval Noah Harari', '9780099590088', 'English', 'Harper', 2015, 464, 'Like New', 349, 599, array['https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800'], 'A brief history of humankind.', 'Mumbai, India', 'active'),
('33333333-3333-3333-3333-333333333333', (select id from public.categories where name = 'Self Help'), 'Ikigai', 'Hector Garcia & Francesc Miralles', '9780062808800', 'English', 'Penguin', 2017, 208, 'Good', 229, 399, array['https://images.unsplash.com/photo-1553514029-01d92f59cee2?w=800'], 'Discover your purpose and a balanced life.', 'Bengaluru, India', 'active'),
('11111111-1111-1111-1111-111111111111', (select id from public.categories where name = 'Finance'), 'Rich Dad Poor Dad', 'Robert Kiyosaki', '9781612680194', 'English', 'Plata Publishing', 1997, 336, 'Like New', 279, 449, array['https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800'], 'The cash flow quadrant and financial education.', 'Mumbai, India', 'active'),
('33333333-3333-3333-3333-333333333333', (select id from public.categories where name = 'Finance'), 'Think and Grow Rich', 'Napoleon Hill', '9781585424337', 'English', 'Renaissance Business', 1937, 238, 'Good', 259, 399, array['https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800'], 'Timeless principles for success and wealth.', 'Bengaluru, India', 'active')
on conflict (title, author) do nothing;
