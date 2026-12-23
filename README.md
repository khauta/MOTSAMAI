# MOTSAMAI (*Mololi oa Motsamai*)

**MOTSAMAI** (*Mololi oa Motsamai* — Sesotho/English bilingual radio, live broadcast, and podcast streaming PWA) is a mobile-first, offline-capable Progressive Web App built with Lit 3 Web Components, Vite, Video.js, and Cloud Firestore.

> **Portfolio Status**: Candidate Product (`ka-ho-motsamai`). See [`docs/PRODUCT_BRIEF_AND_EXECUTION_PLAN.md`](docs/PRODUCT_BRIEF_AND_EXECUTION_PLAN.md) for product governance, data classifications, security boundaries, and the UMANG integration gate.

---

## Key Capabilities

- **Bilingual Sesotho & English Experience (`st` / `en`)**: Instant interface localization across live radio, podcasts, schedules, and player controls.
- **Live Broadcast & Podcast Streaming**: Adaptive streaming playback (`video.js`), persistent mini-player (`sticky-player`), and curated Bento grid catalog (`motsamai-bento-grid`).
- **Offline-First Media Cache**: Device-local IndexedDB storage (`app-db`) for offline podcast playback, bookmarks, favorites, and listening history, paired with Workbox service worker caching.
- **Ephemeral Community Track Sharing**: Validated 1-hour expiring media shares (`shared_tracks/{trackId}`) alongside public podcast view counters (`podcasts/{podcastId}`).

---

## Canonical Port & Environment Configuration

To coexist cleanly with the Liparola service suite (where UMANG Core occupies port `3000`), MOTSAMAI's development server binds to `127.0.0.1:5174` by default.

### Prerequisites
- Node.js 20+ and `npm`

### 1. Configure Environment
Copy the example environment file and set any required local keys:
```bash
cp .env.example .env.local
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server (Port `5174`)
```bash
npm run dev
# Local URL: http://127.0.0.1:5174
```

### 4. Build Production Bundle
```bash
npm run build
```

---

## Documentation

- [`docs/PRODUCT_BRIEF_AND_EXECUTION_PLAN.md`](docs/PRODUCT_BRIEF_AND_EXECUTION_PLAN.md): Product brief, data classes, Firestore security posture, and portfolio execution plan.
