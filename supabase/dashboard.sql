-- Jalankan setelah schema.sql. Menambahkan konten bersama, transaksi pribadi,
-- dan pemulihan backup atomik untuk Admin Dashboard.

create table if not exists public.site_content (
  id text primary key default 'main',
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.site_content (id, payload)
values ('main', '{}'::jsonb)
on conflict (id) do nothing;

create table if not exists public.finance_transactions (
  id uuid primary key default gen_random_uuid(),
  transaction_date date not null,
  title text not null,
  category text not null default 'Lainnya',
  kind text not null check (kind in ('income', 'expense')),
  amount numeric(16, 2) not null check (amount > 0),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.finance_transactions
  alter column amount type numeric(16, 2);

create index if not exists finance_transactions_date_idx
  on public.finance_transactions (transaction_date desc);

alter table public.site_content enable row level security;
alter table public.finance_transactions enable row level security;

drop policy if exists "public read site content" on public.site_content;
create policy "public read site content"
  on public.site_content for select to anon, authenticated
  using (true);

drop policy if exists "admins manage site content" on public.site_content;
create policy "admins manage site content"
  on public.site_content for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins manage finance transactions" on public.finance_transactions;
create policy "admins manage finance transactions"
  on public.finance_transactions for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins insert profile" on public.profiles;
create policy "admins insert profile"
  on public.profiles for insert to authenticated
  with check (public.is_admin());

drop policy if exists "admins update profile" on public.profiles;
create policy "admins update profile"
  on public.profiles for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select on public.site_content to anon;
grant select, insert, update, delete on public.site_content to authenticated;
grant select, insert, update, delete on public.finance_transactions to authenticated;
grant select on public.admin_users to authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant select on public.certificates to anon, authenticated;
grant insert, update, delete on public.certificates to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;

create or replace function public.restore_admin_backup(p_backup jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  item jsonb;
begin
  if not public.is_admin() then
    raise exception 'Admin access required' using errcode = '42501';
  end if;

  if coalesce(p_backup->>'format', '') <> 'eky-baroon-admin-backup'
     or coalesce(jsonb_typeof(p_backup->'profile'), '') <> 'object'
     or coalesce(jsonb_typeof(p_backup->'content'), '') <> 'object'
     or coalesce(jsonb_typeof(p_backup->'certificates'), '') <> 'array'
     or coalesce(jsonb_typeof(p_backup->'finance_transactions'), '') <> 'array'
     or coalesce(jsonb_typeof(p_backup->'messages'), '') <> 'array' then
    raise exception 'Backup format is invalid' using errcode = '22023';
  end if;

  insert into public.profiles (id, full_name, brand_name, headline, bio, avatar_url, updated_at)
  values (
    'main',
    coalesce(nullif(p_backup #>> '{profile,full_name}', ''), 'Rezky Aditya'),
    coalesce(nullif(p_backup #>> '{profile,brand_name}', ''), 'Eky Baroon'),
    p_backup #>> '{profile,headline}',
    p_backup #>> '{profile,bio}',
    p_backup #>> '{profile,avatar_url}',
    now()
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    brand_name = excluded.brand_name,
    headline = excluded.headline,
    bio = excluded.bio,
    avatar_url = excluded.avatar_url,
    updated_at = now();

  insert into public.site_content (id, payload, updated_at)
  values ('main', p_backup->'content', now())
  on conflict (id) do update set
    payload = excluded.payload,
    updated_at = now();

  delete from public.certificates;
  for item in select value from jsonb_array_elements(p_backup->'certificates')
  loop
    insert into public.certificates (
      id, title, issuer, category, issue_date, credential_number,
      description, image_url, file_url, published, sort_order, created_at
    )
    values (
      coalesce(nullif(item->>'id', '')::uuid, gen_random_uuid()),
      coalesce(item->>'title', ''),
      item->>'issuer',
      item->>'category',
      nullif(item->>'issue_date', '')::date,
      item->>'credential_number',
      item->>'description',
      item->>'image_url',
      item->>'file_url',
      coalesce((item->>'published')::boolean, false),
      coalesce((item->>'sort_order')::integer, 0),
      coalesce((item->>'created_at')::timestamptz, now())
    );
  end loop;

  delete from public.finance_transactions;
  for item in select value from jsonb_array_elements(p_backup->'finance_transactions')
  loop
    insert into public.finance_transactions (
      id, transaction_date, title, category, kind, amount, created_by, created_at
    )
    values (
      coalesce(nullif(item->>'id', '')::uuid, gen_random_uuid()),
      (item->>'transaction_date')::date,
      coalesce(item->>'title', ''),
      coalesce(nullif(item->>'category', ''), 'Lainnya'),
      item->>'kind',
      (item->>'amount')::numeric,
      auth.uid(),
      coalesce((item->>'created_at')::timestamptz, now())
    );
  end loop;

  delete from public.messages;
  for item in select value from jsonb_array_elements(p_backup->'messages')
  loop
    insert into public.messages (id, name, email, subject, content, is_read, created_at)
    values (
      coalesce(nullif(item->>'id', '')::uuid, gen_random_uuid()),
      coalesce(item->>'name', ''),
      coalesce(item->>'email', ''),
      item->>'subject',
      coalesce(item->>'content', ''),
      coalesce((item->>'is_read')::boolean, false),
      coalesce((item->>'created_at')::timestamptz, now())
    );
  end loop;
end;
$$;

revoke all on function public.restore_admin_backup(jsonb) from public, anon;
grant execute on function public.restore_admin_backup(jsonb) to authenticated;
