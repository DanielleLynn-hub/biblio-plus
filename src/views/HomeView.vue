<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useBooks } from '@/composables/useBooks'
import { useFavoritesStore } from '@/stores/favorites'
import { normalize } from '@/composables/useCatalogue'
import { bookContent, readingProgressKey } from '@/data/bookContent'
import SearchBar from '@/components/SearchBar.vue'
import BookList from '@/components/BookList.vue'
import BookListSkeleton from '@/components/BookListSkeleton.vue'
import BookCarousel from '@/components/BookCarousel.vue'
import BaseIcon from '@/components/BaseIcon.vue'

const { books, loading, error, load } = useBooks()
const query = ref('')
const favorites = useFavoritesStore()
const readingProgress = ref(null)
const spotlight = computed(() => books.value.find((book) => book.id === 2) || books.value[0])
const resumeBook = computed(() => books.value.find(
  (book) => book.id === readingProgress.value?.bookId,
))
const featured = computed(() =>
  books.value
    .filter((book) => normalize(book.title + ' ' + book.author).includes(normalize(query.value)))
    .slice(0, 5),
)
const available = computed(() => books.value.filter((book) => book.available).slice(0, 4))
const availableCount = computed(() => books.value.filter((book) => book.available).length)
const categories = computed(() => [...new Set(books.value.map((book) => book.category))])
const router = useRouter()
const stats = computed(() => [
  { value: books.value.length, label: 'ouvrages au catalogue' },
  { value: categories.value.length, label: 'univers de lecture' },
  { value: availableCount.value, label: 'titres disponibles' },
  { value: Object.keys(bookContent).length, label: 'œuvres intégrales à lire en ligne' },
])
function searchCatalogue(value) {
  const q = value.trim()
  router.push({ name: 'catalogue', query: q ? { q } : {} })
}
const categoryCounts = computed(() => categories.value.map((category) => ({
  name: category,
  count: books.value.filter((book) => book.category === category).length,
})))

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
  <section class="hero">
    <div class="hero__inner">
      <div class="hero__copy">
        <p class="hero__eyebrow"><span aria-hidden="true"></span> Bibliothèque municipale · Biblio+</p>
        <h1>Toute la bibliothèque, à portée de main.</h1>
        <p class="hero__intro">
          Consultez le catalogue, vérifiez la disponibilité des ouvrages et lisez en ligne les œuvres du domaine public.
        </p>
        <SearchBar v-model="query" @search="searchCatalogue" />
        <div class="hero__actions">
          <RouterLink class="hero__cta" to="/catalogue">Explorer le catalogue <BaseIcon name="arrow-right" :size="18" /></RouterLink>
          <span>{{ books.length }} livres à découvrir</span>
        </div>
        <nav v-if="categories.length" class="hero__genres" aria-label="Explorer par genre">
          <RouterLink
            v-for="category in categories"
            :key="category"
            :to="{ name: 'catalogue', query: { category } }"
          >
            {{ category }}
          </RouterLink>
        </nav>
      </div>
      <article v-if="spotlight" class="hero__spotlight">
        <RouterLink class="hero__spotlight-cover" :to="{ name: 'book', params: { id: spotlight.id } }">
          <img :src="spotlight.cover" :alt="'Couverture de ' + spotlight.title" width="200" height="300" />
          <span>À la une</span>
        </RouterLink>
        <div class="hero__spotlight-copy">
          <p>Texte intégral en ligne</p>
          <h2>{{ spotlight.title }}</h2>
          <span>{{ spotlight.author }}</span>
          <RouterLink :to="{ name: 'book', params: { id: spotlight.id } }">
            Voir la fiche <BaseIcon name="arrow-up-right" :size="16" />
          </RouterLink>
        </div>
      </article>
    </div>
  </section>

  <div class="page home-content">
    <ul v-if="books.length" class="stats" aria-label="Biblio+ en chiffres">
      <li v-for="item in stats" :key="item.label">
        <strong>{{ item.value }}</strong>
        <span>{{ item.label }}</span>
      </li>
    </ul>

    <section v-if="resumeBook" class="resume-card" aria-labelledby="resume-title">
      <div>
        <p class="resume-card__eyebrow">Votre lecture reprend ici</p>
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
          <p class="section-eyebrow">La sélection</p>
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
          <p class="section-eyebrow">À feuilleter</p>
          <h2 id="available-title">Disponibles en rayon</h2>
          <p>{{ availableCount }} titres disponibles selon les informations du catalogue.</p>
        </div>
        <RouterLink to="/catalogue">Voir le catalogue</RouterLink>
      </div>
      <BookList
        v-if="!loading && !error && available.length"
        :books="available"
        :favorites="favorites.ids"
        @toggle-favorite="favorites.toggle"
      />
      <p class="availability-note">
        Les disponibilités sont indicatives : Biblio+ n’est pas connecté au système de prêts de la bibliothèque.
      </p>
    </section>

    <section class="home-section" aria-labelledby="categories-title">
      <div class="home-section__heading">
        <div>
          <p class="section-eyebrow">Choisir une ambiance</p>
          <h2 id="categories-title">Parcourir par univers</h2>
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
.hero { position: relative; overflow: hidden; color: var(--color-on-ink);
  background: linear-gradient(120deg, var(--color-ink), var(--color-ink-soft)); }
.hero::after { position: absolute; inset: 0 0 0 54%; pointer-events: none; content: "";
  background: radial-gradient(ellipse at 70% 48%, rgba(210, 138, 75, .16), transparent 62%); }
.hero__inner { position: relative; z-index: 1; display: grid; max-width: 76rem;
  grid-template-columns: minmax(0, 1.12fr) minmax(20rem, .88fr); align-items: center;
  gap: clamp(var(--space-6), 7vw, 5rem); margin-inline: auto; padding: clamp(3rem, 7vw, 6rem) var(--gutter); }
.hero__copy { min-width: 0; }
.hero__eyebrow, .section-eyebrow, .resume-card__eyebrow { margin: 0 0 var(--space-3);
  color: var(--color-accent); font-size: .75rem; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
.hero__eyebrow { display: flex; align-items: center; gap: var(--space-2); }
.hero__eyebrow > span { width: .55rem; height: .55rem; border-radius: 50%; background: var(--color-accent); }
.hero h1 { max-width: 14ch; margin: 0 0 var(--space-4); color: var(--color-on-ink);
  font-size: clamp(2.6rem, 5vw, 4.65rem); line-height: 1.02; letter-spacing: -.045em; }
.hero__intro { max-width: 36rem; margin-bottom: var(--space-6); color: var(--color-on-ink); opacity: .8; font-size: 1.1rem; }
.hero__copy :deep(.search__label) { color: var(--color-on-ink); }
.hero__copy :deep(.search__input) { max-width: 36rem; min-height: 3.25rem; border-color: transparent;
  border-radius: .75rem; background: var(--color-surface); color: var(--color-text); }
.hero__actions { display: flex; align-items: center; flex-wrap: wrap; gap: var(--space-4); margin-top: var(--space-4); }
.hero__actions > span { color: var(--color-on-ink); opacity: .72; font-size: .9rem; }
.hero__cta { display: inline-flex; min-height: 48px; align-items: center; gap: var(--space-3);
  padding: var(--space-2) var(--space-4); border-radius: .75rem; background: var(--color-accent);
  color: var(--color-ink); font-weight: 800; text-decoration: none; }
.hero__cta:hover { filter: brightness(1.08); }
.hero__genres { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-6); }
.hero__genres a { display: inline-flex; min-height: 38px; align-items: center; padding: var(--space-1) var(--space-3);
  border: 1px solid rgba(255,255,255,.25); border-radius: 999px; color: var(--color-on-ink);
  font-size: .83rem; text-decoration: none; }
.hero__genres a:hover { border-color: var(--color-accent); color: var(--color-accent); }
.hero__spotlight { display: grid; grid-template-columns: minmax(9rem, 1fr) minmax(0, 1fr);
  gap: var(--space-4); align-items: center; padding: var(--space-4);
  border: 1px solid rgba(255,255,255,.16); border-radius: 1.2rem;
  background: rgba(255,255,255,.06); backdrop-filter: blur(8px); }
.hero__spotlight-cover { position: relative; display: grid; min-height: 16rem; place-items: center;
  overflow: hidden; border-radius: .8rem; background: var(--color-ink-soft); }
.hero__spotlight-cover img { width: auto; height: auto; max-height: 14rem; max-width: 86%; object-fit: contain;
  border-radius: .2rem; box-shadow: 0 16px 30px rgba(0,0,0,.3); }
.hero__spotlight-cover > span { position: absolute; top: var(--space-2); left: var(--space-2);
  padding: .3rem .6rem; border-radius: 999px; background: var(--color-accent);
  color: var(--color-ink); font-size: .7rem; font-weight: 800; text-transform: uppercase; }
.hero__spotlight-copy > p { margin: 0 0 var(--space-2); color: var(--color-accent);
  font-size: .7rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
.hero__spotlight-copy h2 { margin: 0 0 var(--space-1); color: var(--color-on-ink); font-size: clamp(1.35rem, 2vw, 2rem); }
.hero__spotlight-copy > span { display: block; color: var(--color-on-ink); opacity: .72; font-size: .9rem; }
.hero__spotlight-copy > a { display: inline-flex; min-height: 44px; align-items: center; gap: var(--space-2);
  margin-top: var(--space-4); color: var(--color-on-ink); font-size: .85rem; font-weight: 700; text-decoration: none; }
.hero__spotlight-copy > a:hover { color: var(--color-accent); }
.home-content { display: grid; max-width: 80rem; gap: clamp(var(--space-8), 6vw, 4rem); padding-block: clamp(var(--space-8), 6vw, 4rem); }
.home-section { min-width: 0; }
.home-section__heading { display: flex; justify-content: space-between; align-items: end;
  flex-wrap: wrap; gap: var(--space-4); margin-bottom: var(--space-6); }
.home-section__heading h2, .resume-card h2 { margin: 0; font-size: clamp(1.7rem, 2.5vw, 2.25rem); }
.home-section__heading p:not(.section-eyebrow) { margin: var(--space-2) 0 0; color: var(--color-muted); }
.home-section__heading > a { color: var(--color-primary); font-size: .9rem; font-weight: 700; text-decoration: none; }
.home-section__heading > a:hover { text-decoration: underline; }
.resume-card { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap;
  gap: var(--space-4); padding: clamp(var(--space-4), 4vw, var(--space-6));
  background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 1rem; box-shadow: var(--shadow); }
.resume-card p:not(.resume-card__eyebrow) { margin-bottom: 0; color: var(--color-muted); }
.home-button { display: inline-flex; min-height: 44px; align-items: center; padding: var(--space-2) var(--space-6);
  border-radius: .7rem; background: var(--color-primary); color: var(--color-primary-contrast);
  font-weight: 700; text-decoration: none; }
.category-grid { display: grid; grid-template-columns: 1fr; gap: var(--space-4); padding: 0; list-style: none; }
.category-grid a { display: flex; justify-content: space-between; align-items: center; min-height: 5.5rem;
  padding: var(--space-4) var(--space-6); border: 1px solid var(--color-border); border-radius: 1rem;
  background: var(--color-surface); color: var(--color-text); text-decoration: none; box-shadow: var(--shadow); }
.category-grid a:hover { border-color: var(--color-primary); transform: translateY(-2px); }
.category-grid a span:first-child { font-family: var(--font-title); font-size: var(--fs-300); font-weight: 700; }
.category-grid a span:last-child { color: var(--color-muted); }
.home-error { padding: var(--space-4); border: 1px solid var(--color-danger); border-radius: var(--radius); }
.stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4);
  margin: calc(-1 * clamp(var(--space-8), 6vw, 4rem) - 2rem) 0 0; padding: var(--space-4); list-style: none;
  position: relative; z-index: 2; border: 1px solid var(--color-border); border-radius: 1rem;
  background: var(--color-surface); box-shadow: var(--shadow-hover); }
.stats li { display: grid; gap: var(--space-1); padding: var(--space-2) var(--space-3); }
.stats strong { color: var(--color-primary); font: 700 clamp(1.8rem, 3vw, 2.4rem)/1 var(--font-title); }
.stats span { color: var(--color-muted); font-size: .85rem; }
@media (min-width: 48rem) {
  .stats { grid-template-columns: repeat(4, minmax(0, 1fr)); padding: var(--space-6); }
  .stats li + li { border-left: 1px solid var(--color-border); padding-left: var(--space-6); }
}
.availability-note { margin-top: var(--space-4); color: var(--color-muted); font-size: .82rem; }
@media (min-width: 40em) {
  .category-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (min-width: 64em) {
  .category-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 58rem) {
  .hero__inner { grid-template-columns: minmax(0, 1fr) minmax(16rem, .8fr); gap: var(--space-6); }
}
@media (max-width: 42rem) {
  .hero__inner { grid-template-columns: 1fr; padding-block: var(--space-8); }
  .hero__spotlight { max-width: 32rem; }
}
</style>
