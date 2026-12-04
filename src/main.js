// Polices hébergées avec l'application (aucun appel à un service externe)
import '@fontsource-variable/literata'
import '@fontsource-variable/public-sans'
import './assets/tokens.css'
import './assets/base.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import { reportWebVitals } from './reportWebVitals'

createApp(App).use(createPinia()).use(router).mount('#app')

if (import.meta.env.PROD) {
  reportWebVitals()
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch((error) => {
        console.error('Échec de l’enregistrement du service worker :', error)
      })
    })
  }
}
