import { ref } from 'vue'
import { defineStore } from 'pinia'

const KEY = 'biblio:reservations'

function readReservations() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export const useReservationsStore = defineStore('reservations', () => {
  const items = ref(readReservations())

  function add(reservation) {
    const item = { ...reservation, date: new Date().toISOString() }
    items.value = [...items.value, item]
    try {
      localStorage.setItem(KEY, JSON.stringify(items.value))
    } catch {
      // Keep the reservation in memory when storage is unavailable.
    }
  }

  return { items, add }
})
