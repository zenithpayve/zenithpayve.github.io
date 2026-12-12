create table if not exists public.store_config (
  id text primary key check (id = 'main'),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.store_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.store_config enable row level security;
alter table public.store_admins enable row level security;

grant select on public.store_config to anon, authenticated;
grant insert, update on public.store_config to authenticated;
grant select on public.store_admins to authenticated;

drop policy if exists "Anyone can read store config" on public.store_config;
create policy "Anyone can read store config"
  on public.store_config for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage store config" on public.store_config;
create policy "Admins can manage store config"
  on public.store_config for all
  to authenticated
  using (
    exists (
      select 1
      from public.store_admins
      where user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.store_admins
      where user_id = auth.uid()
    )
  );

drop policy if exists "Admins can read their own access" on public.store_admins;
create policy "Admins can read their own access"
  on public.store_admins for select
  to authenticated
  using (user_id = auth.uid());

-- After signing in with the authorized GitHub account, add its Supabase user ID:
-- insert into public.store_admins (user_id) values ('SUPABASE_AUTH_USER_UUID');
