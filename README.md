# [latenta.dev](http://latenta.dev)

Lehrprojekt Bachelor Multimedia Production (mmp23c), [FHGR](https://www.fhgr.ch) · Adrian Janka  
Abgabetermin: **7. August 2026**

**Live:** [https://latenta.dev](https://latenta.dev) · CMS: [https://cms.latenta.dev](https://cms.latenta.dev)

Fortlaufendes Entwicklungsjournal: [Dokumentation.md](Dokumentation.md)

---

## 1. Pitch

Analogfotografie verlangt Entscheidungen, bevor man ein Ergebnis sieht: welcher Film, welches Licht, welche Stimmung – und später im Labor die richtigen Schritte und Zeiten. Ohne Fachwissen wirkt das schnell einsteigerfeindlich; Foren und Herstellerseiten setzen oft Wissen voraus, das man gerade erst aufbauen will.

latenta.dev richtet sich an **Analog-Einsteiger:innen**, die Orientierung statt Theorie wollen. Die Webapplikation bündelt drei Bereiche: Filmempfehlung über einen Fragebogen oder eine KI-Bildanalyse, eine durchsuchbare Filmstock-Datenbank mit Vergleich, und einen mobil nutzbaren Entwicklungsassistenten mit Timer.

---



## 2. Die drei Kernfunktionen



### Film Decision Helper

Der Decision Helper hilft bei der ersten Filmwahl. Über sechs kurze Fragen zu Farbe/S/W, Ort, Licht, Stimmung, Motiv und Format entsteht eine Top-3-Empfehlung mit Begründung – nachvollziehbar und ohne KI (Weg A). Wer lieber von einem bestehenden Foto ausgeht, nutzt Weg B (Bildanalyse); beide Wege enden beim gleichen Empfehlungs-Matching.

![Screenshot: Weg A Fragebogen](docs/screenshots/decision-helper-weg-a.png)

#### Weg B – KI-Bildanalyse

Statt den Fragebogen auszufüllen, lädst du ein Foto hoch. Die KI schätzt daraus dieselben Antwortkategorien wie der Fragebogen (z. B. Licht, Stimmung, Motiv). Daraus berechnet dieselbe Empfehlungslogik wie bei Weg A die Top 3 – die KI ersetzt die Scoring-Logik nicht, sie füllt nur die Eingaben. Im Ergebnis erscheint eine kurze Analyse-Zusammenfassung, damit sichtbar bleibt, wie die KI das Bild gelesen hat.

```mermaid
flowchart LR
  Upload[Bild hochladen] --> Resize[Auf dem Gerät verkleinern]
  Resize --> Server[Server-Analyse]
  Server --> KI[KI liest Stimmung]
  KI --> Antworten[Fragebogen-Antworten]
  Antworten --> Matcher[Gleicher Matcher wie Weg A]
  Matcher --> Top3[Top 3 Filme]
```

**Warum so?** Das Bild wird auf dem Gerät verkleinert (längste Seite maximal 1280 px, JPEG), bevor es den Server erreicht – das senkt Latenz und API-Kosten. Die KI mappt bewusst auf die Fragebogen-Antworten, damit es nur eine prüfbare Empfehlungslogik gibt und Weg A ohne KI voll funktionsfähig bleibt (Progressive Enhancement). Der API-Key liegt nur auf dem Server und ist im Browser nicht sichtbar; das Upload-Bild wird transient an Anthropic gesendet und bei latenta.dev nicht gespeichert.

![Screenshot: Weg B Bild-Upload](docs/screenshots/decision-helper-weg-b.png)

![Screenshot: Top-3-Ergebnis via Bildanalyse](docs/screenshots/decision-helper-ergebnis.png)

### Filmstock-Datenbank

Die Datenbank zeigt kuratierte Filmstocks als Charakterkarten: Typ, ISO, Körnung, Kontrast, Farbcharakter und Stimmungs-Tags. Filter (Typ, ISO, Charakter) und Pagination halten die Übersicht auf dem Handy nutzbar. Bis zu drei Filme lassen sich markieren und nebeneinander vergleichen – für Einsteiger-Entscheidungen, ohne in Detailseiten hin und her zu springen.

![Screenshot: Filmstock-Datenbank](docs/screenshots/filmstock-datenbank.png)

### Entwicklungsassistent

Der Entwicklungsassistent begleitet die Laborarbeit Schritt für Schritt: Film wählen, Rezept wählen (S/W oder C-41), Übersicht, dann Countdown pro Schritt mit Pause. Grosszügige Touch-Targets und der Labormodus (helles Theme) sind auf die Nutzung am Becken ausgerichtet; Quellenangaben an den Rezepten machen klar, wo die Zeiten herkommen.

![Screenshot: Entwicklungsassistent](docs/screenshots/entwicklungsassistent.png)

---



## 3. Technologieentscheide


| Bereich          | Technologie                                            | Begründung                                                                                                               |
| ---------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Frontend         | Nuxt 3, Vue 3, Tailwind CSS                            | Stabile Basis für das Lehrprojekt; Tailwind trägt Design-Tokens und Dual-Theme (Dunkelkammer / Labor)                    |
| CMS / Datenbank  | Directus 11 + Postgres 16                              | CMS und API für Filmstocks, Stimmungs-Tags und Entwicklungsrezepte – lokal per Docker, produktiv unter eigener Kontrolle |
| Frontend-Hosting | Vercel (`latenta.dev`)                                 | Passend für Nuxt; Domain und Deploy-Pipeline für die öffentliche App                                                     |
| CMS-Hosting      | Hetzner Cloud VPS + Docker + Caddy (`cms.latenta.dev`) | Directus gehört nicht auf Vercel; eigener VPS hält CMS, Datenbank und Secrets getrennt vom Frontend                      |
| KI               | Anthropic Claude API (serverseitig)                    | Bessere Bildbeschreibungen und strukturierte JSON-Outputs für Weg B und die gezielte Daten-Anreicherung                  |


Details zu Phasen und Umsetzungspfaden: [Dokumentation.md](Dokumentation.md).

---



## 4. Vorgehen & Entscheidungen

**Datenstrategie.** Statt ein Film-CMS «von oben» zu bauen, kamen zuerst Fragebogen und Matching – daraus wurde das Directus-Schema abgeleitet. Rohdaten kommen aus der Film API (MIT); die Anreicherung ist hybrid: regelbasiert für den grossen Draft-Katalog, KI nur für die 19 published Filme, die Matcher und UI wirklich nutzen.

**Design.** Das visuelle Fundament entstand aus Claude-Design-Dateien in `design/` statt einer vollständigen Figma-Spezifikation. Dual-Theme: Dunkelkammer (dunkel, Standard) und Labormodus (hell, Lesbarkeit am Becken), mit Anton-Typografie und Grain – bewusst kein generischer «AI-Look».

**Progressive Enhancement.** Weg A und die Datenbank standen vor Weg B; Bilder und Motion kamen nach der Logik; fehlende Bilder fallen auf Placeholder zurück. So bleibt das Produkt ohne API-Key und ohne Bildpipeline nutzbar.

**Deployment.** Frontend auf Vercel, CMS auf Hetzner hinter Caddy. Öffentliche Bilder laufen über einen serverseitigen Asset-Proxy: Directus-Dateien brauchen kein Public-Read, Tokens bleiben unsichtbar, und die App zeigt Bilder auch in Incognito/Mobil.

---



## 5. Reflexion



### Was gut funktioniert hat

Progressive Enhancement hat den Scope steuerbar gehalten: zuerst prüfbare Empfehlungslogik und UI, dann Bilder, zuletzt KI. Das Datenmodell aus dem Use-Case blieb schlank. Die Hybrid-Anreicherung (Regeln für Drafts, KI nur für published) war effizienter als pauschale Keyword-Tags über den ganzen Katalog.

### Anpassung vom ursprünglichen Konzept

Das erste Lehrprojekt-Konzept war eine interaktive Ausstellung («Korn») mit TouchDesigner-Installation und physischer Station in einer Galerie in Chur, verbunden mit der Bachelorthesis zum Analogfoto-Revival. Beim Kolloquium wurde klar, dass der Scope einer eigenen Ausstellung unterschätzt worden war: zu viele Abhängigkeiten von anderen Personen, ein Aufwand, der zum Lehrprojekt und zur eigenen Motivation nicht mehr passte. Stattdessen sollte etwas entstehen, das bereits gekonnt wird und mehr Spass macht – eine Website zu programmieren. Aus dieser Einsicht und der Besprechung mit Jan folgte die Umstrukturierung des Plans hin zu latenta.dev; die Ausstellung wurde deshalb nicht umgesetzt.

### Learnings für die Themenwahl

Für den Zeitrahmen eines Semester-Lehrprojekts erwies sich eine Web-App mit klarem MVP als realistischer Scope als eine raumbezogene Installation plus Ausstellungsorganisation und vielen externen Abhängigkeiten. Die Umbenennung von «Frame & Grain» zu latenta.dev (9. Juli 2026) markiert den produktiven Fokus auf die digitale Anwendung; bewertungsrelevante Reflexion und Ziele stehen in diesem README, der Phasenverlauf im [Entwicklungsjournal](Dokumentation.md).

### Herausforderungen bei der KI-Integration

Regelbasierte Stimmungs-Tags lieferten Widersprüche (z. B. feinkörnig und körnig zugleich). Gezielte KI-Anreicherung nur für published Filme plus nachgelagerte Bereinigung hat die Qualität für den Matcher gerettet. Bei Weg B war die zentrale Designfrage: die KI soll nicht «irgendwelche Filme» erfinden, sondern dieselben Eingaben wie der Fragebogen liefern – sonst entstünden zwei unvergleichbare Empfehlungswelten.

### Zusammenarbeit mit KI-Tools

Cursor diente der Implementierung im Repo (Komponenten, Server-Routes, Scripts). Claude unterstützte Architektur- und Dokumentationsstrategie; die produktive Claude API läuft serverseitig für Weg B und die Daten-Anreicherung. Die Arbeitsteilung hält den API-Key aus dem Frontend und macht nachvollziehbar, wo KI im Produkt vs. im Entwicklungsprozess steckt.

### KI-Transparenz (FHGR)


| Einsatz                         | Tool                             | Rolle                                                  |
| ------------------------------- | -------------------------------- | ------------------------------------------------------ |
| Implementierung im Repository   | Cursor                           | Code, Refactoring, Debugging                           |
| Architektur- und Doku-Strategie | Claude (Chat)                    | Entscheide strukturieren, Texte und Gliederung         |
| Produktiv in der App            | Claude API (`claude-sonnet-4-6`) | Weg B Bildanalyse; Anreicherung der 19 published Filme |
| Design-Vorlagen                 | Claude Design (`design/`)        | Tokens, Screens, Dual-Theme als Grundlage für die UI   |


---



## 6. Limitierungen & Ausblick

- Fokus 35mm / published Filme (19 für Matcher und UI, nicht der gesamte Katalog von 121)
- KI-Bildanalyse: stimmungsbasiert, kein Ersatz für Farblabor-Expertise; Bild transient an Anthropic, nicht bei uns gespeichert
- Kein Shop, keine Benutzerkonten, kein Analytics-Tracking
- UI und Inhalte bewusst Deutsch (kein i18n vor Abgabe)
- Vergleichsmodus max. 3 Filme; kein Diff-Highlighting über Pixel, keine Beispielbild-Vergleiche in v1
- Entwicklungsrezepte als Orientierung, nicht als verbindliche Laboranweisung

Mögliche Weiterentwicklungen: Mehrsprachigkeit, breiterer published-Katalog, Diff-Highlighting im Vergleich, Einstieg zum Entwicklungsassistenten von der Film-Detailseite.

---



## 7. Setup / Installation



### Lokales Setup



#### 1. Abhängigkeiten

```bash
npm install
cp .env.example .env
```

`DIRECTUS_TOKEN` und optional `ANTHROPIC_API_KEY` setzen. Keys bleiben serverseitig.

#### 2. Directus lokal

```bash
docker compose -f docker/docker-compose.yml up -d
```

Admin: [http://localhost:8055](http://localhost:8055)

#### 3. Schema & Daten

```bash
npm run directus:setup
npm run data:seed
npm run data:seed:recipes
npm run data:seed:images -- --limit=2   # Unsplash → lokal (optional)
```



#### 4. Dev-Server

```bash
npm run dev
```

App: [http://localhost:3000](http://localhost:3000)

### npm-Scripts


| Befehl                        | Zweck                                        |
| ----------------------------- | -------------------------------------------- |
| `npm run dev`                 | Nuxt Dev-Server                              |
| `npm run build`               | Production-Build                             |
| `npm run directus:setup`      | Directus-Schema + M2M-Reparatur              |
| `npm run data:pipeline`       | fetch → transform → enrich                   |
| `npm run data:seed`           | enriched.json → Directus                     |
| `npm run data:seed:recipes`   | Entwicklungsrezepte → Directus               |
| `npm run data:seed:images`    | Unsplash → Directus Files                    |
| `npm run data:mirror:images`  | Bilder lokal → Prod spiegeln (ohne Unsplash) |
| `npm run test:recommendation` | Matcher gegen Mock-Daten testen              |




### Deployment (Produktiv)


| Schicht             | URL / Ort                                                               |
| ------------------- | ----------------------------------------------------------------------- |
| Nuxt                | Vercel → `https://latenta.dev`                                          |
| Directus + Postgres | Hetzner Cloud (`/opt/latenta`) hinter Caddy → `https://cms.latenta.dev` |


Compose-/Caddy-Vorlagen: `[deploy/hetzner/](deploy/hetzner/)`.

#### Vercel Environment Variables


| Variable                   | Wert                      |
| -------------------------- | ------------------------- |
| `NUXT_PUBLIC_SITE_URL`     | `https://latenta.dev`     |
| `NUXT_PUBLIC_DIRECTUS_URL` | `https://cms.latenta.dev` |
| `DIRECTUS_URL`             | `https://cms.latenta.dev` |
| `DIRECTUS_TOKEN`           | Static Token (Server)     |
| `ANTHROPIC_API_KEY`        | Anthropic Key (Server)    |


Bilder werden über `/api/assets/[id]` mit serverseitigem Token geladen (kein Public-Read auf `directus_files` nötig, Token bleibt im Frontend unsichtbar).

#### Daten nach Prod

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



### Projektstruktur

```
latenta-dev/
├── components/          # decision-helper, database, development-assistant, shared
├── composables/         # Matching, SEO, Compare, Directus-Assets, …
├── data/                # Fragebogen, Tags, enriched JSON, FAQ
├── deploy/hetzner/      # Prod Compose + Caddy-Vorlagen
├── docs/screenshots/    # Screenshots für die Abgabe-Doku
├── scripts/             # Datenpipeline, Seed, Image-Mirror
├── server/api/          # filmstocks, analyze-image, assets-Proxy, …
├── docker/              # lokales Directus + Postgres
└── Dokumentation.md     # Entwicklungsjournal
```



### Directus-Datenmodell

- `filmstocks` – 121 Filme (19 published für Matcher/UI)
- `stimmungs_tags` – 25 Tags für Empfehlungslogik
- `entwicklungsrezepte` – 12 published Rezepte (S/W + C-41)

Details: [docker/SCHEMA.md](docker/SCHEMA.md)

---



## 8. Quellen & Lizenzen

- Film-Daten: [Film API](https://filmapi.vercel.app/api/films) (MIT)
- Bilder: Unsplash (Attribution in `bild_quelle` / File-description), nur lizenzfrei
- Entwicklungsrezepte: Quellenangabe im `quelle`-Feld (u. a. Massive Dev Chart, Tetenal/Bellini)



## Autor

Adrian Janka – [FHGR](https://www.fhgr.ch) Bachelor Multimedia Production (mmp23c)