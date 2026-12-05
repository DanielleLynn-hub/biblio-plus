import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', meta: { title: 'Accueil' }, component: HomeView },
    { path: '/catalogue', name: 'catalogue', meta: { title: 'Catalogue' }, component: () => import('@/views/CatalogueView.vue') },
    { path: '/livres/:id', name: 'book', meta: { title: 'Fiche livre' }, props: true, component: () => import('@/views/BookView.vue') },
    { path: '/lire/:id', name: 'reader', meta: { title: 'Lecture' }, props: true, component: () => import('@/views/ReaderView.vue') },
    { path: '/ma-bibliotheque', name: 'library', meta: { title: 'Ma bibliothèque' }, component: () => import('@/views/LibraryView.vue') },
    { path: '/favoris', name: 'favorites', meta: { title: 'Mes favoris' }, component: () => import('@/views/FavoritesView.vue') },
    { path: '/droits-et-sources', name: 'rights', meta: { title: 'Droits et sources' }, component: () => import('@/views/RightsView.vue') },
    { path: '/contact', name: 'contact', meta: { title: 'Infos pratiques' }, component: () => import('@/views/ContactView.vue') },
    { path: '/:pathMatch(.*)*', name: 'not-found', meta: { title: 'Page introuvable' }, component: () => import('@/views/NotFoundView.vue') },
  ],
  // Les ancres (#agenda, #lire-en-ligne) défilent jusqu'à la section, sous l'en-tête collant
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return new Promise((resolve) => {
      setTimeout(() => resolve({ el: to.hash, top: 84, behavior: 'smooth' }), to.path === from.path ? 0 : 350)
    })
    return { top: 0 }
  },
})

// Garde de navigation : le titre de l'onglet suit la page courante
router.beforeEach((to) => {
  document.title = (to.meta.title ? to.meta.title + ' · ' : '') + 'Biblio+'
})

export default router
