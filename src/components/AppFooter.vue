<script setup>
const year = new Date().getFullYear()
</script>

<template>
  <footer class="app-footer">
    <div class="app-footer__inner">
      <div>
        <RouterLink class="app-footer__brand" to="/">Biblio+</RouterLink>
        <p>Bibliothèque municipale. Ouverte du mardi au samedi, de 10 h à 18 h.</p>
      </div>
      <nav aria-label="Liens utiles">
        <RouterLink to="/catalogue">Explorer le catalogue</RouterLink>
        <RouterLink to="/contact">Infos pratiques et contact</RouterLink>
        <RouterLink to="/droits-et-sources">Droits et sources</RouterLink>
      </nav>
    </div>
    <p class="app-footer__fineprint">© {{ year }} Biblio+</p>
  </footer>
</template>

<style scoped>
.app-footer { padding: var(--space-8) var(--gutter) var(--space-4);
  background: var(--color-ink); color: var(--color-on-ink); }
.app-footer__inner { display: flex; max-width: 76rem; justify-content: space-between;
  align-items: start; gap: var(--space-8); margin-inline: auto; }
.app-footer__brand { color: inherit; font-size: 1.2rem; font-weight: 700; text-decoration: none; }
.app-footer__inner p { max-width: 25rem; margin: var(--space-2) 0 0; color: var(--color-on-ink); opacity: .78; }
.app-footer__inner nav { display: flex; flex-wrap: wrap; gap: var(--space-4) var(--space-6); }
.app-footer__inner nav a { min-height: 44px; display: inline-flex; align-items: center;
  color: var(--color-on-ink); text-decoration: none; }
.app-footer__inner nav a:hover { text-decoration: underline; text-underline-offset: 3px; }
.app-footer__fineprint { max-width: 76rem; margin: var(--space-6) auto 0;
  padding-top: var(--space-4); border-top: 1px solid rgba(255, 255, 255, .14);
  color: var(--color-on-ink); opacity: .7; font-size: .85rem; }
.app-footer a { color: inherit; }
.app-footer :focus-visible { outline-color: var(--color-on-ink); }
@media (max-width: 40rem) {
  .app-footer__inner { flex-direction: column; gap: var(--space-4); }
  .app-footer__inner nav { flex-direction: column; gap: 0; }
}
</style>
