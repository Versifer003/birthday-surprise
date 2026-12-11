import { motion } from 'framer-motion'
import { memo } from 'react'

const HEART = 'M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.6.7-1.4 2.2-2.6 4.3-2.6C19 4.5 21.1 8.3 19.6 11.7 17.5 16.4 12 21 12 21z'

let s = 42
const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
const floaters = Array.from({ length: 14 }, (_, i) => ({
  left: r() * 100, size: 10 + r() * 16, d: 16 + r() * 14, delay: -r() * 30, dx: (r() - 0.5) * 80,
  o: 0.25 + r() * 0.35, heart: i % 3 !== 2, color: ['#f3a6c2', '#c6aef0', '#e9c37a', '#f7bdd0'][i % 4], y0: 20 + r() * 60,
}))
const stars = Array.from({ length: 26 }, () => ({ left: r() * 100, top: r() * 100, size: 2 + r() * 3, d: 3 + r() * 4, delay: -r() * 6 }))

/** Dreamy pastel backdrop; `bright` lifts the dusk veil after the candle is blown out. */
export const Background = memo(function Background({ bright }: { bright: boolean }) {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(165deg, #fbe2ec 0%, #eedff9 42%, #fdeede 78%, #fff6ea 100%)' }} />
      <div className="absolute -left-1/4 -top-1/4 h-[70vmax] w-[70vmax] rounded-full opacity-60" style={{ background: 'radial-gradient(circle, #f7c4d8 0%, transparent 65%)' }} />
      <div className="absolute -right-1/4 top-1/3 h-[65vmax] w-[65vmax] rounded-full opacity-50" style={{ background: 'radial-gradient(circle, #d6c3f6 0%, transparent 65%)' }} />
      <motion.div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(120,70,150,.06), rgba(70,35,100,.34))' }}
        initial={false}
        animate={{ opacity: bright ? 0 : 1 }}
        transition={{ duration: 2.4, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at 50% 30%, rgba(255,226,160,.45), transparent 60%)' }}
        initial={false}
        animate={{ opacity: bright ? 1 : 0 }}
        transition={{ duration: 2.4, ease: 'easeInOut' }}
      />
      {stars.map((st, i) => (
        <span key={i} className="twinkle absolute rounded-full bg-white" style={{ left: `${st.left}%`, top: `${st.top}%`, width: st.size, height: st.size, boxShadow: '0 0 6px 2px rgba(255,255,255,.7)', ['--d' as string]: `${st.d}s`, ['--delay' as string]: `${st.delay}s` }} />
      ))}
      {floaters.map((f, i) => (
        <svg key={i} viewBox="0 0 24 24" className="float-up absolute" style={{ left: `${f.left}%`, bottom: -40, width: f.size, height: f.size, ['--d' as string]: `${f.d}s`, ['--delay' as string]: `${f.delay}s`, ['--dx' as string]: `${f.dx}px`, ['--o' as string]: f.o, ['--y0' as string]: `${f.y0}vh` }}>
          {f.heart ? <path d={HEART} fill={f.color} /> : <path d="M12 2l2.4 7.2H22l-6 4.6 2.3 7.2L12 16.5 5.7 21l2.3-7.2-6-4.6h7.6z" fill={f.color} />}
        </svg>
      ))}
    </div>
  )
})
