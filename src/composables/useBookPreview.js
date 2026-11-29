import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

const OPEN_LIBRARY_SEARCH = 'https://openlibrary.org/search.json'
const EDITIONS_PER_WORK = 100
const MAX_WORKS = 3
const MAX_EDITIONS = 20
const GOOGLE_BOOKS_API = 'https://www.google.com/books/jsapi.js'

let googleBooksPromise

function normalize(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

function normalizeTitle(value) {
  return normalize(value.replace(/^(?:le|la|les|l['’]|the|a|an)\s*/i, ''))
}

function matchesTitle(title, bookTitle) {
  const editionTitle = normalizeTitle(title)
  const requestedTitle = normalizeTitle(bookTitle)
  return editionTitle === requestedTitle || editionTitle.startsWith(requestedTitle)
}

function validIsbn(value) {
  const isbn = String(value || '').replace(/[^0-9X]/gi, '').toUpperCase()
  if (/^\d{13}$/.test(isbn)) {
    const checksum = [...isbn].slice(0, 12).reduce(
      (sum, digit, index) => sum + Number(digit) * (index % 2 ? 3 : 1),
      0,
    )
    return (10 - (checksum % 10)) % 10 === Number(isbn[12])
  }
  if (/^\d{9}[\dX]$/.test(isbn)) {
    const checksum = [...isbn].reduce(
      (sum, digit, index) => sum + (digit === 'X' ? 10 : Number(digit)) * (10 - index),
      0,
    )
    return checksum % 11 === 0
  }
  return false
}

function editionLanguage(edition) {
  return (edition.languages || []).map((language) => language.key?.split('/').pop() || '')
}

const languageNames = {
  fre: 'Français',
  fra: 'Français',
  fr: 'Français',
  eng: 'Anglais',
  en: 'Anglais',
  dan: 'Danois',
  deu: 'Allemand',
  ger: 'Allemand',
  spa: 'Espagnol',
  por: 'Portugais',
  ita: 'Italien',
}

function getEditionIsbn(edition) {
  const isbn = [...(edition.isbn_13 || []), ...(edition.isbn_10 || [])]
    .find(validIsbn)
  return isbn ? String(isbn).replace(/[^0-9X]/gi, '').toUpperCase() : ''
}

function mapEdition(edition) {
  const isbn = getEditionIsbn(edition)
  const languages = editionLanguage(edition)
  return {
    key: edition.key,
    isbn,
    title: edition.title || 'Édition sans titre',
    publisher: edition.publishers?.[0] || '',
    publishDate: edition.publish_date || '',
    pageCount: Number.isInteger(edition.number_of_pages) ? edition.number_of_pages : null,
    languages,
    languageLabel: languages.length
      ? languages.map((language) => languageNames[language] || language).join(', ')
      : 'Langue non renseignée',
    url: `https://openlibrary.org${edition.key}`,
  }
}

export function mapEditions(entries, bookTitle) {
  const editions = entries
    .map(mapEdition)
    .filter((edition) => edition.isbn
      && /^\/books\/[A-Za-z0-9]+$/.test(edition.key || '')
      && (!bookTitle || matchesTitle(edition.title, bookTitle))
      && (!edition.languages.length || edition.languages.some((language) => ['fre', 'fra', 'fr'].includes(language))))
  const unique = [...new Map(editions.map((edition) => [edition.isbn, edition])).values()]

  return unique
    .sort((a, b) => Number(b.languages.some((language) => ['fre', 'fra', 'fr'].includes(language)))
      - Number(a.languages.some((language) => ['fre', 'fra', 'fr'].includes(language))))
    .slice(0, MAX_EDITIONS)
}

async function loadGoogleBooksApi() {
  if (typeof window.google?.books?.DefaultViewer === 'function') return window.google.books
  if (googleBooksPromise) return googleBooksPromise

  googleBooksPromise = new Promise((resolve, reject) => {
    let script = document.querySelector('script[data-google-books-viewer]')
    let readinessCheck
    let timeout

    const cleanup = () => {
      window.clearTimeout(timeout)
      window.clearInterval(readinessCheck)
      script?.removeEventListener('load', onLoad)
      script?.removeEventListener('error', onError)
    }

    const fail = (error) => {
      cleanup()
      script?.remove()
      reject(error)
    }

    const finishWhenReady = () => {
      const api = window.google?.books
      if (typeof api?.DefaultViewer !== 'function') return false
      cleanup()
      resolve(api)
      return true
    }

    const initializeApi = () => {
      script.dataset.googleBooksLoaded = 'true'
      if (finishWhenReady()) return

      const api = window.google?.books
      if (typeof api?.load !== 'function') {
        fail(new Error('La visionneuse Google Livres n’a pas pu être initialisée.'))
        return
      }

      try {
        api.load({ language: 'fr' })
      } catch (loadError) {
        fail(new Error(`La visionneuse Google Livres n’a pas pu être initialisée : ${loadError.message}`))
        return
      }

      if (!finishWhenReady()) readinessCheck = window.setInterval(finishWhenReady, 50)
    }

    const onLoad = () => {
      initializeApi()
    }

    const onError = () => {
      fail(new Error('La visionneuse Google Livres est inaccessible.'))
    }

    timeout = window.setTimeout(() => {
      fail(new Error('Google Livres n’a pas initialisé la visionneuse dans le délai imparti.'))
    }, 12000)

    if (!script) {
      script = document.createElement('script')
      script.src = GOOGLE_BOOKS_API
      script.async = true
      script.dataset.googleBooksViewer = 'true'
    }
    script.addEventListener('load', onLoad, { once: true })
    script.addEventListener('error', onError, { once: true })
    if (script.dataset.googleBooksLoaded === 'true') initializeApi()
    else if (!script.isConnected) document.head.append(script)
  }).catch((error) => {
    googleBooksPromise = null
    throw error
  })

  return googleBooksPromise
}

async function findEditions(book, signal) {
  const params = new URLSearchParams({
    title: book.title,
    author: book.author,
    fields: 'key,title,author_name',
    limit: String(MAX_WORKS),
  })
  const searchResponse = await fetch(`${OPEN_LIBRARY_SEARCH}?${params}`, { signal })
  if (!searchResponse.ok) throw new Error(`Open Library a répondu ${searchResponse.status}.`)
  const searchData = await searchResponse.json()
  const wantedTitle = normalizeTitle(book.title)
  const wantedAuthor = normalize(book.author)
  const works = (searchData.docs || []).filter((work) => {
    const title = normalizeTitle(work.title || '')
    const authors = (work.author_name || []).map(normalize)
    return authors.some((author) => author.includes(wantedAuthor) || wantedAuthor.includes(author))
      && (title === wantedTitle || title.startsWith(wantedTitle))
      && /^\/works\/[A-Za-z0-9]+$/.test(work.key || '')
  }).slice(0, MAX_WORKS)

  const editionLists = await Promise.all(works.map(async (work) => {
    const response = await fetch(
      `https://openlibrary.org${work.key}/editions.json?limit=${EDITIONS_PER_WORK}`,
      { signal },
    )
    if (!response.ok) throw new Error(`Open Library a répondu ${response.status} aux éditions.`)
    const data = await response.json()
    return data.entries || []
  }))

  return mapEditions(editionLists.flat(), book.title)
}

export function useBookPreview(book, viewerElement) {
  const editions = ref([])
  const selectedIsbn = ref('')
  const status = ref('idle')
  const error = ref('')
  const selectedEdition = computed(() => editions.value.find((edition) => edition.isbn === selectedIsbn.value))
  let controller
  let requestId = 0
  let viewerRequestId = 0
  let viewer
  let viewerTimeout

  async function loadViewer(isbn, currentRequest) {
    if (!isbn || !viewerElement.value) return
    const currentViewerRequest = ++viewerRequestId
    window.clearTimeout(viewerTimeout)
    status.value = 'loading-viewer'
    error.value = ''
    try {
      const api = await loadGoogleBooksApi()
      if (currentRequest !== requestId || currentViewerRequest !== viewerRequestId || !viewerElement.value) return
      viewer ||= new api.DefaultViewer(viewerElement.value)
      viewerTimeout = window.setTimeout(() => {
        if (currentRequest === requestId && currentViewerRequest === viewerRequestId) {
          status.value = 'unavailable'
        }
      }, 15000)
      viewer.load(
        `ISBN:${isbn}`,
        () => {
          if (currentRequest === requestId && currentViewerRequest === viewerRequestId) {
            window.clearTimeout(viewerTimeout)
            status.value = 'unavailable'
          }
        },
        () => {
          if (currentRequest === requestId && currentViewerRequest === viewerRequestId) {
            window.clearTimeout(viewerTimeout)
            status.value = 'available'
          }
        },
      )
    } catch (loadError) {
      if (currentRequest !== requestId || currentViewerRequest !== viewerRequestId) return
      error.value = loadError.message
      status.value = 'error'
    }
  }

  async function discover(currentBook) {
    controller?.abort()
    window.clearTimeout(viewerTimeout)
    controller = new AbortController()
    const currentRequest = ++requestId
    editions.value = []
    selectedIsbn.value = ''
    status.value = 'searching'
    error.value = ''

    try {
      const matches = await findEditions(currentBook, controller.signal)
      if (currentRequest !== requestId) return
      editions.value = matches
      if (!matches.length) {
        status.value = 'unavailable'
        return
      }
      selectedIsbn.value = matches[0].isbn
      await nextTick()
      await loadViewer(selectedIsbn.value, currentRequest)
    } catch (lookupError) {
      if (lookupError.name === 'AbortError' || currentRequest !== requestId) return
      error.value = lookupError.message
      status.value = 'error'
    }
  }

  watch(book, (currentBook) => {
    if (currentBook) discover(currentBook)
  }, { immediate: true })

  watch(selectedIsbn, (isbn, previousIsbn) => {
    if (isbn && previousIsbn && isbn !== previousIsbn) {
      loadViewer(isbn, requestId)
    }
  })

  onBeforeUnmount(() => {
    requestId++
    viewerRequestId++
    window.clearTimeout(viewerTimeout)
    controller?.abort()
    viewer = null
  })

  return { editions, selectedIsbn, selectedEdition, status, error }
}
