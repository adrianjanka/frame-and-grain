/**
 * Asset-URLs für Filmstock-Bilder.
 * Produktiv/SSR: Proxy über /api/assets (serverseitiger Directus-Token).
 * Fallback: direkte Directus-URL, falls Public-Assets erlaubt sind.
 */

export interface DirectusAssetOptions {
  width?: number
  height?: number
  quality?: number
  fit?: 'cover' | 'contain' | 'inside' | 'outside'
}

function resolveFileId(file: string | { id: string } | null | undefined): string | null {
  if (!file) return null
  if (typeof file === 'string') return file
  return file.id ?? null
}

export function useDirectusAsset() {
  const config = useRuntimeConfig()
  const directusBase = (config.public.directusUrl as string | undefined)?.replace(/\/$/, '') ?? ''

  function assetUrl(
    file: string | { id: string } | null | undefined,
    options: DirectusAssetOptions = {},
  ): string | null {
    const id = resolveFileId(file)
    if (!id) return null

    const params = new URLSearchParams()
    if (options.width) params.set('width', String(options.width))
    if (options.height) params.set('height', String(options.height))
    if (options.quality) params.set('quality', String(options.quality))
    if (options.fit) params.set('fit', options.fit)
    const query = params.toString()

    // Immer über eigenen Proxy – funktioniert ohne Public-Rechte auf directus_files
    return `/api/assets/${id}${query ? `?${query}` : ''}`
  }

  /** Absolute URL (z. B. og:image) – braucht öffentliche Site-URL */
  function absoluteAssetUrl(
    file: string | { id: string } | null | undefined,
    options: DirectusAssetOptions = {},
  ): string | null {
    const relative = assetUrl(file, options)
    if (!relative) return null
    const siteUrl = (config.public.siteUrl as string | undefined)?.replace(/\/$/, '') || ''
    if (!siteUrl) {
      // Fallback: Directus direkt (nur wenn Public-Read gesetzt)
      const id = resolveFileId(file)
      if (!id || !directusBase) return null
      const params = new URLSearchParams()
      if (options.width) params.set('width', String(options.width))
      if (options.quality) params.set('quality', String(options.quality))
      if (options.fit) params.set('fit', options.fit)
      const query = params.toString()
      return `${directusBase}/assets/${id}${query ? `?${query}` : ''}`
    }
    return `${siteUrl}${relative}`
  }

  return { assetUrl, absoluteAssetUrl }
}
