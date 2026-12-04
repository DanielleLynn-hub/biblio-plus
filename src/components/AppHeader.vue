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
    <RouterLink to="/" class="app-header__logo">
      <span class="app-header__mark" aria-hidden="true">B<span>+</span></span>
      <span>Biblio<span class="app-header__plus">+</span></span>
    </RouterLink>
    <div class="app-header__actions">
      <button class="nav__toggle" type="button" aria-controls="main-nav"
        :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">
        <BaseIcon class="nav__toggle-icon" :name="menuOpen ? 'close' : 'menu'" :size="20" />
        <span class="nav__toggle-label">{{ menuOpen ? 'Fermer' : 'Menu' }}</span>
      </button>
      <ThemeToggle />
    </div>
    <nav id="main-nav" class="nav" :class="{ 'is-open': menuOpen }" aria-label="Navigation principale">
      <ul class="app-header__nav">
        <li><RouterLink to="/">Accueil</RouterLink></li>
        <li><RouterLink to="/catalogue">Catalogue</RouterLink></li>
        <li><RouterLink to="/favoris">Favoris <span class="badge">{{ favorites.count }}</span></RouterLink></li>
        <NavDropdown />
      </ul>
    </nav>
  </header>
</template>

<style scoped>
.app-header { position: sticky; top: 0; z-index: 40; display: grid;
  grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: "logo actions" "nav nav";
  align-items: center; column-gap: var(--space-3); row-gap: var(--space-2);
  padding: var(--space-3) var(--gutter); background: var(--color-ink); color: var(--color-on-ink);
  border-bottom: 1px solid rgba(255, 255, 255, 0.12); }
.app-header a { color: inherit; text-decoration: none; }
.app-header__logo { grid-area: logo; display: inline-flex; align-items: center; justify-self: start;
  gap: var(--space-2); font-family: var(--font-title); font-size: 1.25rem; font-weight: 700;
  letter-spacing: -0.035em; white-space: nowrap; }
.app-header__mark { display: inline-flex; width: 2.3rem; height: 2.3rem; align-items: center; justify-content: center;
  border-radius: .7rem; background: var(--color-accent); color: var(--color-ink);
  font: 800 .95rem/1 var(--font-base); letter-spacing: -.04em; white-space: nowrap; }
.app-header__mark span, .app-header__plus { color: var(--color-accent); }
.app-header__mark span { color: var(--color-ink); }
.app-header__actions { grid-area: actions; display: flex; align-items: center;
  justify-self: end; gap: var(--space-2); }
.nav { grid-area: nav; display: none; width: 100%; min-width: 0; }
.nav.is-open { display: block; padding-top: var(--space-2); border-top: 1px solid rgba(255, 255, 255, 0.12); }
.nav__toggle { display: inline-flex; min-height: 44px; min-width: 44px; align-items: center;
  justify-content: center; gap: var(--space-2); padding: var(--space-2) var(--space-3);
  border: 1px solid rgba(255, 255, 255, 0.3); border-radius: 999px;
  background: transparent; color: inherit; cursor: pointer; }
.nav__toggle-icon { font-size: 1rem; line-height: 1; }
@media (max-width: 40rem) {
  .nav__toggle { width: 44px; padding: 0; }
  .nav__toggle-icon { font-size: 1.15rem; }
  .nav__toggle-label { position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip: rect(0, 0, 0, 0); white-space: nowrap; }
}
.app-header__nav { display: grid; gap: var(--space-1); list-style: none; margin: 0; padding: 0; }
.app-header__nav > li > a { display: flex; min-height: 44px; align-items: center; }
.app-header__nav a, .app-header__nav :deep(.nav-dropdown > button) {
  padding: var(--space-2) var(--space-3); border: 0; border-radius: .65rem;
  background: transparent; color: inherit; font: inherit; text-align: left; text-decoration: none; }
.app-header__nav a:hover, .app-header__nav :deep(.nav-dropdown > button:hover) {
  background: rgba(255, 255, 255, 0.08); }
.app-header__nav a.router-link-exact-active { color: #fff; font-weight: 700; }
.badge { display: inline-grid; min-width: 1.5rem; height: 1.5rem; place-items: center;
  margin-left: var(--space-1); border-radius: 999px; background: var(--color-accent); color: var(--color-ink);
  font-size: .75rem; }
.app-header :focus-visible { outline-color: var(--color-on-ink); }
@media (min-width: 64em) {
  .app-header { grid-template-columns: minmax(12rem, 1fr) auto minmax(12rem, 1fr);
    grid-template-areas: "logo nav actions"; column-gap: var(--space-6); }
  .nav { display: block; width: auto; }
  .nav__toggle { display: none; }
  .app-header__nav { display: flex; align-items: center; gap: var(--space-6); margin: 0; }
  .app-header__nav a { padding: var(--space-2) var(--space-3); }
}
</style>
