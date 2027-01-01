-- Jalankan di SQL Editor untuk database yang sudah ada, sebelum deploy frontend.
-- Tamu lama otomatis mendapat nilai 'biasa'. Data dan kebijakan RLS tetap dipertahankan.
begin;
alter table public.guests
  add column if not exists guest_type text not null default 'biasa'
  check (guest_type in ('biasa', 'vip'));
notify pgrst, 'reload schema';
commit;
