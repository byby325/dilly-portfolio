import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'

import ImageModal from './ImageModal.vue'

const wrappers: VueWrapper[] = []

function mountModal(
  props: {
    open: boolean
    title?: string
    images?: Array<
      | string
      | {
          id: string
          src: string
          srcset?: string
          sizes?: string
          width?: number
          height?: number
        }
    >
  } = { open: true },
) {
  const mountTarget = document.createElement('div')
  document.body.append(mountTarget)

  const wrapper = mount(ImageModal, {
    attachTo: mountTarget,
    props: {
      title: 'Online Reservation',
      images: ['/screen-1.jpg', '/screen-2.jpg'],
      ...props,
    },
  })
  wrappers.push(wrapper)
  return wrapper
}

async function settleFocus() {
  await nextTick()
  await nextTick()
}

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
  document.body.innerHTML = ''
})

describe('ImageModal', () => {
  it('exposes dialog, visible title, and close-button semantics', async () => {
    mountModal()
    await settleFocus()

    const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]')
    const title = document.body.querySelector<HTMLElement>('h2')
    const close = document.body.querySelector<HTMLButtonElement>(
      'button[aria-label="Close image viewer"]',
    )

    expect(dialog).not.toBeNull()
    expect(dialog?.getAttribute('aria-modal')).toBe('true')
    expect(title?.textContent).toBe('Online Reservation')
    expect(title?.id).toBeTruthy()
    expect(dialog?.getAttribute('aria-labelledby')).toBe(title?.id)
    expect(close).not.toBeNull()
  })

  it('uses a unique title reference for each mounted dialog', async () => {
    mountModal({ open: true, title: 'First project' })
    mountModal({ open: true, title: 'Second project' })
    await settleFocus()

    const dialogs = Array.from(
      document.body.querySelectorAll<HTMLElement>('[role="dialog"]'),
    )
    const titleIds = dialogs.map((dialog) => dialog.getAttribute('aria-labelledby'))

    expect(titleIds).toHaveLength(2)
    expect(new Set(titleIds).size).toBe(2)
  })

  it('locks html and body overflow and focuses the close button when opened', async () => {
    document.documentElement.style.overflow = 'scroll'
    document.body.style.overflow = 'auto'
    mountModal()
    await settleFocus()

    expect(document.documentElement.style.overflow).toBe('hidden')
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.activeElement).toBe(
      document.body.querySelector('button[aria-label="Close image viewer"]'),
    )
  })

  it('emits close when Escape is pressed', async () => {
    const wrapper = mountModal()
    await settleFocus()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))

    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('emits close when the close button is clicked', async () => {
    const wrapper = mountModal()
    await settleFocus()

    document
      .body
      .querySelector<HTMLButtonElement>(
        'button[aria-label="Close image viewer"]',
      )
      ?.click()

    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('restores prior overflow and trigger focus when open changes to false', async () => {
    document.documentElement.style.overflow = 'clip'
    document.body.style.overflow = 'scroll'
    const trigger = document.createElement('button')
    document.body.append(trigger)
    trigger.focus()
    const wrapper = mountModal()
    await settleFocus()

    await wrapper.setProps({ open: false })
    await settleFocus()

    expect(document.documentElement.style.overflow).toBe('clip')
    expect(document.body.style.overflow).toBe('scroll')
    expect(document.activeElement).toBe(trigger)
  })

  it('removes dialog semantics in the same settled update that restores state', async () => {
    const wrapper = mountModal()
    await settleFocus()

    await wrapper.setProps({ open: false })

    expect(document.body.querySelector('[role="dialog"]')).toBeNull()
    expect(document.documentElement.style.overflow).toBe('')
    expect(document.body.style.overflow).toBe('')
  })

  it('keeps the top modal active when the underlying modal closes first', async () => {
    document.documentElement.style.overflow = 'clip'
    document.body.style.overflow = 'scroll'
    const trigger = document.createElement('button')
    document.body.append(trigger)
    trigger.focus()
    const underlying = mountModal({ open: true, title: 'Underlying' })
    await settleFocus()
    const top = mountModal({ open: true, title: 'Top' })
    await settleFocus()
    const topClose = Array.from(
      document.body.querySelectorAll<HTMLButtonElement>(
        'button[aria-label="Close image viewer"]',
      ),
    )[1]

    await underlying.setProps({ open: false })

    expect(document.documentElement.style.overflow).toBe('hidden')
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.activeElement).toBe(topClose)

    await top.setProps({ open: false })

    expect(document.documentElement.style.overflow).toBe('clip')
    expect(document.body.style.overflow).toBe('scroll')
    expect(document.activeElement).toBe(trigger)
  })

  it('returns focus to the underlying modal when the top modal closes first', async () => {
    const trigger = document.createElement('button')
    document.body.append(trigger)
    trigger.focus()
    const underlying = mountModal({ open: true, title: 'Underlying' })
    await settleFocus()
    const top = mountModal({ open: true, title: 'Top' })
    await settleFocus()
    const underlyingClose = Array.from(
      document.body.querySelectorAll<HTMLButtonElement>(
        'button[aria-label="Close image viewer"]',
      ),
    )[0]

    await top.setProps({ open: false })
    await settleFocus()

    expect(document.documentElement.style.overflow).toBe('hidden')
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.activeElement).toBe(underlyingClose)

    await underlying.setProps({ open: false })
    expect(document.activeElement).toBe(trigger)
  })

  it('routes Escape only to the top modal', async () => {
    const underlying = mountModal({ open: true, title: 'Underlying' })
    await settleFocus()
    const top = mountModal({ open: true, title: 'Top' })
    await settleFocus()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))

    expect(underlying.emitted('close')).toBeUndefined()
    expect(top.emitted('close')).toHaveLength(1)
  })

  it('contains Tab in the top dialog when focus starts in an underlying dialog', async () => {
    mountModal({ open: true, title: 'Underlying' })
    await settleFocus()
    mountModal({ open: true, title: 'Top' })
    await settleFocus()
    const closes = Array.from(
      document.body.querySelectorAll<HTMLButtonElement>(
        'button[aria-label="Close image viewer"]',
      ),
    )
    closes[0].focus()
    const tab = new KeyboardEvent('keydown', {
      key: 'Tab',
      bubbles: true,
      cancelable: true,
    })

    closes[0].dispatchEvent(tab)

    expect(tab.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(closes[1])
  })

  it('restores prior overflow and focus when unmounted while open', async () => {
    document.documentElement.style.overflow = 'visible'
    document.body.style.overflow = 'auto'
    const trigger = document.createElement('button')
    document.body.append(trigger)
    trigger.focus()
    const wrapper = mountModal()
    await settleFocus()

    wrapper.unmount()

    expect(document.documentElement.style.overflow).toBe('visible')
    expect(document.body.style.overflow).toBe('auto')
    expect(document.activeElement).toBe(trigger)
  })

  it('balances one keydown listener and restores scroll styles across repeated cycles', async () => {
    document.documentElement.style.overflow = 'clip'
    document.body.style.overflow = 'scroll'
    const addListener = vi.spyOn(document, 'addEventListener')
    const removeListener = vi.spyOn(document, 'removeEventListener')
    const wrapper = mountModal({ open: false })

    await wrapper.setProps({ open: true })
    await settleFocus()
    await wrapper.setProps({ open: true })
    await settleFocus()
    expect(
      addListener.mock.calls.filter(([type]) => type === 'keydown'),
    ).toHaveLength(1)

    await wrapper.setProps({ open: false })
    await settleFocus()
    expect(document.documentElement.style.overflow).toBe('clip')
    expect(document.body.style.overflow).toBe('scroll')

    await wrapper.setProps({ open: true })
    await settleFocus()
    wrapper.unmount()

    const keydownAdds = addListener.mock.calls.filter(
      ([type]) => type === 'keydown',
    )
    const keydownRemoves = removeListener.mock.calls.filter(
      ([type]) => type === 'keydown',
    )
    expect(keydownAdds).toHaveLength(2)
    expect(keydownRemoves).toHaveLength(2)
    expect(keydownRemoves.map(([, listener]) => listener)).toEqual(
      keydownAdds.map(([, listener]) => listener),
    )
    expect(document.documentElement.style.overflow).toBe('clip')
    expect(document.body.style.overflow).toBe('scroll')
  })

  it('contains forward and backward Tab focus inside the active dialog', async () => {
    mountModal()
    await settleFocus()
    const close = document.body.querySelector<HTMLButtonElement>(
      'button[aria-label="Close image viewer"]',
    )

    const forwardTab = new KeyboardEvent('keydown', {
      key: 'Tab',
      bubbles: true,
      cancelable: true,
    })
    close?.dispatchEvent(forwardTab)
    expect(forwardTab.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(close)

    const backwardTab = new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    })
    close?.dispatchEvent(backwardTab)
    expect(backwardTab.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(close)
  })

  it('closes from the backdrop but not from clicks inside the content', async () => {
    const wrapper = mountModal()
    await settleFocus()
    const backdrop = document.body.querySelector<HTMLElement>('[data-modal-backdrop]')
    const content = document.body.querySelector<HTMLElement>('[data-modal-content]')

    content?.click()
    expect(wrapper.emitted('close')).toBeUndefined()

    backdrop?.click()
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('supports repeated open cycles and labels every image descriptively', async () => {
    const trigger = document.createElement('button')
    document.body.append(trigger)
    trigger.focus()
    const wrapper = mountModal({ open: false })

    await wrapper.setProps({ open: true })
    await settleFocus()
    expect(
      Array.from(document.body.querySelectorAll('img')).map((image) => image.alt),
    ).toEqual(['Online Reservation screen 1', 'Online Reservation screen 2'])

    await wrapper.setProps({ open: false })
    await settleFocus()
    trigger.focus()
    await wrapper.setProps({ open: true })
    await settleFocus()
    expect(document.body.querySelectorAll('[role="dialog"]')).toHaveLength(1)
    expect(document.activeElement).toBe(
      document.body.querySelector('button[aria-label="Close image viewer"]'),
    )

    await wrapper.setProps({ open: false })
    await settleFocus()
    expect(document.activeElement).toBe(trigger)
  })

  it('replaces a failed image with its descriptive unavailable message', async () => {
    mountModal()
    await settleFocus()
    const firstFigure = document.body.querySelector<HTMLElement>(
      '.image-viewer__images figure',
    )

    firstFigure
      ?.querySelector<HTMLImageElement>('img')
      ?.dispatchEvent(new Event('error'))
    await nextTick()

    expect(firstFigure?.querySelector('img')).toBeNull()
    expect(firstFigure?.querySelector('[role="status"]')?.textContent?.trim()).toBe(
      'Online Reservation screen 1 is unavailable.',
    )
  })

  it('tracks failed images by stable URL when image props are reordered or replaced', async () => {
    const wrapper = mountModal({
      open: true,
      images: ['/failed.jpg', '/other.jpg'],
    })
    await settleFocus()
    document
      .body
      .querySelector<HTMLImageElement>('img[src="/failed.jpg"]')
      ?.dispatchEvent(new Event('error'))
    await nextTick()

    await wrapper.setProps({ images: ['/new.jpg', '/failed.jpg'] })
    await nextTick()

    expect(document.body.querySelector('img[src="/new.jpg"]')).not.toBeNull()
    expect(document.body.querySelector('img[src="/failed.jpg"]')).toBeNull()
    expect(
      Array.from(document.body.querySelectorAll('[role="status"]')).map(
        (status) => status.textContent?.trim(),
      ),
    ).toEqual(['Online Reservation screen 2 is unavailable.'])
  })

  it('shows a replacement URL when an object image keeps the same id', async () => {
    const wrapper = mountModal({
      open: true,
      images: [{ id: 'screen', src: '/old.jpg' }],
    })
    await settleFocus()
    document
      .body
      .querySelector<HTMLImageElement>('img[src="/old.jpg"]')
      ?.dispatchEvent(new Event('error'))
    await nextTick()

    await wrapper.setProps({
      images: [{ id: 'screen', src: '/replacement.jpg' }],
    })
    await nextTick()

    expect(
      document.body.querySelector('img[src="/replacement.jpg"]'),
    ).not.toBeNull()
    expect(document.body.querySelector('[role="status"]')).toBeNull()
  })
})
