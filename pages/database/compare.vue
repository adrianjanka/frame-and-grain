<script setup lang="ts">
import type { Filmstock } from '~/types/filmstock'

useSeoPage({
  title: 'Filmvergleich',
  description: 'Vergleiche bis zu drei Analogfilme Seite an Seite: ISO, Körnung, Kontrast, Farbcharakter und Tags.',
  path: '/database/compare',
})

const route = useRoute()
const { clear } = useFilmCompare()

const { data, pending, error } = await useFetch<{ data: Filmstock[], source: string }>('/api/filmstocks')

const requestedIds = computed(() => {
  const raw = route.query.ids
  const value = Array.isArray(raw) ? raw[0] : raw
  if (!value || typeof value !== 'string') return [] as string[]
  return value
    .split(',')
    .map(id => id.trim())
    .filter(Boolean)
    .slice(0, 3)
})

const compareFilms = computed(() => {
  const all = data.value?.data ?? []
  const byId = new Map(all.map(film => [film.id, film]))
  return requestedIds.value
    .map(id => byId.get(id))
    .filter((film): film is Filmstock => Boolean(film))
})

watch(
  [compareFilms, pending],
  ([films, isPending]) => {
    if (isPending) return
    if (films.length < 2) {
      navigateTo('/database')
    }
  },
  { immediate: true },
)

function backToDatabase() {
  clear()
  navigateTo('/database')
}
</script>

<template>
  <div class="motion-fade-up mx-auto max-w-lg px-4 pb-16 pt-8 sm:max-w-3xl sm:px-8 sm:pt-10">
    <button
      type="button"
      class="mb-6 inline-flex items-center gap-1 text-sm text-text-muted transition hover:text-text sm:mb-8"
      @click="backToDatabase"
    >
      ← Zurück zur Übersicht
    </button>

    <h1 class="font-display text-[2rem] uppercase leading-none text-text">
      Vergleich
    </h1>
    <p class="mt-3 text-sm text-text-muted">
      Charakteristika von {{ compareFilms.length }} Filmen im Überblick.
    </p>

    <div v-if="pending" class="mt-12 text-center text-sm text-text-muted">
      Filme werden geladen…
    </div>

    <div v-else-if="error" class="mt-12 text-center text-sm text-text-muted">
      Filme konnten nicht geladen werden.
    </div>

    <div v-else-if="compareFilms.length >= 2" class="mt-6 sm:mt-8">
      <DatabaseCompareTable :films="compareFilms" />
    </div>
  </div>
</template>
