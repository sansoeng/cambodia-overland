import { contact } from './ContactPage'
import { socials } from './SiteNav'

/** Compact low-friction contact strip above the footer for hesitant visitors. */
export default function AskStrip({ className = '' }: { className?: string }) {
  const instagram =
    socials.find((s) => s.label === 'Instagram')?.href ||
    'https://www.instagram.com/cambodiaoverland.travel/'

  return (
    <section className={`ctrip-ask${className ? ` ${className}` : ''}`} aria-label="Questions before you request">
      <p className="ctrip-ask__title">Got questions first?</p>
      <div className="ctrip-ask__btns">
        <a className="ctrip-ask__btn" href={`mailto:${contact.email}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
          Email
        </a>
        <a className="ctrip-ask__btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5Z" />
          </svg>
          WhatsApp
        </a>
        <a className="ctrip-ask__btn" href={instagram} target="_blank" rel="noopener noreferrer">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r=".7" fill="currentColor" stroke="none" />
          </svg>
          Instagram
        </a>
      </div>
    </section>
  )
}
