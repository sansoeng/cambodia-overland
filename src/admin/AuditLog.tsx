import { useCallback, useEffect, useState } from 'react'
import { api, type AuditItem } from './adminApi'
import { SCHEMAS } from './adminSchemas'
import { Badge, Banner, Button, EmptyState, formatDate } from './ui'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

const PAGE_SIZE = 50

const ACTION_LABELS: Record<string, { label: string; tone: 'green' | 'blue' | 'amber' | 'red' | 'slate' }> = {
  stage: { label: 'Saved draft', tone: 'blue' },
  'stage:patch': { label: 'Updated content', tone: 'blue' },
  promote: { label: 'Published live', tone: 'green' },
  publish_staging: { label: 'Published all changes', tone: 'green' },
  duplicate: { label: 'Duplicated item', tone: 'slate' },
  archive: { label: 'Moved to Archived', tone: 'amber' },
  restore: { label: 'Restored from Archived', tone: 'green' },
  'delete:permanent': { label: 'Permanently deleted', tone: 'red' },
  'archive:empty': { label: 'Emptied Archive', tone: 'red' },
  'media:upload': { label: 'Uploaded media', tone: 'blue' },
  'media:update': { label: 'Updated media details', tone: 'slate' },
  'media:archive': { label: 'Archived media', tone: 'amber' },
  'media:restore': { label: 'Restored media', tone: 'green' },
  'media:delete_permanent': { label: 'Deleted media permanently', tone: 'red' },
  'lead:update': { label: 'Updated enquiry', tone: 'slate' },
  'lead:reply': { label: 'Replied to enquiry', tone: 'green' },
  'lead:archive': { label: 'Archived enquiry', tone: 'amber' },
  'lead:restore': { label: 'Restored enquiry', tone: 'green' },
  'lead:delete_permanent': { label: 'Deleted enquiry permanently', tone: 'red' },
  'settings:stage': { label: 'Updated site settings', tone: 'blue' },
  'backup:download': { label: 'Downloaded backup', tone: 'slate' },
  revalidate: { label: 'Refreshed live site', tone: 'slate' },
}

export function formatAction(action: string) {
  return ACTION_LABELS[action] ?? { label: action.replace(/[_:]/g, ' '), tone: 'slate' as const }
}

export default function AuditLog() {
  const [items, setItems] = useState<AuditItem[]>([])
  const [total, setTotal] = useState(0)
  const [offset, setOffset] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async (nextOffset = 0) => {
    setLoading(true)
    setError('')
    try {
      const result = await api.listAudit({ limit: PAGE_SIZE, offset: nextOffset })
      setItems(result.items)
      setTotal(result.total)
      setOffset(nextOffset)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load activity history')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load(0)
  }, [load])

  return (
    <div className="adm-page">
      <header className="adm-page-head">
        <div>
          <p className="adm-eyebrow">Admin <em>·</em> Activity</p>
          <h1 className="adm-title">Activity History</h1>
          <p className="adm-sub">Recent edits, uploads, and publishes by your team.</p>
        </div>
        <div className="adm-actions">
          <Button onClick={() => void load(offset)} disabled={loading}>Refresh</Button>
        </div>
      </header>

      {error && <Banner tone="error">{error}</Banner>}

      {loading && items.length === 0 ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-md" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState title="No activity yet">Changes you make in the admin will appear here.</EmptyState>
      ) : (
        <div className="overflow-hidden rounded-md border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Team member</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Item</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, index) => {
                const info = formatAction(item.action)
                const sectionLabel = item.resource_type ? SCHEMAS[item.resource_type]?.singular ?? item.resource_type : ''
                return (
                  <TableRow key={item.id ?? `${item.created_at}-${index}`}>
                    <TableCell><span className="text-xs text-muted-foreground">{formatDate(item.created_at)}</span></TableCell>
                    <TableCell><span className="text-xs">{item.actor}</span></TableCell>
                    <TableCell><Badge tone={info.tone}>{info.label}</Badge></TableCell>
                    <TableCell>
                      <span className="text-xs text-muted-foreground">
                        {sectionLabel}{item.resource_id ? ` · ${item.resource_id}` : ''}
                      </span>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {total > PAGE_SIZE && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(event) => { event.preventDefault(); if (offset > 0) void load(offset - PAGE_SIZE) }}
                className={offset === 0 ? 'pointer-events-none opacity-40' : undefined}
              />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" isActive onClick={(event) => event.preventDefault()}>
                {Math.floor(offset / PAGE_SIZE) + 1}
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(event) => { event.preventDefault(); if (offset + PAGE_SIZE < total) void load(offset + PAGE_SIZE) }}
                className={offset + PAGE_SIZE >= total ? 'pointer-events-none opacity-40' : undefined}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  )
}
