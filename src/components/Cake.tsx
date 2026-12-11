import { memo } from 'react'

// SVG cake drawn in a 320×380 box. Candle wick tip sits at (160, 84).
type Tier = { rx: number; top: number; bottom: number; body: [string, string, string]; glaze: string; glazeHi: string; drips: number; seed: number }
const CX = 160
const TIERS: Tier[] = [
  { rx: 130, top: 262, bottom: 336, body: ['#e9a3bd', '#fbd3e1', '#d98aa9'], glaze: '#fffaf3', glazeHi: '#ffffff', drips: 9, seed: 1 },
  { rx: 100, top: 198, bottom: 262, body: ['#bda6e6', '#e6dafa', '#a88fd8'], glaze: '#fff5e9', glazeHi: '#ffffff', drips: 7, seed: 2 },
  { rx: 72, top: 142, bottom: 198, body: ['#f3dfc4', '#fff6e8', '#e5c9a5'], glaze: '#f6aac5', glazeHi: '#fcd0de', drips: 6, seed: 3 },
]
const ry = (rx: number) => rx * 0.17

function rand(seed: number) {
  let s = seed * 9301 + 49297
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280)
}

/** Glaze covering the top surface and dripping down the front. */
function dripPath(t: Tier) {
  const r = ry(t.rx), cy = t.top, R = rand(t.seed)
  const phase = R() * 3
  let d = `M${CX - t.rx},${cy} A${t.rx},${r} 0 0 1 ${CX + t.rx},${cy}`
  const N = 72
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * Math.PI
    const bump = Math.max(0, Math.sin(th * t.drips + phase)) ** 5
    const depth = 7 + bump * (10 + ((i * 7) % 5) * 3)
    d += ` L${(CX + t.rx * Math.cos(th)).toFixed(1)},${(cy + r * Math.sin(th) + depth).toFixed(1)}`
  }
  return d + 'Z'
}

const arcPoint = (t: Tier, th: number, y: number) => [CX + t.rx * Math.cos(th), y + ry(t.rx) * Math.sin(th)] as const

const SPRINKLE = ['#f7c948', '#7fc8e8', '#f48fb1', '#a5d6a7', '#ffffff', '#b39ddb']

function Strawberry({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0,-7 C8,-9 12,-1 8,6 C5,12 2,15 0,16 C-2,15 -5,12 -8,6 C-12,-1 -8,-9 0,-7Z" fill="url(#berry)" />
      {[[-4, -1], [3, -2], [-1, 4], [4, 5], [-4, 7], [0, 10], [1, -4]].map(([a, b], i) => (
        <ellipse key={i} cx={a} cy={b} rx="0.9" ry="1.3" fill="#ffe79a" opacity=".9" />
      ))}
      <path d="M0,-7 l-7,-3 5,0 -3,-5 5,4 0,-5 2,5 5,-4 -3,5 5,0 -7,3z" fill="#5fae5a" />
      <ellipse cx="-4" cy="-2" rx="2" ry="3.5" fill="#fff" opacity=".35" transform="rotate(25 -4 -2)" />
    </g>
  )
}

function Cherry({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0,-6 C1,-16 6,-22 12,-25" stroke="#6b8f3a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle r="7.5" fill="url(#cherry)" />
      <ellipse cx="-2.6" cy="-2.8" rx="2" ry="2.8" fill="#fff" opacity=".55" transform="rotate(30 -2.6 -2.8)" />
    </g>
  )
}

function Rosette({ x, y, r = 7, c = '#fffaf3' }: { x: number; y: number; r?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={c} />
      <circle r={r} fill="url(#rosetteShade)" />
      <path d={`M${-r * 0.5},0 a${r * 0.5},${r * 0.5} 0 1 1 ${r * 0.5},${r * 0.5}`} fill="none" stroke="#e8d8cc" strokeWidth="1" opacity=".8" />
    </g>
  )
}

function TierShape({ t, i }: { t: Tier; i: number }) {
  const r = ry(t.rx)
  const R = rand(t.seed + 10)
  const sprinkles = Array.from({ length: Math.round(t.rx / 6) }, () => {
    const th = 0.25 + R() * (Math.PI - 0.5)
    const [x] = arcPoint(t, th, 0)
    const y = t.top + 26 + R() * (t.bottom - t.top - 34) + r * Math.sin(th)
    return { x, y, a: R() * 180, c: SPRINKLE[(R() * SPRINKLE.length) | 0] }
  })
  const along = (n: number, y: number) => Array.from({ length: n }, (_, k) => arcPoint(t, ((k + 0.5) / n) * Math.PI, y))
  const beads = along(Math.round(t.rx / 6.5), t.bottom)
  const rosettes = i < 2 ? along(Math.round(t.rx / 16), t.top + 4) : []
  return (
    <g>
      {/* soft shadow this tier casts on the tier below */}
      <ellipse cx={CX} cy={t.bottom + 2} rx={t.rx + 4} ry={r + 3} fill="#5b2c55" opacity=".16" filter="url(#soft)" />
      <path
        d={`M${CX - t.rx},${t.top} L${CX - t.rx},${t.bottom} A${t.rx},${r} 0 0 0 ${CX + t.rx},${t.bottom} L${CX + t.rx},${t.top}Z`}
        fill={`url(#body${i})`}
      />
      {sprinkles.map((s, k) => (
        <rect key={k} x={s.x - 3} y={s.y - 1} width="6" height="2.2" rx="1.1" fill={s.c} transform={`rotate(${s.a} ${s.x} ${s.y})`} opacity=".95" />
      ))}
      <path d={dripPath(t)} fill={t.glaze} />
      <ellipse cx={CX} cy={t.top - r * 0.15} rx={t.rx * 0.82} ry={r * 0.6} fill={t.glazeHi} opacity=".55" />
      {beads.map(([x, y], k) => <circle key={k} cx={x} cy={y - 1} r="3.6" fill="url(#pearl)" />)}
      {rosettes.map(([x, y], k) => <Rosette key={k} x={x} y={y} r={i === 0 ? 8 : 7} />)}
    </g>
  )
}

export const Cake = memo(function Cake() {
  return (
    <svg viewBox="0 0 320 380" className="h-full w-full overflow-visible" role="img" aria-label="A three-layer pastel birthday cake with strawberries, cherries and one candle">
      <defs>
        {TIERS.map((t, i) => (
          <linearGradient key={i} id={`body${i}`} x1="0" x2="1">
            <stop offset="0" stopColor={t.body[2]} />
            <stop offset=".3" stopColor={t.body[0]} />
            <stop offset=".58" stopColor={t.body[1]} />
            <stop offset="1" stopColor={t.body[2]} />
          </linearGradient>
        ))}
        <linearGradient id="plate" x1="0" x2="1">
          <stop offset="0" stopColor="#b8873a" />
          <stop offset=".45" stopColor="#f6dc9b" />
          <stop offset=".7" stopColor="#d9ad5a" />
          <stop offset="1" stopColor="#a87a30" />
        </linearGradient>
        <radialGradient id="berry" cx=".4" cy=".35" r=".75">
          <stop offset="0" stopColor="#ff6b7d" />
          <stop offset="1" stopColor="#c81e3c" />
        </radialGradient>
        <radialGradient id="cherry" cx=".35" cy=".35" r=".8">
          <stop offset="0" stopColor="#e8445a" />
          <stop offset="1" stopColor="#8e0f2a" />
        </radialGradient>
        <radialGradient id="pearl" cx=".35" cy=".35" r=".8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#efe2d8" />
        </radialGradient>
        <radialGradient id="rosetteShade" cx=".4" cy=".35" r=".7">
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#d9c4b4" stopOpacity=".55" />
        </radialGradient>
        <linearGradient id="candle" x1="0" x2="1">
          <stop offset="0" stopColor="#e7d3f7" />
          <stop offset=".5" stopColor="#fffaff" />
          <stop offset="1" stopColor="#d4bdf0" />
        </linearGradient>
        <pattern id="stripes" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
          <rect width="12" height="5" fill="#f5a8c4" opacity=".75" />
        </pattern>
        <filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>

      {/* cake board */}
      <ellipse cx={CX} cy="342" rx="152" ry="26" fill="#6d3a62" opacity=".18" filter="url(#soft)" />
      <ellipse cx={CX} cy="340" rx="150" ry="24" fill="url(#plate)" />
      <ellipse cx={CX} cy="336" rx="143" ry="21" fill="#fbeac4" />

      {TIERS.map((t, i) => <TierShape key={i} t={t} i={i} />)}

      {/* toppings on the top tier, back to front */}
      <Cherry x={128} y={137} />
      <Cherry x={194} y={136} />
      <Rosette x={145} y={134} r={6} c="#fff3f7" />
      <Rosette x={176} y={134} r={6} c="#fff3f7" />

      {/* candle */}
      <g>
        <rect x="153" y="86" width="14" height="58" rx="3" fill="url(#candle)" />
        <rect x="153" y="86" width="14" height="58" rx="3" fill="url(#stripes)" />
        <ellipse cx="160" cy="86.5" rx="7" ry="2.4" fill="#fbf4ff" />
        <path d="M160,86 C159.4,84 160.6,82.5 160,80.5" stroke="#3b2a2a" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </g>

      <Strawberry x={110} y={148} s={1.05} />
      <Strawberry x={210} y={149} s={1.05} />
      <Strawberry x={134} y={156} s={0.9} />
      <Strawberry x={187} y={157} s={0.9} />
    </svg>
  )
})
