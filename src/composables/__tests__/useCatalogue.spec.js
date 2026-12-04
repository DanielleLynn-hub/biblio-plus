import { describe, it, expect } from 'vitest'
import {
  normalize, authorSortKey, callNumber, filterBooks, sortBooks, categoryCounts,
  criteriaFromQuery, criteriaToQuery,
} from '../useCatalogue'

const books = [
  { id: 1, title: 'Le Petit Prince', author: 'Antoine de Saint-Exupéry', category: 'Roman', year: 1943, available: true },
  { id: 2, title: 'Germinal', author: 'Émile Zola', category: 'Roman', year: 1885, available: false },
  { id: 3, title: 'Sapiens', author: 'Yuval Noah Harari', category: 'Documentaire', year: 2011, available: true },
  { id: 4, title: 'Matilda', author: 'Roald Dahl', category: 'Jeunesse', year: 1988, available: false },
  { id: 5, title: 'Émile ou De l’éducation', author: 'Jean-Jacques Rousseau', category: 'Documentaire', year: 1762, available: true },
]
const titles = (list) => list.map((book) => book.title)

describe('normalize et authorSortKey', () => {
  it('ignore la casse et les accents', () => {
    expect(normalize('  Émile ZOLA ')).toBe('emile zola')
  })
  it('retient le nom de famille', () => {
    expect(authorSortKey('Simone de Beauvoir')).toBe('Beauvoir')
  })
})

describe('callNumber', () => {
  it('compose la cote comme une étiquette de bibliothèque', () => {
    expect(callNumber({ category: 'Roman', author: 'Émile Zola' })).toBe('R ZOL')
    expect(callNumber({ category: 'Jeunesse', author: 'Roald Dahl' })).toBe('JR DAH')
    expect(callNumber({ category: 'Documentaire', dewey: '305.4', author: 'Simone de Beauvoir' })).toBe('305.4 BEA')
    expect(callNumber({ category: 'Roman', author: 'Antoine de Saint-Exupéry' })).toBe('R SAI')
  })
  it('permet de chercher un livre par sa cote', () => {
    expect(filterBooks(books, { q: 'r zol' }).map((book) => book.title)).toEqual(['Germinal'])
  })
})

describe('filterBooks', () => {
  it('trouve un auteur sans saisir les accents', () => {
    expect(titles(filterBooks(books, { q: 'emile zola' }))).toEqual(['Germinal'])
  })
  it('combine catégorie, disponibilité et époque', () => {
    const result = filterBooks(books, { category: 'Documentaire', availability: 'available', period: 'since-2000' })
    expect(titles(result)).toEqual(['Sapiens'])
  })
  it('ne garde que les livres empruntés', () => {
    expect(titles(filterBooks(books, { availability: 'borrowed' }))).toEqual(['Germinal', 'Matilda'])
  })
})

describe('sortBooks', () => {
  it('classe les titres avec les accents à leur place', () => {
    expect(titles(sortBooks(books, 'title-asc'))).toEqual(
      ['Émile ou De l’éducation', 'Germinal', 'Le Petit Prince', 'Matilda', 'Sapiens'])
  })
  it('trie par nom d’auteur et par date', () => {
    expect(titles(sortBooks(books, 'author-asc'))[0]).toBe('Matilda') // Dahl
    expect(titles(sortBooks(books, 'year-desc'))[0]).toBe('Sapiens')
    expect(titles(sortBooks(books, 'year-asc'))[0]).toBe('Émile ou De l’éducation')
  })
  it('met les livres disponibles en premier', () => {
    const result = sortBooks(books, 'available-first')
    expect(result.slice(0, 3).every((book) => book.available)).toBe(true)
  })
  it('classe par pertinence quand une recherche est saisie', () => {
    // « emile » commence le titre de Rousseau : il passe devant Germinal (auteur Émile Zola)
    expect(titles(sortBooks(filterBooks(books, { q: 'emile' }), 'relevance', 'emile')))
      .toEqual(['Émile ou De l’éducation', 'Germinal'])
  })
  it('ne modifie pas le tableau reçu', () => {
    const copy = [...books]
    sortBooks(books, 'title-desc')
    expect(books).toEqual(copy)
  })
})

describe('categoryCounts', () => {
  it('compte chaque catégorie selon les autres filtres actifs', () => {
    expect(categoryCounts(books, { availability: 'available' })).toEqual([
      { name: 'Documentaire', count: 2 },
      { name: 'Jeunesse', count: 0 },
      { name: 'Roman', count: 1 },
    ])
  })
})

describe('paramètres d’URL', () => {
  it('ignore les valeurs inconnues et applique les valeurs par défaut', () => {
    expect(criteriaFromQuery({ tri: 'n-importe-quoi', page: '-3', dispo: 'x' })).toMatchObject(
      { sort: 'relevance', page: 1, availability: '', view: 'grille' })
  })
  it('fait l’aller-retour sans perte et garde une URL courte', () => {
    const query = { q: 'hugo', category: 'Roman', dispo: 'available', tri: 'year-desc', vue: 'liste', page: '2' }
    expect(criteriaToQuery(criteriaFromQuery(query))).toEqual(query)
    expect(criteriaToQuery(criteriaFromQuery({}))).toEqual({})
  })
})
