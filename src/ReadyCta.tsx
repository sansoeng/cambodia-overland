import { useLayoutEffect, useRef } from 'react'
import { homeCopy } from './siteDefaults'
import { images } from './siteImages'

/*
 * Homepage CTA — "Ready to experience Cambodia?" — rebuilt from Tidescape's pinned CTA.
 *
 * The stage sticks to the viewport for four 35svh spacer blocks while the four corner photos fly out
 * from the centre and the centre copy scales/fades in, driven by the first spacer crossing the viewport.
 * Values run through the same overdamped spring as the original (stiffness 500, damping 60, mass 1).
 * Phones (<810px) and reduced-motion visitors get the static layout instead (no pin, no spacers).
 */

const PHOTOS = [
  { key: 'tl', src: images.readyCta[0], alt: 'Monks in saffron robes walking towards Angkor Wat' },
  { key: 'tr', src: images.readyCta[1], alt: 'Sugar palms and forested hills in the Cardamom Mountains' },
  { key: 'bl', src: images.readyCta[2], alt: 'Sunset over the river at Kampot' },
  { key: 'br', src: images.readyCta[3], alt: 'Boats on the turquoise Mekong River near Kratie' },
] as const

type Corner = (typeof PHOTOS)[number]['key']
type Offsets = Record<Corner, readonly [number, number]>

/* Start offsets (x, y in px) from Tidescape's Framer component. */
const OFFSETS: { desktop: Offsets; tablet: Offsets } = {
  desktop: { tl: [480, 130], tr: [-485, 190], bl: [430, -340], br: [-500, -300] },
  tablet: { tl: [200, 130], tr: [-185, 180], bl: [160, -170], br: [-230, -140] },
}
const CENTER_RISE = 140
const STIFFNESS = 500
const DAMPING = 60
const MASS = 1
const EPSILON = 0.002

type Spring = { value: number; velocity: number; target: number }
const spring = (): Spring => ({ value: 0, velocity: 0, target: 0 })
const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n)

export function ReadyCta() {
  const section = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const spacer = useRef<HTMLDivElement>(null)
  const center = useRef<HTMLDivElement>(null)
  const photos = useRef<Record<Corner, HTMLElement | null>>({ tl: null, tr: null, bl: null, br: null })
  const lines = (homeCopy.readyHeading || 'Ready to experience\nCambodia?').split('\n')

  useLayoutEffect(() => {
    const sec = section.current
    const pinEl = pin.current
    const gap = spacer.current
    const mid = center.current
    const tl = photos.current.tl
    const tr = photos.current.tr
    const bl = photos.current.bl
    const br = photos.current.br
    if (!sec || !pinEl || !gap || !mid || !tl || !tr || !bl || !br) return

    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mqMobile = window.matchMedia('(max-width: 809px)')
    const mqDesktop = window.matchMedia('(min-width: 1200px)')

    const springs = {
      tlX: spring(), tlY: spring(), trX: spring(), trY: spring(),
      blX: spring(), blY: spring(), brX: spring(), brY: spring(),
      cY: spring(), cScale: spring(), cOpacity: spring(),
    }
    const animated = [tl, tr, bl, br, mid]

    let offsets = OFFSETS.desktop
    let progress = 0
    let raf = 0
    let last = 0
    let active = false

    /* Framer's onScrollTarget + viewportThreshold 1: progress runs while the first spacer enters the viewport bottom. */
    const readProgress = () => {
      const rect = gap.getBoundingClientRect()
      if (rect.height <= 0) return progress
      const vh = pinEl.clientHeight || window.innerHeight
      return clamp01((vh - rect.top) / rect.height)
    }

    const setTargets = (p: number) => {
      const rest = 1 - p
      springs.tlX.target = offsets.tl[0] * rest
      springs.tlY.target = offsets.tl[1] * rest
      springs.trX.target = offsets.tr[0] * rest
      springs.trY.target = offsets.tr[1] * rest
      springs.blX.target = offsets.bl[0] * rest
      springs.blY.target = offsets.bl[1] * rest
      springs.brX.target = offsets.br[0] * rest
      springs.brY.target = offsets.br[1] * rest
      springs.cY.target = CENTER_RISE * rest
      springs.cScale.target = p
      springs.cOpacity.target = p
    }

    const apply = () => {
      tl.style.transform = `translate3d(${springs.tlX.value.toFixed(2)}px, ${springs.tlY.value.toFixed(2)}px, 0)`
      tr.style.transform = `translate3d(${springs.trX.value.toFixed(2)}px, ${springs.trY.value.toFixed(2)}px, 0)`
      bl.style.transform = `translate3d(${springs.blX.value.toFixed(2)}px, ${springs.blY.value.toFixed(2)}px, 0)`
      br.style.transform = `translate3d(${springs.brX.value.toFixed(2)}px, ${springs.brY.value.toFixed(2)}px, 0)`
      const scale = Math.max(0, springs.cScale.value)
      mid.style.transform = `translate3d(0, ${springs.cY.value.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
      mid.style.opacity = clamp01(springs.cOpacity.value).toFixed(3)
    }

    const snap = () => {
      for (const s of Object.values(springs)) {
        s.value = s.target
        s.velocity = 0
      }
    }

    const isSettled = () =>
      Object.values(springs).every((s) => Math.abs(s.value - s.target) < EPSILON && Math.abs(s.velocity) < EPSILON)

    const step = (dt: number) => {
      const steps = Math.max(1, Math.ceil(dt / 0.004))
      const h = dt / steps
      for (let i = 0; i < steps; i++) {
        for (const s of Object.values(springs)) {
          const accel = (-STIFFNESS * (s.value - s.target) - DAMPING * s.velocity) / MASS
          s.velocity += accel * h
          s.value += s.velocity * h
        }
      }
    }

    const tick = () => {
      raf = 0
      const now = performance.now()
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      const p = readProgress()
      if (Math.abs(p - progress) > 1e-5) {
        progress = p
        setTargets(p)
      }
      step(dt)
      apply()
      if (isSettled()) {
        snap()
        apply()
        return
      }
      raf = requestAnimationFrame(tick)
    }

    const wake = () => {
      if (raf || !active) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }

    const onScroll = () => {
      if (!active) return
      const p = readProgress()
      const changed = Math.abs(p - progress) > 1e-5
      if (changed) {
        progress = p
        setTargets(p)
      }
      if (changed || raf || !isSettled()) wake()
    }

    const onResize = () => {
      if (!active) return
      const next = mqDesktop.matches ? OFFSETS.desktop : OFFSETS.tablet
      if (next !== offsets) offsets = next
      progress = readProgress()
      setTargets(progress)
      wake()
    }

    const teardown = () => {
      active = false
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      for (const el of animated) {
        el.style.transform = ''
        el.style.opacity = ''
      }
      sec.classList.remove('is-animated')
    }

    const setup = () => {
      teardown()
      if (mqReduce.matches || mqMobile.matches) return
      active = true
      offsets = mqDesktop.matches ? OFFSETS.desktop : OFFSETS.tablet
      sec.classList.add('is-animated')
      progress = readProgress()
      setTargets(progress)
      snap()
      apply()
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onResize)
    }

    setup()
    const onModeChange = () => setup()
    mqReduce.addEventListener('change', onModeChange)
    mqMobile.addEventListener('change', onModeChange)
    mqDesktop.addEventListener('change', onResize)
    return () => {
      mqReduce.removeEventListener('change', onModeChange)
      mqMobile.removeEventListener('change', onModeChange)
      mqDesktop.removeEventListener('change', onResize)
      teardown()
    }
  }, [])

  return (
    <section className="ready" id="ready" ref={section} aria-labelledby="ready-title">
      <div className="ready__pin" ref={pin}>
        <div className="ready__stage">
          {PHOTOS.map((photo) => (
            <figure
              key={photo.key}
              className={`ready__img ready__img--${photo.key}`}
              ref={(el) => { photos.current[photo.key] = el }}
            >
              <img src={photo.src} alt={photo.alt} loading="lazy" draggable={false} />
            </figure>
          ))}
          <div className="ready__center" ref={center}>
            <h2 id="ready-title" className="ready__title">
              {lines.map((line, i) => (
                <span key={i}>{i > 0 && <br />}{line}</span>
              ))}
            </h2>
            <div className="ready__copy">
              <p>{homeCopy.readyIntro}</p>
              <a className="ready__cta" href="#/customize">
                <span className="ready__cta-row">
                  <svg viewBox="0 0 14 19" width="14" height="19" fill="none" aria-hidden="true">
                    <path d="M1.25 1.5v12h11.33" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="m8.75 9.5 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>{homeCopy.readyCta || 'Customise your trip'}</span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="ready__spacer" ref={spacer} aria-hidden="true" />
      <div className="ready__spacer" aria-hidden="true" />
      <div className="ready__spacer" aria-hidden="true" />
      <div className="ready__spacer" aria-hidden="true" />
    </section>
  )
}
