<script setup>
// Note de 1 à 5 étoiles.
// Mode lecture (readonly) : une image accessible « Note : 4 sur 5 ».
// Mode saisie : de vrais boutons radio (flèches du clavier), dessinés en étoiles.
import { computed, useId } from 'vue'
import BaseIcon from './BaseIcon.vue'

const model = defineModel({ type: Number, default: 0 })
const props = defineProps({
  readonly: { type: Boolean, default: false },
  size: { type: Number, default: 20 },
  label: { type: String, default: 'Votre note' },
})
const name = useId()
const stars = [1, 2, 3, 4, 5]
const text = computed(() => model.value ? `Note : ${model.value} sur 5` : 'Pas encore noté')
</script>

<template>
  <span v-if="props.readonly" class="stars" role="img" :aria-label="text">
    <BaseIcon v-for="n in stars" :key="n" name="star" :size="size" :filled="n <= model"
      :class="['stars__icon', { 'is-on': n <= model }]" />
  </span>
  <fieldset v-else class="stars stars--input">
    <legend class="sr-only">{{ label }}</legend>
    <label v-for="n in stars" :key="n" :class="['stars__option', { 'is-on': n <= model }]"
      :title="n + (n > 1 ? ' étoiles' : ' étoile')">
      <input type="radio" :name="name" :value="n" :checked="model === n" @change="model = n" />
      <span class="sr-only">{{ n }} {{ n > 1 ? 'étoiles' : 'étoile' }}</span>
      <BaseIcon name="star" :size="size" :filled="n <= model" />
    </label>
  </fieldset>
</template>

<style scoped>
.stars { display: inline-flex; align-items: center; gap: 2px; margin: 0; padding: 0; border: 0; color: var(--color-border); }
.stars__icon.is-on, .stars__option.is-on { color: var(--color-star); }
.stars--input { gap: 0; }
.stars__option { position: relative; display: grid; width: 40px; height: 40px; place-items: center; cursor: pointer;
  border-radius: var(--radius); color: var(--color-muted); }
.stars__option:hover { background: var(--color-tint); }
.stars__option input { position: absolute; opacity: 0; pointer-events: none; }
.stars__option:has(input:focus-visible) { outline: 3px solid var(--color-primary); outline-offset: 1px; }
/* Au survol, les étoiles jusqu'au curseur s'allument */
.stars--input:hover .stars__option { color: var(--color-star); }
.stars--input .stars__option:hover ~ .stars__option { color: var(--color-muted); }
</style>
