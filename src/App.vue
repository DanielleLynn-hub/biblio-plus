<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import MobileTabBar from '@/components/MobileTabBar.vue'

const route = useRoute()
// Dans le lecteur, rien ne doit gêner la lecture : pas de barre d'onglets en bas d'écran
const showTabBar = computed(() => route.name !== 'reader')
</script>

<template>
  <a class="skip-link" href="#contenu">Aller au contenu</a>
  <AppHeader />
  <main id="contenu" :class="{ 'has-tabbar': showTabBar }"><RouterView /></main>
  <AppFooter :class="{ 'has-tabbar': showTabBar }" />
  <MobileTabBar v-if="showTabBar" />
</template>

<style>
/* Place réservée à la barre d'onglets mobile pour que le bas de page reste lisible */
@media (max-width: 54.99em) {
  .app-footer.has-tabbar { padding-bottom: calc(5.5rem + env(safe-area-inset-bottom)) !important; }
}
</style>
