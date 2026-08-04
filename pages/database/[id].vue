<script setup lang="ts">
import type { Filmstock } from '~/types/filmstock'

const route = useRoute()
const id = route.params.id as string

const { data, error } = await useFetch<{ data: Filmstock }>(`/api/filmstocks/${id}`)

if (error.value || !data.value?.data) {
  throw createError({ statusCode: 404, statusMessage: 'Film nicht gefunden' })
}

const film = computed(() => data.value!.data)
const { absoluteAssetUrl } = useDirectusAsset()

const ogImage = computed(() =>
  absoluteAssetUrl(film.value.bild, { width: 1200, quality: 80, fit: 'cover' }),
)

useSeoPage({
  title: () => `${film.value.hersteller} ${film.value.name}`,
  description: () =>
    film.value.beschreibung?.slice(0, 160)
    || `${film.value.hersteller} ${film.value.name}: Analogfilm ISO ${film.value.iso} – Charakterkarte auf latenta.dev.`,
  path: () => `/database/${film.value.id}`,
  image: () => ogImage.value,
  ogType: 'article',
})

useJsonLd({
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  name: `${film.value.hersteller} ${film.value.name}`,
  brand: {
    '@type': 'Brand',
    name: film.value.hersteller,
  },
  description: film.value.beschreibung || film.value.farbcharakter,
  image: ogImage.value || undefined,
  url: useAbsoluteUrl(`/database/${film.value.id}`),
  inLanguage: 'de',
  additionalProperty: [
    { '@type': 'PropertyValue', name: 'ISO', value: String(film.value.iso) },
    { '@type': 'PropertyValue', name: 'Typ', value: film.value.typ === 'farbe' ? 'Farbe' : 'Schwarzweiss' },
    { '@type': 'PropertyValue', name: 'Körnung', value: film.value.koernung },
    { '@type': 'PropertyValue', name: 'Kontrast', value: film.value.kontrast },
  ],
})
</script>

<template>
  <DatabaseFilmstockDetail :film="film" />
</template>
