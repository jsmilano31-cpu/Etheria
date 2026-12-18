-- ============================================================================
-- ETHERIA — Initial Persistence Schema & Row Level Security
-- Target: Supabase PostgreSQL 15+
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Player Profiles (owned 1:1 by auth.users)
create table if not exists public.player_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_key text not null default 'explorerA',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Game Save Slots (unique per user_id + slot_number)
create table if not exists public.game_saves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slot_number integer not null default 1 check (slot_number >= 1 and slot_number <= 3),
  save_name text not null default 'Traveler''s Journey',
  current_region_id text not null default 'region.nexus',
  spawn_state jsonb not null default '{"position":[0,1.4,16],"rotation":3.14159}'::jsonb,
  game_state jsonb not null default '{}'::jsonb,
  save_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint game_saves_user_slot_unique unique (user_id, slot_number)
);

-- 3. Player Discoveries (idempotent per save_id + discovery_id)
create table if not exists public.player_discoveries (
  id uuid primary key default gen_random_uuid(),
  save_id uuid not null references public.game_saves(id) on delete cascade,
  discovery_id text not null,
  discovery_type text not null check (discovery_type in ('location', 'creature', 'artifact', 'lore', 'secret', 'mechanism')),
  region_id text not null,
  discovered_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  constraint player_discoveries_save_discovery_unique unique (save_id, discovery_id)
);

-- 4. Player Artifacts (idempotent per save_id + artifact_id)
create table if not exists public.player_artifacts (
  id uuid primary key default gen_random_uuid(),
  save_id uuid not null references public.game_saves(id) on delete cascade,
  artifact_id text not null,
  collected_at timestamptz not null default now(),
  state jsonb not null default '{}'::jsonb,
  constraint player_artifacts_save_artifact_unique unique (save_id, artifact_id)
);

-- 5. Player Region Mutable States (idempotent per save_id + region_id)
create table if not exists public.player_region_states (
  id uuid primary key default gen_random_uuid(),
  save_id uuid not null references public.game_saves(id) on delete cascade,
  region_id text not null,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint player_region_states_save_region_unique unique (save_id, region_id)
);

-- Performance indexes
create index if not exists idx_game_saves_user_id on public.game_saves(user_id);
create index if not exists idx_player_discoveries_save_id on public.player_discoveries(save_id);
create index if not exists idx_player_artifacts_save_id on public.player_artifacts(save_id);
create index if not exists idx_player_region_states_save_id on public.player_region_states(save_id);

-- ============================================================================
-- Row Level Security (RLS)
-- Strictly restricts every player-owned record to auth.uid().
-- ============================================================================

alter table public.player_profiles enable row level security;
alter table public.game_saves enable row level security;
alter table public.player_discoveries enable row level security;
alter table public.player_artifacts enable row level security;
alter table public.player_region_states enable row level security;

-- player_profiles policies
create policy "Users can view own profile"
  on public.player_profiles for select
  using (id = auth.uid());

create policy "Users can insert own profile"
  on public.player_profiles for insert
  with check (id = auth.uid());

create policy "Users can update own profile"
  on public.player_profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "Users can delete own profile"
  on public.player_profiles for delete
  using (id = auth.uid());

-- game_saves policies
create policy "Users can view own saves"
  on public.game_saves for select
  using (user_id = auth.uid());

create policy "Users can insert own saves"
  on public.game_saves for insert
  with check (user_id = auth.uid());

create policy "Users can update own saves"
  on public.game_saves for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "Users can delete own saves"
  on public.game_saves for delete
  using (user_id = auth.uid());

-- player_discoveries policies
create policy "Users can view own discoveries"
  on public.player_discoveries for select
  using (
    exists (
      select 1 from public.game_saves s
      where s.id = player_discoveries.save_id and s.user_id = auth.uid()
    )
  );

create policy "Users can insert own discoveries"
  on public.player_discoveries for insert
  with check (
    exists (
      select 1 from public.game_saves s
      where s.id = player_discoveries.save_id and s.user_id = auth.uid()
    )
  );

create policy "Users can update own discoveries"
  on public.player_discoveries for update
  using (
    exists (
      select 1 from public.game_saves s
      where s.id = player_discoveries.save_id and s.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.game_saves s
      where s.id = player_discoveries.save_id and s.user_id = auth.uid()
    )
  );

create policy "Users can delete own discoveries"
  on public.player_discoveries for delete
  using (
    exists (
      select 1 from public.game_saves s
      where s.id = player_discoveries.save_id and s.user_id = auth.uid()
    )
  );

-- player_artifacts policies
create policy "Users can view own artifacts"
  on public.player_artifacts for select
  using (
    exists (
      select 1 from public.game_saves s
      where s.id = player_artifacts.save_id and s.user_id = auth.uid()
    )
  );

create policy "Users can insert own artifacts"
  on public.player_artifacts for insert
  with check (
    exists (
      select 1 from public.game_saves s
      where s.id = player_artifacts.save_id and s.user_id = auth.uid()
    )
  );

create policy "Users can update own artifacts"
  on public.player_artifacts for update
  using (
    exists (
      select 1 from public.game_saves s
      where s.id = player_artifacts.save_id and s.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.game_saves s
      where s.id = player_artifacts.save_id and s.user_id = auth.uid()
    )
  );

create policy "Users can delete own artifacts"
  on public.player_artifacts for delete
  using (
    exists (
      select 1 from public.game_saves s
      where s.id = player_artifacts.save_id and s.user_id = auth.uid()
    )
  );

-- player_region_states policies
create policy "Users can view own region states"
  on public.player_region_states for select
  using (
    exists (
      select 1 from public.game_saves s
      where s.id = player_region_states.save_id and s.user_id = auth.uid()
    )
  );

create policy "Users can insert own region states"
  on public.player_region_states for insert
  with check (
    exists (
      select 1 from public.game_saves s
      where s.id = player_region_states.save_id and s.user_id = auth.uid()
    )
  );

create policy "Users can update own region states"
  on public.player_region_states for update
  using (
    exists (
      select 1 from public.game_saves s
      where s.id = player_region_states.save_id and s.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.game_saves s
      where s.id = player_region_states.save_id and s.user_id = auth.uid()
    )
  );

create policy "Users can delete own region states"
  on public.player_region_states for delete
  using (
    exists (
      select 1 from public.game_saves s
      where s.id = player_region_states.save_id and s.user_id = auth.uid()
    )
  );
