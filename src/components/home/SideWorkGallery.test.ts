import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'

import SideWorkGallery from './SideWorkGallery.vue'

const wrappers: VueWrapper[] = []

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
  document.body.innerHTML = ''
})

describe('SideWorkGallery', () => {
  it('renders the three approved editorial sections and non-interactive image grids', () => {
    const wrapper = mount(SideWorkGallery, { attachTo: document.body })
    wrappers.push(wrapper)

    expect(wrapper.findAll('h2').map((heading) => heading.text())).toEqual([
      'Side projects',
      'Visual work',
      'Photography',
    ])
    expect(wrapper.findAll('.visual-work figure')).toHaveLength(6)
    expect(wrapper.findAll('.photography figure')).toHaveLength(6)
    expect(wrapper.findAll('.visual-work button')).toHaveLength(0)
    expect(wrapper.findAll('.photography button')).toHaveLength(0)
  })

  it('keeps every side-project title and description visible inside semantic buttons', () => {
    const wrapper = mount(SideWorkGallery, { attachTo: document.body })
    wrappers.push(wrapper)
    const projectButtons = wrapper.findAll<HTMLButtonElement>(
      '.side-projects__grid > button',
    )

    expect(projectButtons).toHaveLength(4)
    expect(projectButtons.map((button) => button.get('h3').text())).toEqual([
      'Online Reservation',
      'Pomodoro Timer',
      'Coffee Shop',
      'Online Payment',
    ])
    expect(projectButtons.map((button) => button.get('p').text())).toEqual([
      'Restaurant booking flow',
      'Focus assistant',
      'Website & ordering',
      'Mobile payment UI',
    ])
  })

  it('opens one image dialog with the selected project title', async () => {
    const wrapper = mount(SideWorkGallery, { attachTo: document.body })
    wrappers.push(wrapper)

    await wrapper
      .findAll<HTMLButtonElement>('.side-projects__grid > button')[1]
      .trigger('click')
    await nextTick()
    await nextTick()

    const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog?.querySelector('h2')?.textContent).toBe('Pomodoro Timer')
    expect(document.body.querySelectorAll('[role="dialog"]')).toHaveLength(1)
  })
})
