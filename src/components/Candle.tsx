import { AnimatePresence, motion, useTransform, type MotionValue } from 'framer-motion'

/** Flame + glow + smoke, positioned over the SVG wick tip (160, 84 in the 320×380 cake box). */
export function Flame({ wind, out }: { wind: MotionValue<number>; out: boolean }) {
  const rotate = useTransform(wind, (w) => w * 34)
  const skewX = useTransform(wind, (w) => -w * 16)
  const scaleY = useTransform(wind, (w) => 1 - w * 0.3)
  const x = useTransform(wind, (w) => `${w * 30}%`)
  const glowOpacity = useTransform(wind, (w) => 1 - w * 0.45)

  return (
    <div className="pointer-events-none absolute" style={{ left: '50%', bottom: `${((380 - 82) / 380) * 100}%`, width: '9.5%', height: '17%', transform: 'translateX(-50%)' }}>
      {/* warm halo */}
      <motion.div
        className="glow-pulse absolute rounded-full"
        style={{
          left: '50%', top: '55%', width: '900%', aspectRatio: '1',
          background: 'radial-gradient(circle, rgba(255,214,140,.55) 0%, rgba(255,190,120,.22) 28%, rgba(255,170,150,.08) 50%, transparent 68%)',
          opacity: glowOpacity,
        }}
        animate={out ? { scale: 0.2, opacity: 0 } : {}}
        transition={{ duration: 0.9, ease: 'easeIn' }}
      />
      <motion.div className="absolute inset-0" style={{ rotate, skewX, scaleY, x, originX: 0.5, originY: 1 }}>
        <motion.div
          className="absolute inset-0"
          style={{ originX: 0.5, originY: 1 }}
          animate={
            out
              ? {
                  opacity: [1, 0.7, 1, 0.5, 0.8, 0],
                  scaleY: [1, 0.75, 1.1, 0.6, 0.35, 0],
                  scaleX: [1, 1.15, 0.85, 0.9, 0.5, 0.1],
                  rotate: [0, 10, -8, 26, 42, 50],
                  x: ['0%', '8%', '-6%', '20%', '35%', '40%'],
                }
              : {}
          }
          transition={{ duration: 1.05, times: [0, 0.12, 0.24, 0.45, 0.72, 1], ease: 'easeOut' }}
        >
          <svg viewBox="0 0 40 80" className="flame-flicker absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <defs>
              <radialGradient id="flameOuter" cx=".5" cy=".72" r=".62">
                <stop offset="0" stopColor="#fffdf4" />
                <stop offset=".28" stopColor="#fff1b8" />
                <stop offset=".55" stopColor="#ffc861" />
                <stop offset=".8" stopColor="#ff8f3d" stopOpacity=".85" />
                <stop offset="1" stopColor="#ff6a3d" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="flameBlue" cx=".5" cy=".5" r=".5">
                <stop offset="0" stopColor="#7fb2ff" stopOpacity=".75" />
                <stop offset="1" stopColor="#7fb2ff" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path d="M20,2 C27,20 37,36 35,54 C33.5,68 27,78 20,78 C13,78 6.5,68 5,54 C3,36 13,20 20,2Z" fill="url(#flameOuter)" style={{ filter: 'blur(.6px)' }} />
            <path d="M20,30 C24,42 28,50 27,60 C26,69 23,74 20,74 C17,74 14,69 13,60 C12,50 16,42 20,30Z" fill="#fffef8" opacity=".9" style={{ filter: 'blur(1.2px)' }} />
            <ellipse cx="20" cy="73" rx="7" ry="5" fill="url(#flameBlue)" />
          </svg>
        </motion.div>
      </motion.div>

      {/* smoke wisps rising from the wick */}
      <AnimatePresence>
        {out &&
          [0, 1, 2].map((i) => (
            <motion.svg
              key={i}
              viewBox="0 0 20 60"
              className="absolute left-1/2 bottom-0 overflow-visible"
              style={{ width: '120%', height: '160%', marginLeft: '-60%' }}
              initial={{ opacity: 0, y: 0, scaleX: 0.6 }}
              animate={{ opacity: [0, 0.55, 0], y: ['0%', '-130%'], scaleX: [0.6, 1.8], x: [0, (i - 1) * 6] }}
              transition={{ duration: 3.2, delay: 0.55 + i * 0.45, ease: 'easeOut' }}
              aria-hidden
            >
              <path d={i % 2 ? 'M10,60 C2,48 18,38 10,26 C3,15 15,8 10,0' : 'M10,60 C18,48 2,38 10,26 C17,15 5,8 10,0'} stroke="#a89aa6" strokeWidth="3.2" fill="none" strokeLinecap="round" style={{ filter: 'blur(1.6px)' }} />
            </motion.svg>
          ))}
      </AnimatePresence>
    </div>
  )
}
