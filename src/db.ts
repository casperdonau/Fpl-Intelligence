import pg from "pg";

const { Pool } = pg;
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 8,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000
});

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_version (
      version INTEGER PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS teams (
      team_id INTEGER PRIMARY KEY, name TEXT NOT NULL, short_name TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL
    );
    CREATE TABLE IF NOT EXISTS players (
      fpl_id INTEGER PRIMARY KEY, first_name TEXT NOT NULL, second_name TEXT NOT NULL,
      web_name TEXT NOT NULL, team_id INTEGER NOT NULL, club TEXT NOT NULL,
      club_norm TEXT NOT NULL, element_type INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'a',
      news TEXT NOT NULL DEFAULT '', chance_of_playing_next_round INTEGER,
      updated_at TIMESTAMPTZ NOT NULL
    );
    CREATE TABLE IF NOT EXISTS injuries (
      id BIGSERIAL PRIMARY KEY, match_key TEXT NOT NULL, player_name TEXT NOT NULL,
      player_name_norm TEXT NOT NULL, club TEXT NOT NULL, club_norm TEXT NOT NULL,
      injury_type TEXT NOT NULL, injury_norm TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('out','doubt')),
      expected_return TEXT, source TEXT NOT NULL, source_url TEXT,
      first_seen TIMESTAMPTZ NOT NULL, last_seen TIMESTAMPTZ NOT NULL,
      raw_payload TEXT NOT NULL DEFAULT '{}', is_active BOOLEAN NOT NULL DEFAULT TRUE,
      evidence_grade TEXT NOT NULL DEFAULT 'C',
      independent_group TEXT NOT NULL DEFAULT 'unknown',
      claim_type TEXT NOT NULL DEFAULT 'availability',
      source_published_at TIMESTAMPTZ,
      expires_at TIMESTAMPTZ,
      is_admin_only BOOLEAN NOT NULL DEFAULT FALSE,
      UNIQUE(match_key, source)
    );
    CREATE INDEX IF NOT EXISTS idx_injuries_active ON injuries(is_active, match_key);
    CREATE INDEX IF NOT EXISTS idx_injuries_last_seen ON injuries(last_seen DESC);
    CREATE INDEX IF NOT EXISTS idx_injuries_player ON injuries(match_key, last_seen DESC);

    CREATE TABLE IF NOT EXISTS injury_events (
      id BIGSERIAL PRIMARY KEY, match_key TEXT NOT NULL, player_name TEXT NOT NULL,
      club TEXT NOT NULL, event_type TEXT NOT NULL, old_status TEXT, new_status TEXT,
      old_injury_type TEXT, new_injury_type TEXT, expected_return TEXT,
      source TEXT NOT NULL, source_url TEXT, observed_at TIMESTAMPTZ NOT NULL,
      raw_payload TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_events_match_key ON injury_events(match_key, observed_at DESC);

    CREATE TABLE IF NOT EXISTS source_cache (
      cache_key TEXT PRIMARY KEY, url TEXT NOT NULL, fetched_at TIMESTAMPTZ NOT NULL,
      status_code INTEGER NOT NULL, content_type TEXT, etag TEXT, last_modified TEXT, body TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS source_state (
      source TEXT PRIMARY KEY, last_attempt_at TIMESTAMPTZ, last_success_at TIMESTAMPTZ,
      last_error TEXT, items_count INTEGER NOT NULL DEFAULT 0,
      last_http_status INTEGER, duration_ms INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS context_cache (
      cache_key TEXT PRIMARY KEY, updated_at TIMESTAMPTZ NOT NULL, payload TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS context_news (
      url TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL,
      published_at TIMESTAMPTZ, source_key TEXT NOT NULL, source_label TEXT NOT NULL,
      category TEXT NOT NULL, player_ids TEXT NOT NULL, team_ids TEXT NOT NULL,
      confidence TEXT NOT NULL, rationale TEXT NOT NULL,
      auto_rotation_pct INTEGER NOT NULL DEFAULT 0, auto_xp REAL NOT NULL DEFAULT 0,
      fetched_at TIMESTAMPTZ NOT NULL,
      evidence_grade TEXT NOT NULL DEFAULT 'C',
      independent_group TEXT NOT NULL DEFAULT 'unknown',
      source_type TEXT NOT NULL DEFAULT 'aggregator',
      expires_at TIMESTAMPTZ
    );
    CREATE INDEX IF NOT EXISTS idx_context_news_pub ON context_news(published_at DESC);
    CREATE INDEX IF NOT EXISTS idx_context_news_expiry ON context_news(expires_at);
    CREATE TABLE IF NOT EXISTS context_source_state (
      source_key TEXT PRIMARY KEY, source_label TEXT NOT NULL, last_attempt_at TIMESTAMPTZ,
      last_success_at TIMESTAMPTZ, last_error TEXT, item_count INTEGER NOT NULL DEFAULT 0,
      http_status INTEGER, duration_ms INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS context_watch (
      player_id INTEGER PRIMARY KEY, last_requested TIMESTAMPTZ NOT NULL
    );
    CREATE TABLE IF NOT EXISTS player_history_cache (
      player_id INTEGER PRIMARY KEY, fetched_at TIMESTAMPTZ NOT NULL, payload TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS source_evidence (
      id BIGSERIAL PRIMARY KEY, player_id INTEGER, player_name TEXT NOT NULL,
      club TEXT, claim TEXT NOT NULL, claim_type TEXT NOT NULL,
      source_key TEXT NOT NULL, source_label TEXT NOT NULL, source_url TEXT NOT NULL,
      source_type TEXT NOT NULL, independent_group TEXT NOT NULL,
      evidence_grade TEXT NOT NULL CHECK(evidence_grade IN ('A','B','C','D')),
      published_at TIMESTAMPTZ, fetched_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      expires_at TIMESTAMPTZ, raw_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
      supersedes_id BIGINT, is_superseded BOOLEAN NOT NULL DEFAULT FALSE
    );
    CREATE INDEX IF NOT EXISTS idx_source_evidence_player ON source_evidence(player_id, fetched_at DESC);
    CREATE INDEX IF NOT EXISTS idx_source_evidence_source ON source_evidence(source_key, fetched_at DESC);
    CREATE UNIQUE INDEX IF NOT EXISTS uq_source_evidence_claim ON source_evidence(source_url, player_id, claim_type);

    ALTER TABLE injuries ADD COLUMN IF NOT EXISTS evidence_grade TEXT NOT NULL DEFAULT 'C';
    ALTER TABLE injuries ADD COLUMN IF NOT EXISTS independent_group TEXT NOT NULL DEFAULT 'unknown';
    ALTER TABLE injuries ADD COLUMN IF NOT EXISTS claim_type TEXT NOT NULL DEFAULT 'availability';
    ALTER TABLE injuries ADD COLUMN IF NOT EXISTS source_published_at TIMESTAMPTZ;
    ALTER TABLE injuries ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;
    ALTER TABLE injuries ADD COLUMN IF NOT EXISTS is_admin_only BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE context_news ADD COLUMN IF NOT EXISTS evidence_grade TEXT NOT NULL DEFAULT 'C';
    ALTER TABLE context_news ADD COLUMN IF NOT EXISTS independent_group TEXT NOT NULL DEFAULT 'unknown';
    ALTER TABLE context_news ADD COLUMN IF NOT EXISTS source_type TEXT NOT NULL DEFAULT 'aggregator';
    ALTER TABLE context_news ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;

    INSERT INTO schema_version(version) VALUES (1) ON CONFLICT DO NOTHING;
  `);
}

export async function closeDb() {
  await pool.end();
}
