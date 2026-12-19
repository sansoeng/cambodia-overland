import { useId, useRef, useState, type FormEvent } from 'react'
import SiteNav, { socials } from './SiteNav'
import { WordTitle } from './Hero'
import { Footer } from './sections'
import { Reveal, usePinRefresh, useSquircles } from './motion'
import { images } from './siteImages'
import { registerContentType } from './contentStore'
import { apiUrl } from './apiBase'

/* Placeholder contact details: replace with the real ones before publishing. */
export const contact = {
  email: 'hi@cambodiaoverlandtravel.com',
  phone: '+855 81 254 836',
  phoneHref: 'tel:+85581254836',
  whatsapp: 'https://wa.me/447398898675',
  whatsappDisplay: '+44 7398 898675',
  address: ['No. 24, Sivatha Boulevard', 'Svay Dangkum, Siem Reap', 'Cambodia'],
  hours: 'Mon – Sat, 8:00 – 18:00 (GMT+7)',
  image: images.contact,
}

registerContentType('pages', (items) => {
  const row = (items as Record<string, unknown>[]).find((item) => item.slug === 'contact')
  if (!row) return
  if (typeof row.email === 'string' && row.email) contact.email = row.email
  if (typeof row.phone === 'string' && row.phone) {
    contact.phone = row.phone
    contact.phoneHref = `tel:${row.phone.replace(/\s+/g, '')}`
  }
  if (typeof row.whatsapp === 'string' && row.whatsapp) contact.whatsapp = row.whatsapp
  if (typeof row.whatsappDisplay === 'string' && row.whatsappDisplay) contact.whatsappDisplay = row.whatsappDisplay
  if (typeof row.hours === 'string' && row.hours) contact.hours = row.hours
  if (typeof row.image === 'string' && row.image) contact.image = row.image
  const addr = [row.addressLine1, row.addressLine2, row.addressLine3]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
  if (addr.length) contact.address = addr
})

const tripOptions = [
  'Cambodia Discovery: Temples to Rainforests',
  'Siem Reap – Photography & Cultural Tour',
  'Secret Siem Reap: Hidden Trails & Remote Ruins',
  'Tonlé Sap: Floating Villages & Homestays',
  'Phnom Penh & the Mekong Riverside',
  'Cardamom Mountains: Rainforest Trek',
  'A private, tailor-made trip',
  'Not sure yet',
]

type Errors = Partial<Record<'name' | 'email' | 'message', string>>

function ContactForm() {
  const uid = useId()
  const [errors, setErrors] = useState<Errors>({})
  const [sent, setSent] = useState<false | 'api' | 'email'>(false)
  const [sending, setSending] = useState(false)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const v = (k: string) => String(f.get(k) ?? '').trim()
    const next: Errors = {}
    if (!v('name')) next.name = 'Please tell us your name.'
    if (!/^\S+@\S+\.\S+$/.test(v('email'))) next.email = 'Please enter a valid email address.'
    if (v('message').length < 10) next.message = 'Please write a short message (at least 10 characters).'
    setErrors(next)
    const first = (['name', 'email', 'message'] as const).find((k) => next[k])
    if (first) {
      ;(form.elements.namedItem(first) as HTMLElement | null)?.focus()
      return
    }
    setSending(true)
    try {
      const res = await fetch(apiUrl('/api/leads'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          kind: 'contact',
          name: v('name'),
          email: v('email'),
          phone: v('phone') || undefined,
          trip: v('trip'),
          month: v('month') || undefined,
          travellers: v('travellers'),
          message: v('message'),
          source: window.location.href,
        }),
      })
      if (res.ok) {
        form.reset()
        setSent('api')
        setSending(false)
        return
      }
    } catch {
      /* API offline locally or unreachable: fall back to mailto */
    }
    setSending(false)
    const body = [
      `Name: ${v('name')}`,
      `Email: ${v('email')}`,
      v('phone') ? `Phone: ${v('phone')}` : null,
      `Trip: ${v('trip')}`,
      v('month') ? `Travel month: ${v('month')}` : null,
      `Travellers: ${v('travellers')}`,
      '',
      v('message'),
    ].filter((l) => l !== null).join('\n')
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(`Trip enquiry from ${v('name')}`)}&body=${encodeURIComponent(body)}`
    setSent('email')
  }

  const field = (name: keyof Errors) => ({
    id: `${uid}-${name}`,
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${uid}-${name}-err` : undefined,
  })
  const err = (name: keyof Errors) => errors[name] && <span className="ct__err" id={`${uid}-${name}-err`}>{errors[name]}</span>

  if (sent) {
    return (
      <div className="ct__sent" role="status">
        <h2>{sent === 'api' ? 'Thank you, we have received your message.' : 'Thank you, your message is ready to send.'}</h2>
        <p>
          {sent === 'api'
            ? 'Our Siem Reap team has received your enquiry and will reply within one working day.'
            : 'Your email app should have opened with your enquiry filled in. Press send and our Siem Reap team will reply within one working day.'}
        </p>
        <p>Need anything urgently? Email us directly at <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
        <button type="button" className="ct__again" onClick={() => setSent(false)}>Write another message</button>
      </div>
    )
  }

  return (
    <form className="ct__form" onSubmit={onSubmit} noValidate>
      <h2>Send us a message</h2>
      <p className="ct__form-intro">Tell us a little about your trip and we will reply within one working day.</p>
      <div className="ct__grid">
        <label className="ct__field" htmlFor={`${uid}-name`}>
          <span>Full name</span>
          <input {...field('name')} type="text" autoComplete="name" placeholder="Your name" />
          {err('name')}
        </label>
        <label className="ct__field" htmlFor={`${uid}-email`}>
          <span>Email</span>
          <input {...field('email')} type="email" autoComplete="email" placeholder="you@example.com" />
          {err('email')}
        </label>
        <label className="ct__field" htmlFor={`${uid}-phone`}>
          <span>Phone or WhatsApp <em>(optional)</em></span>
          <input id={`${uid}-phone`} name="phone" type="tel" autoComplete="tel" placeholder="+1 555 000 000" />
        </label>
        <label className="ct__field" htmlFor={`${uid}-trip`}>
          <span>Trip you are interested in</span>
          <select id={`${uid}-trip`} name="trip" defaultValue="Not sure yet">
            {tripOptions.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="ct__field" htmlFor={`${uid}-month`}>
          <span>When would you like to travel? <em>(optional)</em></span>
          <input id={`${uid}-month`} name="month" type="month" />
        </label>
        <label className="ct__field" htmlFor={`${uid}-travellers`}>
          <span>Travellers</span>
          <select id={`${uid}-travellers`} name="travellers" defaultValue="2">
            {['1', '2', '3', '4', '5', '6', '7–10', '10+'].map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
        <label className="ct__field ct__field--full" htmlFor={`${uid}-message`}>
          <span>Your message</span>
          <textarea {...field('message')} rows={5} placeholder="What would you love to see, taste or experience in Cambodia?" />
          {err('message')}
        </label>
      </div>
      <button type="submit" className="btn-split is-light ct__submit" disabled={sending}>
        <span className="btn-split__label">{sending ? 'Sending…' : 'Send message'}</span>
        <span className="btn-split__icon" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </button>
    </form>
  )
}

/** #/contact: enquiry form, direct contact details and the Siem Reap office. */
export default function ContactPage() {
  const root = useRef<HTMLDivElement>(null)
  useSquircles(root)
  usePinRefresh()

  return (
    <div className="listing ct" ref={root} data-bg-root>
      <SiteNav tone="dark" />
      <main>
        <WordTitle word="Contact">
          <p>Questions about a tour, a private trip or travelling responsibly? Our Siem Reap team is here to help, from the first idea to the ride back to the airport.</p>
        </WordTitle>

        <section className="ct__body" aria-label="Get in touch">
          <Reveal className="ct__panel"><ContactForm /></Reveal>

          <aside className="ct__info">
            <Reveal className="ct__img">
              <img src={contact.image || images.contact} alt="Riverside homes and boats on the Tonlé Sap" loading="lazy" />
            </Reveal>
            <Reveal delay={80} className="ct__items">
              <div className="ct__item">
                <p className="eyebrow">Email</p>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </div>
              <div className="ct__item">
                <p className="eyebrow">Phone</p>
                <a href={contact.phoneHref}>{contact.phone}</a>
              </div>
              <div className="ct__item">
                <p className="eyebrow">WhatsApp</p>
                <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer">{contact.whatsappDisplay}</a>
              </div>
              <div className="ct__item">
                <p className="eyebrow">Visit our office</p>
                <address>{contact.address.map((l) => <span key={l}>{l}</span>)}</address>
              </div>
              <div className="ct__item">
                <p className="eyebrow">Office hours</p>
                <p>{contact.hours}</p>
              </div>
              <div className="ct__item">
                <p className="eyebrow">Follow us</p>
                <ul className="ct__socials">
                  {socials.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}
                </ul>
              </div>
            </Reveal>
          </aside>
        </section>
      </main>
      <Footer />
    </div>
  )
}
