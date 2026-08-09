-- Run this in your Supabase SQL Editor to seed categories
-- Go to: Supabase Dashboard > SQL Editor > New Query > paste this > Run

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
