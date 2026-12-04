<script setup>
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import InfoBar from '@/components/InfoBar.vue'
</script>

<template>
  <a class="skip-link" href="#contenu">Aller au contenu</a>
  <InfoBar />
  <AppHeader />
  <main id="contenu"><RouterView /></main>
  <AppFooter />
</template>
