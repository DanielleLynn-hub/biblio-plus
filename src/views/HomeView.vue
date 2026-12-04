<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useBooks } from '@/composables/useBooks'
import { useFavoritesStore } from '@/stores/favorites'
import { bookContent, readingProgressKey } from '@/data/bookContent'
import { callNumber } from '@/composables/useCatalogue'
import SearchBar from '@/components/SearchBar.vue'
import BookList from '@/components/BookList.vue'
import BookListSkeleton from '@/components/BookListSkeleton.vue'
import BookCarousel from '@/components/BookCarousel.vue'

const { books, loading, error, load } = useBooks()
const query = ref('')
const favorites = useFavoritesStore()
const readingProgress = ref(null)
// Œuvre mise en avant : la première dont le texte intégral se lit en ligne
const spotlight = computed(() => books.value.find((book) => bookContent[book.id]))
const resumeBook = computed(() => books.value.find(
  (book) => book.id === readingProgress.value?.bookId,
))
const featured = computed(() => books.value.slice(0, 5))
const available = computed(() => books.value.filter((book) => book.available).slice(0, 4))
const availableCount = computed(() => books.value.filter((book) => book.available).length)
const onlineCount = Object.keys(bookContent).length
const categories = computed(() => [...new Set(books.value.map((book) => book.category))])
const categoryCounts = computed(() => categories.value.map((category) => ({
  name: category,
  count: books.value.filter((book) => book.category === category).length,
})))
const router = useRouter()

function searchCatalogue(value) {
  const q = value.trim()
  router.push({ name: 'catalogue', query: q ? { q } : {} })
}

onMounted(async () => {
  await load()
  try {
    readingProgress.value = JSON.parse(localStorage.getItem(readingProgressKey) || 'null')
  } catch (error) {
    console.error('Impossible de lire la progression de lecture :', error)
    readingProgress.value = null
  }
})
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <div class="hero__inner">
      <div class="hero__copy">
        <h1 id="hero-title">Trouvez un livre à la bibliothèque</h1>
        <p v-if="books.length" class="hero__intro">
          {{ books.length }} ouvrages au catalogue, dont {{ availableCount }} disponibles en rayon.
          {{ onlineCount }} œuvres du domaine public se lisent aussi en ligne.
        </p>
        <SearchBar v-model="query" @search="searchCatalogue" />
        <p v-if="categories.length" class="hero__browse">
          Parcourir :
          <template v-for="(category, i) in categories" :key="category">
            <RouterLink :to="{ name: 'catalogue', query: { category } }">{{ category }}</RouterLink>{{
              i < categories.length - 1 ? ', ' : '' }}
          </template>
        </p>
      </div>

      <aside v-if="spotlight" class="spotlight" aria-labelledby="spotlight-title">
        <p class="spotlight__label">À lire en ligne</p>
        <div class="spotlight__body">
          <img :src="spotlight.cover" :alt="'Couverture de ' + spotlight.title" width="200" height="300" />
          <div>
            <h2 id="spotlight-title">{{ spotlight.title }}</h2>
            <p>{{ spotlight.author }}, {{ spotlight.year }}</p>
            <span class="cote">{{ callNumber(spotlight) }}</span>
          </div>
        </div>
        <div class="spotlight__actions">
          <RouterLink class="button button--primary" :to="{ name: 'reader', params: { id: spotlight.id } }">
            Lire en ligne
          </RouterLink>
          <RouterLink class="button" :to="{ name: 'book', params: { id: spotlight.id } }">Voir la fiche</RouterLink>
        </div>
      </aside>
    </div>
  </section>

  <div class="page home-content">
    <section v-if="resumeBook" class="resume-card" aria-labelledby="resume-title">
      <div>
        <h2 id="resume-title">Reprendre {{ resumeBook.title }}</h2>
        <p>{{ resumeBook.author }}<template v-if="readingProgress.locator">, {{ readingProgress.locator }}</template></p>
      </div>
      <RouterLink class="button button--primary" :to="{ name: 'reader', params: { id: resumeBook.id } }">
        Continuer la lecture
      </RouterLink>
    </section>

    <section class="home-section" aria-labelledby="favorites-title">
      <div class="home-section__heading">
        <h2 id="favorites-title">Sélection des bibliothécaires</h2>
        <RouterLink to="/catalogue">Tout le catalogue</RouterLink>
      </div>
      <BookListSkeleton v-if="loading" :count="4" />
      <div v-else-if="error" role="alert" class="home-error">
        <p>Le catalogue n’a pas pu être chargé : {{ error }}</p>
        <button type="button" class="button" @click="load">Réessayer</button>
      </div>
      <BookCarousel
        v-else-if="featured.length"
        :items="featured"
        :favorites="favorites.ids"
        :interval="6000"
        @toggle-favorite="favorites.toggle"
      />
    </section>

    <section class="home-section" aria-labelledby="available-title">
      <div class="home-section__heading">
        <div>
          <h2 id="available-title">Disponibles en rayon</h2>
          <p>{{ availableCount }} titres peuvent être empruntés aujourd’hui.</p>
        </div>
        <RouterLink :to="{ name: 'catalogue', query: { dispo: 'available' } }">Voir tous les titres disponibles</RouterLink>
      </div>
      <BookList
        v-if="!loading && !error && available.length"
        :books="available"
        :favorites="favorites.ids"
        @toggle-favorite="favorites.toggle"
      />
    </section>

    <section class="home-section" aria-labelledby="categories-title">
      <div class="home-section__heading">
        <h2 id="categories-title">Parcourir par catégorie</h2>
      </div>
      <ul class="category-grid">
        <li v-for="category in categoryCounts" :key="category.name">
          <RouterLink :to="{ name: 'catalogue', query: { category: category.name } }">
            <span class="category-grid__name">{{ category.name }}</span>
            <span class="category-grid__count">{{ category.count }} ouvrages</span>
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.hero { background: var(--color-surface); border-bottom: 1px solid var(--color-border); }
.hero__inner { display: grid; gap: var(--space-8); padding: clamp(var(--space-8), 6vw, 4.5rem) var(--gutter); }
.hero__copy { min-width: 0; }
.hero h1 { max-width: 20ch; margin: 0 0 var(--space-3); }
.hero__intro { max-width: 36rem; margin: 0 0 var(--space-6); color: var(--color-muted); font-size: 1.05rem; }
.hero__browse { margin: var(--space-4) 0 0; color: var(--color-muted); }
.hero__browse a { font-weight: 600; }

.spotlight { align-self: start; padding: var(--space-6); border: 1px solid var(--color-border); border-radius: var(--radius);
  background: var(--color-bg); }
.spotlight__label { margin: 0 0 var(--space-4); color: var(--color-muted); font-size: .9rem; font-weight: 600; }
.spotlight__body { display: grid; grid-template-columns: 5.5rem minmax(0, 1fr); gap: var(--space-4); align-items: start; }
.spotlight__body img { width: 100%; height: auto; border-radius: 2px; box-shadow: var(--shadow-hover); }
.spotlight h2 { margin: 0 0 var(--space-1); font: 600 1.4rem/1.2 var(--font-book); letter-spacing: 0; }
.spotlight__body p { margin: 0 0 var(--space-3); color: var(--color-muted); }
.spotlight__actions { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-6); }

.button { display: inline-flex; min-height: 44px; align-items: center; justify-content: center; padding: 0 var(--space-4);
  border: 1px solid var(--color-border); border-radius: var(--radius); background: var(--color-surface);
  color: var(--color-text); font: inherit; font-weight: 600; text-decoration: none; cursor: pointer; }
.button:hover { border-color: var(--color-primary); color: var(--color-primary); }
.button--primary { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-primary-contrast); }
.button--primary:hover { color: var(--color-primary-contrast); filter: brightness(1.1); }

.home-content { display: grid; gap: clamp(var(--space-8), 5vw, 3.5rem); padding-block: clamp(var(--space-8), 5vw, 3.5rem); }
.home-section { min-width: 0; }
.home-section__heading { display: flex; justify-content: space-between; align-items: end; flex-wrap: wrap;
  gap: var(--space-2) var(--space-4); margin-bottom: var(--space-4); padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border); }
.home-section__heading h2 { margin: 0; }
.home-section__heading p { margin: var(--space-1) 0 0; color: var(--color-muted); }
.home-section__heading > a { font-weight: 600; }
.resume-card { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: var(--space-4);
  padding: var(--space-6); border: 1px solid var(--color-border); border-left: 4px solid var(--color-primary);
  border-radius: var(--radius); background: var(--color-surface); }
.resume-card h2 { margin: 0; font-size: 1.25rem; }
.resume-card p { margin: var(--space-1) 0 0; color: var(--color-muted); }
.category-grid { display: grid; grid-template-columns: 1fr; gap: var(--space-3); margin: 0; padding: 0; list-style: none; }
.category-grid a { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-4);
  padding: var(--space-4) var(--space-6); border: 1px solid var(--color-border); border-radius: var(--radius);
  background: var(--color-surface); color: var(--color-text); text-decoration: none; }
.category-grid a:hover { border-color: var(--color-primary); }
.category-grid__name { font-size: 1.1rem; font-weight: 650; }
.category-grid__count { color: var(--color-muted); font-variant-numeric: tabular-nums; }
.home-error { padding: var(--space-4); border: 1px solid var(--color-danger); border-radius: var(--radius); }
@media (min-width: 40em) {
  .category-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (min-width: 56rem) {
  .hero__inner { grid-template-columns: minmax(0, 1fr) minmax(18rem, 24rem); align-items: center; gap: var(--space-8) 4rem; }
}
</style>
