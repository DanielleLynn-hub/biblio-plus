<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useBooks } from '@/composables/useBooks'
import { useFavoritesStore } from '@/stores/favorites'
import { useLibraryStore } from '@/stores/library'
import { bookContent, bookGuides } from '@/data/bookContent'
import { openingStatus } from '@/composables/useOpening'
import { upcomingEvents } from '@/composables/useEvents'
import SearchBar from '@/components/SearchBar.vue'
import BookShelf from '@/components/BookShelf.vue'
import BookListSkeleton from '@/components/BookListSkeleton.vue'
import BookCarousel from '@/components/BookCarousel.vue'
import BaseIcon from '@/components/BaseIcon.vue'

const { books, loading, error, load } = useBooks()
const favorites = useFavoritesStore()
const library = useLibraryStore()
const router = useRouter()
const query = ref('')
const status = openingStatus()
onMounted(load)

const byId = (id) => books.value.find((book) => book.id === id)
const isFree = (book) => Boolean(bookContent[book.id])
const progressOf = (id) => library.entry(id)?.progress ?? 0

// Le livre du jour change chaque jour, pour que l'accueil ne soit jamais tout à fait le même
const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86_400_000)
const spotlight = computed(() => books.value.length ? books.value[dayOfYear % books.value.length] : null)
const spotlightGuide = computed(() => spotlight.value ? bookGuides[spotlight.value.id] : null)

const reading = computed(() => library.idsByStatus('reading').map(byId).filter(Boolean))
const current = computed(() => reading.value[0] ?? null)
const featured = computed(() => books.value.slice(0, 5))
const newest = computed(() => [...books.value].sort((a, b) => b.year - a.year).slice(0, 10))
const freeToRead = computed(() => books.value.filter(isFree))
const availableCount = computed(() => books.value.filter((book) => book.available).length)

// Palmarès de l'équipe : cinq livres, chacun avec la question qu'il pose
const TOP_IDS = [1, 4, 7, 9, 3]
const top = computed(() => TOP_IDS.map(byId).filter(Boolean))

const GENRES = {
  Roman: { label: 'Romans', tone: 'ember', text: 'Des destins qui bouleversent' },
  Jeunesse: { label: 'Jeunesse', tone: 'ocean', text: 'Pour grandir en lisant' },
  Documentaire: { label: 'Documentaires', tone: 'pine', text: 'Pour comprendre le monde' },
}
const categories = computed(() => Object.keys(GENRES)
  .map((name) => ({ name, ...GENRES[name], books: books.value.filter((book) => book.category === name) }))
  .filter((genre) => genre.books.length))

const suggestions = ['Le Petit Prince', 'Harry Potter', 'Sapiens', 'Victor Hugo']

const events = upcomingEvents()
const day = (date) => date.toLocaleDateString('fr-FR', { day: 'numeric' })
const month = (date) => date.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '')
const weekday = (date) => date.toLocaleDateString('fr-FR', { weekday: 'long' })
const time = (date) => date.toLocaleTimeString('fr-FR', { hour: 'numeric', minute: '2-digit' }).replace(':', ' h ').replace(' h 00', ' h')

function searchCatalogue(value) {
  const q = value.trim()
  router.push({ name: 'catalogue', query: q ? { q } : {} })
}
</script>

<template>
  <!-- 1. Ouverture immersive : le livre du jour en toile de fond -->
  <section class="hero" aria-labelledby="hero-title">
    <div v-if="spotlight" class="hero__backdrop" aria-hidden="true">
      <img :src="spotlight.cover" alt="" width="200" height="300" />
    </div>
    <div class="hero__inner">
      <div class="hero__main">
        <p class="hero__status" :class="{ 'is-open': status.open }"><span aria-hidden="true"></span>{{ status.label }}</p>
        <h1 id="hero-title">Votre prochaine lecture <em>vous attend.</em></h1>
        <p class="hero__lead">
          Des romans qui bouleversent, des albums qui font grandir, des essais qui ouvrent les yeux.
          Empruntez-les en rayon ou lisez les grands classiques ici, tout de suite, sans rien installer.
        </p>
        <SearchBar v-model="query" class="hero__search" placeholder="Un titre, un auteur, une envie…" @search="searchCatalogue" />
        <p class="hero__trends">
          <span>On cherche souvent :</span>
          <RouterLink v-for="term in suggestions" :key="term" :to="{ name: 'catalogue', query: { q: term } }">{{ term }}</RouterLink>
        </p>
        <dl v-if="books.length" class="hero__stats">
          <div><dt>titres au catalogue</dt><dd>{{ books.length }}</dd></div>
          <div><dt>en rayon aujourd’hui</dt><dd>{{ availableCount }}</dd></div>
          <div><dt>à lire en ligne</dt><dd>{{ freeToRead.length }}</dd></div>
        </dl>
      </div>

      <article v-if="spotlight" class="spotlight" aria-labelledby="spotlight-title">
        <p class="spotlight__label"><BaseIcon name="sparkles" :size="16" /> Le livre du jour</p>
        <div class="spotlight__body">
          <img class="spotlight__cover" :src="spotlight.cover" :alt="'Couverture de ' + spotlight.title" width="200" height="300" />
          <div class="spotlight__copy">
            <h2 id="spotlight-title">{{ spotlight.title }}</h2>
            <p class="spotlight__author">{{ spotlight.author }} · {{ spotlight.year }}</p>
            <ul v-if="spotlightGuide" class="spotlight__tags" aria-label="Thèmes">
              <li v-for="theme in spotlightGuide.themes" :key="theme">#{{ theme }}</li>
            </ul>
          </div>
        </div>
        <p class="spotlight__pitch">{{ spotlightGuide?.pitch ?? spotlight.summary }}</p>
        <div class="spotlight__actions">
          <RouterLink v-if="isFree(spotlight)" class="pill pill--light" :to="{ name: 'reader', params: { id: spotlight.id } }">
            <BaseIcon name="book" :size="18" /> Lire maintenant
          </RouterLink>
          <RouterLink v-else class="pill pill--light" :to="{ name: 'book', params: { id: spotlight.id } }">
            Découvrir ce livre
          </RouterLink>
          <button type="button" class="pill pill--glass" :aria-pressed="favorites.has(spotlight.id)"
            @click="favorites.toggle(spotlight.id)">
            <BaseIcon name="star" :size="18" :filled="favorites.has(spotlight.id)" />
            {{ favorites.has(spotlight.id) ? 'Dans vos favoris' : 'Ajouter aux favoris' }}
          </button>
        </div>
      </article>
    </div>
  </section>

  <div class="page home">
    <!-- 2. Reprendre là où on s'était arrêté -->
    <section v-if="current" class="resume" aria-labelledby="resume-title">
      <img :src="current.cover" alt="" width="200" height="300" />
      <div class="resume__copy">
        <p class="eyebrow">Reprendre la lecture</p>
        <h2 id="resume-title">{{ current.title }}</h2>
        <p class="resume__author">{{ current.author }}</p>
        <div class="resume__progress" role="progressbar" :aria-valuenow="progressOf(current.id)"
          aria-valuemin="0" aria-valuemax="100" :aria-label="'Progression dans ' + current.title">
          <span :style="{ width: progressOf(current.id) + '%' }"></span>
        </div>
        <p class="resume__percent">{{ progressOf(current.id) }} % lu<template v-if="reading.length > 1">
          · <RouterLink :to="{ name: 'library' }">{{ reading.length - 1 }} autre{{ reading.length > 2 ? 's' : '' }} en cours</RouterLink></template>
        </p>
      </div>
      <RouterLink class="pill pill--hot resume__cta" :to="{ name: 'reader', params: { id: current.id } }">
        Continuer <BaseIcon name="arrow-right" :size="18" />
      </RouterLink>
    </section>

    <!-- 3. Explorer par envie -->
    <section aria-labelledby="genres-title">
      <div class="section-head">
        <div>
          <p class="eyebrow">Explorer</p>
          <h2 id="genres-title">Qu’avez-vous envie de lire ?</h2>
        </div>
      </div>
      <ul class="genres">
        <li v-for="genre in categories" :key="genre.name">
          <RouterLink class="genre" :class="'genre--' + genre.tone" :to="{ name: 'catalogue', query: { category: genre.name } }">
            <span class="genre__name">{{ genre.label }}</span>
            <span class="genre__text">{{ genre.text }}</span>
            <span class="genre__count">{{ genre.books.length }} titres</span>
            <span class="genre__covers" aria-hidden="true">
              <img v-for="book in genre.books.slice(0, 3)" :key="book.id" :src="book.cover" alt="" width="200" height="300" loading="lazy" />
            </span>
          </RouterLink>
        </li>
        <li v-if="freeToRead.length">
          <RouterLink class="genre genre--plum" :to="{ path: '/', hash: '#lire-en-ligne' }">
            <span class="genre__name">Lecture libre</span>
            <span class="genre__text">Les classiques, en entier</span>
            <span class="genre__count">{{ freeToRead.length }} œuvres</span>
            <span class="genre__covers" aria-hidden="true">
              <img v-for="book in freeToRead" :key="book.id" :src="book.cover" alt="" width="200" height="300" loading="lazy" />
            </span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <!-- 4. Coups de cœur -->
    <section aria-labelledby="featured-title">
      <div class="section-head">
        <div>
          <p class="eyebrow">Coups de cœur</p>
          <h2 id="featured-title">Ils ont conquis l’équipe</h2>
          <p>Cinq livres que nos bibliothécaires glissent volontiers entre toutes les mains.</p>
        </div>
      </div>
      <BookListSkeleton v-if="loading" :count="4" />
      <div v-else-if="error" role="alert" class="home__error">
        <p>Le catalogue n’a pas pu être chargé : {{ error }}</p>
        <button type="button" class="pill pill--outline" @click="load">Réessayer</button>
      </div>
      <BookCarousel v-else-if="featured.length" :items="featured" :favorites="favorites.ids" :interval="6000"
        @toggle-favorite="favorites.toggle" />
    </section>

    <BookShelf v-if="newest.length" title="Fraîchement arrivés en rayon" subtitle="Les parutions les plus récentes du fonds."
      :books="newest" :favorites="favorites.ids" :link="{ name: 'catalogue', query: { tri: 'year-desc' } }" link-label="Tout voir"
      @toggle-favorite="favorites.toggle" />

    <!-- 5. Palmarès -->
    <section v-if="top.length" aria-labelledby="top-title">
      <div class="section-head">
        <div>
          <p class="eyebrow">Le palmarès</p>
          <h2 id="top-title">Cinq livres qui posent les bonnes questions</h2>
        </div>
      </div>
      <ol class="ranking">
        <li v-for="(book, i) in top" :key="book.id">
          <RouterLink class="ranking__item" :to="{ name: 'book', params: { id: book.id } }">
            <span class="ranking__rank" aria-hidden="true">{{ i + 1 }}</span>
            <img :src="book.cover" alt="" width="200" height="300" loading="lazy" />
            <span class="ranking__copy">
              <span class="ranking__title">{{ book.title }}</span>
              <span class="ranking__author">{{ book.author }}</span>
              <span v-if="bookGuides[book.id]" class="ranking__question">« {{ bookGuides[book.id].question }} »</span>
            </span>
          </RouterLink>
        </li>
      </ol>
    </section>
  </div>

  <!-- 6. Lecture libre : bandeau sombre, pleine largeur -->
  <section v-if="freeToRead.length" id="lire-en-ligne" class="free" aria-labelledby="free-title">
    <div class="free__inner">
      <div class="free__intro">
        <p class="eyebrow free__eyebrow">Lecture libre · domaine public</p>
        <h2 id="free-title">Les grands classiques, en entier et sans attendre</h2>
        <p>Ouvrez le livre, lisez un chapitre dans le bus, reprenez le soir sur un autre écran :
          votre page est gardée dans Ma bibliothèque.</p>
      </div>
      <ul class="free__list">
        <li v-for="book in freeToRead" :key="book.id" class="free__card">
          <img :src="book.cover" alt="" width="200" height="300" loading="lazy" />
          <div class="free__copy">
            <span class="tag">Gratuit · intégral</span>
            <h3>{{ book.title }}</h3>
            <p class="free__author">{{ book.author }}, {{ book.year }}</p>
            <p class="free__pitch">{{ bookGuides[book.id]?.pitch ?? book.summary }}</p>
            <div v-if="progressOf(book.id)" class="free__progress" aria-hidden="true">
              <span :style="{ width: progressOf(book.id) + '%' }"></span>
            </div>
            <RouterLink class="pill pill--hot" :to="{ name: 'reader', params: { id: book.id } }"
              :aria-label="(progressOf(book.id) ? 'Reprendre ' : 'Commencer ') + book.title">
              {{ progressOf(book.id) ? `Reprendre (${progressOf(book.id)} %)` : 'Commencer à lire' }}
            </RouterLink>
          </div>
        </li>
      </ul>
    </div>
  </section>

  <div class="page home">
    <BookShelf v-for="genre in categories" :key="genre.name" :title="genre.label" :subtitle="genre.text + '.'"
      :books="genre.books" :favorites="favorites.ids"
      :link="{ name: 'catalogue', query: { category: genre.name } }" :link-label="'Tout le rayon (' + genre.books.length + ')'"
      @toggle-favorite="favorites.toggle" />

    <!-- 7. Agenda : prochaines dates calculées, triées -->
    <section id="agenda" aria-labelledby="agenda-title">
      <div class="section-head">
        <div>
          <p class="eyebrow">Agenda</p>
          <h2 id="agenda-title">Bientôt à la bibliothèque</h2>
          <p>Des rendez-vous gratuits et ouverts à tous, sans inscription : il suffit de pousser la porte.</p>
        </div>
        <RouterLink to="/contact" class="section-head__link">Venir nous voir <BaseIcon name="chevron-right" :size="16" /></RouterLink>
      </div>
      <ul class="agenda">
        <li v-for="event in events" :key="event.id" class="agenda__item">
          <p class="agenda__date">
            <span class="agenda__day">{{ day(event.date) }}</span>
            <span class="agenda__month">{{ month(event.date) }}</span>
          </p>
          <div>
            <h3>{{ event.title }}</h3>
            <p class="agenda__when"><time :datetime="event.date.toISOString()">{{ weekday(event.date) }}, {{ time(event.date) }}</time>
              · {{ event.place }}</p>
            <p class="agenda__text">{{ event.text }}</p>
            <span class="tag">{{ event.audience }}</span>
          </div>
        </li>
      </ul>
    </section>

    <!-- 8. Invitation -->
    <section class="join" aria-labelledby="join-title">
      <div>
        <h2 id="join-title">Pas encore de carte de lecteur ?</h2>
        <p>Une pièce d’identité suffit, cinq minutes à l’accueil, et le fonds entier est à vous.</p>
      </div>
      <div class="join__actions">
        <RouterLink to="/contact" class="pill pill--light">Horaires et accès</RouterLink>
        <RouterLink to="/catalogue" class="pill pill--glass">Parcourir le catalogue</RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ---------- Ouverture ---------- */
.hero { position: relative; isolation: isolate; overflow: hidden; color: #fff; background: #120f14; }
.hero__backdrop { position: absolute; z-index: -2; inset: 0; }
.hero__backdrop img { width: 100%; height: 100%; object-fit: cover; filter: blur(48px) saturate(1.5); opacity: .55; transform: scale(1.3); }
.hero::after { content: ""; position: absolute; z-index: -1; inset: 0;
  background: linear-gradient(100deg, rgba(14, 11, 16, .94) 0%, rgba(14, 11, 16, .78) 50%, rgba(14, 11, 16, .45) 100%),
    linear-gradient(0deg, rgba(14, 11, 16, .6), transparent 40%); }
.hero__inner { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-8); align-items: center; padding: clamp(2.5rem, 6vw, 5rem) var(--gutter) clamp(3rem, 6vw, 5rem); }
.hero__status { display: inline-flex; align-items: center; gap: var(--space-2); margin: 0 0 var(--space-4); padding: 6px 14px;
  border: 1px solid rgba(255, 255, 255, .18); border-radius: 999px; background: rgba(255, 255, 255, .08); font-size: .85rem; font-weight: 600; }
.hero__status span { width: .5rem; height: .5rem; border-radius: 50%; background: #a3a3a3; }
.hero__status.is-open span { background: #4ade80; box-shadow: 0 0 0 4px rgba(74, 222, 128, .25); }
.hero h1 { max-width: 13ch; margin: 0 0 var(--space-4); color: #fff; font-size: clamp(2.5rem, 5vw + 1rem, 4.6rem); line-height: 1.02; letter-spacing: -0.04em; }
.hero h1 em { color: #ffb38a; font-family: var(--font-book); font-style: italic; font-weight: 600; letter-spacing: -0.02em; }
.hero__lead { max-width: 36rem; margin: 0 0 var(--space-6); color: rgba(255, 255, 255, .82); font-size: clamp(1.02rem, .4vw + .95rem, 1.18rem); }
.hero__search :deep(.search__label) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.hero__search :deep(.search__row) { max-width: 34rem; border-color: transparent; background: #fff; color: #555; }
.hero__search :deep(.search__input) { color: #14110f; }
.hero__search :deep(.search__input::placeholder) { color: #6b6b6b; }
.hero__trends { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); margin: var(--space-4) 0 0; font-size: .88rem; }
.hero__trends span { color: rgba(255, 255, 255, .7); }
.hero__trends a { padding: 4px 12px; border: 1px solid rgba(255, 255, 255, .22); border-radius: 999px; color: #fff; text-decoration: none; }
.hero__trends a:hover { background: rgba(255, 255, 255, .12); }
.hero__stats { display: grid; grid-template-columns: repeat(3, auto); justify-content: start; gap: clamp(var(--space-4), 5vw, var(--space-6));
  margin: var(--space-8) 0 0; }
.hero__stats div { display: flex; flex-direction: column-reverse; }
.hero__stats dt { color: rgba(255, 255, 255, .7); font-size: .85rem; }
.hero__stats dd { margin: 0; font-size: clamp(1.6rem, 2vw + 1rem, 2rem); font-weight: 850; letter-spacing: -0.03em; line-height: 1.1; font-variant-numeric: tabular-nums; }
.hero :focus-visible { outline-color: #fff; }

.spotlight { padding: var(--space-6); border: 1px solid rgba(255, 255, 255, .14); border-radius: 24px;
  background: rgba(255, 255, 255, .07); backdrop-filter: blur(16px); box-shadow: 0 30px 60px -30px rgba(0, 0, 0, .6); }
.spotlight__label { display: inline-flex; align-items: center; gap: 6px; margin: 0 0 var(--space-4); color: #ffb38a;
  font-size: .78rem; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; }
.spotlight__body { display: grid; grid-template-columns: 7rem minmax(0, 1fr); gap: var(--space-4); align-items: end; }
.spotlight__cover { width: 100%; height: auto; border-radius: 8px; box-shadow: 0 18px 36px -12px rgba(0, 0, 0, .7); transform: rotate(-3deg); }
.spotlight h2 { margin: 0; color: #fff; font: 650 clamp(1.4rem, 1.2vw + 1rem, 1.9rem)/1.15 var(--font-book); letter-spacing: -0.01em; }
.spotlight__author { margin: 4px 0 0; color: rgba(255, 255, 255, .75); }
.spotlight__tags { display: flex; flex-wrap: wrap; gap: 6px; margin: var(--space-3) 0 0; padding: 0; list-style: none; }
.spotlight__tags li { padding: 2px 10px; border-radius: 999px; background: rgba(255, 255, 255, .12); font-size: .78rem; font-weight: 600; }
.spotlight__pitch { display: -webkit-box; margin: var(--space-4) 0 0; overflow: hidden; color: rgba(255, 255, 255, .85);
  -webkit-line-clamp: 4; -webkit-box-orient: vertical; line-height: 1.55; }
.spotlight__actions { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-6); }

/* ---------- Corps ---------- */
.home { display: grid; grid-template-columns: minmax(0, 1fr); gap: clamp(3rem, 6vw, 5rem); }
.home__error { padding: var(--space-4); border-left: 4px solid var(--color-danger); border-radius: var(--radius); background: var(--color-danger-bg); }

.resume { display: grid; grid-template-columns: 5rem minmax(0, 1fr); gap: var(--space-4) var(--space-6); align-items: center;
  margin-top: calc(-1 * clamp(var(--space-2), 3vw, 3rem)); padding: var(--space-4); border: 1px solid var(--color-border);
  border-radius: var(--radius-lg); background: var(--color-surface); box-shadow: 0 24px 48px -28px rgba(0, 0, 0, .35); }
.resume img { width: 100%; height: auto; border-radius: 6px; box-shadow: var(--shadow-cover); }
.resume h2 { margin: 0; font: 650 1.3rem/1.2 var(--font-book); letter-spacing: 0; }
.resume .eyebrow { margin-bottom: 4px; }
.resume__author { margin: 2px 0 0; color: var(--color-muted); }
.resume__progress { height: 6px; margin-top: var(--space-3); overflow: hidden; border-radius: 999px; background: var(--color-tint); }
.resume__progress span { display: block; height: 100%; border-radius: inherit; background: var(--color-hot); }
.resume__percent { margin: var(--space-1) 0 0; color: var(--color-muted); font-size: .85rem; font-variant-numeric: tabular-nums; }
.resume__cta { grid-column: 1 / -1; }

.genres { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); margin: 0; padding: 0; list-style: none; }
.genre { position: relative; display: flex; min-height: 10.5rem; flex-direction: column; overflow: hidden; padding: var(--space-4);
  border-radius: var(--radius-lg); color: #fff; text-decoration: none; isolation: isolate; transition: transform .2s ease; }
.genre:hover { transform: translateY(-3px); }
.genre--ember { background: linear-gradient(140deg, #7c2d12, #c2410c); }
.genre--ocean { background: linear-gradient(140deg, #1e3a8a, #2563eb); }
.genre--pine { background: linear-gradient(140deg, #134e4a, #0f766e); }
.genre--plum { background: linear-gradient(140deg, #3b0764, #7e22ce); }
.genre__name { font-size: 1.2rem; font-weight: 850; letter-spacing: -0.02em; }
.genre__text { max-width: 12rem; margin-top: 2px; opacity: .88; font-size: .86rem; line-height: 1.35; }
.genre__count { margin-top: auto; padding-top: var(--space-4); font-size: .8rem; font-weight: 700; opacity: .9; }
.genre__covers { position: absolute; z-index: -1; right: -.5rem; bottom: -1.5rem; display: flex; }
.genre__covers img { width: 3.6rem; height: auto; margin-left: -1.6rem; border-radius: 4px; box-shadow: -6px 8px 18px rgba(0, 0, 0, .45);
  transform: rotate(12deg); opacity: .95; }

.ranking { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; }
.ranking__item { display: grid; grid-template-columns: auto 4.5rem minmax(0, 1fr); gap: var(--space-3); align-items: center; height: 100%;
  padding: var(--space-3) var(--space-4) var(--space-3) var(--space-2); border-radius: var(--radius-lg); background: var(--color-band);
  color: var(--color-text); text-decoration: none; transition: background .2s ease; }
.ranking__item:hover { background: var(--color-tint); }
.ranking__rank { min-width: 2.6rem; color: transparent; font-size: 4rem; font-weight: 900; line-height: 1; text-align: center;
  -webkit-text-stroke: 2px var(--color-hot); font-variant-numeric: tabular-nums; }
.ranking__item img { width: 100%; height: auto; border-radius: 6px; box-shadow: var(--shadow-cover); }
.ranking__copy { display: grid; gap: 2px; min-width: 0; }
.ranking__title { font: 650 1.05rem/1.25 var(--font-book); }
.ranking__author { color: var(--color-muted); font-size: .86rem; }
.ranking__question { margin-top: var(--space-1); color: var(--color-text); font: italic .88rem/1.4 var(--font-book); opacity: .85; }

/* ---------- Lecture libre ---------- */
.free { margin: clamp(1rem, 4vw, 3rem) 0; color: #f5f1ec; background: radial-gradient(120% 120% at 0% 0%, #3a1d12 0%, #15110f 55%); }
.free__inner { display: grid; gap: var(--space-8); padding: clamp(3rem, 6vw, 5rem) var(--gutter); }
.free__eyebrow { color: #ffb38a; }
.free__intro h2 { max-width: 20ch; margin: 0 0 var(--space-3); color: #fff; font-size: clamp(1.8rem, 2vw + 1rem, 2.6rem); }
.free__intro p { max-width: 34rem; margin: 0; color: rgba(255, 255, 255, .78); }
.free__list { display: grid; gap: var(--space-6); margin: 0; padding: 0; list-style: none; }
.free__card { display: grid; grid-template-columns: clamp(5rem, 22vw, 7.5rem) minmax(0, 1fr); gap: clamp(var(--space-4), 4vw, var(--space-6)); align-items: start; padding: var(--space-4);
  border: 1px solid rgba(255, 255, 255, .1); border-radius: var(--radius-lg); background: rgba(255, 255, 255, .04); }
.free__card img { width: 100%; height: auto; border-radius: 8px; box-shadow: 0 18px 36px -12px rgba(0, 0, 0, .8); }
.free__copy h3 { margin: var(--space-2) 0 0; color: #fff; font: 650 1.35rem/1.2 var(--font-book); }
.free__author { margin: 2px 0 0; color: rgba(255, 255, 255, .65); font-size: .9rem; }
.free__pitch { display: -webkit-box; margin: var(--space-3) 0 var(--space-4); overflow: hidden; color: rgba(255, 255, 255, .82);
  -webkit-line-clamp: 3; -webkit-box-orient: vertical; font-size: .95rem; }
.free__progress { height: 4px; margin-bottom: var(--space-4); overflow: hidden; border-radius: 999px; background: rgba(255, 255, 255, .15); }
.free__progress span { display: block; height: 100%; background: #ffb38a; }
.free .tag { background: rgba(255, 179, 138, .16); color: #ffb38a; }
.free .pill--hot { max-width: 100%; background: #ff9a5c; color: #1a0d05; text-align: center; white-space: normal; }
.free :focus-visible { outline-color: #fff; }

/* ---------- Agenda ---------- */
.agenda { display: grid; gap: var(--space-4); margin: 0; padding: 0; list-style: none; }
.agenda__item { display: grid; grid-template-columns: 4.5rem minmax(0, 1fr); gap: var(--space-4); padding: var(--space-4);
  border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); }
.agenda__date { display: grid; align-content: center; justify-items: center; height: 4.5rem; margin: 0; border-radius: 14px;
  background: var(--color-hot-bg); color: var(--color-hot); line-height: 1; }
.agenda__day { font-size: 1.8rem; font-weight: 900; letter-spacing: -0.03em; }
.agenda__month { margin-top: 4px; font-size: .78rem; font-weight: 800; text-transform: uppercase; letter-spacing: .06em; }
.agenda h3 { margin: 0; font-size: 1.1rem; }
.agenda__when { margin: 2px 0 0; color: var(--color-muted); font-size: .88rem; }
.agenda__when time::first-letter { text-transform: uppercase; }
.agenda__text { margin: var(--space-2) 0 var(--space-3); font-size: .95rem; }

/* ---------- Invitation ---------- */
.join { display: grid; gap: var(--space-6); align-items: center; padding: clamp(var(--space-6), 5vw, 3.5rem); border-radius: 28px;
  color: #fff; background: radial-gradient(120% 160% at 100% 0%, #c2410c 0%, #7c2d12 45%, #2b1308 100%); }
.join h2 { margin: 0 0 var(--space-2); color: #fff; font-size: clamp(1.6rem, 2vw + 1rem, 2.4rem); }
.join p { max-width: 32rem; margin: 0; color: rgba(255, 255, 255, .85); }
.join__actions { display: flex; flex-wrap: wrap; gap: var(--space-3); }
.join :focus-visible { outline-color: #fff; }

@media (min-width: 40rem) {
  .resume { grid-template-columns: 5.5rem minmax(0, 1fr) auto; padding: var(--space-4) var(--space-6); }
  .resume__cta { grid-column: auto; }
  .ranking { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .agenda { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .free__card { grid-template-columns: 9rem minmax(0, 1fr); }
}
@media (min-width: 60rem) {
  .hero__inner { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 4rem; }
  .genres { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .genre { min-height: 12rem; padding: var(--space-6); }
  .ranking > li:first-child { grid-row: span 2; }
  .ranking > li:first-child .ranking__item { grid-template-columns: auto 8rem minmax(0, 1fr); }
  .ranking > li:first-child .ranking__rank { font-size: 6rem; }
  .free__inner { grid-template-columns: minmax(0, .8fr) minmax(0, 1.4fr); align-items: center; }
  .join { grid-template-columns: minmax(0, 1fr) auto; }
}
@media (min-width: 72rem) {
  .ranking { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .ranking > li:first-child { grid-row: span 2; }
  .agenda { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .agenda__item { grid-template-columns: 1fr; }
  .agenda__date { width: 4.5rem; }
}
@media (prefers-reduced-motion: reduce) {
  .genre, .ranking__item { transition: none; }
}
</style>
