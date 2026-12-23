# MOTSAMAI (*Mololi oa Motsamai*) — Product Brief & Portfolio Execution Plan

This document establishes the product identity, data classification, security boundaries, and portfolio governance rules for **MOTSAMAI** within the Liparola Portfolio, aligned with:
- `PORTFOLIO_OPERATING_MODEL.md`
- `PLATFORM_INTEGRATION_STANDARD.md`
- `TWO_HOST_DEPLOYMENT_RUNBOOK.md`
- `PORT_AND_SERVICE_MANIFEST.md`

---

## 1. Product Identity & Purpose

- **Canonical Name**: **MOTSAMAI** (*Mololi oa Motsamai* — "The Traveler's Whistle / Melody")
- **Machine / Product ID**: `motsamai`
- **Repository Path**: `/home/aurum/Documents/Projects/Business/Liparola FC/MOTSAMAI`
- **Core Capability**: Mobile-first, offline-capable Sesotho/English (`st` / `en`) bilingual radio, live audio/video broadcast, and podcast streaming Progressive Web App (PWA) built with Lit 3 Web Components, Vite, Video.js, IndexedDB (`idb`), and Cloud Firestore (`ka-ho-motsamai`).
- **Key Features**:
  - Live broadcast streaming and schedule guide (`live-player`, `live-feed`, `schedule-overlay`).
  - Curated Sesotho & English podcast and sermon catalog (`podcasts-overlay`, `motsamai-bento-grid`, `motsamai-featured-slider`).
  - Offline media caching via IndexedDB (`app-db`) and Workbox service worker runtime caching.
  - Ephemeral 1-hour user-shared audio/video tracks (`shared_tracks`) with client-side sanitization and strict schema validation.
  - Bilingual Sesotho/English localization switcher (`motsamai-localization-bar`).

---

## 2. Portfolio Lifecycle & UMANG Integration Gate

- **Current Portfolio Status**: **Pre-Production Candidate Product**
- **Firebase Project Boundary**: `ka-ho-motsamai` (tracked as an external managed-provider boundary for static hosting and Firestore metadata).
- **UMANG Tenant Status**: *Not provisioned* (`None`).
- **Commercial & Identity Gate**:
  1. **No Production UMANG Tenant Yet**: Do not provision production UMANG OIDC/API credentials or bind MOTSAMAI to a commercial tenant until the product owner, target user roles, moderation workflow, content licensing, revenue model, and support SLA are formally approved.
  2. **No Unapproved Commercial Sales**: Do not sell paid subscriptions or store confidential customer/PII records in MOTSAMAI until goes through the New Consumer Onboarding Checklist in `PLATFORM_INTEGRATION_STANDARD.md`.

---

## 3. Data Classification & Storage Boundaries

| Data Class | Storage Location | Sensitivity | Retention & Access Policy |
| :--- | :--- | :--- | :--- |
| **Public Podcast Catalog & View Telemetry** | Cloud Firestore (`podcasts/{podcastId}`) | Public catalog metadata | Public read; unauthenticated updates are strictly restricted to monotonic `views` counter increments (`+1`) with no arbitrary field creation or deletion. |
| **Ephemeral Shared Tracks** | Cloud Firestore (`shared_tracks/{trackId}`) | Untrusted user-submitted media | Public read; creation requires strict schema validation (`title`, `author`, `type` in `audio`/`video`, `url`, `createdAt`, `expiresAt`, bounded payload sizes). Immutable after creation; deletion allowed only after expiry (`expiresAt`). |
| **Offline Media & User Preferences** | Client Browser IndexedDB (`app-db`) & `localStorage` | Device-local user state | Stored strictly on the user's device (`media-blobs`, `offline-tracks`, `favorites`, `bookmarks`, `playlists`, `history`, `motsamai_locale`). Never synced to central servers without explicit future consent and authentication. |

---

## 4. Canonical Port & Host Allocation

To prevent port collisions with **UMANG Core** (`127.0.0.1:3000`), **Linka** (`3001`/`3002`/`5173`), **Ka Sesiung** (`3003`/`5175`), and **Ka-Posong** (`8443`/`5176`) on the shared development (`aurum-thinkpad-t440p` / `100.83.242.97`) and production (`lipserver-optiplex-3040` / `100.109.250.50`) hosts:

| Port | Bind Interface | Service | Command | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `5174` | `127.0.0.1` | MOTSAMAI Vite Dev Server | `npm run dev` | Moved off `:3000` to avoid colliding with `umang-core-platform` |

---

## 5. Development, Verification, and Hygiene Commands

### Local Setup
```bash
cp .env.example .env.local
npm install
```

### Development Server (Port `5174`)
```bash
npm run dev
# Listens on http://127.0.0.1:5174
```

### Production Build Verification
```bash
npm run build
```

### Repository & Secret Hygiene Rules
- Never commit `.env`, `.env.local`, `.env.*.local`, `dist/` build artifacts, `.firebase/` deploy caches, or local scratch archives (`all/`).
- Only commit placeholder keys in `.env.example` (`GEMINI_API_KEY=replace-me`).
- Any change to `firestore.rules` must be reviewed and validated against least-privilege schema rules before deploying to `ka-ho-motsamai`.

---

## 6. Production Promotion Checklist (Future Gate)

Before promoting MOTSAMAI from **Portfolio Candidate** to an active production service:
- [ ] Name the accountable **Product Owner**, **Data Owner**, and **Service Operator**.
- [ ] Confirm content rights and moderation procedures for `shared_tracks` and broadcast streams.
- [ ] Decide whether authenticated listener/creator accounts are required; if yes, register a dedicated `tnt_motsamai` tenant in UMANG Core using OIDC Authorization Code + PKCE (`S256`).
- [ ] Configure automated TTL cleanup for expired `shared_tracks` documents in `ka-ho-motsamai`.
- [ ] Record the release in the portfolio Production Change Record log.
