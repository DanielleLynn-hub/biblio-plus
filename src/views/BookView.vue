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
const reservation = reactive({ name: '', email: '', pickupDate: '' })
const touched = reactive({ name: false, email: false, pickupDate: false })
const errors = computed(() => ({
  name: reservation.name.trim().length < 2 ? 'Votre nom est requis.' : '',
  email: /^\S+@\S+\.\S+$/.test(reservation.email) ? '' : 'Adresse e-mail invalide.',
  pickupDate: reservation.pickupDate ? '' : 'Choisissez une date de retrait.',
}))

function submitReservation() {
  Object.keys(touched).forEach((key) => { touched[key] = true })
  if (Object.values(errors.value).some(Boolean)) return
  reservations.add({
    bookId: book.value.id,
    name: reservation.name,
    email: reservation.email,
    pickupDate: reservation.pickupDate,
  })
  confirmed.value = true
  reservationOpen.value = false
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
          <figcaption>Crédit de couverture non communiqué</figcaption>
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
            {{ book.available ? '✔ Disponible' : '✖ Emprunté' }}
          </p>
          <div class="book__actions">
            <RouterLink class="book__button" :to="{ name: 'reader', params: { id: book.id } }">
              Lire ou chercher un extrait
            </RouterLink>
            <BaseButton
              type="button"
              :disabled="!book.available"
              @click="reservationOpen = true"
            >
              Réserver
            </BaseButton>
            <BaseButton
              variant="ghost"
              type="button"
              :aria-pressed="favorites.has(book.id)"
              @click="favorites.toggle(book.id)"
            >
              {{ favorites.has(book.id) ? '★ Retirer des favoris' : '☆ Ajouter aux favoris' }}
            </BaseButton>
          </div>
          <p v-if="confirmed" class="book__confirmation" role="status">
            Votre réservation a été enregistrée.
          </p>
        </div>
      </article>

      <BookPreview :book="book" />

      <section class="book__excerpt" aria-labelledby="excerpt-title">
        <div>
          <p class="book__category">Repère de lecture</p>
          <h2 id="excerpt-title">{{ rights.content ? 'Un extrait pour commencer' : 'Trouver un extrait autorisé' }}</h2>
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
          Le catalogue local ne précise pas l’édition ni la pagination. Pour ne pas reproduire de texte protégé
          sans autorisation, choisis une édition disposant d’un aperçu officiel : sa visionneuse indiquera les
          pages et passages réellement accessibles.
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
          <p class="book__category">À découvrir aussi</p>
          <h2 id="related-title">Du même genre</h2>
        </div>
        <BookList :books="relatedBooks" :favorites="favorites.ids" @toggle-favorite="favorites.toggle" />
      </section>
    </template>
    <BaseModal
      :open="reservationOpen"
      title="Réserver ce livre"
      @close="reservationOpen = false"
    >
      <form class="reservation-form" novalidate @submit.prevent="submitReservation">
        <div class="field">
          <label for="reservation-name">Nom</label>
          <input id="reservation-name" v-model="reservation.name" autocomplete="name"
            @blur="touched.name = true" :aria-invalid="touched.name && !!errors.name" />
          <p v-if="touched.name && errors.name" class="field__error">{{ errors.name }}</p>
        </div>
        <div class="field">
          <label for="reservation-email">Adresse e-mail</label>
          <input id="reservation-email" v-model="reservation.email" type="email" autocomplete="email"
            @blur="touched.email = true" :aria-invalid="touched.email && !!errors.email" />
          <p v-if="touched.email && errors.email" class="field__error">{{ errors.email }}</p>
        </div>
        <div class="field">
          <label for="reservation-date">Date de retrait</label>
          <input id="reservation-date" v-model="reservation.pickupDate" type="date"
            @blur="touched.pickupDate = true" :aria-invalid="touched.pickupDate && !!errors.pickupDate" />
          <p v-if="touched.pickupDate && errors.pickupDate" class="field__error">
            {{ errors.pickupDate }}
          </p>
        </div>
        <BaseButton type="submit">Confirmer la réservation</BaseButton>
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
.book__status { font-weight: 700; color: var(--color-success); }
.book__status--off { color: var(--color-danger); }
.book__actions { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: var(--space-4) 0; }
.book__button { display: inline-flex; min-height: 44px; align-items: center; padding: var(--space-2) var(--space-6);
  border-radius: var(--radius); background: var(--color-primary); color: var(--color-primary-contrast);
  font-weight: 700; text-decoration: none; }
.book__confirmation { color: var(--color-success); font-weight: 700; }
.book__excerpt, .book__rights { margin-top: var(--space-8); padding: clamp(var(--space-4), 5vw, var(--space-6));
  background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); }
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
@media (max-width: 40em) {
  .book { grid-template-columns: minmax(0, 1fr); }
  .book__figure { max-width: 15rem; }
}
</style>
