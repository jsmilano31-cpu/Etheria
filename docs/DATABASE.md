# ETHERIA — Database & Persistence Architecture

Primary migration: `supabase/migrations/20261219000001_initial_etheria_schema.sql`

## Implemented Tables (PostgreSQL + RLS)

- `player_profiles` (`id`, `display_name`, `avatar_key`, timestamps)
- `game_saves` (`id`, `user_id`, `slot_number`, `save_name`, `current_region_id`, `spawn_state`, `game_state`, `save_version`, timestamps; unique `(user_id, slot_number)`)
- `player_discoveries` (`id`, `save_id`, `discovery_id`, `discovery_type`, `region_id`, `discovered_at`, `metadata`; unique `(save_id, discovery_id)`)
- `player_artifacts` (`id`, `save_id`, `artifact_id`, `collected_at`, `state`; unique `(save_id, artifact_id)`)
- `player_region_states` (`id`, `save_id`, `region_id`, `state`, `updated_at`; unique `(save_id, region_id)`)

## Security & Reliability

- Row Level Security (`ENABLE ROW LEVEL SECURITY`) is enabled on all five tables, with `SELECT`/`INSERT`/`UPDATE`/`DELETE` policies strictly checking `auth.uid()`.
- `SUPABASE_SERVICE_ROLE_KEY` is never exposed to browser bundles (`getServerEnv()` throws immediately in browser runtimes).
- `SaveService` validates payloads with Zod (`src/services/save/saveSchema.ts`), runs save version migrations, guards against stale timestamp overwrites, saves locally first for offline-safe Guest play, and queues exponential-backoff retries if cloud sync experiences transient network errors.
