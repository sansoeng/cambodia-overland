import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Film, FolderOpen, Upload } from 'lucide-react'
import { api, type MediaItem } from './adminApi'
import { uploadOptimisedMedia } from './mediaUtils'
import type { Field } from './adminSchemas'
import { Banner, Button, FieldShell, Modal, Select, TextArea, TextInput, Toggle, cx, formatBytes } from './ui'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'

const pretty = (value: unknown) => {
  try {
    return JSON.stringify(value ?? {}, null, 2)
  } catch {
    return '{}'
  }
}

const blankFor = (fields: Field[] = []): Record<string, unknown> => {
  const item: Record<string, unknown> = {}
  for (const field of fields) {
    if (field.type === 'select') {
      const first = field.options?.[0]
      item[field.key] = typeof first === 'string' ? first : first?.value ?? ''
    } else if (field.type === 'boolean') item[field.key] = false
    else if (field.type === 'list' || field.type === 'objectList') item[field.key] = []
    else if (field.type === 'group') item[field.key] = blankFor(field.fields)
    else if (field.type === 'json') item[field.key] = {}
    else if (field.type === 'color') item[field.key] = '#4a4a4a'
    else item[field.key] = ''
  }
  return item
}

const summarizeItem = (item: Record<string, unknown>, fallback: string) => {
  const rank = typeof item.rank === 'string' && item.rank.trim() ? item.rank.trim() : ''
  const day = typeof item.day === 'string' && item.day.trim() ? item.day.trim() : ''
  const primary = [item.title, item.name, item.heading, item.question, item.q, item.label, item.place].find(
    (v) => typeof v === 'string' && v.trim(),
  ) as string | undefined
  if (rank && primary) return `${rank} · ${primary}`
  if (day && primary) return `${day} · ${primary}`
  if (primary) return primary.length > 64 ? `${primary.slice(0, 64)}…` : primary
  return fallback
}

function MediaPickerModal({
  open,
  kind,
  onClose,
  onSelect,
}: {
  open: boolean
  kind: 'image' | 'video'
  onClose: () => void
  onSelect: (item: MediaItem) => void
}) {
  const [items, setItems] = useState<MediaItem[]>([])
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!open) return
    setLoading(true)
    api
      .listMedia({ limit: 100, offset: 0 })
      .then((res) => {
        const filtered = res.items.filter((item) =>
          kind === 'video' ? item.content_type.startsWith('video/') : item.content_type.startsWith('image/'),
        )
        setItems(filtered)
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [open, kind])

  const visible = query.trim()
    ? items.filter((item) => `${item.name} ${item.alt ?? ''}`.toLowerCase().includes(query.trim().toLowerCase()))
    : items

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={kind === 'video' ? 'Choose a video from Library' : 'Choose a photo from Library'}
      wide
    >
      <div className="flex flex-col gap-4">
        <TextInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={kind === 'video' ? 'Search uploaded videos…' : 'Search uploaded photos…'}
        />
        {loading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Loading library…</p>
        ) : visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {kind === 'video'
              ? 'No uploaded videos yet. Click Upload video to add one.'
              : 'No uploaded photos yet. Click Upload photo to add one.'}
          </p>
        ) : (
          <div className="grid max-h-[420px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
            {visible.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  onSelect(item)
                  onClose()
                }}
                className="group flex flex-col overflow-hidden rounded-md border border-border bg-card text-left transition hover:border-foreground"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                  {kind === 'video' ? (
                    item.poster_url ? (
                      <>
                        <img src={item.poster_url} alt={item.alt ?? item.name} className="size-full object-cover" loading="lazy" />
                        <span className="absolute bottom-1.5 right-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
                          VIDEO
                        </span>
                      </>
                    ) : (
                      <div className="flex size-full items-center justify-center text-muted-foreground">
                        <Film className="size-7" />
                      </div>
                    )
                  ) : (
                    <img src={item.url} alt={item.alt ?? item.name} className="size-full object-cover transition group-hover:scale-105" loading="lazy" />
                  )}
                </div>
                <div className="p-2">
                  <p className="truncate text-xs font-medium">{item.name}</p>
                  <p className="text-[11px] text-muted-foreground">{formatBytes(item.size)}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  )
}

function JsonEditor({
  value,
  onChange,
  rows,
  readOnly = false,
}: {
  value: unknown
  onChange: (value: unknown) => void
  rows?: number
  readOnly?: boolean
}) {
  const [text, setText] = useState(() => pretty(value))
  const [error, setError] = useState('')
  const lastEmitted = useRef<string>('')

  useEffect(() => {
    const next = pretty(value)
    if (lastEmitted.current && lastEmitted.current === next) return
    setText((current) => {
      try {
        return JSON.stringify(JSON.parse(current)) === JSON.stringify(value) ? current : next
      } catch {
        return next
      }
    })
  }, [value])

  return (
    <div className="flex flex-col gap-1.5">
      <TextArea
        value={text}
        rows={rows ?? 12}
        spellCheck={false}
        readOnly={readOnly}
        className="font-mono text-xs leading-relaxed"
        onChange={(event) => {
          if (readOnly) return
          const next = event.target.value
          setText(next)
          try {
            const parsed = JSON.parse(next)
            lastEmitted.current = pretty(parsed)
            setError('')
            onChange(parsed)
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Invalid format')
          }
        }}
      />
      {!readOnly && (
        <span className={cx('text-xs', error ? 'text-[var(--base-negative)]' : 'text-[var(--base-positive)]')}>
          {error ? `Format error — ${error}` : 'Ready'}
        </span>
      )}
    </div>
  )
}

function MediaFieldInput({
  kind,
  value,
  onChange,
  aspect,
  readOnly = false,
}: {
  kind: 'image' | 'video'
  value: unknown
  onChange: (value: unknown) => void
  aspect?: string
  readOnly?: boolean
}) {
  const [uploading, setUploading] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const url = typeof value === 'string' ? value : ''

  const choose = async (file?: File) => {
    if (readOnly || !file) return
    setError('')
    setSaved('')
    setUploading(true)
    try {
      const result = await uploadOptimisedMedia(file, api.uploadMedia)
      onChange(result.url)
      const origKb = Math.round(result.optimised.originalBytes / 1024)
      const optKb = Math.round(result.optimised.optimizedBytes / 1024)
      const label = kind === 'video' ? 'Optimised video' : 'Optimised to WebP'
      setSaved(`${label}: ${result.optimised.name} (${origKb} KB → ${optKb} KB)`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {!readOnly && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept={
              kind === 'video'
                ? 'video/mp4,video/webm,video/quicktime,video/x-m4v'
                : 'image/jpeg,image/png,image/webp,image/avif,image/gif'
            }
            className="hidden"
            onChange={(event) => void choose(event.target.files?.[0])}
          />
          <Button type="button" size="sm" variant="primary" onClick={() => inputRef.current?.click()} disabled={uploading}>
            <Upload className="size-3.5" />
            {uploading
              ? kind === 'video'
                ? 'Optimising video…'
                : 'Converting to WebP…'
              : kind === 'video'
                ? 'Upload video'
                : 'Upload photo'}
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => setPickerOpen(true)}>
            <FolderOpen className="size-3.5" /> Choose from Library
          </Button>
          {url && (
            <Button type="button" size="sm" variant="ghost" onClick={() => onChange('')}>
              Clear
            </Button>
          )}
        </div>
      )}

      <TextInput
        value={url}
        placeholder={kind === 'video' ? 'Or paste a video link…' : 'Or paste a photo link…'}
        readOnly={readOnly}
        onChange={(event) => onChange(event.target.value)}
      />

      {saved && <span className="text-xs text-[var(--base-positive)]">{saved}</span>}
      {error && <Banner tone="error">{error}</Banner>}

      {url && kind === 'image' && (
        <figure className="adm-image-preview">
          <div className={`adm-image-frame${aspect ? '' : ' is-natural'}`} style={aspect ? { aspectRatio: aspect } : undefined}>
            <img src={url} alt="" loading="lazy" />
          </div>
          <figcaption className="adm-image-meta">
            <span>{aspect ? `Preview · ${aspect.replace(/\s/g, '')}` : 'Preview'}</span>
            <a href={url} target="_blank" rel="noopener noreferrer">Open full size ↗</a>
          </figcaption>
        </figure>
      )}

      {url && kind === 'video' && (
        <figure className="adm-image-preview">
          <div className="adm-image-frame" style={{ aspectRatio: aspect || '16 / 9' }}>
            <video src={url} controls playsInline preload="metadata" className="size-full object-cover" />
          </div>
          <figcaption className="adm-image-meta">
            <span>Video preview</span>
            <a href={url} target="_blank" rel="noopener noreferrer">Open video ↗</a>
          </figcaption>
        </figure>
      )}

      <MediaPickerModal
        open={pickerOpen}
        kind={kind}
        onClose={() => setPickerOpen(false)}
        onSelect={(item) => onChange(item.url)}
      />
    </div>
  )
}

export function FieldEditor({
  field,
  value,
  onChange,
  readOnly = false,
}: {
  field: Field
  value: unknown
  onChange: (value: unknown) => void
  readOnly?: boolean
}) {
  if (field.type === 'group') {
    const object = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
    return (
      <div className="adm-subcard adm-span-2">
        {field.label && <p className="adm-label mb-1">{field.label}</p>}
        {field.hint && <p className="adm-hint mb-3">{field.hint}</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          {(field.fields ?? []).map((sub) => (
            <FieldEditor
              key={sub.key}
              field={sub}
              value={object[sub.key]}
              onChange={(next) => onChange({ ...object, [sub.key]: next })}
              readOnly={readOnly}
            />
          ))}
        </div>
      </div>
    )
  }

  if (field.type === 'objectList') {
    const items = Array.isArray(value) ? (value as Record<string, unknown>[]) : []
    const update = (index: number, next: Record<string, unknown>) => {
      if (readOnly) return
      const copy = [...items]
      copy[index] = next
      onChange(copy)
    }
    return (
      <div className="flex flex-col gap-2 adm-span-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="adm-label">{field.label}</span>
            {field.hint && <p className="adm-hint mt-0.5">{field.hint}</p>}
          </div>
          {!readOnly && (
            <Button type="button" size="sm" onClick={() => onChange([...items, blankFor(field.itemFields)])}>
              + Add {field.itemLabel ?? 'item'}
            </Button>
          )}
        </div>
        {items.length === 0 && (
          <p className="adm-hint rounded-[4px] border border-dashed border-[color:var(--adm-line)] px-3 py-4">
            No {(field.itemLabel ?? 'item').toLowerCase()}s added yet.
          </p>
        )}
        <div className="flex flex-col gap-3">
          {items.map((item, index) => (
            <Collapsible key={index} defaultOpen={index === 0} className="adm-item">
              <div className="adm-item-head">
                <CollapsibleTrigger asChild>
                  <Button type="button" size="sm" variant="ghost" className="group gap-2 px-1">
                    <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" />
                    <span className="adm-item-title">
                      {summarizeItem(item, `${field.itemLabel ?? 'Item'} ${index + 1}`)}
                    </span>
                  </Button>
                </CollapsibleTrigger>
                {!readOnly && (
                  <div className="adm-item-actions">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={index === 0}
                      title="Move up"
                      onClick={() => {
                        const copy = [...items]
                        ;[copy[index - 1], copy[index]] = [copy[index], copy[index - 1]]
                        onChange(copy)
                      }}
                    >
                      ↑
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={index === items.length - 1}
                      title="Move down"
                      onClick={() => {
                        const copy = [...items]
                        ;[copy[index + 1], copy[index]] = [copy[index], copy[index + 1]]
                        onChange(copy)
                      }}
                    >
                      ↓
                    </Button>
                    <Button type="button" size="sm" variant="danger" onClick={() => onChange(items.filter((_, i) => i !== index))}>
                      Remove
                    </Button>
                  </div>
                )}
              </div>
              <CollapsibleContent>
                <div className="grid gap-3 pt-2 sm:grid-cols-2">
                  {(field.itemFields ?? []).map((sub) => (
                    <FieldEditor
                      key={sub.key}
                      field={sub}
                      value={item[sub.key]}
                      onChange={(next) => update(index, { ...item, [sub.key]: next })}
                      readOnly={readOnly}
                    />
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>
      </div>
    )
  }

  if (field.type === 'list') {
    const items = Array.isArray(value) ? (value as string[]) : []
    return (
      <div className="flex flex-col gap-2 adm-span-2">
        <div>
          <span className="adm-label">{field.label}</span>
          {field.hint && <p className="adm-hint mt-0.5">{field.hint}</p>}
        </div>
        <div className="flex flex-col gap-2">
          {items.map((item, index) => (
            <div key={index} className="flex items-start gap-2">
              {field.multiline ? (
                <TextArea
                  rows={field.rows ?? 3}
                  value={typeof item === 'string' ? item : ''}
                  placeholder={field.placeholder}
                  readOnly={readOnly}
                  onChange={(event) => {
                    const copy = [...items]
                    copy[index] = event.target.value
                    onChange(copy)
                  }}
                />
              ) : (
                <TextInput
                  value={typeof item === 'string' ? item : ''}
                  placeholder={field.placeholder}
                  readOnly={readOnly}
                  onChange={(event) => {
                    const copy = [...items]
                    copy[index] = event.target.value
                    onChange(copy)
                  }}
                />
              )}
              {!readOnly && (
                <Button type="button" size="sm" variant="ghost" onClick={() => onChange(items.filter((_, i) => i !== index))}>
                  ✕
                </Button>
              )}
            </div>
          ))}
        </div>
        {!readOnly && (
          <div>
            <Button type="button" size="sm" onClick={() => onChange([...items, ''])}>
              + Add {field.itemLabel ?? 'line'}
            </Button>
          </div>
        )}
      </div>
    )
  }

  if (field.type === 'json') {
    return (
      <div className="flex flex-col gap-1.5 adm-span-2">
        <span className="adm-label">{field.label}</span>
        <JsonEditor value={value} onChange={onChange} rows={field.rows} readOnly={readOnly} />
      </div>
    )
  }

  if (field.type === 'boolean') {
    return (
      <div className="flex flex-col gap-1.5 adm-span-2">
        <span className="adm-label">{field.label}</span>
        {field.hint && <p className="adm-hint">{field.hint}</p>}
        <Toggle checked={Boolean(value)} onChange={onChange} label={Boolean(value) ? 'Yes' : 'No'} disabled={readOnly} />
      </div>
    )
  }

  if (field.type === 'image') {
    return (
      <FieldShell label={field.label} hint={field.hint} required={field.required} wide={field.wide ?? true}>
        <MediaFieldInput kind="image" value={value} onChange={onChange} aspect={field.aspect} readOnly={readOnly} />
      </FieldShell>
    )
  }

  if (field.type === 'video') {
    return (
      <FieldShell label={field.label} hint={field.hint} required={field.required} wide={field.wide ?? true}>
        <MediaFieldInput kind="video" value={value} onChange={onChange} aspect={field.aspect} readOnly={readOnly} />
      </FieldShell>
    )
  }

  if (field.type === 'color') {
    const hex = typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : '#4a4a4a'
    return (
      <FieldShell label={field.label} hint={field.hint} required={field.required} wide={field.wide}>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={hex}
            disabled={readOnly}
            onChange={(event) => onChange(event.target.value)}
            className="h-9 w-12 cursor-pointer rounded border border-border bg-transparent p-0.5"
          />
          <TextInput
            value={String(value ?? '')}
            placeholder="#4a4a4a"
            readOnly={readOnly}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
      </FieldShell>
    )
  }

  if (field.type === 'date') {
    return (
      <FieldShell label={field.label} hint={field.hint} required={field.required} wide={field.wide}>
        <TextInput
          type="date"
          value={String(value ?? '')}
          readOnly={readOnly}
          onChange={(event) => onChange(event.target.value)}
        />
      </FieldShell>
    )
  }

  if (field.type === 'select') {
    const normalized = (field.options ?? []).map((option) =>
      typeof option === 'string' ? { value: option, label: option } : option,
    )
    return (
      <FieldShell label={field.label} hint={field.hint} required={field.required} wide={field.wide}>
        <Select
          value={String(value ?? normalized[0]?.value ?? '')}
          disabled={readOnly}
          onChange={(event) => onChange(event.target.value)}
        >
          {normalized.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </FieldShell>
    )
  }

  if (field.type === 'textarea') {
    return (
      <FieldShell label={field.label} hint={field.hint} required={field.required} wide={field.wide ?? true}>
        <TextArea
          rows={field.rows ?? 4}
          value={String(value ?? '')}
          placeholder={field.placeholder}
          readOnly={readOnly}
          onChange={(event) => onChange(event.target.value)}
        />
      </FieldShell>
    )
  }

  if (field.type === 'number') {
    return (
      <FieldShell label={field.label} hint={field.hint} required={field.required} wide={field.wide}>
        <TextInput
          type="number"
          value={value === undefined || value === null ? '' : String(value)}
          readOnly={readOnly}
          onChange={(event) => onChange(event.target.value === '' ? undefined : Number(event.target.value))}
        />
      </FieldShell>
    )
  }

  return (
    <FieldShell label={field.label} hint={field.hint} required={field.required} wide={field.wide}>
      <TextInput
        value={String(value ?? '')}
        placeholder={field.placeholder}
        readOnly={readOnly}
        onChange={(event) => onChange(event.target.value)}
      />
    </FieldShell>
  )
}
