<script setup>
import { reactive, computed, ref } from 'vue'
import BaseButton from '@/components/BaseButton.vue'

const form = reactive({ name: '', email: '', message: '' })
const touched = reactive({ name: false, email: false, message: false })
const validated = ref(false)

const errors = computed(() => ({
  name: form.name.trim().length < 2 ? 'Votre nom est requis.' : '',
  email: /^\S+@\S+\.\S+$/.test(form.email) ? '' : 'Adresse e-mail invalide.',
  message: form.message.trim().length < 10 ? '10 caractères minimum.' : '',
}))
const isValid = computed(() => Object.values(errors.value).every((e) => !e))

function submit() {
  Object.keys(touched).forEach((k) => (touched[k] = true))
  if (!isValid.value) return
  validated.value = true
}
</script>

<template>
  <div class="page">
    <div class="contact">
      <div class="contact__intro">
        <h1>Infos pratiques</h1>
        <p>Horaires, inscription, emprunts : l’essentiel pour venir à la bibliothèque. Une autre question ?
          Écrivez à l’équipe avec le formulaire.</p>
        <dl class="contact__info">
          <div><dt>Horaires</dt><dd>Du mardi au samedi, de 10 h à 18 h</dd></div>
          <div><dt>Sur place</dt><dd>Accueil et inscriptions au rez-de-chaussée</dd></div>
          <div><dt>Emprunter</dt><dd>À l’accueil, avec votre carte de lecteur</dd></div>
          <div><dt>Réserver</dt><dd>Depuis la fiche d’un livre disponible, retrait à l’accueil</dd></div>
        </dl>
      </div>
      <div class="contact__panel">
        <h2 class="contact__title">Écrire à l’équipe</h2>
        <p v-if="validated" class="contact__success" role="status">
          Merci {{ form.name.trim() }}, votre message a bien été pris en compte.
        </p>
        <form v-else novalidate @submit.prevent="submit">
          <div class="field">
            <label for="name">Nom</label>
            <input id="name" v-model="form.name" autocomplete="name" @blur="touched.name = true"
              :aria-invalid="touched.name && !!errors.name"
              :aria-describedby="touched.name && errors.name ? 'name-err' : undefined" />
            <p v-if="touched.name && errors.name" id="name-err" class="field__error">{{ errors.name }}</p>
          </div>
          <div class="field">
            <label for="email">Adresse e-mail</label>
            <input id="email" v-model="form.email" type="email" autocomplete="email"
              @blur="touched.email = true" :aria-invalid="touched.email && !!errors.email"
              :aria-describedby="touched.email && errors.email ? 'email-err' : undefined" />
            <p v-if="touched.email && errors.email" id="email-err" class="field__error">{{ errors.email }}</p>
          </div>
          <div class="field">
            <label for="message">Message</label>
            <textarea id="message" v-model="form.message" rows="5" @blur="touched.message = true"
              :aria-invalid="touched.message && !!errors.message"
              :aria-describedby="touched.message && errors.message ? 'message-err' : undefined"></textarea>
            <p v-if="touched.message && errors.message" id="message-err" class="field__error">
              {{ errors.message }}
            </p>
          </div>
          <BaseButton type="submit">Envoyer le message</BaseButton>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.contact { display: grid; gap: var(--space-8); align-items: start; }
.contact__intro h1 { margin-top: 0; }
.contact__intro > p { max-width: 32rem; color: var(--color-muted); }
.contact__info { display: grid; gap: var(--space-4); margin: var(--space-6) 0 0; }
.contact__info dt { font-weight: 600; }
.contact__info dd { margin: 0; color: var(--color-muted); }
.contact__panel { padding: clamp(var(--space-4), 4vw, var(--space-8)); border-radius: var(--radius-lg); background: var(--color-band); }
.contact__title { margin: 0 0 var(--space-4); font-size: 1.35rem; }
.contact__panel textarea { resize: vertical; }
.contact__success { margin: 0; padding: var(--space-4); border-left: 4px solid var(--color-success);
  background: var(--color-success-bg); color: var(--color-text); }
@media (min-width: 52rem) {
  .contact { grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); gap: 4rem; }
}
</style>
