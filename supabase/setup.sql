create table if not exists public.app_state (
  id text primary key check (id = 'main'),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.app_state enable row level security;
alter table public.app_admins enable row level security;

grant select on public.app_state to anon, authenticated;
grant insert, update on public.app_state to authenticated;

create or replace function public.is_app_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.app_admins
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_app_admin() from public;
grant execute on function public.is_app_admin() to anon, authenticated;

drop policy if exists "Anyone can read pharmacy state" on public.app_state;
create policy "Anyone can read pharmacy state"
  on public.app_state for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert pharmacy state" on public.app_state;
create policy "Admins can insert pharmacy state"
  on public.app_state for insert
  to authenticated
  with check (public.is_app_admin());

drop policy if exists "Admins can update pharmacy state" on public.app_state;
create policy "Admins can update pharmacy state"
  on public.app_state for update
  to authenticated
  using (public.is_app_admin())
  with check (public.is_app_admin());

insert into storage.buckets (id, name, public)
values ('site-assets', 'site-assets', true)
on conflict (id) do update set public = true;

drop policy if exists "Anyone can view pharmacy images" on storage.objects;
create policy "Anyone can view pharmacy images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'site-assets');

drop policy if exists "Admins can upload pharmacy images" on storage.objects;
create policy "Admins can upload pharmacy images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'site-assets' and public.is_app_admin());

drop policy if exists "Admins can replace pharmacy images" on storage.objects;
create policy "Admins can replace pharmacy images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'site-assets' and public.is_app_admin())
  with check (bucket_id = 'site-assets' and public.is_app_admin());

drop policy if exists "Admins can delete pharmacy images" on storage.objects;
create policy "Admins can delete pharmacy images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'site-assets' and public.is_app_admin());
