<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useFavoritesStore } from '@/stores/favorites'
import ThemeToggle from './ThemeToggle.vue'
import NavDropdown from './NavDropdown.vue'
import BaseIcon from './BaseIcon.vue'
const favorites = useFavoritesStore()
const menuOpen = ref(false)
const route = useRoute()

watch(() => route.fullPath, () => {
  menuOpen.value = false
})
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
    <div class="app-header__actions">
      <button class="nav__toggle" type="button" aria-controls="main-nav"
        :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">
        <BaseIcon :name="menuOpen ? 'close' : 'menu'" :size="20" />
        <span class="nav__toggle-label">{{ menuOpen ? 'Fermer' : 'Menu' }}</span>
      </button>
      <ThemeToggle />
    </div>
    <nav id="main-nav" class="nav" :class="{ 'is-open': menuOpen }" aria-label="Navigation principale">
      <ul class="app-header__nav">
        <li><RouterLink to="/">Accueil</RouterLink></li>
        <li><RouterLink to="/catalogue">Catalogue</RouterLink></li>
        <li>
          <RouterLink to="/favoris">Favoris
            <span class="badge" :class="{ 'badge--empty': !favorites.count }">{{ favorites.count }}</span>
          </RouterLink>
        </li>
        <NavDropdown />
      </ul>
    </nav>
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
.app-header__mark { width: 28px; height: 28px; fill: var(--color-primary); stroke: var(--color-primary);
  stroke-width: 0; }
.app-header__mark path { fill: none; stroke-width: 2; stroke-linecap: round; }
.app-header__actions { grid-area: actions; display: flex; align-items: center; justify-self: end; gap: var(--space-2); }
.nav { grid-area: nav; display: none; width: 100%; min-width: 0; }
.nav.is-open { display: block; margin-top: var(--space-2); padding: var(--space-2) 0; border-top: 1px solid var(--color-border); }
.nav__toggle { display: grid; width: 44px; height: 44px; place-items: center; padding: 0;
  border: 1px solid var(--color-border); border-radius: var(--radius); background: transparent;
  color: inherit; cursor: pointer; }
.nav__toggle[aria-expanded='true'] { border-color: var(--color-primary); color: var(--color-primary); }
.nav__toggle-label { position: absolute; width: 1px; height: 1px; overflow: hidden;
  clip: rect(0, 0, 0, 0); white-space: nowrap; }
.app-header__nav { display: grid; gap: 2px; list-style: none; margin: 0; padding: 0; }
.app-header__nav > li > a { display: flex; min-height: 44px; align-items: center; gap: var(--space-2); }
.app-header__nav a, .app-header__nav :deep(.nav-dropdown > button) {
  padding: var(--space-2) var(--space-3); border: 0; border-radius: var(--radius);
  background: transparent; color: var(--color-text); font: inherit; font-weight: 500; text-align: left; }
.app-header__nav a:hover, .app-header__nav :deep(.nav-dropdown > button:hover) { background: var(--color-tint); }
.app-header__nav a.router-link-exact-active { color: var(--color-primary); font-weight: 650;
  box-shadow: inset 3px 0 0 var(--color-primary); }
.badge { display: inline-grid; min-width: 1.35rem; height: 1.35rem; place-items: center; padding: 0 .3rem;
  border-radius: 999px; background: var(--color-primary); color: var(--color-primary-contrast);
  font-size: .72rem; font-weight: 700; font-variant-numeric: tabular-nums; }
.badge--empty { background: var(--color-tint); color: var(--color-muted); }
@media (min-width: 64em) {
  .app-header { grid-template-columns: minmax(12rem, 1fr) auto minmax(12rem, 1fr);
    grid-template-areas: "logo nav actions"; column-gap: var(--space-6); padding-block: 0; }
  .nav { display: block; width: auto; }
  .nav__toggle { display: none; }
  .app-header__nav { display: flex; align-items: stretch; gap: var(--space-1); }
  .app-header__nav > li > a, .app-header__nav :deep(.nav-dropdown > button) { min-height: 64px; border-radius: 0; }
  .app-header__nav a:hover, .app-header__nav :deep(.nav-dropdown > button:hover) { background: transparent; color: var(--color-primary); }
  .app-header__nav a.router-link-exact-active { box-shadow: inset 0 -3px 0 var(--color-primary); }
}
</style>
