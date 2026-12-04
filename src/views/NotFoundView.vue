<script setup>
import BaseButton from '@/components/BaseButton.vue'
</script>

<template>
  <div class="page not-found">
    <div class="not-found__art" aria-hidden="true">
      <span>404</span>
      <span class="not-found__spark">✳</span>
    </div>
    <div class="not-found__copy">
      <p class="not-found__eyebrow">On s’est égaré dans les rayons</p>
      <h1>Cette page n’est pas dans le catalogue.</h1>
      <p>Le lien a peut-être changé. Retrouvez votre chemin ou choisissez une nouvelle lecture.</p>
      <div class="not-found__actions">
        <BaseButton to="/catalogue">Explorer le catalogue</BaseButton>
        <RouterLink to="/">Retour à l’accueil</RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.not-found { display: grid; min-height: min(68vh, 42rem); grid-template-columns: minmax(12rem, .8fr) minmax(0, 1.2fr);
  align-items: center; gap: clamp(var(--space-6), 8vw, 6rem); }
.not-found__art { position: relative; display: grid; min-height: 18rem; place-items: center;
  border-radius: 1.5rem; background: linear-gradient(145deg, var(--color-ink), var(--color-ink-soft));
  color: var(--color-on-ink); }
.not-found__art > span:first-child { font: 800 clamp(5rem, 13vw, 9rem)/1 var(--font-base); letter-spacing: -.08em; }
.not-found__spark { position: absolute; top: 16%; right: 20%; color: var(--color-accent); font-size: 3rem; }
.not-found__eyebrow { color: var(--color-primary); font-size: .75rem; font-weight: 800;
  letter-spacing: .13em; text-transform: uppercase; }
.not-found__copy h1 { max-width: 13ch; margin: 0 0 var(--space-4); font-size: clamp(2.2rem, 4vw, 3.5rem); }
.not-found__copy > p:not(.not-found__eyebrow) { max-width: 34rem; color: var(--color-muted); }
.not-found__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4); margin-top: var(--space-6); }
.not-found__actions > a:last-child { min-height: 44px; display: inline-flex; align-items: center; font-weight: 700; }
@media (max-width: 42rem) {
  .not-found { min-height: auto; grid-template-columns: 1fr; gap: var(--space-6); padding-block: var(--space-8); }
  .not-found__art { min-height: 12rem; }
}
</style>
