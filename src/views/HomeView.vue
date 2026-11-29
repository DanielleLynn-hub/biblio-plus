<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useBooks } from '@/composables/useBooks'
import { useFavoritesStore } from '@/stores/favorites'
import { readingProgressKey } from '@/data/bookContent'
import SearchBar from '@/components/SearchBar.vue'
import BookList from '@/components/BookList.vue'
import BookListSkeleton from '@/components/BookListSkeleton.vue'
import BookCarousel from '@/components/BookCarousel.vue'

const { books, loading, error, load } = useBooks()
const query = ref('')
const favorites = useFavoritesStore()
const readingProgress = ref(null)
const resumeBook = computed(() => books.value.find(
  (book) => book.id === readingProgress.value?.bookId,
))
const featured = computed(() =>
  books.value
    .filter((book) => (book.title + ' ' + book.author)
      .toLowerCase().includes(query.value.trim().toLowerCase()))
    .slice(0, 5),
)
const available = computed(() => books.value.filter((book) => book.available).slice(0, 4))
const availableCount = computed(() => books.value.filter((book) => book.available).length)
const categories = computed(() => [...new Set(books.value.map((book) => book.category))])
const categoryCounts = computed(() => categories.value.map((category) => ({
  name: category,
  count: books.value.filter((book) => book.category === category).length,
})))

onMounted(async () => {
  await load()
  try {
    readingProgress.value = JSON.parse(localStorage.getItem(readingProgressKey) || 'null')
  } catch {
    readingProgress.value = null
  }
})
</script>

<template>
  <section class="hero">
    <p class="hero__eyebrow">Bibliothèque municipale</p>
    <h1>Votre prochaine lecture est déjà sur nos rayons.</h1>
    <p>Cherchez un titre ou un auteur, réservez en ligne ou lisez un extrait librement accessible.</p>
    <SearchBar v-model="query" />
    <nav v-if="categories.length" class="hero__genres" aria-label="Explorer par genre">
      <RouterLink
        v-for="category in categories"
        :key="category"
        :to="{ name: 'catalogue', query: { category } }"
      >
        {{ category }}
      </RouterLink>
    </nav>
  </section>

  <div class="page home-content">
    <section v-if="resumeBook" class="resume-card" aria-labelledby="resume-title">
      <div>
        <p class="resume-card__eyebrow">Reprendre ma lecture</p>
        <h2 id="resume-title">{{ resumeBook.title }}</h2>
        <p>{{ resumeBook.author }}<span v-if="readingProgress.locator"> · {{ readingProgress.locator }}</span></p>
      </div>
      <RouterLink class="home-button" :to="{ name: 'reader', params: { id: resumeBook.id } }">
        Continuer
      </RouterLink>
    </section>

    <section class="home-section" aria-labelledby="favorites-title">
      <div class="home-section__heading">
        <div>
          <p class="section-eyebrow">À découvrir</p>
          <h2 id="favorites-title">Coups de cœur</h2>
        </div>
        <RouterLink to="/catalogue">Voir tout le catalogue</RouterLink>
      </div>
      <BookListSkeleton v-if="loading" />
      <div v-else-if="error" role="alert" class="home-error">
        <p>{{ error }}</p>
        <button type="button" @click="load">Réessayer</button>
      </div>
      <p v-else-if="!featured.length" role="status">Aucun livre ne correspond à la recherche.</p>
      <BookCarousel
        v-else
        :items="featured"
        :favorites="favorites.ids"
        :interval="5000"
        @toggle-favorite="favorites.toggle"
      />
    </section>

    <section class="home-section" aria-labelledby="available-title">
      <div class="home-section__heading">
        <div>
          <p class="section-eyebrow">À emprunter</p>
          <h2 id="available-title">Disponibles maintenant</h2>
          <p>{{ availableCount }} livres prêts à être empruntés ou lus.</p>
        </div>
        <RouterLink to="/catalogue">Voir le catalogue</RouterLink>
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
        <div>
          <p class="section-eyebrow">Explorer</p>
          <h2 id="categories-title">Parcourir par genre</h2>
        </div>
      </div>
      <ul class="category-grid">
        <li v-for="category in categoryCounts" :key="category.name">
          <RouterLink :to="{ name: 'catalogue', query: { category: category.name } }">
            <span>{{ category.name }}</span>
            <span>{{ category.count }} livres</span>
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.hero { position: relative; isolation: isolate; padding: clamp(var(--space-8), 8vw, 5rem) var(--gutter);
  color: #fbeaf0; background-color: var(--color-ink); }
.hero::before { content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background: linear-gradient(135deg, transparent 0%, var(--color-ink-soft) 100%); }
.hero__eyebrow, .section-eyebrow, .resume-card__eyebrow { margin: 0 0 var(--space-2);
  color: var(--color-accent); font-weight: 700; letter-spacing: 0.13em; text-transform: uppercase; }
.hero h1 { max-width: 52rem; margin: 0 0 var(--space-2); color: #fff; }
.hero p { max-width: 40rem; }
.hero__genres { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-4); }
.hero__genres a { min-height: 44px; padding: var(--space-2) var(--space-4); border: 1px solid var(--color-lavender);
  border-radius: 999px; color: #fff; text-decoration: none; }
.home-content { display: grid; gap: clamp(var(--space-6), 5vw, var(--space-8)); }
.home-section { min-width: 0; }
.home-section__heading { display: flex; justify-content: space-between; align-items: end;
  flex-wrap: wrap; gap: var(--space-4); margin-bottom: var(--space-4); }
.home-section__heading h2, .resume-card h2 { margin: 0; }
.home-section__heading p { margin: var(--space-1) 0 0; color: var(--color-muted); }
.section-eyebrow { font-size: .8rem; }
.resume-card { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap;
  gap: var(--space-4); padding: var(--space-6); background: var(--color-surface);
  border: 1px solid var(--color-border); border-left: 5px solid var(--color-accent); border-radius: var(--radius); }
.resume-card p:not(.resume-card__eyebrow) { margin-bottom: 0; color: var(--color-muted); }
.home-button { display: inline-flex; min-height: 44px; align-items: center; padding: var(--space-2) var(--space-6);
  border-radius: var(--radius); background: var(--color-primary); color: var(--color-primary-contrast);
  font-weight: 700; text-decoration: none; }
.category-grid { display: grid; grid-template-columns: 1fr; gap: var(--space-4); padding: 0; list-style: none; }
.category-grid a { display: flex; justify-content: space-between; align-items: center; min-height: 5rem;
  padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius);
  background: var(--color-surface); text-decoration: none; }
.category-grid a span:first-child { font-family: var(--font-title); font-size: var(--fs-300); font-weight: 700; }
.category-grid a span:last-child { color: var(--color-muted); }
.home-error { padding: var(--space-4); border: 1px solid var(--color-danger); border-radius: var(--radius); }
@media (min-width: 40em) {
  .category-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (min-width: 64em) {
  .category-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
</style>
