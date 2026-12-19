import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { nowIso, type ServerConfig } from './types.ts'

export function loadEnvFile(envPath: string) {
  if (!fs.existsSync(envPath)) return
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq === -1) continue
    const key = line.slice(0, eq).trim()
    let val = line.slice(eq + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    if (!(key in process.env)) {
      process.env[key] = val
    }
  }
}

export function initDatabase(config: ServerConfig): DatabaseSync {
  fs.mkdirSync(config.dataDir, { recursive: true })
  fs.mkdirSync(path.join(config.dataDir, 'uploads'), { recursive: true })
  fs.mkdirSync(path.join(config.dataDir, 'backups'), { recursive: true })

  const dbPath = path.join(config.dataDir, 'content.db')
  const db = new DatabaseSync(dbPath)
  db.exec('PRAGMA journal_mode = WAL;')
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA busy_timeout = 5000;')

  db.exec(`
    CREATE TABLE IF NOT EXISTS documents (
      id               TEXT PRIMARY KEY,
      type             TEXT NOT NULL,
      slug             TEXT NOT NULL,
      status           TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
      sort             INTEGER NOT NULL DEFAULT 0,
      stage_sort       INTEGER,
      data             TEXT NOT NULL,
      stage_data       TEXT,
      stage_status     TEXT CHECK (stage_status IS NULL OR stage_status IN ('draft', 'staged', 'deleted')),
      stage_updated_at TEXT,
      stage_updated_by TEXT,
      created_at       TEXT NOT NULL,
      updated_at       TEXT NOT NULL,
      updated_by       TEXT,
      UNIQUE (type, slug)
    );
    CREATE INDEX IF NOT EXISTS idx_documents_type_status_sort
      ON documents (type, status, sort, updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_documents_updated
      ON documents (updated_at DESC);

    CREATE TABLE IF NOT EXISTS leads (
      id          TEXT PRIMARY KEY,
      kind        TEXT NOT NULL DEFAULT 'booking',
      status      TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'quoted', 'won', 'closed', 'spam')),
      name        TEXT,
      phone       TEXT,
      email       TEXT,
      company     TEXT,
      service     TEXT,
      project     TEXT,
      location    TEXT,
      message     TEXT,
      payload     TEXT NOT NULL,
      source      TEXT,
      ip_hash     TEXT,
      user_agent  TEXT,
      notes       TEXT,
      created_at  TEXT NOT NULL,
      updated_at  TEXT NOT NULL,
      updated_by  TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_leads_status_created ON leads (status, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_leads_created ON leads (created_at DESC);

    CREATE TABLE IF NOT EXISTS media (
      key          TEXT PRIMARY KEY,
      url          TEXT NOT NULL,
      name         TEXT NOT NULL,
      content_type TEXT NOT NULL,
      size         INTEGER NOT NULL,
      width        INTEGER,
      height       INTEGER,
      alt          TEXT,
      created_at   TEXT NOT NULL,
      created_by   TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_media_created ON media (created_at DESC);

    CREATE TABLE IF NOT EXISTS settings (
      key         TEXT PRIMARY KEY,
      value       TEXT NOT NULL,
      stage_value TEXT,
      updated_at  TEXT NOT NULL,
      updated_by  TEXT
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id            TEXT PRIMARY KEY,
      actor         TEXT NOT NULL,
      action        TEXT NOT NULL,
      resource_type TEXT,
      resource_id   TEXT,
      detail        TEXT,
      ip_hash       TEXT,
      created_at    TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log (created_at DESC);

    CREATE TABLE IF NOT EXISTS rate_limits (
      key          TEXT PRIMARY KEY,
      count        INTEGER NOT NULL DEFAULT 0,
      window_start INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      session_key  TEXT PRIMARY KEY,
      email        TEXT NOT NULL,
      ip_key       TEXT NOT NULL,
      created_at   TEXT NOT NULL,
      last_seen_at TEXT NOT NULL,
      telegram_id  TEXT,
      username     TEXT,
      phone_number TEXT,
      display_name TEXT,
      avatar_url   TEXT,
      expires_at   TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_admin_sessions_seen ON admin_sessions (last_seen_at DESC);

    CREATE TABLE IF NOT EXISTS oauth_states (
      state         TEXT PRIMARY KEY,
      code_verifier TEXT NOT NULL,
      nonce         TEXT NOT NULL,
      redirect_to   TEXT NOT NULL,
      expires_at    INTEGER NOT NULL,
      login_phone   TEXT,
      require_phone INTEGER NOT NULL DEFAULT 1,
      expected_telegram_id TEXT,
      popup         INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id           TEXT PRIMARY KEY,
      name         TEXT NOT NULL,
      phone_number TEXT NOT NULL UNIQUE,
      role         TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('owner', 'admin', 'viewer')),
      active       INTEGER NOT NULL DEFAULT 1,
      telegram_id  TEXT,
      username     TEXT,
      created_at   TEXT NOT NULL,
      created_by   TEXT,
      updated_at   TEXT NOT NULL,
      updated_by   TEXT
    );

    CREATE TABLE IF NOT EXISTS admin_phone_links (
      phone_number TEXT PRIMARY KEY,
      telegram_id  TEXT NOT NULL,
      username     TEXT,
      linked_at    TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS meta (
      key        TEXT PRIMARY KEY,
      value      TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    INSERT INTO meta (key, value, updated_at)
    VALUES ('content_version', '1', datetime('now'))
    ON CONFLICT(key) DO NOTHING;

    INSERT INTO meta (key, value, updated_at)
    VALUES ('staging_version', '1', datetime('now'))
    ON CONFLICT(key) DO NOTHING;
  `)

  migrateColumns(db)
  seedIfEmpty(db)
  return db
}

function ensureColumn(db: DatabaseSync, table: string, column: string, definition: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`)
  }
}

function migrateColumns(db: DatabaseSync) {
  ensureColumn(db, 'documents', 'archived_at', 'TEXT')
  ensureColumn(db, 'documents', 'archived_by', 'TEXT')
  ensureColumn(db, 'leads', 'archived_at', 'TEXT')
  ensureColumn(db, 'leads', 'archived_by', 'TEXT')
  ensureColumn(db, 'media', 'archived_at', 'TEXT')
  ensureColumn(db, 'media', 'archived_by', 'TEXT')
  ensureColumn(db, 'media', 'poster_key', 'TEXT')
  ensureColumn(db, 'media', 'poster_url', 'TEXT')
  ensureColumn(db, 'media', 'original_size', 'INTEGER')
  ensureColumn(db, 'admin_sessions', 'telegram_id', 'TEXT')
  ensureColumn(db, 'admin_sessions', 'username', 'TEXT')
  ensureColumn(db, 'admin_sessions', 'phone_number', 'TEXT')
  ensureColumn(db, 'admin_sessions', 'display_name', 'TEXT')
  ensureColumn(db, 'admin_sessions', 'avatar_url', 'TEXT')
  ensureColumn(db, 'admin_sessions', 'expires_at', 'TEXT')
  ensureColumn(db, 'oauth_states', 'login_phone', 'TEXT')
  ensureColumn(db, 'oauth_states', 'require_phone', 'INTEGER NOT NULL DEFAULT 1')
  ensureColumn(db, 'oauth_states', 'expected_telegram_id', 'TEXT')
  ensureColumn(db, 'oauth_states', 'popup', 'INTEGER NOT NULL DEFAULT 0')
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_documents_archived ON documents (archived_at);
    CREATE INDEX IF NOT EXISTS idx_leads_archived ON leads (archived_at);
    CREATE INDEX IF NOT EXISTS idx_media_archived ON media (archived_at);
    -- Retired role: legacy editors now use the Admin role (content editing without role management).
    UPDATE admin_users SET role = 'admin' WHERE role = 'editor';
    UPDATE documents
       SET archived_at = COALESCE(stage_updated_at, updated_at, datetime('now')),
           archived_by = COALESCE(stage_updated_by, updated_by, 'admin'),
           stage_status = NULL
     WHERE archived_at IS NULL AND stage_status = 'deleted';
  `)
}

function seedIfEmpty(db: DatabaseSync) {
  const candidates = [
    path.resolve(process.cwd(), 'seed/content.json'),
    path.resolve(process.cwd(), '../public/content-seed.json'),
  ]
  const seedFile = candidates.find((p) => fs.existsSync(p))
  if (!seedFile) return

  const existingTypes = new Set(
    (db.prepare('SELECT DISTINCT type FROM documents').all() as { type: string }[]).map((r) => r.type),
  )

  try {
    const raw = JSON.parse(fs.readFileSync(seedFile, 'utf8')) as {
      documents?: Array<{ type: string; slug: string; sort?: number; data: Record<string, unknown> }>
    }
    const docs = (raw.documents ?? []).filter((doc) => !existingTypes.has(doc.type))
    if (!docs.length) return
    const now = nowIso()
    const stmt = db.prepare(`
      INSERT INTO documents
        (id, type, slug, status, sort, stage_sort, data, stage_data, stage_status, stage_updated_at, stage_updated_by, created_at, updated_at, updated_by)
      VALUES (?, ?, ?, 'published', ?, NULL, ?, NULL, NULL, NULL, NULL, ?, ?, 'seed')
      ON CONFLICT(id) DO NOTHING
    `)
    db.exec('BEGIN')
    try {
      for (const doc of docs) {
        stmt.run(
          `${doc.type}:${doc.slug}`,
          doc.type,
          doc.slug,
          Number.isFinite(Number(doc.sort)) ? Number(doc.sort) : 0,
          JSON.stringify(doc.data ?? {}),
          now,
          now,
        )
      }
      db.exec('COMMIT')
    } catch (err) {
      db.exec('ROLLBACK')
      throw err
    }
  } catch (err) {
    console.warn('[seed] failed to seed initial content:', err)
  }
}
