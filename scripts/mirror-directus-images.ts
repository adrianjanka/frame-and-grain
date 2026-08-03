/**
 * Spiegelt Rollenfotos + Beispielbilder von Source-Directus → Target-Directus
 * ohne Unsplash. Match über `externe_id`.
 *
 * Env:
 *   DIRECTUS_SOURCE_URL    (z. B. http://localhost:8055)
 *   DIRECTUS_SOURCE_TOKEN  (lokaler Admin/Static Token)
 *   DIRECTUS_URL           (z. B. https://cms.latenta.dev)
 *   DIRECTUS_TOKEN         (Prod Token)
 *
 *   npm run data:mirror:images
 *   npm run data:mirror:images -- --limit=5
 *   npm run data:mirror:images -- --force   # auch wenn Target schon bild hat
 */
import 'dotenv/config'
import { getEnv } from './lib/env'

interface DirectusFileMeta {
  id: string
  title?: string | null
  description?: string | null
  filename_download?: string
}

interface SourceFilm {
  id: string
  externe_id: string | null
  name: string
  hersteller: string
  bild: DirectusFileMeta | string | null
  bild_quelle?: string | null
  beispielbilder?: Array<{
    directus_files_id: DirectusFileMeta | string | null
  }> | null
}

interface TargetFilm {
  id: string
  externe_id: string | null
  name: string
  hersteller: string
  bild: string | null
}

function parseArgs() {
  const args = process.argv.slice(2)
  let limit = Number.POSITIVE_INFINITY
  let force = false
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--force') force = true
    else if (args[i] === '--limit' && args[i + 1]) {
      limit = Math.max(1, Number.parseInt(args[i + 1], 10) || 1)
      i++
    }
    else if (args[i]?.startsWith('--limit=')) {
      limit = Math.max(1, Number.parseInt(args[i].split('=')[1] ?? '1', 10) || 1)
    }
  }
  return { limit, force }
}

function resolveFile(raw: DirectusFileMeta | string | null | undefined): DirectusFileMeta | null {
  if (!raw) return null
  if (typeof raw === 'string') return { id: raw }
  if (raw.id) return raw
  return null
}

async function apiFetch<T>(
  baseUrl: string,
  token: string,
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Authorization', `Bearer ${token}`)
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${baseUrl.replace(/\/$/, '')}${path}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`Directus ${response.status} ${path}: ${body.slice(0, 300)}`)
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

async function downloadFile(
  baseUrl: string,
  token: string,
  file: DirectusFileMeta,
): Promise<{ buffer: Buffer, filename: string, type: string }> {
  const response = await fetch(`${baseUrl.replace(/\/$/, '')}/assets/${file.id}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) {
    throw new Error(`Asset-Download ${file.id}: ${response.status}`)
  }
  const arrayBuffer = await response.arrayBuffer()
  const type = response.headers.get('content-type') || 'image/jpeg'
  const filename = file.filename_download
    || `${file.id}.${type.includes('png') ? 'png' : 'jpg'}`
  return { buffer: Buffer.from(arrayBuffer), filename, type }
}

async function uploadFile(
  baseUrl: string,
  token: string,
  file: { buffer: Buffer, filename: string, type: string },
  meta: { title?: string | null, description?: string | null },
): Promise<string> {
  const form = new FormData()
  form.append(
    'file',
    new Blob([new Uint8Array(file.buffer)], { type: file.type }),
    file.filename,
  )
  if (meta.title) form.append('title', meta.title)
  if (meta.description) form.append('description', meta.description)

  const response = await fetch(`${baseUrl.replace(/\/$/, '')}/files`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`Upload fehlgeschlagen: ${response.status} ${body.slice(0, 300)}`)
  }

  const json = await response.json() as { data: { id: string } }
  return json.data.id
}

async function loadSourceFilms(baseUrl: string, token: string): Promise<SourceFilm[]> {
  const params = new URLSearchParams({
    'filter[status][_eq]': 'published',
    'filter[bild][_nnull]': 'true',
    'fields': [
      'id',
      'externe_id',
      'name',
      'hersteller',
      'bild.id',
      'bild.title',
      'bild.description',
      'bild.filename_download',
      'bild_quelle',
      'beispielbilder.directus_files_id.id',
      'beispielbilder.directus_files_id.title',
      'beispielbilder.directus_files_id.description',
      'beispielbilder.directus_files_id.filename_download',
    ].join(','),
    'limit': '-1',
  })
  const res = await apiFetch<{ data: SourceFilm[] }>(baseUrl, token, `/items/filmstocks?${params}`)
  return res.data
}

async function loadTargetByExterneId(
  baseUrl: string,
  token: string,
): Promise<Map<string, TargetFilm>> {
  const params = new URLSearchParams({
    'filter[status][_eq]': 'published',
    'fields': 'id,externe_id,name,hersteller,bild',
    'limit': '-1',
  })
  const res = await apiFetch<{ data: TargetFilm[] }>(baseUrl, token, `/items/filmstocks?${params}`)
  const map = new Map<string, TargetFilm>()
  for (const film of res.data) {
    if (film.externe_id) map.set(film.externe_id, film)
  }
  return map
}

async function mirrorFilm(
  source: SourceFilm,
  target: TargetFilm,
  sourceUrl: string,
  sourceToken: string,
  targetUrl: string,
  targetToken: string,
) {
  const roll = resolveFile(source.bild)
  if (!roll) {
    console.warn('  Kein bild auf Source – übersprungen')
    return false
  }

  console.log(`  Rollenfoto ${roll.id} laden…`)
  const rollBytes = await downloadFile(sourceUrl, sourceToken, roll)
  const rollId = await uploadFile(targetUrl, targetToken, rollBytes, {
    title: roll.title ?? `${source.hersteller} ${source.name} – Rollenfoto`,
    description: roll.description ?? source.bild_quelle,
  })
  console.log(`  → Target file ${rollId}`)

  const beispielIds: string[] = []
  for (const row of source.beispielbilder ?? []) {
    const look = resolveFile(row.directus_files_id)
    if (!look) continue
    console.log(`  Beispiel ${look.id} laden…`)
    const lookBytes = await downloadFile(sourceUrl, sourceToken, look)
    const lookId = await uploadFile(targetUrl, targetToken, lookBytes, {
      title: look.title ?? `${source.hersteller} ${source.name} – Beispiel`,
      description: look.description,
    })
    beispielIds.push(lookId)
    console.log(`  → Target file ${lookId}`)
  }

  await apiFetch(targetUrl, targetToken, `/items/filmstocks/${target.id}`, {
    method: 'PATCH',
    body: JSON.stringify({
      bild: rollId,
      bild_quelle: source.bild_quelle ?? null,
      beispielbilder: beispielIds.map(id => ({ directus_files_id: id })),
    }),
  })

  return true
}

async function main() {
  const { limit, force } = parseArgs()

  const sourceUrl = getEnv('DIRECTUS_SOURCE_URL')
  const sourceToken = getEnv('DIRECTUS_SOURCE_TOKEN')
  const targetUrl = getEnv('DIRECTUS_URL')
  const targetToken = getEnv('DIRECTUS_TOKEN')

  if (sourceUrl.replace(/\/$/, '') === targetUrl.replace(/\/$/, '')) {
    throw new Error('Source und Target URL sind identisch – Abbruch.')
  }

  console.log('Bilder spiegeln (Directus → Directus, ohne Unsplash)')
  console.log(`Source: ${sourceUrl}`)
  console.log(`Target: ${targetUrl}`)
  console.log(`Limit: ${Number.isFinite(limit) ? limit : 'alle'} | force: ${force}`)

  const sourceFilms = await loadSourceFilms(sourceUrl, sourceToken)
  const targetMap = await loadTargetByExterneId(targetUrl, targetToken)

  console.log(`Source mit bild: ${sourceFilms.length}`)
  console.log(`Target published: ${targetMap.size}`)

  let mirrored = 0
  let skipped = 0
  let missing = 0
  let failed = 0

  for (const source of sourceFilms) {
    if (mirrored >= limit) break

    const label = `${source.hersteller} ${source.name}`
    if (!source.externe_id) {
      console.warn(`\n✗ ${label}: keine externe_id`)
      missing++
      continue
    }

    const target = targetMap.get(source.externe_id)
    if (!target) {
      console.warn(`\n✗ ${label}: nicht auf Target (externe_id=${source.externe_id})`)
      missing++
      continue
    }

    if (target.bild && !force) {
      console.log(`\n· ${label}: Target hat schon bild – skip`)
      skipped++
      continue
    }

    console.log(`\n→ ${label}`)
    try {
      const ok = await mirrorFilm(
        source,
        target,
        sourceUrl,
        sourceToken,
        targetUrl,
        targetToken,
      )
      if (ok) mirrored++
      else skipped++
    }
    catch (err) {
      failed++
      console.error(`  Fehler:`, err instanceof Error ? err.message : err)
    }
  }

  console.log(`\nFertig. Gespiegelt: ${mirrored}, übersprungen: ${skipped}, fehlend: ${missing}, Fehler: ${failed}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
