<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBooks } from '@/composables/useBooks'
import { useFavoritesStore } from '@/stores/favorites'
import { useReservationsStore } from '@/stores/reservations'
import BaseModal from '@/components/BaseModal.vue'
import BaseButton from '@/components/BaseButton.vue'

const props = defineProps({ id: { type: String, default: '' } })
const router = useRouter()
const { books, loading, load } = useBooks()
const favorites = useFavoritesStore()
const reservations = useReservationsStore()
const book = computed(() => books.value.find((b) => b.id === Number(props.id)))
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
    <article v-else-if="book" class="book">
      <img class="book__cover" :src="book.cover" width="200" height="300"
        :alt="'Couverture de ' + book.title" />
      <div>
        <h1>{{ book.title }}</h1>
        <p>{{ book.author }} · {{ book.category }} · {{ book.year }}</p>
        <p>{{ book.summary }}</p>
        <p class="book__status" :class="{ 'book__status--off': !book.available }">
          {{ book.available ? '✔ Disponible' : '✖ Emprunté' }}
        </p>
        <div class="book__actions">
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
        <RouterLink to="/catalogue">← Retour au catalogue</RouterLink>
      </div>
    </article>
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
.book { display: flex; flex-wrap: wrap; gap: var(--space-6); }
.book__cover { border-radius: var(--radius); box-shadow: var(--shadow); background: var(--color-border); }
.book__status { font-weight: 700; color: var(--color-success); }
.book__status--off { color: var(--color-danger); }
.book__actions { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: var(--space-4) 0; }
.book__confirmation { color: var(--color-success); font-weight: 700; }
.reservation-form { max-width: 30rem; }
</style>
