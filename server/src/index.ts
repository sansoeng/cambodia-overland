import path from 'node:path'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serve } from '@hono/node-server'
import { handleTelegramCallback, logoutTelegram, setAuthDb, startTelegramLogin } from './auth.ts'
import { initDatabase, loadEnvFile } from './db.ts'
import {
  adminOverview,
  createAdminUser,
  deleteAdminUser,
  deleteArchivedPermanent,
  deleteContent,
  deleteLead,
  downloadBackup,
  duplicateContent,
  emptyArchived,
  getContent,
  getLead,
  getSettings,
  importContent,
  listAdminUsers,
  listArchived,
  listAudit,
  listContent,
  listLeads,
  patchAdminUser,
  patchContent,
  patchLead,
  promoteContent,
  publishStaging,
  putSettings,
  reorderContent,
  replyLead,
  restoreArchived,
  revalidate,
  upsertContent,
} from './routes/admin.ts'
import { deleteMedia, listMedia, patchMedia, serveMedia, uploadMedia } from './routes/media.ts'
import { adminMe, bootstrap, createLead, getPublished, health, listPublished, publicSettings } from './routes/public.ts'
import { CONTENT_TYPES, HttpError, type ServerConfig } from './types.ts'

loadEnvFile(path.resolve(process.cwd(), '.env'))

const config: ServerConfig = {
  port: Number(process.env.PORT || 8788),
  host: process.env.HOST || '0.0.0.0',
  environment: process.env.ENVIRONMENT || 'development',
  readOnly: process.env.READ_ONLY === 'true',
  dataDir: path.resolve(process.cwd(), process.env.DATA_DIR || './data'),
  publicOrigin: process.env.PUBLIC_ORIGIN || 'https://cambodiaoverlandtravel.com',
  stagingOrigin: process.env.STAGING_ORIGIN || 'https://staging.cambodiaoverlandtravel.com',
  adminOrigin: process.env.ADMIN_ORIGIN || 'https://admin.cambodiaoverlandtravel.com',
  projectKey: 'cambodia-overland',
  telegramOidcClientId: process.env.TELEGRAM_OIDC_CLIENT_ID || '',
  telegramOidcClientSecret: process.env.TELEGRAM_OIDC_CLIENT_SECRET || '',
  telegramWhitelistPath: process.env.TELEGRAM_WHITELIST_PATH,
  adminTelegramIds: process.env.ADMIN_TELEGRAM_IDS || '',
  adminTelegramUsernames: process.env.ADMIN_TELEGRAM_USERNAMES || '',
  adminTelegramPhones: process.env.ADMIN_TELEGRAM_PHONES || '',
  devAdminEmail: process.env.DEV_ADMIN_EMAIL || 'dev@cambodiaoverlandtravel.com',
  turnstileSecret: process.env.TURNSTILE_SECRET,
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
  telegramChatId: process.env.TELEGRAM_CHAT_ID,
  resendApiKey: process.env.RESEND_API_KEY,
  leadsEmailTo: process.env.LEADS_EMAIL_TO,
  leadsEmailFrom: process.env.LEADS_EMAIL_FROM,
  contentTypes: CONTENT_TYPES,
  siteName: 'Cambodia Overland Travel',
}

const db = initDatabase(config)
setAuthDb(db)
const app = new Hono()

const allowedOrigins = new Set([
  config.publicOrigin,
  config.publicOrigin.replace('https://', 'https://www.'),
  config.stagingOrigin,
  config.adminOrigin,
])

app.use(
  '/api/*',
  cors({
    origin: (origin) => {
      if (!origin) return origin
      if (allowedOrigins.has(origin)) return origin
      try {
        const u = new URL(origin)
        if (u.hostname === 'localhost' || u.hostname === '127.0.0.1' || u.hostname.endsWith('.pages.dev') || u.hostname.endsWith('.cambodiaoverlandtravel.com')) {
          return origin
        }
      } catch {
        /* ignore */
      }
      return null
    },
    credentials: true,
    allowHeaders: ['Content-Type', 'Accept'],
    allowMethods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  }),
)

app.use('/api/admin/*', async (c, next) => {
  const host = (c.req.header('x-forwarded-host') || c.req.header('host') || '').split(':')[0].toLowerCase()
  const isAdminOrigin = host.startsWith('admin.') || host === 'localhost' || host === '127.0.0.1'
  if (config.environment === 'production' && !isAdminOrigin) {
    return c.json({ ok: false, error: { code: 'not_found', message: 'Not found' } }, 404)
  }
  if (config.readOnly && c.req.method !== 'GET' && c.req.method !== 'HEAD' && !c.req.path.startsWith('/api/admin/auth/')) {
    return c.json(
      { ok: false, error: { code: 'read_only', message: 'Staging is read-only. Publish from the admin console.' } },
      403,
    )
  }
  await next()
})

app.onError((err, c) => {
  if (err instanceof HttpError) {
    return c.json({ ok: false, error: { code: err.code, message: err.message } }, err.status as 400)
  }
  console.error('[overland-api]', err)
  return c.json({ ok: false, error: { code: 'internal_error', message: 'Internal server error' } }, 500)
})

// Public routes
app.get('/api/health', (c) => c.json(health(db, config)))
app.get('/api/content/bootstrap', (c) => bootstrap(c, db, config))
app.get('/api/content/:type', (c) => listPublished(c, db, config, c.req.param('type')))
app.get('/api/content/:type/:slug', (c) => getPublished(c, db, config, c.req.param('type'), c.req.param('slug')))
app.get('/api/settings', (c) => publicSettings(c, db, config))
app.post('/api/leads', (c) => createLead(c, db, config))
app.get('/api/media/*', (c) => {
  const key = decodeURIComponent(c.req.path.replace(/^\/api\/media\//, ''))
  return serveMedia(c, db, config, key)
})

// Admin auth routes (Telegram OIDC)
app.get('/api/admin/auth/telegram/start', (c) => startTelegramLogin(c, config))
app.get('/api/admin/auth/telegram/callback', (c) => handleTelegramCallback(c, config))
app.post('/api/admin/auth/logout', (c) => logoutTelegram(c, config))

// Admin routes
app.get('/api/admin/me', (c) => adminMe(c, config))
app.get('/api/admin/overview', (c) => adminOverview(c, db, config))
app.get('/api/admin/backup', (c) => downloadBackup(c, db, config))
app.post('/api/admin/publish-staging', (c) => publishStaging(c, db, config))
app.post('/api/admin/revalidate', (c) => revalidate(c, db, config))
app.post('/api/admin/import', (c) => importContent(c, db, config))
app.post('/api/admin/content/reorder', (c) => reorderContent(c, db, config))

app.get('/api/admin/content/:type', (c) => listContent(c, db, config, c.req.param('type')))
app.post('/api/admin/content/:type', (c) => upsertContent(c, db, config, c.req.param('type')))
app.get('/api/admin/content/:type/:slug', (c) => getContent(c, db, config, c.req.param('type'), c.req.param('slug')))
app.patch('/api/admin/content/:type/:slug', (c) => patchContent(c, db, config, c.req.param('type'), c.req.param('slug')))
app.delete('/api/admin/content/:type/:slug', (c) => deleteContent(c, db, config, c.req.param('type'), c.req.param('slug')))
app.post('/api/admin/content/:type/:slug/duplicate', (c) => duplicateContent(c, db, config, c.req.param('type'), c.req.param('slug')))
app.post('/api/admin/content/:type/:slug/promote', (c) => promoteContent(c, db, config, c.req.param('type'), c.req.param('slug')))

app.get('/api/admin/leads', (c) => listLeads(c, db, config))
app.get('/api/admin/leads/:id', (c) => getLead(c, db, config, c.req.param('id')))
app.patch('/api/admin/leads/:id', (c) => patchLead(c, db, config, c.req.param('id')))
app.post('/api/admin/leads/:id/reply', (c) => replyLead(c, db, config, c.req.param('id')))
app.delete('/api/admin/leads/:id', (c) => deleteLead(c, db, config, c.req.param('id')))

app.get('/api/admin/media', (c) => listMedia(c, db, config))
app.post('/api/admin/media', (c) => uploadMedia(c, db, config))
app.patch('/api/admin/media/*', (c) => patchMedia(c, db, config, decodeURIComponent(c.req.path.replace(/^\/api\/admin\/media\//, ''))))
app.delete('/api/admin/media/*', (c) => deleteMedia(c, db, config, decodeURIComponent(c.req.path.replace(/^\/api\/admin\/media\//, ''))))

app.get('/api/admin/archived', (c) => listArchived(c, db, config))
app.post('/api/admin/archived/restore', (c) => restoreArchived(c, db, config))
app.delete('/api/admin/archived/permanent', (c) => deleteArchivedPermanent(c, db, config))
app.post('/api/admin/archived/empty', (c) => emptyArchived(c, db, config))

app.get('/api/admin/settings', (c) => getSettings(c, db, config))
app.put('/api/admin/settings', (c) => putSettings(c, db, config))
app.get('/api/admin/audit', (c) => listAudit(c, db, config))

// Admin users (Super admin only)
app.get('/api/admin/users', (c) => listAdminUsers(c, db, config))
app.post('/api/admin/users', (c) => createAdminUser(c, db, config))
app.patch('/api/admin/users/:id', (c) => patchAdminUser(c, db, config, c.req.param('id')))
app.delete('/api/admin/users/:id', (c) => deleteAdminUser(c, db, config, c.req.param('id')))

app.notFound((c) => c.json({ ok: false, error: { code: 'not_found', message: 'Not found' } }, 404))

serve({ fetch: app.fetch, port: config.port, hostname: config.host }, (info) => {
  console.log(`[overland-api] listening on http://${info.address}:${info.port} (${config.environment})`)
})
