<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useBooks } from '@/composables/useBooks'
import { useFavoritesStore } from '@/stores/favorites'
import { useLibraryStore } from '@/stores/library'
import { bookContent } from '@/data/bookContent'
import SearchBar from '@/components/SearchBar.vue'
import BookShelf from '@/components/BookShelf.vue'
import BookListSkeleton from '@/components/BookListSkeleton.vue'
import BookCarousel from '@/components/BookCarousel.vue'

const { books, loading, error, load } = useBooks()
const favorites = useFavoritesStore()
const library = useLibraryStore()
const router = useRouter()
const query = ref('')
onMounted(load)

const byId = (id) => books.value.find((book) => book.id === id)
const reading = computed(() => library.idsByStatus('reading').map(byId).filter(Boolean))
const current = computed(() => reading.value[0] ?? null)
const featured = computed(() => books.value.slice(0, 5))
const newest = computed(() => [...books.value].sort((a, b) => b.year - a.year))
const freeToRead = computed(() => books.value.filter((book) => bookContent[book.id]))
const availableCount = computed(() => books.value.filter((book) => book.available).length)
const heroCovers = computed(() => newest.value.slice(0, 3))
const categories = computed(() => [...new Set(books.value.map((book) => book.category))].map((name) => ({
  name,
  books: books.value.filter((book) => book.category === name),
})))
const shelfTitles = { Roman: 'Romans', Jeunesse: 'Jeunesse', Documentaire: 'Documentaires' }

// Rendez-vous réguliers de la médiathèque
const events = [
  { when: 'Chaque mercredi, 10 h 30', title: 'L’heure du conte', text: 'Lectures à voix haute pour les 4 à 8 ans, en salle jeunesse.' },
  { when: 'Premier jeudi du mois, 18 h', title: 'Club de lecture', text: 'On échange autour d’un livre choisi ensemble le mois précédent.' },
  { when: 'Chaque samedi, 14 h', title: 'Atelier numérique', text: 'Liseuses, livres en ligne, recherche dans le catalogue : on vous accompagne.' },
]

function searchCatalogue(value) {
  const q = value.trim()
  router.push({ name: 'catalogue', query: q ? { q } : {} })
}
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <div class="hero__main">
      <h1 id="hero-title">Trouvez votre prochaine lecture</h1>
      <p v-if="books.length" class="hero__intro">
        {{ books.length }} ouvrages au catalogue, {{ availableCount }} disponibles en rayon aujourd’hui.
      </p>
      <SearchBar v-model="query" class="hero__search" @search="searchCatalogue" />
      <ul class="hero__topics" aria-label="Parcourir">
        <li v-for="category in categories" :key="category.name">
          <RouterLink :to="{ name: 'catalogue', query: { category: category.name } }">
            {{ shelfTitles[category.name] ?? category.name }}
          </RouterLink>
        </li>
        <li><RouterLink :to="{ name: 'catalogue', query: { dispo: 'available' } }">Disponibles</RouterLink></li>
        <li><RouterLink to="/lire/2">Lire en ligne</RouterLink></li>
      </ul>
    </div>

    <!-- Appli de lecture : on reprend là où on s'était arrêté -->
    <div v-if="current" class="resume">
      <p class="resume__label">Reprendre la lecture</p>
      <div class="resume__book">
        <img :src="current.cover" alt="" width="200" height="300" />
        <div>
          <p class="resume__title">{{ current.title }}</p>
          <p class="resume__author">{{ current.author }}</p>
          <div class="resume__progress" role="progressbar" :aria-valuenow="library.entry(current.id).progress"
            aria-valuemin="0" aria-valuemax="100" :aria-label="'Progression dans ' + current.title">
            <span :style="{ width: library.entry(current.id).progress + '%' }"></span>
          </div>
          <p class="resume__percent">{{ library.entry(current.id).progress }} % lu</p>
          <RouterLink class="resume__button" :to="{ name: 'reader', params: { id: current.id } }">Continuer</RouterLink>
        </div>
      </div>
      <RouterLink v-if="reading.length > 1" class="resume__more" :to="{ name: 'library', query: { etagere: 'en-cours' } }">
        {{ reading.length - 1 }} autre{{ reading.length > 2 ? 's' : '' }} lecture{{ reading.length > 2 ? 's' : '' }} en cours
      </RouterLink>
    </div>
    <div v-else-if="heroCovers.length" class="hero__covers" aria-hidden="true">
      <img v-for="book in heroCovers" :key="book.id" :src="book.cover" alt="" width="200" height="300" />
    </div>
  </section>

  <div class="page home">
    <section aria-labelledby="featured-title">
      <div class="home__head">
        <h2 id="featured-title">À la une</h2>
      </div>
      <BookListSkeleton v-if="loading" :count="4" />
      <div v-else-if="error" role="alert" class="home__error">
        <p>Le catalogue n’a pas pu être chargé : {{ error }}</p>
        <button type="button" @click="load">Réessayer</button>
      </div>
      <BookCarousel v-else-if="featured.length" :items="featured" :favorites="favorites.ids" :interval="6000"
        @toggle-favorite="favorites.toggle" />
    </section>

    <BookShelf v-if="newest.length" title="Nouveautés" :books="newest" :favorites="favorites.ids"
      :link="{ name: 'catalogue', query: { tri: 'year-desc' } }" link-label="Tout voir"
      @toggle-favorite="favorites.toggle" />

    <section v-if="freeToRead.length" class="free" aria-labelledby="free-title">
      <div class="free__intro">
        <h2 id="free-title">À lire gratuitement en ligne</h2>
        <p>Des classiques du domaine public, à lire en entier depuis votre navigateur. Votre progression est
          enregistrée dans Ma bibliothèque.</p>
      </div>
      <ul class="free__list">
        <li v-for="book in freeToRead" :key="book.id">
          <RouterLink class="free__item" :to="{ name: 'reader', params: { id: book.id } }">
            <img :src="book.cover" alt="" width="200" height="300" loading="lazy" />
            <span class="free__title">{{ book.title }}</span>
            <span class="free__author">{{ book.author }}, {{ book.year }}</span>
            <span class="free__cta">Lire maintenant</span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <BookShelf v-for="category in categories" :key="category.name" :title="shelfTitles[category.name] ?? category.name"
      :books="category.books" :favorites="favorites.ids"
      :link="{ name: 'catalogue', query: { category: category.name } }" :link-label="'Tout le rayon (' + category.books.length + ')'"
      @toggle-favorite="favorites.toggle" />

    <!-- Médiathèque : rendez-vous et infos pratiques -->
    <section class="visit" aria-labelledby="visit-title">
      <div>
        <h2 id="visit-title">Rendez-vous à la bibliothèque</h2>
        <ul class="events">
          <li v-for="event in events" :key="event.title">
            <p class="events__when">{{ event.when }}</p>
            <h3>{{ event.title }}</h3>
            <p>{{ event.text }}</p>
          </li>
        </ul>
      </div>
      <aside class="practical" aria-labelledby="practical-title">
        <h2 id="practical-title">Infos pratiques</h2>
        <dl>
          <div><dt>Horaires</dt><dd>Du mardi au samedi, de 10 h à 18 h</dd></div>
          <div><dt>Emprunter</dt><dd>À l’accueil, avec votre carte de lecteur</dd></div>
          <div><dt>Réserver</dt><dd>Depuis la fiche d’un livre disponible, retrait à l’accueil</dd></div>
        </dl>
        <RouterLink to="/contact" class="practical__link">Poser une question à l’équipe</RouterLink>
      </aside>
    </section>
  </div>
</template>

<style scoped>
/* En-tête de page : recherche à gauche, reprise de lecture (ou couvertures) à droite */
.hero { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-8); align-items: center;
  padding: clamp(var(--space-8), 5vw, 4.5rem) var(--gutter); background: var(--color-band); }
.hero h1 { max-width: 15ch; margin: 0 0 var(--space-3); font-size: clamp(2.2rem, 3.6vw + 1rem, 3.75rem); line-height: 1.05; }
.hero__intro { margin: 0 0 var(--space-6); color: var(--color-muted); font-size: 1.1rem; }
.hero__search :deep(.search__label) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.hero__search :deep(.search__row) { max-width: 36rem; box-shadow: var(--shadow); border-radius: var(--radius); }
.hero__topics { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: var(--space-4) 0 0; padding: 0; list-style: none; }
.hero__topics a { display: inline-flex; min-height: 40px; align-items: center; padding: 0 var(--space-4);
  border: 1px solid var(--color-border); border-radius: 999px; background: var(--color-surface); color: var(--color-text);
  font-size: .92rem; font-weight: 500; text-decoration: none; }
.hero__topics a:hover { border-color: var(--color-primary); color: var(--color-primary); }

.hero__covers { display: none; }
.resume { padding: var(--space-6); border-radius: var(--radius-lg); background: var(--color-surface); box-shadow: var(--shadow); }
.resume__label { margin: 0 0 var(--space-4); color: var(--color-muted); font-size: .9rem; font-weight: 600; }
.resume__book { display: grid; grid-template-columns: 6.5rem minmax(0, 1fr); gap: var(--space-6); align-items: start; }
.resume__book img { width: 100%; height: auto; border-radius: 2px; box-shadow: var(--shadow-cover); }
.resume__book p { margin: 0; }
.resume__title { font: 600 1.35rem/1.2 var(--font-book); }
.resume__author { margin-top: 2px !important; color: var(--color-muted); }
.resume__progress { height: 6px; margin-top: var(--space-4); overflow: hidden; border-radius: 999px; background: var(--color-tint); }
.resume__progress span { display: block; height: 100%; border-radius: inherit; background: var(--color-chart); }
.resume__percent { margin-top: var(--space-1) !important; color: var(--color-muted); font-size: .85rem; font-variant-numeric: tabular-nums; }
.resume__button { display: inline-flex; min-height: 44px; align-items: center; margin-top: var(--space-4); padding: 0 var(--space-6);
  border-radius: var(--radius); background: var(--color-primary); color: var(--color-primary-contrast); font-weight: 600; text-decoration: none; }
.resume__button:hover { filter: brightness(1.1); }
.resume__more { display: inline-block; margin-top: var(--space-4); font-size: .9rem; font-weight: 600; }

.home { display: grid; grid-template-columns: minmax(0, 1fr); gap: clamp(2.5rem, 5vw, 4rem); }
.home__head { margin-bottom: var(--space-4); }
.home__head h2 { margin: 0; }
.home__error { padding: var(--space-4); border-left: 4px solid var(--color-danger); background: var(--color-danger-bg); }

/* Lectures gratuites : bandeau sombre, couvertures en avant */
.free { display: grid; gap: var(--space-6); padding: clamp(var(--space-6), 4vw, 3rem); border-radius: var(--radius-lg);
  background: var(--color-ink); color: var(--color-on-ink); }
.free__intro h2 { margin: 0 0 var(--space-2); color: var(--color-on-ink); }
.free__intro p { max-width: 34rem; margin: 0; opacity: .8; }
.free__list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-6); margin: 0; padding: 0; list-style: none; }
.free__item { display: grid; gap: 2px; color: var(--color-on-ink); text-decoration: none; }
.free__item img { width: 100%; max-width: 9rem; height: auto; margin-bottom: var(--space-3); border-radius: 2px;
  box-shadow: 0 10px 24px rgba(0, 0, 0, .45); transition: transform .25s ease; }
.free__item:hover img { transform: translateY(-4px); }
.free__title { font: 600 1.15rem/1.25 var(--font-book); }
.free__author { opacity: .75; font-size: .9rem; }
.free__cta { margin-top: var(--space-2); color: #8fe0bb; font-weight: 600; }
.free__item:hover .free__cta { text-decoration: underline; text-underline-offset: 3px; }
.free :focus-visible { outline-color: var(--color-on-ink); }

/* Médiathèque */
.visit { display: grid; gap: var(--space-8); padding-top: var(--space-8); border-top: 1px solid var(--color-border); }
.visit h2 { margin: 0 0 var(--space-6); }
.events { display: grid; gap: var(--space-6); margin: 0; padding: 0; list-style: none; }
.events li { padding-left: var(--space-4); border-left: 3px solid var(--color-primary); }
.events p { margin: 0; color: var(--color-muted); }
.events h3 { margin: 2px 0; font-family: var(--font-book); font-size: 1.2rem; }
.events__when { color: var(--color-primary) !important; font-size: .88rem; font-weight: 600; }
.practical { padding: var(--space-6); border-radius: var(--radius-lg); background: var(--color-band); }
.practical h2 { font-size: 1.35rem; margin-bottom: var(--space-4); }
.practical dl { display: grid; gap: var(--space-3); margin: 0; }
.practical dt { font-weight: 600; }
.practical dd { margin: 0; color: var(--color-muted); }
.practical__link { display: inline-block; margin-top: var(--space-4); font-weight: 600; }

@media (min-width: 40rem) {
  .free__list { grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr)); }
  .events { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (min-width: 60rem) {
  .hero { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 4rem; }
  .hero__covers { position: relative; display: block; height: 20rem; }
  .hero__covers img { position: absolute; top: 50%; left: 50%; width: 9.5rem; height: auto; border-radius: 2px; box-shadow: var(--shadow-cover); }
  .hero__covers img:nth-child(1) { transform: translate(-115%, -45%) rotate(-6deg); }
  .hero__covers img:nth-child(2) { z-index: 1; width: 11rem; transform: translate(-50%, -52%); }
  .hero__covers img:nth-child(3) { transform: translate(15%, -45%) rotate(6deg); }
  .free { grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); align-items: center; }
  .visit { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 4rem; }
  .events { grid-template-columns: minmax(0, 1fr); }
}
@media (min-width: 72rem) {
  .events { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (prefers-reduced-motion: reduce) {
  .free__item img { transition: none; }
}
</style>
