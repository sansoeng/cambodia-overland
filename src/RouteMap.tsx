import { Fragment, useMemo, useState, type CSSProperties } from 'react'
import { Reveal } from './motion'
import {
  cambodiaPath,
  lakePath,
  mekongPath,
  project,
  provincesPath,
  tonleSapRiverPath,
} from './cambodiaGeo'
import { ANGKOR_VIEWBOX, AngkorMapBase, projectAngkor } from './angkorMap'
import { DEFAULT_DISCOVERY_DETAILS, type RouteMapKind, type RouteStop } from './packageDefaults'

/*
 * "Your route": a plain list of stops beside a quiet map of Cambodia (true outline from Natural Earth)
 * or, for Siem Reap day tours, an illustrated map of Angkor Archaeological Park.
 * On reveal the route draws once and the pins fade in; hovering a stop (list or pin) shows its name and a photo above it.
 */
export type Stop = RouteStop

const CAMBODIA_VIEWBOX = { x: 20, y: 18, w: 560, h: 472 }

// Catmull-Rom spline through the stops, as cubic Béziers.
function smooth(pts: [number, number][]) {
  const f = (v: number) => v.toFixed(1)
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] ?? pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] ?? c
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`
  }
  return d
}

export default function RouteMap({
  title = DEFAULT_DISCOVERY_DETAILS.routeTitle,
  stops = DEFAULT_DISCOVERY_DETAILS.routeStops,
  map = 'cambodia',
}: {
  title?: string
  stops?: Stop[]
  map?: RouteMapKind
}) {
  const [active, setActive] = useState<number | null>(null)
  const box = map === 'angkor' ? ANGKOR_VIEWBOX : CAMBODIA_VIEWBOX
  const pts = useMemo(
    () => stops.map((s) => (map === 'angkor' ? projectAngkor([s.lon, s.lat]) : project([s.lon, s.lat]))),
    [stops, map],
  )
  const route = useMemo(() => (pts.length >= 2 ? smooth(pts) : ''), [pts])
  const hover = (i: number | null) => () => setActive(i)
  const titleLines = title.split('\n')

  return (
    <section className="rm" aria-labelledby="rm-title">
      <Reveal className="rm__side">
        <p className="pd__label">Your route</p>
        <h2 className="rm__title" id="rm-title">
          {titleLines.map((line, i) => (
            <Fragment key={i}>
              {i > 0 && <br />}
              {line}
            </Fragment>
          ))}
        </h2>
        <ol className="rm__list">
          {stops.map((s, i) => (
            <li key={s.name} style={{ '--i': i } as CSSProperties}>
              <button
                type="button"
                className={`rm__stop${active === i ? ' is-active' : ''}${active !== null && active !== i ? ' is-dim' : ''}`}
                onMouseEnter={hover(i)} onMouseLeave={hover(null)} onFocus={hover(i)} onBlur={hover(null)}
              >
                <span className="rm__num">{String(i + 1).padStart(2, '0')}</span>
                <span className="rm__main">
                  <span className="rm__name">{s.name}</span>
                  {s.description && <span className="rm__desc">{s.description}</span>}
                </span>
                <span className="rm__days">{s.days}</span>
              </button>
            </li>
          ))}
        </ol>
      </Reveal>

      <Reveal className="rm__mapwrap">
        <figure className={`rm__map rm__map--${map}`} data-squircle="44">
          <div className="rm__canvas">
          <svg
            viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
            role="img"
            aria-label={
              map === 'angkor'
                ? `Map of the route through Angkor Archaeological Park: ${stops.map((s) => s.name).join(', ')}`
                : `Map of the route through Cambodia: ${stops.map((s) => s.name).join(', ')}`
            }
          >
            {map === 'angkor' ? (
              <AngkorMapBase />
            ) : (
              <>
                <path className="rm__kh" d={cambodiaPath} />
                <path className="rm__provinces" d={provincesPath} />
                <path className="rm__lake" d={lakePath} />
                <path className="rm__waterline" d={mekongPath} />
                <path className="rm__waterline rm__waterline--thin" d={tonleSapRiverPath} />
                <text className="rm__maplabel rm__maplabel--water" x={223} y={278} textAnchor="middle">Tonlé Sap</text>
                <text className="rm__maplabel rm__maplabel--water" transform="translate(411 238) rotate(78)" textAnchor="middle">Mekong</text>
              </>
            )}
            {map === 'angkor' && <path className="rm__route-halo" d={route} />}
            <path className="rm__route" d={route} pathLength={1} />
            {stops.map((s, i) => {
              const [x, y] = pts[i]
              const left = s.label === 'l'
              return (
                <g
                  key={s.name}
                  className={`rm__pin${active === i ? ' is-active' : ''}`}
                  style={{ '--i': i } as CSSProperties}
                  transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
                  onMouseEnter={hover(i)} onMouseLeave={hover(null)}
                >
                  <circle className="rm__hit" r={16} />
                  <circle className="rm__dot" r={6} />
                  <text className="rm__lab" x={left ? -14 : 14} y={0.5} textAnchor={left ? 'end' : 'start'}>{s.name}</text>
                </g>
              )
            })}
          </svg>
          {/* Photo cards sit above each pin (positioned in % of the 560×472 viewBox) and fade in on hover.
              Pins near the top of the Angkor map flip the card below so it is never clipped. */}
          {stops.map((s, i) => {
            const below = map === 'angkor' && pts[i][1] < 165
            return (
              <div
                key={s.name}
                className={`rm__card${below ? ' is-below' : ''}${active === i ? ' is-active' : ''}`}
                style={{
                  left: `${((pts[i][0] - box.x) / box.w) * 100}%`,
                  top: `${((pts[i][1] - box.y) / box.h) * 100}%`,
                }}
                aria-hidden="true"
              >
                <img src={s.img} alt="" loading="lazy" />
              </div>
            )
          })}
          </div>
        </figure>
      </Reveal>
    </section>
  )
}
