<script setup lang="ts">
import type { Filmstock } from '~/types/filmstock'

defineProps<{
  films: Filmstock[]
}>()

const { isSelected, toggle, canAdd } = useFilmCompare()

function onToggle(event: Event, id: string) {
  event.preventDefault()
  event.stopPropagation()
  toggle(id)
}
</script>

<template>
  <div class="grid auto-rows-fr grid-cols-2 gap-4">
    <div
      v-for="(film, index) in films"
      :key="film.id"
      class="group relative flex h-full"
    >
      <NuxtLink
        :to="`/database/${film.id}`"
        class="motion-stagger flex h-full w-full rounded-card transition duration-200 hover:-translate-y-0.5 hover:opacity-95"
        :class="isSelected(film.id)
          ? 'ring-2 ring-latenta-varnish ring-offset-2 ring-offset-surface'
          : ''"
        :style="{ '--stagger': Math.min(index, 11) }"
      >
        <SharedAppCard :film="film" compact class="h-full w-full" />
      </NuxtLink>

      <button
        type="button"
        class="absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-lg border-2 text-sm font-bold shadow-sm transition disabled:cursor-not-allowed disabled:opacity-40"
        :class="isSelected(film.id)
          ? 'border-latenta-varnish bg-latenta-varnish text-latenta-subtle'
          : 'border-latenta-bighorn/25 bg-white text-latenta-bighorn hover:border-latenta-varnish'"
        :disabled="!isSelected(film.id) && !canAdd"
        :aria-pressed="isSelected(film.id)"
        :aria-label="isSelected(film.id)
          ? `${film.name} aus Vergleich entfernen`
          : `${film.name} zum Vergleich hinzufügen`"
        @click="onToggle($event, film.id)"
      >
        <span aria-hidden="true">{{ isSelected(film.id) ? '✓' : '+' }}</span>
      </button>
    </div>
  </div>
</template>
