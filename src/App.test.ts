import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, describe, expect, it } from 'vitest'

import App from './App.vue'

const Page = defineComponent({
  template: '<div>Page content</div>',
})

const mountedApps: VueWrapper[] = []

async function mountApp(path = '/') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: Page },
      { path: '/about', component: Page },
      { path: '/experience', component: Page },
    ],
  })

  await router.push(path)
  await router.isReady()

  const wrapper = mount(App, {
    attachTo: document.body,
    global: {
      plugins: [router],
    },
  })
  mountedApps.push(wrapper)

  return { router, wrapper }
}

afterEach(() => {
  mountedApps.splice(0).forEach((wrapper) => wrapper.unmount())
})

describe('global navigation frame', () => {
  it('exposes the editorial navigation and removes recruiting CTAs and the custom cursor', async () => {
    const { wrapper } = await mountApp()
    const navigationLinks = wrapper.find('nav').findAll('a').map((link) => link.text())

    expect(navigationLinks).toContain('Work')
    expect(navigationLinks).toContain('About')
    expect(navigationLinks).toContain('Experience')
    expect(navigationLinks).toContain('LinkedIn ↗')
    expect(wrapper.text()).not.toMatch(/Let's talk|Let's collaborate|available for/i)
    expect(wrapper.find('.cursor-dot').exists()).toBe(false)
  })

  it('opens an accessible mobile menu, manages focus, and closes it with Escape', async () => {
    const { wrapper } = await mountApp()
    const trigger = wrapper.get<HTMLButtonElement>(
      '[aria-controls="mobile-navigation"]',
    )

    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(trigger.attributes('aria-label')).toBe('Open navigation')

    await trigger.trigger('click')
    await nextTick()

    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(trigger.attributes('aria-label')).toBe('Close navigation')

    const mobileNavigation = wrapper.get('#mobile-navigation')
    const firstMobileLink = mobileNavigation.get<HTMLAnchorElement>('a')
    expect(document.activeElement).toBe(firstMobileLink.element)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()

    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(trigger.attributes('aria-label')).toBe('Open navigation')
    expect(document.activeElement).toBe(trigger.element)
  })

  it('closes the mobile menu after navigation', async () => {
    const { router, wrapper } = await mountApp()
    const trigger = wrapper.get<HTMLButtonElement>(
      '[aria-controls="mobile-navigation"]',
    )

    await trigger.trigger('click')
    await router.push('/about')
    await nextTick()

    expect(trigger.attributes('aria-expanded')).toBe('false')
  })
})
