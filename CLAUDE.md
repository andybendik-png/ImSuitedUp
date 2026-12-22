# CLAUDE.md: ImSuitedUp (Atelier Nord)

Made-to-measure tailoring platform with 3D suit and shirt configurators, fit engine, showroom booking and a mock checkout. Read `README.md` first.

## Stack and layout
React 19, Vite, TypeScript strict, React Three Fiber, plain CSS with BEM. Firebase is optional; without keys everything runs on `localStorage`.
- `src/three/`: suit and shirt models. `src/pages/`, `src/components/`: UI. `src/services/`: persistence and booking. `src/data/`, `src/types/`.
- `public/models/`, `public/textures/`, `public/hdri/`: 3D assets.

## Commands
```bash
npm run dev
npm run typecheck
npm run build
```

## Rules
- Pushes to `main` deploy to GitHub Pages.
- This repo is public: never commit `.env` or keys.
- Keep both the Firebase and `localStorage` modes working.

## How much to check
- There are no automated tests. Run `npm run build` once at the end (it includes the type check).
- No benchmarks, old-versus-new comparisons or re-runs of passing tests unless Andrius asks.
- Do what was asked. List other work worth doing at the end and leave it alone.
- Exception: for hard-to-reproduce bugs and risky changes (slot booking and locking, pricing, saved designs), check as much as needed.
- UI work people will see: treat the first version as a draft. Have a fresh subagent critique it, fix the weakest parts, two rounds at most, then say what is still weak or unchecked.
- Think independently. Check what other agents and bots report against the code before relying on it. This never loosens the rules in this file.
- Long tasks: say the plan in a sentence or two first, then give a short update when starting a major part, changing the plan or launching something slow.
