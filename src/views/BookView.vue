<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBooks } from '@/composables/useBooks'
import { useFavoritesStore } from '@/stores/favorites'
import { useReservationsStore } from '@/stores/reservations'
import { getBookRights } from '@/data/bookContent'
import BaseModal from '@/components/BaseModal.vue'
import BaseButton from '@/components/BaseButton.vue'
import BookList from '@/components/BookList.vue'
import BookPreview from '@/components/BookPreview.vue'
import BaseIcon from '@/components/BaseIcon.vue'

const props = defineProps({ id: { type: String, default: '' } })
const router = useRouter()
const { books, loading, load } = useBooks()
const favorites = useFavoritesStore()
const reservations = useReservationsStore()
const book = computed(() => books.value.find((b) => b.id === Number(props.id)))
const rights = computed(() => book.value ? getBookRights(book.value) : null)
const relatedBooks = computed(() => books.value
  .filter((item) => item.category === book.value?.category && item.id !== book.value?.id)
  .slice(0, 4))
const reservationOpen = ref(false)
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
    formError.value = 'La demande n’a pas pu être enregistrée dans ce navigateur. Réessaie.'
    return
  }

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
          <p class="book__category">{{ book.category }}</p>
          <h1>{{ book.title }}</h1>
          <p class="book__author">de {{ book.author }}</p>
          <dl class="book__metadata">
            <div><dt>Année</dt><dd>{{ book.year }}</dd></div>
            <div><dt>Édition</dt><dd>{{ rights.content?.edition || 'Non renseignée' }}</dd></div>
            <div>
              <dt>Repère dans le livre</dt>
              <dd>{{ rights.content?.locator || 'À relever dans l’édition consultée' }}</dd>
            </div>
          </dl>
          <p class="book__summary">{{ book.summary }}</p>
          <p class="book__status" :class="{ 'book__status--off': !book.available }">
            <span class="book__status-dot" aria-hidden="true"></span>
            {{ book.available ? 'Disponible' : 'Actuellement emprunté' }}
          </p>
          <p class="book__availability-note">Disponibilité indicative, non synchronisée avec le système de prêts.</p>
          <div class="book__actions">
            <RouterLink class="book__button" :to="{ name: 'reader', params: { id: book.id } }">
              Découvrir la lecture
            </RouterLink>
            <BaseButton
              type="button"
              :disabled="!book.available"
              @click="openReservation"
            >
              Demander un retrait
            </BaseButton>
            <BaseButton
              variant="ghost"
              type="button"
              :aria-pressed="favorites.has(book.id)"
              @click="favorites.toggle(book.id)"
            >
              <span class="book__fav-label"><BaseIcon name="star" :size="18" :filled="favorites.has(book.id)" />
                {{ favorites.has(book.id) ? 'Retirer des favoris' : 'Ajouter aux favoris' }}</span>
            </BaseButton>
          </div>
          <p v-if="confirmed" class="book__confirmation" role="status">
            Votre demande est enregistrée dans ce navigateur pour « {{ book.title }} », mais n’a pas été transmise.
          </p>
        </div>
      </article>

      <details v-if="!rights.content" class="book__official-preview">
        <summary>Consulter l’aperçu officiel et les éditions disponibles</summary>
        <BookPreview :book="book" />
      </details>

      <section class="book__guide" aria-labelledby="book-guide-title">
        <div>
          <p class="book__category">La promesse du livre</p>
          <h2 id="book-guide-title">Pourquoi le lire ?</h2>
        </div>
        <p>{{ rights.guide.pitch }}</p>
        <ul class="book__themes">
          <li v-for="theme in rights.guide.themes" :key="theme">{{ theme }}</li>
        </ul>
        <p class="book__question"><strong>Une question à emporter</strong>{{ rights.guide.question }}</p>
      </section>

      <section class="book__excerpt" aria-labelledby="excerpt-title">
        <div>
          <p class="book__category">{{ rights.content ? 'Premières lignes' : 'Lire un extrait légalement' }}</p>
          <h2 id="excerpt-title">{{ rights.content ? 'Entrer dans l’histoire' : 'Aperçu autorisé' }}</h2>
        </div>
        <blockquote v-if="rights.content">
          <p>{{ rights.content.excerpt }}</p>
          <footer>{{ rights.content.locator }}</footer>
        </blockquote>
        <p v-if="rights.content" class="book__source">
          Source de l’extrait :
          <a :href="rights.content.sourceUrl" target="_blank" rel="noopener noreferrer">
            {{ rights.content.sourceName }}
          </a>
        </p>
        <p v-else>
          Cet ouvrage est protégé. Ouvre l’aperçu officiel pour découvrir les pages que l’éditeur autorise à consulter.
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

      <section class="book__rights" aria-labelledby="rights-title">
        <div>
          <p class="book__category">Transparence</p>
          <h2 id="rights-title">Droits et crédits</h2>
        </div>
        <p><strong>Texte :</strong> {{ rights.text }}</p>
        <p><strong>Image :</strong> {{ rights.cover }}</p>
        <RouterLink to="/droits-et-sources">Voir les droits et sources du catalogue</RouterLink>
      </section>

      <section v-if="relatedBooks.length" class="book__related" aria-labelledby="related-title">
        <div>
          <p class="book__category">Dans la même catégorie</p>
          <h2 id="related-title">Vous aimerez aussi</h2>
        </div>
        <BookList :books="relatedBooks" :favorites="favorites.ids" @toggle-favorite="favorites.toggle" />
      </section>
    </template>
    <BaseModal
      :open="reservationOpen"
      title="Demander un retrait"
      @close="closeReservation"
    >
      <form class="reservation-form" novalidate @submit.prevent="submitReservation">
        <p class="reservation-form__notice">
          Biblio+ n’est pas relié au système de prêts : cette demande ne sera pas transmise et ne réserve pas réellement
          le livre. Pour confirmer un emprunt, contactez directement la bibliothèque. La date choisie restera dans ce
          navigateur uniquement.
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
  border-radius: var(--radius); box-shadow: var(--shadow); background: var(--color-border); }
.book__figure figcaption { margin-top: var(--space-2); color: var(--color-muted); font-size: .85rem; }
.book__category { margin: 0 0 var(--space-2); color: var(--color-primary); font-size: .85rem;
  font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
.book__details h1 { margin: 0; }
.book__author { color: var(--color-muted); font-size: var(--fs-300); }
.book__metadata { display: grid; grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
  gap: var(--space-4); padding: var(--space-4) 0; border-block: 1px solid var(--color-border); }
.book__metadata dt { color: var(--color-muted); font-size: .85rem; }
.book__metadata dd { margin: 0; font-weight: 700; }
.book__summary { max-width: 46rem; font-size: 1.05rem; }
.book__status { display: flex; align-items: center; gap: var(--space-2); margin: var(--space-4) 0 0;
  color: var(--color-success); font-weight: 800; }
.book__status--off { color: var(--color-muted); }
.book__status-dot { width: .55rem; height: .55rem; border-radius: 50%; background: currentColor; }
.book__availability-note { margin: var(--space-1) 0; color: var(--color-muted); font-size: .78rem; }
.book__actions { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: var(--space-4) 0; }
.book__button { display: inline-flex; min-height: 44px; align-items: center; padding: var(--space-2) var(--space-6);
  border-radius: var(--radius); background: var(--color-primary); color: var(--color-primary-contrast);
  font-weight: 700; text-decoration: none; }
.book__fav-label { display: inline-flex; align-items: center; gap: var(--space-2); }
.book__confirmation { color: var(--color-success); font-weight: 700; }
.book__guide, .book__excerpt, .book__rights, .book__official-preview { margin-top: var(--space-6);
  padding: clamp(var(--space-4), 5vw, var(--space-6));
  background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); }
.book__guide h2 { margin: 0 0 var(--space-3); }
.book__guide > p:not(.book__category) { max-width: 52rem; color: var(--color-muted); }
.book__themes { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: var(--space-4) 0; padding: 0; list-style: none; }
.book__themes li { padding: .3rem .7rem; border-radius: 999px; background: var(--color-tint);
  color: var(--color-primary); font-size: .8rem; font-weight: 700; }
.book__question { display: grid; gap: var(--space-1); padding-top: var(--space-3); border-top: 1px solid var(--color-border); }
.book__question strong { color: var(--color-primary); font-size: .75rem; text-transform: uppercase; }
.book__official-preview { padding: 0; overflow: hidden; }
.book__official-preview summary { min-height: 56px; display: flex; align-items: center; padding: var(--space-3) var(--space-4);
  cursor: pointer; font-weight: 800; }
.book__official-preview summary::marker { color: var(--color-accent); }
.book__official-preview :deep(.book-preview) { margin: 0; border: 0; border-top: 1px solid var(--color-border); border-radius: 0; }
.book__excerpt blockquote { max-width: 48rem; margin: var(--space-4) 0; padding-left: var(--space-4);
  border-left: 3px solid var(--color-accent); font-family: var(--font-title); font-size: var(--fs-300); line-height: 1.7; }
.book__excerpt blockquote p { margin-top: 0; }
.book__excerpt blockquote footer, .book__source { color: var(--color-muted); font: .9rem var(--font-base); }
.book__sources { padding-left: var(--space-6); }
.book__sources li { margin-block: var(--space-2); }
.book__text-link { font-weight: 700; }
.book__rights p { overflow-wrap: anywhere; }
.book__related { margin-top: var(--space-8); }
.book__related > div { margin-bottom: var(--space-4); }
.reservation-form { max-width: 30rem; }
.reservation-form__notice { padding: var(--space-3); border-left: 3px solid var(--color-accent);
  background: var(--color-tint); color: var(--color-text); font-size: .9rem; }
@media (max-width: 40em) {
  .book { grid-template-columns: minmax(0, 1fr); }
  .book__figure { max-width: 15rem; }
}
</style>
