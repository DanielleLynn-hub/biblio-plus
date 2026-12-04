<script setup>
import { ref, reactive, computed, watch, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBooks } from '@/composables/useBooks'
import { useDebounce } from '@/composables/useDebounce'
import {
  SORT_OPTIONS, AVAILABILITY_OPTIONS, PERIOD_OPTIONS,
  filterBooks, sortBooks, categoryCounts, criteriaFromQuery, criteriaToQuery,
} from '@/composables/useCatalogue'
import { useFavoritesStore } from '@/stores/favorites'
import BookList from '@/components/BookList.vue'
import BookListSkeleton from '@/components/BookListSkeleton.vue'
import BaseButton from '@/components/BaseButton.vue'
import OpenLibraryResults from '@/components/OpenLibraryResults.vue'

const PER_PAGE = 8
const { books, loading, error, load } = useBooks()
const favorites = useFavoritesStore()
const route = useRoute()
const router = useRouter()
onMounted(load)

// Une seule source de vérité : les critères, initialisés depuis l'URL (lien partageable).
const criteria = reactive(criteriaFromQuery(route.query))
const rawQuery = ref(criteria.q)
const query = useDebounce(rawQuery, 300)
const filtersOpen = ref(false)
const resultsTop = ref(null)

/** Toute modification d'un critère ramène à la page 1, sauf un changement de page explicite. */
function update(patch) {
  Object.assign(criteria, { page: 1 }, patch)
}
watch(query, (value) => update({ q: value }))

// Critères → URL (replace : pas d'entrée d'historique à chaque frappe)
const sameQuery = (a, b) => JSON.stringify(a) === JSON.stringify(b)
watch(() => criteriaToQuery(criteria), (next) => {
  if (!sameQuery(next, criteriaToQuery(criteriaFromQuery(route.query)))) router.replace({ query: next })
})
// URL → critères (lien « Roman » de l'accueil, boutons Précédent / Suivant du navigateur)
watch(() => route.query, (value) => {
  const next = criteriaFromQuery(value)
  if (sameQuery(criteriaToQuery(next), criteriaToQuery(criteria))) return
  Object.assign(criteria, next)
  if (next.q !== rawQuery.value) rawQuery.value = next.q
})

const categories = computed(() => categoryCounts(books.value, criteria))
const filtered = computed(() => sortBooks(filterBooks(books.value, criteria), criteria.sort, criteria.q))
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)))
const currentPage = computed(() => Math.min(criteria.page, pageCount.value))
const visible = computed(() =>
  filtered.value.slice((currentPage.value - 1) * PER_PAGE, currentPage.value * PER_PAGE))
const rangeLabel = computed(() => {
  if (!filtered.value.length) return ''
  const first = (currentPage.value - 1) * PER_PAGE + 1
  return `${first}–${first + visible.value.length - 1}`
})

const labelOf = (options, value) => options.find((option) => option.value === value)?.label
const activeFilters = computed(() => [
  criteria.q && { key: 'q', label: `« ${criteria.q} »` },
  criteria.category && { key: 'category', label: criteria.category },
  criteria.availability && { key: 'availability', label: labelOf(AVAILABILITY_OPTIONS, criteria.availability) },
  criteria.period && { key: 'period', label: labelOf(PERIOD_OPTIONS, criteria.period) },
].filter(Boolean))
const panelFilterCount = computed(() => [criteria.availability, criteria.period].filter(Boolean).length)

function removeFilter(key) {
  if (key === 'q') rawQuery.value = ''
  update({ [key]: '' })
}
function clearAll() {
  rawQuery.value = ''
  update({ q: '', category: '', availability: '', period: '' })
}
async function goToPage(page) {
  update({ page })
  await nextTick()
  const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  resultsTop.value?.scrollIntoView?.({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
}
</script>

<template>
  <div class="page catalogue">
    <header class="catalogue__intro">
      <p class="catalogue__eyebrow">Trouvez votre prochaine lecture</p>
      <h1>Le catalogue</h1>
      <p>Recherchez, filtrez et classez l’ensemble des ouvrages de la bibliothèque.</p>
    </header>

    <section class="toolbar" aria-label="Rechercher et filtrer le catalogue">
      <div class="toolbar__main">
        <div class="toolbar__search">
          <label for="search" class="sr-only">Rechercher par titre ou auteur</label>
          <svg class="toolbar__search-icon" aria-hidden="true" viewBox="0 0 20 20" fill="none">
            <circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="1.8" />
            <path d="m13.5 13.5 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
          <input id="search" v-model="rawQuery" type="search" autocomplete="off"
            placeholder="Rechercher un titre ou un auteur" />
          <button v-if="rawQuery" class="toolbar__clear" type="button" aria-label="Effacer la recherche"
            @click="removeFilter('q')">×</button>
        </div>

        <div class="toolbar__sort">
          <label for="sort">Trier par</label>
          <select id="sort" :value="criteria.sort" @change="update({ sort: $event.target.value })">
            <option v-for="option in SORT_OPTIONS" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </div>

        <button class="toolbar__filters-toggle" type="button" aria-controls="catalogue-filters"
          :aria-expanded="filtersOpen" @click="filtersOpen = !filtersOpen">
          Filtres<span v-if="panelFilterCount" class="toolbar__count">{{ panelFilterCount }}</span>
        </button>
      </div>

      <div class="toolbar__categories" role="group" aria-label="Catégorie">
        <button type="button" class="chip" :aria-pressed="!criteria.category" @click="update({ category: '' })">
          Toutes
        </button>
        <button v-for="item in categories" :key="item.name" type="button" class="chip"
          :aria-pressed="criteria.category === item.name" :disabled="!item.count && criteria.category !== item.name"
          @click="update({ category: criteria.category === item.name ? '' : item.name })">
          {{ item.name }} <span class="chip__count">{{ item.count }}</span>
        </button>
      </div>

      <div id="catalogue-filters" class="toolbar__filters" :class="{ 'is-open': filtersOpen }">
        <fieldset class="segmented">
          <legend>Disponibilité</legend>
          <div class="segmented__options">
            <label v-for="option in AVAILABILITY_OPTIONS" :key="option.value"
              :class="{ 'is-active': criteria.availability === option.value }">
              <input type="radio" name="availability" :value="option.value"
                :checked="criteria.availability === option.value"
                @change="update({ availability: option.value })" />
              {{ option.label }}
            </label>
          </div>
        </fieldset>
        <div class="toolbar__period">
          <label for="period">Époque de parution</label>
          <select id="period" :value="criteria.period" @change="update({ period: $event.target.value })">
            <option v-for="option in PERIOD_OPTIONS" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </div>
      </div>
    </section>

    <div ref="resultsTop" class="results-bar">
      <p class="results-bar__count" role="status">
        <template v-if="loading">Chargement du catalogue…</template>
        <template v-else>
          <strong>{{ filtered.length }}</strong> {{ filtered.length > 1 ? 'résultats' : 'résultat' }}
          <span v-if="filtered.length !== books.length"> sur {{ books.length }}</span>
          <span v-if="pageCount > 1" class="results-bar__range"> · affichés {{ rangeLabel }}</span>
        </template>
      </p>
      <div class="results-bar__view" role="group" aria-label="Affichage">
        <button type="button" :aria-pressed="criteria.view === 'grille'" aria-label="Affichage en grille"
          title="Grille" @click="update({ view: 'grille', page: criteria.page })">
          <svg aria-hidden="true" viewBox="0 0 20 20"><path fill="currentColor"
            d="M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z" /></svg>
        </button>
        <button type="button" :aria-pressed="criteria.view === 'liste'" aria-label="Affichage en liste"
          title="Liste" @click="update({ view: 'liste', page: criteria.page })">
          <svg aria-hidden="true" viewBox="0 0 20 20"><path fill="currentColor"
            d="M3 4h4v4H3zM9 5h8v2H9zM3 12h4v4H3zM9 13h8v2H9z" /></svg>
        </button>
      </div>
    </div>

    <ul v-if="activeFilters.length" class="active-filters" aria-label="Filtres actifs">
      <li v-for="filter in activeFilters" :key="filter.key">
        <button type="button" :aria-label="'Retirer le filtre ' + filter.label" @click="removeFilter(filter.key)">
          {{ filter.label }} <span aria-hidden="true">×</span>
        </button>
      </li>
      <li><button type="button" class="active-filters__clear" @click="clearAll">Tout effacer</button></li>
    </ul>

    <BookListSkeleton v-if="loading" />
    <div v-else-if="error" class="catalogue__state" role="alert">
      <p>Le catalogue n’a pas pu être chargé : {{ error }}</p>
      <BaseButton @click="load">Réessayer</BaseButton>
    </div>
    <div v-else-if="!filtered.length" class="catalogue__state">
      <h2>Aucun livre ne correspond à ces critères</h2>
      <p>Essayez une orthographe différente, une autre catégorie ou retirez un filtre.</p>
      <BaseButton variant="ghost" @click="clearAll">Effacer les filtres</BaseButton>
    </div>
    <template v-else>
      <h2 class="sr-only">Résultats</h2>
      <BookList :books="visible" :favorites="favorites.ids" :layout="criteria.view === 'liste' ? 'list' : 'grid'"
        @toggle-favorite="favorites.toggle" />
      <nav v-if="pageCount > 1" class="pagination" aria-label="Pagination">
        <button type="button" class="pagination__step" :disabled="currentPage === 1"
          @click="goToPage(currentPage - 1)">← Précédent</button>
        <ol>
          <li v-for="n in pageCount" :key="n">
            <button type="button" :aria-current="n === currentPage ? 'page' : undefined"
              :aria-label="'Page ' + n" @click="goToPage(n)">{{ n }}</button>
          </li>
        </ol>
        <button type="button" class="pagination__step" :disabled="currentPage === pageCount"
          @click="goToPage(currentPage + 1)">Suivant →</button>
      </nav>
    </template>

    <OpenLibraryResults :query="criteria.q" />
  </div>
</template>

<style scoped>
.catalogue__intro { margin-bottom: var(--space-6); }
.catalogue__eyebrow { margin-bottom: var(--space-2); color: var(--color-primary);
  font-size: .75rem; font-weight: 800; letter-spacing: .13em; text-transform: uppercase; }
.catalogue__intro h1 { margin: 0; }
.catalogue__intro > p:last-child { max-width: 42rem; color: var(--color-muted); }

/* Barre d'outils */
.toolbar { display: grid; gap: var(--space-4); margin-bottom: var(--space-6); padding: var(--space-4);
  border: 1px solid var(--color-border); border-radius: 1rem; background: var(--color-surface); box-shadow: var(--shadow); }
.toolbar__main { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-3); align-items: end; }
.toolbar__search { position: relative; grid-column: 1 / -1; }
.toolbar__search input { width: 100%; min-height: 48px; padding: 0 3rem 0 2.75rem; font: inherit;
  border: 1px solid var(--color-border); border-radius: .75rem; background: var(--color-bg); color: var(--color-text); }
.toolbar__search input:focus { border-color: var(--color-primary); }
.toolbar__search input::-webkit-search-cancel-button { display: none; }
.toolbar__search-icon { position: absolute; top: 50%; left: .9rem; width: 1.15rem; height: 1.15rem;
  transform: translateY(-50%); color: var(--color-muted); pointer-events: none; }
.toolbar__clear { position: absolute; top: 50%; right: .25rem; width: 44px; height: 44px; transform: translateY(-50%);
  border: 0; border-radius: 50%; background: transparent; color: var(--color-muted); font-size: 1.4rem; cursor: pointer; }
.toolbar__clear:hover { color: var(--color-text); }
.toolbar__sort, .toolbar__period { display: grid; gap: var(--space-1); min-width: 0; }
.toolbar__sort label, .toolbar__period label, .segmented legend { color: var(--color-muted);
  font-size: .78rem; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; }
.toolbar select { width: 100%; min-width: 0; min-height: 44px; padding: 0 var(--space-3); font: inherit; border: 1px solid var(--color-border);
  border-radius: .65rem; background: var(--color-surface); color: var(--color-text); }
.toolbar__filters-toggle { display: inline-flex; min-height: 44px; align-items: center; gap: var(--space-2);
  padding: 0 var(--space-4); border: 1px solid var(--color-border); border-radius: .65rem;
  background: var(--color-surface); color: var(--color-text); font: inherit; font-weight: 700; cursor: pointer; }
.toolbar__filters-toggle[aria-expanded='true'] { border-color: var(--color-primary); color: var(--color-primary); }
.toolbar__count { display: inline-grid; min-width: 1.35rem; height: 1.35rem; place-items: center; border-radius: 999px;
  background: var(--color-primary); color: var(--color-primary-contrast); font-size: .72rem; }

.toolbar__categories { display: flex; gap: var(--space-2); overflow-x: auto; padding-bottom: 2px;
  scrollbar-width: thin; }
.chip { display: inline-flex; flex: 0 0 auto; min-height: 40px; align-items: center; gap: var(--space-2);
  padding: 0 var(--space-4); border: 1px solid var(--color-border); border-radius: 999px;
  background: var(--color-surface); color: var(--color-text); font: inherit; font-size: .9rem; cursor: pointer;
  transition: background .15s ease, border-color .15s ease, color .15s ease; }
.chip:hover:not(:disabled) { border-color: var(--color-primary); }
.chip[aria-pressed='true'] { border-color: var(--color-primary); background: var(--color-primary);
  color: var(--color-primary-contrast); }
.chip:disabled { opacity: .45; cursor: not-allowed; }
.chip__count { min-width: 1.4rem; padding: 0 .35rem; border-radius: 999px; background: var(--color-tint);
  color: var(--color-muted); font-size: .75rem; font-weight: 700; text-align: center; }
.chip[aria-pressed='true'] .chip__count { background: rgba(255, 255, 255, .2); color: inherit; }

.toolbar__filters { display: none; gap: var(--space-4); padding-top: var(--space-4); border-top: 1px solid var(--color-border); }
.toolbar__filters.is-open { display: grid; }
.segmented { min-width: 0; margin: 0; padding: 0; border: 0; }
.segmented legend { margin-bottom: var(--space-1); padding: 0; }
.segmented__options { display: inline-flex; max-width: 100%; padding: 3px; border: 1px solid var(--color-border);
  border-radius: .75rem; background: var(--color-bg); }
.segmented__options label { position: relative; display: inline-flex; min-height: 38px; align-items: center;
  padding: 0 var(--space-4); border-radius: .55rem; color: var(--color-muted); font-size: .9rem; font-weight: 700; cursor: pointer; }
.segmented__options label.is-active { background: var(--color-surface); color: var(--color-text); box-shadow: var(--shadow); }
.segmented__options input { position: absolute; opacity: 0; pointer-events: none; }
.segmented__options label:has(input:focus-visible) { outline: 3px solid var(--color-primary); outline-offset: 1px; }

/* Résultats */
.results-bar { display: flex; justify-content: space-between; align-items: center; gap: var(--space-4);
  margin-bottom: var(--space-3); scroll-margin-top: 6rem; }
.results-bar__count { margin: 0; color: var(--color-muted); }
.results-bar__count strong { color: var(--color-text); font-size: 1.1rem; }
.results-bar__view { display: inline-flex; padding: 3px; border: 1px solid var(--color-border); border-radius: .7rem;
  background: var(--color-surface); }
.results-bar__view button { display: grid; width: 40px; height: 38px; place-items: center; border: 0; border-radius: .5rem;
  background: transparent; color: var(--color-muted); cursor: pointer; }
.results-bar__view button[aria-pressed='true'] { background: var(--color-primary); color: var(--color-primary-contrast); }
.results-bar__view svg { width: 1.1rem; height: 1.1rem; }

.active-filters { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: 0 0 var(--space-4); padding: 0; list-style: none; }
.active-filters button { display: inline-flex; min-height: 36px; align-items: center; gap: var(--space-2);
  padding: 0 var(--space-3); border: 1px solid var(--color-border); border-radius: 999px;
  background: var(--color-tint); color: var(--color-text); font: inherit; font-size: .85rem; cursor: pointer; }
.active-filters button:hover { border-color: var(--color-primary); }
.active-filters__clear.active-filters__clear { border-color: transparent; background: transparent;
  color: var(--color-primary); font-weight: 700; text-decoration: underline; }

.catalogue__state { padding: var(--space-8) var(--space-6); border: 1px dashed var(--color-border);
  border-radius: 1rem; text-align: center; }
.catalogue__state h2 { margin-top: 0; font-size: 1.4rem; }
.catalogue__state p { color: var(--color-muted); }

.pagination { display: flex; flex-wrap: wrap; justify-content: center; align-items: center;
  gap: var(--space-2); margin-top: var(--space-8); }
.pagination ol { display: flex; gap: var(--space-1); margin: 0; padding: 0; list-style: none; }
.pagination button { min-width: 44px; min-height: 44px; padding: 0 var(--space-3); border: 1px solid var(--color-border);
  border-radius: .65rem; background: var(--color-surface); color: var(--color-text); font: inherit; font-weight: 700; cursor: pointer; }
.pagination button:hover:not(:disabled) { border-color: var(--color-primary); }
.pagination button[aria-current='page'] { border-color: var(--color-primary); background: var(--color-primary);
  color: var(--color-primary-contrast); }
.pagination button:disabled { opacity: .45; cursor: not-allowed; }

@media (min-width: 48rem) {
  .toolbar { padding: var(--space-6); }
  .toolbar__main { grid-template-columns: minmax(0, 1fr) minmax(14rem, 17rem); }
  .toolbar__search { grid-column: auto; }
  .toolbar__filters-toggle { display: none; }
  .toolbar__filters, .toolbar__filters.is-open { display: flex; flex-wrap: wrap; align-items: end;
    justify-content: space-between; }
  .toolbar__period { min-width: 14rem; }
  .toolbar__categories { flex-wrap: wrap; overflow: visible; }
}
@media (prefers-reduced-motion: reduce) {
  .chip { transition: none; }
}
</style>
