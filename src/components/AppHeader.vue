<script setup>
import { ref } from 'vue'
import { useFavoritesStore } from '@/stores/favorites'
import ThemeToggle from './ThemeToggle.vue'
import NavDropdown from './NavDropdown.vue'
const favorites = useFavoritesStore()
const menuOpen = ref(false)
</script>

<template>
  <header class="app-header">
    <RouterLink to="/" class="app-header__logo">Biblio+</RouterLink>
    <button class="nav__toggle" type="button" aria-controls="main-nav"
      :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">
      {{ menuOpen ? 'Fermer' : 'Menu' }}
    </button>
    <nav id="main-nav" class="nav" :class="{ 'is-open': menuOpen }" aria-label="Navigation principale">
      <ul class="app-header__nav">
        <li><RouterLink to="/">Accueil</RouterLink></li>
        <li><RouterLink to="/catalogue">Catalogue</RouterLink></li>
        <li><RouterLink to="/favoris">Favoris <span class="badge">{{ favorites.count }}</span></RouterLink></li>
        <NavDropdown />
      </ul>
    </nav>
    <ThemeToggle />
  </header>
</template>

<style scoped>
.app-header { display: flex; justify-content: space-between; align-items: center;
  padding: var(--space-4) var(--gutter); background: var(--color-ink); color: var(--color-on-ink);
  border-bottom: 3px solid var(--color-accent); }
.app-header a { color: inherit; text-decoration: none; }
.nav { display: none; }
.nav.is-open { display: block; width: 100%; }
.nav__toggle { min-height: 44px; min-width: 44px; border: 1px solid currentColor;
  border-radius: var(--radius); background: transparent; color: inherit; cursor: pointer; }
.app-header__logo { font-family: var(--font-title); font-size: var(--fs-600); font-weight: 700;
  letter-spacing: 0.02em; color: #ffffff; }
.app-header__nav { display: grid; gap: var(--space-2); list-style: none; margin: var(--space-2) 0 0; padding: 0; }
.app-header__nav > li > a { display: flex; min-height: 44px; align-items: center; }
.app-header__nav a { padding-bottom: var(--space-1); border-bottom: 2px solid transparent; }
.app-header__nav a:hover { border-bottom-color: var(--color-lavender); }
.app-header__nav a.router-link-exact-active { font-weight: 700; color: #ffffff; border-bottom-color: var(--color-accent); }
.badge { display: inline-grid; min-width: 1.5rem; height: 1.5rem; place-items: center;
  margin-left: var(--space-1); border-radius: 999px; background: var(--color-accent); color: var(--color-ink); }
.app-header :focus-visible { outline-color: var(--color-on-ink); }
@media (max-width: 40rem) {
  .app-header { height: auto; flex-direction: column; gap: var(--space-2); padding-block: var(--space-2); }
  .app-header__logo { align-self: flex-start; }
}
@media (min-width: 64em) {
  .app-header { flex-direction: row; }
  .nav { display: block; width: auto; }
  .nav__toggle { display: none; }
  .app-header__nav { display: flex; align-items: center; gap: var(--space-6); margin: 0; }
}
</style>
