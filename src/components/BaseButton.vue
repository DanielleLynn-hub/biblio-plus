<script setup>
defineProps({
  variant: { type: String, default: 'primary' }, // primary | ghost
  to: { type: [String, Object], default: null }, // lien interne si renseigné
})
</script>

<template>
  <component :is="to ? 'RouterLink' : 'button'" :to="to" :class="['btn', 'btn--' + variant]">
    <slot />
  </component>
</template>

<style scoped>
.btn { display: inline-flex; min-height: 44px; align-items: center; justify-content: center; gap: var(--space-2);
  padding: 0 var(--space-6); border: 1px solid var(--color-primary); border-radius: var(--radius);
  font: inherit; font-weight: 600; text-decoration: none; cursor: pointer; transition: filter .15s ease, background .15s ease; }
.btn--primary { background: var(--color-primary); color: var(--color-primary-contrast); }
.btn--primary:hover:not(:disabled) { filter: brightness(1.1); }
.btn--ghost { border-color: var(--color-border); background: var(--color-surface); color: var(--color-text); }
.btn--ghost:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
