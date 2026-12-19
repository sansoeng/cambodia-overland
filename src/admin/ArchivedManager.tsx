import { useCallback, useEffect, useState } from 'react'
import { FileText, Film, Image as ImageIcon, Mail, RotateCcw, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { api, type ArchivedItem } from './adminApi'
import { SCHEMAS } from './adminSchemas'
import { Badge, Banner, Button, ConfirmDialog, EmptyState, TextInput, formatDate } from './ui'
import { Skeleton } from '@/components/ui/skeleton'

const KIND_TABS: { id: 'all' | 'content' | 'lead' | 'media'; label: string }[] = [
  { id: 'all', label: 'All archived' },
  { id: 'content', label: 'Website content' },
  { id: 'lead', label: 'Enquiries' },
  { id: 'media', label: 'Media & files' },
]

export default function ArchivedManager({ onCountChange }: { onCountChange?: (count: number) => void }) {
  const [items, setItems] = useState<ArchivedItem[]>([])
  const [counts, setCounts] = useState({ all: 0, content: 0, lead: 0, media: 0 })
  const [kind, setKind] = useState<'all' | 'content' | 'lead' | 'media'>('all')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [confirmItem, setConfirmItem] = useState<ArchivedItem | null>(null)
  const [confirmEmpty, setConfirmEmpty] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.listArchived({ kind, q: query.trim() })
      setItems(res.items)
      setCounts(res.counts)
      onCountChange?.(res.counts.all)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load archived items')
    } finally {
      setLoading(false)
    }
  }, [kind, query, onCountChange])

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 180)
    return () => window.clearTimeout(timer)
  }, [load])

  const restore = async (item: ArchivedItem) => {
    setBusyId(item.id)
    setError('')
    try {
      await api.restoreArchived({ kind: item.kind, id: item.id, type: item.type, slug: item.slug })
      toast.success(`Restored “${item.title}”.`)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not restore item')
    } finally {
      setBusyId(null)
    }
  }

  const removePermanent = async (item: ArchivedItem) => {
    setBusyId(item.id)
    setError('')
    try {
      await api.deleteArchivedPermanent({ kind: item.kind, id: item.id, type: item.type, slug: item.slug })
      toast.success(`Permanently deleted “${item.title}”.`)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not permanently delete item')
    } finally {
      setBusyId(null)
    }
  }

  const emptyAll = async () => {
    setBusyId('__empty__')
    setError('')
    try {
      const res = await api.emptyArchived()
      toast.success(`Permanently deleted ${res.deleted} archived item${res.deleted === 1 ? '' : 's'}.`)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not empty archive')
    } finally {
      setBusyId(null)
    }
  }

  const kindBadge = (item: ArchivedItem) => {
    if (item.kind === 'content') {
      const label = item.type ? SCHEMAS[item.type]?.singular ?? item.type : 'Content'
      return <Badge tone="blue">{label}</Badge>
    }
    if (item.kind === 'lead') return <Badge tone="amber">Enquiry</Badge>
    if (item.contentType?.startsWith('video/')) return <Badge tone="slate">Video</Badge>
    return <Badge tone="slate">Media</Badge>
  }

  return (
    <div className="adm-page">
      <header className="adm-page-head">
        <div>
          <p className="adm-eyebrow">Admin <em>·</em> Archived</p>
          <h1 className="adm-title">Archived</h1>
          <p className="adm-sub">
            Items you remove are kept safely here. Restore them anytime, or delete them permanently.
          </p>
        </div>
        <div className="adm-actions">
          <Button onClick={() => void load()} disabled={loading}>Refresh</Button>
          {counts.all > 0 && (
            <Button variant="danger" onClick={() => setConfirmEmpty(true)} disabled={busyId === '__empty__'}>
              <Trash2 className="size-4" /> Empty archive
            </Button>
          )}
        </div>
      </header>

      {error && <Banner tone="error">{error}</Banner>}

      <div className="adm-toolbar">
        <div className="flex flex-wrap items-center gap-1.5">
          {KIND_TABS.map((tab) => (
            <Button
              key={tab.id}
              size="sm"
              variant={kind === tab.id ? 'primary' : 'outline'}
              onClick={() => setKind(tab.id)}
            >
              {tab.label}
              <span className="ml-1 opacity-70">({counts[tab.id]})</span>
            </Button>
          ))}
        </div>
        <TextInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search archived items…"
          className="max-w-xs"
        />
      </div>

      {loading && items.length === 0 ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-md" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState title={counts.all === 0 ? 'Archive is empty' : 'No matching archived items'}>
          {counts.all === 0
            ? 'Anything you remove from Website Content, Enquiries, or Media will appear here so you can restore it later.'
            : 'Try another filter or search term.'}
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-md border border-border bg-card divide-y divide-border">
          {items.map((item) => (
            <div key={`${item.kind}:${item.id}`} className="flex flex-wrap items-center justify-between gap-4 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
                  {item.preview ? (
                    <img src={item.preview} alt="" className="size-full object-cover" loading="lazy" />
                  ) : item.kind === 'lead' ? (
                    <Mail className="size-5 text-muted-foreground" />
                  ) : item.contentType?.startsWith('video/') ? (
                    <Film className="size-5 text-muted-foreground" />
                  ) : item.kind === 'media' ? (
                    <ImageIcon className="size-5 text-muted-foreground" />
                  ) : (
                    <FileText className="size-5 text-muted-foreground" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-medium text-foreground">{item.title}</span>
                    {kindBadge(item)}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    Archived {formatDate(item.archivedAt)}
                    {item.archivedBy ? ` by ${item.archivedBy}` : ''}
                    {item.subtitle && item.kind !== 'content' ? ` · ${item.subtitle}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busyId === item.id}
                  onClick={() => void restore(item)}
                >
                  <RotateCcw className="size-3.5" /> Restore
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  disabled={busyId === item.id}
                  onClick={() => setConfirmItem(item)}
                >
                  <Trash2 className="size-3.5" /> Delete permanently
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmItem)}
        title={`Permanently delete “${confirmItem?.title ?? ''}”?`}
        description="This permanently removes the item and cannot be undone."
        confirmLabel="Delete permanently"
        destructive
        onConfirm={() => {
          if (confirmItem) void removePermanent(confirmItem)
          setConfirmItem(null)
        }}
        onOpenChange={(open) => !open && setConfirmItem(null)}
      />

      <ConfirmDialog
        open={confirmEmpty}
        title={`Empty all ${counts.all} archived item${counts.all === 1 ? '' : 's'}?`}
        description="Every archived page, enquiry, and media file will be permanently deleted. This cannot be undone."
        confirmLabel="Empty archive"
        destructive
        onConfirm={() => {
          void emptyAll()
          setConfirmEmpty(false)
        }}
        onOpenChange={setConfirmEmpty}
      />
    </div>
  )
}
