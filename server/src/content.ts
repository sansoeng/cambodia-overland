import type { DatabaseSync } from 'node:sqlite'
import { safeJson, type DocumentRow, type ServerConfig } from './types.ts'

export type ContentMode = 'production' | 'staging'

export const contentMode = (hostname: string, environment = 'production'): ContentMode =>
  environment !== 'production' ||
  hostname.startsWith('staging.') ||
  hostname === 'localhost' ||
  hostname === '127.0.0.1' ||
  hostname.endsWith('.pages.dev')
    ? 'staging'
    : 'production'

export const DEFAULT_SETTINGS: Record<string, unknown> = {
  site: {
    name: 'Cambodia Overland Travel',
    shortName: 'Overland',
    tagline: 'Explore Cambodia, beyond the ordinary',
    language: 'en',
  },
  contact: {
    email: 'hi@cambodiaoverlandtravel.com',
    phone: '+855 81 254 836',
    whatsapp: 'https://wa.me/447398898675',
    whatsappDisplay: '+44 7398 898675',
    address: 'No. 24, Sivatha Boulevard, Svay Dangkum, Siem Reap, Cambodia',
    hours: 'Mon – Sat, 8:00 – 18:00 (GMT+7)',
  },
  seo: {
    title: 'Expeditions & Adventure Tours in Cambodia',
    description:
      'Small-group expeditions, dirt bike tours, and cultural journeys across Cambodia, guided by our local Siem Reap team.',
    ogImage: '/assets/hero.webp',
  },
  features: {
    leadsEnabled: true,
    mediaEnabled: true,
  },
}

export const parseSettings = (
  rows: { key: string; value: string; stage_value?: string | null }[],
  mode: ContentMode = 'production',
) => {
  const settings: Record<string, unknown> = { ...DEFAULT_SETTINGS }
  for (const row of rows) {
    const raw = mode === 'staging' && row.stage_value ? row.stage_value : row.value
    settings[row.key] = safeJson(raw, raw)
  }
  return settings
}

export const serializeDocument = (row: DocumentRow, mode: ContentMode = 'production') => {
  const useStage = mode === 'staging' && row.stage_data !== null
  const data = safeJson<Record<string, unknown>>(useStage ? row.stage_data! : row.data, {})
  if (!data.slug && !data.id) {
    data.slug = row.slug
  }
  return {
    ...data,
    _meta: {
      type: row.type,
      slug: row.slug,
      status: mode === 'staging' ? row.stage_status ?? row.status : row.status,
      stageStatus: row.stage_status,
      hasStage: row.stage_data !== null,
      sort: mode === 'staging' ? row.stage_sort ?? row.sort : row.sort,
      createdAt: row.created_at,
      updatedAt: row.stage_updated_at ?? row.updated_at,
      mode,
    },
  }
}

const versionKey = (mode: ContentMode) => (mode === 'staging' ? 'staging_version' : 'content_version')

export const getContentVersion = (db: DatabaseSync, mode: ContentMode = 'production') => {
  const row = db.prepare('SELECT value FROM meta WHERE key = ?').get(versionKey(mode)) as
    | { value: string }
    | undefined
  return row?.value ?? '1'
}

export const bumpContentVersion = (db: DatabaseSync, mode: ContentMode = 'production') => {
  const now = new Date().toISOString()
  const key = versionKey(mode)
  db.prepare(
    `INSERT INTO meta (key, value, updated_at) VALUES (?, '2', ?)
     ON CONFLICT(key) DO UPDATE SET value = CAST(CAST(meta.value AS INTEGER) + 1 AS TEXT), updated_at = excluded.updated_at`,
  ).run(key, now)
  return getContentVersion(db, mode)
}

const documentColumns = `id, type, slug, status, sort, stage_sort, data, stage_data, stage_status,
  stage_updated_at, stage_updated_by, created_at, updated_at, updated_by`

const bootstrapCache = new Map<string, { etag: string; body: string }>()

export const invalidateBootstrap = (mode?: ContentMode) => {
  if (mode) bootstrapCache.delete(mode)
  else bootstrapCache.clear()
}

export const getBootstrapPayload = (
  db: DatabaseSync,
  config: ServerConfig,
  mode: ContentMode = 'production',
) => {
  const version = getContentVersion(db, mode)
  const etag = `"${mode}-v${version}"`
  const cached = bootstrapCache.get(mode)
  if (cached && cached.etag === etag) return cached

  const where =
    mode === 'staging'
      ? `archived_at IS NULL AND (status = 'published' OR stage_status IS NOT NULL) AND (stage_status IS NULL OR stage_status != 'deleted')`
      : `archived_at IS NULL AND status = 'published'`

  const docs = db
    .prepare(
      `SELECT ${documentColumns} FROM documents WHERE ${where}
       ORDER BY type ASC, ${mode === 'staging' ? 'COALESCE(stage_sort, sort)' : 'sort'} ASC, updated_at DESC`,
    )
    .all() as unknown as DocumentRow[]

  const settingRows = db
    .prepare('SELECT key, value, stage_value FROM settings')
    .all() as { key: string; value: string; stage_value: string | null }[]

  const content: Record<string, unknown[]> = Object.fromEntries(config.contentTypes.map((t) => [t, []]))
  for (const row of docs) {
    content[row.type] ??= []
    content[row.type].push(serializeDocument(row, mode))
  }

  const body = JSON.stringify({
    ok: true,
    mode,
    version,
    settings: parseSettings(settingRows, mode),
    content,
  })
  const entry = { etag, body }
  bootstrapCache.set(mode, entry)
  return entry
}
