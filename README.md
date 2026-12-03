# Atelier Nord — Bespoke Made-to-Measure Tailoring Platform

A Scandinavian luxury made-to-measure tailoring platform built with **React 19**, **Vite**, **TypeScript (strict)**, **Three.js / React Three Fiber**, plain CSS with BEM architecture, and a dual-mode **Firebase / localStorage** persistence layer.

## Key Features

- **3D Suit & Shirt Configurators** (`/design/suit`, `/design/shirt`):
  - Procedural Canvas PBR fabric weave maps (albedo, bump, roughness) for twill, herringbone, flannel, linen, hopsack, birdseye, pinstripe, glen-check, poplin, and oxford across 26+ realistic mill cloths.
  - Real-time 3D swaps for piece count (2-piece / 3-piece waistcoat), single/double-breasted closures, notch/peak/shawl lapels (with satin override for tuxedo cloths), shoulder styles, hip/ticket/breast pockets, back vents, cuffs, interior Bemberg lining with animated reveal, embroidered monogram canvas, and trouser pleats/waistbands/turn-up cuffs.
  - Drop-in `.glb` adapter (`useExternalModel` in `src/three/SuitModel.tsx`): place a mesh at `public/models/suit.glb` with named nodes (`lapel_notch`, `lapel_peak`, `lapel_shawl`, `pocket_flap`, `vent_double`, etc.) to seamlessly override the procedural engine.
  - Shareable base64 `?spec=...` URLs and deterministic DKK / EUR pricing.
- **SmartFit™ Anthropometric Engine** (`/smartfit`):
  - Interactive SVG posture & silhouette pickers and sliders computing 12 garment measurements rounded to `0.5 cm`, confidence score, and auto-generated tailor balance notes.
- **Showroom Booking Engine** (`/book`):
  - 4 Nordic showrooms (Copenhagen, Aarhus, Oslo, Stockholm) with clothier schedules, dynamic 30/60/120/180-minute consecutive slot checks, atomic slot locking (`slotLocks` transaction in Firestore or synchronous check in `localStorage`), and `.ics` calendar invite download.
- **Cart, Checkout & Client Portal** (`/checkout`, `/account`):
  - Slide-over garment bag with SmartFit™ profile selection, mock checkout with 5-stage production tracker, and tabbed client archive for saved designs, fit profiles, bookings, and orders.

## Getting Started

```bash
npm install
npm run dev
```

To enable Firebase Auth + Firestore cloud sync, copy `.env.example` to `.env` and populate your `VITE_FIREBASE_*` keys. Without Firebase credentials, the entire platform runs 100% locally via `localStorage`.
