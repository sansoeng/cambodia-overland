import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api } from './adminApi'
import { Banner, Button, Card, FieldShell, Spinner, TextArea, TextInput, Toggle } from './ui'

type Settings = Record<string, any>

export default function SettingsManager() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    ;(async () => {
      try {
        const result = await api.getSettings()
        setSettings(result.settings)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not load settings')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const update = (group: string, key: string, value: unknown) => {
    setSettings((current) => ({
      ...(current ?? {}),
      [group]: { ...((current?.[group] as Record<string, unknown>) ?? {}), [key]: value },
    }))
  }

  const save = async () => {
    if (!settings) return
    setSaving(true)
    setError('')
    try {
      await api.putSettings({
        site: settings.site ?? {},
        contact: settings.contact ?? {},
        seo: settings.seo ?? {},
        features: settings.features ?? {},
      })
      toast.success('Settings saved. Publish from the Dashboard when ready to go live.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="py-10"><Spinner label="Loading settings" /></div>
  if (!settings) return <Banner tone="error">{error || 'Settings unavailable'}</Banner>

  const site = settings.site ?? {}
  const contact = settings.contact ?? {}
  const seo = settings.seo ?? {}
  const features = settings.features ?? {}

  return (
    <div className="adm-page">
      <header className="adm-page-head">
        <div>
          <p className="adm-eyebrow">Admin <em>·</em> Site Settings</p>
          <h1 className="adm-title">Site Settings</h1>
          <p className="adm-sub">Brand details, contact channels, and how your site appears on Google &amp; social media.</p>
        </div>
        <div className="adm-actions">
          <Button variant="primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</Button>
        </div>
      </header>

      {error && <Banner tone="error">{error}</Banner>}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="adm-card-head">
            <h2 className="adm-card-title">Brand identity</h2>
            <span className="adm-card-meta">Site name</span>
          </div>
          <div className="flex flex-col gap-4">
            <FieldShell label="Website name"><TextInput value={site.name ?? ''} onChange={(event) => update('site', 'name', event.target.value)} /></FieldShell>
            <FieldShell label="Short name"><TextInput value={site.shortName ?? ''} onChange={(event) => update('site', 'shortName', event.target.value)} /></FieldShell>
            <FieldShell label="Tagline"><TextInput value={site.tagline ?? ''} onChange={(event) => update('site', 'tagline', event.target.value)} /></FieldShell>
          </div>
        </Card>

        <Card>
          <div className="adm-card-head">
            <h2 className="adm-card-title">Contact channels</h2>
            <span className="adm-card-meta">Public info</span>
          </div>
          <div className="flex flex-col gap-4">
            <FieldShell label="Phone"><TextInput value={contact.phone ?? ''} onChange={(event) => update('contact', 'phone', event.target.value)} /></FieldShell>
            <FieldShell label="Email"><TextInput type="email" value={contact.email ?? ''} onChange={(event) => update('contact', 'email', event.target.value)} /></FieldShell>
            <FieldShell label="WhatsApp link"><TextInput value={contact.whatsapp ?? ''} onChange={(event) => update('contact', 'whatsapp', event.target.value)} /></FieldShell>
            <FieldShell label="WhatsApp display number"><TextInput value={contact.whatsappDisplay ?? ''} onChange={(event) => update('contact', 'whatsappDisplay', event.target.value)} /></FieldShell>
            <FieldShell label="Office address"><TextArea rows={3} value={contact.address ?? ''} onChange={(event) => update('contact', 'address', event.target.value)} /></FieldShell>
            <FieldShell label="Opening hours"><TextInput value={contact.hours ?? ''} onChange={(event) => update('contact', 'hours', event.target.value)} /></FieldShell>
          </div>
        </Card>

        <Card>
          <div className="adm-card-head">
            <h2 className="adm-card-title">Search &amp; social sharing</h2>
            <span className="adm-card-meta">Google &amp; previews</span>
          </div>
          <div className="flex flex-col gap-4">
            <FieldShell label="Search title"><TextInput value={seo.title ?? ''} onChange={(event) => update('seo', 'title', event.target.value)} /></FieldShell>
            <FieldShell label="Search description"><TextArea rows={4} value={seo.description ?? ''} onChange={(event) => update('seo', 'description', event.target.value)} /></FieldShell>
            <FieldShell label="Social share photo link"><TextInput value={seo.ogImage ?? ''} onChange={(event) => update('seo', 'ogImage', event.target.value)} /></FieldShell>
          </div>
        </Card>

        <Card>
          <div className="adm-card-head">
            <h2 className="adm-card-title">Website features</h2>
            <span className="adm-card-meta">Controls</span>
          </div>
          <div className="flex flex-col gap-4">
            <Toggle checked={Boolean(features.leadsEnabled)} onChange={(value) => update('features', 'leadsEnabled', value)} label="Accept booking & contact enquiries" />
            <Toggle checked={Boolean(features.mediaEnabled)} onChange={(value) => update('features', 'mediaEnabled', value)} label="Allow photo & video uploads" />
          </div>
        </Card>
      </div>
    </div>
  )
}
