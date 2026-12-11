import { motion, useReducedMotion } from 'framer-motion'
import { forwardRef, useRef, useState } from 'react'
import { ALBUMS, type Photo } from '../photos'
import { burst } from '../lib/particles'
import { playGift } from '../lib/audio'

const MESSAGE = `Happy Birthday to my wonderful sister!
You are one of the most special people in my life. I hope your day is filled with endless happiness, beautiful memories, laughter and all the love you deserve.
May every dream you carry in your heart come closer to reality.
Never stop smiling, never stop shining, and never forget how special you are.
Lots of love, today and always. ❤️`

const Divider = () => (
  <div className="mx-auto my-5 flex items-center justify-center gap-3 text-gold" aria-hidden>
    <span className="h-px w-12 bg-gradient-to-r from-transparent to-gold-light" />
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5z" /></svg>
    <span className="h-px w-12 bg-gradient-to-l from-transparent to-gold-light" />
  </div>
)

const Heading = ({ children }: { children: React.ReactNode }) => (
  <motion.h2
    className="font-display text-[clamp(1.7rem,6.5vw,2.8rem)] font-semibold leading-tight tracking-wide text-plum text-shadow-soft"
    initial={{ opacity: 0, y: 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.6 }}
    transition={{ duration: 0.9 }}
  >
    {children}
  </motion.h2>
)

export const MessageSection = forwardRef<HTMLElement>(function MessageSection(_, ref) {
  const reduce = useReducedMotion()
  const lines = MESSAGE.split('\n')
  return (
    <section ref={ref} className="mx-auto max-w-2xl scroll-mt-6 px-6 py-20 text-center">
      <Heading>YOUR WISHES DESERVE TO COME TRUE ❤️</Heading>
      <Divider />
      <motion.div
        className="rounded-[2rem] border border-white/80 bg-white/45 px-6 py-8 shadow-[0_20px_60px_-25px_rgba(110,60,110,.45)] backdrop-blur-md sm:px-10"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
        variants={{ show: { transition: { staggerChildren: reduce ? 0 : 1.5, delayChildren: 0.4 } } }}
      >
        {lines.map((line, i) => (
          <motion.p
            key={i}
            className={`font-display leading-relaxed text-plum ${i === 0 ? 'text-2xl font-semibold sm:text-3xl' : i === lines.length - 1 ? 'mt-5 text-xl italic sm:text-2xl' : 'mt-4 text-lg sm:text-xl'}`}
            variants={{ hidden: { opacity: 0, y: 12, filter: 'blur(6px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: reduce ? 0 : 1.3 } } }}
          >
            {line}
          </motion.p>
        ))}
      </motion.div>
    </section>
  )
})

const ICONS = [
  'M12 3l2.4 5 5.6.8-4 3.9.9 5.5L12 15.6l-4.9 2.6.9-5.5-4-3.9 5.6-.8z', // star
  'M4 11l8-6 8 6v8a1 1 0 01-1 1h-4v-5h-6v5H5a1 1 0 01-1-1z', // home
  'M12 21a9 9 0 110-18 9 9 0 010 18zM8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2M9 9.5h.01M15 9.5h.01', // smile
  'M12 20s-7-4.3-8.8-8.6C1.8 8.2 3.8 5 7 5c2 0 3.3 1.1 5 3 1.7-1.9 3-3 5-3 3.2 0 5.2 3.2 3.8 6.4C19 15.7 12 20 12 20z', // heart
  'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z', // camera
]
const TINTS = ['from-[#fde1ea] to-[#f5cde0]', 'from-[#efe6fd] to-[#dccdf7]', 'from-[#fff3df] to-[#fbe1bd]', 'from-[#fde4ef] to-[#e8d7fa]', 'from-[#f6eefd] to-[#fde5ee]']

function PhotoCard({ photo, album, idx }: { photo: Photo; album: number; idx: number }) {
  const [broken, setBroken] = useState(false)
  const real = photo.src && !broken
  return (
    <motion.figure
      className="group overflow-hidden rounded-3xl bg-white/70 p-2 shadow-[0_14px_40px_-18px_rgba(110,60,110,.5)]"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, delay: idx * 0.12 }}
      whileHover={{ y: -6, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className={`relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-gradient-to-br ${TINTS[album % TINTS.length]}`}>
        {real ? (
          <img src={import.meta.env.BASE_URL + photo.src} alt={photo.caption} loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div className="absolute inset-3 rounded-2xl border border-white/80" />
            <svg viewBox="0 0 24 24" className="h-10 w-10 text-gold opacity-80" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={ICONS[album % ICONS.length]} />
            </svg>
          </div>
        )}
      </div>
      {photo.caption && <figcaption className="px-2 pb-1 pt-2.5 text-center font-display text-[0.95rem] italic leading-snug text-plum-soft">{photo.caption}</figcaption>}
    </motion.figure>
  )
}

export function GallerySection() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-16 text-center">
      <Heading>A FEW OF OUR MEMORIES</Heading>
      <Divider />
      <div className="space-y-14">
        {ALBUMS.map((album, a) => (
          <div key={album.title}>
            <motion.h3
              className="mb-5 font-display text-2xl font-medium italic gold-text"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              {album.title}
            </motion.h3>
            <div className={album.photos.length === 1 ? 'mx-auto max-w-[280px]' : 'mx-auto grid max-w-3xl grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3'}>
              {album.photos.map((p, i) => <PhotoCard key={i} photo={p} album={a} idx={i} />)}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

const HEART = 'M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.6.7-1.4 2.2-2.6 4.3-2.6C19 4.5 21.1 8.3 19.6 11.7 17.5 16.4 12 21 12 21z'

export function GiftSection() {
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLButtonElement>(null)

  const openGift = () => {
    if (open) return
    setOpen(true)
    playGift()
    const r = boxRef.current?.getBoundingClientRect()
    if (r) {
      const x = r.left + r.width / 2, y = r.top + r.height * 0.4
      setTimeout(() => {
        burst(x, y, { kind: 'gold', count: 90, speed: 11, angle: -Math.PI / 2, spread: Math.PI * 1.2 })
        burst(x, y, { kind: 'sparkle', count: 18, speed: 7 })
      }, 250)
    }
  }

  const ribbon = <div className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2 bg-gradient-to-r from-[#d9a94e] via-[#f6dd9c] to-[#c9973f]" />

  return (
    <section className="mx-auto flex min-h-[90svh] max-w-xl flex-col items-center justify-center px-6 pb-28 pt-16 text-center">
      <Heading>ONE MORE THING...</Heading>
      <div className="relative mt-8 flex min-h-[320px] w-full flex-col items-center justify-center">
        {/* light rising from the open box */}
        <motion.div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(255,226,150,.6), rgba(255,210,170,.18) 40%, transparent 68%)' }}
          initial={false}
          animate={open ? { scale: 1, opacity: 1 } : { scale: 0.2, opacity: 0 }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
        />
        <motion.button
          ref={boxRef}
          onClick={openGift}
          disabled={open}
          aria-label="Open your gift"
          className="relative h-[200px] w-[200px] disabled:cursor-default"
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          animate={open ? { rotate: 0 } : { rotate: [0, -3, 3, -2, 0] }}
          transition={open ? { duration: 0.2 } : { rotate: { duration: 1.2, repeat: Infinity, repeatDelay: 2.4 }, default: { duration: 0.6 } }}
          whileTap={open ? undefined : { scale: 0.96 }}
        >
          <motion.div className="absolute bottom-0 left-1/2 h-4 w-44 -translate-x-1/2 translate-y-3 rounded-full bg-plum/20 blur-md" animate={open ? { opacity: 0 } : {}} transition={{ delay: 0.9, duration: 0.8 }} />
          <motion.div
            className="absolute bottom-0 left-[10px] h-[136px] w-[180px] rounded-b-2xl rounded-t-md bg-gradient-to-br from-[#e9dbfb] via-[#d7c2f4] to-[#bba0e6] shadow-[inset_-14px_0_24px_-12px_rgba(90,50,120,.35)]"
            animate={open ? { opacity: 0.0, y: 30, scale: 0.9 } : {}}
            transition={{ delay: 0.9, duration: 0.8 }}
          >
            {ribbon}
          </motion.div>
          <motion.div
            className="absolute left-0 top-[28px] h-[90px] w-[200px]"
            animate={open ? { y: -220, x: 70, rotate: 38, opacity: 0 } : {}}
            transition={{ duration: 1, ease: [0.3, 0.7, 0.4, 1] }}
          >
            <div className="absolute bottom-0 left-0 h-[38px] w-[200px] rounded-lg bg-gradient-to-br from-[#f6c6d8] via-[#f2b3cb] to-[#e597b7] shadow-[0_6px_14px_-6px_rgba(110,50,90,.5)]">{ribbon}</div>
            <svg viewBox="0 0 120 60" className="absolute bottom-[30px] left-1/2 h-[54px] w-[110px] -translate-x-1/2" aria-hidden>
              <defs>
                <linearGradient id="bow" x1="0" x2="1"><stop offset="0" stopColor="#c9973f" /><stop offset=".5" stopColor="#f7e0a3" /><stop offset="1" stopColor="#c48f36" /></linearGradient>
              </defs>
              <path d="M60,52 C40,20 10,18 14,40 C17,56 44,54 60,52Z" fill="url(#bow)" />
              <path d="M60,52 C80,20 110,18 106,40 C103,56 76,54 60,52Z" fill="url(#bow)" />
              <circle cx="60" cy="50" r="8" fill="#e2b45c" />
            </svg>
          </motion.div>
        </motion.button>

        {open ? (
          <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center">
            <motion.svg
              viewBox="0 0 24 24"
              className="h-20 w-20 drop-shadow-[0_6px_18px_rgba(230,110,150,.55)]"
              initial={{ scale: 0, y: 40 }}
              animate={{ scale: [0, 1.2, 1], y: 0 }}
              transition={{ duration: 0.9, delay: 0.7 }}
              aria-hidden
            >
              <defs>
                <linearGradient id="heartFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff9fbf" /><stop offset="1" stopColor="#e2557f" /></linearGradient>
              </defs>
              <motion.path d={HEART} fill="url(#heartFill)" style={{ originX: 0.5, originY: 0.5 }} animate={{ scale: [1, 1.12, 1, 1.08, 1] }} transition={{ duration: 1.4, repeat: Infinity, delay: 1.7 }} />
            </motion.svg>
            <motion.p
              className="mt-6 max-w-md font-display text-[clamp(1.6rem,6.4vw,2.4rem)] font-semibold leading-snug text-plum text-shadow-soft"
              initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1.2, delay: 1.2 }}
              role="status"
            >
              Life is more beautiful because you are in it. Happy Birthday! ❤️
            </motion.p>
          </div>
        ) : (
          <p className="bob mt-8 text-sm tracking-[0.2em] text-plum-soft">TAP TO OPEN</p>
        )}
      </div>
    </section>
  )
}
