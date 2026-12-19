import { useEffect, useRef, useState } from 'react'
import {
  Archive,
  Command as CommandIcon,
  Compass,
  ExternalLink,
  FileText,
  HelpCircle,
  Home,
  Image as ImageIcon,
  Landmark,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Newspaper,
  Scale,
  Search,
  Settings,
  ScrollText,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react'
import { api, ApiError, hasPermission, roleLabel, type AdminPermission, type Me } from './adminApi'
import { SCHEMAS, navSchemas } from './adminSchemas'
import { publicSiteUrl } from './adminUrls'
import { canLeaveEditor } from './leaveGuard'
import ArchivedManager from './ArchivedManager'
import ContentManager from './ContentManager'
import Dashboard from './Dashboard'
import LeadsManager from './LeadsManager'
import MediaManager from './MediaManager'
import SettingsManager from './SettingsManager'
import AuditLog from './AuditLog'
import AdminUsersManager from './AdminUsersManager'
import ArrowButton from '../ArrowButton'
import { Button, Spinner, cn } from './ui'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Toaster } from '@/components/ui/sonner'
import './admin.css'
import './base.css'
import './base-overrides.css'

const ADMIN_HOST = 'admin.cambodiaoverlandtravel.com'

const typeIcons = {
  homepage: Home,
  tours: Compass,
  regions: MapPin,
  stories: Newspaper,
  reviews: Star,
  faq: HelpCircle,
  about: Landmark,
  ethical: ShieldCheck,
  pages: FileText,
  legal: Scale,
} as const

const operationsNav = [
  { hash: '#/leads', label: 'Enquiries', icon: Mail, permission: 'leads:read' as AdminPermission },
  { hash: '#/media', label: 'Photos & Videos', icon: ImageIcon, permission: 'media:read' as AdminPermission },
  { hash: '#/archived', label: 'Archived', icon: Archive, permission: 'archived:read' as AdminPermission },
  { hash: '#/settings', label: 'Site Settings', icon: Settings, permission: 'settings:read' as AdminPermission },
  { hash: '#/audit', label: 'Activity', icon: ScrollText, permission: 'audit:read' as AdminPermission },
  { hash: '#/users', label: 'Admin Users', icon: Users, permission: 'users:manage' as AdminPermission },
]

const SECTION_PERMISSIONS: Record<string, AdminPermission> = {
  dashboard: 'overview:read',
  leads: 'leads:read',
  media: 'media:read',
  archived: 'archived:read',
  settings: 'settings:read',
  audit: 'audit:read',
  users: 'users:manage',
}

const canAccessRoute = (me: Pick<Me, 'permissions'>, section: string, param?: string): boolean => {
  if (section === 'content') {
    return Boolean(param && SCHEMAS[param] && hasPermission(me, 'content:read'))
  }
  const permission = SECTION_PERMISSIONS[section]
  return permission ? hasPermission(me, permission) : false
}

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  not_allowed: 'This Telegram account is not registered as an active admin.',
  invalid_phone: 'Enter a valid Cambodian phone number registered by the super admin.',
  not_registered: 'This phone number is not registered as an admin. Ask the super admin to add it in Admin Users.',
  phone_required: 'Telegram did not share a verified phone number. Please allow phone number sharing to sign in.',
  phone_mismatch: 'The Telegram account phone number does not match the phone number you entered.',
  telegram_mismatch: 'This Telegram account is not linked to that phone number.',
  forbidden_role: 'Your role does not allow this action.',
  cancelled: 'Telegram sign-in was cancelled.',
  state_expired: 'Sign-in session expired. Please try again.',
  ip_changed: 'Your IP address changed. Please sign in with Telegram again.',
  not_configured: 'Telegram OIDC is not configured on the server yet.',
}

export default function AdminApp() {
  const [me, setMe] = useState<Me | null>(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState<{ message: string; status?: number } | null>(null)
  const [hash, setHash] = useState(() => location.hash || '#/dashboard')
  const [commandOpen, setCommandOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [archivedCount, setArchivedCount] = useState(0)
  const pendingHash = useRef<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const callbackErr = params.get('auth_error')
    if (callbackErr) {
      setAuthError({ message: AUTH_ERROR_MESSAGES[callbackErr] ?? 'Telegram sign-in failed. Please try again.' })
      params.delete('auth_error')
      const clean = params.toString()
      history.replaceState(null, '', `${location.pathname}${clean ? `?${clean}` : ''}${location.hash}`)
    }

    const onAdminHost =
      location.hostname === ADMIN_HOST ||
      location.hostname.startsWith('admin.') ||
      location.hostname === 'localhost' ||
      location.hostname === '127.0.0.1' ||
      location.pathname.startsWith('/admin')
    if (!onAdminHost) {
      setLoading(false)
      return
    }
    api
      .me()
      .then((identity) => {
        setMe(identity)
        setAuthError(null)
        if (hasPermission(identity, 'overview:read')) {
          api.overview().then((ov) => setArchivedCount(ov.archivedCount ?? 0)).catch(() => undefined)
        }
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 401 && err.code === 'unauthenticated') return
        setAuthError({
          message: err instanceof ApiError ? err.message : err instanceof Error ? err.message : 'Could not reach the admin API',
          status: err instanceof ApiError ? err.status : undefined,
        })
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    let current = location.hash || '#/dashboard'
    const onHash = () => {
      const next = location.hash || '#/dashboard'
      if (next === current) return
      if (next === pendingHash.current) {
        pendingHash.current = null
        current = next
        setHash(next)
        return
      }
      if (!canLeaveEditor()) {
        history.replaceState(null, '', current)
        return
      }
      current = next
      setHash(next)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen((open) => !open)
      }
      if (event.key === 'Escape') setSidebarOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Keep every role inside the sections its permissions allow (viewers land on Content).
  useEffect(() => {
    if (loading || !me) return
    const currentRoute = (location.hash || '#/dashboard').replace(/^#\/?/, '') || 'dashboard'
    const [currentSection, currentParam] = currentRoute.split('/')
    if (canAccessRoute(me, currentSection, currentParam)) return
    const fallback = hasPermission(me, 'content:read') ? '#/content/homepage' : '#/dashboard'
    pendingHash.current = null
    if (location.hash !== fallback) history.replaceState(null, '', fallback)
    setHash(fallback)
  }, [loading, me, hash])

  if (loading) {
    return (
      <div className="adm-app adm-login-main">
        <Spinner label="Signing you in" />
      </div>
    )
  }

  if (!me) {
    return <LoginScreen error={authError} />
  }

  const navigate = (next: string) => {
    const target = next.replace(/^#/, '')
    const current = location.hash.replace(/^#/, '') || 'dashboard'
    const [targetSection, targetParam] = target.replace(/^\/?/, '').split('/')
    if (!canAccessRoute(me, targetSection || 'dashboard', targetParam)) {
      setCommandOpen(false)
      return
    }
    setSidebarOpen(false)
    if (target === current) {
      setCommandOpen(false)
      return
    }
    if (!canLeaveEditor()) return
    pendingHash.current = `#${target}`
    location.hash = target
    setCommandOpen(false)
  }

  const route = hash.replace(/^#\/?/, '') || 'dashboard'
  const [section, param] = route.split('/')
  const contentSchema = section === 'content' && param ? SCHEMAS[param] : undefined
  const routeAllowed = canAccessRoute(me, section, param)
  const workspaceLabel = hasPermission(me, 'overview:read') ? 'Operations' : 'Content'
  const breadcrumb =
    contentSchema?.label ??
    (section === 'leads'
      ? 'Enquiries'
      : section === 'media'
        ? 'Photos & Videos'
        : section === 'archived'
          ? 'Archived'
          : section === 'settings'
            ? 'Site Settings'
            : section === 'audit'
              ? 'Activity'
              : section === 'users'
                ? 'Admin Users'
                : 'Dashboard')

  let page: React.ReactNode
  if (!routeAllowed) {
    page = <div className="adm-page"><Spinner label="Opening your workspace" /></div>
  } else if (contentSchema) {
    page = <ContentManager key={param} type={param} readOnly={!hasPermission(me, 'content:write')} />
  } else if (section === 'leads') {
    page = <LeadsManager />
  } else if (section === 'media') {
    page = <MediaManager />
  } else if (section === 'archived') {
    page = <ArchivedManager onCountChange={setArchivedCount} />
  } else if (section === 'settings') {
    page = <SettingsManager />
  } else if (section === 'audit') {
    page = <AuditLog />
  } else if (section === 'users') {
    page = <AdminUsersManager />
  } else {
    page = <Dashboard me={me} onNavigate={navigate} />
  }

  const signOut = () => {
    void api.logout().finally(() => {
      setMe(null)
      setAuthError(null)
    })
  }

  const staging = () =>
    location.hostname.startsWith('admin.') ? 'https://staging.cambodiaoverlandtravel.com/' : '/#/'

  const homeHash = hasPermission(me, 'content:read') ? '#/content/homepage' : '#/dashboard'
  const visibleOperations = operationsNav.filter((item) => hasPermission(me, item.permission))
  const navProps = { hash, section, param, me, navigate, archivedCount }

  return (
    <div className="adm-app">
      <div className="adm-shell">
        <aside id="adm-sidebar" className={cn('adm-sidebar', sidebarOpen && 'is-open')} aria-label="Admin navigation">
          <SidebarInner {...navProps} />
        </aside>
        {sidebarOpen && (
          <button type="button" className="adm-scrim" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />
        )}

        <div className="adm-body">
          <header className="adm-topbar">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                className="adm-menu-btn"
                aria-label="Open navigation"
                aria-controls="adm-sidebar"
                aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="size-5" />
              </button>
              <Breadcrumb className="hidden md:block">
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href={homeHash} onClick={(event) => { event.preventDefault(); navigate(homeHash) }}>
                      Overland
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink href={homeHash} onClick={(event) => { event.preventDefault(); navigate(homeHash) }}>
                      {workspaceLabel}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{breadcrumb}</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <span className="truncate text-sm font-medium md:hidden">{breadcrumb}</span>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setCommandOpen(true)} className="gap-2 text-muted-foreground">
                <Search className="size-4" />
                <span className="hidden sm:inline">Search</span>
                <span className="ml-1 hidden rounded border px-1.5 py-0.5 font-mono text-[10px] sm:inline">⌘K</span>
              </Button>
              <Button variant="ghost" size="sm" className="adm-live-link" onClick={() => window.open(publicSiteUrl('/'), '_blank')}>
                Live site <ExternalLink className="size-3.5" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex size-9 items-center justify-center rounded-full transition-colors hover:bg-accent"
                    aria-label="Account menu"
                  >
                    <Avatar className="size-8">
                      {me.picture && <AvatarImage src={me.picture} alt={me.name || me.email} />}
                      <AvatarFallback className="bg-primary text-[10px] text-primary-foreground">
                        {(me.name || me.email).replace(/^@/, '').slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuLabel>
                    <p className="truncate text-sm">{me.name || me.email}</p>
                    <p className="text-xs font-normal text-muted-foreground">
                      {me.username ? `@${me.username}` : me.email} · {roleLabel(me.role)}
                    </p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => window.open(publicSiteUrl('/'), '_blank')}>
                    <ExternalLink className="size-4" /> View live site
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => window.open(staging(), '_blank')}>
                    <ExternalLink className="size-4" /> View staging
                  </DropdownMenuItem>
                  {hasPermission(me, 'settings:read') && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => navigate('#/settings')}>
                        <Settings className="size-4" /> Settings
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={signOut}>
                    <LogOut className="size-4" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main className="adm-main">{page}</main>
        </div>
      </div>

      <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
        <CommandInput placeholder="Search content and operations…" />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandGroup heading="Content">
            {navSchemas.map((schema) => {
              const Icon = typeIcons[schema.type as keyof typeof typeIcons] ?? FileText
              return (
                <CommandItem key={schema.type} value={schema.label} onSelect={() => navigate(`#/content/${schema.type}`)}>
                  <Icon className="size-4" />
                  {schema.label}
                </CommandItem>
              )
            })}
          </CommandGroup>
          {visibleOperations.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Operations">
                {visibleOperations.map((item) => (
                  <CommandItem key={item.hash} value={item.label} onSelect={() => navigate(item.hash)}>
                    <item.icon className="size-4" />
                    {item.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
          <CommandSeparator />
          <CommandGroup heading="Quick actions">
            {hasPermission(me, 'overview:read') && (
              <CommandItem value="Dashboard" onSelect={() => navigate('#/dashboard')}>
                <LayoutDashboard className="size-4" /> Dashboard
              </CommandItem>
            )}
            <CommandItem value="View live site" onSelect={() => window.open(publicSiteUrl('/'), '_blank')}>
              <ExternalLink className="size-4" /> View live site
            </CommandItem>
            <CommandItem value="View staging" onSelect={() => window.open(staging(), '_blank')}>
              <CommandIcon className="size-4" /> View staging
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      <Toaster position="bottom-right" richColors closeButton />
    </div>
  )
}

function SidebarInner({
  me,
  hash,
  section,
  param,
  navigate,
  archivedCount,
}: {
  me: Me
  hash: string
  section: string
  param?: string
  navigate: (next: string) => void
  archivedCount: number
}) {
  const homeHash = hasPermission(me, 'content:read') ? '#/content/homepage' : '#/dashboard'
  const visibleOperations = operationsNav.filter((item) => hasPermission(me, item.permission))
  return (
    <>
      <div className="adm-sidebar-brand">
        <a href={homeHash} className="adm-wordmark" onClick={(event) => { event.preventDefault(); navigate(homeHash) }}>
          Overland
          <small>{hasPermission(me, 'overview:read') ? 'Operations' : 'Content'}</small>
        </a>
        <span className="adm-brand-mark" aria-hidden>OPS</span>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <nav className="adm-nav">
          {hasPermission(me, 'overview:read') && (
            <>
              <p className="adm-nav-label">Overview</p>
              <NavLink href="#/dashboard" label="Dashboard" icon={LayoutDashboard} active={hash === '#/dashboard'} onClick={() => navigate('#/dashboard')} />
            </>
          )}

          <p className="adm-nav-label">Content</p>
          {navSchemas.map((schema) => {
            const Icon = typeIcons[schema.type as keyof typeof typeIcons] ?? FileText
            return (
              <NavLink
                key={schema.type}
                href={`#/content/${schema.type}`}
                label={schema.label}
                icon={Icon}
                active={section === 'content' && param === schema.type}
                onClick={() => navigate(`#/content/${schema.type}`)}
              />
            )
          })}

          {visibleOperations.length > 0 && (
            <>
              <p className="adm-nav-label">Manage</p>
              {visibleOperations.map((item) => (
                <NavLink
                  key={item.hash}
                  href={item.hash}
                  label={item.label}
                  icon={item.icon}
                  badge={item.hash === '#/archived' && archivedCount > 0 ? archivedCount : undefined}
                  active={hash === item.hash}
                  onClick={() => navigate(item.hash)}
                />
              ))}
            </>
          )}
        </nav>
      </ScrollArea>

      <div className="adm-sidebar-foot">
        <div className="flex items-center gap-3">
          <Avatar className="size-8 border border-white/15">
            {me.picture && <AvatarImage src={me.picture} alt={me.name || me.email} />}
            <AvatarFallback className="bg-white/10 text-[10px] text-white">
              {(me.name || me.email).replace(/^@/, '').slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="adm-user-email" title={me.name || me.email}>{me.name || me.email}</p>
            <p className="adm-user-role">
              {roleLabel(me.role)}
              {me.username ? ` · @${me.username}` : me.source === 'dev' ? ' · Local Dev' : ''}
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

function NavLink({
  href,
  label,
  icon: Icon,
  badge,
  active,
  onClick,
}: {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  badge?: number
  active: boolean
  onClick: () => void
}) {
  return (
    <a
      href={href}
      onClick={(event) => {
        event.preventDefault()
        onClick()
      }}
      className={cn('adm-nav-link', active && 'is-active')}
      aria-current={active ? 'page' : undefined}
    >
      <span className="adm-nav-icon" aria-hidden><Icon className="size-4" /></span>
      <span className="flex-1 truncate">{label}</span>
      {badge !== undefined && (
        <span className="ml-auto rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-medium tabular-nums">
          {badge}
        </span>
      )}
    </a>
  )
}

const normalizeCambodiaPhoneInput = (raw: string): string | null => {
  let digits = raw.replace(/\D+/g, '')
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (digits.startsWith('0')) digits = `855${digits.slice(1)}`
  if (!/^855[1-9]\d{7,8}$/.test(digits)) return null
  return digits
}

function LoginScreen({ error }: { error: { message: string; status?: number } | null }) {
  const [phone, setPhone] = useState('')
  const [phoneError, setPhoneError] = useState('')
  const [loginError, setLoginError] = useState('')
  const [waiting, setWaiting] = useState(false)
  const popupRef = useRef<Window | null>(null)
  const pollRef = useRef<number | null>(null)
  const phoneInputRef = useRef<HTMLInputElement | null>(null)
  const onAdminHost =
    location.hostname === ADMIN_HOST ||
    location.hostname.startsWith('admin.') ||
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1'
  const shownError = loginError || error?.message || ''

  useEffect(() => {
    phoneInputRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    const stopPolling = () => {
      if (pollRef.current !== null) {
        window.clearInterval(pollRef.current)
        pollRef.current = null
      }
    }
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== location.origin) return
      const data = event.data as { type?: string; error?: string } | null
      if (!data || typeof data !== 'object') return
      if (data.type === 'telegram-auth-success') {
        stopPolling()
        if (popupRef.current && !popupRef.current.closed) popupRef.current.close()
        window.location.reload()
      } else if (data.type === 'telegram-auth-error') {
        stopPolling()
        if (popupRef.current && !popupRef.current.closed) popupRef.current.close()
        setWaiting(false)
        setLoginError(AUTH_ERROR_MESSAGES[data.error || ''] ?? 'Telegram sign-in failed. Please try again.')
      }
    }
    window.addEventListener('message', onMessage)
    return () => {
      window.removeEventListener('message', onMessage)
      stopPolling()
    }
  }, [])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const normalized = normalizeCambodiaPhoneInput(phone)
    if (!normalized) {
      setPhoneError('Enter a valid Cambodian phone number (for example 070 733 994).')
      return
    }
    setPhoneError('')
    setLoginError('')
    const redirect = location.hash || '/#/dashboard'
    const popupUrl = `/api/admin/auth/telegram/start?phone=${encodeURIComponent(normalized)}&popup=1&redirect_to=${encodeURIComponent(redirect)}`
    const popup = window.open(
      popupUrl,
      'admin-telegram-login',
      'popup=yes,width=520,height=720,menubar=no,toolbar=no,location=yes,resizable=yes,scrollbars=yes',
    )
    if (!popup) {
      const fallbackUrl = `/api/admin/auth/telegram/start?phone=${encodeURIComponent(normalized)}&redirect_to=${encodeURIComponent(redirect)}`
      window.location.href = fallbackUrl
      return
    }
    popupRef.current = popup
    setWaiting(true)
    if (pollRef.current !== null) window.clearInterval(pollRef.current)
    pollRef.current = window.setInterval(() => {
      if (!popupRef.current || popupRef.current.closed) {
        if (pollRef.current !== null) {
          window.clearInterval(pollRef.current)
          pollRef.current = null
        }
        popupRef.current = null
        setWaiting(false)
      }
    }, 600)
  }

  return (
    <div className="adm-app adm-auth">
      <div className="adm-auth-shell">
        <aside className="adm-auth-media">
          <img
            src="/assets/coming-soon-bg.jpg"
            alt="Great Hornbill flying across Cambodian jungle"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </aside>

        <main className="adm-auth-main">
          <div className="adm-auth-panel">
            <h1 className="adm-auth-title">SIGN IN</h1>
            <p className="adm-auth-copy">
              Enter the phone number registered in the Cambodia Overland admin system.
            </p>
            {onAdminHost ? (
              <form onSubmit={submit} className="adm-auth-form">
                {shownError && <AdmError message={shownError} />}
                <label className={`qf-field adm-auth-phone${phoneError ? ' is-invalid' : ''}`}>
                  <span className="qf-label">Cambodian phone number *</span>
                  <input
                    ref={phoneInputRef}
                    id="admin-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="070 733 994"
                    value={phone}
                    autoFocus
                    onChange={(event) => {
                      setPhone(event.target.value)
                      if (phoneError) setPhoneError('')
                      if (loginError) setLoginError('')
                    }}
                    className="qf-input"
                    aria-invalid={phoneError ? true : undefined}
                    aria-describedby={phoneError ? 'admin-phone-error' : undefined}
                  />
                </label>
                {phoneError && (
                  <p id="admin-phone-error" className="adm-auth-error">{phoneError}</p>
                )}
                <ArrowButton
                  type="submit"
                  theme="black"
                  label={waiting ? 'Waiting for Telegram…' : 'Continue with Telegram'}
                  className="adm-login-cta disabled:cursor-wait disabled:opacity-50"
                  disabled={waiting}
                />
              </form>
            ) : (
              <>
                <p className="adm-auth-copy adm-auth-copy--host">Open the admin console to sign in.</p>
                <ArrowButton
                  href={`https://${ADMIN_HOST}/`}
                  theme="black"
                  label={`Open ${ADMIN_HOST}`}
                  className="adm-login-cta mt-4"
                />
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

function AdmError({ message }: { message: string }) {
  return (
    <p role="alert" className="adm-auth-alert">
      {message}
    </p>
  )
}
