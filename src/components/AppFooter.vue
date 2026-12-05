<script setup>
import { MAIN_LINKS, SERVICES } from '@/navigation'
import { openingStatus } from '@/composables/useOpening'

const year = new Date().getFullYear()
const status = openingStatus()
const discover = MAIN_LINKS.slice(0, 2)
const space = MAIN_LINKS.slice(2)
</script>

<template>
  <footer class="app-footer">
    <div class="app-footer__inner">
      <div class="app-footer__about">
        <RouterLink class="app-footer__brand" to="/">Biblio<span>+</span></RouterLink>
        <p>La bibliothèque municipale, en rayon et en ligne. Des livres à emprunter, des classiques à lire
          tout de suite, et des rendez-vous pour en parler.</p>
        <p class="app-footer__status" :class="{ 'is-open': status.open }"><span aria-hidden="true"></span>{{ status.label }}</p>
      </div>
      <nav aria-label="Découvrir">
        <h2>Découvrir</h2>
        <ul>
          <li v-for="link in discover" :key="link.to"><RouterLink :to="link.to">{{ link.label }}</RouterLink></li>
        </ul>
      </nav>
      <nav aria-label="Mon espace">
        <h2>Mon espace</h2>
        <ul>
          <li v-for="link in space" :key="link.to"><RouterLink :to="link.to">{{ link.label }}</RouterLink></li>
        </ul>
      </nav>
      <nav aria-label="Services de la bibliothèque">
        <h2>Services</h2>
        <ul>
          <li v-for="item in SERVICES" :key="item.label"><RouterLink :to="item.to">{{ item.label }}</RouterLink></li>
        </ul>
      </nav>
    </div>
    <p class="app-footer__fineprint">© {{ year }} Biblio+ · Bibliothèque municipale · Projet pédagogique</p>
  </footer>
</template>

<style scoped>
.app-footer { padding: clamp(2.5rem, 5vw, 4rem) var(--gutter) var(--space-6); background: #121014; color: #ece8e4; }
.app-footer__inner { display: grid; gap: var(--space-8); }
.app-footer__brand { color: #fff; font-size: 1.6rem; font-weight: 900; letter-spacing: -0.04em; text-decoration: none; }
.app-footer__brand span { color: #ff9a5c; }
.app-footer__about p { max-width: 24rem; margin: var(--space-3) 0 0; color: rgba(236, 232, 228, .75); }
.app-footer__status { display: inline-flex; align-items: center; gap: var(--space-2); font-size: .9rem; font-weight: 600; }
.app-footer__status span { width: .55rem; height: .55rem; border-radius: 50%; background: #8a8a8a; }
.app-footer__status.is-open span { background: #4ade80; }
.app-footer h2 { margin: 0 0 var(--space-2); color: rgba(236, 232, 228, .6); font-family: var(--font-base); font-size: .75rem;
  font-weight: 800; letter-spacing: .1em; text-transform: uppercase; }
.app-footer ul { margin: 0; padding: 0; list-style: none; }
.app-footer nav a { display: inline-flex; min-height: 40px; align-items: center; color: #ece8e4; text-decoration: none; }
.app-footer nav a:hover { color: #ffb38a; }
.app-footer__fineprint { margin: var(--space-8) 0 0; padding-top: var(--space-4); border-top: 1px solid rgba(255, 255, 255, .12);
  color: rgba(236, 232, 228, .6); font-size: .85rem; }
.app-footer :focus-visible { outline-color: #fff; }
@media (min-width: 40rem) {
  .app-footer__inner { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .app-footer__about { grid-column: 1 / -1; }
}
@media (min-width: 64rem) {
  .app-footer__inner { grid-template-columns: minmax(0, 1.6fr) repeat(3, minmax(0, 1fr)); }
  .app-footer__about { grid-column: auto; }
}
</style>
