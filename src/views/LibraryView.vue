<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBooks } from '@/composables/useBooks'
import { useFavoritesStore } from '@/stores/favorites'
import { useLibraryStore } from '@/stores/library'
import BookList from '@/components/BookList.vue'
import BookListSkeleton from '@/components/BookListSkeleton.vue'
import BaseButton from '@/components/BaseButton.vue'
import StarRating from '@/components/StarRating.vue'

const { books, loading, error, load } = useBooks()
const favorites = useFavoritesStore()
const library = useLibraryStore()
const route = useRoute()
const router = useRouter()
onMounted(load)

const year = new Date().getFullYear()
const bookById = (id) => books.value.find((book) => book.id === id)
const booksFor = (ids) => ids.map(bookById).filter(Boolean)

// Étagères ; l'étagère ouverte est dans l'URL (?etagere=lus) pour pouvoir la partager ou y revenir
const shelves = computed(() => [
  { key: 'en-cours', label: 'En cours', ids: library.idsByStatus('reading') },
  { key: 'a-lire', label: 'À lire', ids: library.idsByStatus('to-read') },
  { key: 'lus', label: 'Lus', ids: library.idsByStatus('read') },
  { key: 'avis', label: 'Mes avis', ids: library.reviewedIds },
])
const activeKey = computed(() => {
  const asked = route.query.etagere
  return shelves.value.some((shelf) => shelf.key === asked) ? asked : 'en-cours'
})
const active = computed(() => shelves.value.find((shelf) => shelf.key === activeKey.value))
const activeBooks = computed(() => booksFor(active.value.ids))
// Les favoris ont leur propre page : l'ancienne étagère y renvoie
if (route.query.etagere === 'favoris') router.replace({ name: 'favorites' })
function openShelf(key) {
  router.replace({ query: key === 'en-cours' ? {} : { etagere: key } })
}

// Objectif annuel
const readThisYear = computed(() => library.readInYear(year))
const goalPercent = computed(() => Math.min(100, Math.round((readThisYear.value / library.goal) * 100)))
const goalMessage = computed(() => {
  const left = library.goal - readThisYear.value
  if (left <= 0) return 'Objectif atteint, bravo !'
  return `Encore ${left} ${left > 1 ? 'livres' : 'livre'} pour atteindre votre objectif.`
})
const editingGoal = ref(false)
const goalDraft = ref(library.goal)
function saveGoal() {
  library.setGoal(goalDraft.value)
  goalDraft.value = library.goal
  editingGoal.value = false
}

// Graphique : livres terminés sur les 6 derniers mois
const months = computed(() => library.finishedByMonth(6))
const peakCount = computed(() => Math.max(0, ...months.value.map((month) => month.count)))
// Échelle d'au moins 4 livres : un seul livre terminé ne remplit pas tout le graphique
const monthMax = computed(() => Math.max(4, peakCount.value))
const hovered = ref(null)

const tiles = computed(() => [
  { label: 'En cours', value: library.counts.reading },
  { label: 'À lire', value: library.counts['to-read'] },
  { label: 'Lus', value: library.counts.read },
  { label: 'Note moyenne', value: library.averageRating ? library.averageRating.toFixed(1).replace('.', ',') + ' / 5' : '—' },
])
const emptyText = {
  'en-cours': 'Aucune lecture en cours. Ouvrez une œuvre du domaine public pour commencer.',
  'a-lire': 'Votre liste d’envies est vide. Ajoutez des livres depuis leur fiche avec « À lire ».',
  lus: 'Aucun livre terminé pour l’instant.',
  avis: 'Vous n’avez encore noté aucun livre.',
}
</script>

<template>
  <div class="page library">
    <header class="library__head">
      <h1>Ma bibliothèque</h1>
      <p>Votre carnet de lecteur : ce que vous lisez, ce qui vous attend, ce que vous avez aimé.
        Vos coups de cœur ont leur propre page, <RouterLink :to="{ name: 'favorites' }">Mes favoris</RouterLink>.</p>
    </header>

    <section class="overview" aria-label="Bilan de lecture">
      <div class="goal">
        <h2>Objectif {{ year }}</h2>
        <p class="goal__value"><strong>{{ readThisYear }}</strong> sur {{ library.goal }} livres lus</p>
        <div class="goal__bar" role="progressbar" :aria-valuenow="readThisYear" aria-valuemin="0"
          :aria-valuemax="library.goal" :aria-valuetext="`${readThisYear} livres lus sur ${library.goal}`"
          aria-label="Progression vers l’objectif annuel">
          <span :style="{ width: goalPercent + '%' }"></span>
        </div>
        <p class="goal__message">{{ goalMessage }}</p>
        <form v-if="editingGoal" class="goal__form" @submit.prevent="saveGoal">
          <label for="goal-input">Livres à lire en {{ year }}</label>
          <input id="goal-input" v-model.number="goalDraft" type="number" min="1" max="365" inputmode="numeric" />
          <BaseButton type="submit">Enregistrer</BaseButton>
        </form>
        <button v-else type="button" class="link-button" @click="goalDraft = library.goal; editingGoal = true">
          Modifier l’objectif
        </button>
      </div>

      <dl class="tiles">
        <div v-for="tile in tiles" :key="tile.label" class="tile">
          <dt>{{ tile.label }}</dt>
          <dd>{{ tile.value }}</dd>
        </div>
      </dl>

      <figure class="chart">
        <figcaption>Livres terminés par mois</figcaption>
        <div class="chart__plot" aria-hidden="true" @mouseleave="hovered = null">
          <div v-for="month in months" :key="month.key" class="chart__col"
            @mouseenter="hovered = month.key">
            <span v-if="hovered === month.key" class="chart__tip">
              {{ month.fullLabel }} : {{ month.count }} {{ month.count > 1 ? 'livres' : 'livre' }}
            </span>
            <span v-else-if="month.count && month.count === peakCount" class="chart__label">{{ month.count }}</span>
            <span class="chart__bar" :class="{ 'is-empty': !month.count }"
              :style="{ height: month.count ? (month.count / monthMax) * 100 + '%' : '2px' }"></span>
            <span class="chart__month">{{ month.label }}</span>
          </div>
        </div>
        <table class="sr-only">
          <caption>Livres terminés par mois</caption>
          <thead><tr><th scope="col">Mois</th><th scope="col">Livres terminés</th></tr></thead>
          <tbody>
            <tr v-for="month in months" :key="month.key"><td>{{ month.fullLabel }}</td><td>{{ month.count }}</td></tr>
          </tbody>
        </table>
      </figure>
    </section>

    <div class="shelves" role="group" aria-label="Étagères">
      <button v-for="shelf in shelves" :key="shelf.key" type="button" class="shelves__tab"
        :aria-pressed="activeKey === shelf.key" @click="openShelf(shelf.key)">
        {{ shelf.label }} <span class="shelves__count">{{ shelf.ids.length }}</span>
      </button>
    </div>

    <section class="shelf-panel" :aria-label="active.label">
      <BookListSkeleton v-if="loading" :count="4" />
      <div v-else-if="error" role="alert">
        <p>Le catalogue n’a pas pu être chargé : {{ error }}</p>
        <BaseButton @click="load">Réessayer</BaseButton>
      </div>
      <div v-else-if="!activeBooks.length" class="shelf-panel__empty">
        <p>{{ emptyText[activeKey] }}</p>
        <BaseButton to="/catalogue">Parcourir le catalogue</BaseButton>
      </div>

      <ul v-else-if="activeKey === 'en-cours'" class="reading-list">
        <li v-for="book in activeBooks" :key="book.id" class="reading-item">
          <img :src="book.cover" :alt="'Couverture de ' + book.title" width="200" height="300" loading="lazy" />
          <div class="reading-item__body">
            <h2><RouterLink :to="{ name: 'book', params: { id: book.id } }">{{ book.title }}</RouterLink></h2>
            <p>{{ book.author }}</p>
            <div class="reading-item__progress">
              <span class="reading-item__bar" aria-hidden="true">
                <span :style="{ width: library.entry(book.id).progress + '%' }"></span>
              </span>
              <span>{{ library.entry(book.id).progress }} %</span>
            </div>
          </div>
          <BaseButton :to="{ name: 'reader', params: { id: book.id } }">Reprendre</BaseButton>
        </li>
      </ul>

      <ul v-else-if="activeKey === 'avis'" class="review-list">
        <li v-for="book in activeBooks" :key="book.id" class="review-item">
          <img :src="book.cover" :alt="'Couverture de ' + book.title" width="200" height="300" loading="lazy" />
          <div>
            <h2><RouterLink :to="{ name: 'book', params: { id: book.id }, hash: '#avis' }">{{ book.title }}</RouterLink></h2>
            <StarRating :model-value="library.entry(book.id).rating" readonly :size="18" />
            <p v-if="library.entry(book.id).review" class="review-item__text">{{ library.entry(book.id).review }}</p>
          </div>
        </li>
      </ul>

      <BookList v-else :books="activeBooks" :favorites="favorites.ids" @toggle-favorite="favorites.toggle" />
    </section>
  </div>
</template>

<style scoped>
.library__head h1 { margin: 0 0 var(--space-1); }
.library__head p { margin: 0 0 var(--space-6); color: var(--color-muted); }

.overview { display: grid; gap: var(--space-4); margin-bottom: var(--space-8); }
.goal, .chart, .tile { padding: var(--space-6); border-radius: var(--radius-lg); background: var(--color-band); }
.goal h2 { margin: 0 0 var(--space-2); font-size: 1.25rem; }
.goal__value { margin: 0 0 var(--space-3); color: var(--color-muted); }
.goal__value strong { color: var(--color-text); font-size: 2.25rem; font-weight: 700; line-height: 1; margin-right: var(--space-1); }
.goal__bar { height: 10px; overflow: hidden; border-radius: 999px; background: var(--color-tint); }
.goal__bar span { display: block; height: 100%; border-radius: inherit; background: var(--color-chart); transition: width .4s ease; }
.goal__message { margin: var(--space-3) 0 var(--space-1); }
.goal__form { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); margin-top: var(--space-3); }
.goal__form label { width: 100%; font-weight: 600; }
.goal__form input { width: 6rem; min-height: 44px; padding: 0 var(--space-3); border: 1px solid var(--color-border);
  border-radius: var(--radius); background: var(--color-surface); color: var(--color-text); font: inherit; }
.link-button { min-height: 44px; padding: 0; border: 0; background: none; color: var(--color-primary); font: inherit;
  font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }

.tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); margin: 0; }
.tile { padding: var(--space-4); }
.tile dt { color: var(--color-muted); font-size: .9rem; }
.tile dd { margin: var(--space-1) 0 0; font: 600 2rem/1.1 var(--font-title); font-variant-numeric: tabular-nums; }

.chart { margin: 0; }
.chart figcaption { margin-bottom: var(--space-4); font: 600 1.25rem/1.2 var(--font-title); }
.chart__plot { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--space-2); height: 10rem;
  padding-bottom: 1.5rem; border-bottom: 1px solid var(--color-border); }
.chart__col { position: relative; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; }
.chart__bar { display: block; width: min(100%, 2.5rem); border-radius: 4px 4px 0 0; background: var(--color-chart); }
.chart__bar.is-empty { background: var(--color-border); }
.chart__month { position: absolute; bottom: -1.5rem; color: var(--color-muted); font-size: .8rem; }
.chart__label { margin-bottom: var(--space-1); color: var(--color-text); font-size: .85rem; font-weight: 650; }
.chart__tip { position: absolute; bottom: calc(100% + 4px); z-index: 2; padding: var(--space-1) var(--space-2); white-space: nowrap;
  border-radius: 6px; background: var(--color-ink); color: var(--color-on-ink); font-size: .8rem; }
.chart__col:first-child .chart__tip { left: 0; }
.chart__col:last-child .chart__tip { right: 0; }

.shelves { display: flex; gap: var(--space-1); margin-bottom: var(--space-6); overflow-x: auto; border-bottom: 1px solid var(--color-border); }
.shelves__tab { display: inline-flex; flex: 0 0 auto; min-height: 48px; align-items: center; gap: var(--space-2); padding: 0 var(--space-4);
  border: 0; border-bottom: 3px solid transparent; background: none; color: var(--color-muted); font: inherit; font-weight: 600; cursor: pointer; }
.shelves__tab:hover { color: var(--color-text); }
.shelves__tab[aria-pressed='true'] { border-bottom-color: var(--color-primary); color: var(--color-primary); }
.shelves__count { min-width: 1.4rem; padding: 0 .35rem; border-radius: 999px; background: var(--color-tint);
  color: var(--color-muted); font-size: .78rem; text-align: center; font-variant-numeric: tabular-nums; }

.shelf-panel__empty { padding: var(--space-8) var(--space-6); border-radius: var(--radius-lg); background: var(--color-band);
  text-align: center; }
.shelf-panel__empty p { color: var(--color-muted); }

.reading-list, .review-list { display: grid; margin: 0; padding: 0; list-style: none; }
.reading-item, .review-item { display: grid; grid-template-columns: 4.5rem minmax(0, 1fr); gap: var(--space-4) var(--space-6); align-items: center;
  padding: var(--space-6) 0; border-bottom: 1px solid var(--color-border); }
.reading-item img, .review-item img { width: 100%; height: auto; border-radius: 2px; box-shadow: var(--shadow-cover); }
.reading-item h2, .review-item h2 { margin: 0 0 2px; font: 600 1.15rem/1.3 var(--font-book); letter-spacing: 0; }
.reading-item h2 a, .review-item h2 a { color: var(--color-text); text-decoration: none; }
.reading-item h2 a:hover, .review-item h2 a:hover { color: var(--color-primary); text-decoration: underline; }
.reading-item__body p { margin: 0 0 var(--space-2); color: var(--color-muted); }
.reading-item__progress { display: flex; align-items: center; gap: var(--space-3); font-size: .9rem; font-variant-numeric: tabular-nums; }
.reading-item__bar { flex: 1 1 auto; max-width: 18rem; height: 8px; overflow: hidden; border-radius: 999px; background: var(--color-tint); }
.reading-item__bar span { display: block; height: 100%; border-radius: inherit; background: var(--color-chart); }
.reading-item > :last-child { grid-column: 1 / -1; justify-self: start; }
.review-item { align-items: start; }
.review-item__text { margin: var(--space-2) 0 0; white-space: pre-line; }

@media (min-width: 40rem) {
  .tiles { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .reading-item { grid-template-columns: 4.5rem minmax(0, 1fr) auto; }
  .reading-item > :last-child { grid-column: auto; }
}
@media (min-width: 64rem) {
  .overview { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
  .tiles { grid-column: 1 / -1; grid-row: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .goal__bar span { transition: none; }
}
</style>
