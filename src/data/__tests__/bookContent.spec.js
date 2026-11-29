import { describe, expect, it } from 'vitest'
import books from '../../../public/data/books.json'
import { bookContent, getBookRights } from '../bookContent'

describe('contenu de lecture du catalogue', () => {
  it('propose une source de prévisualisation pour chaque livre du catalogue', () => {
    expect(books).toHaveLength(13)
    for (const book of books) {
      const { readingSources } = getBookRights(book)
      expect(readingSources.map((source) => source.name)).toEqual(['Google Livres', 'Open Library'])
      expect(readingSources.every((source) => source.url.includes(encodeURIComponent(book.title)))).toBe(true)
    }
  })

  it('ne fournit un extrait intégré que pour les textes documentés comme domaine public', () => {
    expect(Object.keys(bookContent).sort()).toEqual(['2', '3'])
    expect(getBookRights(books.find((book) => book.id === 1)).content).toBeUndefined()
    expect(getBookRights(books.find((book) => book.id === 3)).content.sourceUrl)
      .toContain('wikisource.org')
  })
})
