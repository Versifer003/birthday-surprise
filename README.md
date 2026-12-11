# Birthday surprise

Live: https://versifer003.github.io/birthday-surprise/

## Add real photos
1. Put the image files in `public/photos/`.
2. In `src/photos.ts`, set each card's `src`, e.g. `src: 'photos/childhood-1.jpg'`.
3. Run `scripts/deploy.sh`.

## Blow detection
It's a heuristic (loud, noisy, low-frequency sound that lasts ~0.65 s). The thresholds are at the top of
`src/lib/blow.ts`. Open the site with `?debug` on a phone to see live readings. Self-check: `node scripts/blow.check.ts`.
The "TOUCH TO BLOW OUT THE CANDLE" button always works as a fallback.

Stack: Vite, React, TypeScript, Tailwind, Framer Motion. All sound is synthesised with the Web Audio API.
