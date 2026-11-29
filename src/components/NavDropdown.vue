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
    <button type="button" aria-haspopup="true" :aria-expanded="open" @click="open = !open">
      Services
    </button>
    <Transition name="fade">
      <ul v-if="open" class="nav-dropdown__menu">
        <li><RouterLink to="/catalogue" @click="open = false">Catalogue</RouterLink></li>
        <li><RouterLink to="/contact" @click="open = false">Contact</RouterLink></li>
      </ul>
    </Transition>
  </li>
</template>

<style scoped>
.nav-dropdown { position: relative; list-style: none; }
.nav-dropdown button { min-height: 44px; border: 0; background: transparent; color: inherit;
  font: inherit; cursor: pointer; }
.nav-dropdown__menu { position: absolute; z-index: 20; top: calc(100% + var(--space-1)); left: 0;
  min-width: 12rem; margin: 0; padding: var(--space-2); list-style: none;
  background: var(--color-surface); color: var(--color-text); border: 1px solid var(--color-border);
  border-radius: var(--radius); box-shadow: var(--shadow-hover); }
.nav-dropdown__menu a { display: block; min-height: 44px; padding: var(--space-2); }
.fade-enter-active, .fade-leave-active { transition: opacity .25s ease, transform .25s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: translateY(-0.25rem); }
@media (max-width: 63.99em) {
  .nav-dropdown__menu { position: static; width: 100%; box-shadow: none; margin-top: var(--space-1); }
}
</style>
