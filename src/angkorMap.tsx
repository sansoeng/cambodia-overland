/*
 * Angkor Archaeological Park map for the Siem Reap day tours.
 * Original simplified linework (moats, water, roads, temple enclosures and names) projected from
 * real lon/lat into the same 560 × 472 canvas as the Cambodia map. The route, pins and hover cards
 * are layered on top by RouteMap.tsx.
 */
const SCALE = 37

export const projectAngkor = ([lon, lat]: [number, number]): [number, number] => [
  (lon - 103.8) * 97.67 * SCALE,
  (13.474 - lat) * 100 * SCALE,
]

export const ANGKOR_VIEWBOX = { x: 0, y: 0, w: 560, h: 472 }

const MAIN_ROADS = [
  // Siem Reap → Angkor Wat causeway → South Gate → Bayon
  'M 228 482 C 222 452 219 432 216.8 414 C 213 385 206 350 202 314 C 199 286 199 264 200 248 C 201 228 200 210 204 194 L 209.6 181.3 L 211.5 150 L 212.8 124',
  // Causeway across Angkor Wat moat
  'M 200 222 H 219',
  // North Gate → Preah Khan → Neak Pean → Ta Som
  'M 209.6 59.2 L 209.6 51 C 210 46 214 44.5 218 45 C 232 43.5 246 42 260 42 C 286 42 306 44 332 43 L 358 41',
  // Victory Gate → Ta Keo → Ta Prohm → Banteay Kdei / Srah Srang → Pre Rup
  'M 263.8 118.4 H 303 C 314 118.4 322 124 324 134 C 326 144 332 151 342 153 C 350 154 356 150 359.6 146',
  // Pre Rup → East Mebon → Ta Som
  'M 359.6 144 C 361 132 358 118 353 108 L 350.5 101 C 348 84 350 62 358 41',
  // Siem Reap town approaches
  'M 216.8 412 C 250 408 286 402 316 388 C 340 376 354 358 370 336',
  'M 216.8 410 C 188 408 162 404 140 396',
]

const MINOR_ROADS = [
  // Ring road around Angkor Thom moat
  'M 169 51 H 255 C 264 51 271 58 271 67 V 174 C 271 183 264 190 255 190 H 169 C 160 190 153 183 153 174 V 67 C 153 58 160 51 169 51 Z',
  // Loop around Angkor Wat moat
  'M 198 199 C 191 213 191 242 198 256 C 205 269 221 274 242 274 C 263 274 279 268 286 255 C 292 241 292 214 286 200',
  // Angkor Thom gates to Bayon
  'M 209.6 181.3 V 130 L 212.8 124',
  'M 209.6 59.2 V 108 L 212.8 116',
  'M 263.8 118.4 H 233 C 225 118.4 221 119.5 217 121',
  'M 162.6 114.7 H 196 C 202 114.7 206 117 209.5 121',
  // Spurs to Ta Prohm and Srah Srang
  'M 284 118.5 C 284 124 284 128 283.5 131',
  'M 322 152 C 324 160 326 167 328 175',
  // Siem Reap town grid
  'M 178 388 C 206 386 242 386 270 390',
  'M 174 450 C 202 452 240 452 268 448',
  'M 186 372 C 184 398 182 424 180 450',
  'M 252 370 C 250 398 248 428 244 452',
  // Small circuit link: Ta Keo → Ta Prohm
  'M 311 109 C 311 117 305 124 298 130 C 294 133 290 134 288 136',
]

const Enclosure = ({ x, y, w, h, rx = 2.5 }: { x: number; y: number; w: number; h: number; rx?: number }) => (
  <rect className="rm__angkor-ground" x={x} y={y} width={w} height={h} rx={rx} />
)

const Footprint = ({ x, y, w = 6, h = 6 }: { x: number; y: number; w?: number; h?: number }) => (
  <rect className="rm__angkor-temple" x={x} y={y} width={w} height={h} rx={0.8} />
)

export function AngkorMapBase() {
  return (
    <g className="rm__angkor" aria-hidden="true">
      {/* River */}
      <path
        className="rm__angkor-river"
        d="M438 -10 C424 24 410 48 402 76 C394 106 394 138 380 172 C366 206 344 232 322 262 C302 289 290 322 268 350 C250 374 240 398 235 430 C233 446 232 460 230 482"
      />

      {/* Moats and reservoirs */}
      <rect className="rm__angkor-water" x={162} y={59} width={102} height={122} rx={10} />
      <rect className="rm__angkor-water" x={211} y={188} width={62} height={66} rx={9} />
      <rect className="rm__angkor-water" x={328} y={174} width={28} height={15} rx={4} />
      <circle className="rm__angkor-water" cx={242} cy={40.7} r={6} />

      {/* Temple grounds */}
      <rect className="rm__angkor-ground" x={169} y={66} width={88} height={108} rx={4} />
      <rect className="rm__angkor-ground" x={218} y={195} width={48} height={52} rx={3.5} />
      <rect className="rm__angkor-gallery" x={223} y={200} width={38} height={42} rx={1.5} />
      <Enclosure x={272} y={131} w={22} h={22} rx={3} />
      <Enclosure x={296} y={157} w={18} h={16} />
      <Enclosure x={205} y={34} w={29} h={19} rx={3} />
      <Enclosure x={340} y={93} w={21} h={21} />
      <Enclosure x={350} y={137} w={19} h={19} />
      <Enclosure x={352} y={34} w={12} h={13} rx={2} />
      <Enclosure x={303} y={101} w={16} h={16} />
      <circle className="rm__angkor-island" cx={242} cy={40.7} r={1.8} />
      <ellipse className="rm__angkor-ground" cx={207.8} cy={188.7} rx={9} ry={5.5} />

      {/* Roads */}
      {MAIN_ROADS.map((d, i) => <path key={`main-${i}`} className="rm__angkor-road" d={d} />)}
      {MINOR_ROADS.map((d, i) => <path key={`minor-${i}`} className="rm__angkor-road rm__angkor-road--minor" d={d} />)}

      {/* Temple footprints */}
      <Footprint x={208} y={116} w={10} h={10} />
      <Footprint x={196} y={75} w={7} h={7} />
      <Footprint x={196} y={90} w={8} h={9} />
      <Footprint x={198} y={105} w={8} h={8} />
      <Footprint x={236} y={221} w={12} h={12} />
      <Footprint x={279} y={138} w={8} h={8} />
      <Footprint x={301} y={161} w={8} h={8} />
      <Footprint x={215} y={42} w={8} h={8} />
      <Footprint x={347} y={100} w={8} h={8} />
      <Footprint x={356} y={143} w={8} h={8} />
      <Footprint x={308} y={106} w={7} h={7} />
      <Footprint x={205} y={185} w={6} h={6} />

      {/* Names */}
      <g className="rm__angkor-labels">
        <text className="rm__angkor-label rm__angkor-label--major" x={213} y={170} textAnchor="middle">Angkor Thom</text>
        <text className="rm__angkor-label rm__angkor-label--major" x={280} y={252} textAnchor="start">Angkor Wat</text>
        <text className="rm__angkor-label rm__angkor-label--major" x={216.8} y={438} textAnchor="middle">Siem Reap</text>

        <text className="rm__angkor-label" x={222} y={130} textAnchor="start">Bayon</text>
        <text className="rm__angkor-label" x={284} y={129} textAnchor="middle">Ta Prohm</text>
        <text className="rm__angkor-label" x={298} y={184} textAnchor="middle">Banteay Kdei</text>
        <text className="rm__angkor-label rm__angkor-label--water" x={342} y={197} textAnchor="middle">Srah Srang</text>
        <text className="rm__angkor-label" x={199} y={189.5} textAnchor="end">Phnom Bakheng</text>
        <text className="rm__angkor-label" x={204} y={27} textAnchor="start">Preah Khan</text>
        <text className="rm__angkor-label" x={251} y={44} textAnchor="start">Neak Pean</text>
        <text className="rm__angkor-label" x={358} y={57} textAnchor="middle">Ta Som</text>
        <text className="rm__angkor-label" x={298} y={108} textAnchor="end">Ta Keo</text>
        <text className="rm__angkor-label" x={365} y={104.5} textAnchor="start">East Mebon</text>
        <text className="rm__angkor-label" x={372} y={146.5} textAnchor="start">Pre Rup</text>
      </g>
    </g>
  )
}
