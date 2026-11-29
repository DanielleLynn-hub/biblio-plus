import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import BookCarousel from '../BookCarousel.vue'

const items = [
  { id: 1, title: 'Premier livre' },
  { id: 2, title: 'Deuxième livre' },
]

describe('BookCarousel', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('fait défiler les livres automatiquement et se met en pause au survol', async () => {
    vi.useFakeTimers()
    const wrapper = mount(BookCarousel, {
      props: { items, interval: 1000 },
      global: {
        stubs: {
          BookCard: {
            props: ['book'],
            template: '<article>{{ book.title }}</article>',
          },
        },
      },
    })
    await nextTick()

    expect(wrapper.text()).toContain('Premier livre')
    await vi.advanceTimersByTimeAsync(1000)
    await nextTick()
    expect(wrapper.text()).toContain('Deuxième livre')

    await wrapper.get('.carousel').trigger('mouseenter')
    await vi.advanceTimersByTimeAsync(2000)
    await nextTick()
    expect(wrapper.text()).toContain('Deuxième livre')

    await wrapper.get('.carousel').trigger('mouseleave')
    await vi.advanceTimersByTimeAsync(1000)
    await nextTick()
    expect(wrapper.text()).toContain('Premier livre')

    wrapper.unmount()
  })
})
