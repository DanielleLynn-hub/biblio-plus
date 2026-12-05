import { describe, it, expect } from 'vitest'
import { nextOccurrence, upcomingEvents, RECURRING_EVENTS } from '../useEvents'

const byId = (id) => RECURRING_EVENTS.find((event) => event.id === id)

describe('useEvents', () => {
  it('trouve le mercredi suivant pour l’heure du conte', () => {
    // Vendredi 4 décembre 2026
    const date = nextOccurrence(byId('conte'), new Date(2026, 11, 4, 9))
    expect(date).toEqual(new Date(2026, 11, 9, 10, 30))
  })

  it('garde l’occurrence du jour si l’heure n’est pas passée', () => {
    const date = nextOccurrence(byId('conte'), new Date(2026, 11, 9, 9))
    expect(date).toEqual(new Date(2026, 11, 9, 10, 30))
  })

  it('passe au premier jeudi du mois suivant une fois le club passé', () => {
    // Le premier jeudi de décembre 2026 est le 3 : on attend le 7 janvier 2027
    const date = nextOccurrence(byId('club'), new Date(2026, 11, 4))
    expect(date).toEqual(new Date(2027, 0, 7, 18))
  })

  it('calcule le dernier samedi du mois pour le troc', () => {
    const date = nextOccurrence(byId('troc'), new Date(2026, 11, 4))
    expect(date).toEqual(new Date(2026, 11, 26, 10))
  })

  it('trie les événements du plus proche au plus lointain', () => {
    const events = upcomingEvents(new Date(2026, 11, 4, 9))
    expect(events.map((event) => event.id)).toEqual(['atelier', 'conte', 'troc', 'club'])
    expect(events.every((event, i) => i === 0 || events[i - 1].date <= event.date)).toBe(true)
  })
})
