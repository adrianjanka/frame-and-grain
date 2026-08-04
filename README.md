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

## Aktueller Stand (4. August 2026)

Produkt und Live-Deploy sind abgabebereit. Offene Restarbeiten: Search Console (manuell), letzter Doku-Feinschliff nach Review.

| Erledigt | Optional / manuell |
|----------|-------------------|
| Kernprodukt (Weg A/B, DB, Vergleich, Labor) | Google Search Console verifizieren |
| SEO/GEO, FAQ, branded 404, Skip-Link | |
| Live-Deploy Vercel + Hetzner Directus | |
| Bilder auf Prod (Mirror) + Asset-Proxy für öffentliche Anzeige | |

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

Bilder werden über `/api/assets/[id]` mit serverseitigem Token geladen (kein Public-Read auf `directus_files` nötig, Token bleibt im Frontend unsichtbar).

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

### Directus-Benutzer für Referent:innen (nur Lesen)

Damit Prüfungspersonen das CMS einsehen können, ohne Admin-Rechte zu brauchen: einen **read-only**-Benutzer anlegen und Zugangsdaten **privat** teilen (nicht ins Repo, nicht ins README).

Login als Admin: [https://cms.latenta.dev](https://cms.latenta.dev)

#### 1. Policy anlegen (Rechte-Paket)

1. Links unten auf **Settings** (Zahnrad) → **Access Control** → **Policies**
2. **Create Policy** / `+`
3. Name z. B. `Referent Lesen`
4. **App Access:** an (Data Studio sichtbar)
5. **Admin Access:** aus
6. Unter den Collections die folgenden Rechte setzen – jeweils nur **Read** (All), kein Create/Update/Delete:
   - `filmstocks`
   - `stimmungs_tags`
   - `entwicklungsrezepte`
   - zugehörige Junctions, falls sichtbar (z. B. `filmstocks_stimmungs_tags`, `filmstocks_beispielbilder`)
   - `directus_files` (sonst keine Bildvorschau in der Admin-UI)
7. Speichern

#### 2. Rolle anlegen

1. In **Access Control** → **Roles** → **Create Role**
2. Name z. B. `Referent`
3. Die Policy `Referent Lesen` der Rolle zuweisen
4. Speichern

#### 3. Benutzer anlegen

1. In der Seitenleiste **User Directory** (oder Settings → Users) → **Create User**
2. Felder z. B.:
   - **First Name / Last Name:** `Referent` / `FHGR`
   - **Email:** eigene Adresse oder eine Weiterleitungsadresse (z. B. von dir)
   - **Password:** starkes Einmalpasswort (Passwort-Manager)
   - **Role:** `Referent`
   - **Status:** `Active`
3. Speichern

#### 4. An Referent:innen weitergeben

Nur privat (E-Mail / Moodle / persönlich):

| | |
|--|--|
| URL | `https://cms.latenta.dev` |
| E-Mail | die eben angelegte Adresse |
| Passwort | das Einmalpasswort |

Hinweise:

- **Nicht** den Admin-Account teilen.
- Nach der Prüfung: Benutzer auf Status **Suspended** setzen oder löschen.
- Die Live-App unter [https://latenta.dev](https://latenta.dev) braucht keinen Directus-Login; der CMS-Zugang ist nur für Einblick in Datenmodell und Inhalte.

## Limitierungen (MVP)

- Fokus 35mm / published Filme (19 für Matcher und UI, nicht der gesamte Katalog von 121)
- KI-Bildanalyse: Bild wird transient an Anthropic gesendet, nicht bei uns gespeichert; Analyse ist stimmungsbasiert, kein Ersatz für Farblabor-Expertise
- Kein Shop, keine Benutzerkonten, kein Analytics-Tracking
- UI und Inhalte bewusst Deutsch (kein i18n vor Abgabe)
- Vergleichsmodus max. 3 Filme; kein Diff-Highlighting über Pixel
- Entwicklungsrezepte als Orientierung, nicht als verbindliche Laboranweisung

## Reflexion

### Zielsetzung und Ergebnis

Das Ziel war eine praxisnahe Webapplikation für Analogfotograf:innen: Orientierung bei der Filmwahl, ein durchsuchbarer Filmstock-Katalog und eine mobil nutzbare Laborbegleitung. Das Kernprodukt ist live und deckt diese drei Säulen ab. Weg A (Fragebogen) liefert nachvollziehbare Empfehlungen ohne KI; Weg B (Bildanalyse) ergänzt denselben Matcher – die Scoring-Logik bleibt einheitlich und prüfbar.

### Gestalterische und handwerkliche Umsetzung

Design folgt einem eigenen Dual-Theme (Dunkelkammer / Labor) mit Anton-Typografie und Grain – nicht dem generischen «AI-Look». Progressive Enhancement war Leitprinzip: Matcher und Datenbank zuerst, Bilder und Motion danach, KI zuletzt. Die Trennung Vercel (Frontend) / Hetzner (Directus) hält CMS und Secrets unter Kontrolle; Assets laufen über einen serverseitigen Proxy, damit Bilder auch ohne eingeloggte Directus-Session öffentlich sichtbar sind.

### Kreativität und Eigenständigkeit (KI)

Die Innovation liegt in Weg B: Claude Vision mappt ein Upload-Bild auf dieselben Antwort-Enums wie der Fragebogen. Die KI ersetzt den Matcher nicht, sondern füllt ihn. Die Analyse-Zusammenfassung im UI macht die KI-Nutzung für Nutzer:innen und für die FHGR-Transparenzpflicht sichtbar. Zusätzlich wurde KI gezielt für die Anreicherung der 19 published Filme (Tags, deutsche Texte) eingesetzt – nicht pauschal für den gesamten Katalog.

### Learnings

- **Datenmodell aus dem Use-Case:** Fragebogen und Matching zuerst zu entwerfen hat ein schlankeres Directus-Schema ergeben als ein «Film-CMS von oben».
- **Hybrid-Anreicherung:** Regelbasierte Tags waren inkonsistent; gezielter KI-Einsatz nur auf published Items plus `sanitizeTags()` war effizienter.
- **Hosting-Realität:** Directus gehört nicht auf Vercel; ein kleiner VPS mit Docker/Caddy ist für ein Lehrprojekt wartbar und nachvollziehbar.
- **Öffentliche Assets:** CMS-Dateirechte und Frontend-URL-Bau müssen früh mitgedacht werden – sonst wirken Bilder «bei mir», aber nicht in Incognito/Mobil.

### Was bewusst weggelassen wurde

Shop, Accounts, Community und Mehrsprachigkeit hätten den Fokus verwässert. Der Vergleichsmodus bleibt klein; der Entwicklungsassistent priorisiert grosse Touch-Targets und Timer statt Feature-Vollständigkeit. Das passt zur Abgabe als MVP mit klarem Nutzen statt Feature-Breite.

## Projektstruktur

```
latenta-dev/
├── components/          # decision-helper, database, development-assistant, shared
├── composables/         # Matching, SEO, Compare, Directus-Assets, …
├── data/                # Fragebogen, Tags, enriched JSON, FAQ
├── deploy/hetzner/      # Prod Compose + Caddy-Vorlagen
├── scripts/             # Datenpipeline, Seed, Image-Mirror
├── server/api/          # filmstocks, analyze-image, assets-Proxy, …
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
