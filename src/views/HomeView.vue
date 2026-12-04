<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useBooks } from '@/composables/useBooks'
import { useFavoritesStore } from '@/stores/favorites'
import { useLibraryStore } from '@/stores/library'
import { bookContent } from '@/data/bookContent'
import SearchBar from '@/components/SearchBar.vue'
import BookList from '@/components/BookList.vue'
import BookListSkeleton from '@/components/BookListSkeleton.vue'
import BookCarousel from '@/components/BookCarousel.vue'
import BaseIcon from '@/components/BaseIcon.vue'

const { books, loading, error, load } = useBooks()
const favorites = useFavoritesStore()
const library = useLibraryStore()
const router = useRouter()
const query = ref('')
onMounted(load)

const byId = (id) => books.value.find((book) => book.id === id)
const continueReading = computed(() => library.idsByStatus('reading').map(byId).filter(Boolean).slice(0, 3))
const featured = computed(() => books.value.slice(0, 5))
const newest = computed(() => [...books.value].sort((a, b) => b.year - a.year).slice(0, 4))
const freeToRead = computed(() => books.value.filter((book) => bookContent[book.id]))
const availableCount = computed(() => books.value.filter((book) => book.available).length)
const categories = computed(() => [...new Set(books.value.map((book) => book.category))].map((name) => {
  const items = books.value.filter((book) => book.category === name)
  return { name, count: items.length, covers: items.slice(0, 3).map((book) => book.cover) }
}))
const shortcuts = [
  { to: '/catalogue', icon: 'search', title: 'Catalogue', text: 'Rechercher et filtrer' },
  { to: '/lire/2', icon: 'book', title: 'Lire en ligne', text: 'Œuvres du domaine public' },
  { to: '/ma-bibliotheque', icon: 'bookmark', title: 'Ma bibliothèque', text: 'Lectures et avis' },
  { to: '/contact', icon: 'clock', title: 'Infos pratiques', text: 'Horaires et contact' },
]

function searchCatalogue(value) {
  const q = value.trim()
  router.push({ name: 'catalogue', query: q ? { q } : {} })
}
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <div class="hero__inner">
      <div class="hero__main">
        <p class="hero__place">Bibliothèque municipale</p>
        <h1 id="hero-title">Trouvez votre prochaine lecture</h1>
        <p v-if="books.length" class="hero__intro">
          {{ books.length }} ouvrages, dont {{ availableCount }} disponibles en rayon aujourd’hui.
        </p>
        <SearchBar v-model="query" class="hero__search" @search="searchCatalogue" />
      </div>
      <ul class="shortcuts" aria-label="Accès rapides">
        <li v-for="item in shortcuts" :key="item.to">
          <RouterLink :to="item.to" class="shortcut">
            <span class="shortcut__icon"><BaseIcon :name="item.icon" :size="22" /></span>
            <span><strong>{{ item.title }}</strong><span>{{ item.text }}</span></span>
          </RouterLink>
        </li>
      </ul>
    </div>
  </section>

  <div class="page home">
    <section v-if="continueReading.length" class="block" aria-labelledby="continue-title">
      <div class="block__head">
        <h2 id="continue-title">Continuer la lecture</h2>
        <RouterLink to="/ma-bibliotheque">Ma bibliothèque</RouterLink>
      </div>
      <ul class="continue">
        <li v-for="book in continueReading" :key="book.id">
          <RouterLink :to="{ name: 'reader', params: { id: book.id } }" class="continue__card">
            <img :src="book.cover" :alt="''" width="200" height="300" />
            <span class="continue__body">
              <strong>{{ book.title }}</strong>
              <span>{{ book.author }}</span>
              <span class="continue__progress">
                <span class="continue__bar" aria-hidden="true">
                  <span :style="{ width: library.entry(book.id).progress + '%' }"></span>
                </span>
                {{ library.entry(book.id).progress }} %
              </span>
            </span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <section class="block" aria-labelledby="featured-title">
      <div class="block__head">
        <h2 id="featured-title">À la une</h2>
        <RouterLink to="/catalogue">Tout le catalogue</RouterLink>
      </div>
      <BookListSkeleton v-if="loading" :count="4" />
      <div v-else-if="error" role="alert" class="home__error">
        <p>Le catalogue n’a pas pu être chargé : {{ error }}</p>
        <button type="button" @click="load">Réessayer</button>
      </div>
      <BookCarousel v-else-if="featured.length" :items="featured" :favorites="favorites.ids" :interval="6000"
        @toggle-favorite="favorites.toggle" />
    </section>

    <section v-if="newest.length" class="block" aria-labelledby="newest-title">
      <div class="block__head">
        <h2 id="newest-title">Parutions récentes</h2>
        <RouterLink :to="{ name: 'catalogue', query: { tri: 'year-desc' } }">Voir par date de parution</RouterLink>
      </div>
      <BookList :books="newest" :favorites="favorites.ids" @toggle-favorite="favorites.toggle" />
    </section>

    <section v-if="freeToRead.length" class="block free" aria-labelledby="free-title">
      <div class="free__intro">
        <h2 id="free-title">À lire gratuitement en ligne</h2>
        <p>Ces œuvres sont dans le domaine public : lisez-les en entier, chapitre par chapitre, depuis votre navigateur.
          Votre progression est enregistrée.</p>
      </div>
      <ul class="free__list">
        <li v-for="book in freeToRead" :key="book.id" class="free__item">
          <img :src="book.cover" :alt="'Couverture de ' + book.title" width="200" height="300" loading="lazy" />
          <div>
            <h3>{{ book.title }}</h3>
            <p>{{ book.author }}, {{ book.year }}</p>
            <RouterLink class="free__button" :to="{ name: 'reader', params: { id: book.id } }">Lire maintenant</RouterLink>
          </div>
        </li>
      </ul>
    </section>

    <section class="block" aria-labelledby="categories-title">
      <div class="block__head">
        <h2 id="categories-title">Parcourir par catégorie</h2>
      </div>
      <ul class="categories">
        <li v-for="category in categories" :key="category.name">
          <RouterLink :to="{ name: 'catalogue', query: { category: category.name } }" class="category">
            <span class="category__covers" aria-hidden="true">
              <img v-for="cover in category.covers" :key="cover" :src="cover" alt="" width="200" height="300" loading="lazy" />
            </span>
            <span class="category__text">
              <strong>{{ category.name }}</strong>
              <span>{{ category.count }} ouvrages</span>
            </span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <section class="block visit" aria-labelledby="visit-title">
      <h2 id="visit-title">Venir à la bibliothèque</h2>
      <dl class="visit__grid">
        <div><dt>Horaires</dt><dd>Du mardi au samedi<br />de 10 h à 18 h</dd></div>
        <div><dt>Emprunter</dt><dd>À l’accueil, avec votre carte de lecteur</dd></div>
        <div><dt>Réserver</dt><dd>Depuis la fiche d’un livre disponible, retrait à l’accueil</dd></div>
        <div><dt>Une question ?</dt><dd><RouterLink to="/contact">Écrire à l’équipe</RouterLink></dd></div>
      </dl>
    </section>
  </div>
</template>

<style scoped>
/* Bandeau : la médiathèque — recherche et accès rapides */
.hero { background: var(--color-ink); color: var(--color-on-ink); }
.hero__inner { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-8); padding: clamp(var(--space-8), 6vw, 4rem) var(--gutter); }
.hero__place { margin: 0 0 var(--space-2); color: var(--color-accent); font-weight: 600; }
.hero h1 { max-width: 18ch; margin: 0 0 var(--space-3); color: var(--color-on-ink); font-size: clamp(2.1rem, 3.5vw + 1rem, 3.4rem); }
.hero__intro { margin: 0 0 var(--space-6); opacity: .82; font-size: 1.1rem; }
.hero__search :deep(.search__label) { color: var(--color-on-ink); }
.hero__search :deep(.search__input) { border-color: transparent; }
.hero__search :deep(.search__submit) { border-color: var(--color-accent); background: var(--color-accent); color: var(--color-ink); }
.shortcuts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); margin: 0; padding: 0; list-style: none; }
.shortcut { display: flex; height: 100%; align-items: center; gap: var(--space-3); padding: var(--space-4);
  border: 1px solid rgba(255, 255, 255, .14); border-radius: var(--radius-lg); background: rgba(255, 255, 255, .06);
  color: var(--color-on-ink); text-decoration: none; transition: background .15s ease, border-color .15s ease; }
.shortcut:hover { border-color: var(--color-accent); background: rgba(255, 255, 255, .1); }
.shortcut__icon { display: grid; flex: 0 0 auto; width: 44px; height: 44px; place-items: center; border-radius: var(--radius);
  background: var(--color-accent); color: var(--color-ink); }
.shortcut strong { display: block; }
.shortcut strong + span { display: block; opacity: .75; font-size: .88rem; }
.hero :focus-visible { outline-color: var(--color-on-ink); }

.home { display: grid; gap: clamp(var(--space-8), 5vw, 3.5rem); }
.block__head { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: var(--space-2) var(--space-4);
  margin-bottom: var(--space-4); }
.block__head h2 { margin: 0; }
.block__head a { font-weight: 600; }

/* Continuer la lecture : l'appli */
.continue { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; }
.continue__card { display: grid; grid-template-columns: 4rem minmax(0, 1fr); gap: var(--space-4); align-items: center; padding: var(--space-3);
  border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); color: var(--color-text);
  text-decoration: none; }
.continue__card:hover { border-color: var(--color-primary); }
.continue__card img { width: 100%; height: auto; border-radius: 3px; box-shadow: var(--shadow); }
.continue__body { display: grid; gap: 2px; min-width: 0; }
.continue__body strong { font: 600 1.1rem/1.3 var(--font-book); }
.continue__body > span { color: var(--color-muted); font-size: .9rem; }
.continue__progress { display: flex; align-items: center; gap: var(--space-2); margin-top: var(--space-2); font-variant-numeric: tabular-nums; }
.continue__bar { flex: 1 1 auto; height: 6px; overflow: hidden; border-radius: 999px; background: var(--color-tint); }
.continue__bar span { display: block; height: 100%; border-radius: inherit; background: var(--color-chart); }

/* Lectures gratuites */
.free { display: grid; gap: var(--space-6); padding: clamp(var(--space-6), 4vw, var(--space-8)); border-radius: var(--radius-lg);
  background: var(--color-brand); }
.free__intro h2 { margin: 0 0 var(--space-2); }
.free__intro p { max-width: 40rem; margin: 0; color: var(--color-muted); }
.free__list { display: grid; gap: var(--space-4); margin: 0; padding: 0; list-style: none; }
.free__item { display: grid; grid-template-columns: 5.5rem minmax(0, 1fr); gap: var(--space-4); align-items: center;
  padding: var(--space-4); border-radius: var(--radius-lg); background: var(--color-surface); }
.free__item img { width: 100%; height: auto; border-radius: 3px; box-shadow: var(--shadow-hover); }
.free__item h3 { margin: 0; font: 600 1.25rem/1.25 var(--font-book); letter-spacing: 0; }
.free__item p { margin: 2px 0 var(--space-3); color: var(--color-muted); }
.free__button { display: inline-flex; min-height: 44px; align-items: center; padding: 0 var(--space-4); border-radius: var(--radius);
  background: var(--color-primary); color: var(--color-primary-contrast); font-weight: 600; text-decoration: none; }
.free__button:hover { filter: brightness(1.1); }

/* Catégories : les rayons */
.categories { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; }
.category { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-4); padding: var(--space-4); border: 1px solid var(--color-border);
  border-radius: var(--radius-lg); background: var(--color-surface); color: var(--color-text); text-decoration: none; }
.category:hover { border-color: var(--color-primary); }
.category__covers { display: flex; flex: 0 0 auto; }
.category__covers img { width: 3rem; height: 4.5rem; object-fit: cover; border: 2px solid var(--color-surface); border-radius: 3px;
  box-shadow: var(--shadow); }
.category__covers img + img { margin-left: -1.25rem; }
.category__text { min-width: 0; }
.category__text strong { display: block; font-size: 1.15rem; }
.category__text span { color: var(--color-muted); font-size: .9rem; }

/* Infos pratiques */
.visit { padding-top: var(--space-6); border-top: 1px solid var(--color-border); }
.visit h2 { margin: 0 0 var(--space-4); }
.visit__grid { display: grid; gap: var(--space-4); margin: 0; }
.visit__grid dt { font-weight: 650; }
.visit__grid dd { margin: var(--space-1) 0 0; color: var(--color-muted); }
.home__error { padding: var(--space-4); border: 1px solid var(--color-danger); border-radius: var(--radius); }

@media (max-width: 30rem) {
  .shortcut { flex-direction: column; align-items: flex-start; gap: var(--space-2); }
}
@media (min-width: 40rem) {
  .continue { grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr)); }
  .categories { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .visit__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .free__list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (min-width: 60rem) {
  .hero__inner { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); align-items: center; gap: 4rem; }
  .free { grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); align-items: center; }
  .visit__grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (prefers-reduced-motion: reduce) {
  .shortcut { transition: none; }
}
</style>
