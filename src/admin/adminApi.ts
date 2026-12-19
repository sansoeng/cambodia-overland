export class ApiError extends Error {
  status: number
  code: string
  payload: unknown
  constructor(message: string, status: number, code = 'http_error', payload?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.payload = payload
  }
}

const request = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
  const headers = new Headers(init.headers)
  headers.set('accept', 'application/json')
  if (init.body && !(init.body instanceof FormData) && !headers.has('content-type')) {
    headers.set('content-type', 'application/json')
  }
  let response: Response
  try {
    response = await fetch(path, { credentials: 'include', ...init, headers })
  } catch {
    throw new ApiError('Cannot reach the Cambodia Overland API. Check your server connection.', 0, 'network_error')
  }
  const text = await response.text()
  let payload: any = null
  try {
    payload = text ? JSON.parse(text) : null
  } catch {
    payload = null
  }
  if (!response.ok) {
    const code = payload?.error?.code ?? 'http_error'
    if (
      code === 'ip_changed' &&
      typeof window !== 'undefined' &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1'
    ) {
      const last = Number(sessionStorage.getItem('tg_ip_reauth_at') || '0')
      if (Date.now() - last > 10_000) {
        sessionStorage.setItem('tg_ip_reauth_at', String(Date.now()))
        void fetch('/api/admin/auth/logout', { method: 'POST', credentials: 'include' }).finally(() => {
          window.location.href = '/?auth_error=ip_changed'
        })
      }
    }
    throw new ApiError(
      payload?.error?.message ?? `Request failed (${response.status})`,
      response.status,
      code,
      payload,
    )
  }
  return payload as T
}

export type AdminRole = 'owner' | 'admin' | 'viewer'

export type AdminPermission =
  | 'overview:read'
  | 'content:read'
  | 'content:write'
  | 'content:publish'
  | 'leads:read'
  | 'leads:write'
  | 'media:read'
  | 'media:write'
  | 'archived:read'
  | 'archived:write'
  | 'settings:read'
  | 'settings:write'
  | 'audit:read'
  | 'users:manage'
  | 'backup:download'
  | 'maintenance:write'

export const ROLE_LABELS: Record<AdminRole, string> = {
  owner: 'Super admin',
  admin: 'Admin',
  viewer: 'Viewer',
}

export const roleLabel = (role: string): string =>
  (ROLE_LABELS as Record<string, string>)[role] ?? role

export const hasPermission = (
  me: Pick<Me, 'permissions'> | null | undefined,
  permission: AdminPermission,
): boolean => Boolean(me?.permissions?.includes(permission))

export type Me = {
  ok: true
  authenticated: boolean
  email: string
  telegramId?: string
  username?: string
  phoneNumber?: string
  name?: string
  picture?: string
  source: 'telegram' | 'dev'
  role: AdminRole
  permissions: AdminPermission[]
}

export type AdminUser = {
  id: string
  name: string
  phoneNumber: string
  role: AdminRole
  active: boolean
  telegramId?: string | null
  username?: string | null
  createdAt: string
  createdBy?: string | null
  updatedAt: string
  updatedBy?: string | null
}

export type Overview = {
  ok: true
  admin: { email: string; source: string }
  contentVersion: string
  stagingVersion: string
  pendingPublish: number
  archivedCount?: number
  counts: Record<string, { published: number; staged: number; draft: number; deleted: number }>
  leads: { total: number; byStatus: Record<string, number> }
  media: { count: number; bytes: number }
  recentAudit: AuditItem[]
  services: Record<string, string>
  limits: Record<string, number>
}

export type ContentItem = {
  id: string
  slug: string
  status: 'draft' | 'staged' | 'published' | 'deleted'
  live: boolean
  stageStatus?: 'draft' | 'staged' | 'deleted' | null
  hasStage: boolean
  sort: number
  title: string
  excerpt?: string
  image?: string
  updatedAt: string
  updatedBy?: string
}

export type ContentDoc = {
  ok: true
  id: string
  type: string
  slug: string
  status: 'draft' | 'published'
  stageStatus: 'draft' | 'staged' | 'deleted' | null
  hasStage: boolean
  sort: number
  data: Record<string, unknown>
  stageData: Record<string, unknown> | null
  createdAt: string
  updatedAt: string
  updatedBy?: string
}

export type Lead = {
  id: string
  kind: string
  status: string
  name?: string
  phone?: string
  email?: string
  company?: string
  service?: string
  project?: string
  location?: string
  message?: string
  source?: string
  notes?: string
  created_at: string
  updated_at: string
}

export type LeadDetail = Lead & { payload?: string; ip_hash?: string; user_agent?: string }

export type MediaItem = {
  key: string
  url: string
  name: string
  content_type: string
  size: number
  original_size?: number | null
  width?: number
  height?: number
  alt?: string
  poster_key?: string | null
  poster_url?: string | null
  created_at: string
  created_by?: string
}

export type ArchivedItem = {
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

export type AuditItem = {
  id?: string
  actor: string
  action: string
  resource_type?: string
  resource_id?: string
  detail?: string
  created_at: string
}

export type SettingsResponse = {
  ok: true
  settings: Record<string, any>
  defaults: Record<string, any>
  rows: { key: string; value: string; updated_at: string; updated_by: string }[]
}

export const api = {
  me: () => request<Me>('/api/admin/me'),
  logout: () => request<{ ok: true }>('/api/admin/auth/logout', { method: 'POST', body: '{}' }),
  overview: () => request<Overview>('/api/admin/overview'),

  listContent: (type: string, params: { status?: string; q?: string; limit?: number; offset?: number } = {}) => {
    const search = new URLSearchParams()
    if (params.status && params.status !== 'all') search.set('status', params.status)
    if (params.q) search.set('q', params.q)
    search.set('limit', String(params.limit ?? 50))
    search.set('offset', String(params.offset ?? 0))
    return request<{ ok: true; type: string; total: number; items: ContentItem[]; limit: number; offset: number }>(
      `/api/admin/content/${encodeURIComponent(type)}?${search}`,
    )
  },
  getContent: (type: string, slug: string) =>
    request<ContentDoc>(`/api/admin/content/${encodeURIComponent(type)}/${encodeURIComponent(slug)}`),
  saveContent: (type: string, body: { slug: string; status: 'draft' | 'staged'; sort?: number; data: unknown }) =>
    request<{ ok: true; slug: string; status: string; version: string }>(`/api/admin/content/${encodeURIComponent(type)}`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  patchContent: (type: string, slug: string, body: { slug?: string; status?: string; sort?: number; data?: unknown }) =>
    request<{ ok: true; slug: string; status: string; version: string }>(
      `/api/admin/content/${encodeURIComponent(type)}/${encodeURIComponent(slug)}`,
      { method: 'PATCH', body: JSON.stringify(body) },
    ),
  deleteContent: (type: string, slug: string) =>
    request<{ ok: true }>(`/api/admin/content/${encodeURIComponent(type)}/${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    }),
  duplicateContent: (type: string, slug: string) =>
    request<{ ok: true; slug: string }>(
      `/api/admin/content/${encodeURIComponent(type)}/${encodeURIComponent(slug)}/duplicate`,
      { method: 'POST', body: JSON.stringify({}) },
    ),
  promoteContent: (type: string, slug: string) =>
    request<{ ok: true; published: boolean; version: string }>(
      `/api/admin/content/${encodeURIComponent(type)}/${encodeURIComponent(slug)}/promote`,
      { method: 'POST', body: JSON.stringify({}) },
    ),
  publishStaging: () =>
    request<{ ok: true; published: number; deleted: number; settings?: number; version: string }>('/api/admin/publish-staging', {
      method: 'POST',
      body: JSON.stringify({}),
    }),
  reorderContent: (items: { type: string; slug: string; sort: number }[]) =>
    request<{ ok: true; updated: number }>('/api/admin/content/reorder', {
      method: 'POST',
      body: JSON.stringify({ items }),
    }),

  listLeads: (params: { status?: string; q?: string; limit?: number; offset?: number } = {}) => {
    const search = new URLSearchParams()
    if (params.status && params.status !== 'all') search.set('status', params.status)
    if (params.q) search.set('q', params.q)
    search.set('limit', String(params.limit ?? 50))
    search.set('offset', String(params.offset ?? 0))
    return request<{ ok: true; total: number; items: Lead[]; limit: number; offset: number }>(`/api/admin/leads?${search}`)
  },
  getLead: (id: string) => request<{ ok: true; lead: LeadDetail }>(`/api/admin/leads/${encodeURIComponent(id)}`),
  patchLead: (id: string, body: { status?: string; notes?: string }) =>
    request<{ ok: true }>(`/api/admin/leads/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  replyLead: (id: string, body: { subject: string; message: string }) =>
    request<{ ok: true; sent: boolean; reason?: string; status?: string; notes?: string }>(
      `/api/admin/leads/${encodeURIComponent(id)}/reply`,
      { method: 'POST', body: JSON.stringify(body) },
    ),
  deleteLead: (id: string) =>
    request<{ ok: true }>(`/api/admin/leads/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  listMedia: (params: { limit?: number; offset?: number } = {}) => {
    const search = new URLSearchParams()
    search.set('limit', String(params.limit ?? 60))
    search.set('offset', String(params.offset ?? 0))
    return request<{ ok: true; total: number; bytes: number; storageReady?: boolean; r2Enabled?: boolean; items: MediaItem[]; limit: number }>(
      `/api/admin/media?${search}`,
    )
  },
  uploadMedia: (form: FormData) =>
    request<{
      ok: true
      key: string
      url: string
      posterUrl?: string | null
      name: string
      size: number
      originalSize?: number
      width?: number | null
      height?: number | null
      contentType: string
    }>('/api/admin/media', {
      method: 'POST',
      body: form,
    }),
  patchMedia: (key: string, body: { alt?: string; name?: string }) =>
    request<{ ok: true }>(`/api/admin/media/${key}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteMedia: (key: string) => request<{ ok: true }>(`/api/admin/media/${key}`, { method: 'DELETE' }),

  listArchived: (params: { kind?: string; q?: string } = {}) => {
    const search = new URLSearchParams()
    if (params.kind && params.kind !== 'all') search.set('kind', params.kind)
    if (params.q) search.set('q', params.q)
    return request<{
      ok: true
      counts: { all: number; content: number; lead: number; media: number }
      total: number
      items: ArchivedItem[]
    }>(`/api/admin/archived?${search}`)
  },
  restoreArchived: (body: { kind: 'content' | 'lead' | 'media'; id: string; type?: string; slug?: string }) =>
    request<{ ok: true; restored: boolean }>('/api/admin/archived/restore', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  deleteArchivedPermanent: (body: { kind: 'content' | 'lead' | 'media'; id: string; type?: string; slug?: string }) =>
    request<{ ok: true; deleted: boolean }>('/api/admin/archived/permanent', {
      method: 'DELETE',
      body: JSON.stringify(body),
    }),
  emptyArchived: () =>
    request<{ ok: true; deleted: number }>('/api/admin/archived/empty', {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  getSettings: () => request<SettingsResponse>('/api/admin/settings'),
  putSettings: (settings: Record<string, unknown>) =>
    request<{ ok: true; updated: number; version: string }>('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),

  listAudit: (params: { limit?: number; offset?: number } = {}) => {
    const search = new URLSearchParams()
    search.set('limit', String(params.limit ?? 50))
    search.set('offset', String(params.offset ?? 0))
    return request<{ ok: true; total: number; items: AuditItem[] }>(`/api/admin/audit?${search}`)
  },

  importContent: (documents: { type: string; slug: string; sort?: number; status?: string; data: unknown }[]) =>
    request<{ ok: true; imported: number }>('/api/admin/import', {
      method: 'POST',
      body: JSON.stringify({ documents }),
    }),
  revalidate: () => request<{ ok: true; version: string }>('/api/admin/revalidate', { method: 'POST', body: JSON.stringify({}) }),

  listAdminUsers: () => request<{ ok: true; users: AdminUser[] }>('/api/admin/users'),
  createAdminUser: (body: { name: string; phoneNumber: string; role: string; active?: boolean }) =>
    request<{ ok: true; user: AdminUser }>('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  patchAdminUser: (id: string, body: { name?: string; phoneNumber?: string; role?: string; active?: boolean }) =>
    request<{ ok: true; user: AdminUser }>(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteAdminUser: (id: string) =>
    request<{ ok: true }>(`/api/admin/users/${encodeURIComponent(id)}`, { method: 'DELETE' }),
}
