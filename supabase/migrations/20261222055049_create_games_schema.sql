/*
# Lakhs of Games - core multiplayer schema

1. New Tables
- `profiles` - player identity/stats keyed by the browser player token the app generates.
  Columns: id (text pk = player token), nickname, avatar, xp, coins, wins, losses, draws,
  games_played, current_streak, best_streak, last_active_date, created_at.
- `rooms` - one row per multiplayer room. Columns: id (uuid), code (6-char unique), game_id,
  status ('waiting'|'playing'|'finished'), max_players, host_player_id, state (jsonb),
  version (int), created_at, updated_at.
- `room_players` - players seated in a room. Columns: id, room_id, player_id (token),
  nickname, avatar, seat (int), status ('joined'|'ready'|'left'), last_seen, joined_at.
  Unique (room_id, player_id).
- `matches` - finished match results. Columns: id, room_id, game_id, players (jsonb),
  winners (jsonb), created_at.
- `match_players` - one row per player per finished match, for leaderboards/stats.
  Columns: id, match_id, room_id, game_id, player_id, nickname, result, xp_awarded,
  coins_awarded, created_at.
- `daily_challenges` - platform-wide daily challenge definitions. Columns: id, day (date
  unique), game_id, description, reward_xp, reward_coins.
- `challenge_completions` - player completions of daily challenges. Columns: id,
  challenge_id, player_id, completed_at. Unique (challenge_id, player_id).

2. Security
- RLS enabled on every table.
- This app uses browser player tokens (no Supabase auth sign-in), so all policies target
  `anon, authenticated`. All game data is intentionally shared: players must see rooms,
  opponents, and leaderboards. Writes are limited to the verbs the app uses.
- Grants: only the privileges the app uses, for anon + authenticated; service_role full.

3. Notes
- Realtime: rooms, room_players, matches added to supabase_realtime publication.
- rooms.version increments on each state write; clients use it to ignore stale writes.
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id text PRIMARY KEY,
  nickname text NOT NULL,
  avatar text NOT NULL DEFAULT 'rocket',
  xp integer NOT NULL DEFAULT 0,
  coins integer NOT NULL DEFAULT 0,
  wins integer NOT NULL DEFAULT 0,
  losses integer NOT NULL DEFAULT 0,
  draws integer NOT NULL DEFAULT 0,
  games_played integer NOT NULL DEFAULT 0,
  current_streak integer NOT NULL DEFAULT 0,
  best_streak integer NOT NULL DEFAULT 0,
  last_active_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.profiles TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO service_role;

DROP POLICY IF EXISTS "profiles_select_all" ON public.profiles;
CREATE POLICY "profiles_select_all" ON public.profiles
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "profiles_insert_any" ON public.profiles;
CREATE POLICY "profiles_insert_any" ON public.profiles
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "profiles_update_any" ON public.profiles;
CREATE POLICY "profiles_update_any" ON public.profiles
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  game_id text NOT NULL,
  status text NOT NULL DEFAULT 'waiting',
  max_players integer NOT NULL DEFAULT 2,
  host_player_id text NOT NULL,
  state jsonb NOT NULL DEFAULT '{}'::jsonb,
  version integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.rooms TO anon, authenticated;
GRANT ALL ON public.rooms TO service_role;

DROP POLICY IF EXISTS "rooms_select_all" ON public.rooms;
CREATE POLICY "rooms_select_all" ON public.rooms
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "rooms_insert_any" ON public.rooms;
CREATE POLICY "rooms_insert_any" ON public.rooms
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "rooms_update_any" ON public.rooms;
CREATE POLICY "rooms_update_any" ON public.rooms
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.room_players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  player_id text NOT NULL,
  nickname text NOT NULL,
  avatar text NOT NULL DEFAULT 'rocket',
  seat integer NOT NULL,
  status text NOT NULL DEFAULT 'joined',
  last_seen timestamptz NOT NULL DEFAULT now(),
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (room_id, player_id)
);

ALTER TABLE public.room_players ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.room_players TO anon, authenticated;
GRANT ALL ON public.room_players TO service_role;

DROP POLICY IF EXISTS "room_players_select_all" ON public.room_players;
CREATE POLICY "room_players_select_all" ON public.room_players
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "room_players_insert_any" ON public.room_players;
CREATE POLICY "room_players_insert_any" ON public.room_players
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "room_players_update_any" ON public.room_players;
CREATE POLICY "room_players_update_any" ON public.room_players
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "room_players_delete_any" ON public.room_players;
CREATE POLICY "room_players_delete_any" ON public.room_players
FOR DELETE TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS public.matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid REFERENCES public.rooms(id) ON DELETE SET NULL,
  game_id text NOT NULL,
  players jsonb NOT NULL DEFAULT '[]'::jsonb,
  winners jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.matches TO anon, authenticated;
GRANT ALL ON public.matches TO service_role;

DROP POLICY IF EXISTS "matches_select_all" ON public.matches;
CREATE POLICY "matches_select_all" ON public.matches
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "matches_insert_any" ON public.matches;
CREATE POLICY "matches_insert_any" ON public.matches
FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.match_players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  room_id uuid REFERENCES public.rooms(id) ON DELETE SET NULL,
  game_id text NOT NULL,
  player_id text NOT NULL,
  nickname text NOT NULL,
  result text NOT NULL,
  xp_awarded integer NOT NULL DEFAULT 0,
  coins_awarded integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.match_players ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.match_players TO anon, authenticated;
GRANT ALL ON public.match_players TO service_role;

DROP POLICY IF EXISTS "match_players_select_all" ON public.match_players;
CREATE POLICY "match_players_select_all" ON public.match_players
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "match_players_insert_any" ON public.match_players;
CREATE POLICY "match_players_insert_any" ON public.match_players
FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.daily_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day date NOT NULL UNIQUE,
  game_id text NOT NULL,
  description text NOT NULL,
  reward_xp integer NOT NULL DEFAULT 50,
  reward_coins integer NOT NULL DEFAULT 25
);

ALTER TABLE public.daily_challenges ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.daily_challenges TO anon, authenticated;
GRANT ALL ON public.daily_challenges TO service_role;

DROP POLICY IF EXISTS "daily_challenges_select_all" ON public.daily_challenges;
CREATE POLICY "daily_challenges_select_all" ON public.daily_challenges
FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS public.challenge_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id uuid NOT NULL REFERENCES public.daily_challenges(id) ON DELETE CASCADE,
  player_id text NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (challenge_id, player_id)
);

ALTER TABLE public.challenge_completions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.challenge_completions TO anon, authenticated;
GRANT ALL ON public.challenge_completions TO service_role;

DROP POLICY IF EXISTS "challenge_completions_select_all" ON public.challenge_completions;
CREATE POLICY "challenge_completions_select_all" ON public.challenge_completions
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "challenge_completions_insert_any" ON public.challenge_completions;
CREATE POLICY "challenge_completions_insert_any" ON public.challenge_completions
FOR INSERT TO anon, authenticated WITH CHECK (true);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public' AND tablename = 'rooms'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.rooms;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public' AND tablename = 'room_players'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.room_players;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public' AND tablename = 'matches'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_rooms_code ON public.rooms (code);
CREATE INDEX IF NOT EXISTS idx_room_players_room ON public.room_players (room_id);
CREATE INDEX IF NOT EXISTS idx_match_players_player ON public.match_players (player_id, created_at DESC);
