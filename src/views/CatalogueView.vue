<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useBooks } from '@/composables/useBooks'
import { useFavoritesStore } from '@/stores/favorites'
import BookList from '@/components/BookList.vue'
import BookListSkeleton from '@/components/BookListSkeleton.vue'
import BaseButton from '@/components/BaseButton.vue'
import OpenLibraryResults from '@/components/OpenLibraryResults.vue'
import { useDebounce } from '@/composables/useDebounce'
import { useRoute } from 'vue-router'

const { books, loading, error, load } = useBooks()
onMounted(load)
const route = useRoute()

const rawQuery = ref('')
const query = useDebounce(rawQuery, 300)
const category = ref(typeof route.query.category === 'string' ? route.query.category : '')
const sort = ref('title')
const page = ref(1)
const favorites = useFavoritesStore()
const PER_PAGE = 8

const categories = computed(() => [...new Set(books.value.map((b) => b.category))])

const filtered = computed(() =>
  books.value
    .filter((b) => !category.value || b.category === category.value)
    .filter((b) =>
      (b.title + ' ' + b.author).toLowerCase().includes(query.value.trim().toLowerCase()),
    )
    .sort((a, b) => (a[sort.value] > b[sort.value] ? 1 : -1)),
)
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)))
const visible = computed(() =>
  filtered.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE),
)

watch([query, category, sort], () => (page.value = 1))
watch(() => route.query.category, (value) => {
  category.value = typeof value === 'string' ? value : ''
})
</script>

<template>
  <div class="page">
    <header class="catalogue__intro">
      <p class="catalogue__eyebrow">Trouvez votre prochaine lecture</p>
      <h1>Le catalogue</h1>
      <p>Des romans aux grands essais, parcourez une sélection pour chaque envie.</p>
    </header>

    <section class="catalogue__toolbar" aria-label="Filtrer le catalogue">
      <div class="catalogue__controls">
        <div class="field">
          <label for="search">Titre ou auteur</label>
          <input id="search" v-model="rawQuery" type="search" placeholder="Ex. Victor Hugo" />
        </div>
        <div class="field">
          <label for="category">Univers</label>
          <select id="category" v-model="category">
            <option value="">Tous les univers</option>
            <option v-for="c in categories" :key="c">{{ c }}</option>
          </select>
        </div>
        <div class="field">
          <label for="sort">Classer par</label>
          <select id="sort" v-model="sort">
            <option value="title">Titre</option>
            <option value="author">Auteur</option>
            <option value="year">Année</option>
          </select>
        </div>
      </div>
      <p class="catalogue__availability">
        Les statuts de disponibilité sont indicatifs et ne sont pas synchronisés avec une bibliothèque.
      </p>
    </section>

    <BookListSkeleton v-if="loading" />
    <div v-else-if="error" role="alert">
      <p>{{ error }}</p>
      <BaseButton @click="load">Réessayer</BaseButton>
    </div>
    <p v-else-if="!filtered.length" role="status">Aucun résultat.</p>
    <template v-else>
      <h2 class="sr-only">Résultats</h2>
      <BookList :books="visible" :favorites="favorites.ids" @toggle-favorite="favorites.toggle" />
      <nav class="catalogue__pagination" aria-label="Pagination">
        <BaseButton variant="ghost" :disabled="page === 1" @click="page--">Précédent</BaseButton>
        <span>Page {{ page }} / {{ pageCount }}</span>
        <BaseButton variant="ghost" :disabled="page === pageCount" @click="page++">Suivant</BaseButton>
      </nav>
    </template>

    <OpenLibraryResults :query="query" />
  </div>
</template>

<style scoped>
.catalogue__intro { margin-bottom: var(--space-6); }
.catalogue__eyebrow { margin-bottom: var(--space-2); color: var(--color-primary);
  font-size: .75rem; font-weight: 800; letter-spacing: .13em; text-transform: uppercase; }
.catalogue__intro h1 { margin: 0; }
.catalogue__intro > p:last-child { max-width: 42rem; color: var(--color-muted); }
.catalogue__toolbar { margin-bottom: var(--space-8); padding: var(--space-4) var(--space-6);
  border: 1px solid var(--color-border); border-radius: 1rem; background: var(--color-surface); box-shadow: var(--shadow); }
.catalogue__controls { display: grid; grid-template-columns: minmax(0, 2fr) minmax(10rem, 1fr) minmax(10rem, 1fr);
  align-items: end; gap: var(--space-4); }
.catalogue__controls .field { margin-bottom: 0; }
.catalogue__controls input, .catalogue__controls select { min-height: 46px; }
.catalogue__availability { margin: var(--space-3) 0 0; color: var(--color-muted); font-size: .8rem; }
.catalogue__pagination { display: flex; justify-content: center; align-items: center;
  flex-wrap: wrap; gap: var(--space-4); margin-top: var(--space-8); }
@media (max-width: 48rem) {
  .catalogue__controls { grid-template-columns: 1fr; gap: 0; }
  .catalogue__toolbar { padding: var(--space-4); }
}
</style>
