import { useCallback, useEffect, useRef, useState } from 'react'
import { Film, MoreHorizontal, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { api, type MediaItem } from './adminApi'
import { uploadOptimisedMedia } from './mediaUtils'
import { Badge, Banner, Button, ConfirmDialog, EmptyState, Modal, TextInput, formatBytes, formatDate } from './ui'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export default function MediaManager() {
  const [items, setItems] = useState<MediaItem[]>([])
  const [total, setTotal] = useState(0)
  const [bytes, setBytes] = useState(0)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const [uploadValue, setUploadValue] = useState(0)
  const [selected, setSelected] = useState<MediaItem | null>(null)
  const [alt, setAlt] = useState('')
  const [name, setName] = useState('')
  const [confirmState, setConfirmState] = useState<{
    title: string
    description: string
    action: () => void
  } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await api.listMedia({ limit: 100 })
      setItems(result.items)
      setTotal(result.total)
      setBytes(result.bytes)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load media library')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const uploadFiles = async (files: FileList | File[]) => {
    const list = [...files]
    if (!list.length) return
    setUploading(true)
    setError('')
    let done = 0
    let totalSaved = 0
    for (const file of list) {
      const isVideo = file.type.startsWith('video/')
      setProgress(
        isVideo
          ? `Optimising video ${done + 1} of ${list.length}: ${file.name}…`
          : `Converting ${done + 1} of ${list.length} to WebP: ${file.name}…`,
      )
      setUploadValue(Math.round((done / list.length) * 100))
      try {
        const result = await uploadOptimisedMedia(file, api.uploadMedia)
        const saved = Math.max(0, result.optimised.originalBytes - result.optimised.optimizedBytes)
        totalSaved += saved
      } catch (err) {
        setError(err instanceof Error ? err.message : `Could not upload ${file.name}`)
        break
      }
      done += 1
      setUploadValue(Math.round((done / list.length) * 100))
    }
    if (done > 0) {
      toast.success(
        `Uploaded ${done} file${done === 1 ? '' : 's'}.` +
          (totalSaved > 0 ? ` Optimised & saved ${formatBytes(totalSaved)}.` : ''),
      )
    }
    setProgress('')
    setUploading(false)
    if (inputRef.current) inputRef.current.value = ''
    await load()
  }

  const copy = async (item: MediaItem) => {
    try {
      await navigator.clipboard.writeText(new URL(item.url, location.origin).href)
      toast.success('Link copied.')
    } catch {
      setError('Could not copy the link. Open the file and copy it from the address bar.')
    }
  }

  const remove = (item: MediaItem) => {
    setConfirmState({
      title: `Move “${item.name}” to Archived?`,
      description: 'You can restore this file anytime from the Archived tab, or delete it permanently there.',
      action: () => {
        void (async () => {
          setError('')
          try {
            await api.deleteMedia(item.key)
            toast.success('Moved to Archived. You can restore it anytime from the Archived tab.')
            setSelected(null)
            await load()
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not archive file')
          }
        })()
      },
    })
  }

  const saveMeta = async () => {
    if (!selected) return
    try {
      await api.patchMedia(selected.key, { alt, name })
      toast.success('File details saved.')
      setSelected(null)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save details')
    }
  }

  return (
    <div className="adm-page">
      <header className="adm-page-head">
        <div>
          <p className="adm-eyebrow">Admin <em>·</em> Media Library</p>
          <h1 className="adm-title">Photos &amp; Videos</h1>
          <p className="adm-sub">
            {total} {total === 1 ? 'file' : 'files'} · {formatBytes(bytes)} · Photos auto-convert to WebP &amp; videos generate WebP previews
          </p>
        </div>
        <div className="adm-actions">
          <Button onClick={() => void load()} disabled={loading}>Refresh</Button>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm,video/quicktime,video/x-m4v,application/pdf"
            className="hidden"
            onChange={(event) => event.target.files && void uploadFiles(event.target.files)}
          />
          <Button variant="primary" onClick={() => inputRef.current?.click()} disabled={uploading}>
            <Upload className="size-4" />
            {uploading ? 'Optimising…' : 'Upload photos or videos'}
          </Button>
        </div>
      </header>

      {error && <Banner tone="error">{error}</Banner>}

      <div
        className="adm-dropzone"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          if (event.dataTransfer.files?.length) void uploadFiles(event.dataTransfer.files)
        }}
      >
        <p className="text-sm font-medium">Drop photos, videos, or PDFs here</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Images (JPG, PNG, WebP, GIF) are automatically resized and converted to fast WebP. Videos (MP4, MOV, WebM up to 100 MB) are optimised for web playback with an automatic WebP cover frame.
        </p>
        {uploading && (
          <div className="mx-auto mt-4 max-w-md space-y-2">
            <Progress value={uploadValue} />
            <p className="text-xs text-muted-foreground">{progress}</p>
          </div>
        )}
      </div>

      {loading && items.length === 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/3] w-full rounded-md" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState title="No photos or videos yet">
          Upload your first photo or video above — it will be optimised automatically.
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const isVideo = item.content_type.startsWith('video/')
            const isImage = item.content_type.startsWith('image/')
            const savedBytes =
              item.original_size && item.original_size > item.size ? item.original_size - item.size : 0
            return (
              <div
                key={item.key}
                className="group overflow-hidden rounded-md border border-border bg-card transition hover:border-foreground/40"
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelected(item)
                    setAlt(item.alt ?? '')
                    setName(item.name)
                  }}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-muted"
                >
                  {isVideo ? (
                    item.poster_url ? (
                      <>
                        <img src={item.poster_url} alt={item.alt ?? item.name} className="size-full object-cover" loading="lazy" />
                        <span className="absolute bottom-2 left-2 rounded bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white">
                          VIDEO · WebP cover
                        </span>
                      </>
                    ) : (
                      <div className="flex size-full flex-col items-center justify-center gap-1 text-muted-foreground">
                        <Film className="size-8" />
                        <span className="text-xs">Video</span>
                      </div>
                    )
                  ) : isImage ? (
                    <img src={item.url} alt={item.alt ?? item.name} className="size-full object-cover transition group-hover:scale-105" loading="lazy" />
                  ) : (
                    <div className="flex size-full items-center justify-center text-xs font-medium text-muted-foreground">
                      PDF Document
                    </div>
                  )}
                </button>
                <div className="flex items-start justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium" title={item.name}>{item.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatBytes(item.size)}
                      {item.width && item.height ? ` · ${item.width}×${item.height}` : ''}
                    </p>
                    {savedBytes > 0 && (
                      <div className="mt-1">
                        <Badge tone="green">Saved {formatBytes(savedBytes)}</Badge>
                      </div>
                    )}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"
                        aria-label="File actions"
                      >
                        <MoreHorizontal className="size-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => {
                          setSelected(item)
                          setAlt(item.alt ?? '')
                          setName(item.name)
                        }}
                      >
                        Edit details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => void copy(item)}>Copy link</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => window.open(item.url, '_blank')}>Open in new tab ↗</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive" onClick={() => remove(item)}>
                        Move to Archived
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name ?? 'File details'} wide>
        {selected && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="overflow-hidden rounded-md border border-border bg-muted">
              {selected.content_type.startsWith('video/') ? (
                <video
                  src={selected.url}
                  poster={selected.poster_url ?? undefined}
                  controls
                  playsInline
                  className="aspect-video w-full object-contain bg-black"
                />
              ) : selected.content_type.startsWith('image/') ? (
                <img src={selected.url} alt={selected.alt ?? selected.name} className="w-full object-contain" />
              ) : (
                <div className="flex aspect-video items-center justify-center text-sm text-muted-foreground">
                  PDF Document
                </div>
              )}
            </div>
            <div className="flex flex-col gap-4">
              <div>
                <label className="adm-label">File name</label>
                <TextInput value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
              </div>
              <div>
                <label className="adm-label">Photo description (alt text)</label>
                <TextInput
                  value={alt}
                  onChange={(e) => setAlt(e.target.value)}
                  placeholder="Describe what is shown in this photo or video…"
                  className="mt-1"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Uploaded {formatDate(selected.created_at)} · {formatBytes(selected.size)}
                {selected.width && selected.height ? ` · ${selected.width}×${selected.height}px` : ''}
              </p>
              <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                <Button variant="primary" onClick={() => void saveMeta()}>Save details</Button>
                <Button variant="outline" onClick={() => void copy(selected)}>Copy link</Button>
                <Button variant="danger" onClick={() => remove(selected)}>Move to Archived</Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        confirmLabel="Move to Archived"
        destructive
        onConfirm={() => {
          confirmState?.action()
          setConfirmState(null)
        }}
        onOpenChange={(open) => !open && setConfirmState(null)}
      />
    </div>
  )
}
