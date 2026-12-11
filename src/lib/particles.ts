// One full-screen canvas for confetti, golden sparks and twinkling stars.
type Kind = 'confetti' | 'gold' | 'sparkle'
type P = {
  x: number; y: number; vx: number; vy: number; life: number; max: number
  size: number; rot: number; vr: number; wob: number; color: string; kind: Kind
}

const CONFETTI = ['#f6a8c4', '#cdb4f5', '#ffe2a8', '#a8d8f0', '#f9c6d6', '#e3b866', '#fff3f8']
const GOLD = ['#ffe7a3', '#f4cf73', '#e8b44f', '#fff6d6']

let canvas: HTMLCanvasElement | null = null
let g: CanvasRenderingContext2D
let parts: P[] = []
let raf = 0
let last = 0
let dpr = 1

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function ensure() {
  if (canvas) return
  canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '60' })
  document.body.appendChild(canvas)
  g = canvas.getContext('2d')!
  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas!.width = innerWidth * dpr
    canvas!.height = innerHeight * dpr
  }
  size()
  addEventListener('resize', size)
}

export function burst(
  x: number, y: number,
  { count = 80, kind = 'confetti' as Kind, angle = -Math.PI / 2, spread = Math.PI * 2, speed = 9 } = {},
) {
  ensure()
  const n = Math.round(reduced() ? count * 0.3 : count)
  const palette = kind === 'confetti' ? CONFETTI : GOLD
  for (let i = 0; i < n; i++) {
    const a = angle + (Math.random() - 0.5) * spread
    const v = speed * (0.35 + Math.random() * 0.75)
    parts.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 0, max: kind === 'confetti' ? 2.6 + Math.random() * 1.6 : 0.9 + Math.random() * 1.1,
      size: kind === 'confetti' ? 5 + Math.random() * 5 : kind === 'gold' ? 1.5 + Math.random() * 2.5 : 4 + Math.random() * 6,
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3, wob: Math.random() * 6.28,
      color: palette[(Math.random() * palette.length) | 0], kind,
    })
  }
  if (!raf) {
    last = performance.now()
    raf = requestAnimationFrame(tick)
  }
}

function tick(now: number) {
  const dt = Math.min((now - last) / 16.67, 3) // in 60fps frames
  last = now
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, innerWidth, innerHeight)
  parts = parts.filter((p) => (p.life += dt / 60) < p.max && p.y < innerHeight + 40)
  for (const p of parts) {
    const fade = Math.min(1, (p.max - p.life) / 0.6)
    if (p.kind === 'confetti') {
      p.vy += 0.16 * dt
      p.vx *= 0.985 ** dt
      p.vy *= 0.985 ** dt
      p.wob += 0.12 * dt
      p.x += (p.vx + Math.sin(p.wob) * 0.6) * dt
      p.y += p.vy * dt
      p.rot += p.vr * dt
      g.save()
      g.globalAlpha = fade
      g.translate(p.x, p.y)
      g.rotate(p.rot)
      g.scale(1, Math.cos(p.wob))
      g.fillStyle = p.color
      g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
      g.restore()
    } else {
      p.vy += (p.kind === 'gold' ? 0.05 : 0.01) * dt
      p.vx *= 0.96 ** dt
      p.vy *= 0.96 ** dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      g.save()
      g.globalCompositeOperation = 'lighter'
      g.translate(p.x, p.y)
      if (p.kind === 'gold') {
        g.globalAlpha = fade * 0.35
        g.fillStyle = p.color
        g.beginPath(); g.arc(0, 0, p.size * 3, 0, 6.28); g.fill()
        g.globalAlpha = fade
        g.beginPath(); g.arc(0, 0, p.size, 0, 6.28); g.fill()
      } else {
        const tw = 0.6 + 0.4 * Math.sin(p.life * 14 + p.wob)
        const s = p.size * tw
        g.globalAlpha = fade
        g.fillStyle = p.color
        g.rotate(p.rot)
        g.beginPath()
        g.moveTo(0, -s)
        g.quadraticCurveTo(0, 0, s, 0)
        g.quadraticCurveTo(0, 0, 0, s)
        g.quadraticCurveTo(0, 0, -s, 0)
        g.quadraticCurveTo(0, 0, 0, -s)
        g.fill()
      }
      g.restore()
    }
  }
  raf = parts.length ? requestAnimationFrame(tick) : 0
  if (!raf) g.clearRect(0, 0, innerWidth, innerHeight)
}
