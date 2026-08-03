<script setup lang="ts">
withDefaults(
  defineProps<{
    /** eyebrow über dem Titel */
    label?: string
    title?: string
    hint?: string
  }>(),
  {
    label: 'Einen Moment',
    title: 'Filme werden gematcht…',
    hint: 'Deine Angaben werden mit der Filmstock-Datenbank abgeglichen.',
  },
)
</script>

<template>
  <div
    class="motion-fade-up mx-auto max-w-lg px-6 pb-16 pt-8 sm:px-8 sm:pt-10"
    role="status"
    aria-live="polite"
    aria-busy="true"
  >
    <p class="text-xs font-semibold uppercase tracking-[0.12em] text-latenta-varnish dark:text-text-muted">
      {{ label }}
    </p>
    <h2 class="mt-3 font-display text-4xl uppercase leading-none text-text">
      {{ title }}
    </h2>
    <p class="mt-4 text-sm leading-relaxed text-text-muted">
      {{ hint }}
    </p>

    <!-- Summary-Platzhalter -->
    <div class="mt-6 space-y-2" aria-hidden="true">
      <div class="skeleton-pulse h-3 w-full rounded bg-border" />
      <div class="skeleton-pulse h-3 w-4/5 rounded bg-border" />
    </div>

    <!-- Drei Ergebnis-Karten als Skeleton -->
    <div class="mt-8 flex flex-col gap-5" aria-hidden="true">
      <div
        v-for="n in 3"
        :key="n"
        class="overflow-hidden rounded-card bg-white shadow-[0_4px_14px_rgba(30,21,16,0.08)] dark:bg-latenta-subtle dark:shadow-none"
        :style="{ '--stagger': n }"
      >
        <div class="flex h-3.5">
          <div class="skeleton-pulse flex-1 bg-latenta-varnish/40" />
          <div class="skeleton-pulse flex-1 bg-latenta-sugar/40" />
          <div class="skeleton-pulse flex-1 bg-latenta-evening/40" />
        </div>
        <div class="space-y-3 p-5">
          <div class="skeleton-pulse h-6 w-3/5 rounded bg-border" />
          <div class="skeleton-pulse h-3 w-full rounded bg-border" />
          <div class="skeleton-pulse h-3 w-2/3 rounded bg-border" />
          <div class="mt-1 flex gap-2">
            <div class="skeleton-pulse h-6 w-16 rounded-full bg-border" />
            <div class="skeleton-pulse h-6 w-20 rounded-full bg-border" />
          </div>
        </div>
      </div>
    </div>

    <span class="sr-only">Ergebnisse werden geladen</span>
  </div>
</template>
