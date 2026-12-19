/**
 * Direct API origin resolver (0 Cloudflare Worker requests).
 * - Local dev (localhost/127.0.0.1): relative `/api/*` (Vite dev proxy -> :8788)
 * - Admin console (admin.* on netcup): relative `/api/*` (same-origin Caddy -> :8788, zero CORS/Access issues)
 * - Public Cloudflare sites (cambodiaoverlandtravel.com, staging.*): direct `https://api.cambodiaoverlandtravel.com`
 */
const DEFAULT_PUBLIC_API = 'https://api.cambodiaoverlandtravel.com'

export const API_BASE = (() => {
  const explicit = import.meta.env.VITE_API_BASE as string | undefined
  if (explicit) return explicit.replace(/\/+$/, '')
  if (typeof window === 'undefined') return ''
  const host = window.location.hostname
  if (host === 'localhost' || host === '127.0.0.1' || host.startsWith('admin.')) return ''
  return DEFAULT_PUBLIC_API
})()

export const apiUrl = (path: string) => `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`

export const isStagingHost = () => {
  if (typeof window === 'undefined') return false
  const host = window.location.hostname
  return host.startsWith('staging.') || host.endsWith('.pages.dev') || host === 'localhost' || host === '127.0.0.1'
}
