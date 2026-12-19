import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type { Context } from 'hono'
import type { DatabaseSync } from 'node:sqlite'
import { getAllowedTelegramAdmins, isTelegramAuthConfigured, normalizeCambodianPhone, requireAdmin } from '../auth.ts'
import { bumpContentVersion, DEFAULT_SETTINGS, invalidateBootstrap, parseSettings } from '../content.ts'
import { mediaUrl, permanentlyDeleteMediaRow } from './media.ts'
import { notifyChannels } from './public.ts'
import {
  clamp,
  cleanString,
  HttpError,
  isContentType,
  nowIso,
  pageParams,
  randomId,
  safeJson,
  slugify,
  titleFor,
  toCsv,
  isAdminRole,
  type AdminIdentity,
  type AdminRole,
  type AdminUserRow,
  type DocumentRow,
  type ServerConfig,
} from '../types.ts'

export const audit = (
  db: DatabaseSync,
  admin: AdminIdentity,
  action: string,
  resourceType: string,
  resourceId: string,
  detail: unknown,
) => {
  db.prepare(
    `INSERT INTO audit_log (id, actor, action, resource_type, resource_id, detail, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    randomId('aud_'),
    admin.email,
    action,
    resourceType,
    resourceId,
    JSON.stringify(detail).slice(0, 4000),
    nowIso(),
  )
}

const validateSlug = (value: unknown, fallback?: string) => {
  const raw = typeof value === 'string' && value.trim() ? value : fallback
  const slug = slugify(String(raw ?? ''))
  if (!slug || slug.length < 2) {
    throw new HttpError(400, 'A slug of at least 2 characters is required', 'invalid_slug')
  }
  return slug.slice(0, 80)
}

const validateData = (value: unknown) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new HttpError(400, 'Document data must be an object', 'invalid_data')
  }
  if (JSON.stringify(value).length > 300_000) {
    throw new HttpError(413, 'Document is too large (300 KB max)', 'too_large')
  }
  return value as Record<string, unknown>
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const validEmail = (value: unknown): string | undefined => {
  const trimmed = typeof value === 'string' ? value.trim() : ''
  return EMAIL_RE.test(trimmed) ? trimmed : undefined
}
const replyToFor = (config: ServerConfig, admin: AdminIdentity) =>
  validEmail(admin.email) ?? validEmail(config.leadsEmailTo)

const parseBody = async <T = Record<string, unknown>>(c: Context): Promise<T> => {
  const ct = c.req.header('content-type') ?? ''
  if (!ct.includes('application/json')) {
    throw new HttpError(415, 'Expected application/json', 'unsupported_media_type')
  }
  try {
    return (await c.req.json()) as T
  } catch {
    throw new HttpError(400, 'Invalid JSON body', 'invalid_json')
  }
}

const documentColumns = `id, type, slug, status, sort, stage_sort, data, stage_data, stage_status,
  stage_updated_at, stage_updated_by, created_at, updated_at, updated_by`

const displayStatus = (row: DocumentRow) =>
  row.stage_status === 'deleted' ? 'deleted' : row.stage_status ?? row.status

export const adminOverview = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  const admin = await requireAdmin(c, config)

  const byType = db
    .prepare(
      `SELECT type, status, stage_status, COUNT(*) AS n FROM documents WHERE archived_at IS NULL GROUP BY type, status, stage_status ORDER BY type`,
    )
    .all() as { type: string; status: string; stage_status: string | null; n: number }[]

  const leadStats = db
    .prepare('SELECT status, COUNT(*) AS n FROM leads WHERE archived_at IS NULL GROUP BY status ORDER BY status')
    .all() as { status: string; n: number }[]

  const media = db
    .prepare('SELECT COUNT(*) AS n, COALESCE(SUM(size), 0) AS bytes FROM media WHERE archived_at IS NULL')
    .get() as { n: number; bytes: number }

  const archivedDocs = db.prepare('SELECT COUNT(*) AS n FROM documents WHERE archived_at IS NOT NULL').get() as { n: number }
  const archivedLeads = db.prepare('SELECT COUNT(*) AS n FROM leads WHERE archived_at IS NOT NULL').get() as { n: number }
  const archivedMedia = db.prepare('SELECT COUNT(*) AS n FROM media WHERE archived_at IS NOT NULL').get() as { n: number }
  const archivedCount = (archivedDocs?.n ?? 0) + (archivedLeads?.n ?? 0) + (archivedMedia?.n ?? 0)

  const recentAudit = db
    .prepare(
      'SELECT id, actor, action, resource_type, resource_id, detail, created_at FROM audit_log ORDER BY created_at DESC LIMIT 12',
    )
    .all()

  const versions = db
    .prepare(`SELECT key, value FROM meta WHERE key IN ('content_version','staging_version')`)
    .all() as { key: string; value: string }[]

  const leadTotal = db.prepare('SELECT COUNT(*) AS n FROM leads WHERE archived_at IS NULL').get() as { n: number }
  const pending = db
    .prepare(
      `SELECT ((SELECT COUNT(*) FROM documents WHERE archived_at IS NULL AND stage_status IN ('staged','deleted')) + (SELECT COUNT(*) FROM settings WHERE stage_value IS NOT NULL)) AS n`,
    )
    .get() as { n: number }

  const counts: Record<string, { published: number; staged: number; draft: number; deleted: number }> = {}
  for (const row of byType) {
    counts[row.type] ??= { published: 0, staged: 0, draft: 0, deleted: 0 }
    if (row.status === 'published') counts[row.type].published += row.n
    if (row.stage_status === 'deleted') counts[row.type].deleted += row.n
    else if (row.stage_status === 'staged') counts[row.type].staged += row.n
    else if (row.stage_status === 'draft') counts[row.type].draft += row.n
    else if (row.status === 'draft') counts[row.type].draft += row.n
  }

  const versionMap = Object.fromEntries(versions.map((r) => [r.key, r.value]))
  return c.json({
    ok: true,
    admin: { email: admin.email, source: admin.source },
    contentVersion: versionMap.content_version ?? '1',
    stagingVersion: versionMap.staging_version ?? '1',
    pendingPublish: pending?.n ?? 0,
    archivedCount,
    counts,
    leads: {
      total: leadTotal?.n ?? 0,
      byStatus: Object.fromEntries(leadStats.map((r) => [r.status, r.n])),
    },
    media: { count: media?.n ?? 0, bytes: media?.bytes ?? 0 },
    recentAudit,
    services: {
      sqlite: 'ok',
      storage: 'bound',
      access: isTelegramAuthConfigured(config) ? 'telegram_oidc' : 'dev_only',
      turnstile: config.turnstileSecret ? 'enforced' : 'dev_only',
      notifications: notifyChannels(config),
    },
    limits: {},
  })
}

export const listContent = async (c: Context, db: DatabaseSync, config: ServerConfig, type: string) => {
  await requireAdmin(c, config)
  if (!isContentType(type)) throw new HttpError(404, 'Unknown content type', 'unknown_type')
  const url = new URL(c.req.url)
  const { limit, offset } = pageParams(url)
  const status = url.searchParams.get('status')
  const q = cleanString(url.searchParams.get('q'), 120)

  const clauses = ['type = ?', 'archived_at IS NULL']
  const binds: (string | number)[] = [type]
  if (status === 'published') clauses.push("status = 'published'")
  else if (status === 'staged') clauses.push("stage_status = 'staged'")
  else if (status === 'draft') clauses.push("(stage_status = 'draft' OR (stage_status IS NULL AND status = 'draft'))")
  else if (status === 'deleted') clauses.push("stage_status = 'deleted'")

  if (q) {
    clauses.push('(slug LIKE ? OR data LIKE ? OR stage_data LIKE ?)')
    binds.push(`%${q}%`, `%${q}%`, `%${q}%`)
  }

  const where = clauses.join(' AND ')
  const rows = db
    .prepare(
      `SELECT ${documentColumns} FROM documents WHERE ${where}
       ORDER BY COALESCE(stage_sort, sort) ASC, COALESCE(stage_updated_at, updated_at) DESC LIMIT ? OFFSET ?`,
    )
    .all(...binds, limit, offset) as unknown as DocumentRow[]

  const count = db.prepare(`SELECT COUNT(*) AS n FROM documents WHERE ${where}`).get(...binds) as { n: number }

  return c.json({
    ok: true,
    type,
    total: count?.n ?? 0,
    limit,
    offset,
    items: rows.map((row) => {
      const active = safeJson<Record<string, unknown>>(row.stage_data ?? row.data, {})
      return {
        id: row.id,
        slug: row.slug,
        status: displayStatus(row),
        live: row.status === 'published',
        stageStatus: row.stage_status,
        hasStage: row.stage_data !== null,
        sort: row.stage_sort ?? row.sort,
        title: titleFor(active, row.slug),
        excerpt: cleanString(active.summary ?? active.excerpt ?? active.intro ?? active.description, 180),
        image: cleanString(active.image ?? active.hero ?? active.img, 400),
        updatedAt: row.stage_updated_at ?? row.updated_at,
        updatedBy: row.stage_updated_by ?? row.updated_by,
      }
    }),
  })
}

export const getContent = async (
  c: Context,
  db: DatabaseSync,
  config: ServerConfig,
  type: string,
  slug: string,
) => {
  await requireAdmin(c, config)
  if (!isContentType(type)) throw new HttpError(404, 'Unknown content type', 'unknown_type')
  const row = db
    .prepare(`SELECT ${documentColumns} FROM documents WHERE type = ? AND slug = ?`)
    .get(type, slug) as unknown as DocumentRow | undefined
  if (!row) throw new HttpError(404, 'Content not found', 'not_found')

  return c.json({
    ok: true,
    id: row.id,
    type: row.type,
    slug: row.slug,
    status: row.status,
    stageStatus: row.stage_status,
    hasStage: row.stage_data !== null,
    sort: row.stage_sort ?? row.sort,
    data: safeJson<Record<string, unknown>>(row.data, {}),
    stageData: row.stage_data ? safeJson<Record<string, unknown>>(row.stage_data, {}) : null,
    createdAt: row.created_at,
    updatedAt: row.stage_updated_at ?? row.updated_at,
    updatedBy: row.stage_updated_by ?? row.updated_by,
  })
}

export const upsertContent = async (
  c: Context,
  db: DatabaseSync,
  config: ServerConfig,
  type: string,
  existingSlug?: string,
) => {
  const admin = await requireAdmin(c, config)
  if (!isContentType(type)) throw new HttpError(404, 'Unknown content type', 'unknown_type')
  const body = await parseBody<{ slug?: string; status?: string; sort?: number; data?: unknown }>(c)
  const data = validateData(body.data ?? {})
  const slugFromData = cleanString(data.slug, 80) ?? cleanString(data.id, 80)
  const slug = validateSlug(body.slug, existingSlug ?? slugFromData)
  const stageStatus = body.status === 'draft' ? 'draft' : 'staged'
  const now = nowIso()

  const existing = db
    .prepare('SELECT sort, created_at FROM documents WHERE type = ? AND slug = ?')
    .get(type, existingSlug ?? slug) as { sort: number; created_at: string } | undefined

  const sort = Number.isFinite(Number(body.sort)) ? clamp(Number(body.sort), 0, 100_000) : (existing?.sort ?? 0)
  const createdAt = existing?.created_at ?? now

  if (existing) {
    db.prepare(
      `UPDATE documents SET slug = ?, stage_sort = ?, stage_data = ?, stage_status = ?,
         stage_updated_at = ?, stage_updated_by = ?, updated_at = ?, updated_by = ? WHERE type = ? AND slug = ?`,
    ).run(slug, sort, JSON.stringify(data), stageStatus, now, admin.email, now, admin.email, type, existingSlug ?? slug)

    if (existingSlug && existingSlug !== slug) {
      db.prepare('UPDATE documents SET id = ? WHERE type = ? AND slug = ?').run(`${type}:${slug}`, type, slug)
    }
  } else {
    db.prepare(
      `INSERT INTO documents
        (id, type, slug, status, sort, stage_sort, data, stage_data, stage_status, stage_updated_at, stage_updated_by, created_at, updated_at, updated_by)
       VALUES (?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      `${type}:${slug}`,
      type,
      slug,
      sort,
      sort,
      JSON.stringify(data),
      JSON.stringify(data),
      stageStatus,
      now,
      admin.email,
      createdAt,
      now,
      admin.email,
    )
  }

  audit(db, admin, 'stage', type, slug, { stageStatus, sort })
  const version = bumpContentVersion(db, 'staging')
  invalidateBootstrap('staging')
  return c.json({ ok: true, type, slug, status: stageStatus, stageStatus, hasStage: true, version })
}

export const patchContent = async (
  c: Context,
  db: DatabaseSync,
  config: ServerConfig,
  type: string,
  slug: string,
) => {
  const admin = await requireAdmin(c, config)
  if (!isContentType(type)) throw new HttpError(404, 'Unknown content type', 'unknown_type')
  const body = await parseBody<{ slug?: string; status?: string; sort?: number; data?: unknown }>(c)
  const row = db
    .prepare(`SELECT ${documentColumns} FROM documents WHERE type = ? AND slug = ?`)
    .get(type, slug) as unknown as DocumentRow | undefined
  if (!row) throw new HttpError(404, 'Content not found', 'not_found')

  const nextData = body.data ? validateData(body.data) : safeJson<Record<string, unknown>>(row.stage_data ?? row.data, {})
  const nextSlug = body.slug ? validateSlug(body.slug) : slug
  const nextStageStatus = body.status ? (body.status === 'draft' ? 'draft' : 'staged') : (row.stage_status ?? 'staged')
  const nextSort = Number.isFinite(Number(body.sort)) ? clamp(Number(body.sort), 0, 100_000) : (row.stage_sort ?? row.sort)
  const now = nowIso()

  db.prepare(
    `UPDATE documents SET slug = ?, stage_sort = ?, stage_data = ?, stage_status = ?,
       stage_updated_at = ?, stage_updated_by = ?, updated_at = ?, updated_by = ? WHERE id = ?`,
  ).run(nextSlug, nextSort, JSON.stringify(nextData), nextStageStatus, now, admin.email, now, admin.email, row.id)

  if (nextSlug !== slug) {
    db.prepare('UPDATE documents SET id = ? WHERE id = ?').run(`${type}:${nextSlug}`, row.id)
  }

  audit(db, admin, 'stage:patch', type, nextSlug, { stageStatus: nextStageStatus })
  const version = bumpContentVersion(db, 'staging')
  invalidateBootstrap('staging')
  return c.json({ ok: true, type, slug: nextSlug, status: nextStageStatus, version })
}

export const deleteContent = async (
  c: Context,
  db: DatabaseSync,
  config: ServerConfig,
  type: string,
  slug: string,
) => {
  const admin = await requireAdmin(c, config)
  if (!isContentType(type)) throw new HttpError(404, 'Unknown content type', 'unknown_type')
  const row = db
    .prepare('SELECT id, status FROM documents WHERE type = ? AND slug = ? AND archived_at IS NULL')
    .get(type, slug) as { id: string; status: string } | undefined
  if (!row) throw new HttpError(404, 'Content not found', 'not_found')

  const now = nowIso()
  db.prepare(
    `UPDATE documents SET archived_at = ?, archived_by = ?, updated_at = ?, updated_by = ? WHERE id = ?`,
  ).run(now, admin.email, now, admin.email, row.id)

  audit(db, admin, 'archive', type, slug, {})
  bumpContentVersion(db, 'staging')
  if (row.status === 'published') bumpContentVersion(db, 'production')
  invalidateBootstrap()
  return c.json({ ok: true, archived: true })
}

export const duplicateContent = async (
  c: Context,
  db: DatabaseSync,
  config: ServerConfig,
  type: string,
  slug: string,
) => {
  const admin = await requireAdmin(c, config)
  if (!isContentType(type)) throw new HttpError(404, 'Unknown content type', 'unknown_type')
  const row = db
    .prepare(`SELECT ${documentColumns} FROM documents WHERE type = ? AND slug = ?`)
    .get(type, slug) as unknown as DocumentRow | undefined
  if (!row) throw new HttpError(404, 'Content not found', 'not_found')

  const copySlug = validateSlug(`${slug}-copy-${randomId('').slice(0, 4)}`)
  const data = safeJson<Record<string, unknown>>(row.stage_data ?? row.data, {})
  if (typeof data.slug === 'string') data.slug = copySlug
  if (typeof data.id === 'string') data.id = copySlug
  if (typeof data.title === 'string') data.title = `${data.title} (Copy)`
  if (typeof data.name === 'string') data.name = `${data.name} (Copy)`

  const now = nowIso()
  db.prepare(
    `INSERT INTO documents
      (id, type, slug, status, sort, stage_sort, data, stage_data, stage_status, stage_updated_at, stage_updated_by, created_at, updated_at, updated_by)
     VALUES (?, ?, ?, 'draft', ?, ?, ?, ?, 'draft', ?, ?, ?, ?, ?)`,
  ).run(
    `${type}:${copySlug}`,
    type,
    copySlug,
    row.sort + 1,
    row.sort + 1,
    JSON.stringify(data),
    JSON.stringify(data),
    now,
    admin.email,
    now,
    now,
    admin.email,
  )

  audit(db, admin, 'duplicate', type, copySlug, { from: slug })
  bumpContentVersion(db, 'staging')
  invalidateBootstrap('staging')
  return c.json({ ok: true, slug: copySlug }, 201)
}

export const promoteContent = async (
  c: Context,
  db: DatabaseSync,
  config: ServerConfig,
  type: string,
  slug: string,
) => {
  const admin = await requireAdmin(c, config)
  if (!isContentType(type)) throw new HttpError(404, 'Unknown content type', 'unknown_type')
  const row = db
    .prepare(`SELECT ${documentColumns} FROM documents WHERE type = ? AND slug = ?`)
    .get(type, slug) as unknown as DocumentRow | undefined
  if (!row) throw new HttpError(404, 'Content not found', 'not_found')

  const now = nowIso()
  if (row.stage_status === 'deleted') {
    db.prepare('DELETE FROM documents WHERE id = ?').run(row.id)
  } else {
    db.prepare(
      `UPDATE documents
       SET status = 'published',
           sort = COALESCE(stage_sort, sort),
           data = COALESCE(stage_data, data),
           stage_sort = NULL,
           stage_data = NULL,
           stage_status = NULL,
           stage_updated_at = NULL,
           stage_updated_by = NULL,
           updated_at = ?,
           updated_by = ?
       WHERE id = ?`,
    ).run(now, admin.email, row.id)
  }

  audit(db, admin, 'promote', type, slug, {})
  const version = bumpContentVersion(db, 'production')
  bumpContentVersion(db, 'staging')
  invalidateBootstrap()
  return c.json({ ok: true, published: true, version })
}

export const publishStaging = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  const admin = await requireAdmin(c, config)
  const now = nowIso()

  const toDelete = db.prepare(`SELECT COUNT(*) AS n FROM documents WHERE archived_at IS NULL AND stage_status = 'deleted'`).get() as { n: number }
  const toPublish = db.prepare(`SELECT COUNT(*) AS n FROM documents WHERE archived_at IS NULL AND stage_status = 'staged'`).get() as { n: number }
  const settingsChanged = db.prepare('SELECT COUNT(*) AS n FROM settings WHERE stage_value IS NOT NULL').get() as { n: number }

  db.exec('BEGIN')
  try {
    db.prepare(`UPDATE documents SET archived_at = ?, archived_by = ?, stage_status = NULL WHERE archived_at IS NULL AND stage_status = 'deleted'`).run(now, admin.email)
    db.prepare(
      `UPDATE documents
       SET status = 'published',
           sort = COALESCE(stage_sort, sort),
           data = COALESCE(stage_data, data),
           stage_sort = NULL,
           stage_data = NULL,
           stage_status = NULL,
           stage_updated_at = NULL,
           stage_updated_by = NULL,
           updated_at = ?,
           updated_by = ?
       WHERE archived_at IS NULL AND stage_status = 'staged'`,
    ).run(now, admin.email)
    db.prepare(
      `UPDATE settings SET value = stage_value, stage_value = NULL, updated_at = ?, updated_by = ? WHERE stage_value IS NOT NULL`,
    ).run(now, admin.email)
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  audit(db, admin, 'publish_staging', 'all', 'staging', {
    published: toPublish.n,
    deleted: toDelete.n,
    settings: settingsChanged.n,
  })
  const version = bumpContentVersion(db, 'production')
  bumpContentVersion(db, 'staging')
  invalidateBootstrap()
  return c.json({
    ok: true,
    published: toPublish.n,
    deleted: toDelete.n,
    settings: settingsChanged.n,
    version,
  })
}

export const reorderContent = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  const admin = await requireAdmin(c, config)
  const body = await parseBody<{ items?: { type: string; slug: string; sort: number }[] }>(c)
  const items = Array.isArray(body.items) ? body.items : []
  const now = nowIso()
  const stmt = db.prepare(
    `UPDATE documents SET stage_sort = ?, stage_status = COALESCE(stage_status, 'staged'), stage_updated_at = ?, stage_updated_by = ? WHERE type = ? AND slug = ?`,
  )
  db.exec('BEGIN')
  try {
    for (const item of items) {
      if (!isContentType(item.type)) continue
      stmt.run(clamp(Number(item.sort), 0, 100_000), now, admin.email, item.type, item.slug)
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
  bumpContentVersion(db, 'staging')
  invalidateBootstrap('staging')
  return c.json({ ok: true, updated: items.length })
}

export const importContent = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  const admin = await requireAdmin(c, config)
  const body = await parseBody<{
    documents?: { type: string; slug: string; sort?: number; status?: string; data: unknown }[]
  }>(c)
  const docs = Array.isArray(body.documents) ? body.documents : []
  const now = nowIso()
  let imported = 0

  db.exec('BEGIN')
  try {
    for (const item of docs) {
      if (!isContentType(item.type)) continue
      const data = validateData(item.data)
      const slug = validateSlug(item.slug)
      const sort = Number.isFinite(Number(item.sort)) ? clamp(Number(item.sort), 0, 100_000) : 0
      const stageStatus = item.status === 'draft' ? 'draft' : 'staged'
      db.prepare(
        `INSERT INTO documents
          (id, type, slug, status, sort, stage_sort, data, stage_data, stage_status, stage_updated_at, stage_updated_by, created_at, updated_at, updated_by)
         VALUES (?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           stage_sort = excluded.stage_sort,
           stage_data = excluded.stage_data,
           stage_status = excluded.stage_status,
           stage_updated_at = excluded.stage_updated_at,
           stage_updated_by = excluded.stage_updated_by`,
      ).run(
        `${item.type}:${slug}`,
        item.type,
        slug,
        sort,
        sort,
        JSON.stringify(data),
        JSON.stringify(data),
        stageStatus,
        now,
        admin.email,
        now,
        now,
        admin.email,
      )
      imported++
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  audit(db, admin, 'import', 'all', 'bundle', { imported })
  bumpContentVersion(db, 'staging')
  invalidateBootstrap('staging')
  return c.json({ ok: true, imported })
}

export const listLeads = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  await requireAdmin(c, config)
  const url = new URL(c.req.url)
  const { limit, offset } = pageParams(url)
  const status = url.searchParams.get('status')
  const q = cleanString(url.searchParams.get('q'), 120)

  const clauses: string[] = ['archived_at IS NULL']
  const binds: (string | number)[] = []
  if (status && status !== 'all') {
    clauses.push('status = ?')
    binds.push(status)
  }
  if (q) {
    clauses.push('(name LIKE ? OR email LIKE ? OR phone LIKE ? OR service LIKE ? OR message LIKE ?)')
    binds.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`)
  }
  const where = clauses.join(' AND ')

  const items = db
    .prepare(
      `SELECT id, kind, status, name, phone, email, company, service, project, location, message, source, notes, created_at, updated_at
       FROM leads WHERE ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    )
    .all(...binds, limit, offset) as Record<string, unknown>[]
  const count = db.prepare(`SELECT COUNT(*) AS n FROM leads WHERE ${where}`).get(...binds) as { n: number }

  if (url.searchParams.get('format') === 'csv') {
    const csv = toCsv(items, ['id', 'created_at', 'kind', 'status', 'name', 'email', 'phone', 'service', 'location', 'message', 'notes'])
    return c.body(csv, 200, {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="leads.csv"',
    })
  }

  return c.json({ ok: true, total: count?.n ?? 0, limit, offset, items })
}

export const getLead = async (c: Context, db: DatabaseSync, config: ServerConfig, id: string) => {
  await requireAdmin(c, config)
  const lead = db.prepare('SELECT * FROM leads WHERE id = ?').get(id)
  if (!lead) throw new HttpError(404, 'Lead not found', 'not_found')
  return c.json({ ok: true, lead })
}

export const patchLead = async (c: Context, db: DatabaseSync, config: ServerConfig, id: string) => {
  const admin = await requireAdmin(c, config)
  const body = await parseBody<{ status?: string; notes?: string }>(c)
  const allowed = ['new', 'contacted', 'quoted', 'won', 'closed', 'spam']
  const status = body.status && allowed.includes(body.status) ? body.status : null
  const notes = typeof body.notes === 'string' ? body.notes.slice(0, 4000) : null
  const result = db
    .prepare(
      `UPDATE leads SET status = COALESCE(?, status), notes = COALESCE(?, notes), updated_at = ?, updated_by = ? WHERE id = ?`,
    )
    .run(status, notes, nowIso(), admin.email, id)
  if (!result.changes) throw new HttpError(404, 'Lead not found', 'not_found')
  audit(db, admin, 'lead:update', 'lead', id, { status })
  return c.json({ ok: true })
}

export const replyLead = async (c: Context, db: DatabaseSync, config: ServerConfig, id: string) => {
  const admin = await requireAdmin(c, config)
  const lead = db.prepare('SELECT * FROM leads WHERE id = ?').get(id) as Record<string, unknown> | undefined
  if (!lead) throw new HttpError(404, 'Lead not found', 'not_found')
  if (!lead.email) throw new HttpError(400, 'This enquiry has no email address', 'no_email')

  const body = await parseBody<{ subject?: string; message?: string }>(c)
  const subject = cleanString(body.subject, 200)
  const message = cleanString(body.message, 8000)
  if (!subject || !message) throw new HttpError(400, 'Subject and message are required', 'missing_fields')

  const replyTo = replyToFor(config, admin)
  let sent = false
  let reason: string | undefined
  if (config.resendApiKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${config.resendApiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from: config.leadsEmailFrom || `${config.siteName} <onboarding@resend.dev>`,
        to: [String(lead.email)],
        ...(replyTo ? { reply_to: replyTo } : {}),
        subject,
        text: message,
      }),
    }).catch(() => null)
    sent = Boolean(res?.ok)
    if (!sent) reason = 'Email provider returned an error'
  } else {
    reason = 'RESEND_API_KEY is not configured on the server'
  }

  const nextStatus = lead.status === 'new' ? 'contacted' : String(lead.status)
  const nextNotes = [lead.notes, `[Reply ${nowIso().slice(0, 10)} by ${admin.email}] ${subject}`]
    .filter(Boolean)
    .join('\n')
    .slice(0, 4000)
  db.prepare('UPDATE leads SET status = ?, notes = ?, updated_at = ?, updated_by = ? WHERE id = ?').run(
    nextStatus,
    nextNotes,
    nowIso(),
    admin.email,
    id,
  )
  audit(db, admin, 'lead:reply', 'lead', id, { sent })
  return c.json({ ok: true, sent, reason, status: nextStatus, notes: nextNotes })
}

export const deleteLead = async (c: Context, db: DatabaseSync, config: ServerConfig, id: string) => {
  const admin = await requireAdmin(c, config)
  const now = nowIso()
  const result = db
    .prepare('UPDATE leads SET archived_at = ?, archived_by = ?, updated_at = ?, updated_by = ? WHERE id = ? AND archived_at IS NULL')
    .run(now, admin.email, now, admin.email, id)
  if (!result.changes) throw new HttpError(404, 'Enquiry not found', 'not_found')
  audit(db, admin, 'lead:archive', 'lead', id, {})
  return c.json({ ok: true, archived: true })
}

export const listArchived = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  await requireAdmin(c, config)
  const url = new URL(c.req.url)
  const kindFilter = url.searchParams.get('kind') || 'all'
  const q = (cleanString(url.searchParams.get('q'), 120) ?? '').toLowerCase()

  type ArchivedEntry = {
    kind: 'content' | 'lead' | 'media'
    id: string
    type?: string
    slug?: string
    title: string
    subtitle: string
    preview?: string | null
    contentType?: string
    archivedAt: string
    archivedBy: string | null
  }

  const items: ArchivedEntry[] = []

  const docRows = db
    .prepare(`SELECT ${documentColumns}, archived_at, archived_by FROM documents WHERE archived_at IS NOT NULL ORDER BY archived_at DESC`)
    .all() as unknown as (DocumentRow & { archived_at: string; archived_by: string | null })[]

  const leadRows = db
    .prepare(`SELECT id, kind, status, name, email, service, message, archived_at, archived_by FROM leads WHERE archived_at IS NOT NULL ORDER BY archived_at DESC`)
    .all() as {
    id: string
    kind: string
    status: string
    name: string | null
    email: string | null
    service: string | null
    message: string | null
    archived_at: string
    archived_by: string | null
  }[]

  const mediaRows = db
    .prepare(`SELECT key, name, content_type, size, poster_key, archived_at, archived_by FROM media WHERE archived_at IS NOT NULL ORDER BY archived_at DESC`)
    .all() as {
    key: string
    name: string
    content_type: string
    size: number
    poster_key: string | null
    archived_at: string
    archived_by: string | null
  }[]

  for (const row of docRows) {
    const active = safeJson<Record<string, unknown>>(row.stage_data ?? row.data, {})
    items.push({
      kind: 'content',
      id: row.id,
      type: row.type,
      slug: row.slug,
      title: titleFor(active, row.slug),
      subtitle: row.type,
      preview: cleanString(active.image ?? active.hero ?? active.img, 400) ?? null,
      archivedAt: row.archived_at,
      archivedBy: row.archived_by,
    })
  }

  for (const row of leadRows) {
    items.push({
      kind: 'lead',
      id: row.id,
      title: row.name || row.email || 'Enquiry',
      subtitle: [row.service, row.email].filter(Boolean).join(' · ') || row.kind,
      archivedAt: row.archived_at,
      archivedBy: row.archived_by,
    })
  }

  for (const row of mediaRows) {
    items.push({
      kind: 'media',
      id: row.key,
      title: row.name,
      subtitle: row.content_type,
      preview: row.poster_key ? mediaUrl(row.poster_key) : row.content_type.startsWith('image/') ? mediaUrl(row.key) : null,
      contentType: row.content_type,
      archivedAt: row.archived_at,
      archivedBy: row.archived_by,
    })
  }

  const counts = {
    all: items.length,
    content: docRows.length,
    lead: leadRows.length,
    media: mediaRows.length,
  }

  const filtered = items
    .filter((item) => (kindFilter === 'all' ? true : item.kind === kindFilter))
    .filter((item) =>
      q ? `${item.title} ${item.subtitle} ${item.slug ?? ''}`.toLowerCase().includes(q) : true,
    )
    .sort((a, b) => b.archivedAt.localeCompare(a.archivedAt))

  return c.json({ ok: true, counts, total: filtered.length, items: filtered })
}

export const restoreArchived = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  const admin = await requireAdmin(c, config)
  const body = await parseBody<{ kind?: string; id?: string; type?: string; slug?: string }>(c)
  const now = nowIso()

  if (body.kind === 'content') {
    const id = body.id || (body.type && body.slug ? `${body.type}:${body.slug}` : '')
    const row = db
      .prepare('SELECT id, type, slug, status FROM documents WHERE id = ? AND archived_at IS NOT NULL')
      .get(id) as { id: string; type: string; slug: string; status: string } | undefined
    if (!row) throw new HttpError(404, 'Archived item not found', 'not_found')
    db.prepare('UPDATE documents SET archived_at = NULL, archived_by = NULL, updated_at = ?, updated_by = ? WHERE id = ?').run(
      now,
      admin.email,
      row.id,
    )
    audit(db, admin, 'restore', row.type, row.slug, {})
    bumpContentVersion(db, 'staging')
    if (row.status === 'published') bumpContentVersion(db, 'production')
    invalidateBootstrap()
    return c.json({ ok: true, restored: true })
  }

  if (body.kind === 'lead' && body.id) {
    const result = db
      .prepare('UPDATE leads SET archived_at = NULL, archived_by = NULL, updated_at = ?, updated_by = ? WHERE id = ? AND archived_at IS NOT NULL')
      .run(now, admin.email, body.id)
    if (!result.changes) throw new HttpError(404, 'Archived enquiry not found', 'not_found')
    audit(db, admin, 'lead:restore', 'lead', body.id, {})
    return c.json({ ok: true, restored: true })
  }

  if (body.kind === 'media' && body.id) {
    const result = db
      .prepare('UPDATE media SET archived_at = NULL, archived_by = NULL WHERE key = ? AND archived_at IS NOT NULL')
      .run(body.id)
    if (!result.changes) throw new HttpError(404, 'Archived file not found', 'not_found')
    audit(db, admin, 'media:restore', 'media', body.id, {})
    return c.json({ ok: true, restored: true })
  }

  throw new HttpError(400, 'Invalid restore request', 'invalid_request')
}

export const deleteArchivedPermanent = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  const admin = await requireAdmin(c, config)
  const body = await parseBody<{ kind?: string; id?: string; type?: string; slug?: string }>(c)

  if (body.kind === 'content') {
    const id = body.id || (body.type && body.slug ? `${body.type}:${body.slug}` : '')
    const row = db
      .prepare('SELECT id, type, slug FROM documents WHERE id = ? AND archived_at IS NOT NULL')
      .get(id) as { id: string; type: string; slug: string } | undefined
    if (!row) throw new HttpError(404, 'Archived item not found', 'not_found')
    db.prepare('DELETE FROM documents WHERE id = ?').run(row.id)
    audit(db, admin, 'delete:permanent', row.type, row.slug, {})
    return c.json({ ok: true, deleted: true })
  }

  if (body.kind === 'lead' && body.id) {
    const result = db.prepare('DELETE FROM leads WHERE id = ? AND archived_at IS NOT NULL').run(body.id)
    if (!result.changes) throw new HttpError(404, 'Archived enquiry not found', 'not_found')
    audit(db, admin, 'lead:delete_permanent', 'lead', body.id, {})
    return c.json({ ok: true, deleted: true })
  }

  if (body.kind === 'media' && body.id) {
    const exists = db.prepare('SELECT key FROM media WHERE key = ? AND archived_at IS NOT NULL').get(body.id)
    if (!exists) throw new HttpError(404, 'Archived file not found', 'not_found')
    permanentlyDeleteMediaRow(db, config, body.id)
    audit(db, admin, 'media:delete_permanent', 'media', body.id, {})
    return c.json({ ok: true, deleted: true })
  }

  throw new HttpError(400, 'Invalid delete request', 'invalid_request')
}

export const emptyArchived = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  const admin = await requireAdmin(c, config)
  const mediaRows = db.prepare('SELECT key FROM media WHERE archived_at IS NOT NULL').all() as { key: string }[]
  for (const row of mediaRows) {
    permanentlyDeleteMediaRow(db, config, row.key)
  }
  const docsDeleted = db.prepare('DELETE FROM documents WHERE archived_at IS NOT NULL').run().changes
  const leadsDeleted = db.prepare('DELETE FROM leads WHERE archived_at IS NOT NULL').run().changes
  audit(db, admin, 'archive:empty', 'all', 'archived', {
    documents: docsDeleted,
    leads: leadsDeleted,
    media: mediaRows.length,
  })
  return c.json({ ok: true, deleted: Number(docsDeleted) + Number(leadsDeleted) + mediaRows.length })
}

export const getSettings = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  await requireAdmin(c, config)
  const rows = db.prepare('SELECT key, value, stage_value, updated_at, updated_by FROM settings').all() as {
    key: string
    value: string
    stage_value: string | null
    updated_at: string
    updated_by: string
  }[]
  return c.json({
    ok: true,
    settings: parseSettings(rows, 'staging'),
    defaults: DEFAULT_SETTINGS,
    rows,
  })
}

export const putSettings = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  const admin = await requireAdmin(c, config)
  const body = await parseBody<Record<string, unknown>>(c)
  const now = nowIso()
  let updated = 0

  db.exec('BEGIN')
  try {
    for (const key of ['site', 'contact', 'seo', 'features']) {
      if (!(key in body)) continue
      const jsonVal = JSON.stringify(body[key] ?? {})
      db.prepare(
        `INSERT INTO settings (key, value, stage_value, updated_at, updated_by)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET stage_value = excluded.stage_value, updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
      ).run(key, jsonVal, jsonVal, now, admin.email)
      updated++
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  audit(db, admin, 'settings:stage', 'settings', 'all', { updated })
  const version = bumpContentVersion(db, 'staging')
  invalidateBootstrap('staging')
  return c.json({ ok: true, updated, version })
}

export const listAudit = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  await requireAdmin(c, config)
  const { limit, offset } = pageParams(new URL(c.req.url))
  const items = db
    .prepare('SELECT id, actor, action, resource_type, resource_id, detail, created_at FROM audit_log ORDER BY created_at DESC LIMIT ? OFFSET ?')
    .all(limit, offset)
  const count = db.prepare('SELECT COUNT(*) AS n FROM audit_log').get() as { n: number }
  return c.json({ ok: true, total: count?.n ?? 0, limit, offset, items })
}

export const revalidate = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  const admin = await requireAdmin(c, config)
  const version = bumpContentVersion(db, 'production')
  bumpContentVersion(db, 'staging')
  invalidateBootstrap()
  audit(db, admin, 'revalidate', 'cache', 'bootstrap', { version })
  return c.json({ ok: true, version })
}

export const downloadBackup = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  const admin = await requireAdmin(c, config)
  const tmpFile = path.join(os.tmpdir(), `backup-${Date.now()}-${randomId('').slice(0, 6)}.db`)
  try {
    db.exec(`VACUUM INTO '${tmpFile.replace(/'/g, "''")}'`)
    const bytes = fs.readFileSync(tmpFile)
    const date = new Date().toISOString().slice(0, 10)
    audit(db, admin, 'backup:download', 'database', 'content.db', { bytes: bytes.byteLength })
    return new Response(bytes, {
      status: 200,
      headers: {
        'content-type': 'application/octet-stream',
        'content-disposition': `attachment; filename="overland-backup-${date}.db"`,
        'cache-control': 'no-store',
      },
    })
  } finally {
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile)
  }
}

const serializeAdminUser = (row: AdminUserRow) => ({
  id: row.id,
  name: row.name,
  phoneNumber: row.phone_number,
  role: row.role,
  active: Boolean(row.active),
  telegramId: row.telegram_id,
  username: row.username,
  createdAt: row.created_at,
  createdBy: row.created_by,
  updatedAt: row.updated_at,
  updatedBy: row.updated_by,
})

const ADMIN_USER_SELECT = `SELECT id, name, phone_number, role, active, telegram_id, username, created_at, created_by, updated_at, updated_by FROM admin_users`

const parseAdminUserRole = (value: unknown): AdminRole => {
  if (!isAdminRole(value)) throw new HttpError(400, 'Role must be Super admin, Admin, or Viewer', 'invalid_role')
  return value
}

const assertPhoneAvailable = (db: DatabaseSync, config: ServerConfig, phone: string, excludeId?: string) => {
  const { phones } = getAllowedTelegramAdmins(config)
  if (phones.has(phone)) {
    throw new HttpError(409, 'This phone number already has protected shared-whitelist access', 'phone_exists')
  }
  const existing = excludeId
    ? (db.prepare('SELECT id FROM admin_users WHERE phone_number = ? AND id <> ?').get(phone, excludeId) as
        | { id: string }
        | undefined)
    : (db.prepare('SELECT id FROM admin_users WHERE phone_number = ?').get(phone) as { id: string } | undefined)
  if (existing) throw new HttpError(409, 'An admin user already exists for this phone number', 'phone_exists')
}

export const listAdminUsers = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  await requireAdmin(c, config)
  const rows = db.prepare(`${ADMIN_USER_SELECT} ORDER BY created_at DESC`).all() as unknown as AdminUserRow[]
  return c.json({ ok: true, users: rows.map(serializeAdminUser) })
}

export const createAdminUser = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  const admin = await requireAdmin(c, config)
  const body = await parseBody<{ name?: unknown; phoneNumber?: unknown; phone?: unknown; role?: unknown; active?: unknown }>(c)
  const name = cleanString(body.name, 120)
  if (!name) throw new HttpError(400, 'Name is required', 'missing_name')
  const phone = normalizeCambodianPhone(body.phoneNumber ?? body.phone)
  if (!phone) throw new HttpError(400, 'Enter a valid Cambodian phone number', 'invalid_phone')
  const role = parseAdminUserRole(body.role)
  const active = body.active === undefined ? 1 : body.active ? 1 : 0
  assertPhoneAvailable(db, config, phone)
  const id = randomId('au_')
  const now = nowIso()
  db.prepare(
    `INSERT INTO admin_users (id, name, phone_number, role, active, created_at, created_by, updated_at, updated_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, name, phone, role, active, now, admin.email, now, admin.email)
  audit(db, admin, 'admin_user:create', 'admin_user', id, { name, phoneNumber: phone, role, active: Boolean(active) })
  const row = db.prepare(`${ADMIN_USER_SELECT} WHERE id = ?`).get(id) as unknown as AdminUserRow
  return c.json({ ok: true, user: serializeAdminUser(row) }, 201)
}

export const patchAdminUser = async (c: Context, db: DatabaseSync, config: ServerConfig, id: string) => {
  const admin = await requireAdmin(c, config)
  const existing = db.prepare(`${ADMIN_USER_SELECT} WHERE id = ?`).get(id) as unknown as AdminUserRow | undefined
  if (!existing) throw new HttpError(404, 'Admin user not found', 'not_found')
  const body = await parseBody<{ name?: unknown; phoneNumber?: unknown; phone?: unknown; role?: unknown; active?: unknown }>(c)
  const name = body.name !== undefined ? cleanString(body.name, 120) : existing.name
  if (!name) throw new HttpError(400, 'Name is required', 'missing_name')
  let phone = existing.phone_number
  if (body.phoneNumber !== undefined || body.phone !== undefined) {
    const normalized = normalizeCambodianPhone(body.phoneNumber ?? body.phone)
    if (!normalized) throw new HttpError(400, 'Enter a valid Cambodian phone number', 'invalid_phone')
    phone = normalized
  }
  const role = body.role !== undefined ? parseAdminUserRole(body.role) : existing.role
  const active = body.active !== undefined ? (body.active ? 1 : 0) : existing.active
  const phoneChanged = phone !== existing.phone_number
  if (phoneChanged) assertPhoneAvailable(db, config, phone, id)
  const now = nowIso()
  if (phoneChanged) {
    db.prepare('DELETE FROM admin_phone_links WHERE phone_number IN (?, ?)').run(existing.phone_number, phone)
    db.prepare(
      `UPDATE admin_users SET name = ?, phone_number = ?, role = ?, active = ?, telegram_id = NULL, username = NULL, updated_at = ?, updated_by = ? WHERE id = ?`,
    ).run(name, phone, role, active, now, admin.email, id)
  } else {
    db.prepare(
      `UPDATE admin_users SET name = ?, phone_number = ?, role = ?, active = ?, updated_at = ?, updated_by = ? WHERE id = ?`,
    ).run(name, phone, role, active, now, admin.email, id)
  }
  audit(db, admin, 'admin_user:update', 'admin_user', id, {
    name,
    phoneNumber: phone,
    role,
    active: Boolean(active),
  })
  const row = db.prepare(`${ADMIN_USER_SELECT} WHERE id = ?`).get(id) as unknown as AdminUserRow
  return c.json({ ok: true, user: serializeAdminUser(row) })
}

export const deleteAdminUser = async (c: Context, db: DatabaseSync, config: ServerConfig, id: string) => {
  const admin = await requireAdmin(c, config)
  const existing = db.prepare('SELECT id, name, phone_number FROM admin_users WHERE id = ?').get(id) as
    | { id: string; name: string; phone_number: string }
    | undefined
  if (!existing) throw new HttpError(404, 'Admin user not found', 'not_found')
  db.prepare('DELETE FROM admin_users WHERE id = ?').run(id)
  db.prepare('DELETE FROM admin_phone_links WHERE phone_number = ?').run(existing.phone_number)
  audit(db, admin, 'admin_user:delete', 'admin_user', id, { name: existing.name, phoneNumber: existing.phone_number })
  return c.json({ ok: true })
}
