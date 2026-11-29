import { it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ContactView from '../ContactView.vue'

it("affiche les erreurs d'un formulaire vide", async () => {
  const wrapper = mount(ContactView, {
    global: { stubs: { BaseButton: { props: ['to'], template: '<button><slot /></button>' } } },
  })
  await wrapper.get('form').trigger('submit')
  expect(wrapper.text()).toContain('Adresse e-mail invalide.')
  expect(wrapper.text()).toContain('Votre nom est requis.')
})
