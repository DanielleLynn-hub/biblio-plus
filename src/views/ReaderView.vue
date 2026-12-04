<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useBooks } from '@/composables/useBooks'
import BookPreview from '@/components/BookPreview.vue'
import { bookContent, bookGuides, getReadingSources, readingProgressKey } from '@/data/bookContent'

const props = defineProps({ id: { type: String, default: '' } })
const router = useRouter()
const { books, loading, error, load } = useBooks()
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
let readingRequest = 0

function saveProgress(chapter) {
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
      sourceError.value = 'Le texte libre n’a pas pu être chargé depuis Wikisource. Vérifie ta connexion et réessaie.'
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
      sourceError.value = 'Ce chapitre n’a pas pu être chargé. Réessaie ou ouvre la source officielle.'
    }
  } finally {
    if (requestId === readingRequest) loadingText.value = false
  }
}

function moveChapter(direction) {
  const next = chapters.value[selectedChapterIndex.value + direction]
  if (next) openChapter(next.page)
}

function openOfficialPreview() {
  if (!previewDetails.value) return
  previewDetails.value.open = true
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  previewDetails.value.scrollIntoView({ behavior, block: 'center' })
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
      <button type="button" @click="load">Réessayer</button>
    </div>
    <article v-else-if="book" class="reader">
      <nav class="reader__breadcrumb" aria-label="Fil d’Ariane">
        <RouterLink to="/">Accueil</RouterLink>
        <span aria-hidden="true">/</span>
        <RouterLink :to="{ name: 'book', params: { id: book.id } }">{{ book.title }}</RouterLink>
        <span aria-hidden="true">/</span>
        <span>Lecture</span>
      </nav>

      <header class="reader__book-heading">
        <div>
          <p class="reader__eyebrow">{{ content ? 'Lecture libre · domaine public' : 'Votre prochaine lecture' }}</p>
          <h1>{{ book.title }}</h1>
          <p class="reader__byline">Par <strong>{{ book.author }}</strong> <span>·</span> {{ book.category }}</p>
          <p class="reader__summary">{{ book.summary }}</p>
        </div>
        <img :src="book.cover" :alt="'Couverture de ' + book.title" width="200" height="300" />
      </header>

      <div class="reader__layout">
        <aside class="reader__sidebar">
          <section class="reader__about" aria-labelledby="reader-about-title">
            <p class="reader__eyebrow">Avant de lire</p>
            <h2 id="reader-about-title">L’esprit du livre</h2>
            <p>{{ guide.pitch }}</p>
            <ul class="reader__themes">
              <li v-for="theme in guide.themes" :key="theme">{{ theme }}</li>
            </ul>
            <p class="reader__question"><strong>À garder en tête</strong>{{ guide.question }}</p>
          </section>

          <section v-if="content" class="reader__contents" aria-labelledby="reader-contents-title">
            <div class="reader__contents-heading">
              <div>
                <p class="reader__eyebrow">Édition libre</p>
                <h2 id="reader-contents-title">Les chapitres</h2>
              </div>
              <span v-if="chapters.length" class="reader__chapter-count">{{ chapters.length }}</span>
            </div>
            <p class="reader__contents-note">{{ content.readingDescription }}</p>
            <label v-if="chapters.length && content.readingMode === 'table-of-contents'"
              class="reader__chapter-search" for="chapter-search">
              Filtrer le sommaire
              <input id="chapter-search" v-model="chapterSearch" type="search" placeholder="Nom du chapitre…" />
            </label>
            <label v-if="chapters.length" class="reader__chapter-select" for="chapter-select">
              Choisir un chapitre
              <select id="chapter-select" :value="selectedPage"
                :disabled="loadingText" @change="openChapter($event.target.value)">
                <option v-for="chapter in filteredChapters" :key="chapter.page" :value="chapter.page">
                  {{ chapter.label }}
                </option>
              </select>
            </label>
            <button v-if="!chapters.length" class="reader__start" type="button"
              :disabled="loadingText" @click="loadReading">
              {{ loadingText ? 'Préparation du livre…' : 'Ouvrir les chapitres' }}
            </button>
            <p v-if="loadingText" class="reader__loading" role="status">
              Chargement du sommaire et du chapitre…
            </p>
            <p v-if="sourceError" class="reader__source-error" role="alert">{{ sourceError }}</p>
            <a class="reader__source-link" :href="content.fullTextUrl" target="_blank" rel="noopener noreferrer">
              Consulter l’édition source sur Wikisource ↗
            </a>
          </section>

          <section v-else class="reader__rights-note" aria-labelledby="reader-rights-title">
            <p class="reader__eyebrow">Lecture autorisée</p>
            <h2 id="reader-rights-title">Lire dans le respect des droits</h2>
            <p>
              Le texte intégral de cette œuvre est protégé. Biblio+ ne peut pas publier ses chapitres sans licence ;
              les aperçus officiels accessibles sont proposés ci-dessous.
            </p>
            <RouterLink :to="{ name: 'book', params: { id: book.id } }">Voir la fiche et ses sources</RouterLink>
            <ul class="reader__external-sources">
              <li v-for="source in sources" :key="source.name">
                <a :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.name }}</a>
                — {{ source.description }}
              </li>
            </ul>
          </section>

          <details v-if="!content" id="official-preview" ref="previewDetails"
            class="reader__official-preview" @toggle="previewOpen = $event.currentTarget.open">
            <summary>Aperçu officiel et éditions</summary>
            <BookPreview v-if="previewOpen" :book="book" />
          </details>
        </aside>

        <section class="reader__stage" aria-label="Lecteur de livre">
          <div class="reader__toolbar" aria-label="Options de lecture">
            <span>Confort de lecture</span>
            <div>
              <button type="button" aria-label="Diminuer la taille du texte"
                :disabled="fontScale <= 0.9" @click="fontScale = Math.max(0.9, fontScale - 0.1)">
                A−
              </button>
              <button type="button" aria-label="Augmenter la taille du texte"
                :disabled="fontScale >= 1.5" @click="fontScale = Math.min(1.5, fontScale + 0.1)">
                A+
              </button>
            </div>
          </div>

          <section v-if="activeChapter" class="reader__chapter" aria-labelledby="reader-chapter-title">
            <header class="reader__chapter-heading">
              <p>{{ activeChapter.section }}</p>
              <h2 id="reader-chapter-title">{{ activeChapter.title }}</h2>
              <span v-if="chapters.length">
                Chapitre {{ selectedChapterIndex + 1 }} sur {{ chapters.length }}
              </span>
            </header>
            <article class="reader__text" :style="{ '--reader-font-scale': fontScale }">
              <p v-for="(paragraph, index) in activeChapter.paragraphs" :key="index">{{ paragraph }}</p>
            </article>
            <nav v-if="chapters.length > 1" class="reader__chapter-nav" aria-label="Navigation entre les chapitres">
              <button type="button" :disabled="selectedChapterIndex <= 0" @click="moveChapter(-1)">
                ← Précédent
              </button>
              <span>{{ selectedChapterIndex + 1 }} / {{ chapters.length }}</span>
              <button type="button" :disabled="selectedChapterIndex >= chapters.length - 1"
                @click="moveChapter(1)">
                Suivant →
              </button>
            </nav>
          </section>

          <section v-else class="reader__welcome">
            <span class="reader__ornament" aria-hidden="true">B+</span>
            <p class="reader__eyebrow">{{ content ? 'Le livre vous attend' : 'Un premier pas dans l’histoire' }}</p>
            <h2>{{ content ? 'Reprendre le fil, chapitre après chapitre.' : 'Une histoire commence par une question.' }}</h2>
            <p>{{ content ? content.readingDescription : guide.pitch }}</p>
            <button v-if="content" class="reader__start" type="button"
              :disabled="loadingText" @click="loadReading">
              {{ loadingText ? 'Préparation du livre…' : 'Commencer la lecture' }}
            </button>
            <button v-else class="reader__start" type="button"
              @click="openOfficialPreview">
              Consulter les aperçus autorisés
            </button>
            <p v-if="!content" class="reader__rights-caption">
              Un guide original est disponible ici ; le texte complet reste chez les sources qui en détiennent les droits.
            </p>
          </section>
        </section>
      </div>

      <footer class="reader__source">
        <p v-if="content">{{ content.rights }}</p>
        <p v-else>
          {{ book.title }} est une œuvre protégée. Seuls les aperçus explicitement autorisés sont présentés.
        </p>
        <a v-if="content" :href="content.sourceUrl" target="_blank" rel="noopener noreferrer">
          Vérifier la transcription et l’édition sur Wikisource ↗
        </a>
      </footer>
    </article>
  </div>
</template>

<style scoped>
.reader-page { max-width: 88rem; padding-block: var(--space-6) var(--space-8); }
.reader { max-width: 80rem; margin-inline: auto; }
.reader__breadcrumb { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-bottom: var(--space-4);
  color: var(--color-muted); font-size: .82rem; }
.reader__breadcrumb a { color: inherit; text-decoration: none; }
.reader__breadcrumb a:hover { color: var(--color-primary); }
.reader__book-heading { display: grid; grid-template-columns: minmax(0, 1fr) 8rem; align-items: center;
  gap: var(--space-6); margin-bottom: var(--space-6); padding: clamp(var(--space-4), 4vw, var(--space-6));
  border: 1px solid var(--color-border); border-radius: 1.2rem; background: var(--color-brand); }
.reader__book-heading h1 { margin: 0 0 var(--space-2); font-size: clamp(2rem, 3vw, 3.2rem); }
.reader__book-heading img { width: 7rem; aspect-ratio: 2 / 3; object-fit: cover; border-radius: .35rem; box-shadow: var(--shadow-hover); }
.reader__eyebrow { margin: 0 0 var(--space-2); color: var(--color-primary); font-size: .7rem;
  font-weight: 800; letter-spacing: .13em; text-transform: uppercase; }
.reader__byline { margin: 0; color: var(--color-muted); }
.reader__byline span { padding-inline: var(--space-1); }
.reader__summary { max-width: 45rem; margin: var(--space-3) 0 0; color: var(--color-text); }
.reader__layout { display: grid; grid-template-columns: minmax(16rem, .68fr) minmax(0, 1.32fr);
  align-items: start; gap: var(--space-4); }
.reader__sidebar { display: grid; gap: var(--space-4); }
.reader__about, .reader__contents, .reader__rights-note, .reader__official-preview {
  padding: var(--space-4); border: 1px solid var(--color-border); border-radius: 1rem;
  background: var(--color-surface); box-shadow: var(--shadow); }
.reader__about h2, .reader__contents h2, .reader__rights-note h2 { margin: 0 0 var(--space-3); font-size: 1.35rem; }
.reader__about > p:not(.reader__eyebrow) { color: var(--color-muted); font-size: .92rem; }
.reader__themes { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: var(--space-4) 0; padding: 0; list-style: none; }
.reader__themes li { padding: .3rem .6rem; border-radius: 999px; background: var(--color-tint);
  color: var(--color-primary); font-size: .75rem; font-weight: 700; }
.reader__question { display: grid; gap: var(--space-1); margin: var(--space-4) 0 0; padding-top: var(--space-3);
  border-top: 1px solid var(--color-border); font-size: .9rem; }
.reader__question strong { color: var(--color-muted); font-size: .75rem; text-transform: uppercase; }
.reader__contents-heading { display: flex; justify-content: space-between; align-items: center; gap: var(--space-2); }
.reader__chapter-count { display: grid; min-width: 2rem; height: 2rem; place-items: center;
  border-radius: 50%; background: var(--color-tint); color: var(--color-primary); font-size: .8rem; font-weight: 800; }
.reader__contents-note, .reader__rights-note > p:not(.reader__eyebrow) { color: var(--color-muted); font-size: .85rem; }
.reader__chapter-search, .reader__chapter-select { display: grid; gap: var(--space-1); margin-top: var(--space-3);
  font-size: .8rem; font-weight: 700; }
.reader__chapter-search input, .reader__chapter-select select { width: 100%; min-height: 44px;
  padding: var(--space-2); border: 1px solid var(--color-border); border-radius: .6rem;
  background: var(--color-bg); color: var(--color-text); font-size: .82rem; }
.reader__start { display: inline-flex; min-height: 46px; align-items: center; justify-content: center;
  margin-top: var(--space-3); padding: var(--space-2) var(--space-4); border: 0; border-radius: .7rem;
  background: var(--color-primary); color: var(--color-primary-contrast); font-weight: 800; cursor: pointer; }
.reader__start:disabled { cursor: wait; opacity: .65; }
.reader__loading, .reader__source-error { font-size: .82rem; }
.reader__source-error { color: var(--color-danger); }
.reader__source-link { display: inline-flex; min-height: 40px; align-items: center; margin-top: var(--space-2);
  color: var(--color-primary); font-size: .8rem; font-weight: 700; text-decoration: none; }
.reader__source-link:hover { text-decoration: underline; }
.reader__rights-note > a { display: inline-flex; min-height: 40px; align-items: center; font-size: .85rem; font-weight: 700; }
.reader__external-sources { padding-left: var(--space-4); color: var(--color-muted); font-size: .8rem; }
.reader__external-sources li { margin-block: var(--space-2); }
.reader__official-preview { padding: 0; }
.reader__official-preview summary { min-height: 52px; display: flex; align-items: center; padding: var(--space-3) var(--space-4);
  cursor: pointer; font-weight: 800; }
.reader__official-preview summary::marker { color: var(--color-accent); }
.reader__stage { min-width: 0; min-height: 40rem; overflow: hidden; border: 1px solid var(--color-border);
  border-radius: 1rem; background: var(--color-surface); box-shadow: var(--shadow); }
.reader__toolbar { display: flex; min-height: 58px; justify-content: space-between; align-items: center;
  padding: var(--space-2) var(--space-4); border-bottom: 1px solid var(--color-border);
  color: var(--color-muted); font-size: .8rem; }
.reader__toolbar > div { display: flex; gap: var(--space-2); }
.reader__toolbar button { min-width: 42px; min-height: 42px; border: 1px solid var(--color-border);
  border-radius: .6rem; background: var(--color-bg); color: var(--color-text); cursor: pointer; }
.reader__toolbar button:disabled { opacity: .45; cursor: not-allowed; }
.reader__chapter { padding: clamp(var(--space-4), 5vw, var(--space-8)); }
.reader__chapter-heading { margin: var(--space-4) auto var(--space-6); text-align: center; }
.reader__chapter-heading p { margin: 0 0 var(--space-2); color: var(--color-primary);
  font-size: .72rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
.reader__chapter-heading h2 { max-width: 25ch; margin: 0 auto var(--space-2); font-size: clamp(1.6rem, 3vw, 2.4rem); }
.reader__chapter-heading span { color: var(--color-muted); font-size: .8rem; }
.reader__text { max-width: 43rem; margin: 0 auto; font-family: var(--font-title);
  font-size: calc(1.15rem * var(--reader-font-scale)); line-height: 1.95; }
.reader__text p { margin: 0 0 1.25em; }
.reader__text p + p { text-indent: 1.2em; }
.reader__chapter-nav { display: flex; justify-content: space-between; align-items: center;
  gap: var(--space-2); max-width: 43rem; margin: var(--space-8) auto 0; padding-top: var(--space-4);
  border-top: 1px solid var(--color-border); }
.reader__chapter-nav button { min-height: 44px; padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border); border-radius: .65rem; background: var(--color-surface);
  color: var(--color-primary); font-weight: 700; cursor: pointer; }
.reader__chapter-nav button:disabled { color: var(--color-muted); cursor: not-allowed; opacity: .5; }
.reader__chapter-nav span { color: var(--color-muted); font-size: .8rem; font-variant-numeric: tabular-nums; }
.reader__welcome { display: grid; min-height: 35rem; justify-items: center; align-content: center;
  padding: clamp(var(--space-6), 7vw, 5rem); text-align: center; }
.reader__ornament { display: grid; width: 4rem; height: 4rem; place-items: center; margin-bottom: var(--space-4);
  border-radius: 1.2rem; background: var(--color-tint); color: var(--color-primary);
  font: 800 1.2rem var(--font-base); }
.reader__welcome h2 { max-width: 17ch; margin: 0 0 var(--space-3); font-size: clamp(1.8rem, 3vw, 2.5rem); }
.reader__welcome > p:not(.reader__eyebrow) { max-width: 35rem; color: var(--color-muted); }
.reader__rights-caption { font-size: .82rem; }
.reader__source { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-3);
  margin-top: var(--space-4); padding-top: var(--space-3); border-top: 1px solid var(--color-border);
  color: var(--color-muted); font-size: .8rem; }
.reader__source p { margin: 0; }
.reader__source a { font-weight: 700; }
.reader__error { padding: var(--space-4); border: 1px solid var(--color-danger); border-radius: var(--radius); }
@media (max-width: 58rem) {
  .reader__layout { grid-template-columns: 1fr; }
  .reader__sidebar { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }
  .reader__contents, .reader__official-preview { grid-column: 1 / -1; }
}
@media (max-width: 40rem) {
  .reader__book-heading { grid-template-columns: minmax(0, 1fr) 5rem; gap: var(--space-3); }
  .reader__book-heading img { width: 5rem; }
  .reader__sidebar { grid-template-columns: 1fr; }
  .reader__contents, .reader__official-preview { grid-column: auto; }
  .reader__chapter { padding: var(--space-4); }
  .reader__chapter-nav button { padding-inline: var(--space-2); font-size: .82rem; }
}
</style>
