<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBooks } from '@/composables/useBooks'
import { useFavoritesStore } from '@/stores/favorites'
import { useReservationsStore } from '@/stores/reservations'
import { getBookRights } from '@/data/bookContent'
import { callNumber } from '@/composables/useCatalogue'
import BaseModal from '@/components/BaseModal.vue'
import BaseButton from '@/components/BaseButton.vue'
import BookShelf from '@/components/BookShelf.vue'
import BookPreview from '@/components/BookPreview.vue'
import BaseIcon from '@/components/BaseIcon.vue'
import StarRating from '@/components/StarRating.vue'
import ShelfSelector from '@/components/ShelfSelector.vue'
import ShareButton from '@/components/ShareButton.vue'
import { useLibraryStore } from '@/stores/library'

const props = defineProps({ id: { type: String, default: '' } })
const router = useRouter()
const { books, loading, load } = useBooks()
const favorites = useFavoritesStore()
const reservations = useReservationsStore()
const library = useLibraryStore()
const book = computed(() => books.value.find((b) => b.id === Number(props.id)))
const rights = computed(() => book.value ? getBookRights(book.value) : null)
const relatedBooks = computed(() => books.value
  .filter((item) => item.category === book.value?.category && item.id !== book.value?.id)
  .slice(0, 4))
const myEntry = computed(() => book.value ? library.entry(book.value.id) : null)

// Avis du lecteur : note et texte, publiés ensemble ; « Modifier » rouvre le formulaire pré-rempli.
const REVIEW_MAX = 1500
const editingReview = ref(false)
const draftRating = ref(0)
const draftReview = ref('')
const reviewError = ref('')
const hasReview = computed(() => Boolean(myEntry.value?.review || myEntry.value?.rating))
const reviewDate = computed(() => myEntry.value?.reviewedAt || myEntry.value?.updatedAt
  ? new Date(myEntry.value.reviewedAt || myEntry.value.updatedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  : '')

function startReview() {
  draftRating.value = myEntry.value?.rating ?? 0
  draftReview.value = myEntry.value?.review ?? ''
  reviewError.value = ''
  editingReview.value = true
}
function publishReview() {
  if (!draftRating.value && !draftReview.value.trim()) {
    reviewError.value = 'Choisissez une note ou écrivez quelques mots.'
    return
  }
  library.rate(book.value.id, draftRating.value)
  library.saveReview(book.value.id, draftReview.value)
  editingReview.value = false
}
function deleteReview() {
  library.rate(book.value.id, 0)
  library.saveReview(book.value.id, '')
  editingReview.value = false
}

const reservationOpen = ref(false)
const confirmedDate = ref('')
const confirmed = ref(false)
const formError = ref('')
const reservation = reactive({ pickupDate: '' })
const touched = reactive({ pickupDate: false })
const pickupDateMin = (() => {
  const date = new Date()
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 10)
})()
const errors = computed(() => ({
  pickupDate: !reservation.pickupDate
    ? 'Choisissez une date de retrait.'
    : reservation.pickupDate < pickupDateMin
      ? 'La date doit être aujourd’hui ou ultérieure.'
      : '',
}))

function clearReservationForm() {
  Object.assign(reservation, { pickupDate: '' })
  Object.keys(touched).forEach((key) => { touched[key] = false })
  formError.value = ''
}

function openReservation() {
  confirmed.value = false
  clearReservationForm()
  reservationOpen.value = true
}

function closeReservation() {
  reservationOpen.value = false
  clearReservationForm()
}

function submitReservation() {
  Object.keys(touched).forEach((key) => { touched[key] = true })
  if (Object.values(errors.value).some(Boolean)) return

  try {
    reservations.add({ bookId: book.value.id, pickupDate: reservation.pickupDate })
  } catch (error) {
    console.error('Impossible d’enregistrer la demande locale :', error)
    formError.value = 'La demande n’a pas pu être enregistrée. Réessayez dans un instant.'
    return
  }

  confirmedDate.value = new Date(reservation.pickupDate + 'T12:00:00').toLocaleDateString('fr-FR',
    { weekday: 'long', day: 'numeric', month: 'long' })
  confirmed.value = true
  closeReservation()
}

onMounted(async () => {
  await load()
  if (book.value) document.title = book.value.title + ' · Biblio+'
  if (!book.value) router.replace({ name: 'not-found' })
})
</script>

<template>
  <div class="page">
    <p v-if="loading" role="status">Chargement…</p>
    <template v-else-if="book">
      <nav class="book__breadcrumb" aria-label="Fil d’Ariane">
        <RouterLink to="/">Accueil</RouterLink>
        <span aria-hidden="true">/</span>
        <RouterLink to="/catalogue">Catalogue</RouterLink>
        <span aria-hidden="true">/</span>
        <span>{{ book.category }}</span>
      </nav>

      <article class="book">
        <figure class="book__figure">
          <img class="book__cover" :src="book.cover" width="200" height="300"
            :alt="'Couverture de ' + book.title" />
        </figure>
        <div class="book__details">
          <h1>{{ book.title }}</h1>
          <p class="book__author">de {{ book.author }}</p>
          <p class="book__rating-line">
            <StarRating :model-value="myEntry?.rating ?? 0" readonly :size="18" />
            <a href="#avis">{{ hasReview ? 'Voir votre avis' : 'Donner votre avis' }}</a>
          </p>
          <p class="book__summary">{{ book.summary }}</p>
          <p class="book__status" :class="{ 'book__status--off': !book.available }">
            <span class="book__status-dot" aria-hidden="true"></span>
            {{ book.available ? 'Disponible en rayon' : 'Actuellement emprunté' }}
          </p>
          <div class="book__actions">
            <RouterLink class="book__button" :to="{ name: 'reader', params: { id: book.id } }">
              Découvrir la lecture
            </RouterLink>
            <BaseButton type="button" :disabled="!book.available" @click="openReservation">
              Demander un retrait
            </BaseButton>
            <BaseButton variant="ghost" type="button" :aria-pressed="favorites.has(book.id)"
              @click="favorites.toggle(book.id)">
              <BaseIcon name="star" :size="18" :filled="favorites.has(book.id)" />
              {{ favorites.has(book.id) ? 'Retirer des favoris' : 'Ajouter aux favoris' }}
            </BaseButton>
            <ShareButton :title="book.title" :text="`${book.title}, de ${book.author}`" />
          </div>
          <div class="book__shelf">
            <span class="book__shelf-label">Ma bibliothèque</span>
            <ShelfSelector :book-id="book.id" />
            <span v-if="myEntry?.status === 'reading'" class="book__progress">
              <span class="book__progress-bar" aria-hidden="true"><span :style="{ width: myEntry.progress + '%' }"></span></span>
              {{ myEntry.progress }} % lu
            </span>
          </div>
          <p v-if="confirmed" class="book__confirmation" role="status">
            Demande de retrait enregistrée pour le {{ confirmedDate }}. Présentez-vous à l’accueil avec votre carte de lecteur.
          </p>
          <dl class="book__metadata">
            <div><dt>Cote</dt><dd><span class="cote">{{ callNumber(book) }}</span></dd></div>
            <div><dt>Catégorie</dt><dd>{{ book.category }}</dd></div>
            <div><dt>Parution</dt><dd>{{ book.year }}</dd></div>
            <div v-if="rights.content"><dt>Édition</dt><dd>{{ rights.content.edition }}</dd></div>
          </dl>
        </div>
      </article>

      <details v-if="!rights.content" class="book__official-preview">
        <summary>Consulter l’aperçu officiel et les éditions disponibles</summary>
        <BookPreview :book="book" />
      </details>

      <section class="book__guide" aria-labelledby="book-guide-title">
        <h2 id="book-guide-title">Pourquoi le lire ?</h2>
        <p>{{ rights.guide.pitch }}</p>
        <ul class="book__themes">
          <li v-for="theme in rights.guide.themes" :key="theme">{{ theme }}</li>
        </ul>
        <p class="book__question"><strong>Une question à emporter</strong>{{ rights.guide.question }}</p>
      </section>

      <section id="avis" class="book__review" aria-labelledby="review-title">
        <h2 id="review-title">Votre avis</h2>
        <article v-if="hasReview && !editingReview" class="review-card">
          <StarRating :model-value="myEntry.rating" readonly :size="20" />
          <p v-if="myEntry.review" class="review-card__text">{{ myEntry.review }}</p>
          <p class="review-card__date">Publié le {{ reviewDate }}</p>
          <div class="review-card__actions">
            <button type="button" class="link-button" @click="startReview">Modifier</button>
            <button type="button" class="link-button link-button--danger" @click="deleteReview">Supprimer</button>
          </div>
        </article>
        <button v-else-if="!editingReview" type="button" class="book__review-start" @click="startReview">
          <StarRating :model-value="0" readonly :size="22" />
          <span>Notez ce livre et partagez votre avis</span>
        </button>
        <form v-else class="review-form" novalidate @submit.prevent="publishReview">
          <StarRating v-model="draftRating" label="Votre note" :size="24" />
          <div class="field">
            <label for="review-text">Votre avis <span class="review-form__optional">(facultatif)</span></label>
            <textarea id="review-text" v-model="draftReview" rows="4" :maxlength="REVIEW_MAX"
              placeholder="Qu’avez-vous pensé de ce livre ?"></textarea>
            <span class="review-form__count">{{ draftReview.length }} / {{ REVIEW_MAX }}</span>
          </div>
          <p v-if="reviewError" class="field__error" role="alert">{{ reviewError }}</p>
          <div class="review-form__actions">
            <BaseButton type="submit">Publier mon avis</BaseButton>
            <BaseButton variant="ghost" type="button" @click="editingReview = false">Annuler</BaseButton>
          </div>
        </form>
      </section>

      <section class="book__excerpt" aria-labelledby="excerpt-title">
        <h2 id="excerpt-title">{{ rights.content ? 'Premières lignes' : 'Feuilleter un extrait' }}</h2>
        <blockquote v-if="rights.content">
          <p>{{ rights.content.excerpt }}</p>
          <footer>{{ rights.content.locator }}</footer>
        </blockquote>
        <p v-if="rights.content" class="book__source">
          Source :
          <a :href="rights.content.sourceUrl" target="_blank" rel="noopener noreferrer">
            {{ rights.content.sourceName }}
          </a>
        </p>
        <p v-else>
          Cet ouvrage est protégé par le droit d’auteur. Les pages que l’éditeur autorise à consulter sont accessibles
          depuis l’aperçu officiel ou les catalogues ci-dessous.
        </p>
        <ul class="book__sources">
          <li v-for="source in rights.readingSources" :key="source.name">
            <a :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.name }}</a>
            <span> — {{ source.description }}</span>
          </li>
        </ul>
        <RouterLink v-if="rights.content" class="book__text-link" :to="{ name: 'reader', params: { id: book.id } }">
          Ouvrir la page de lecture
        </RouterLink>
        <RouterLink v-else class="book__text-link" :to="{ name: 'reader', params: { id: book.id } }">
          Voir les sources de lecture
        </RouterLink>
      </section>

      <BookShelf v-if="relatedBooks.length" class="book__related" title="Dans la même catégorie" :books="relatedBooks"
        :favorites="favorites.ids" :link="{ name: 'catalogue', query: { category: book.category } }" link-label="Tout le rayon"
        @toggle-favorite="favorites.toggle" />
    </template>
    <BaseModal
      :open="reservationOpen"
      title="Demander un retrait"
      @close="closeReservation"
    >
      <form class="reservation-form" novalidate @submit.prevent="submitReservation">
        <p class="reservation-form__notice">
          Choisissez le jour où vous souhaitez retirer « {{ book?.title }} » à l’accueil de la bibliothèque.
        </p>
        <div class="field">
          <label for="reservation-date">Date de retrait</label>
          <input id="reservation-date" v-model="reservation.pickupDate" type="date"
            :min="pickupDateMin"
            @blur="touched.pickupDate = true" :aria-invalid="touched.pickupDate && !!errors.pickupDate" />
          <p v-if="touched.pickupDate && errors.pickupDate" class="field__error">
            {{ errors.pickupDate }}
          </p>
        </div>
        <p v-if="formError" class="field__error" role="alert">{{ formError }}</p>
        <BaseButton type="submit">Enregistrer la demande</BaseButton>
      </form>
    </BaseModal>
  </div>
</template>

<style scoped>
.book__breadcrumb { display: flex; gap: var(--space-2); margin-bottom: var(--space-6); color: var(--color-muted); }
.book { display: grid; grid-template-columns: minmax(0, 18rem) minmax(0, 1fr);
  gap: clamp(var(--space-6), 6vw, 4rem); align-items: start; }
.book__figure { margin: 0; }
.book__cover { display: block; width: 100%; max-height: 34rem; object-fit: contain;
  border-radius: 2px; box-shadow: var(--shadow-cover); }
.book__figure figcaption { margin-top: var(--space-2); color: var(--color-muted); font-size: .85rem; }
.book__details h1 { margin: 0; font-family: var(--font-book); font-weight: 600; letter-spacing: -0.01em; line-height: 1.1; }
.book__author { color: var(--color-muted); font-size: var(--fs-300); }
.book__metadata { display: grid; grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
  gap: var(--space-4); margin: var(--space-4) 0 0; padding: var(--space-4) 0 0; border-top: 1px solid var(--color-border); }
.book__metadata dt { color: var(--color-muted); font-size: .85rem; }
.book__metadata dd { margin: 0; font-weight: 600; }
.book__summary { max-width: 46rem; font-size: 1.05rem; }
.book__status { display: flex; align-items: center; gap: var(--space-2); margin: var(--space-4) 0 0;
  color: var(--color-success); font-weight: 600; }
.book__status--off { color: var(--color-muted); }
.book__status-dot { width: .55rem; height: .55rem; border-radius: 50%; background: currentColor; }
.book__actions { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: var(--space-4) 0; }
.book__button { display: inline-flex; min-height: 44px; align-items: center; padding: var(--space-2) var(--space-6);
  border-radius: var(--radius); background: var(--color-primary); color: var(--color-primary-contrast);
  font-weight: 700; text-decoration: none; }

.book__rating-line { display: flex; align-items: center; gap: var(--space-3); margin: var(--space-2) 0 0; }
.book__rating-line a { font-size: .9rem; font-weight: 600; }
.book__shelf { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); margin: 0 0 var(--space-4); }
.book__shelf-label { color: var(--color-muted); font-size: .9rem; font-weight: 600; }
.book__progress { display: inline-flex; align-items: center; gap: var(--space-2); color: var(--color-muted); font-size: .9rem; }
.book__progress-bar { display: block; width: 6rem; height: 6px; overflow: hidden; border-radius: 999px; background: var(--color-tint); }
.book__progress-bar span { display: block; height: 100%; border-radius: inherit; background: var(--color-chart); }
.book__review { scroll-margin-top: 6rem; }
.book__review h2 { margin-top: 0; }
.book__review-start { display: flex; width: 100%; max-width: 44rem; flex-wrap: wrap; align-items: center; gap: var(--space-4); padding: var(--space-4) var(--space-6);
  border: 0; border-radius: var(--radius-lg); background: var(--color-band); color: var(--color-text);
  font: inherit; font-weight: 600; text-align: left; cursor: pointer; }
.book__review-start:hover { border-color: var(--color-primary); color: var(--color-primary); }
.review-card { display: grid; gap: var(--space-2); }
.review-card__text { max-width: 60ch; margin: 0; font-size: 1.05rem; line-height: 1.6; white-space: pre-line; }
.review-card__date { margin: 0; color: var(--color-muted); font-size: .85rem; }
.review-card__actions { display: flex; gap: var(--space-4); }
.link-button { min-height: 44px; padding: 0; border: 0; background: none; color: var(--color-primary); font: inherit;
  font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.link-button--danger { color: var(--color-danger); }
.review-form { display: grid; gap: var(--space-3); max-width: 44rem; }
.review-form .field { margin: 0; }
.review-form__optional { color: var(--color-muted); font-weight: 400; }
.review-form__count { justify-self: end; color: var(--color-muted); font-size: .8rem; font-variant-numeric: tabular-nums; }
.review-form__actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
.book__confirmation { color: var(--color-success); font-weight: 700; }
/* Sections ouvertes, séparées par un filet : pas de cartes */
.book__guide, .book__excerpt, .book__review { margin-top: clamp(var(--space-8), 5vw, 3rem); padding-top: clamp(var(--space-6), 4vw, var(--space-8));
  border-top: 1px solid var(--color-border); }
.book__official-preview { margin-top: var(--space-8); border-radius: var(--radius-lg); background: var(--color-band); }
.book__guide h2 { margin: 0 0 var(--space-3); }
.book__guide > p:not(.book__category) { max-width: 52rem; color: var(--color-muted); }
.book__themes { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: var(--space-4) 0; padding: 0; list-style: none; }
.book__themes li { padding: .25rem .75rem; border-radius: 999px; background: var(--color-tint);
  color: var(--color-text); font-size: .85rem; }
.book__question { display: grid; gap: var(--space-1); padding-top: var(--space-3); border-top: 1px solid var(--color-border); }
.book__question strong { color: var(--color-text); font-size: .9rem; }
.book__official-preview { padding: 0; overflow: hidden; }
.book__official-preview summary { min-height: 56px; display: flex; align-items: center; padding: var(--space-3) var(--space-4);
  cursor: pointer; font-weight: 600; }
.book__official-preview summary::marker { color: var(--color-primary); }
.book__official-preview :deep(.book-preview) { margin: 0; border: 0; border-top: 1px solid var(--color-border); border-radius: 0; background: transparent; }
.book__excerpt blockquote { max-width: 48rem; margin: var(--space-4) 0; padding-left: var(--space-4);
  border-left: 3px solid var(--color-border); font-family: var(--font-book); font-size: var(--fs-300); line-height: 1.7; }
.book__excerpt blockquote p { margin-top: 0; }
.book__excerpt blockquote footer, .book__source { color: var(--color-muted); font: .9rem var(--font-base); }
.book__sources { padding-left: var(--space-6); }
.book__sources li { margin-block: var(--space-2); }
.book__text-link { font-weight: 700; }
.book__related { margin-top: clamp(var(--space-8), 5vw, 3rem); padding-top: clamp(var(--space-6), 4vw, var(--space-8));
  border-top: 1px solid var(--color-border); }
.reservation-form { max-width: 30rem; }
.reservation-form__notice { margin-top: 0; color: var(--color-muted); }
@media (max-width: 40em) {
  .book { grid-template-columns: minmax(0, 1fr); }
  .book__figure { max-width: 15rem; }
}
</style>
