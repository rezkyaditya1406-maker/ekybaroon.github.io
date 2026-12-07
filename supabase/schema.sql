-- Jalankan seluruh SQL ini di Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer
set search_path = public
as $$ select exists(select 1 from public.admin_users where user_id = auth.uid()); $$;

create table if not exists public.profiles (
  id text primary key default 'main',
  full_name text not null default 'Rezky Aditya',
  brand_name text not null default 'Eky Baroon',
  headline text,
  bio text,
  avatar_url text,
  updated_at timestamptz default now()
);
insert into public.profiles (id) values ('main') on conflict (id) do nothing;

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text,
  category text,
  issue_date date,
  credential_number text,
  description text,
  image_url text,
  file_url text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  content text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.profiles enable row level security;
alter table public.certificates enable row level security;
alter table public.messages enable row level security;

create policy "admins read admin list" on public.admin_users for select to authenticated using (public.is_admin());
create policy "public read profile" on public.profiles for select to anon, authenticated using (true);
create policy "admins insert profile" on public.profiles for insert to authenticated with check (public.is_admin());
create policy "admins update profile" on public.profiles for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public read published certificates" on public.certificates for select to anon, authenticated using (published = true or public.is_admin());
create policy "admins insert certificates" on public.certificates for insert to authenticated with check (public.is_admin());
create policy "admins update certificates" on public.certificates for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins delete certificates" on public.certificates for delete to authenticated using (public.is_admin());
create policy "visitors send messages" on public.messages for insert to anon, authenticated with check (length(trim(name)) > 0 and length(trim(email)) > 3 and length(trim(content)) > 0);
create policy "admins read messages" on public.messages for select to authenticated using (public.is_admin());
create policy "admins update messages" on public.messages for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins delete messages" on public.messages for delete to authenticated using (public.is_admin());

grant select on public.admin_users to authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant select on public.certificates to anon, authenticated;
grant insert, update, delete on public.certificates to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;

-- Storage bucket untuk foto dan dokumen portfolio.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio','portfolio',true,10485760,array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;

create policy "public view portfolio files" on storage.objects for select using (bucket_id = 'portfolio');
create policy "admins upload portfolio files" on storage.objects for insert to authenticated with check (bucket_id = 'portfolio' and public.is_admin());
create policy "admins update portfolio files" on storage.objects for update to authenticated using (bucket_id = 'portfolio' and public.is_admin()) with check (bucket_id = 'portfolio' and public.is_admin());
create policy "admins delete portfolio files" on storage.objects for delete to authenticated using (bucket_id = 'portfolio' and public.is_admin());

-- Setelah membuat akun admin di Authentication > Users, ambil UUID user tersebut:
-- insert into public.admin_users(user_id) values ('PASTE-AUTH-USER-UUID-HERE');
