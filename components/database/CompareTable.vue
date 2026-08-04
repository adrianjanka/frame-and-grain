<script setup lang="ts">
import tagDefinitions from '~/data/stimmungs-tags.json'
import type {
  Belichtungstoleranz,
  Filmstock,
  Koernung,
  Kontrast,
  StimmungsTag,
} from '~/types/filmstock'

const props = defineProps<{
  films: Filmstock[]
}>()

const { assetUrl } = useDirectusAsset()

const SLUG_TO_NAME = Object.fromEntries(
  tagDefinitions.map(tag => [tag.slug, tag.name]),
) as Record<string, string>

const koernungLabel: Record<Koernung, string> = {
  fein: 'Fein',
  mittel: 'Mittel',
  grob: 'Grob',
}

const kontrastLabel: Record<Kontrast, string> = {
  niedrig: 'Sanft',
  mittel: 'Mittel',
  hoch: 'Hoch',
}

const belichtungLabel: Record<Belichtungstoleranz, string> = {
  eng: 'Eng',
  normal: 'Normal',
  weit: 'Weit',
}

function tagNames(film: Filmstock): string {
  if (!film.stimmungs_tags?.length) return '–'
  return film.stimmungs_tags
    .map((tag) => {
      if (typeof tag === 'string') return SLUG_TO_NAME[tag] ?? tag
      const t = tag as StimmungsTag
      return t.name || SLUG_TO_NAME[t.slug] || t.slug
    })
    .join(', ')
}

function rollImage(film: Filmstock): string | null {
  return assetUrl(film.bild, { width: 320, quality: 80, fit: 'cover' })
}

interface CompareRow {
  label: string
  values: string[]
  /** Auf Mobile oft redundant mit Film-Köpfen */
  hideOnMobile?: boolean
}

const rows = computed<CompareRow[]>(() => {
  const list = props.films
  return [
    {
      label: 'Film',
      values: list.map(f => `${f.hersteller} ${f.name}`),
      hideOnMobile: true,
    },
    {
      label: 'ISO',
      values: list.map(f => String(f.iso)),
    },
    {
      label: 'Typ',
      values: list.map(f => (f.typ === 'farbe' ? 'Farbe' : 'S/W')),
    },
    {
      label: 'Körnung',
      values: list.map(f => koernungLabel[f.koernung] ?? f.koernung),
    },
    {
      label: 'Kontrast',
      values: list.map(f => kontrastLabel[f.kontrast] ?? f.kontrast),
    },
    {
      label: 'Belichtung',
      values: list.map(f => belichtungLabel[f.belichtungstoleranz] ?? f.belichtungstoleranz),
    },
    {
      label: 'Farbcharakter',
      values: list.map(f => f.farbcharakter?.trim() || '–'),
    },
    {
      label: 'Tags',
      values: list.map(tagNames),
    },
  ]
})

const mobileRows = computed(() => rows.value.filter(row => !row.hideOnMobile))

const filmColsClass = computed(() => {
  if (props.films.length >= 3) return 'grid-cols-3'
  return 'grid-cols-2'
})
</script>

<template>
  <div>
    <!-- Mobile: feste Spalten pro Film, kein horizontales Scrollen -->
    <div class="md:hidden">
      <div
        class="grid gap-2 border-b border-border pb-4"
        :class="filmColsClass"
      >
        <NuxtLink
          v-for="film in films"
          :key="film.id"
          :to="`/database/${film.id}`"
          class="group min-w-0"
        >
          <div
            class="overflow-hidden rounded-lg bg-latenta-bighorn/10"
            :class="film.typ === 's_w'
              ? 'bg-[repeating-linear-gradient(135deg,#8a8a8a,#8a8a8a_6px,#7d7d7d_6px,#7d7d7d_12px)]'
              : ''"
          >
            <img
              v-if="rollImage(film)"
              :src="rollImage(film) ?? undefined"
              :alt="`Filmrolle ${film.hersteller} ${film.name}`"
              class="aspect-square w-full object-cover"
              loading="lazy"
            >
            <div
              v-else
              class="flex aspect-square items-center justify-center px-1 text-center font-mono text-[9px] text-latenta-bighorn/70"
            >
              ROLLE
            </div>
          </div>
          <p class="mt-2 font-display text-[11px] uppercase leading-tight text-text group-hover:text-latenta-varnish sm:text-xs">
            {{ film.name }}
          </p>
          <p class="mt-0.5 truncate text-[10px] text-text-subtle">
            {{ film.hersteller }}
          </p>
        </NuxtLink>
      </div>

      <div class="divide-y divide-border">
        <section
          v-for="row in mobileRows"
          :key="row.label"
          class="py-3"
        >
          <h3 class="text-[10px] font-semibold uppercase tracking-wide text-text-muted">
            {{ row.label }}
          </h3>
          <div
            class="mt-2 grid gap-2"
            :class="filmColsClass"
          >
            <p
              v-for="(value, colIndex) in row.values"
              :key="`${row.label}-${colIndex}`"
              class="min-w-0 break-words text-xs leading-snug text-text"
            >
              {{ value }}
            </p>
          </div>
        </section>
      </div>
    </div>

    <!-- Desktop: klassische Vergleichstabelle -->
    <div class="hidden overflow-x-auto rounded-card border border-border md:block">
      <table class="w-full border-collapse text-left text-sm">
        <thead>
          <tr class="border-b border-border bg-surface-elevated">
            <th
              scope="col"
              class="sticky left-0 z-10 w-36 bg-surface-elevated px-3 py-3 text-xs font-semibold uppercase tracking-wide text-text-muted"
            >
              Attribut
            </th>
            <th
              v-for="film in films"
              :key="film.id"
              scope="col"
              class="min-w-[160px] px-3 py-3 align-bottom"
            >
              <NuxtLink
                :to="`/database/${film.id}`"
                class="group block transition hover:opacity-90"
              >
                <div
                  class="mb-3 overflow-hidden rounded-lg bg-latenta-bighorn/10"
                  :class="film.typ === 's_w'
                    ? 'bg-[repeating-linear-gradient(135deg,#8a8a8a,#8a8a8a_6px,#7d7d7d_6px,#7d7d7d_12px)]'
                    : ''"
                >
                  <img
                    v-if="rollImage(film)"
                    :src="rollImage(film) ?? undefined"
                    :alt="`Filmrolle ${film.hersteller} ${film.name}`"
                    class="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                  >
                  <div
                    v-else
                    class="flex aspect-[4/3] items-center justify-center px-2 text-center font-mono text-[10px] text-latenta-bighorn/70"
                  >
                    FILMROLLE
                  </div>
                </div>
                <span class="font-display text-sm uppercase leading-tight text-text group-hover:text-latenta-varnish">
                  {{ film.name }}
                </span>
              </NuxtLink>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, rowIndex) in rows"
            :key="row.label"
            class="border-b border-border last:border-b-0"
            :class="rowIndex % 2 === 1 ? 'bg-surface-elevated/50' : ''"
          >
            <th
              scope="row"
              class="sticky left-0 z-10 px-3 py-3 text-xs font-semibold text-text-muted"
              :class="rowIndex % 2 === 1 ? 'bg-surface-elevated' : 'bg-surface'"
            >
              {{ row.label === 'Belichtung' ? 'Belichtungstoleranz' : row.label }}
            </th>
            <td
              v-for="(value, colIndex) in row.values"
              :key="`${row.label}-${colIndex}`"
              class="px-3 py-3 align-top leading-relaxed text-text"
            >
              {{ value }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
