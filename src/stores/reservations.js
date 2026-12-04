import { ref } from 'vue'
import { defineStore } from 'pinia'

const KEY = 'biblio:reservations'

function readReservations() {
  let stored
  let serialized
  try {
    serialized = localStorage.getItem(KEY) ?? '[]'
    stored = JSON.parse(serialized)
  } catch (error) {
    console.error('Impossible de lire les demandes de réservation locales :', error)
    return []
  }

  if (!Array.isArray(stored)) return []

  const items = stored
    .filter((item) => item && Number.isInteger(Number(item.bookId)) && item.pickupDate && item.date)
    .map(({ bookId, pickupDate, date }) => ({ bookId: Number(bookId), pickupDate, date }))

  if (serialized !== JSON.stringify(items)) {
    try {
      localStorage.setItem(KEY, JSON.stringify(items))
    } catch (error) {
      console.error('Impossible de supprimer les anciennes coordonnées des demandes locales :', error)
      try {
        localStorage.removeItem(KEY)
      } catch (removeError) {
        console.error('Impossible de supprimer les anciennes demandes locales :', removeError)
      }
    }
  }

  return items
}

export const useReservationsStore = defineStore('reservations', () => {
  const items = ref(readReservations())

  function add({ bookId, pickupDate }) {
    const item = { bookId, pickupDate, date: new Date().toISOString() }
    const nextItems = [...items.value, item]
    localStorage.setItem(KEY, JSON.stringify(nextItems))
    items.value = nextItems
  }

  return { items, add }
})
