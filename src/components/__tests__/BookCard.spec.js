import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BookCard from '../BookCard.vue'

const book = {
  id: 1,
  title: 'Germinal',
  author: 'Émile Zola',
  category: 'Roman',
  year: 1885,
  available: true,
  cover: '/covers/germinal.jpg',
}

describe('BookCard', () => {
  it('affiche le titre et le statut', () => {
    const wrapper = mount(BookCard, {
      props: { book },
      global: {
        stubs: {
          RouterLink: { props: ['to'], template: '<a :href="to?.params?.id ? `/livres/${to.params.id}` : \'/\'\"><slot /></a>' },
        },
      },
    })
    expect(wrapper.text()).toContain('Germinal')
    expect(wrapper.text()).toContain('Disponible')
  })

  it('emet toggle-favorite au clic', async () => {
    const wrapper = mount(BookCard, {
      props: { book },
      global: { stubs: { RouterLink: true } },
    })
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('toggle-favorite')[0]).toEqual([1])
  })
})
