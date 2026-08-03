/**
 * JSON-LD Structured Data für SEO/GEO (kein Extra-Package).
 */
export function useJsonLd(schema: Record<string, unknown> | Array<Record<string, unknown>>) {
  const payload = Array.isArray(schema)
    ? { '@context': 'https://schema.org', '@graph': schema }
    : schema['@context']
      ? schema
      : { '@context': 'https://schema.org', ...schema }

  useHead({
    script: [
      {
        type: 'application/ld+json',
        children: JSON.stringify(payload),
      },
    ],
  })
}

export function useSiteJsonLd() {
  const siteUrl = useSiteUrl()

  useJsonLd([
    {
      '@type': 'WebSite',
      name: 'latenta.dev',
      url: siteUrl,
      description:
        'Webapplikation für Analogfotograf:innen: Filmempfehlung per Fragebogen oder KI-Bildanalyse, Filmstock-Datenbank und Entwicklungsassistent.',
      inLanguage: 'de-CH',
      publisher: {
        '@type': 'Person',
        name: 'Adrian Janka',
      },
    },
    {
      '@type': 'WebApplication',
      name: 'latenta.dev',
      url: siteUrl,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Web',
      inLanguage: 'de-CH',
      description:
        'Lehrprojekt der FHGR: hilft Einsteiger:innen, den passenden Analogfilm zu finden und im Labor zu entwickeln.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'CHF',
      },
    },
  ])
}
