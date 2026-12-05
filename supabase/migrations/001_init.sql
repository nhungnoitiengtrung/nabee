-- Nabee Phase 2 — S22: Core Tables, Row Level Security (RLS) & Anti-Spam RPCs
-- Chạy file này trong Supabase Dashboard -> SQL Editor -> New query -> Run

-- 1. Bảng hồ sơ người chơi & trạng thái thưởng/cài đặt (1 dòng / user)
create table if not exists public.player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  player_id text not null,
  prefs jsonb not null default '{}'::jsonb,
  digestion jsonb not null default '{}'::jsonb,
  rewards jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Bảng tiến độ SRS (tách riêng khỏi hồ sơ để dễ hợp nhất theo từng itemId)
create table if not exists public.player_vocab_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  srs_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. Bảng đo lường ẩn danh D1/D7 (chống spam: chỉ ghi qua RPC, KHÔNG cho insert trực tiếp)
create table if not exists public.daily_metrics (
  install_id text not null,
  metric_date date not null,
  os text not null check (os in ('ios', 'android', 'desktop', 'other')),
  words_done integer not null default 0 check (words_done between 0 and 200),
  content_exhausted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (install_id, metric_date)
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table public.player_profiles enable row level security;
alter table public.player_vocab_progress enable row level security;
alter table public.daily_metrics enable row level security;

-- Người chơi chỉ được đọc/ghi hồ sơ của chính mình
drop policy if exists "Own profile select" on public.player_profiles;
create policy "Own profile select" on public.player_profiles
  for select using (auth.uid() = user_id);

drop policy if exists "Own profile insert" on public.player_profiles;
create policy "Own profile insert" on public.player_profiles
  for insert with check (auth.uid() = user_id);

drop policy if exists "Own profile update" on public.player_profiles;
create policy "Own profile update" on public.player_profiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Own profile delete" on public.player_profiles;
create policy "Own profile delete" on public.player_profiles
  for delete using (auth.uid() = user_id);

-- Người chơi chỉ được đọc/ghi tiến độ SRS của chính mình
drop policy if exists "Own progress select" on public.player_vocab_progress;
create policy "Own progress select" on public.player_vocab_progress
  for select using (auth.uid() = user_id);

drop policy if exists "Own progress insert" on public.player_vocab_progress;
create policy "Own progress insert" on public.player_vocab_progress
  for insert with check (auth.uid() = user_id);

drop policy if exists "Own progress update" on public.player_vocab_progress;
create policy "Own progress update" on public.player_vocab_progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Own progress delete" on public.player_vocab_progress;
create policy "Own progress delete" on public.player_vocab_progress
  for delete using (auth.uid() = user_id);

-- daily_metrics: KHÔNG cấp policy select/insert/update trực tiếp cho anon/authenticated
-- Mọi lượt ghi đều đi qua RPC log_daily_metric bên dưới.

-- ============================================================
-- RPC 1: Ghi sự kiện đo lường ẩn danh D1/D7 (chống spam & kiểm tra ngày ±1)
-- ============================================================
create or replace function public.log_daily_metric(
  p_install_id text,
  p_metric_date date,
  p_os text,
  p_words_done integer,
  p_content_exhausted boolean default false
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_install_id is null or length(p_install_id) < 6 or length(p_install_id) > 64 then
    raise exception 'Invalid install_id';
  end if;

  if p_os not in ('ios', 'android', 'desktop', 'other') then
    raise exception 'Invalid os';
  end if;

  if p_words_done < 0 or p_words_done > 200 then
    raise exception 'Invalid words_done';
  end if;

  -- Chặn ngày giả mạo lệch quá ±1 ngày so với giờ server (UTC)
  if abs(p_metric_date - current_date) > 1 then
    raise exception 'Metric date out of allowed window';
  end if;

  insert into public.daily_metrics (install_id, metric_date, os, words_done, content_exhausted, updated_at)
  values (p_install_id, p_metric_date, p_os, p_words_done, coalesce(p_content_exhausted, false), now())
  on conflict (install_id, metric_date) do update
    set words_done = greatest(public.daily_metrics.words_done, excluded.words_done),
        content_exhausted = public.daily_metrics.content_exhausted or excluded.content_exhausted,
        updated_at = now();
end;
$$;

revoke all on function public.log_daily_metric(text, date, text, integer, boolean) from public;
grant execute on function public.log_daily_metric(text, date, text, integer, boolean) to anon, authenticated;

-- ============================================================
-- RPC 2: Xóa toàn bộ dữ liệu học tập của người dùng đang đăng nhập
-- ============================================================
create or replace function public.delete_my_nabee_data()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  delete from public.player_vocab_progress where user_id = auth.uid();
  delete from public.player_profiles where user_id = auth.uid();
end;
$$;

revoke all on function public.delete_my_nabee_data() from public;
grant execute on function public.delete_my_nabee_data() to authenticated;
