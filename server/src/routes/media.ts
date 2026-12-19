import { execFile } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'
import { promisify } from 'node:util'
import type { Context } from 'hono'
import type { DatabaseSync } from 'node:sqlite'
import { requireAdmin } from '../auth.ts'
import { audit } from './admin.ts'
import { clamp, cleanString, HttpError, nowIso, pageParams, randomId, type ServerConfig } from '../types.ts'

const execFileAsync = promisify(execFile)

const MAX_IMAGE_BYTES = 25 * 1024 * 1024
const MAX_VIDEO_BYTES = 100 * 1024 * 1024

const IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'image/tiff',
])

const VIDEO_TYPES: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/x-m4v': 'm4v',
}

const MIME_BY_EXT: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  pdf: 'application/pdf',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  m4v: 'video/x-m4v',
}

const safeKey = (key: string) => /^media\/\d{4}\/\d{2}\/[a-z0-9][a-z0-9._-]{1,160}$/i.test(key)
export const mediaUrl = (key: string) => `/api/media/${key}`

export const filePathForKey = (config: ServerConfig, key: string) => {
  const root = path.resolve(config.dataDir, 'uploads')
  const resolved = path.resolve(root, key)
  if (!resolved.startsWith(root + path.sep)) {
    throw new HttpError(400, 'Invalid media path', 'invalid_key')
  }
  return resolved
}

export const serveMedia = (c: Context, db: DatabaseSync, config: ServerConfig, key: string) => {
  if (!safeKey(key)) throw new HttpError(400, 'Invalid media key', 'invalid_key')
  const fullPath = filePathForKey(config, key)
  if (!fs.existsSync(fullPath)) throw new HttpError(404, 'Media not found', 'not_found')

  const stat = fs.statSync(fullPath)
  const etag = `"${stat.size}-${Math.floor(stat.mtimeMs)}"`
  if (c.req.header('if-none-match') === etag) {
    return c.body(null, 304, { etag })
  }

  const row = db.prepare('SELECT content_type, name FROM media WHERE key = ?').get(key) as
    | { content_type: string; name: string }
    | undefined
  const ext = key.split('.').pop()?.toLowerCase() ?? ''
  const contentType = row?.content_type || MIME_BY_EXT[ext] || 'application/octet-stream'
  const filename = (row?.name ?? key.split('/').pop() ?? 'file').replace(/["\\]/g, '')

  const baseHeaders: Record<string, string> = {
    'content-type': contentType,
    etag,
    'accept-ranges': 'bytes',
    'cache-control': 'public, max-age=31536000, immutable',
    'x-content-type-options': 'nosniff',
    'access-control-allow-origin': '*',
    'content-disposition': `inline; filename="${filename}"`,
  }

  const rangeHeader = c.req.header('range')
  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim())
    if (match) {
      const start = match[1] ? Number(match[1]) : 0
      const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1
      if (Number.isFinite(start) && Number.isFinite(end) && start >= 0 && start <= end && start < stat.size) {
        const chunkLength = end - start + 1
        const stream = Readable.toWeb(fs.createReadStream(fullPath, { start, end })) as ReadableStream
        return new Response(stream, {
          status: 206,
          headers: {
            ...baseHeaders,
            'content-range': `bytes ${start}-${end}/${stat.size}`,
            'content-length': String(chunkLength),
          },
        })
      }
    }
  }

  if (stat.size > 4 * 1024 * 1024) {
    const stream = Readable.toWeb(fs.createReadStream(fullPath)) as ReadableStream
    return new Response(stream, {
      status: 200,
      headers: {
        ...baseHeaders,
        'content-length': String(stat.size),
      },
    })
  }

  const bytes = fs.readFileSync(fullPath)
  return new Response(bytes, {
    status: 200,
    headers: {
      ...baseHeaders,
      'content-length': String(bytes.byteLength),
    },
  })
}

export const listMedia = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  await requireAdmin(c, config)
  const { limit, offset } = pageParams(new URL(c.req.url))
  const items = db
    .prepare(
      `SELECT key, url, name, content_type, size, original_size, width, height, alt, poster_key, poster_url, created_at, created_by
       FROM media WHERE archived_at IS NULL ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    )
    .all(limit, offset) as Record<string, unknown>[]
  const count = db.prepare('SELECT COUNT(*) AS n FROM media WHERE archived_at IS NULL').get() as { n: number }
  const bytes = db.prepare('SELECT COALESCE(SUM(size), 0) AS bytes FROM media WHERE archived_at IS NULL').get() as {
    bytes: number
  }

  return c.json({
    ok: true,
    total: count?.n ?? 0,
    bytes: bytes?.bytes ?? 0,
    storageReady: true,
    limit,
    offset,
    items: items.map((row) => ({
      ...row,
      url: mediaUrl(String(row.key)),
      poster_url: row.poster_key ? mediaUrl(String(row.poster_key)) : row.poster_url ?? null,
    })),
  })
}

async function optimizeImageToWebp(buffer: Buffer, mime: string) {
  try {
    const { default: sharp } = await import('sharp')
    const isAnimated = mime === 'image/gif' || mime === 'image/webp'
    const instance = sharp(buffer, { animated: isAnimated, failOn: 'none' })
    const meta = await instance.metadata()
    const transformed = await instance
      .rotate()
      .resize({ width: 2200, height: 2200, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 })
      .toBuffer({ resolveWithObject: true })
    return {
      buffer: transformed.data,
      width: transformed.info.width || meta.width || null,
      height: transformed.info.height || meta.height || null,
      contentType: 'image/webp',
      extension: 'webp',
    }
  } catch (err) {
    console.warn('[media] sharp optimization skipped, keeping uploaded image:', err)
    return null
  }
}

async function optimizeVideoAndPoster(buffer: Buffer, inputExt: string) {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'media-vid-'))
  const inputPath = path.join(workDir, `input.${inputExt}`)
  const outputPath = path.join(workDir, 'output.mp4')
  const framePath = path.join(workDir, 'poster.jpg')
  fs.writeFileSync(inputPath, buffer)

  let finalVideoBuffer = buffer
  let finalExt = inputExt === 'mov' || inputExt === 'm4v' ? 'mp4' : inputExt
  let finalMime = finalExt === 'webm' ? 'video/webm' : 'video/mp4'
  let posterBuffer: Buffer | null = null
  let width: number | null = null
  let height: number | null = null

  try {
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-i',
        inputPath,
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-crf',
        '24',
        '-pix_fmt',
        'yuv420p',
        '-vf',
        "scale='min(1920,iw)':-2",
        '-movflags',
        '+faststart',
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        outputPath,
      ],
      { timeout: 180_000 },
    )
    if (fs.existsSync(outputPath)) {
      const optimized = fs.readFileSync(outputPath)
      if (optimized.byteLength > 0) {
        finalVideoBuffer = optimized
        finalExt = 'mp4'
        finalMime = 'video/mp4'
      }
    }
  } catch (err) {
    console.warn('[media] ffmpeg video transcode skipped, keeping original video:', err)
    finalExt = inputExt
    finalMime = MIME_BY_EXT[inputExt] || 'video/mp4'
  }

  // Extract a WebP poster frame from the video
  const sourceForPoster = fs.existsSync(outputPath) ? outputPath : inputPath
  try {
    await execFileAsync(
      'ffmpeg',
      ['-y', '-ss', '00:00:01', '-i', sourceForPoster, '-frames:v', '1', '-q:v', '2', framePath],
      { timeout: 30_000 },
    )
  } catch {
    try {
      await execFileAsync(
        'ffmpeg',
        ['-y', '-ss', '00:00:00', '-i', sourceForPoster, '-frames:v', '1', '-q:v', '2', framePath],
        { timeout: 30_000 },
      )
    } catch {
      /* ignore if ffmpeg unavailable */
    }
  }

  if (fs.existsSync(framePath)) {
    const rawFrame = fs.readFileSync(framePath)
    const webpPoster = await optimizeImageToWebp(rawFrame, 'image/jpeg')
    if (webpPoster) {
      posterBuffer = webpPoster.buffer
      width = webpPoster.width
      height = webpPoster.height
    }
  }

  fs.rmSync(workDir, { recursive: true, force: true })
  return {
    buffer: finalVideoBuffer,
    extension: finalExt,
    contentType: finalMime,
    posterBuffer,
    width,
    height,
  }
}

export const uploadMedia = async (c: Context, db: DatabaseSync, config: ServerConfig) => {
  const admin = await requireAdmin(c, config)
  const body = await c.req.parseBody()
  const file = body.file
  if (!(file instanceof File)) throw new HttpError(400, 'Please choose a file to upload', 'missing_file')

  const type = file.type.toLowerCase()
  const isImage = IMAGE_TYPES.has(type)
  const isVideo = type in VIDEO_TYPES
  const isPdf = type === 'application/pdf'
  if (!isImage && !isVideo && !isPdf) {
    throw new HttpError(
      415,
      `Unsupported file type (${type || 'unknown'}). Upload JPG, PNG, WebP, GIF, MP4, WebM, MOV, or PDF.`,
      'unsupported_type',
    )
  }

  const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES
  if (file.size > maxBytes) {
    throw new HttpError(
      413,
      isVideo ? 'Video is larger than 100 MB' : 'File is larger than 25 MB',
      'too_large',
    )
  }

  const now = new Date()
  const folder = `media/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}`
  const original = (file.name || 'upload').replace(/\.[^.]+$/, '')
  const base =
    original
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || 'file'
  const token = randomId('').slice(0, 10)
  const rawBuffer: Buffer = Buffer.from(await file.arrayBuffer())
  const originalSize = rawBuffer.byteLength

  let finalBuffer: Buffer = rawBuffer
  let finalType = type
  let extension = isPdf ? 'pdf' : isVideo ? VIDEO_TYPES[type] : 'webp'
  let width: number | null = Number.isFinite(Number(body.width)) ? clamp(Number(body.width), 0, 100_000) : null
  let height: number | null = Number.isFinite(Number(body.height)) ? clamp(Number(body.height), 0, 100_000) : null
  let posterKey: string | null = null
  let posterUrl: string | null = null

  if (isImage) {
    const optimized = await optimizeImageToWebp(rawBuffer, type)
    if (optimized) {
      finalBuffer = optimized.buffer
      finalType = optimized.contentType
      extension = optimized.extension
      if (optimized.width) width = optimized.width
      if (optimized.height) height = optimized.height
    } else {
      extension = type.split('/')[1]?.replace('jpeg', 'jpg') || 'webp'
    }
  } else if (isVideo) {
    const processed = await optimizeVideoAndPoster(rawBuffer, VIDEO_TYPES[type])
    finalBuffer = processed.buffer
    finalType = processed.contentType
    extension = processed.extension
    if (processed.width) width = processed.width
    if (processed.height) height = processed.height
    if (processed.posterBuffer) {
      posterKey = `${folder}/${base}-${token}-poster.webp`
      const posterTarget = filePathForKey(config, posterKey)
      fs.mkdirSync(path.dirname(posterTarget), { recursive: true })
      fs.writeFileSync(posterTarget, processed.posterBuffer)
      posterUrl = mediaUrl(posterKey)
    }
  }

  const key = `${folder}/${base}-${token}.${extension}`
  const target = filePathForKey(config, key)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, finalBuffer)

  const displayName = `${original || base}.${extension}`
  const alt = cleanString(body.alt, 300) ?? null
  const url = mediaUrl(key)
  const createdAt = nowIso()

  db.prepare(
    `INSERT INTO media (key, url, name, content_type, size, original_size, width, height, alt, poster_key, poster_url, created_at, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET name = excluded.name, alt = excluded.alt, size = excluded.size`,
  ).run(
    key,
    url,
    displayName,
    finalType,
    finalBuffer.byteLength,
    originalSize,
    width,
    height,
    alt,
    posterKey,
    posterUrl,
    createdAt,
    admin.email,
  )

  audit(db, admin, 'media:upload', 'media', key, {
    size: finalBuffer.byteLength,
    originalSize,
    type: finalType,
    hasPoster: Boolean(posterKey),
  })

  return c.json(
    {
      ok: true,
      key,
      url,
      posterUrl,
      name: displayName,
      size: finalBuffer.byteLength,
      originalSize,
      width,
      height,
      contentType: finalType,
    },
    201,
  )
}

export const patchMedia = async (c: Context, db: DatabaseSync, config: ServerConfig, key: string) => {
  const admin = await requireAdmin(c, config)
  if (!safeKey(key)) throw new HttpError(400, 'Invalid media key', 'invalid_key')
  const body = (await c.req.json().catch(() => ({}))) as { alt?: string; name?: string }
  const alt = cleanString(body.alt, 300) ?? null
  const name = cleanString(body.name, 200) ?? null
  if (alt === null && name === null) throw new HttpError(400, 'Nothing to update', 'empty_update')

  const result = db
    .prepare('UPDATE media SET alt = COALESCE(?, alt), name = COALESCE(?, name) WHERE key = ?')
    .run(alt, name, key)
  if (!result.changes) throw new HttpError(404, 'Media not found', 'not_found')
  audit(db, admin, 'media:update', 'media', key, { alt, name })
  return c.json({ ok: true, key, alt, name })
}

export const deleteMedia = async (c: Context, db: DatabaseSync, config: ServerConfig, key: string) => {
  const admin = await requireAdmin(c, config)
  if (!safeKey(key)) throw new HttpError(400, 'Invalid media key', 'invalid_key')
  const now = nowIso()
  const result = db
    .prepare('UPDATE media SET archived_at = ?, archived_by = ? WHERE key = ? AND archived_at IS NULL')
    .run(now, admin.email, key)
  if (!result.changes) throw new HttpError(404, 'Media not found', 'not_found')
  audit(db, admin, 'media:archive', 'media', key, {})
  return c.json({ ok: true, archived: true })
}

export const permanentlyDeleteMediaRow = (db: DatabaseSync, config: ServerConfig, key: string) => {
  if (!safeKey(key)) throw new HttpError(400, 'Invalid media key', 'invalid_key')
  const row = db.prepare('SELECT key, poster_key FROM media WHERE key = ?').get(key) as
    | { key: string; poster_key: string | null }
    | undefined
  const fullPath = filePathForKey(config, key)
  if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath)
  if (row?.poster_key && safeKey(row.poster_key)) {
    const posterPath = filePathForKey(config, row.poster_key)
    if (fs.existsSync(posterPath)) fs.unlinkSync(posterPath)
  }
  db.prepare('DELETE FROM media WHERE key = ?').run(key)
}
