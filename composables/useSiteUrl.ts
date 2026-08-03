/** Öffentliche Basis-URL für Canonical, OG und Sitemap. */
export function useSiteUrl(): string {
  const config = useRuntimeConfig()
  const raw = (config.public.siteUrl as string | undefined) || 'https://latenta.dev'
  return raw.replace(/\/$/, '')
}

/** Baut eine absolute URL – `base` einmal in setup via `useSiteUrl()` holen. */
export function toAbsoluteUrl(base: string, path = '/'): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  if (normalized === '/') return base
  return `${base}${normalized}`
}

export function useAbsoluteUrl(path = '/'): string {
  return toAbsoluteUrl(useSiteUrl(), path)
}
