import { useCallback, useEffect, useRef, useState } from 'react'
import type { MotionValue } from 'framer-motion'
import { BLOW_CONFIG, isBlowFrame, rmsOf, spectrumFeatures, stepProgress, type Frame } from './blow'
import { getCtx, initAudio, quietForMic } from './audio'

export type MicStatus = 'idle' | 'requesting' | 'listening' | 'denied' | 'unsupported'

/** Listens for a sustained blow; drives `wind` (0..1) so the flame bends while it builds. */
export function useBlowDetector(wind: MotionValue<number>, onBlow: () => void) {
  const [status, setStatus] = useState<MicStatus>('idle')
  const [debug, setDebug] = useState<(Frame & { progress: number; ambient: number }) | null>(null)
  const stop = useRef<() => void>(() => {})
  const onBlowRef = useRef(onBlow)
  onBlowRef.current = onBlow

  const start = useCallback(async () => {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setStatus('unsupported')
      return
    }
    setStatus('requesting')
    let stream: MediaStream
    try {
      // processing off: noise suppression would erase exactly the breath noise we look for
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      })
    } catch (e) {
      setStatus((e as Error)?.name === 'NotFoundError' ? 'unsupported' : 'denied')
      return
    }
    initAudio()
    const ctx = getCtx()!
    const src = ctx.createMediaStreamSource(stream)
    const an = ctx.createAnalyser()
    an.fftSize = 1024
    an.smoothingTimeConstant = 0.25
    src.connect(an) // analysis only, never routed to the speakers
    const td = new Float32Array(an.fftSize)
    const fd = new Float32Array(an.frequencyBinCount)
    const showDebug = new URLSearchParams(location.search).has('debug')
    const t0 = performance.now()
    let last = t0, ambient = 0, samples = 0, progress = 0, w = 0, raf = 0, done = false

    quietForMic(true)
    setStatus('listening')

    const loop = (now: number) => {
      const dt = Math.min(now - last, 100)
      last = now
      an.getFloatTimeDomainData(td)
      an.getFloatFrequencyData(fd)
      const f: Frame = { rms: rmsOf(td), ...spectrumFeatures(fd, ctx.sampleRate) }
      if (now - t0 < BLOW_CONFIG.calibrationMs) {
        ambient = (ambient * samples + f.rms) / ++samples
      } else {
        const blowing = isBlowFrame(f, ambient, BLOW_CONFIG)
        progress = stepProgress(progress, blowing, dt, BLOW_CONFIG)
        const frac = Math.min(1, progress / BLOW_CONFIG.sustainMs)
        const target = blowing ? 0.35 + 0.65 * frac : frac * 0.5
        w += (target - w) * 0.2
        wind.set(w > 0.02 ? w + (Math.random() - 0.5) * 0.18 * w : 0) // waver while it bends
        if (progress >= BLOW_CONFIG.sustainMs && !done) {
          done = true
          stop.current()
          onBlowRef.current()
          return
        }
      }
      if (showDebug) setDebug({ ...f, progress, ambient })
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    stop.current = () => {
      cancelAnimationFrame(raf)
      src.disconnect()
      stream.getTracks().forEach((t) => t.stop())
      quietForMic(false)
      wind.set(0)
      stop.current = () => {}
    }
  }, [wind])

  // release the mic when the page closes or the component goes away
  useEffect(() => {
    const off = () => stop.current()
    addEventListener('pagehide', off)
    return () => {
      removeEventListener('pagehide', off)
      off()
    }
  }, [])

  const cancel = useCallback(() => {
    stop.current()
    setStatus((s) => (s === 'listening' ? 'idle' : s))
  }, [])

  return { status, start, cancel, debug }
}
