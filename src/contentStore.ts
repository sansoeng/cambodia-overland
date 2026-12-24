/**
 * Runtime content bridge for Cambodia Overland.
 * Bundled TypeScript data renders immediately, then /api/content/bootstrap (via api.cambodiaoverlandtravel.com
 * on Cloudflare, or same-origin /api locally) updates live collections/singletons in place.
 */

import { API_BASE, apiUrl, isStagingHost } from './apiBase'

type Applier = (items: unknown[]) => void

const appliers = new Map<string, Applier>()
const listeners = new Set<() => void>()
let contentVersion = 0
let bootstrapped = false
let rawContent: Record<string, Record<string, unknown>[]> = {}

/* Rewrite legacy DB image paths (monks, children, template leftovers, duplicates, baked-in text)
   so live API responses can never resurrect removed photos before the VPS database is re-seeded. */
const LEGACY_IMAGE_REPLACEMENTS: Record<string, string> = {
  '/assets/cam-monks-angkor.webp': '/assets/unsplash-bayon-dawn.jpg',
  '/assets/cam-bicycles.webp': '/assets/unsplash-rice-trail.jpg',
  '/assets/cam-stilt-village.webp': '/assets/unsplash-tonle-sap.jpg',
  '/assets/people-1.webp': '/assets/unsplash-khmer-craft.jpg',
  '/assets/people-2.webp': '/assets/unsplash-kampot-spices.jpg',
  '/assets/people-4.webp': '/assets/unsplash-rice-trail.jpg',
  '/assets/b351f.webp': '/assets/unsplash-ta-prohm.jpg',
  '/assets/7563c.webp': '/assets/unsplash-tonle-sap.jpg',
  '/assets/83bf1.webp': '/assets/unsplash-angkor-dawn.jpg',
  '/assets/cc9ad.webp': '/assets/unsplash-banteay-srei.jpg',
  '/assets/blog-guide-hero.webp': '/assets/blog-guide-angkor-park.webp',
  '/assets/blog-guide-angkor-wat.webp': '/assets/unsplash-angkor-dawn.jpg',
  '/assets/blog-guide-bayon.webp': '/assets/unsplash-kulen-jeep.jpg',
  '/assets/blog-guide-ta-prohm.webp': '/assets/unsplash-ta-prohm.jpg',
}

const resolveMediaUrls = <T,>(value: T): T => {
  if (typeof value === 'string') {
    const clean = LEGACY_IMAGE_REPLACEMENTS[value] ?? value
    return (API_BASE && clean.startsWith('/api/media/') ? `${API_BASE}${clean}` : clean) as T
  }
  if (Array.isArray(value)) {
    const mapped = value.map((item) => resolveMediaUrls(item))
    // Deduplicate { src, alt } gallery arrays by src so rewritten legacy photos never appear twice.
    if (mapped.length > 1 && mapped.every((x) => x && typeof x === 'object' && !Array.isArray(x) && typeof (x as { src?: unknown }).src === 'string')) {
      const seen = new Set<string>()
      return mapped.filter((x) => {
        const src = (x as { src: string }).src
        if (seen.has(src)) return false
        seen.add(src)
        return true
      }) as T
    }
    return mapped as T
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = resolveMediaUrls(v)
    }
    return out as T
  }
  return value
}

export const registerContentType = (type: string, apply: Applier) => {
  appliers.set(type, apply)
  const existing = rawContent[type]
  if (existing && existing.length) apply(existing)
}

export const getRuntimeContentVersion = () => contentVersion

export const onContentChange = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const mergeDefaults = (defaults: Record<string, unknown>, incoming: unknown): Record<string, unknown> => {
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) return defaults
  const out: Record<string, unknown> = { ...defaults }
  for (const [key, value] of Object.entries(incoming as Record<string, unknown>)) {
    if (value === undefined || value === null) continue
    if (typeof value === 'string' && value === '') continue
    const base = defaults[key]
    if (base && typeof base === 'object' && !Array.isArray(base) && typeof value === 'object' && !Array.isArray(value)) {
      out[key] = mergeDefaults(base as Record<string, unknown>, value)
    } else {
      out[key] = value
    }
  }
  return out
}

const applyPayload = (payload: { content?: Record<string, Record<string, unknown>[]> }) => {
  rawContent = resolveMediaUrls(payload.content ?? {})
  let changed = false
  for (const [type, apply] of appliers.entries()) {
    const items = rawContent[type]
    if (Array.isArray(items) && items.length > 0) {
      apply(items)
      changed = true
    }
  }
  if (changed) {
    contentVersion += 1
    for (const listener of listeners) listener()
  }
}

export const bootstrapContent = async () => {
  if (bootstrapped) return
  bootstrapped = true
  try {
    const modeQuery = isStagingHost() ? '?mode=staging' : ''
    const response = await fetch(apiUrl(`/api/content/bootstrap${modeQuery}`), {
      headers: { accept: 'application/json' },
    })
    if (!response.ok) return
    const payload = (await response.json()) as {
      ok?: boolean
      content?: Record<string, Record<string, unknown>[]>
    }
    if (!payload?.ok || !payload.content) return
    applyPayload(payload)
  } catch {
    /* API unavailable locally or offline: keep bundled defaults */
  }
}
