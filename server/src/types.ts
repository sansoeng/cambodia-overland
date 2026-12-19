import crypto from 'node:crypto'

export interface ServerConfig {
  port: number
  host: string
  environment: string
  readOnly: boolean
  dataDir: string
  publicOrigin: string
  stagingOrigin: string
  adminOrigin: string
  projectKey: string
  telegramOidcClientId: string
  telegramOidcClientSecret: string
  telegramWhitelistPath?: string
  adminTelegramIds?: string
  adminTelegramUsernames?: string
  adminTelegramPhones?: string
  devAdminEmail?: string
  turnstileSecret?: string
  telegramBotToken?: string
  telegramChatId?: string
  resendApiKey?: string
  leadsEmailTo?: string
  leadsEmailFrom?: string
  contentTypes: readonly string[]
  siteName: string
}

export interface DocumentRow {
  id: string
  type: string
  slug: string
  status: 'draft' | 'published'
  sort: number
  stage_sort: number | null
  data: string
  stage_data: string | null
  stage_status: 'draft' | 'staged' | 'deleted' | null
  stage_updated_at: string | null
  stage_updated_by: string | null
  created_at: string
  updated_at: string
  updated_by: string | null
  archived_at?: string | null
  archived_by?: string | null
}

export const ADMIN_ROLES = ['owner', 'admin', 'viewer'] as const
export type AdminRole = (typeof ADMIN_ROLES)[number]
export const isAdminRole = (value: unknown): value is AdminRole =>
  typeof value === 'string' && (ADMIN_ROLES as readonly string[]).includes(value)

export const ADMIN_PERMISSIONS = [
  'overview:read',
  'content:read',
  'content:write',
  'content:publish',
  'leads:read',
  'leads:write',
  'media:read',
  'media:write',
  'archived:read',
  'archived:write',
  'settings:read',
  'settings:write',
  'audit:read',
  'users:manage',
  'backup:download',
  'maintenance:write',
] as const
export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number]

export const ADMIN_ROLE_PERMISSIONS: Record<AdminRole, readonly AdminPermission[]> = {
  // Super admin: controls everything, including adding/editing/removing admin users.
  owner: ADMIN_PERMISSIONS,
  // Admin: edits content and uses the console, but cannot add, edit or remove admin users.
  admin: ADMIN_PERMISSIONS.filter((permission) => permission !== 'users:manage'),
  // Viewer: read-only access to content and nothing else.
  viewer: ['content:read'],
}
export const permissionsForRole = (role: AdminRole): AdminPermission[] => [...ADMIN_ROLE_PERMISSIONS[role]]

export interface AdminIdentity {
  email: string
  telegramId?: string
  username?: string
  phoneNumber?: string
  name?: string
  picture?: string
  source: 'telegram' | 'dev'
  role: AdminRole
}

export interface AdminUserRow {
  id: string
  name: string
  phone_number: string
  role: AdminRole
  active: number
  telegram_id: string | null
  username: string | null
  created_at: string
  created_by: string | null
  updated_at: string
  updated_by: string | null
}

export class HttpError extends Error {
  status: number
  code: string
  constructor(status: number, message: string, code = 'error') {
    super(message)
    this.status = status
    this.code = code
  }
}

export const CONTENT_TYPES = [
  'homepage',
  'about',
  'ethical',
  'package',
  'tours',
  'regions',
  'stories',
  'reviews',
  'faq',
  'legal',
  'pages',
] as const

export type ContentType = (typeof CONTENT_TYPES)[number]

export const isContentType = (value: string): value is ContentType =>
  (CONTENT_TYPES as readonly string[]).includes(value)

export const nowIso = () => new Date().toISOString()

export const randomId = (prefix = '') =>
  `${prefix}${crypto.randomBytes(12).toString('hex')}`

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Number.isFinite(value) ? value : min))

export const titleFor = (data: Record<string, unknown>, fallback: string) => {
  const candidate = [data.title, data.name, data.label, data.heading].find(
    (v) => typeof v === 'string' && v.trim(),
  )
  return typeof candidate === 'string' ? candidate.slice(0, 180) : fallback
}

export const safeJson = <T = unknown>(value: string, fallback: T): T => {
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

export const hashIp = (ip: string, salt = 'overland') =>
  crypto.createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 24)

export const base64UrlDecode = (value: string) => {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  return new Uint8Array(Buffer.from(padded, 'base64'))
}

export const toCsv = (rows: Record<string, unknown>[], columns: string[]) => {
  const escape = (value: unknown) => {
    const text = value === null || value === undefined ? '' : String(value)
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  return [
    columns.join(','),
    ...rows.map((row) => columns.map((column) => escape(row[column])).join(',')),
  ].join('\n')
}

export const cleanString = (value: unknown, max = 2000): string | undefined => {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed ? trimmed.slice(0, max) : undefined
}

export const pageParams = (url: URL) => {
  const limit = clamp(Number(url.searchParams.get('limit') ?? 50), 1, 100)
  const offset = clamp(Number(url.searchParams.get('offset') ?? 0), 0, 100_000)
  return { limit, offset }
}

export const AUDIT_RETENTION_DAYS = 180
