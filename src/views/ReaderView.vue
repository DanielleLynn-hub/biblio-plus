<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBooks } from '@/composables/useBooks'
import BookPreview from '@/components/BookPreview.vue'
import BaseIcon from '@/components/BaseIcon.vue'
import { useLibraryStore } from '@/stores/library'
import { bookContent, bookGuides, getReadingSources, readingProgressKey } from '@/data/bookContent'

const props = defineProps({ id: { type: String, default: '' } })
const router = useRouter()
const { books, loading, error, load } = useBooks()
const library = useLibraryStore()
const chapterTop = ref(null)
const book = computed(() => books.value.find((item) => item.id === Number(props.id)))
const content = computed(() => bookContent[Number(props.id)])
const guide = computed(() => bookGuides[Number(props.id)])
const sources = computed(() => book.value ? getReadingSources(book.value) : [])
const chapters = ref([])
const chapterSearch = ref('')
const selectedPage = ref('')
const activeChapter = ref(null)
const loadingText = ref(false)
const sourceError = ref('')
const fontScale = ref(1)
const previewOpen = ref(false)
const previewDetails = ref(null)
const selectedChapterIndex = computed(() => chapters.value.findIndex((chapter) => chapter.page === selectedPage.value))
const filteredChapters = computed(() => {
  const query = chapterSearch.value.trim().toLocaleLowerCase()
  return query
    ? chapters.value.filter((chapter) => chapter.label.toLocaleLowerCase().includes(query))
    : chapters.value
})
const percentRead = computed(() => chapters.value.length && selectedChapterIndex.value >= 0
  ? Math.round(((selectedChapterIndex.value + 1) / chapters.value.length) * 100)
  : 0)
const nextChapter = computed(() => chapters.value[selectedChapterIndex.value + 1] ?? null)
const previousChapter = computed(() => chapters.value[selectedChapterIndex.value - 1] ?? null)
const finished = computed(() => library.entry(book.value?.id)?.status === 'read')
let readingRequest = 0

/** Reporte la position de lecture dans « Ma bibliothèque » (sans rétrograder un livre déjà terminé). */
function trackProgress(chapter) {
  if (!book.value || finished.value) return
  const index = chapters.value.findIndex((item) => item.page === chapter.page)
  if (index < 0) return
  library.setProgress(book.value.id, Math.max(1, Math.round((index / chapters.value.length) * 100)))
}

function finishBook() {
  library.setStatus(book.value.id, 'read')
}

function saveProgress(chapter) {
  trackProgress(chapter)
  try {
    localStorage.setItem(readingProgressKey, JSON.stringify({
      bookId: book.value.id,
      locator: chapter.label,
      sourcePage: chapter.page,
      updatedAt: new Date().toISOString(),
    }))
  } catch (storageError) {
    console.error('Impossible d’enregistrer la progression de lecture :', storageError)
  }
}

function savedChapterPage() {
  try {
    const progress = JSON.parse(localStorage.getItem(readingProgressKey) || 'null')
    return progress?.bookId === book.value?.id ? progress.sourcePage : ''
  } catch (storageError) {
    console.error('Impossible de lire la progression de lecture :', storageError)
    return ''
  }
}

async function fetchWikisourcePage(pageName) {
  const params = new URLSearchParams({
    action: 'parse',
    page: pageName,
    prop: 'text',
    format: 'json',
    origin: '*',
  })
  const response = await fetch(`https://fr.wikisource.org/w/api.php?${params}`)
  if (!response.ok) throw new Error(`Wikisource a répondu avec le statut ${response.status}.`)

  const result = await response.json()
  if (result?.error) throw new Error(result.error.info || 'Wikisource ne trouve pas cette page.')
  const html = result?.parse?.text?.['*']
  if (typeof html !== 'string') throw new Error('La transcription demandée est absente.')

  const parsedDocument = new DOMParser().parseFromString(html, 'text/html')
  const source = parsedDocument.querySelector('.prp-pages-output')
    ?? parsedDocument.querySelector('.mw-parser-output')
  if (!source) throw new Error('Le contenu de la transcription est introuvable.')

  source.querySelectorAll('script, style, noscript, iframe, svg').forEach((element) => element.remove())
  return source
}

function extractParagraphs(source) {
  source.querySelectorAll('.ws-noexport, .headertemplate, .mw-editsection, .pagenum, .ws-pagenum, nav')
    .forEach((element) => element.remove())
  return [...source.querySelectorAll('p')]
    .map((element) => element.textContent.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
}

function extractWorkChapters(source) {
  source.querySelectorAll('.ws-noexport, .headertemplate, .mw-editsection, .pagenum, .ws-pagenum, nav')
    .forEach((element) => element.remove())
  const result = []
  let part = ''
  let chapter

  for (const element of source.querySelectorAll('h2, h3, h4, p')) {
    const text = element.textContent.replace(/\s+/g, ' ').trim()
    if (!text) continue

    if (element.tagName === 'H2') {
      part = text
    } else if (element.tagName === 'H3' || element.tagName === 'H4') {
      chapter = {
        page: `work-${result.length + 1}`,
        section: part,
        title: `Chapitre ${text}`,
        label: `${part} · Chapitre ${text}`,
        paragraphs: [],
      }
      result.push(chapter)
    } else if (chapter && element.tagName === 'P') {
      chapter.paragraphs.push(text)
    }
  }

  return result.filter((item) => item.paragraphs.length)
}

function extractTableOfContents(source) {
  const seen = new Set()
  const result = []
  const chapterPath = /^\/wiki\/Les_Mis%C3%A9rables\/Tome_(\d+)\/Livre_(\d+)\/(\d+)$/

  for (const link of source.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href') || ''
    const match = href.match(chapterPath)
    const title = link.textContent.replace(/\s+/g, ' ').trim()
    if (!match || !title) continue

    const url = new URL(href, 'https://fr.wikisource.org')
    const page = decodeURIComponent(url.pathname.slice('/wiki/'.length)).replace(/_/g, ' ')
    if (seen.has(page)) continue
    seen.add(page)
    result.push({
      page,
      section: `Tome ${match[1]} · Livre ${match[2]}`,
      title,
      label: `Tome ${match[1]} · Livre ${match[2]} · ${match[3]} — ${title}`,
      paragraphs: [],
    })
  }

  return result
}

async function loadChapterText(chapter, requestId) {
  const source = await fetchWikisourcePage(chapter.page)
  const paragraphs = extractParagraphs(source)
  if (!paragraphs.length) throw new Error('Ce chapitre ne contient aucun passage lisible.')
  if (requestId !== readingRequest) return

  activeChapter.value = { ...chapter, paragraphs }
  selectedPage.value = chapter.page
  saveProgress(activeChapter.value)
}

async function loadReading() {
  if (!content.value?.readingMode || loadingText.value) return
  const requestId = ++readingRequest
  loadingText.value = true
  sourceError.value = ''

  try {
    if (content.value.readingMode === 'work') {
      const source = await fetchWikisourcePage(content.value.readingPage)
      const chaptersFound = extractWorkChapters(source)
      if (!chaptersFound.length) throw new Error('Le sommaire de cette œuvre est vide.')
      if (requestId !== readingRequest) return

      chapters.value = chaptersFound
      const preferredPage = savedChapterPage()
      const chapter = chaptersFound.find((item) => item.page === preferredPage) || chaptersFound[0]
      activeChapter.value = chapter
      selectedPage.value = chapter.page
      saveProgress(chapter)
    } else {
      const source = await fetchWikisourcePage(content.value.readingPage)
      const chaptersFound = extractTableOfContents(source)
      if (!chaptersFound.length) throw new Error('Aucun chapitre lisible n’a été trouvé dans le sommaire.')
      if (requestId !== readingRequest) return

      chapters.value = chaptersFound
      const preferredPage = savedChapterPage()
      const initialPage = content.value.initialReadingPage
      const chapter = chaptersFound.find((item) => item.page === preferredPage)
        || chaptersFound.find((item) => item.page === initialPage)
        || chaptersFound[0]
      await loadChapterText(chapter, requestId)
    }
  } catch (loadError) {
    if (requestId === readingRequest) {
      console.error('Impossible de charger la lecture depuis Wikisource :', loadError)
      sourceError.value = 'Le texte n’a pas pu être chargé depuis Wikisource. Vérifiez votre connexion et réessayez.'
    }
  } finally {
    if (requestId === readingRequest) loadingText.value = false
  }
}

async function openChapter(page) {
  const chapter = chapters.value.find((item) => item.page === page)
  if (!chapter || loadingText.value) return

  if (content.value.readingMode === 'work') {
    activeChapter.value = chapter
    selectedPage.value = chapter.page
    saveProgress(chapter)
    return
  }

  const requestId = ++readingRequest
  selectedPage.value = chapter.page
  activeChapter.value = null
  loadingText.value = true
  sourceError.value = ''
  try {
    await loadChapterText(chapter, requestId)
  } catch (loadError) {
    if (requestId === readingRequest) {
      console.error('Impossible de charger le chapitre depuis Wikisource :', loadError)
      sourceError.value = 'Ce chapitre n’a pas pu être chargé. Réessayez ou ouvrez la source officielle.'
    }
  } finally {
    if (requestId === readingRequest) loadingText.value = false
  }
}

/** Change de chapitre puis remonte en haut du nouveau texte : la lecture se fait toujours vers le bas. */
async function moveChapter(direction) {
  const next = chapters.value[selectedChapterIndex.value + direction]
  if (!next) return
  await openChapter(next.page)
  await nextTick()
  const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  chapterTop.value?.scrollIntoView?.({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
}

onMounted(async () => {
  await load()
  if (!book.value && !error.value) {
    router.replace({ name: 'not-found' })
    return
  }
  if (book.value) document.title = `Lecture : ${book.value.title} · Biblio+`
})
</script>

<template>
  <div class="page reader-page">
    <p v-if="loading" role="status">Chargement…</p>
    <div v-else-if="error" class="reader__error" role="alert">
      <p>{{ error }}</p>
      <button type="button" class="reader__button" @click="load">Réessayer</button>
    </div>
    <article v-else-if="book" class="reader">
      <nav class="reader__breadcrumb" aria-label="Fil d’Ariane">
        <RouterLink to="/">Accueil</RouterLink>
        <span aria-hidden="true">/</span>
        <RouterLink :to="{ name: 'book', params: { id: book.id } }">{{ book.title }}</RouterLink>
        <span aria-hidden="true">/</span>
        <span>Lecture</span>
      </nav>

      <header class="reader__head">
        <img :src="book.cover" :alt="'Couverture de ' + book.title" width="200" height="300" />
        <div>
          <p class="reader__kind">{{ content ? 'Œuvre du domaine public' : 'Œuvre protégée : aperçus autorisés' }}</p>
          <h1>{{ book.title }}</h1>
          <p class="reader__byline">{{ book.author }}, {{ book.year }}</p>
        </div>
      </header>

      <template v-if="content">
        <!-- Barre de lecture : reste visible pendant le défilement -->
        <div v-if="chapters.length" class="reader__bar">
          <details class="reader__toc">
            <summary>
              <BaseIcon name="list" :size="18" />
              Sommaire <span class="reader__chapter-count">{{ chapters.length }}</span>
            </summary>
            <div class="reader__toc-panel">
              <label v-if="content.readingMode === 'table-of-contents'" class="reader__field" for="chapter-search">
                Rechercher un chapitre
                <input id="chapter-search" v-model="chapterSearch" type="search" placeholder="Titre du chapitre" />
              </label>
              <label class="reader__field" for="chapter-select">
                Aller au chapitre
                <select id="chapter-select" :value="selectedPage" :disabled="loadingText"
                  @change="openChapter($event.target.value)">
                  <option v-for="chapter in filteredChapters" :key="chapter.page" :value="chapter.page">
                    {{ chapter.label }}
                  </option>
                </select>
              </label>
            </div>
          </details>
          <div class="reader__meter" :aria-label="`Progression : ${percentRead} %`" role="img">
            <span class="reader__meter-track"><span :style="{ width: percentRead + '%' }"></span></span>
            <span class="reader__meter-value">{{ percentRead }} %</span>
          </div>
          <div class="reader__size">
            <button type="button" aria-label="Diminuer la taille du texte"
              :disabled="fontScale <= 0.9" @click="fontScale = Math.max(0.9, fontScale - 0.1)">A−</button>
            <button type="button" aria-label="Augmenter la taille du texte"
              :disabled="fontScale >= 1.5" @click="fontScale = Math.min(1.5, fontScale + 0.1)">A+</button>
          </div>
        </div>

        <p v-if="loadingText" class="reader__status" role="status">Chargement du texte…</p>
        <p v-if="sourceError" class="reader__error" role="alert">{{ sourceError }}</p>

        <section v-if="activeChapter" ref="chapterTop" class="reader__chapter" aria-labelledby="reader-chapter-title">
          <header class="reader__chapter-heading">
            <p>{{ activeChapter.section }}</p>
            <h2 id="reader-chapter-title">{{ activeChapter.title }}</h2>
            <span>Chapitre {{ selectedChapterIndex + 1 }} sur {{ chapters.length }}</span>
          </header>
          <div class="reader__text" :style="{ '--reader-font-scale': fontScale }">
            <p v-for="(paragraph, index) in activeChapter.paragraphs" :key="index">{{ paragraph }}</p>
          </div>

          <nav class="reader__next" aria-label="Suite de la lecture">
            <button v-if="nextChapter" type="button" class="reader__next-button" :disabled="loadingText"
              @click="moveChapter(1)">
              <span>Chapitre suivant</span>
              <strong>{{ nextChapter.title }}</strong>
            </button>
            <div v-else class="reader__end">
              <p v-if="finished"><BaseIcon name="check" :size="18" /> Livre terminé. Il apparaît dans « Lus ».</p>
              <button v-else type="button" class="reader__button" @click="finishBook">J’ai terminé ce livre</button>
              <RouterLink :to="{ name: 'book', params: { id: book.id }, hash: '#avis' }">Donner mon avis</RouterLink>
            </div>
            <button v-if="previousChapter" type="button" class="reader__previous" :disabled="loadingText"
              @click="moveChapter(-1)">
              Chapitre précédent : {{ previousChapter.title }}
            </button>
          </nav>
        </section>

        <section v-else-if="!loadingText" class="reader__start-panel">
          <h2>Lire {{ book.title }} en ligne</h2>
          <p>{{ content.readingDescription }}</p>
          <button type="button" class="reader__button" :disabled="loadingText" @click="loadReading">
            Commencer la lecture
          </button>
          <div class="reader__about">
            <h3>À propos du livre</h3>
            <p>{{ guide.pitch }}</p>
            <ul class="reader__themes">
              <li v-for="theme in guide.themes" :key="theme">{{ theme }}</li>
            </ul>
          </div>
        </section>

        <footer class="reader__source">
          <p>Texte établi d’après {{ content.sourceName }}.</p>
          <a :href="content.fullTextUrl" target="_blank" rel="noopener noreferrer">
            Consulter l’édition source sur Wikisource
          </a>
        </footer>
      </template>

      <section v-else class="reader__start-panel">
        <h2>Feuilleter {{ book.title }}</h2>
        <p>{{ guide.pitch }}</p>
        <ul class="reader__themes">
          <li v-for="theme in guide.themes" :key="theme">{{ theme }}</li>
        </ul>
        <p>Le texte intégral se lit chez les éditeurs et les plateformes qui en détiennent les droits :</p>
        <ul class="reader__external-sources">
          <li v-for="source in sources" :key="source.name">
            <a :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.name }}</a>
            — {{ source.description }}
          </li>
        </ul>
        <details id="official-preview" ref="previewDetails" class="reader__official-preview"
          @toggle="previewOpen = $event.currentTarget.open">
          <summary>Aperçu officiel et éditions</summary>
          <BookPreview v-if="previewOpen" :book="book" />
        </details>
      </section>
    </article>
  </div>
</template>

<style scoped>
.reader { max-width: 46rem; margin-inline: auto; }
.reader__breadcrumb { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-bottom: var(--space-6); color: var(--color-muted);
  font-size: .9rem; }
.reader__head { display: grid; grid-template-columns: 5rem minmax(0, 1fr); gap: var(--space-4); align-items: center;
  margin-bottom: var(--space-6); }
.reader__head img { width: 100%; height: auto; border-radius: 3px; box-shadow: var(--shadow-hover); }
.reader__kind { margin: 0 0 var(--space-1); color: var(--color-muted); font-size: .9rem; font-weight: 600; }
.reader__head h1 { margin: 0; font: 600 clamp(1.8rem, 3vw, 2.6rem)/1.15 var(--font-book); letter-spacing: 0; }
.reader__byline { margin: var(--space-1) 0 0; color: var(--color-muted); }

.reader__bar { position: sticky; top: var(--header-h); z-index: 20; display: flex; flex-wrap: wrap; align-items: center;
  gap: var(--space-3); margin: 0 calc(-1 * var(--space-4)) var(--space-6); padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); box-shadow: var(--shadow); }
.reader__toc { position: relative; }
.reader__toc summary { display: inline-flex; min-height: 40px; align-items: center; gap: var(--space-2); padding: 0 var(--space-3);
  border: 1px solid var(--color-border); border-radius: var(--radius); font-weight: 600; cursor: pointer; list-style: none; }
.reader__toc summary::-webkit-details-marker { display: none; }
.reader__toc[open] summary { border-color: var(--color-primary); color: var(--color-primary); }
.reader__chapter-count { min-width: 1.5rem; padding: 0 .35rem; border-radius: 999px; background: var(--color-tint);
  color: var(--color-muted); font-size: .78rem; text-align: center; }
.reader__toc-panel { position: absolute; top: calc(100% + 8px); left: 0; z-index: 30; display: grid; gap: var(--space-3);
  width: min(26rem, 80vw); padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg);
  background: var(--color-surface); box-shadow: var(--shadow-hover); }
.reader__field { display: grid; gap: var(--space-1); font-size: .9rem; font-weight: 600; }
.reader__field input, .reader__field select { width: 100%; min-height: 44px; padding: 0 var(--space-3); font: inherit; font-weight: 400;
  border: 1px solid var(--color-border); border-radius: var(--radius); background: var(--color-surface); color: var(--color-text); }
.reader__meter { display: flex; flex: 1 1 8rem; align-items: center; gap: var(--space-2); min-width: 8rem; }
.reader__meter-track { flex: 1 1 auto; height: 6px; overflow: hidden; border-radius: 999px; background: var(--color-tint); }
.reader__meter-track span { display: block; height: 100%; border-radius: inherit; background: var(--color-chart); transition: width .3s ease; }
.reader__meter-value { color: var(--color-muted); font-size: .85rem; font-variant-numeric: tabular-nums; }
.reader__size { display: flex; gap: var(--space-1); }
.reader__size button { min-width: 40px; min-height: 40px; border: 1px solid var(--color-border); border-radius: var(--radius);
  background: var(--color-surface); color: var(--color-text); font: inherit; font-weight: 600; cursor: pointer; }
.reader__size button:disabled { opacity: .45; cursor: not-allowed; }

.reader__status { color: var(--color-muted); }
.reader__error { padding: var(--space-3) var(--space-4); border-left: 4px solid var(--color-danger); background: var(--color-danger-bg); }

.reader__chapter { scroll-margin-top: 140px; }
.reader__chapter-heading { margin: var(--space-6) 0 var(--space-8); text-align: center; }
.reader__chapter-heading p { margin: 0 0 var(--space-2); color: var(--color-muted); font-size: .9rem; }
.reader__chapter-heading h2 { margin: 0 0 var(--space-2); font: 600 clamp(1.6rem, 3vw, 2.2rem)/1.2 var(--font-book); letter-spacing: 0; }
.reader__chapter-heading span { color: var(--color-muted); font-size: .85rem; }
.reader__text { font-family: var(--font-book); font-size: calc(1.15rem * var(--reader-font-scale)); line-height: 1.85; }
.reader__text p { margin: 0 0 1.1em; text-align: justify; hyphens: auto; }
.reader__text p + p { text-indent: 1.5em; }

.reader__next { display: grid; gap: var(--space-3); margin: var(--space-8) 0; padding-top: var(--space-6); border-top: 1px solid var(--color-border); }
.reader__next-button { display: grid; gap: 2px; width: 100%; padding: var(--space-4) var(--space-6); border: 0; border-radius: var(--radius-lg);
  background: var(--color-primary); color: var(--color-primary-contrast); font: inherit; text-align: left; cursor: pointer; }
.reader__next-button span { font-size: .85rem; opacity: .85; }
.reader__next-button strong { font: 600 1.2rem/1.3 var(--font-book); }
.reader__next-button:hover:not(:disabled) { filter: brightness(1.1); }
.reader__previous { justify-self: start; min-height: 44px; padding: 0; border: 0; background: none; color: var(--color-primary);
  font: inherit; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.reader__end { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4); padding: var(--space-4) var(--space-6);
  border-radius: var(--radius-lg); background: var(--color-success-bg); }
.reader__end p { display: inline-flex; align-items: center; gap: var(--space-2); margin: 0; font-weight: 600; }
.reader__end a { font-weight: 600; }

.reader__button { display: inline-flex; min-height: 48px; align-items: center; padding: 0 var(--space-6); border: 0;
  border-radius: var(--radius); background: var(--color-primary); color: var(--color-primary-contrast); font: inherit;
  font-weight: 600; cursor: pointer; }
.reader__button:disabled { opacity: .6; cursor: wait; }
.reader__start-panel { padding: clamp(var(--space-4), 5vw, var(--space-8)); border: 1px solid var(--color-border);
  border-radius: var(--radius-lg); background: var(--color-surface); }
.reader__start-panel h2 { margin-top: 0; }
.reader__start-panel > p { color: var(--color-muted); }
.reader__about { margin-top: var(--space-8); padding-top: var(--space-6); border-top: 1px solid var(--color-border); }
.reader__about h3 { margin: 0 0 var(--space-2); }
.reader__about p { color: var(--color-muted); }
.reader__themes { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: var(--space-3) 0; padding: 0; list-style: none; }
.reader__themes li { padding: .2rem .6rem; border: 1px solid var(--color-border); border-radius: var(--radius); font-size: .85rem; }
.reader__external-sources { padding-left: var(--space-6); }
.reader__external-sources li { margin-block: var(--space-2); }
.reader__official-preview { margin-top: var(--space-6); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; }
.reader__official-preview summary { min-height: 52px; display: flex; align-items: center; padding: 0 var(--space-4);
  font-weight: 600; cursor: pointer; }
.reader__official-preview summary::marker { color: var(--color-primary); }
.reader__source { margin-top: var(--space-8); padding-top: var(--space-4); border-top: 1px solid var(--color-border);
  color: var(--color-muted); font-size: .85rem; }
.reader__source p { margin: 0 0 var(--space-1); }

@media (max-width: 40rem) {
  .reader__bar { top: 61px; margin-inline: 0; padding: var(--space-2); }
  .reader__text p { text-align: left; }
}
@media (prefers-reduced-motion: reduce) {
  .reader__meter-track span { transition: none; }
}
</style>
