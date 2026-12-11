// All sound is synthesised in the browser (Web Audio API): an original music-box lullaby,
// candle crackle and chimes. No recordings, so nothing copyrighted.

let ctx: AudioContext | null = null
let master: GainNode
let musicBus: GainNode
let ambBus: GainNode
let sfxBus: GainNode
let muted = false
let noiseBuf: AudioBuffer

export function getCtx() {
  return ctx
}

/** Call from a user tap only (autoplay rules). Safe to call repeatedly. */
export function initAudio() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = muted ? 0 : 1
    master.connect(ctx.destination)
    musicBus = bus(0.5)
    ambBus = bus(0)
    sfxBus = bus(0.8)
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) ctx?.suspend()
      else ctx?.resume()
    })
  }
  if (ctx.state === 'suspended') ctx.resume()
}

function bus(gain: number) {
  const g = ctx!.createGain()
  g.gain.value = gain
  g.connect(master)
  return g
}

export function setMuted(m: boolean) {
  muted = m
  if (ctx) master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.08)
}

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

/** Soft music-box tine: sine + octave partial, fast attack, long exponential decay. */
function bell(midi: number, t: number, vol: number, out: AudioNode, len = 2.2) {
  const c = ctx!
  const g = c.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.006)
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  g.connect(out)
  for (const [mult, v] of [[1, 1], [2, 0.22], [4.2, 0.05]] as const) {
    const o = c.createOscillator()
    const og = c.createGain()
    o.type = 'sine'
    o.frequency.value = hz(midi) * mult
    og.gain.value = v
    o.connect(og).connect(g)
    o.start(t)
    o.stop(t + len + 0.05)
  }
}

function pad(midis: number[], t: number, dur: number) {
  const c = ctx!
  const f = c.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.value = 900
  const g = c.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.035, t + 1.2)
  g.gain.setValueAtTime(0.035, t + dur - 1)
  g.gain.linearRampToValueAtTime(0, t + dur + 0.6)
  f.connect(g).connect(musicBus)
  for (const m of midis) {
    for (const det of [-6, 6]) {
      const o = c.createOscillator()
      o.type = 'triangle'
      o.frequency.value = hz(m)
      o.detune.value = det
      o.connect(f)
      o.start(t)
      o.stop(t + dur + 0.7)
    }
  }
}

// Original progression in F major (4/4, 76 bpm): F – Dm – B♭ – C, F – Am – Gm – C
const CHORDS = [
  [53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55],
  [53, 57, 60], [45, 48, 52], [43, 46, 50], [48, 52, 55],
]
// Original gentle melody, one note per beat (null = rest), 4 beats per chord
const MELODY: (number | null)[] = [
  72, null, 69, 72, 74, null, 72, 69, 70, null, 69, 65, 67, null, null, null,
  72, null, 76, 74, 72, null, 69, 67, 70, 69, 67, 65, 67, null, 64, null,
]
const ARP = [0, 1, 2, 1, 0, 1, 2, 1] // eighth-note broken chord, an octave up

let musicTimer = 0
export function startMusic() {
  if (!ctx || musicTimer) return
  const beat = 60 / 76
  let step = 0 // eighth notes
  let next = ctx.currentTime + 0.3
  musicTimer = window.setInterval(() => {
    while (next < ctx!.currentTime + 0.4) {
      const bar = Math.floor(step / 8) % CHORDS.length
      const chord = CHORDS[bar]
      if (step % 8 === 0) pad(chord, next, beat * 4)
      bell(chord[ARP[step % 8]] + 12, next, 0.05, musicBus, 1.6)
      if (step % 2 === 0) {
        const m = MELODY[(step / 2) % MELODY.length]
        if (m) bell(m + 12, next, 0.085, musicBus, 2.4)
      }
      next += beat / 2
      step++
    }
  }, 100)
}

export function duckMusic(on: boolean) {
  if (ctx) musicBus.gain.setTargetAtTime(on ? 0.15 : 0.5, ctx.currentTime, 0.4)
}

let crackleTimer = 0
let ambSrc: AudioBufferSourceNode | null = null
export function startCandleAmbience() {
  if (!ctx || ambSrc) return
  ambSrc = ctx.createBufferSource()
  ambSrc.buffer = noiseBuf
  ambSrc.loop = true
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 420
  const g = ctx.createGain()
  g.gain.value = 0.05
  ambSrc.connect(lp).connect(g).connect(ambBus)
  ambSrc.start()
  ambBus.gain.setTargetAtTime(0.5, ctx.currentTime, 1)
  const crackle = () => {
    if (!ctx || !ambSrc) return
    const t = ctx.currentTime
    const s = ctx.createBufferSource()
    s.buffer = noiseBuf
    const hp = ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 2500
    const cg = ctx.createGain()
    cg.gain.setValueAtTime(0.06 + Math.random() * 0.06, t)
    cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.03)
    s.connect(hp).connect(cg).connect(ambBus)
    s.start(t, Math.random(), 0.04)
    crackleTimer = window.setTimeout(crackle, 300 + Math.random() * 1600)
  }
  crackle()
}

export function stopCandleAmbience() {
  if (!ctx || !ambSrc) return
  clearTimeout(crackleTimer)
  ambBus.gain.setTargetAtTime(0, ctx.currentTime, 0.25)
  const s = ambSrc
  ambSrc = null
  s.stop(ctx.currentTime + 1.5)
}

/** While the mic listens, keep the speaker quiet so it doesn't hear itself. */
export function quietForMic(on: boolean) {
  if (!ctx) return
  duckMusic(on)
  ambBus.gain.setTargetAtTime(on ? 0.08 : 0.5, ctx.currentTime, 0.3)
}

function whoosh(t: number, vol: number, from: number, to: number, dur: number) {
  const c = ctx!
  const s = c.createBufferSource()
  s.buffer = noiseBuf
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.Q.value = 1.2
  bp.frequency.setValueAtTime(from, t)
  bp.frequency.exponentialRampToValueAtTime(to, t + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + dur * 0.3)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  s.connect(bp).connect(g).connect(sfxBus)
  s.start(t)
  s.stop(t + dur + 0.1)
}

/** Gentle chime glissando for the welcome tap. */
export function playWelcome() {
  if (!ctx) return
  const t = ctx.currentTime + 0.02
  ;[72, 76, 79, 84, 88].forEach((m, i) => bell(m, t + i * 0.09, 0.09, sfxBus, 2.5))
  whoosh(t, 0.05, 600, 3000, 1.2)
}

/** After the candle goes out: soft puff, rising sparkle run, warm chord bloom. */
export function playCelebration() {
  if (!ctx) return
  const t = ctx.currentTime + 0.02
  whoosh(t, 0.12, 900, 250, 0.6)
  ;[77, 81, 84, 89, 93, 96, 101].forEach((m, i) => bell(m, t + 0.45 + i * 0.07, 0.07, sfxBus, 2.2))
  ;[65, 69, 72, 77].forEach((m) => bell(m, t + 0.95, 0.08, sfxBus, 3.5))
  for (let i = 0; i < 10; i++) bell(96 + Math.floor(Math.random() * 10), t + 1.1 + Math.random() * 1.4, 0.025, sfxBus, 1.2)
}

export function playGift() {
  if (!ctx) return
  const t = ctx.currentTime + 0.02
  whoosh(t, 0.08, 400, 2400, 0.8)
  ;[84, 88, 91, 96, 100].forEach((m, i) => bell(m, t + 0.15 + i * 0.06, 0.07, sfxBus, 2.4))
  ;[72, 76, 79].forEach((m) => bell(m, t + 0.5, 0.07, sfxBus, 3))
}
