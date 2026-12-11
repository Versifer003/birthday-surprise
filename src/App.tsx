import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Background } from './components/Background'
import { CakeScene } from './components/CakeScene'
import { GallerySection, GiftSection, MessageSection } from './components/Sections'
import { initAudio, playWelcome, setMuted, startMusic } from './lib/audio'
import { burst } from './lib/particles'

export default function App() {
  const [stage, setStage] = useState<'welcome' | 'party'>('welcome')
  const [blownOut, setBlownOut] = useState(false)
  const [showRest, setShowRest] = useState(false)
  const [muted, setMute] = useState(false)
  const messageRef = useRef<HTMLElement>(null)

  const openSurprise = (e: React.MouseEvent) => {
    initAudio()
    playWelcome()
    burst(e.clientX, e.clientY, { kind: 'sparkle', count: 16, speed: 6 })
    burst(e.clientX, e.clientY, { kind: 'gold', count: 30, speed: 7 })
    setTimeout(startMusic, 900)
    setTimeout(() => setStage('party'), 700)
  }

  const onBlownOut = useCallback(() => {
    setBlownOut(true)
    setTimeout(() => setShowRest(true), 3200)
  }, [])

  useEffect(() => {
    if (!showRest) return
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
    requestAnimationFrame(() => messageRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' }))
  }, [showRest])

  const toggleMute = () => {
    setMuted(!muted)
    setMute(!muted)
  }

  return (
    <main className="relative min-h-[100svh] overflow-x-clip">
      <Background bright={blownOut} />

      {stage === 'party' && (
        <button
          onClick={toggleMute}
          aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          aria-pressed={muted}
          className="btn-glass fixed right-4 top-4 z-50 flex h-11 w-11 items-center justify-center rounded-full text-plum"
          style={{ top: 'max(1rem, env(safe-area-inset-top))' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" fillOpacity=".15" />
            {muted ? <path d="M17 9l5 6M22 9l-5 6" /> : <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" />}
          </svg>
        </button>
      )}

      <AnimatePresence mode="wait">
        {stage === 'welcome' ? (
          <motion.section
            key="welcome"
            className="flex min-h-[100svh] flex-col items-center justify-center px-7 text-center"
            exit={{ opacity: 0, scale: 1.04, filter: 'blur(8px)' }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
          >
            <motion.svg width="34" height="34" viewBox="0 0 24 24" className="mb-6 text-gold-light" initial={{ opacity: 0, rotate: -40, scale: 0.6 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} transition={{ duration: 1.4 }} aria-hidden>
              <path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5z" fill="currentColor" />
            </motion.svg>
            <motion.h1
              className="max-w-xl font-display text-[clamp(2.3rem,9.5vw,4rem)] font-semibold leading-[1.05] text-plum text-shadow-soft"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 0.3 }}
            >
              Something Magical Is Waiting For You...
            </motion.h1>
            <motion.p
              className="mt-6 max-w-md text-[1.05rem] font-light leading-relaxed text-plum/85"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 1 }}
            >
              Today is not just another day. Today is the day someone very special was born.
            </motion.p>
            <motion.button
              onClick={openSurprise}
              className="btn-glow mt-11 rounded-full px-9 py-4 text-[0.95rem] font-medium tracking-[0.18em] text-plum"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1.7 }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
            >
              OPEN YOUR SURPRISE ❤️
            </motion.button>
          </motion.section>
        ) : (
          <motion.div key="party" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
            <CakeScene onBlownOut={onBlownOut} />
            {showRest && (
              <>
                <MessageSection ref={messageRef} />
                <GallerySection />
                <GiftSection />
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
