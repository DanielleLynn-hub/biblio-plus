<script setup>
// En-tête : liens principaux + menu « Services » sur grand écran ;
// bouton hamburger et panneau latéral (tiroir) sur mobile et tablette.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLibraryStore } from '@/stores/library'
import { useFavoritesStore } from '@/stores/favorites'
import { MAIN_LINKS, SERVICES, isActiveLink } from '@/navigation'
import { openingStatus } from '@/composables/useOpening'
import ThemeToggle from './ThemeToggle.vue'
import NavDropdown from './NavDropdown.vue'
import BaseIcon from './BaseIcon.vue'

const library = useLibraryStore()
const favorites = useFavoritesStore()
const route = useRoute()
const router = useRouter()

const badges = computed(() => ({ reading: library.counts.reading, favorites: favorites.count }))
const badgeLabel = { reading: 'lecture(s) en cours', favorites: 'favori(s)' }
const isActive = (link) => isActiveLink(link, route.path)

// Le tiroir n'existe que sous 55 em ; au-delà, la navigation est à plat dans l'en-tête.
const DESKTOP = '(min-width: 55em)'
const isDesktop = ref(window.matchMedia?.(DESKTOP).matches ?? true)
let desktopQuery
function onDesktopChange() {
  isDesktop.value = desktopQuery.matches
  if (isDesktop.value) closeDrawer(false)
}

const drawerOpen = ref(false)
const drawer = ref(null)
const burger = ref(null)
const query = ref('')
const status = ref(openingStatus())

async function openDrawer() {
  status.value = openingStatus()
  drawerOpen.value = true
  await nextTick()
  drawer.value?.querySelector('[data-autofocus]')?.focus()
}
function closeDrawer(restoreFocus = true) {
  if (!drawerOpen.value) return
  drawerOpen.value = false
  if (restoreFocus) nextTick(() => burger.value?.focus())
}
defineExpose({ openDrawer })

// Piège à focus : Tab et Maj+Tab restent dans le tiroir tant qu'il est ouvert.
function onDrawerKeydown(event) {
  if (event.key === 'Escape') return closeDrawer()
  if (event.key !== 'Tab') return
  const focusables = [...drawer.value.querySelectorAll('a[href], button:not([disabled]), input')]
  const first = focusables[0]
  const last = focusables.at(-1)
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
}

function search() {
  const q = query.value.trim()
  router.push({ name: 'catalogue', query: q ? { q } : {} })
  query.value = ''
}

// La page derrière le tiroir ne défile pas
watch(drawerOpen, (open) => { document.documentElement.style.overflow = open ? 'hidden' : '' })
watch(() => route.fullPath, () => closeDrawer(false))

// La barre d'onglets mobile ouvre aussi le tiroir (bouton « Plus »)
function onOpenRequest() { openDrawer() }
onMounted(() => {
  desktopQuery = window.matchMedia?.(DESKTOP)
  desktopQuery?.addEventListener('change', onDesktopChange)
  window.addEventListener('biblio:open-menu', onOpenRequest)
})
onBeforeUnmount(() => {
  desktopQuery?.removeEventListener('change', onDesktopChange)
  window.removeEventListener('biblio:open-menu', onOpenRequest)
  document.documentElement.style.overflow = ''
})
</script>

<template>
  <header class="app-header">
    <RouterLink to="/" class="brand" aria-label="Biblio+, accueil">
      <span class="brand__mark" aria-hidden="true">
        <svg viewBox="0 0 28 28"><path d="M7 6.5h5.5a3.5 3.5 0 0 1 0 7H7zM7 13.5h6.5a3.75 3.75 0 0 1 0 7.5H7zM7 6.5V21" /></svg>
      </span>
      <span class="brand__name">Biblio<span class="brand__plus">+</span></span>
    </RouterLink>

    <nav v-if="isDesktop" class="nav" aria-label="Navigation principale">
      <ul class="nav__list">
        <li v-for="link in MAIN_LINKS" :key="link.to">
          <RouterLink :to="link.to" class="nav__link" :class="{ 'is-active': isActive(link) }"
            :aria-current="isActive(link) ? 'page' : undefined">
            {{ link.label }}
            <span v-if="link.badge && badges[link.badge]" class="badge">
              {{ badges[link.badge] }}<span class="sr-only"> {{ badgeLabel[link.badge] }}</span>
            </span>
          </RouterLink>
        </li>
        <NavDropdown />
      </ul>
    </nav>

    <div class="app-header__actions">
      <RouterLink to="/catalogue" class="icon-button" aria-label="Rechercher dans le catalogue" title="Rechercher">
        <BaseIcon name="search" :size="20" />
      </RouterLink>
      <ThemeToggle v-if="isDesktop" />
      <button v-else ref="burger" class="burger" type="button" aria-label="Menu" aria-controls="drawer"
        :aria-expanded="drawerOpen" @click="drawerOpen ? closeDrawer() : openDrawer()">
        <span class="burger__lines" aria-hidden="true"><span></span><span></span><span></span></span>
      </button>
    </div>
  </header>

  <Teleport to="body">
    <Transition name="veil">
      <div v-if="drawerOpen" class="veil" aria-hidden="true" @click="closeDrawer()"></div>
    </Transition>
    <Transition name="slide">
      <div v-if="drawerOpen" id="drawer" ref="drawer" class="drawer" role="dialog" aria-modal="true"
        aria-label="Menu de navigation" @keydown="onDrawerKeydown">
        <div class="drawer__top">
          <RouterLink to="/" class="brand" aria-label="Biblio+, accueil">
            <span class="brand__mark" aria-hidden="true">
              <svg viewBox="0 0 28 28"><path d="M7 6.5h5.5a3.5 3.5 0 0 1 0 7H7zM7 13.5h6.5a3.75 3.75 0 0 1 0 7.5H7zM7 6.5V21" /></svg>
            </span>
            <span class="brand__name">Biblio<span class="brand__plus">+</span></span>
          </RouterLink>
          <button class="icon-button" type="button" aria-label="Fermer" data-autofocus @click="closeDrawer()">
            <BaseIcon name="close" :size="20" />
          </button>
        </div>

        <form class="drawer__search" role="search" @submit.prevent="search">
          <label for="drawer-q" class="sr-only">Rechercher dans le catalogue</label>
          <BaseIcon name="search" :size="18" />
          <input id="drawer-q" v-model="query" type="search" placeholder="Un titre, un auteur…" autocomplete="off" />
        </form>

        <nav class="drawer__nav" aria-label="Navigation principale">
          <p class="drawer__group">Découvrir et lire</p>
          <ul>
            <li v-for="link in MAIN_LINKS" :key="link.to">
              <RouterLink :to="link.to" class="drawer__link" :class="{ 'is-active': isActive(link) }"
                :aria-current="isActive(link) ? 'page' : undefined">
                <BaseIcon :name="link.icon" :size="20" />
                <span>{{ link.label }}</span>
                <span v-if="link.badge && badges[link.badge]" class="badge">
                  {{ badges[link.badge] }}<span class="sr-only"> {{ badgeLabel[link.badge] }}</span>
                </span>
              </RouterLink>
            </li>
          </ul>
          <p class="drawer__group">Services</p>
          <ul>
            <li v-for="item in SERVICES" :key="item.label">
              <RouterLink :to="item.to" class="drawer__link" @click="closeDrawer(false)">
                <BaseIcon :name="item.icon" :size="20" />
                <span>{{ item.label }}</span>
                <BaseIcon class="drawer__chevron" name="chevron-right" :size="16" />
              </RouterLink>
            </li>
          </ul>
        </nav>

        <div class="drawer__foot">
          <p class="drawer__status" :class="{ 'is-open': status.open }">
            <span aria-hidden="true"></span>{{ status.label }}
          </p>
          <ThemeToggle />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.app-header { position: sticky; top: 0; z-index: 40; display: flex; height: var(--header-h); align-items: center;
  gap: var(--space-4); padding: 0 var(--gutter);
  background: color-mix(in srgb, var(--color-surface) 88%, transparent); color: var(--color-text);
  border-bottom: 1px solid var(--color-border); backdrop-filter: saturate(1.6) blur(14px); }
.app-header a { color: inherit; text-decoration: none; }

.brand { display: inline-flex; min-height: 44px; align-items: center; gap: 10px; color: var(--color-text); text-decoration: none; }
.brand__mark { display: grid; width: 36px; height: 36px; place-items: center; border-radius: 11px;
  background: var(--color-hot); color: var(--color-hot-contrast); box-shadow: 0 6px 14px -6px var(--color-hot); }
.brand__mark svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 2.6; stroke-linejoin: round; stroke-linecap: round; }
.brand__name { font-size: 1.3rem; font-weight: 850; letter-spacing: -0.04em; }
.brand__plus { color: var(--color-hot); }

.nav { flex: 1 1 auto; display: flex; justify-content: center; min-width: 0; }
.nav__list { display: flex; align-items: center; margin: 0; padding: 0; list-style: none; }
.nav__link { display: inline-flex; height: var(--header-h); align-items: center; gap: 6px; padding: 0 var(--space-3);
  font-weight: 600; white-space: nowrap; }
.nav__link:hover { color: var(--color-hot); }
.nav__link.is-active { color: var(--color-text); font-weight: 750; box-shadow: inset 0 -3px 0 var(--color-hot); }

.badge { display: inline-grid; min-width: 1.3rem; height: 1.3rem; place-items: center; padding: 0 .35rem;
  border-radius: 999px; background: var(--color-hot); color: var(--color-hot-contrast);
  font-size: .72rem; font-weight: 800; font-variant-numeric: tabular-nums; }

.app-header__actions { display: flex; align-items: center; gap: var(--space-2); margin-left: auto; }
.icon-button { display: grid; width: 44px; height: 44px; place-items: center; padding: 0; border: 1px solid var(--color-border);
  border-radius: 50%; background: var(--color-surface); color: var(--color-text); cursor: pointer; }
.icon-button:hover { border-color: var(--color-primary); color: var(--color-primary); }

/* Bouton hamburger : trois traits qui se croisent quand le tiroir est ouvert */
.burger { display: grid; width: 44px; height: 44px; place-items: center; padding: 0; border: 0; border-radius: 50%;
  background: var(--color-text); color: var(--color-bg); cursor: pointer; }
.burger__lines { position: relative; display: block; width: 18px; height: 14px; }
.burger__lines span { position: absolute; left: 0; width: 100%; height: 2px; border-radius: 2px; background: currentColor;
  transition: transform .25s ease, opacity .2s ease, top .25s ease; }
.burger__lines span:nth-child(1) { top: 0; }
.burger__lines span:nth-child(2) { top: 6px; }
.burger__lines span:nth-child(3) { top: 12px; width: 65%; }
.burger[aria-expanded='true'] .burger__lines span:nth-child(1) { top: 6px; transform: rotate(45deg); }
.burger[aria-expanded='true'] .burger__lines span:nth-child(2) { opacity: 0; }
.burger[aria-expanded='true'] .burger__lines span:nth-child(3) { top: 6px; width: 100%; transform: rotate(-45deg); }

/* Tiroir */
.veil { position: fixed; inset: 0; z-index: 80; background: rgba(8, 10, 12, .55); backdrop-filter: blur(2px); }
.drawer { position: fixed; z-index: 90; top: 0; right: 0; bottom: 0; display: flex; width: min(22rem, 88vw);
  flex-direction: column; gap: var(--space-4); padding: var(--space-3) var(--space-4) var(--space-4); overflow-y: auto;
  background: var(--color-surface); color: var(--color-text); box-shadow: -24px 0 48px rgba(0, 0, 0, .25);
  border-radius: 22px 0 0 22px; }
.drawer a { color: inherit; text-decoration: none; }
.drawer__top { display: flex; align-items: center; justify-content: space-between; }
.drawer__search { display: flex; align-items: center; gap: var(--space-2); min-height: 48px; padding: 0 var(--space-4);
  border-radius: var(--radius-pill); background: var(--color-band); color: var(--color-muted); }
.drawer__search:focus-within { outline: 2px solid var(--color-primary); }
.drawer__search input { flex: 1; min-width: 0; height: 48px; border: 0; background: transparent; color: var(--color-text); outline: 0; }
.drawer__nav ul { display: grid; gap: 2px; margin: 0 0 var(--space-4); padding: 0; list-style: none; }
.drawer__group { margin: 0 0 var(--space-2) var(--space-3); color: var(--color-muted); font-size: .74rem; font-weight: 800;
  letter-spacing: .08em; text-transform: uppercase; }
.drawer__link { display: flex; min-height: 50px; align-items: center; gap: var(--space-3); padding: 0 var(--space-3);
  border-radius: 14px; font-weight: 600; }
.drawer__link:hover { background: var(--color-tint); }
.drawer__link.is-active { background: var(--color-hot-bg); color: var(--color-hot); }
.drawer__link .badge { margin-left: auto; }
.drawer__chevron { margin-left: auto; color: var(--color-muted); }
.drawer__foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3);
  margin-top: auto; padding-top: var(--space-4); border-top: 1px solid var(--color-border); }
.drawer__status { display: inline-flex; align-items: center; gap: var(--space-2); margin: 0; color: var(--color-muted); font-size: .85rem; }
.drawer__status span { width: .55rem; height: .55rem; border-radius: 50%; background: var(--color-muted); }
.drawer__status.is-open span { background: #1fa36b; box-shadow: 0 0 0 3px rgba(31, 163, 107, .25); }

.veil-enter-active, .veil-leave-active { transition: opacity .25s ease; }
.veil-enter-from, .veil-leave-to { opacity: 0; }
.slide-enter-active, .slide-leave-active { transition: transform .3s cubic-bezier(.2, .8, .2, 1); }
.slide-enter-from, .slide-leave-to { transform: translateX(100%); }

@media (min-width: 55em) {
  .app-header { gap: var(--space-6); }
}
</style>
