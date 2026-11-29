import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import BaseModal from '../BaseModal.vue'

describe('BaseModal', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('traps keyboard focus and restores the opener when closed', async () => {
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()

    const wrapper = mount(BaseModal, {
      attachTo: document.body,
      props: { open: true, title: 'Réserver' },
      slots: { default: '<button type="button">Confirmer</button>' },
    })
    await nextTick()

    const dialog = document.querySelector('[role="dialog"]')
    const confirm = dialog.querySelector('button')
    const close = dialog.querySelector('.modal__close')

    expect(document.activeElement).toBe(dialog)
    confirm.focus()
    document.querySelector('.modal').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }),
    )
    expect(document.activeElement).toBe(close)

    document.querySelector('.modal').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }),
    )
    expect(document.activeElement).toBe(confirm)

    await wrapper.setProps({ open: false })
    await nextTick()
    expect(document.activeElement).toBe(opener)
    wrapper.unmount()
  })
})
