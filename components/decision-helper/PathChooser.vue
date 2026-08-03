<script setup lang="ts">
const emit = defineEmits<{
  choose: [path: 'questionnaire' | 'image']
}>()
</script>

<template>
  <div class="motion-fade-up mx-auto max-w-lg px-6 pb-16 pt-8 sm:px-8 sm:pt-10">
    <p class="text-xs font-semibold uppercase tracking-[0.12em] text-latenta-varnish dark:text-text-muted">
      Film Decision Helper
    </p>
    <h1 class="mt-3 font-display text-4xl uppercase leading-none text-text">
      Wie willst du starten?
    </h1>
    <p class="mt-4 text-sm leading-relaxed text-text-muted">
      Entweder in sechs Fragen – oder mit einem Foto, das die KI analysiert.
    </p>

    <div class="mt-10 flex flex-col gap-4">
      <button
        type="button"
        class="group w-full rounded-lg border-2 border-border-strong bg-transparent px-6 py-6 text-left transition hover:border-latenta-varnish hover:bg-surface-elevated dark:hover:bg-white/5"
        @click="emit('choose', 'questionnaire')"
      >
        <span class="font-display text-2xl uppercase text-text">
          6 Fragen
        </span>
        <span class="mt-2 block text-sm text-text-muted">
          Klassischer Fragebogen – schnell und ohne Upload.
        </span>
      </button>

      <button
        type="button"
        class="group w-full rounded-lg border-2 border-border-strong bg-transparent px-6 py-6 text-left transition hover:border-latenta-varnish hover:bg-surface-elevated dark:hover:bg-white/5"
        @click="emit('choose', 'image')"
      >
        <span class="font-display text-2xl uppercase text-text">
          Foto analysieren
        </span>
        <span class="mt-2 block text-sm text-text-muted">
          Bild hochladen – die KI leitet Licht, Stimmung und Motiv ab.
        </span>
      </button>
    </div>
  </div>
</template>
