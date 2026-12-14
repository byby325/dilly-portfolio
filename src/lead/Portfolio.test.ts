import { mount } from '@vue/test-utils'
import { afterEach, expect, it } from 'vitest'
import Portfolio from './Portfolio.vue'
import Resume from './Resume.vue'
import { zh } from './stories'

const global = { stubs: { RouterLink: { props: ['to'], template: '<a :href="to"><slot /></a>' } } }
afterEach(() => {
  zh.value = false
  localStorage.removeItem('portfolio-lang')
})

it('links to the three public stories and identifies the protected project', () => {
  const page = mount(Portfolio, { global })
  expect(page.findAll('.case').map((link) => link.attributes('href'))).toEqual([
    '/work/orders',
    '/work/handoff',
    '/work/leadership'
  ])
  expect(page.get('[href$="/hr-system"]').text()).toContain('Passcode required')
})

it('keeps the selected scenario when changing language', async () => {
  const page = mount(Portfolio, { global, props: { story: 'orders' } })
  await page.findAll('.choices button')[1].trigger('click')
  await page.get('.bar button').trigger('click')
  expect(page.get('[aria-live]').text()).toContain('原價')
})

it('selects the PDF by language and role', async () => {
  const page = mount(Resume)
  const buttons = page.findAll('button')
  for (const language of ['EN', 'ZH']) {
    for (const [index, role] of ['Lead', 'IC'].entries()) {
      await buttons[index].trigger('click')
      expect(page.get('[download]').attributes('href')).toBe(
        '/resume/Dilly-Chen-' + role + '-' + language + '.pdf'
      )
    }
    await buttons[2].trigger('click')
  }
})
