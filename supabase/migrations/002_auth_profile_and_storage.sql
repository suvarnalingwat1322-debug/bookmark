-- Run after 001_bookmart_schema.sql. Creates a profile automatically for every
-- Supabase Auth registration and the two public image buckets used by BookMart.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.email), new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

insert into storage.buckets (id, name, public)
values ('book-images', 'book-images', true), ('profile-images', 'profile-images', true)
on conflict (id) do nothing;

create policy "Book image owners can delete" on storage.objects for delete
using (bucket_id = 'book-images' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "Profile image owners can delete" on storage.objects for delete
using (bucket_id = 'profile-images' and auth.uid()::text = (storage.foldername(name))[1]);
