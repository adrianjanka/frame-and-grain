/**
 * Proxied Directus-Assets mit serverseitigem Token.
 * Damit funktionieren Bilder öffentlich (Incognito/Mobil), ohne Public-Read
 * auf directus_files freizuschalten oder den Token im Frontend zu exponieren.
 */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id || !UUID_RE.test(id)) {
    throw createError({ statusCode: 400, statusMessage: 'Ungültige Asset-ID' })
  }

  const config = useRuntimeConfig()
  const baseUrl = (config.directusUrl as string | undefined)?.replace(/\/$/, '')
  const token = config.directusToken as string | undefined

  if (!baseUrl || !token) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Directus nicht konfiguriert',
    })
  }

  const query = getQuery(event)
  const params = new URLSearchParams()
  for (const key of ['width', 'height', 'quality', 'fit', 'format'] as const) {
    const value = query[key]
    if (typeof value === 'string' && value.length > 0 && value.length < 20) {
      params.set(key, value)
    }
  }

  const qs = params.toString()
  const upstream = `${baseUrl}/assets/${id}${qs ? `?${qs}` : ''}`

  const response = await fetch(upstream, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!response.ok) {
    throw createError({
      statusCode: response.status === 404 ? 404 : 502,
      statusMessage: response.status === 404 ? 'Asset nicht gefunden' : 'Asset konnte nicht geladen werden',
    })
  }

  const contentType = response.headers.get('content-type') || 'application/octet-stream'
  const cacheControl = response.headers.get('cache-control') || 'public, max-age=86400, stale-while-revalidate=604800'
  const etag = response.headers.get('etag')

  setHeader(event, 'Content-Type', contentType)
  setHeader(event, 'Cache-Control', cacheControl)
  if (etag) setHeader(event, 'ETag', etag)

  const buffer = Buffer.from(await response.arrayBuffer())
  return buffer
})
