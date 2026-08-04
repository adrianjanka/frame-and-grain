<script setup lang="ts">
useSiteJsonLd()
</script>

<template>
  <div class="relative flex min-h-screen flex-col bg-surface text-text">
    <a href="#main-content" class="skip-link">
      Zum Inhalt springen
    </a>
    <SharedGrainOverlay />
    <SharedAppHeader />
    <main id="main-content" tabindex="-1" class="flex-1 outline-none">
      <slot />
    </main>
    <SharedAppFooter />
  </div>
</template>
