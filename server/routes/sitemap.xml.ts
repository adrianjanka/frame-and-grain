/**
 * Dynamische Sitemap: statische Seiten + published Filmstocks.
 */
import { loadPublishedFilmstocks } from '~/server/utils/filmstocks'

const STATIC_PATHS = [
  '/',
  '/decision-helper',
  '/database',
  '/development',
  '/faq',
  '/impressum',
  '/datenschutz',
]

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const siteUrl = ((config.public.siteUrl as string | undefined) || 'https://latenta.dev')
    .replace(/\/$/, '')

  const { data: films } = await loadPublishedFilmstocks()
  const filmPaths = films.map(film => `/database/${film.id}`)

  const urls = [...STATIC_PATHS, ...filmPaths]
  const lastmod = new Date().toISOString().slice(0, 10)

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(path => `  <url>
    <loc>${escapeXml(`${siteUrl}${path === '/' ? '' : path}` || siteUrl)}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`).join('\n')}
</urlset>
`

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=3600')
  return body
})
