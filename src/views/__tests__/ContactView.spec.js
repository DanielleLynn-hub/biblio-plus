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

it('confirme la prise en compte d’un message valide', async () => {
  const wrapper = mount(ContactView, {
    global: { stubs: { BaseButton: { props: ['to'], template: '<button><slot /></button>' } } },
  })

  await wrapper.get('#name').setValue('Camille')
  await wrapper.get('#email').setValue('camille@example.com')
  await wrapper.get('#message').setValue('Bonjour, voici une question.')
  await wrapper.get('form').trigger('submit')

  expect(wrapper.text()).toContain('Merci Camille, votre message a bien été pris en compte.')
  expect(wrapper.find('form').exists()).toBe(false)
})
