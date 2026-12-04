import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useReservationsStore } from '../reservations'

describe('reservations', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('ne conserve que le livre et la date, jamais les coordonnées', () => {
    const store = useReservationsStore()

    store.add({
      bookId: 3,
      pickupDate: '2099-01-15',
      name: 'Camille Exemple',
      email: 'camille@example.com',
    })

    expect(JSON.parse(localStorage.getItem('biblio:reservations'))).toEqual([
      { bookId: 3, pickupDate: '2099-01-15', date: expect.any(String) },
    ])
  })

  it('supprime les coordonnées des demandes enregistrées par une ancienne version', () => {
    localStorage.setItem('biblio:reservations', JSON.stringify([{
      bookId: 3,
      pickupDate: '2099-01-15',
      date: '2025-01-01T00:00:00.000Z',
      name: 'Camille Exemple',
      email: 'camille@example.com',
    }]))

    const store = useReservationsStore()

    expect(store.items).toEqual([{
      bookId: 3,
      pickupDate: '2099-01-15',
      date: '2025-01-01T00:00:00.000Z',
    }])
    expect(JSON.parse(localStorage.getItem('biblio:reservations'))[0]).not.toHaveProperty('email')
    expect(JSON.parse(localStorage.getItem('biblio:reservations'))[0]).not.toHaveProperty('name')
  })
})
