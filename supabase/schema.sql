-- Zirak Khan: one saved game per player. Run once in Supabase → SQL Editor.
create table if not exists public.zirak_saves (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb       not null,
  updated_at timestamptz not null default now()
);

alter table public.zirak_saves enable row level security;

-- Each player reads and writes only their own row.
drop policy if exists "own save: read"   on public.zirak_saves;
drop policy if exists "own save: insert" on public.zirak_saves;
drop policy if exists "own save: update" on public.zirak_saves;
drop policy if exists "own save: delete" on public.zirak_saves;
create policy "own save: read"   on public.zirak_saves for select using (auth.uid() = user_id);
create policy "own save: insert" on public.zirak_saves for insert with check (auth.uid() = user_id);
create policy "own save: update" on public.zirak_saves for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own save: delete" on public.zirak_saves for delete using (auth.uid() = user_id);
