import { describe, expect, it } from 'vitest'
import { openingStatus } from '../useOpening'

// Décembre 2026 : le 1er est un mardi
const at = (day, hour) => new Date(2026, 11, day, hour, 0)

describe('openingStatus', () => {
  it('indique l’ouverture un mardi à 15 h', () => {
    expect(openingStatus(at(1, 15))).toEqual({ open: true, label: 'Ouvert aujourd’hui jusqu’à 18 h' })
  })
  it('annonce l’ouverture du jour avant 10 h', () => {
    expect(openingStatus(at(1, 8)).label).toBe('Fermé, ouverture aujourd’hui à 10 h')
  })
  it('annonce le lendemain après la fermeture', () => {
    expect(openingStatus(at(1, 19)).label).toBe('Fermé, réouverture demain à 10 h')
  })
  it('renvoie au mardi le dimanche', () => {
    expect(openingStatus(at(6, 12)).label).toBe('Fermé, réouverture mardi à 10 h')
  })
})
