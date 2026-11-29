import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent, ref } from 'vue'
import { mapEditions, useBookPreview } from '../useBookPreview'

afterEach(() => {
  vi.unstubAllGlobals()
  document.querySelector('script[data-google-books-viewer]')?.remove()
})

describe('mapEditions', () => {
  it('keeps valid French or unspecified-language ISBN editions and prioritizes French', () => {
    const editions = mapEditions([
      {
        key: '/books/OL1M',
        title: 'Edition inconnue',
        isbn_13: ['9780000000019'],
        languages: [],
      },
      {
        key: '/books/OL2M',
        title: 'Édition anglaise',
        isbn_13: ['9780000000002'],
        languages: [{ key: '/languages/eng' }],
      },
      {
        key: '/books/OL3M',
        title: 'Édition française',
        isbn_13: ['9780306406157'],
        languages: [{ key: '/languages/fre' }],
      },
      {
        key: '/books/OL4M',
        title: 'ISBN invalide',
        isbn_13: ['9780306406158'],
        languages: [{ key: '/languages/fre' }],
      },
    ])

    expect(editions.map(({ title }) => title)).toEqual([
      'Édition française',
      'Edition inconnue',
    ])
    expect(editions[0].languageLabel).toBe('Français')
    expect(editions[1].languageLabel).toBe('Langue non renseignée')
  })

  it('excludes related editions whose titles do not match the requested book', () => {
    const editions = mapEditions([
      {
        key: '/books/OL5M',
        title: 'J’apprends à compter avec Le Petit Prince',
        isbn_13: ['9780000000002'],
        languages: [{ key: '/languages/fre' }],
      },
      {
        key: '/books/OL6M',
        title: 'Le Petit Prince',
        isbn_13: ['9780000000019'],
        languages: [{ key: '/languages/fre' }],
      },
    ], 'Le Petit Prince')

    expect(editions.map(({ title }) => title)).toEqual(['Le Petit Prince'])
  })

  it('initializes the embedded viewer when the Google loader exposes it asynchronously', async () => {
    const viewerLoad = vi.fn((_identifier, _notFound, onSuccess) => onSuccess())
    const DefaultViewer = class {
      load(...args) {
        viewerLoad(...args)
      }
    }
    const googleLoad = vi.fn(() => {
      window.google.books.DefaultViewer = DefaultViewer
    })
    vi.stubGlobal('google', { books: { load: googleLoad } })
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          docs: [{ key: '/works/OL1W', title: 'Test Book', author_name: ['Test Author'] }],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          entries: [{
            key: '/books/OL1M',
            title: 'Test Book',
            isbn_13: ['9780306406157'],
            languages: [{ key: '/languages/fre' }],
          }],
        }),
      }))

    const TestComponent = defineComponent({
      setup() {
        const viewerElement = ref(null)
        const preview = useBookPreview(
          ref({ title: 'Test Book', author: 'Test Author' }),
          viewerElement,
        )
        return { preview, viewerElement }
      },
      template: '<div ref="viewerElement">{{ preview.status }}</div>',
    })
    const wrapper = mount(TestComponent)

    await vi.waitFor(() => {
      expect(document.querySelector('script[data-google-books-viewer]')).toBeTruthy()
    })
    document.querySelector('script[data-google-books-viewer]').dispatchEvent(new Event('load'))
    await flushPromises()

    expect(googleLoad).toHaveBeenCalledWith({ language: 'fr' })
    expect(viewerLoad).toHaveBeenCalledWith('ISBN:9780306406157', expect.any(Function), expect.any(Function))
    expect(wrapper.text()).toBe('available')
    wrapper.unmount()
  })
})
