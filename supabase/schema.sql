-- Jalankan sekali melalui Supabase SQL Editor pada project baru.
begin;

create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 150),
  category text not null check (category in ('ayah','ibu','pria','wanita')),
  address text not null default '' check (char_length(address) <= 300),
  phone text not null default '' check (char_length(phone) <= 35),
  delivery_method text not null default 'langsung' check (delivery_method in ('langsung','wa')),
  sent boolean not null default false,
  guest_type text not null default 'biasa' check (guest_type in ('biasa','vip')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists guests_user_created_idx on public.guests (user_id, created_at desc, id);
create or replace function public.set_guests_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists guests_updated_at on public.guests;
create trigger guests_updated_at before update on public.guests
for each row execute function public.set_guests_updated_at();

alter table public.guests enable row level security;
revoke all on public.guests from anon, authenticated;
grant select, insert, update, delete on public.guests to authenticated;
drop policy if exists "guest_select_own" on public.guests;
drop policy if exists "guest_insert_own" on public.guests;
drop policy if exists "guest_update_own" on public.guests;
drop policy if exists "guest_delete_own" on public.guests;
create policy "guest_select_own" on public.guests for select to authenticated
using ((select auth.uid()) = user_id);
create policy "guest_insert_own" on public.guests for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy "guest_update_own" on public.guests for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "guest_delete_own" on public.guests for delete to authenticated
using ((select auth.uid()) = user_id);

commit;
