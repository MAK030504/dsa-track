DO $$ BEGIN
  CREATE TYPE difficulty AS ENUM ('easy', 'medium', 'hard', 'unknown');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE TYPE registration_status AS ENUM ('pending', 'approved', 'rejected', 'suspended');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE TYPE sync_status AS ENUM ('running', 'success', 'error');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  display_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  github_username TEXT NOT NULL,
  repository_url TEXT NOT NULL,
  experience_level TEXT NOT NULL,
  registration_status registration_status NOT NULL DEFAULT 'pending',
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS problems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_problem_id TEXT,
  problem_slug TEXT NOT NULL UNIQUE,
  problem_name TEXT NOT NULL,
  difficulty difficulty NOT NULL,
  points INTEGER NOT NULL,
  source TEXT NOT NULL DEFAULT 'neetcode'
);

CREATE TABLE IF NOT EXISTS participant_problems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  problem_id UUID NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
  repository_path TEXT NOT NULL,
  first_detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  scoring_status TEXT NOT NULL DEFAULT 'counted',
  UNIQUE (participant_id, problem_id)
);

CREATE TABLE IF NOT EXISTS sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID REFERENCES participants(id) ON DELETE SET NULL,
  repository_url TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  status sync_status NOT NULL DEFAULT 'running',
  problems_discovered INTEGER NOT NULL DEFAULT 0,
  error_message TEXT
);

CREATE TABLE IF NOT EXISTS score_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  total_points INTEGER NOT NULL,
  total_problems INTEGER NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sync_metadata (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  last_global_sync_at TIMESTAMPTZ,
  last_global_sync_status TEXT
);

CREATE INDEX IF NOT EXISTS idx_participant_problems_participant ON participant_problems(participant_id);
CREATE INDEX IF NOT EXISTS idx_participants_status ON participants(registration_status);