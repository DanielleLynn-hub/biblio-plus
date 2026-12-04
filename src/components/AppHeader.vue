<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useLibraryStore } from '@/stores/library'
import ThemeToggle from './ThemeToggle.vue'
import BaseIcon from './BaseIcon.vue'

const library = useLibraryStore()
const menuOpen = ref(false)
const route = useRoute()

// Navigation à plat : chaque page principale est accessible en un clic, sans sous-menu.
const links = [
  { to: '/', label: 'Accueil', exact: true },
  { to: '/catalogue', label: 'Catalogue' },
  { to: '/ma-bibliotheque', label: 'Ma bibliothèque', badge: true },
  { to: '/contact', label: 'Infos pratiques' },
]

function isActive(link) {
  return link.exact ? route.path === link.to : route.path.startsWith(link.to)
}

function onKeydown(event) {
  if (event.key === 'Escape') menuOpen.value = false
}

watch(() => route.fullPath, () => { menuOpen.value = false })
onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <header class="app-header">
    <RouterLink to="/" class="app-header__logo" aria-label="Biblio+, accueil">
      <svg class="app-header__mark" viewBox="0 0 28 28" aria-hidden="true">
        <rect x="3" y="5" width="5" height="18" rx="1" />
        <rect x="10" y="3" width="5" height="20" rx="1" />
        <rect x="17.5" y="6" width="5" height="17" rx="1" transform="rotate(-8 20 14.5)" />
        <path d="M2 25h24" />
      </svg>
      <span>Biblio+</span>
    </RouterLink>

    <nav id="main-nav" class="nav" :class="{ 'is-open': menuOpen }" aria-label="Navigation principale">
      <ul class="nav__list">
        <li v-for="link in links" :key="link.to">
          <RouterLink :to="link.to" class="nav__link" :class="{ 'is-active': isActive(link) }"
            :aria-current="isActive(link) ? 'page' : undefined">
            {{ link.label }}
            <span v-if="link.badge && library.counts.reading" class="badge"
              :aria-label="library.counts.reading + ' en cours'">{{ library.counts.reading }}</span>
          </RouterLink>
        </li>
      </ul>
    </nav>

    <div class="app-header__actions">
      <ThemeToggle />
      <button class="nav__toggle" type="button" aria-controls="main-nav"
        :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">
        <BaseIcon :name="menuOpen ? 'close' : 'menu'" :size="20" />
        <span>{{ menuOpen ? 'Fermer' : 'Menu' }}</span>
      </button>
    </div>
  </header>
</template>

<style scoped>
.app-header { position: sticky; top: 0; z-index: 40; display: grid;
  grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: "logo actions" "nav nav";
  align-items: center; column-gap: var(--space-3); padding: var(--space-2) var(--gutter);
  background: var(--color-surface); color: var(--color-text); border-bottom: 1px solid var(--color-border); }
.app-header a { color: inherit; text-decoration: none; }
.app-header__logo { grid-area: logo; display: inline-flex; min-height: 44px; align-items: center; justify-self: start;
  gap: var(--space-2); font-size: 1.2rem; font-weight: 700; letter-spacing: -0.02em; white-space: nowrap; }
.app-header__mark { width: 28px; height: 28px; fill: var(--color-primary); stroke: var(--color-primary); stroke-width: 0; }
.app-header__mark path { fill: none; stroke-width: 2; stroke-linecap: round; }
.app-header__actions { grid-area: actions; display: flex; align-items: center; justify-self: end; gap: var(--space-2); }

.nav { grid-area: nav; display: none; min-width: 0; }
.nav.is-open { display: block; margin-top: var(--space-2); padding: var(--space-2) 0; border-top: 1px solid var(--color-border); }
.nav__list { display: grid; gap: 2px; list-style: none; margin: 0; padding: 0; }
.nav__link { display: flex; min-height: 48px; align-items: center; gap: var(--space-2);
  padding: 0 var(--space-3); border-radius: var(--radius); font-weight: 500; }
.nav__link:hover { background: var(--color-tint); }
.nav__link.is-active { color: var(--color-primary); font-weight: 650; background: var(--color-tint); }

.nav__toggle { display: inline-flex; min-height: 44px; align-items: center; gap: var(--space-2);
  padding: 0 var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius);
  background: transparent; color: inherit; font: inherit; font-weight: 600; cursor: pointer; }
.nav__toggle[aria-expanded='true'] { border-color: var(--color-primary); color: var(--color-primary); }

.badge { display: inline-grid; min-width: 1.35rem; height: 1.35rem; place-items: center; padding: 0 .3rem;
  border-radius: 999px; background: var(--color-primary); color: var(--color-primary-contrast);
  font-size: .72rem; font-weight: 700; font-variant-numeric: tabular-nums; }

/* Dès la tablette paysage, tous les liens sont visibles en permanence */
@media (min-width: 52em) {
  .app-header { grid-template-columns: auto minmax(0, 1fr) auto; grid-template-areas: "logo nav actions";
    column-gap: var(--space-6); padding-block: 0; }
  .nav, .nav.is-open { display: block; margin: 0; padding: 0; border: 0; justify-self: center; }
  .nav__toggle { display: none; }
  .nav__list { display: flex; gap: var(--space-1); }
  .nav__link { min-height: 64px; padding: 0 var(--space-3); border-radius: 0; background: transparent; white-space: nowrap; }
  .nav__link:hover { background: transparent; color: var(--color-primary); }
  .nav__link.is-active { background: transparent; box-shadow: inset 0 -3px 0 var(--color-primary); }
}
</style>
