<script setup>
// Barre d'onglets en bas d'écran (mobile et tablette), comme dans les applis de lecture :
// le pouce atteint l'essentiel sans remonter en haut de page. « Plus » ouvre le menu complet.
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useFavoritesStore } from '@/stores/favorites'
import { useLibraryStore } from '@/stores/library'
import { MAIN_LINKS, isActiveLink } from '@/navigation'
import BaseIcon from './BaseIcon.vue'

const route = useRoute()
const favorites = useFavoritesStore()
const library = useLibraryStore()
const shortLabel = { '/ma-bibliotheque': 'Biblio' }
const badges = computed(() => ({ reading: library.counts.reading, favorites: favorites.count }))
const openMenu = () => window.dispatchEvent(new CustomEvent('biblio:open-menu'))
</script>

<template>
  <nav class="tabbar" aria-label="Raccourcis">
    <RouterLink v-for="link in MAIN_LINKS" :key="link.to" :to="link.to" class="tabbar__item"
      :class="{ 'is-active': isActiveLink(link, route.path) }"
      :aria-current="isActiveLink(link, route.path) ? 'page' : undefined">
      <span class="tabbar__icon">
        <BaseIcon :name="link.icon" :size="22" :filled="link.icon === 'star' && isActiveLink(link, route.path)" />
        <span v-if="link.badge && badges[link.badge]" class="tabbar__dot" aria-hidden="true"></span>
      </span>
      <span>{{ shortLabel[link.to] ?? link.label }}</span>
    </RouterLink>
    <button type="button" class="tabbar__item" aria-label="Plus de services" @click="openMenu">
      <span class="tabbar__icon"><BaseIcon name="sparkles" :size="22" /></span>
      <span aria-hidden="true">Plus</span>
    </button>
  </nav>
</template>

<style scoped>
.tabbar { position: fixed; z-index: 45; right: 0; bottom: 0; left: 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
  padding: 4px 4px calc(4px + env(safe-area-inset-bottom)); border-top: 1px solid var(--color-border);
  background: color-mix(in srgb, var(--color-surface) 92%, transparent); backdrop-filter: saturate(1.6) blur(14px); }
.tabbar__item { display: grid; min-height: 54px; place-items: center; align-content: center; gap: 2px; padding: 0; border: 0;
  border-radius: 12px; background: transparent; color: var(--color-muted); font: inherit; font-size: .7rem; font-weight: 700;
  text-decoration: none; cursor: pointer; }
.tabbar__item.is-active { color: var(--color-hot); }
.tabbar__icon { position: relative; display: grid; width: 48px; height: 28px; place-items: center; border-radius: 999px;
  transition: background .2s ease; }
.tabbar__item.is-active .tabbar__icon { background: var(--color-hot-bg); }
.tabbar__dot { position: absolute; top: 2px; right: 10px; width: 8px; height: 8px; border: 2px solid var(--color-surface);
  border-radius: 50%; background: var(--color-hot); }
@media (min-width: 55em) {
  .tabbar { display: none; }
}
</style>
