-- Fan picks for the fight page: who wins and how it ends. One pick per user per bout,
-- open only while the bout is still scheduled. Everyone can read the totals.
create table if not exists public.fight_picks (
  id uuid primary key default gen_random_uuid(),
  bout_id uuid not null references public.bouts(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  fighter_id uuid references public.fighters(id),
  method text check (method in ('ko','sub','dec')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (bout_id, user_id)
);
create index if not exists fight_picks_bout_idx on public.fight_picks (bout_id);
alter table public.fight_picks enable row level security;
create policy "fight_picks read" on public.fight_picks for select using (true);
create policy "fight_picks insert own" on public.fight_picks for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.bouts b where b.id = bout_id and b.status = 'scheduled'));
create policy "fight_picks update own" on public.fight_picks for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.bouts b where b.id = bout_id and b.status = 'scheduled'));
create policy "fight_picks delete own" on public.fight_picks for delete to authenticated
  using (user_id = (select auth.uid()));

-- Picks stay open for any bout that has not started or been canceled (statuses include 'confirmed').
drop policy "fight_picks insert own" on public.fight_picks;
drop policy "fight_picks update own" on public.fight_picks;
create policy "fight_picks insert own" on public.fight_picks for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.bouts b where b.id = bout_id and b.status not in ('live','completed','cancelled')));
create policy "fight_picks update own" on public.fight_picks for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.bouts b where b.id = bout_id and b.status not in ('live','completed','cancelled')));
