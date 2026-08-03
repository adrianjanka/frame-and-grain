# latenta.dev

Webapplikation für Analogfotograf:innen – Lehrprojekt Bachelor Multimedia Production (mmp23c), FHGR.  
Abgabetermin: **7. August 2026**.

**Live:** [https://latenta.dev](https://latenta.dev) · CMS: [https://cms.latenta.dev](https://cms.latenta.dev)

## Über das Projekt

latenta.dev unterstützt Analogfotograf:innen in drei Bereichen:

- **Film Decision Helper** – Filmempfehlung via Fragebogen (Weg A) und KI-Bildanalyse (Weg B)
- **Filmstock-Datenbank** – Charakterkarten, Filter, Vergleichsmodus
- **Entwicklungsassistent** – Schritt-für-Schritt-Laborbegleitung mit Timer, mobil optimiert

## Technologie-Stack

| Bereich | Technologie |
|---------|-------------|
| Frontend | Nuxt 3, Vue 3, Tailwind CSS |
| CMS / Datenbank | Directus 11 + Postgres 16 |
| Frontend-Hosting | Vercel (`latenta.dev`) |
| CMS-Hosting | Hetzner Cloud VPS + Docker + Caddy (`cms.latenta.dev`) |
| KI | Anthropic Claude API (serverseitig, Weg B + Daten-Anreicherung) |

## Aktueller Stand (3. August 2026)

| Erledigt | Offen bis Abgabe |
|----------|------------------|
| Kernprodukt (Weg A/B, DB, Vergleich, Labor) | README-Reflexion / Limitierungen finalisieren |
| SEO/GEO, FAQ, branded 404 | Git-History committen (Deploy-/Mirror-Dateien) |
| Live-Deploy Vercel + Hetzner Directus | Optional: Impressum-Adresse, a11y-Polish |
| Bilder auf Prod (Mirror von lokal) | Optional: Search Console / OG-Check |

## Lokales Setup

### 1. Abhängigkeiten

```bash
npm install
cp .env.example .env
```

`DIRECTUS_TOKEN` und optional `ANTHROPIC_API_KEY` setzen. Keys bleiben serverseitig.

### 2. Directus lokal

```bash
docker compose -f docker/docker-compose.yml up -d
```

Admin: http://localhost:8055

### 3. Schema & Daten

```bash
npm run directus:setup
npm run data:seed
npm run data:seed:recipes
npm run data:seed:images -- --limit=2   # Unsplash → lokal (optional)
```

### 4. Dev-Server

```bash
npm run dev
```

App: http://localhost:3000

## npm-Scripts

| Befehl | Zweck |
|--------|-------|
| `npm run dev` | Nuxt Dev-Server |
| `npm run build` | Production-Build |
| `npm run directus:setup` | Directus-Schema + M2M-Reparatur |
| `npm run data:pipeline` | fetch → transform → enrich |
| `npm run data:seed` | enriched.json → Directus |
| `npm run data:seed:recipes` | Entwicklungsrezepte → Directus |
| `npm run data:seed:images` | Unsplash → Directus Files |
| `npm run data:mirror:images` | Bilder lokal → Prod spiegeln (ohne Unsplash) |
| `npm run test:recommendation` | Matcher gegen Mock-Daten testen |

## Deployment (Produktiv)

| Schicht | URL / Ort |
|---------|-----------|
| Nuxt | Vercel → `https://latenta.dev` |
| Directus + Postgres | Hetzner Cloud (`/opt/latenta`) hinter Caddy → `https://cms.latenta.dev` |

Compose-/Caddy-Vorlagen: [`deploy/hetzner/`](deploy/hetzner/).

### Vercel Environment Variables

| Variable | Wert |
|----------|------|
| `NUXT_PUBLIC_SITE_URL` | `https://latenta.dev` |
| `NUXT_PUBLIC_DIRECTUS_URL` | `https://cms.latenta.dev` |
| `DIRECTUS_URL` | `https://cms.latenta.dev` |
| `DIRECTUS_TOKEN` | Static Token (Server) |
| `ANTHROPIC_API_KEY` | Anthropic Key (Server) |

### Daten nach Prod

```bash
export DIRECTUS_URL="https://cms.latenta.dev"
export DIRECTUS_TOKEN="…"
npm run directus:setup
npm run data:seed
npm run data:seed:recipes

# Bilder von lokalem Directus (ohne Unsplash):
export DIRECTUS_SOURCE_URL="http://localhost:8055"
export DIRECTUS_SOURCE_TOKEN="…"
npm run data:mirror:images
```

## Limitierungen (MVP)

- Fokus 35mm / published Filme (nicht der gesamte Katalog)
- KI-Bildanalyse: Bild wird transient an Anthropic gesendet, nicht bei uns gespeichert
- Kein Shop, keine Benutzerkonten, kein Analytics-Tracking
- UI und Inhalte bewusst Deutsch (kein i18n vor Abgabe)

## Projektstruktur

```
latenta-dev/
├── components/          # decision-helper, database, development-assistant, shared
├── composables/         # Matching, SEO, Compare, Directus-Assets, …
├── data/                # Fragebogen, Tags, enriched JSON, FAQ
├── deploy/hetzner/      # Prod Compose + Caddy-Vorlagen
├── scripts/             # Datenpipeline, Seed, Image-Mirror
├── server/api/          # filmstocks, analyze-image, …
├── docker/              # lokales Directus + Postgres
└── Dokumentation.md     # Entwicklungsjournal
```

## Directus-Datenmodell

- `filmstocks` – 121 Filme (19 published für Matcher/UI)
- `stimmungs_tags` – 25 Tags für Empfehlungslogik
- `entwicklungsrezepte` – 12 published Rezepte (S/W + C-41)

Details: [docker/SCHEMA.md](docker/SCHEMA.md)

## Dokumentation

Fortlaufendes Entwicklungsjournal: [Dokumentation.md](Dokumentation.md)

## Lizenz & Quellen

Film-Daten: [Film API](https://filmapi.vercel.app/api/films) (MIT). Entwicklungsrezepte mit Quellenangabe im `quelle`-Feld. Bilder: Unsplash (Attribution in `bild_quelle` / File-description), nur lizenzfrei.

## Autor

Adrian Janka – [FHGR](https://www.fhgr.ch) Bachelor Multimedia Production (mmp23c)
