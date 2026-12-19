import type { Context } from 'hono'
import type { DatabaseSync } from 'node:sqlite'
import { getAdmin, isTelegramAuthConfigured } from '../auth.ts'
import { contentMode, getBootstrapPayload, parseSettings, serializeDocument } from '../content.ts'
import {
  cleanString,
  hashIp,
  HttpError,
  isContentType,
  nowIso,
  pageParams,
  permissionsForRole,
  randomId,
  type DocumentRow,
  type ServerConfig,
} from '../types.ts'

const TURNSTILE_VERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const LEAD_LIMIT_PER_HOUR = 12

const requestIp = (c: Context) =>
  c.req.header('cf-connecting-ip') ||
  c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
  '127.0.0.1'

const requestHostname = (c: Context) => {
  const appHost = c.req.header('x-app-host')
  if (appHost) return appHost.split(':')[0].toLowerCase()
  const origin = c.req.header('origin')
  if (origin) {
    try {
      return new URL(origin).hostname
    } catch {
      /* ignore */
    }
  }
  const host = c.req.header('x-forwarded-host') || c.req.header('host') || new URL(c.req.url).hostname
  return host.split(':')[0].toLowerCase()
}

const verifyTurnstile = async (token: string | undefined, ip: string, config: ServerConfig) => {
  if (!config.turnstileSecret) return true
  if (!token) return false
  const body = new FormData()
  body.append('secret', config.turnstileSecret)
  body.append('response', token)
  body.append('remoteip', ip)
  const response = await fetch(TURNSTILE_VERIFY, { method: 'POST', body })
  if (!response.ok) return false
  const result = (await response.json()) as { success?: boolean }
  return result.success === true
}

const bumpRateLimit = (db: DatabaseSync, key: string, windowMs: number) => {
  const now = Date.now()
  const cutoff = now - windowMs
  const row = db
    .prepare(
      `INSERT INTO rate_limits (key, count, window_start) VALUES (?, 1, ?)
       ON CONFLICT(key) DO UPDATE SET
         count = CASE WHEN window_start < ? THEN 1 ELSE count + 1 END,
         window_start = CASE WHEN window_start < ? THEN ? ELSE window_start END
       RETURNING count`,
    )
    .get(key, now, cutoff, cutoff, now) as { count: number } | undefined
  return row?.count ?? 1
}

export const notifyChannels = (config: ServerConfig) => {
  const channels: string[] = []
  if (config.telegramBotToken && config.telegramChatId) channels.push('telegram')
  if (config.resendApiKey && config.leadsEmailTo) channels.push('email')
  return channels.length ? channels.join('+') : 'none'
}

const notifyLead = async (config: ServerConfig, lead: Record<string, unknown>) => {
  const lines = [
    `New ${config.siteName} ${lead.kind ?? 'booking'} enquiry`,
    lead.name ? `Name: ${lead.name}` : '',
    lead.email ? `Email: ${lead.email}` : '',
    lead.phone ? `Phone: ${lead.phone}` : '',
    lead.service ? `Trip: ${lead.service}` : '',
    lead.location ? `Dates / Departure: ${lead.location}` : '',
    lead.message ? `Message: ${String(lead.message).slice(0, 900)}` : '',
    `ID: ${lead.id}`,
  ].filter(Boolean)

  const tasks: Promise<unknown>[] = []
  if (config.telegramBotToken && config.telegramChatId) {
    tasks.push(
      fetch(`https://api.telegram.org/bot${config.telegramBotToken}/sendMessage`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          chat_id: config.telegramChatId,
          text: lines.join('\n'),
          disable_web_page_preview: true,
        }),
      }).catch(() => undefined),
    )
  }
  if (config.resendApiKey && config.leadsEmailTo) {
    const to = config.leadsEmailTo.split(',').map((s) => s.trim()).filter(Boolean)
    if (to.length) {
      tasks.push(
        fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            authorization: `Bearer ${config.resendApiKey}`,
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            from: config.leadsEmailFrom || `${config.siteName} <onboarding@resend.dev>`,
            to,
            subject: `New ${lead.kind ?? 'booking'} enquiry — ${lead.name ?? lead.email ?? 'Website visitor'}`,
            text: lines.join('\n'),
            ...(lead.email ? { reply_to: String(lead.email) } : {}),
          }),
        }).catch(() => undefined),
      )
    }
  }
  await Promise.all(tasks)
}

export const health = (db: DatabaseSync, config: ServerConfig) => {
  let dbOk = false
  try {
    db.prepare('SELECT 1').get()
    dbOk = true
  } catch {
    dbOk = false
  }
  return {
    ok: dbOk,
    environment: config.environment,
    services: {
      sqlite: dbOk ? 'ok' : 'error',
      storage: 'bound',
      access: isTelegramAuthConfigured(config) ? 'telegram_oidc' : 'dev_only',
      notifications: notifyChannels(config),
    },
    time: nowIso(),
  }
}

const resolveMode = (c: Context, config: ServerConfig) => {
  const requested = new URL(c.req.url).searchParams.get('mode')
  if (requested === 'staging') return 'staging' as const
  if (requested === 'production') return 'production' as const
  return contentMode(requestHostname(c), config.environment)
}

export const bootstrap = (c: Context, db: DatabaseSync, config: ServerConfig) => {
  const mode = resolveMode(c, config)
  const payload = getBootstrapPayload(db, config, mode)
  if (c.req.header('if-none-match') === payload.etag) {
    return c.body(null, 304, { etag: payload.etag })
  }
  return c.body(payload.body, 200, {
    'content-type': 'application/json; charset=utf-8',
    etag: payload.etag,
    'cache-control': 'public, max-age=15, stale-while-revalidate=120',
  })
}

const documentColumns = `id, type, slug, status, sort, stage_sort, data, stage_data, stage_status,
  stage_updated_at, stage_updated_by, created_at, updated_at, updated_by`

const publishedWhere = (mode: 'production' | 'staging') =>
  mode === 'staging'
    ? `archived_at IS NULL AND (status = 'published' OR stage_status IS NOT NULL) AND (stage_status IS NULL OR stage_status != 'deleted')`
    : `archived_at IS NULL AND status = 'published'`

export const listPublished = (c: Context, db: DatabaseSync, config: ServerConfig, type: string) => {
  if (!isContentType(type)) throw new HttpError(404, 'Unknown content type', 'unknown_type')
  const mode = contentMode(requestHostname(c), config.environment)
  const { limit, offset } = pageParams(new URL(c.req.url))
  const rows = db
    .prepare(
      `SELECT ${documentColumns} FROM documents WHERE type = ? AND ${publishedWhere(mode)}
       ORDER BY ${mode === 'staging' ? 'COALESCE(stage_sort, sort)' : 'sort'} ASC, updated_at DESC LIMIT ? OFFSET ?`,
    )
    .all(type, limit, offset) as unknown as DocumentRow[]
  const count = db
    .prepare(`SELECT COUNT(*) AS n FROM documents WHERE type = ? AND ${publishedWhere(mode)}`)
    .get(type) as { n: number }
  return c.json({
    ok: true,
    type,
    mode,
    total: count?.n ?? 0,
    limit,
    offset,
    items: rows.map((row) => serializeDocument(row, mode)),
  })
}

export const getPublished = (c: Context, db: DatabaseSync, config: ServerConfig, type: string, slug: string) => {
  if (!isContentType(type)) throw new HttpError(404, 'Unknown content type', 'unknown_type')
  const mode = contentMode(requestHostname(c), config.environment)
  const row = db
    .prepare(`SELECT ${documentColumns} FROM documents WHERE type = ? AND slug = ? AND ${publishedWhere(mode)}`)
    .get(type, slug) as unknown as DocumentRow | undefined
  if (!row) throw new HttpError(404, 'Content not found', 'not_found')
  return c.json({ ok: true, mode, item: serializeDocument(row, mode) })
}

export const publicSettings = (c: Context, db: DatabaseSync, config: ServerConfig) => {
  const mode = contentMode(requestHostname(c), config.environment)
  const rows = db.prepare('SELECT key, value, stage_value FROM settings').all() as {
    key: string
    value: string
    stage_value: string | null
  }[]
  return c.json({ ok: true, mode, settings: parseSettings(rows, mode) })
}

export const createLead = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  const body = (await c.req.json().catch(() => {
    throw new HttpError(400, 'Expected JSON body', 'invalid_json')
  })) as Record<string, unknown>

  if (cleanString(body.botcheck, 80) || cleanString(body.website, 80)) {
    return c.json({ ok: true, id: 'ignored' }, 201)
  }

  const ip = requestIp(c)
  const ipHash = hashIp(ip)
  if (bumpRateLimit(db, `lead:${ipHash}`, 60 * 60 * 1000) > LEAD_LIMIT_PER_HOUR) {
    throw new HttpError(429, 'Too many enquiries from this address. Please try again later.', 'rate_limited')
  }

  const turnstileOk = await verifyTurnstile(cleanString(body.turnstileToken, 4000), ip, config)
  if (!turnstileOk) {
    throw new HttpError(400, 'Please complete the verification challenge', 'turnstile_failed')
  }

  const name = cleanString(body.name, 160)
  const email = cleanString(body.email, 200)
  const phone = cleanString(body.phone, 80)
  if (!name || !email) {
    throw new HttpError(400, 'Name and email are required', 'missing_fields')
  }

  const id = randomId('lead_')
  const kind = cleanString(body.kind, 40) ?? 'booking'
  const service = cleanString(body.trip ?? body.service, 200) ?? null
  const location = cleanString(body.departure ?? body.month ?? body.location, 200) ?? null
  const message = cleanString(body.message ?? body.notes, 4000) ?? null
  const now = nowIso()

  db.prepare(
    `INSERT INTO leads
      (id, kind, status, name, phone, email, company, service, project, location, message, payload, source, ip_hash, user_agent, created_at, updated_at)
     VALUES (?, ?, 'new', ?, ?, ?, NULL, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    kind,
    name,
    phone ?? null,
    email,
    service,
    location,
    message,
    JSON.stringify(body).slice(0, 64_000),
    cleanString(body.source, 200) ?? c.req.header('referer') ?? null,
    ipHash,
    cleanString(c.req.header('user-agent'), 300) ?? null,
    now,
    now,
  )

  void notifyLead(config, { id, kind, name, email, phone, service, location, message })
  return c.json({ ok: true, id, status: 'new' }, 201)
}

export const adminMe = async (c: Context, config: ServerConfig) => {
  const admin = await getAdmin(c, config)
  if (!admin) {
    return c.json(
      {
        ok: false,
        authenticated: false,
        loginUrl: '/api/admin/auth/telegram/start',
        error: { code: 'unauthenticated', message: 'Sign in with Telegram to continue' },
      },
      401,
    )
  }
  return c.json({
    ok: true,
    authenticated: true,
    email: admin.email,
    telegramId: admin.telegramId,
    username: admin.username,
    phoneNumber: admin.phoneNumber,
    name: admin.name,
    picture: admin.picture,
    source: admin.source,
    role: admin.role,
    permissions: permissionsForRole(admin.role),
  })
}
