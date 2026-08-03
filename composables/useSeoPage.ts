type MaybeRefOrGetter<T> = T | (() => T)

/**
 * Einheitliche SEO-Meta inkl. Open Graph, Twitter Card und Canonical.
 */
export function useSeoPage(options: {
  title: MaybeRefOrGetter<string>
  description: MaybeRefOrGetter<string>
  path?: MaybeRefOrGetter<string>
  image?: MaybeRefOrGetter<string | undefined | null>
  ogType?: string
}) {
  const route = useRoute()
  const siteUrl = useSiteUrl()
  const defaultImage = `${siteUrl}/og.jpg`

  const resolve = <T>(value: MaybeRefOrGetter<T>): T =>
    typeof value === 'function' ? (value as () => T)() : value

  const pageUrl = () => {
    const path = options.path ? resolve(options.path) : route.path
    return toAbsoluteUrl(siteUrl, path)
  }

  const pageImage = () => resolve(options.image ?? null) || defaultImage

  useSeoMeta({
    title: () => resolve(options.title),
    description: () => resolve(options.description),
    ogTitle: () => resolve(options.title),
    ogDescription: () => resolve(options.description),
    ogUrl: pageUrl,
    ogType: options.ogType ?? 'website',
    ogSiteName: 'latenta.dev',
    ogImage: pageImage,
    ogLocale: 'de_CH',
    twitterCard: 'summary_large_image',
    twitterTitle: () => resolve(options.title),
    twitterDescription: () => resolve(options.description),
    twitterImage: pageImage,
  })

  useHead({
    link: [{ rel: 'canonical', href: pageUrl }],
  })
}
