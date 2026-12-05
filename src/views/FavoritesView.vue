<script setup>
// Mes favoris : les livres marqués d'une étoile, distincts du suivi de lecture de « Ma bibliothèque ».
import { computed, onMounted, ref } from 'vue'
import { useBooks } from '@/composables/useBooks'
import { useFavoritesStore } from '@/stores/favorites'
import BookList from '@/components/BookList.vue'
import BookListSkeleton from '@/components/BookListSkeleton.vue'
import BookShelf from '@/components/BookShelf.vue'
import BaseIcon from '@/components/BaseIcon.vue'

const { books, loading, error, load } = useBooks()
const favorites = useFavoritesStore()
onMounted(load)

const SORTS = [
  { value: 'recent', label: 'Ajoutés récemment' },
  { value: 'title', label: 'Titre' },
  { value: 'author', label: 'Auteur' },
]
const sort = ref('recent')
const onlyAvailable = ref(false)

const favoriteBooks = computed(() => {
  const byId = new Map(books.value.map((book) => [book.id, book]))
  // Le magasin garde l'ordre d'ajout : on l'inverse pour voir le dernier favori en premier
  let list = [...favorites.ids].reverse().map((id) => byId.get(id)).filter(Boolean)
  if (onlyAvailable.value) list = list.filter((book) => book.available)
  if (sort.value !== 'recent') list = [...list].sort((a, b) => a[sort.value].localeCompare(b[sort.value], 'fr'))
  return list
})
const availableCount = computed(() => books.value.filter((book) => favorites.has(book.id) && book.available).length)
const stackCovers = computed(() => favoriteBooks.value.slice(0, 3))
const suggestions = computed(() => books.value.filter((book) => !favorites.has(book.id)).slice(0, 10))
</script>

<template>
  <section class="fav-hero" aria-labelledby="fav-title">
    <div class="fav-hero__text">
      <p class="eyebrow"><BaseIcon name="star" :size="14" filled /> Vos coups de cœur</p>
      <h1 id="fav-title">Mes favoris</h1>
      <p v-if="favorites.count" class="fav-hero__lead">
        Les livres qui vous ont fait signe, gardés à portée de main pour votre prochaine visite.
      </p>
      <p v-else class="fav-hero__lead">
        Un titre vous intrigue ? Touchez son étoile : il vous attendra ici, prêt à être emprunté ou lu.
      </p>
      <dl v-if="favorites.count" class="fav-hero__stats">
        <div><dt>Favoris</dt><dd>{{ favorites.count }}</dd></div>
        <div><dt>En rayon aujourd’hui</dt><dd>{{ availableCount }}</dd></div>
      </dl>
    </div>
    <div v-if="stackCovers.length" class="fav-hero__stack" aria-hidden="true">
      <img v-for="book in stackCovers" :key="book.id" :src="book.cover" alt="" width="200" height="300" />
    </div>
  </section>

  <div class="page favorites">
    <BookListSkeleton v-if="loading" :count="4" />
    <div v-else-if="error" role="alert" class="favorites__error">
      <p>Impossible de charger vos favoris : {{ error }}</p>
      <button type="button" class="pill pill--outline" @click="load">Réessayer</button>
    </div>

    <template v-else-if="favorites.count">
      <div class="toolbar">
        <div class="toolbar__sort" role="group" aria-label="Trier les favoris">
          <button v-for="option in SORTS" :key="option.value" type="button" class="chip"
            :aria-pressed="sort === option.value" @click="sort = option.value">{{ option.label }}</button>
        </div>
        <label class="toolbar__switch">
          <input v-model="onlyAvailable" type="checkbox" />
          <span class="toolbar__track" aria-hidden="true"></span>
          En rayon seulement
        </label>
      </div>
      <h2 class="sr-only">Livres favoris</h2>
      <BookList v-if="favoriteBooks.length" :books="favoriteBooks" :favorites="favorites.ids" @toggle-favorite="favorites.toggle" />
      <p v-else class="favorites__none" role="status">
        Aucun de vos favoris n’est en rayon pour le moment. Revenez bientôt, les retours arrivent chaque jour.
      </p>
    </template>

    <div v-else class="empty" role="status">
      <span class="empty__icon" aria-hidden="true"><BaseIcon name="star" :size="34" /></span>
      <h2>Votre étagère de cœur est encore vide</h2>
      <p>Parcourez le catalogue et touchez l’étoile des livres qui vous plaisent.</p>
      <RouterLink to="/catalogue" class="pill pill--hot">Explorer le catalogue</RouterLink>
    </div>

    <BookShelf v-if="!loading && suggestions.length" :title="favorites.count ? 'Vous aimerez peut-être aussi' : 'Pour bien commencer'"
      :books="suggestions" :favorites="favorites.ids" link="/catalogue" link-label="Tout le catalogue"
      @toggle-favorite="favorites.toggle" />
  </div>
</template>

<style scoped>
.fav-hero { position: relative; display: grid; gap: var(--space-8); align-items: center; overflow: hidden;
  padding: clamp(2.5rem, 6vw, 4.5rem) var(--gutter);
  background: radial-gradient(120% 140% at 100% 0%, var(--color-hot-bg), transparent 60%), var(--color-band); }
.fav-hero h1 { margin: 0 0 var(--space-3); font-size: clamp(2.4rem, 4vw + 1rem, 4rem); }
.fav-hero__lead { max-width: 34rem; margin: 0; color: var(--color-muted); font-size: 1.1rem; }
.fav-hero__stats { display: flex; gap: var(--space-8); margin: var(--space-6) 0 0; }
.fav-hero__stats dt { color: var(--color-muted); font-size: .85rem; font-weight: 600; }
.fav-hero__stats dd { margin: 0; font-size: 2rem; font-weight: 850; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.fav-hero__stack { display: none; }

.favorites { display: grid; gap: var(--space-8); }
.toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-4); }
.toolbar__sort { display: flex; flex-wrap: wrap; gap: var(--space-2); }
.chip { min-height: 40px; padding: 0 var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-pill);
  background: var(--color-surface); color: var(--color-text); font: inherit; font-size: .9rem; font-weight: 600; cursor: pointer; }
.chip:hover { border-color: var(--color-text); }
.chip[aria-pressed='true'] { border-color: var(--color-text); background: var(--color-text); color: var(--color-bg); }
.toolbar__switch { position: relative; display: inline-flex; align-items: center; gap: var(--space-3); min-height: 44px;
  font-weight: 600; cursor: pointer; }
.toolbar__switch input { position: absolute; opacity: 0; width: 44px; height: 26px; margin: 0; cursor: pointer; }
.toolbar__track { position: relative; width: 44px; height: 26px; border-radius: 999px; background: var(--color-border);
  transition: background .2s ease; }
.toolbar__track::after { content: ""; position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%;
  background: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, .3); transition: transform .2s ease; }
.toolbar__switch input:checked + .toolbar__track { background: var(--color-hot); }
.toolbar__switch input:checked + .toolbar__track::after { transform: translateX(18px); }
.toolbar__switch input:focus-visible + .toolbar__track { outline: 3px solid var(--color-primary); outline-offset: 2px; }
.favorites__none, .favorites__error { padding: var(--space-6); border-radius: var(--radius-lg); background: var(--color-band); }

.empty { display: grid; justify-items: center; gap: var(--space-3); padding: clamp(2rem, 6vw, 4rem) var(--space-4);
  border: 2px dashed var(--color-border); border-radius: var(--radius-lg); text-align: center; }
.empty__icon { display: grid; width: 72px; height: 72px; place-items: center; border-radius: 50%;
  background: var(--color-hot-bg); color: var(--color-hot); }
.empty h2, .empty p { margin: 0; }
.empty p { max-width: 28rem; color: var(--color-muted); }

@media (min-width: 48rem) {
  .fav-hero { grid-template-columns: minmax(0, 1fr) 18rem; }
  .fav-hero__stack { position: relative; display: block; height: 15rem; }
  .fav-hero__stack img { position: absolute; top: 50%; left: 50%; width: 8.5rem; height: auto; border-radius: 6px;
    box-shadow: 0 18px 36px -12px rgba(0, 0, 0, .45); }
  .fav-hero__stack img:nth-child(1) { z-index: 3; transform: translate(-50%, -50%); }
  .fav-hero__stack img:nth-child(2) { z-index: 2; transform: translate(-95%, -46%) rotate(-9deg); }
  .fav-hero__stack img:nth-child(3) { z-index: 1; transform: translate(-5%, -46%) rotate(9deg); }
}
@media (prefers-reduced-motion: reduce) {
  .toolbar__track, .toolbar__track::after { transition: none; }
}
</style>
