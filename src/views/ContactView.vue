<script setup>
import { reactive, computed, ref } from 'vue'
import { openingStatus, OPEN_DAYS, OPEN_HOUR, CLOSE_HOUR } from '@/composables/useOpening'
import BaseIcon from '@/components/BaseIcon.vue'

const status = openingStatus()
const today = new Date().getDay()
// Semaine du lundi au dimanche (getDay : 0 = dimanche)
const WEEK = [1, 2, 3, 4, 5, 6, 0].map((day) => ({
  day,
  name: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'][day],
  hours: OPEN_DAYS.includes(day) ? `${OPEN_HOUR} h – ${CLOSE_HOUR} h` : 'Fermé',
}))

const SUBJECTS = ['Une question sur un livre', 'Inscription', 'Suggérer un achat', 'Autre chose']
const MAX = 1000
const form = reactive({ name: '', email: '', subject: SUBJECTS[0], message: '' })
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

const steps = [
  { title: 'Inscrivez-vous', text: 'À l’accueil, avec une pièce d’identité. Votre carte est prête en cinq minutes.' },
  { title: 'Choisissez', text: 'Jusqu’à cinq documents à la fois : romans, albums, essais, bandes dessinées.' },
  { title: 'Profitez', text: 'Trois semaines de lecture, prolongeables une fois si personne n’attend le livre.' },
]
const faq = [
  { q: 'L’inscription est-elle payante ?', a: 'Non. La carte de lecteur est gratuite ; elle vous permet d’emprunter et de réserver des documents.' },
  { q: 'Comment réserver un livre déjà emprunté ?', a: 'Ouvrez sa fiche dans le catalogue : dès son retour, il est mis de côté pour vous pendant une semaine.' },
  { q: 'Puis-je lire sans venir à la bibliothèque ?', a: 'Oui. Les classiques du domaine public se lisent en entier sur ce site, gratuitement, et votre page est mémorisée.' },
  { q: 'Que faire si je rends un livre en retard ?', a: 'Rapportez-le simplement à l’accueil. Les emprunts suivants restent possibles une fois le document rendu.' },
]
</script>

<template>
  <section class="contact-hero" aria-labelledby="contact-title">
    <p class="eyebrow">Venir, emprunter, nous écrire</p>
    <h1 id="contact-title">Infos pratiques</h1>
    <p class="contact-hero__lead">
      Une question sur un livre, une inscription, une idée d’achat ? L’équipe vous répond,
      sur place comme par écrit.
    </p>
    <p class="live" :class="{ 'is-open': status.open }"><span aria-hidden="true"></span>{{ status.label }}</p>

    <ul class="quick">
      <li>
        <a class="quick__card" href="#acces">
          <span class="quick__icon"><BaseIcon name="map-pin" :size="22" /></span>
          <span><strong>Nous rendre visite</strong><span>12 place des Lettres, centre-ville</span></span>
        </a>
      </li>
      <li>
        <a class="quick__card" href="tel:+33123456789">
          <span class="quick__icon"><BaseIcon name="phone" :size="22" /></span>
          <span><strong>Nous appeler</strong><span>01 23 45 67 89, aux heures d’ouverture</span></span>
        </a>
      </li>
      <li>
        <a class="quick__card" href="#ecrire">
          <span class="quick__icon"><BaseIcon name="mail" :size="22" /></span>
          <span><strong>Nous écrire</strong><span>Réponse sous deux jours ouvrés</span></span>
        </a>
      </li>
    </ul>
  </section>

  <div class="page contact">
    <div class="contact__info">
      <section class="card" aria-labelledby="hours-title">
        <h2 id="hours-title"><BaseIcon name="clock" :size="22" /> Horaires</h2>
        <table class="hours">
          <caption class="sr-only">Horaires d’ouverture de la semaine</caption>
          <tbody>
            <tr v-for="row in WEEK" :key="row.day" :class="{ 'is-today': row.day === today, 'is-closed': row.hours === 'Fermé' }">
              <th scope="row">{{ row.name }}<span v-if="row.day === today" class="hours__today">aujourd’hui</span></th>
              <td>{{ row.hours }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class="card" aria-labelledby="borrow-title">
        <h2 id="borrow-title"><BaseIcon name="book" :size="22" /> Emprunter, en trois temps</h2>
        <ol class="steps">
          <li v-for="(step, i) in steps" :key="step.title">
            <span class="steps__num" aria-hidden="true">{{ i + 1 }}</span>
            <div><h3>{{ step.title }}</h3><p>{{ step.text }}</p></div>
          </li>
        </ol>
      </section>

      <section id="acces" class="card" aria-labelledby="access-title">
        <h2 id="access-title"><BaseIcon name="map-pin" :size="22" /> Accès et accessibilité</h2>
        <dl class="access">
          <div><dt>Adresse</dt><dd>12 place des Lettres, centre-ville. Entrée de plain-pied.</dd></div>
          <div><dt>Transports</dt><dd>Arrêt « Hôtel de Ville » à deux minutes à pied ; arceaux à vélos devant l’entrée.</dd></div>
          <div><dt>Accessibilité</dt><dd>Ascenseur, boucle magnétique à l’accueil, livres en gros caractères et livres audio.</dd></div>
        </dl>
      </section>
    </div>

    <section id="ecrire" class="card contact__form" aria-labelledby="form-title">
      <h2 id="form-title">Écrire à l’équipe</h2>
      <p class="contact__hint">Tous les champs sont obligatoires. Vos coordonnées servent uniquement à vous répondre.</p>
      <div v-if="validated" class="success" role="status">
        <span class="success__icon" aria-hidden="true"><BaseIcon name="check" :size="28" /></span>
        <p>Merci {{ form.name.trim() }}, votre message a bien été pris en compte.</p>
        <p class="success__sub">Nous vous répondrons à l’adresse {{ form.email }} sous deux jours ouvrés.</p>
      </div>
      <form v-else novalidate @submit.prevent="submit">
        <fieldset class="subjects">
          <legend>Sujet</legend>
          <label v-for="subject in SUBJECTS" :key="subject" class="subjects__chip">
            <input v-model="form.subject" type="radio" name="subject" :value="subject" />
            <span>{{ subject }}</span>
          </label>
        </fieldset>
        <div class="contact__row">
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
        </div>
        <div class="field">
          <label for="message">Message</label>
          <textarea id="message" v-model="form.message" rows="6" :maxlength="MAX" @blur="touched.message = true"
            :aria-invalid="touched.message && !!errors.message"
            :aria-describedby="'message-count' + (touched.message && errors.message ? ' message-err' : '')"></textarea>
          <p id="message-count" class="field__count">{{ form.message.length }} / {{ MAX }}</p>
          <p v-if="touched.message && errors.message" id="message-err" class="field__error">{{ errors.message }}</p>
        </div>
        <button type="submit" class="pill pill--hot contact__submit">Envoyer le message <BaseIcon name="arrow-right" :size="18" /></button>
      </form>
    </section>

    <section class="faq" aria-labelledby="faq-title">
      <h2 id="faq-title">Les questions qu’on nous pose souvent</h2>
      <details v-for="item in faq" :key="item.q">
        <summary>{{ item.q }}<BaseIcon class="faq__chevron" name="chevron-down" :size="20" /></summary>
        <p>{{ item.a }}</p>
      </details>
    </section>
  </div>
</template>

<style scoped>
.contact-hero { padding: clamp(2.5rem, 6vw, 4.5rem) var(--gutter) clamp(2rem, 4vw, 3rem);
  background: radial-gradient(90% 120% at 100% 0%, var(--color-hot-bg), transparent 60%), var(--color-band); }
.contact-hero h1 { margin: 0 0 var(--space-3); font-size: clamp(2.4rem, 4vw + 1rem, 4rem); }
.contact-hero__lead { max-width: 36rem; margin: 0; color: var(--color-muted); font-size: 1.12rem; }
.live { display: inline-flex; align-items: center; gap: var(--space-2); margin: var(--space-6) 0 0; padding: 6px 14px;
  border: 1px solid var(--color-border); border-radius: 999px; background: var(--color-surface); font-size: .9rem; font-weight: 700; }
.live span { width: .55rem; height: .55rem; border-radius: 50%; background: var(--color-muted); }
.live.is-open span { background: #1fa36b; box-shadow: 0 0 0 4px rgba(31, 163, 107, .22); }

.quick { display: grid; gap: var(--space-3); margin: var(--space-8) 0 0; padding: 0; list-style: none; }
.quick__card { display: flex; align-items: center; gap: var(--space-4); height: 100%; padding: var(--space-4);
  border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface);
  color: var(--color-text); text-decoration: none; transition: transform .2s ease, box-shadow .2s ease; }
.quick__card:hover { transform: translateY(-2px); box-shadow: 0 18px 36px -24px rgba(0, 0, 0, .45); }
.quick__card strong { display: block; }
.quick__card span span { display: block; color: var(--color-muted); font-size: .9rem; }
.quick__icon { display: grid; flex: 0 0 auto; width: 48px; height: 48px; place-items: center; border-radius: 14px;
  background: var(--color-hot); color: var(--color-hot-contrast); }

.contact { display: grid; gap: var(--space-6); align-items: start; }
.contact__info { display: grid; gap: var(--space-6); }
.card { padding: clamp(var(--space-4), 3vw, var(--space-8)); border: 1px solid var(--color-border); border-radius: var(--radius-lg);
  background: var(--color-surface); }
.card h2 { display: flex; align-items: center; gap: var(--space-3); margin: 0 0 var(--space-4); font-size: 1.35rem; }
.card h2 :deep(.icon) { color: var(--color-hot); }

.hours { width: 100%; border-collapse: collapse; }
.hours th, .hours td { padding: var(--space-3) var(--space-2); border-bottom: 1px solid var(--color-border); text-align: left; }
.hours tr:last-child th, .hours tr:last-child td { border-bottom: 0; }
.hours th { font-weight: 600; }
.hours td { text-align: right; font-variant-numeric: tabular-nums; }
.hours .is-closed { color: var(--color-muted); }
.hours .is-today { background: var(--color-hot-bg); color: var(--color-text); }
.hours .is-today th, .hours .is-today td { font-weight: 800; }
.hours .is-today th { border-radius: 10px 0 0 10px; }
.hours .is-today td { border-radius: 0 10px 10px 0; }
.hours__today { margin-left: var(--space-2); padding: 1px 8px; border-radius: 999px; background: var(--color-hot);
  color: var(--color-hot-contrast); font-size: .7rem; font-weight: 800; vertical-align: 2px; }

.steps { display: grid; gap: var(--space-4); margin: 0; padding: 0; list-style: none; }
.steps li { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-4); }
.steps__num { display: grid; width: 40px; height: 40px; place-items: center; border-radius: 50%;
  background: var(--color-text); color: var(--color-bg); font-weight: 900; }
.steps h3 { margin: 0; font-size: 1.05rem; }
.steps p { margin: 2px 0 0; color: var(--color-muted); }

.access { display: grid; gap: var(--space-4); margin: 0; }
.access dt { font-weight: 700; }
.access dd { margin: 2px 0 0; color: var(--color-muted); }

.contact__form { box-shadow: 0 30px 60px -40px rgba(0, 0, 0, .45); }
.contact__hint { margin: calc(-1 * var(--space-2)) 0 var(--space-6); color: var(--color-muted); font-size: .9rem; }
.contact__form textarea { resize: vertical; }
.contact__form .field input, .contact__form .field textarea { border-radius: 12px; background: var(--color-bg); }
.contact__row { display: grid; gap: 0 var(--space-4); }
.field__count { margin: 0; color: var(--color-muted); font-size: .8rem; text-align: right; font-variant-numeric: tabular-nums; }
.contact__submit { width: 100%; }
.subjects { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: 0 0 var(--space-6); padding: 0; border: 0; }
.subjects legend { margin-bottom: var(--space-2); padding: 0; font-weight: 600; }
.subjects__chip { position: relative; cursor: pointer; }
.subjects__chip input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; }
.subjects__chip span { display: inline-flex; min-height: 40px; align-items: center; padding: 0 var(--space-4);
  border: 1px solid var(--color-border); border-radius: 999px; font-size: .9rem; font-weight: 600; }
.subjects__chip input:checked + span { border-color: var(--color-text); background: var(--color-text); color: var(--color-bg); }
.subjects__chip input:focus-visible + span { outline: 3px solid var(--color-primary); outline-offset: 2px; }

.success { display: grid; justify-items: center; gap: var(--space-2); padding: var(--space-8) var(--space-4); border-radius: var(--radius-lg);
  background: var(--color-success-bg); text-align: center; }
.success p { margin: 0; font-weight: 700; }
.success .success__sub { color: var(--color-muted); font-weight: 400; }
.success__icon { display: grid; width: 56px; height: 56px; place-items: center; border-radius: 50%;
  background: var(--color-success); color: var(--color-bg); }

.faq h2 { margin: 0 0 var(--space-4); }
.faq details { border-bottom: 1px solid var(--color-border); }
.faq summary { display: flex; min-height: 60px; align-items: center; justify-content: space-between; gap: var(--space-4);
  font-weight: 700; cursor: pointer; list-style: none; }
.faq summary::-webkit-details-marker { display: none; }
.faq__chevron { flex: 0 0 auto; color: var(--color-muted); transition: transform .2s ease; }
.faq details[open] .faq__chevron { transform: rotate(180deg); }
.faq details p { max-width: 46rem; margin: 0 0 var(--space-4); color: var(--color-muted); }

@media (min-width: 40rem) {
  .quick { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .contact__row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .contact__submit { width: auto; }
}
@media (min-width: 60rem) {
  .contact { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: var(--space-8); }
  .contact__form { position: sticky; top: calc(var(--header-h) + var(--space-6)); grid-column: 2; grid-row: 1; }
  .contact__info { grid-column: 1; grid-row: 1 / span 2; }
  .faq { grid-column: 2; }
}
@media (prefers-reduced-motion: reduce) {
  .quick__card, .faq__chevron { transition: none; }
}
</style>
