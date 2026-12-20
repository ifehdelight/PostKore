# PostKore Frontend

Next.js (App Router) + React + TypeScript + Tailwind CSS workspace.

## Run

```bash
npm install
npm run dev
```

## Verify

```bash
npm run typecheck
npm run build
```

The `dev`/`build` scripts pass `--webpack`: Turbopack has no native binding
for android/arm64 (Termux), so Next falls back to Webpack with WASM SWC.

## Animation

Motion for React is the animation library (package: `motion`, imported from
`motion/react`). It replaced Framer Motion, so do not install `framer-motion`
alongside it. `MotionConfig reducedMotion="user"` is applied in
`src/components/motion-provider.tsx`, and CSS transitions are disabled under
`prefers-reduced-motion` in `src/app/globals.css`.

## Design tokens

Primary `#6C4DFF`, Inter (self-hosted via `@fontsource-variable/inter`, so
builds made no Google Fonts request), light/dark CSS variables in
`src/app/globals.css`.
