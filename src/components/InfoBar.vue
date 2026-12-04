<script setup>
// Bandeau de la médiathèque : état d'ouverture du moment et accès aux infos pratiques.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { openingStatus } from '@/composables/useOpening'

const status = ref(openingStatus())
let timer
onMounted(() => { timer = setInterval(() => { status.value = openingStatus() }, 60_000) })
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="info-bar">
    <p class="info-bar__status" :class="{ 'is-open': status.open }">
      <span class="info-bar__dot" aria-hidden="true"></span>{{ status.label }}
    </p>
    <p class="info-bar__links">
      <span>Mardi au samedi, 10 h à 18 h</span>
      <RouterLink to="/contact">Infos pratiques</RouterLink>
    </p>
  </div>
</template>

<style scoped>
.info-bar { display: flex; justify-content: space-between; align-items: center; gap: var(--space-4);
  padding: 6px var(--gutter); background: var(--color-ink); color: var(--color-on-ink); font-size: .84rem; }
.info-bar p { margin: 0; }
.info-bar__status { display: inline-flex; align-items: center; gap: var(--space-2); }
.info-bar__dot { width: .5rem; height: .5rem; border-radius: 50%; background: #9aa6a0; }
.is-open .info-bar__dot { background: #5ad19c; box-shadow: 0 0 0 3px rgba(90, 209, 156, .25); }
.info-bar__links { display: none; gap: var(--space-4); opacity: .85; }
.info-bar__links a { color: inherit; }
.info-bar :focus-visible { outline-color: var(--color-on-ink); }
@media (min-width: 48em) {
  .info-bar__links { display: flex; }
}
</style>
