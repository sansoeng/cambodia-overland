import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Reveal } from './motion'
import { registerContentType } from './contentStore'

/*
 * Reviews: "What travellers are saying" title with arrows on the left, a sliding row of up to five
 * review cards on the right.
 */
export type Review = { name: string; from: string; text: string }

// Real guest reviews from the Angkor Wat Sunrise Tour by Tuk Tuk on Airbnb:
// https://www.airbnb.com/experiences/4357283
export const reviews: Review[] = [
  { name: 'Sue', from: 'Seaforth, Australia', text: 'Vaesna was such a great tour guide. He knew all the perfect places to get the best photos and even took some for us. He had so much knowledge, could answer all our questions and spoke perfect English. If you haven’t been to Angkor Wat yet I’d highly recommend the sunrise tour, when you arrive it’s so dark you can’t see anything then as the sun comes up it’s all revealed and it’s spectacular.' },
  { name: 'Tanya', from: 'Sydney, Australia', text: 'Really loved our tour with Muniz! He was super informative and answered every question we had with positivity. He was very respectful towards us and to others in tours, let us take our time and had very good English to understand. He also takes great pictures, we have so many great memories photographed! Would highly recommend to anyone visiting Angkor Wat' },
  { name: 'Riccardo', from: 'Dubai, United Arab Emirates', text: 'A magnificent tour, 5 stars! Our guide Muniz was FANTASTIC: very knowledgeable and well prepared, and so much fun to be around. He brought the temples and their history to life and made the whole morning special. The tuk-tuk ride was great too, comfortable and a lovely way to see Angkor. Highly recommended to anyone visiting Siem Reap!' },
  { name: 'William', from: 'San Francisco, CA', text: 'Fantastic tour. The Temples are a must see and this was the perfect way to see them. Everything was organized and well structured. Our guide was very friendly and knowledgeable. And the sites were amazing. Highly recommend.' },
  { name: 'Jennifer', from: 'Sydney, Australia', text: 'Amazing to see the sun rise over Angkor Wat. We were very well informed and looked after by our guide, Veasna, as we explored a number of the temples. Would highly recommend.' },
]

registerContentType('reviews', (items) => {
  const mapped = (items as Record<string, unknown>[])
    .filter((doc) => doc && typeof doc.name === 'string' && typeof doc.text === 'string')
    .map((doc) => ({
      name: String(doc.name),
      from: String(doc.from ?? ''),
      text: String(doc.text),
    }))
  if (mapped.length) reviews.splice(0, reviews.length, ...mapped)
})


function ReviewCard({ r, i }: { r: Review; i: number }) {
  return (
    <article className="rv__card" style={{ '--i': i } as CSSProperties} aria-label={`Review by ${r.name}`}>
      <div className="rv__who">
        <span className="rv__avatar" aria-hidden="true">{r.name[0]}</span>
        <div><strong>{r.name}</strong><span>{r.from}</span></div>
      </div>
      <p className="rv__text">{r.text}</p>
    </article>
  )
}

const Arrow = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function Reviews() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })

  // Keep the arrow states in sync with the track's scroll position.
  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const update = () => setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 })
    update()
    el.addEventListener('scroll', update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => { el.removeEventListener('scroll', update); ro.disconnect() }
  }, [])

  const go = (dir: 1 | -1) => {
    const el = trackRef.current
    const card = el?.querySelector<HTMLElement>('.rv__card')
    if (!el || !card) return
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0
    el.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: 'smooth' })
  }

  return (
    <section className="rv" aria-labelledby="rv-title">
      <Reveal className="rv__side">
        <h2 className="rv__title" id="rv-title">
          What travellers<br />are saying
        </h2>
        <div className="rv__arrows">
          <button type="button" className="rv__arrow" aria-label="Previous reviews" disabled={edge.start} onClick={() => go(-1)}><Arrow flip /></button>
          <button type="button" className="rv__arrow" aria-label="Next reviews" disabled={edge.end} onClick={() => go(1)}><Arrow /></button>
        </div>
      </Reveal>
      <Reveal className="rv__main">
        <div className="rv__track" ref={trackRef}>
          {reviews.map((r, i) => <ReviewCard key={r.name} r={r} i={i} />)}
        </div>
      </Reveal>
    </section>
  )
}
