<script setup lang="ts">
const { count, canCompare, isFull, max, clear, comparePath } = useFilmCompare()

const statusLabel = computed(() => {
  if (count.value === 0) return ''
  if (count.value === 1) return `1 von ${max} gewählt – noch einen Film wählen`
  if (isFull.value) return `${count.value} von ${max} gewählt (Maximum)`
  return `${count.value} von ${max} gewählt`
})

const ctaLabel = computed(() => {
  if (count.value < 2) return 'Vergleichen'
  return `${count.value} Filme vergleichen`
})
</script>

<template>
  <Transition name="compare-bar">
    <div
      v-if="count > 0"
      class="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-surface from-40% to-transparent px-6 pb-8 pt-6 sm:px-8"
    >
      <div
        class="mx-auto max-w-lg rounded-lg border border-border-strong bg-white p-4 text-latenta-bighorn shadow-lg dark:bg-latenta-subtle dark:shadow-none sm:max-w-xl"
      >
        <p class="text-xs text-latenta-muted-light">
          {{ statusLabel }}
        </p>
        <div class="mt-3 flex gap-3">
          <SharedAppButton
            variant="secondary"
            size="md"
            class="flex-1 !border-latenta-bighorn !text-latenta-bighorn hover:!bg-latenta-bighorn/5"
            @click="clear"
          >
            Leeren
          </SharedAppButton>
          <SharedAppButton
            variant="primary"
            size="md"
            class="flex-[1.4]"
            :to="canCompare ? comparePath() : undefined"
            :disabled="!canCompare"
          >
            {{ ctaLabel }}
          </SharedAppButton>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.compare-bar-enter-active,
.compare-bar-leave-active {
  transition:
    opacity var(--motion-duration) var(--motion-ease),
    transform var(--motion-duration) var(--motion-ease);
}

.compare-bar-enter-from,
.compare-bar-leave-to {
  opacity: 0;
  transform: translateY(12px);
}

@media (prefers-reduced-motion: reduce) {
  .compare-bar-enter-active,
  .compare-bar-leave-active {
    transition: none;
  }

  .compare-bar-enter-from,
  .compare-bar-leave-to {
    opacity: 1;
    transform: none;
  }
}
</style>
