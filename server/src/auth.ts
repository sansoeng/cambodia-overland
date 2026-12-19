import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import type { DatabaseSync } from 'node:sqlite'
import type { Context } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import {
  base64UrlDecode,
  HttpError,
  nowIso,
  type AdminIdentity,
  type AdminRole,
  type AdminUserRow,
  type ServerConfig,
} from './types.ts'

const TELEGRAM_ISSUER = 'https://oauth.telegram.org'
const TELEGRAM_AUTH_URL = 'https://oauth.telegram.org/auth/auth'
const TELEGRAM_TOKEN_URL = 'https://oauth.telegram.org/token'
const TELEGRAM_JWKS_URL = 'https://oauth.telegram.org/.well-known/jwks.json'

const JWKS_TTL_MS = 60 * 60 * 1000
const STATE_TTL_MS = 10 * 60 * 1000
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60
const PROD_COOKIE_NAME = '__Host-admin_session'
const DEV_COOKIE_NAME = 'admin_session'

let authDb: DatabaseSync | null = null

export const setAuthDb = (db: DatabaseSync) => {
  authDb = db
}

type TelegramJwk = JsonWebKey & { kid?: string; alg?: string }
let jwksCache: { keys: TelegramJwk[]; expires: number } | null = null

type TelegramIdTokenPayload = {
  iss?: string
  aud?: string | string[]
  sub?: string
  id?: number | string
  name?: string
  preferred_username?: string
  picture?: string
  phone_number?: string
  phone_number_verified?: boolean
  nonce?: string
  exp?: number
  iat?: number
}

type WhitelistSection = {
  ids?: Array<string | number>
  usernames?: string[]
  phones?: Array<string | number>
}

type WhitelistFile = {
  global?: WhitelistSection
  projects?: Record<string, WhitelistSection>
}

let whitelistCache: { path: string; mtimeMs: number; data: WhitelistFile } | null = null

const normalizeUsername = (raw: string) => raw.trim().replace(/^@+/, '').toLowerCase()
const normalizeId = (raw: string | number) => String(raw).trim()
/**
 * Normalize a Cambodian phone number to international digits (no "+"):
 * - "+855 70 733 994" / "85570733994" → "85570733994"
 * - local Cambodia format "070 733 994" → "85570733994"
 * Returns null for anything that is not a valid Cambodian number.
 */
export const normalizeCambodianPhone = (raw: unknown): string | null => {
  if (typeof raw !== 'string' && typeof raw !== 'number') return null
  let digits = String(raw).replace(/\D+/g, '')
  if (!digits) return null
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (digits.startsWith('0')) digits = `855${digits.slice(1)}`
  if (!digits.startsWith('855')) return null
  if (!/^855[1-9]\d{7,8}$/.test(digits)) return null
  return digits
}

const resolveWhitelistFile = (config: ServerConfig): WhitelistFile | null => {
  const candidates = [
    config.telegramWhitelistPath,
    '/etc/telegram-admins.json',
    path.resolve(process.cwd(), '../../telegram-admins.json'),
  ].filter(Boolean) as string[]

  const found = candidates.find((p) => fs.existsSync(p))
  if (!found) return null

  try {
    const stat = fs.statSync(found)
    if (whitelistCache && whitelistCache.path === found && whitelistCache.mtimeMs === stat.mtimeMs) {
      return whitelistCache.data
    }
    const parsed = JSON.parse(fs.readFileSync(found, 'utf8')) as WhitelistFile
    whitelistCache = { path: found, mtimeMs: stat.mtimeMs, data: parsed }
    return parsed
  } catch (err) {
    console.error('[auth] failed to parse Telegram whitelist file:', found, err)
    return null
  }
}

export const getAllowedTelegramAdmins = (
  config: ServerConfig,
): { ids: Set<string>; usernames: Set<string>; phones: Set<string> } => {
  const ids = new Set<string>()
  const usernames = new Set<string>()
  const phones = new Set<string>()

  const file = resolveWhitelistFile(config)
  const addSection = (section?: WhitelistSection) => {
    if (!section) return
    for (const id of section.ids ?? []) {
      const normalized = normalizeId(id)
      if (normalized) ids.add(normalized)
    }
    for (const username of section.usernames ?? []) {
      const normalized = normalizeUsername(username)
      if (normalized) usernames.add(normalized)
    }
    for (const phone of section.phones ?? []) {
      const normalized = normalizeCambodianPhone(phone)
      if (normalized) phones.add(normalized)
    }
  }

  if (file) {
    addSection(file.global)
    if (config.projectKey && file.projects?.[config.projectKey]) {
      addSection(file.projects[config.projectKey])
    }
  }

  for (const id of (config.adminTelegramIds || '').split(',')) {
    const normalized = normalizeId(id)
    if (normalized) ids.add(normalized)
  }
  for (const username of (config.adminTelegramUsernames || '').split(',')) {
    const normalized = normalizeUsername(username)
    if (normalized) usernames.add(normalized)
  }
  for (const phone of (config.adminTelegramPhones || '').split(',')) {
    const normalized = normalizeCambodianPhone(phone)
    if (normalized) phones.add(normalized)
  }

  return { ids, usernames, phones }
}

const ADMIN_USER_COLUMNS = `id, name, phone_number, role, active, telegram_id, username, created_at, created_by, updated_at, updated_by`

export const findAdminUserByPhone = (phoneNumber: string): AdminUserRow | undefined => {
  if (!authDb) return undefined
  return authDb
    .prepare(`SELECT ${ADMIN_USER_COLUMNS} FROM admin_users WHERE phone_number = ?`)
    .get(phoneNumber) as AdminUserRow | undefined
}

const hasActiveAdminUsers = (): boolean => {
  if (!authDb) return false
  return Boolean(authDb.prepare('SELECT 1 FROM admin_users WHERE active = 1 LIMIT 1').get())
}

const findActiveAdminUserByPhone = (phoneNumber: string): AdminUserRow | undefined => {
  const row = findAdminUserByPhone(phoneNumber)
  return row && row.active ? row : undefined
}

type ResolvedTelegramAdmin = { role: AdminRole; name?: string; rowId?: string }

const resolveTelegramAdmin = (
  config: ServerConfig,
  telegramId: string,
  username: string | undefined,
  phoneNumber: string | undefined,
): ResolvedTelegramAdmin | null => {
  const { ids, usernames, phones } = getAllowedTelegramAdmins(config)
  const normalizedPhone = phoneNumber ? normalizeCambodianPhone(phoneNumber) : null
  const activeDbUser = normalizedPhone ? findActiveAdminUserByPhone(normalizedPhone) : undefined

  if (!ids.size && !usernames.size && !phones.size && !hasActiveAdminUsers()) {
    throw new HttpError(
      503,
      'Telegram admin whitelist is not configured (mount /etc/telegram-admins.json or set ADMIN_TELEGRAM_IDS / ADMIN_TELEGRAM_USERNAMES / ADMIN_TELEGRAM_PHONES / add admin users)',
      'auth_not_configured',
    )
  }

  const staticAllowed =
    (telegramId && ids.has(normalizeId(telegramId))) ||
    (username && usernames.has(normalizeUsername(username))) ||
    (normalizedPhone && phones.has(normalizedPhone))
  if (staticAllowed) return { role: 'owner' }
  if (activeDbUser) return { role: activeDbUser.role, name: activeDbUser.name, rowId: activeDbUser.id }
  return null
}

const isPhoneRegisteredForStart = (config: ServerConfig, phoneNumber: string): boolean => {
  const { phones } = getAllowedTelegramAdmins(config)
  if (phones.has(phoneNumber)) return true
  return Boolean(findActiveAdminUserByPhone(phoneNumber))
}

const findLinkedTelegramIdForPhone = (config: ServerConfig, phoneNumber: string): string | null => {
  if (!authDb) return null
  const dbUser = findActiveAdminUserByPhone(phoneNumber)
  if (dbUser) return dbUser.telegram_id?.trim() || null
  const { phones } = getAllowedTelegramAdmins(config)
  if (!phones.has(phoneNumber)) return null
  const link = authDb
    .prepare('SELECT telegram_id FROM admin_phone_links WHERE phone_number = ?')
    .get(phoneNumber) as { telegram_id: string } | undefined
  return link?.telegram_id?.trim() || null
}

export const isTelegramAuthConfigured = (config: ServerConfig): boolean =>
  Boolean(config.telegramOidcClientId && config.telegramOidcClientSecret)

/**
 * Normalize client IP for session binding:
 * - IPv4: exact address
 * - IPv6: /64 network prefix (tolerant of OS privacy interface-ID rotation on the same Wi-Fi)
 */
const normalizeClientIp = (raw: string): string => {
  const ip = raw.trim().toLowerCase()
  if (!ip) return ''
  if (!ip.includes(':')) return ip
  const [leftRaw, rightRaw] = ip.split('::')
  const left = leftRaw ? leftRaw.split(':').filter(Boolean) : []
  const right = rightRaw ? rightRaw.split(':').filter(Boolean) : []
  const missing = rightRaw !== undefined ? Math.max(0, 8 - left.length - right.length) : 0
  const groups = [...left, ...Array(missing).fill('0'), ...right].slice(0, 8).map((g) => g.padStart(4, '0'))
  return `${groups.slice(0, 4).join(':')}::/64`
}

const requestHostname = (c: Context): string => {
  const host = c.req.header('x-forwarded-host') || c.req.header('host') || new URL(c.req.url).hostname
  return host.split(':')[0].toLowerCase()
}

const isLocalHost = (hostname: string) => hostname === 'localhost' || hostname === '127.0.0.1'

const isHttpsRequest = (c: Context, config: ServerConfig): boolean => {
  const proto = c.req.header('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase()
  if (proto === 'https') return true
  if (config.environment === 'production' && !isLocalHost(requestHostname(c))) return true
  return c.req.url.startsWith('https://')
}

const cookieNameFor = (c: Context, config: ServerConfig) =>
  isHttpsRequest(c, config) ? PROD_COOKIE_NAME : DEV_COOKIE_NAME

const readSessionToken = (c: Context): string | undefined =>
  getCookie(c, PROD_COOKIE_NAME) || getCookie(c, DEV_COOKIE_NAME)

const hashSessionToken = (token: string) =>
  crypto.createHash('sha256').update(token).digest('hex')

const setSessionCookie = (c: Context, config: ServerConfig, token: string) => {
  const secure = isHttpsRequest(c, config)
  setCookie(c, secure ? PROD_COOKIE_NAME : DEV_COOKIE_NAME, token, {
    httpOnly: true,
    secure,
    sameSite: 'Lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

const clearSessionCookie = (c: Context, config: ServerConfig) => {
  const secure = isHttpsRequest(c, config)
  deleteCookie(c, PROD_COOKIE_NAME, { path: '/', secure: true })
  deleteCookie(c, DEV_COOKIE_NAME, { path: '/', secure })
}

const callbackUriFor = (c: Context, config: ServerConfig): string => {
  const host = requestHostname(c)
  if (isLocalHost(host)) {
    const url = new URL(c.req.url)
    return `${url.origin}/api/admin/auth/telegram/callback`
  }
  return `${config.adminOrigin.replace(/\/$/, '')}/api/admin/auth/telegram/callback`
}

const jsonPart = <T>(part: string): T =>
  JSON.parse(new TextDecoder().decode(base64UrlDecode(part))) as T

const fetchTelegramJwks = async (forceRefresh = false): Promise<TelegramJwk[]> => {
  if (!forceRefresh && jwksCache && jwksCache.expires > Date.now()) {
    return jwksCache.keys
  }
  let response: Response
  try {
    response = await fetch(TELEGRAM_JWKS_URL, { headers: { accept: 'application/json' } })
  } catch {
    throw new HttpError(503, 'Could not reach Telegram OIDC keys', 'telegram_unavailable')
  }
  if (!response.ok) {
    throw new HttpError(503, 'Could not load Telegram OIDC keys', 'telegram_keys_unavailable')
  }
  const payload = (await response.json()) as { keys?: TelegramJwk[] }
  if (!payload?.keys?.length) {
    throw new HttpError(503, 'Telegram OIDC returned no signing keys', 'telegram_keys_empty')
  }
  jwksCache = { keys: payload.keys, expires: Date.now() + JWKS_TTL_MS }
  return payload.keys
}

const importRsaKey = (jwk: TelegramJwk) =>
  crypto.subtle.importKey(
    'jwk',
    { ...jwk, alg: 'RS256', ext: true },
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify'],
  )

const verifyTelegramIdToken = async (
  token: string,
  config: ServerConfig,
  expectedNonce: string,
): Promise<TelegramIdTokenPayload> => {
  const parts = token.split('.')
  if (parts.length !== 3) throw new HttpError(401, 'Malformed Telegram ID token', 'invalid_token')

  let header: { alg?: string; kid?: string }
  let payload: TelegramIdTokenPayload
  try {
    header = jsonPart<{ alg?: string; kid?: string }>(parts[0])
    payload = jsonPart<TelegramIdTokenPayload>(parts[1])
  } catch {
    throw new HttpError(401, 'Malformed Telegram ID token', 'invalid_token')
  }

  if (header.alg !== 'RS256' || !header.kid) {
    throw new HttpError(401, 'Unsupported Telegram ID token algorithm', 'invalid_token')
  }
  if (!payload.exp || payload.exp * 1000 < Date.now()) {
    throw new HttpError(401, 'Telegram ID token expired', 'token_expired')
  }
  if (payload.iss !== TELEGRAM_ISSUER) {
    throw new HttpError(401, 'Telegram ID token issuer mismatch', 'invalid_issuer')
  }

  const audiences = (Array.isArray(payload.aud) ? payload.aud : [payload.aud]).filter(Boolean).map(String)
  if (!config.telegramOidcClientId || !audiences.includes(String(config.telegramOidcClientId))) {
    throw new HttpError(401, 'Telegram ID token audience mismatch', 'invalid_audience')
  }
  if (payload.nonce && payload.nonce !== expectedNonce) {
    throw new HttpError(401, 'Telegram login nonce mismatch', 'invalid_nonce')
  }

  let keys = await fetchTelegramJwks(false)
  let jwk = keys.find((k) => k.kid === header.kid)
  if (!jwk) {
    keys = await fetchTelegramJwks(true)
    jwk = keys.find((k) => k.kid === header.kid)
  }
  if (!jwk) throw new HttpError(401, 'Unknown Telegram signing key', 'unknown_key')

  const key = await importRsaKey(jwk).catch(() => {
    throw new HttpError(401, 'Telegram signing key could not be used', 'unknown_key')
  })
  const signed = new TextEncoder().encode(`${parts[0]}.${parts[1]}`)
  const valid = await crypto.subtle
    .verify({ name: 'RSASSA-PKCS1-v1_5' }, key, base64UrlDecode(parts[2]), signed)
    .catch(() => false)
  if (!valid) throw new HttpError(401, 'Telegram ID token signature invalid', 'invalid_signature')

  return payload
}

const sanitizeRedirectTarget = (raw: string | undefined): string => {
  if (!raw) return '/#/dashboard'
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw
  return '/#/dashboard'
}

const redirectWithError = (c: Context, code: string, popup = false) =>
  c.redirect(
    popup ? `/auth-popup.html?error=${encodeURIComponent(code)}` : `/?auth_error=${encodeURIComponent(code)}`,
    302,
  )

export const startTelegramLogin = (c: Context, config: ServerConfig) => {
  const popup = c.req.query('popup') === '1'
  if (!authDb) throw new HttpError(503, 'Auth database unavailable', 'auth_unavailable')
  if (!isTelegramAuthConfigured(config)) {
    return redirectWithError(c, 'not_configured', popup)
  }

  const loginPhone = normalizeCambodianPhone(c.req.query('phone'))
  if (!loginPhone) {
    return redirectWithError(c, 'invalid_phone', popup)
  }
  if (!isPhoneRegisteredForStart(config, loginPhone)) {
    return redirectWithError(c, 'not_registered', popup)
  }

  const linkedTelegramId = findLinkedTelegramIdForPhone(config, loginPhone)
  const requirePhone = linkedTelegramId ? 0 : 1

  const state = crypto.randomBytes(32).toString('base64url')
  const nonce = crypto.randomBytes(32).toString('base64url')
  const codeVerifier = crypto.randomBytes(32).toString('base64url')
  const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url')
  const redirectTo = sanitizeRedirectTarget(c.req.query('redirect_to'))
  const expiresAt = Date.now() + STATE_TTL_MS

  authDb.prepare('DELETE FROM oauth_states WHERE expires_at < ?').run(Date.now())
  authDb
    .prepare(
      `INSERT INTO oauth_states
        (state, code_verifier, nonce, redirect_to, expires_at, login_phone, require_phone, expected_telegram_id, popup)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(state, codeVerifier, nonce, redirectTo, expiresAt, loginPhone, requirePhone, linkedTelegramId, popup ? 1 : 0)

  const callbackUri = callbackUriFor(c, config)
  const authUrl = new URL(TELEGRAM_AUTH_URL)
  authUrl.searchParams.set('client_id', config.telegramOidcClientId)
  authUrl.searchParams.set('origin', new URL(callbackUri).origin)
  authUrl.searchParams.set('return_to', callbackUri)
  authUrl.searchParams.set('state', state)
  authUrl.searchParams.set('scope', requirePhone ? 'openid profile phone' : 'openid profile')
  authUrl.searchParams.set('redirect_uri', callbackUri)
  authUrl.searchParams.set('code_challenge', codeChallenge)
  authUrl.searchParams.set('code_challenge_method', 'S256')
  authUrl.searchParams.set('response_type', 'code')
  authUrl.searchParams.set('nonce', nonce)
  authUrl.searchParams.set('force_qr', '1')

  return c.redirect(authUrl.toString(), 302)
}

export const handleTelegramCallback = async (c: Context, config: ServerConfig) => {
  if (!authDb) throw new HttpError(503, 'Auth database unavailable', 'auth_unavailable')
  if (!isTelegramAuthConfigured(config)) {
    return redirectWithError(c, 'not_configured')
  }

  const errParam = c.req.query('error')
  if (errParam) {
    return redirectWithError(c, errParam === 'access_denied' ? 'cancelled' : 'oauth_error')
  }

  const code = c.req.query('code')
  const state = c.req.query('state')
  if (!code || !state) {
    return redirectWithError(c, 'missing_params')
  }

  const stored = authDb
    .prepare(
      `SELECT state, code_verifier, nonce, redirect_to, expires_at, login_phone, require_phone, expected_telegram_id, popup
       FROM oauth_states WHERE state = ?`,
    )
    .get(state) as
    | {
        state: string
        code_verifier: string
        nonce: string
        redirect_to: string
        expires_at: number
        login_phone: string | null
        require_phone: number
        expected_telegram_id: string | null
        popup: number
      }
    | undefined
  authDb.prepare('DELETE FROM oauth_states WHERE state = ?').run(state)

  if (!stored || stored.expires_at < Date.now()) {
    return redirectWithError(c, 'state_expired', Boolean(stored?.popup))
  }
  const popupMode = Boolean(stored.popup)

  const basicAuth = Buffer.from(`${config.telegramOidcClientId}:${config.telegramOidcClientSecret}`).toString('base64')
  const tokenBody = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: callbackUriFor(c, config),
    client_id: config.telegramOidcClientId,
    code_verifier: stored.code_verifier,
  })

  let tokenResponse: Response
  try {
    tokenResponse = await fetch(TELEGRAM_TOKEN_URL, {
      method: 'POST',
      headers: {
        authorization: `Basic ${basicAuth}`,
        'content-type': 'application/x-www-form-urlencoded',
        accept: 'application/json',
      },
      body: tokenBody.toString(),
    })
  } catch {
    return redirectWithError(c, 'token_exchange_failed', popupMode)
  }

  if (!tokenResponse.ok) {
    return redirectWithError(c, 'token_exchange_failed', popupMode)
  }

  const tokenPayload = (await tokenResponse.json().catch(() => null)) as { id_token?: string } | null
  if (!tokenPayload?.id_token) {
    return redirectWithError(c, 'missing_id_token', popupMode)
  }

  let claims: TelegramIdTokenPayload
  try {
    claims = await verifyTelegramIdToken(tokenPayload.id_token, config, stored.nonce)
  } catch {
    return redirectWithError(c, 'invalid_token', popupMode)
  }

  const telegramId = normalizeId(claims.id ?? claims.sub ?? '')
  const username = claims.preferred_username ? normalizeUsername(claims.preferred_username) : undefined
  const avatarUrl = typeof claims.picture === 'string' ? claims.picture.slice(0, 500) : null
  const claimedPhone =
    typeof claims.phone_number === 'string' && claims.phone_number_verified !== false
      ? normalizeCambodianPhone(claims.phone_number)
      : null

  let phoneNumber: string | null = null
  if (stored.require_phone) {
    if (!claimedPhone) {
      return redirectWithError(c, 'phone_required', popupMode)
    }
    if (!stored.login_phone || claimedPhone !== stored.login_phone) {
      return redirectWithError(c, 'phone_mismatch', popupMode)
    }
    phoneNumber = claimedPhone
  } else {
    if (!stored.login_phone) {
      return redirectWithError(c, 'state_expired', popupMode)
    }
    if (!stored.expected_telegram_id || telegramId !== stored.expected_telegram_id) {
      return redirectWithError(c, 'telegram_mismatch', popupMode)
    }
    phoneNumber = stored.login_phone
  }

  let resolved: ResolvedTelegramAdmin | null = null
  try {
    resolved = resolveTelegramAdmin(config, telegramId, username, phoneNumber)
  } catch {
    return redirectWithError(c, 'not_configured', popupMode)
  }
  if (!resolved) {
    return redirectWithError(c, 'not_allowed', popupMode)
  }

  const displayName = (resolved.name || claims.name || (username ? `@${username}` : `tg:${telegramId}`)).slice(0, 120)
  const actor = username ? `@${username}` : `+${phoneNumber}`
  const rawToken = crypto.randomBytes(32).toString('base64url')
  const sessionKey = hashSessionToken(rawToken)
  const cfIp = c.req.header('cf-connecting-ip')
  const ipKey = cfIp ? normalizeClientIp(cfIp) : ''
  const now = nowIso()
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString()

  if (resolved.rowId) {
    authDb
      .prepare('UPDATE admin_users SET telegram_id = ?, username = ? WHERE id = ?')
      .run(telegramId || null, username ?? null, resolved.rowId)
  } else if (stored.login_phone) {
    authDb
      .prepare(
        `INSERT INTO admin_phone_links (phone_number, telegram_id, username, linked_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(phone_number) DO UPDATE SET
           telegram_id = excluded.telegram_id,
           username = excluded.username,
           linked_at = excluded.linked_at`,
      )
      .run(stored.login_phone, telegramId, username ?? null, now)
  }

  authDb
    .prepare(
      `INSERT INTO admin_sessions
        (session_key, email, ip_key, created_at, last_seen_at, telegram_id, username, phone_number, display_name, avatar_url, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(sessionKey, actor, ipKey, now, now, telegramId, username ?? null, phoneNumber, displayName, avatarUrl, expiresAt)

  authDb
    .prepare("DELETE FROM admin_sessions WHERE (expires_at IS NOT NULL AND expires_at < ?) OR last_seen_at < datetime('now', '-35 days')")
    .run(now)

  setSessionCookie(c, config, rawToken)
  return c.redirect(popupMode ? '/auth-popup.html' : sanitizeRedirectTarget(stored.redirect_to), 302)
}

export const logoutTelegram = (c: Context, config: ServerConfig) => {
  const token = readSessionToken(c)
  if (token && authDb) {
    authDb.prepare('DELETE FROM admin_sessions WHERE session_key = ?').run(hashSessionToken(token))
  }
  clearSessionCookie(c, config)
  return c.json({ ok: true })
}

export const getAdmin = async (c: Context, config: ServerConfig): Promise<AdminIdentity | null> => {
  const hostname = requestHostname(c)
  const token = readSessionToken(c)

  if (!token) {
    if (config.environment !== 'production' && isLocalHost(hostname) && config.devAdminEmail) {
      return {
        email: config.devAdminEmail.toLowerCase(),
        name: 'Local Dev',
        source: 'dev',
        role: 'owner',
      }
    }
    return null
  }

  if (!authDb) return null
  const sessionKey = hashSessionToken(token)
  const row = authDb
    .prepare(
      `SELECT session_key, email, ip_key, telegram_id, username, phone_number, display_name, avatar_url, expires_at
       FROM admin_sessions WHERE session_key = ?`,
    )
    .get(sessionKey) as
    | {
        session_key: string
        email: string
        ip_key: string
        telegram_id: string | null
        username: string | null
        phone_number: string | null
        display_name: string | null
        avatar_url: string | null
        expires_at: string | null
      }
    | undefined

  if (!row) {
    clearSessionCookie(c, config)
    return null
  }

  const now = nowIso()
  if (row.expires_at && row.expires_at < now) {
    authDb.prepare('DELETE FROM admin_sessions WHERE session_key = ?').run(sessionKey)
    clearSessionCookie(c, config)
    return null
  }

  if ((!row.telegram_id && !row.username) || !row.phone_number) {
    // Legacy sessions have no Telegram identity/verified phone and must sign in again.
    authDb.prepare('DELETE FROM admin_sessions WHERE session_key = ?').run(sessionKey)
    clearSessionCookie(c, config)
    return null
  }

  let resolved: ResolvedTelegramAdmin | null = null
  try {
    resolved = resolveTelegramAdmin(config, row.telegram_id ?? '', row.username ?? undefined, row.phone_number)
  } catch (err) {
    if (err instanceof HttpError) throw err
    throw new HttpError(503, 'Telegram admin allowlist unavailable', 'auth_not_configured')
  }
  if (!resolved) {
    authDb.prepare('DELETE FROM admin_sessions WHERE session_key = ?').run(sessionKey)
    clearSessionCookie(c, config)
    throw new HttpError(403, `This Telegram account is not on the ${config.siteName} admin allowlist`, 'not_allowed')
  }

  const cfIp = c.req.header('cf-connecting-ip')
  if (cfIp && row.ip_key) {
    const ipKey = normalizeClientIp(cfIp)
    if (ipKey && ipKey !== row.ip_key) {
      authDb.prepare('DELETE FROM admin_sessions WHERE session_key = ?').run(sessionKey)
      clearSessionCookie(c, config)
      throw new HttpError(
        401,
        'Your IP address changed. Please sign in with Telegram again.',
        'ip_changed',
      )
    }
  }

  authDb.prepare('UPDATE admin_sessions SET last_seen_at = ? WHERE session_key = ?').run(now, sessionKey)

  return {
    email: row.email,
    telegramId: row.telegram_id ?? undefined,
    username: row.username ?? undefined,
    phoneNumber: row.phone_number ?? undefined,
    name: resolved.name ?? row.display_name ?? undefined,
    picture: row.avatar_url ?? undefined,
    source: 'telegram',
    role: resolved.role,
  }
}

const enforceRole = (c: Context, admin: AdminIdentity) => {
  if (admin.source === 'dev') return
  const path = c.req.path
  const method = c.req.method.toUpperCase()
  const isRead = method === 'GET' || method === 'HEAD'
  const deny = (message: string) => new HttpError(403, message, 'forbidden_role')

  if (path === '/api/admin/users' || path.startsWith('/api/admin/users/')) {
    if (admin.role !== 'owner') throw deny('Only the Super admin can add, edit or remove admin users')
    return
  }
  if (path === '/api/admin/backup' || path.startsWith('/api/admin/backup/')) {
    if (admin.role === 'viewer') throw deny('Viewer role cannot download backups')
    return
  }
  if (admin.role === 'viewer') {
    // Viewers may only read content. Every other admin area and every write is refused.
    const canReadContent =
      isRead && (path === '/api/admin/content' || path.startsWith('/api/admin/content/'))
    if (!canReadContent) throw deny('Viewer role can only view content')
    return
  }
}

export const requireAdmin = async (c: Context, config: ServerConfig): Promise<AdminIdentity> => {
  const admin = await getAdmin(c, config)
  if (!admin) {
    throw new HttpError(401, 'Sign in with Telegram to continue', 'unauthenticated')
  }
  enforceRole(c, admin)
  return admin
}

export const sessionCookieName = cookieNameFor
