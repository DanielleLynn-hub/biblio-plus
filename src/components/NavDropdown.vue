<script setup>
import { ref } from 'vue'
const open = ref(false)

function closeOnEscape() {
  open.value = false
}
</script>

<template>
  <li
    class="nav-dropdown"
    @mouseenter="open = true"
    @mouseleave="open = false"
    @keydown.esc="closeOnEscape"
  >
    <button class="nav-dropdown__trigger" type="button" aria-haspopup="true"
      aria-controls="services-menu" :aria-expanded="open" @click="open = !open">
      <span>Services</span>
      <svg class="nav-dropdown__chevron" aria-hidden="true" viewBox="0 0 16 16" fill="none">
        <path d="m3.75 5.75 4.25 4.25 4.25-4.25" stroke="currentColor"
          stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" />
      </svg>
    </button>
    <Transition name="fade">
      <ul v-if="open" id="services-menu" class="nav-dropdown__menu">
        <li><RouterLink to="/catalogue" @click="open = false">Catalogue</RouterLink></li>
        <li><RouterLink to="/contact" @click="open = false">Contact</RouterLink></li>
      </ul>
    </Transition>
  </li>
</template>

<style scoped>
.nav-dropdown { position: relative; list-style: none; }
.nav-dropdown__trigger { display: inline-flex; min-height: 44px; align-items: center; gap: var(--space-2);
  border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
.nav-dropdown__chevron { width: .9rem; height: .9rem; flex: 0 0 auto; transition: transform .18s ease; }
.nav-dropdown__trigger[aria-expanded="true"] .nav-dropdown__chevron { transform: rotate(180deg); }
.nav-dropdown__menu { position: absolute; z-index: 20; top: calc(100% + var(--space-1)); left: 0;
  min-width: 13rem; margin: 0; padding: var(--space-2); list-style: none;
  background: var(--color-surface); color: var(--color-text); border: 1px solid var(--color-border);
  border-radius: var(--radius); box-shadow: var(--shadow-hover); }
.nav-dropdown__menu a { display: block; min-height: 44px; padding: var(--space-2) var(--space-3);
  border-radius: .6rem; }
.nav-dropdown__menu a:hover { background: var(--color-tint); }
.fade-enter-active, .fade-leave-active { transition: opacity .25s ease, transform .25s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: translateY(-0.25rem); }
@media (prefers-reduced-motion: reduce) {
  .nav-dropdown__chevron { transition: none; }
}
@media (max-width: 63.99em) {
  .nav-dropdown__menu { position: static; width: 100%; margin-top: var(--space-1); box-shadow: none; }
}
</style>
