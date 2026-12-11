// Blow detection is a heuristic: a breath on the mic sounds like loud, noisy (non-tonal),
// low-frequency rumble that lasts a moment. Voice and music are tonal; claps are short.
// Tune these on a real phone; open the site with ?debug to see live readings.
export const BLOW_CONFIG = {
  minRms: 0.06, // absolute loudness floor (time-domain RMS, 0..1 full scale)
  noiseMultiplier: 3, // must also be this many times louder than the calibrated room level
  minFlatness: 0.07, // spectral flatness 100-3000 Hz: ~0 for pure tones, higher for noise
  minLowRatio: 0.3, // share of energy below lowBandHz (airflow on a mic rumbles low)
  lowBandHz: 800,
  sustainMs: 650, // how long the blow has to last
  decay: 1.5, // progress falls back this many times faster than it builds when the blow pauses
  calibrationMs: 700, // room-noise measurement right after the mic starts
}
export type BlowConfig = typeof BLOW_CONFIG

export function rmsOf(td: Float32Array): number {
  let s = 0
  for (let i = 0; i < td.length; i++) s += td[i] * td[i]
  return Math.sqrt(s / td.length)
}

/** freqDb: AnalyserNode.getFloatFrequencyData output (dB per bin, bins span 0..sampleRate/2). */
export function spectrumFeatures(freqDb: Float32Array, sampleRate: number, cfg: BlowConfig = BLOW_CONFIG) {
  const binHz = sampleRate / 2 / freqDb.length
  let low = 0, total = 0, logSum = 0, linSum = 0, n = 0
  for (let i = 1; i < freqDb.length; i++) {
    const f = i * binHz
    if (f < 50 || f > 8000) continue
    const p = Number.isFinite(freqDb[i]) ? 10 ** (freqDb[i] / 10) : 0
    total += p
    if (f < cfg.lowBandHz) low += p
    if (f >= 100 && f <= 3000) {
      logSum += Math.log(p + 1e-14)
      linSum += p + 1e-14
      n++
    }
  }
  const flatness = n ? Math.exp(logSum / n) / (linSum / n) : 0
  return { flatness, lowRatio: total > 0 ? low / total : 0 }
}

export type Frame = { rms: number; flatness: number; lowRatio: number }

export function isBlowFrame(f: Frame, ambientRms: number, cfg: BlowConfig = BLOW_CONFIG): boolean {
  const loud = f.rms >= Math.max(cfg.minRms, ambientRms * cfg.noiseMultiplier)
  return loud && f.flatness >= cfg.minFlatness && f.lowRatio >= cfg.minLowRatio
}

/** Returns accumulated blow time in ms; the candle goes out when it reaches cfg.sustainMs. */
export function stepProgress(progressMs: number, blowing: boolean, dtMs: number, cfg: BlowConfig = BLOW_CONFIG): number {
  return blowing ? progressMs + dtMs : Math.max(0, progressMs - dtMs * cfg.decay)
}
