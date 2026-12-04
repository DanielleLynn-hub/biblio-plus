<script setup>
// Carte générique : slots nommés « media » et « footer », contenu principal par défaut
</script>

<template>
  <article class="base-card">
    <div v-if="$slots.media" class="base-card__media"><slot name="media" /></div>
    <div class="base-card__body"><slot /></div>
    <footer v-if="$slots.footer" class="base-card__footer"><slot name="footer" /></footer>
  </article>
</template>

<style scoped>
.base-card { display: flex; flex-direction: column; height: 100%; overflow: hidden; background: var(--color-surface);
  border: 1px solid var(--color-border); border-radius: var(--radius); transition: border-color .15s ease; }
.base-card:hover { border-color: color-mix(in srgb, var(--color-primary) 45%, var(--color-border)); }
.base-card__body { display: flex; flex: 1 1 auto; flex-direction: column; padding: var(--space-4); }
.base-card__footer { padding: 0 var(--space-4) var(--space-4); }
@media (prefers-reduced-motion: reduce) {
  .base-card { transition: none; }
}
</style>
