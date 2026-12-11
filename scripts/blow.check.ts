// Self-check for the blow heuristic: node scripts/blow.check.ts
import assert from 'node:assert/strict'
import { BLOW_CONFIG as C, isBlowFrame, spectrumFeatures, stepProgress } from '../src/lib/blow.ts'

const SR = 48000, BINS = 512, binHz = SR / 2 / BINS
const spectrum = (fn: (f: number) => number) => Float32Array.from({ length: BINS }, (_, i) => fn(i * binHz))
let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

const white = spectrumFeatures(spectrum(() => -30 + (rnd() - 0.5) * 6), SR)
const brown = spectrumFeatures(spectrum((f) => -20 - 20 * Math.log10(Math.max(f, 50) / 100) + (rnd() - 0.5) * 6), SR)
const voice = spectrumFeatures(spectrum((f) => (Math.abs(((f + binHz / 2) % 180) - binHz / 2) < binHz ? -25 : -95)), SR)
const tone = spectrumFeatures(spectrum((f) => (Math.abs(f - 880) < binHz ? -20 : -110)), SR)

assert.ok(brown.lowRatio > C.minLowRatio && brown.flatness > C.minFlatness, `brown noise should look like a blow ${JSON.stringify(brown)}`)
assert.ok(white.flatness > 0.5, 'white noise is flat')
assert.ok(voice.flatness < C.minFlatness, `harmonic voice is tonal ${voice.flatness}`)
assert.ok(tone.flatness < 0.01, 'pure tone is tonal')

assert.equal(isBlowFrame({ rms: 0.3, ...brown }, 0.01), true)
assert.equal(isBlowFrame({ rms: 0.03, ...brown }, 0.01), false, 'too quiet')
assert.equal(isBlowFrame({ rms: 0.1, ...brown }, 0.05), false, 'not above noisy room x3')
assert.equal(isBlowFrame({ rms: 0.3, ...voice }, 0.01), false, 'loud talking is not a blow')

let p = 0, frames = 0
while (p < C.sustainMs) { p = stepProgress(p, true, 16, C); frames++ }
assert.ok(frames >= 40 && frames <= 42, 'sustained blow trips after ~sustainMs')
p = 0
for (let i = 0; i < 200; i++) p = stepProgress(p, i % 3 === 0, 16, C)
assert.ok(p < C.sustainMs, 'short bursts (claps, taps) never trip it')
console.log('blow heuristic checks passed', { white, brown, voice })
