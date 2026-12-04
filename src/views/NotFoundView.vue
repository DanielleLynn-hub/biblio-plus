<script setup>
import BaseButton from '@/components/BaseButton.vue'
</script>

<template>
  <div class="page not-found">
    <p class="not-found__code">Erreur 404</p>
    <h1>Page introuvable</h1>
    <p>L’adresse demandée n’existe pas ou a été déplacée. Vérifiez le lien, ou poursuivez votre recherche
      dans le catalogue.</p>
    <div class="not-found__actions">
      <BaseButton to="/catalogue">Rechercher dans le catalogue</BaseButton>
      <BaseButton to="/" variant="ghost">Retour à l’accueil</BaseButton>
    </div>
  </div>
</template>

<style scoped>
.not-found { padding-block: clamp(3rem, 10vw, 6rem); }
.not-found > * { max-width: 40rem; }
.not-found__code { margin: 0 0 var(--space-2); color: var(--color-muted); font-weight: 600; font-variant-numeric: tabular-nums; }
.not-found h1 { margin: 0 0 var(--space-4); }
.not-found > p:not(.not-found__code) { color: var(--color-muted); font-size: 1.05rem; }
.not-found__actions { display: flex; flex-wrap: wrap; gap: var(--space-3); margin-top: var(--space-6); }
</style>
