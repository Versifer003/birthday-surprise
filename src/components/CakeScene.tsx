import { AnimatePresence, motion, useMotionValue } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Cake } from './Cake'
import { Flame } from './Candle'
import { useBlowDetector } from '../lib/useBlowDetector'
import { playCelebration, startCandleAmbience, stopCandleAmbience } from '../lib/audio'
import { burst } from '../lib/particles'

export function CakeScene({ onBlownOut }: { onBlownOut: () => void }) {
  const wind = useMotionValue(0)
  const [out, setOut] = useState(false)
  const cakeRef = useRef<HTMLDivElement>(null)

  const outRef = useRef(false)

  const extinguish = useCallback(() => {
    if (outRef.current) return
    outRef.current = true
    setOut(true)
    stopCandleAmbience()
    // flame dies first (~1s), then sparkles, confetti and the celebration sound
    setTimeout(() => {
      playCelebration()
      const rect = cakeRef.current?.getBoundingClientRect()
      if (rect) {
        const pts = [[0.1, 0.35], [0.9, 0.3], [0.2, 0.75], [0.85, 0.7], [0.5, 0.15]]
        pts.forEach(([px, py], i) =>
          setTimeout(() => burst(rect.left + rect.width * px, rect.top + rect.height * py, { kind: 'sparkle', count: 9, speed: 3.5 }), i * 160),
        )
        burst(rect.left + rect.width / 2, rect.top + rect.height * 0.2, { kind: 'gold', count: 40, speed: 6 })
      }
      const w = innerWidth, h = innerHeight
      setTimeout(() => {
        burst(w / 2, h * 0.38, { count: 110, speed: 13 })
        burst(0, h * 0.85, { count: 60, angle: -Math.PI / 3, spread: 0.9, speed: 17 })
        burst(w, h * 0.85, { count: 60, angle: (-2 * Math.PI) / 3, spread: 0.9, speed: 17 })
      }, 450)
    }, 650)
    onBlownOut()
  }, [onBlownOut])

  const mic = useBlowDetector(wind, extinguish)

  useEffect(() => {
    startCandleAmbience()
    return stopCandleAmbience
  }, [])

  const tapToBlow = () => {
    mic.cancel()
    extinguish()
  }

  return (
    <section className="relative flex min-h-[100svh] flex-col items-center justify-center gap-5 px-5 pb-10 pt-16 text-center">
      <motion.h1
        className="font-display text-[clamp(1.9rem,7.5vw,3.2rem)] font-semibold leading-[1.08] tracking-wide text-plum text-shadow-soft"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.3 }}
      >
        HAPPY BIRTHDAY,
        <span className="gold-text block py-1 text-[1.35em] italic tracking-[0.08em]">Nini,</span>
        MY DEAR SISTER! 🎂
      </motion.h1>

      <motion.div
        ref={cakeRef}
        className="relative"
        style={{ width: 'min(80vw, 400px, calc(46svh * 0.842))', aspectRatio: '320 / 380' }}
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.2, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <Cake />
        <Flame wind={wind} out={out} />
      </motion.div>

      <div className="flex min-h-[180px] w-full max-w-sm flex-col items-center gap-3">
        <AnimatePresence mode="wait">
          {!out ? (
            <motion.div key="controls" className="flex w-full flex-col items-center gap-3" exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.4 }}>
              <motion.p className="font-display text-xl font-medium italic text-plum sm:text-2xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 0.8 }}>
                Make a wish and blow out your candle!
              </motion.p>

              {mic.status === 'listening' ? (
                <div className="flex flex-col items-center gap-1" aria-live="polite">
                  <p className="text-base font-medium text-plum">Take a deep breath and blow towards your phone! 💨</p>
                  <p className="text-xs text-plum-soft">Listening… if it doesn't catch your breath, just tap below.</p>
                </div>
              ) : (
                <button
                  onClick={mic.start}
                  disabled={mic.status === 'requesting'}
                  className="btn-glow w-full rounded-full px-6 py-3.5 text-[0.95rem] font-medium tracking-[0.14em] text-plum disabled:opacity-70"
                >
                  {mic.status === 'requesting' ? 'ASKING FOR THE MIC…' : 'ENABLE MICROPHONE 🎤'}
                </button>
              )}
              {(mic.status === 'denied' || mic.status === 'unsupported') && (
                <p className="text-sm text-plum-soft" role="status">
                  {mic.status === 'denied' ? 'No microphone? No worries, just tap below. ❤️' : "The microphone isn't available here, so just tap below. ❤️"}
                </p>
              )}

              <button onClick={tapToBlow} className="btn-glass w-full rounded-full px-6 py-3 text-[0.85rem] font-medium tracking-[0.12em] text-plum">
                TOUCH TO BLOW OUT THE CANDLE
              </button>
              {mic.debug && (
                <pre className="mt-1 text-left text-[10px] text-plum-soft">
                  {Object.entries(mic.debug).map(([k, v]) => `${k}: ${v.toFixed(3)}`).join('\n')}
                </pre>
              )}
            </motion.div>
          ) : (
            <motion.div key="after" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2, duration: 1 }} className="bob mt-4 text-plum-soft" aria-hidden>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 9l6 6 6-6" /></svg>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
