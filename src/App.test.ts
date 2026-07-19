import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import {
  defineComponent,
  nextTick,
  type Component,
  type SetupContext,
} from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vitest'

import App from './App.vue'
import {
  cancelPendingPageTransitionScroll,
  waitForPageTransitionScroll,
} from './router/pageTransitionScroll'

const Page = defineComponent({
  template: '<div>Page content</div>',
})

const mountedApps: VueWrapper[] = []
type MediaQueryChangeListener = (event: MediaQueryListEvent) => void

function createTransitionProbe(capturePageEnter: (handler: () => void) => void) {
  return defineComponent({
    props: {
      name: String,
    },
    setup(
      props,
      { attrs, slots }: Pick<SetupContext, 'attrs' | 'slots'>,
    ) {
      if (props.name === 'page') {
        capturePageEnter(attrs.onAfterEnter as () => void)
      }
      return () => slots.default?.()
    },
  })
}

function installDesktopBreakpoint() {
  const query = '(min-width: 768px)'
  let matches = false
  const listeners = new Set<MediaQueryChangeListener>()
  const addEventListener = vi.fn(
    (_type: string, listener: MediaQueryChangeListener) => {
      listeners.add(listener)
    },
  )
  const removeEventListener = vi.fn(
    (_type: string, listener: MediaQueryChangeListener) => {
      listeners.delete(listener)
    },
  )
  const desktopQuery = {
    get matches() {
      return matches
    },
    media: query,
    onchange: null,
    addEventListener,
    removeEventListener,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList

  vi.spyOn(window, 'matchMedia').mockImplementation(
    (requestedQuery: string) =>
      requestedQuery === query
        ? desktopQuery
        : ({
            matches: false,
            media: requestedQuery,
            onchange: null,
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            addListener: vi.fn(),
            removeListener: vi.fn(),
            dispatchEvent: vi.fn(),
          } as unknown as MediaQueryList),
  )

  return {
    addEventListener,
    removeEventListener,
    emit(nextMatches: boolean) {
      matches = nextMatches
      const event = { matches, media: query } as MediaQueryListEvent
      listeners.forEach((listener) => listener(event))
    },
  }
}

async function mountApp(
  path = '/',
  stubs: Record<string, Component> = {},
) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: Page },
      { path: '/about', component: Page },
      { path: '/experience', component: Page },
      { path: '/design-methods', component: Page },
    ],
  })

  await router.push(path)
  await router.isReady()

  const wrapper = mount(App, {
    attachTo: document.body,
    global: {
      plugins: [router],
      stubs,
    },
  })
  mountedApps.push(wrapper)

  return { router, wrapper }
}

afterEach(() => {
  cancelPendingPageTransitionScroll()
  mountedApps.splice(0).forEach((wrapper) => wrapper.unmount())
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
  vi.restoreAllMocks()
})

describe('global navigation frame', () => {
  it('bypasses document view transitions when reduced motion is requested', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          addListener: vi.fn(),
          removeListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as unknown as MediaQueryList,
    )
    const startViewTransition = vi.fn()
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: startViewTransition,
    })
    const { router } = await mountApp()

    await router.push('/about')
    await flushPromises()
    await router.push('/experience')
    await flushPromises()

    expect(router.currentRoute.value.path).toBe('/experience')
    expect(startViewTransition).not.toHaveBeenCalled()
  })

  it('explicitly disables root view-transition pseudo-element animation for reduced motion', () => {
    const css = readFileSync(
      resolve(process.cwd(), 'src/assets/base.css'),
      'utf8',
    )
    const reducedMotionStart = css.indexOf(
      '@media (prefers-reduced-motion: reduce)',
    )
    const reducedMotionEnd = css.indexOf('/* ===', reducedMotionStart)
    const reducedMotionBlock = css.slice(reducedMotionStart, reducedMotionEnd)

    expect(reducedMotionBlock).toMatch(/::view-transition-old\(root\)/)
    expect(reducedMotionBlock).toMatch(/::view-transition-new\(root\)/)
    expect(reducedMotionBlock).toMatch(/animation:\s*none\s*!important/)
  })

  it('completes pending route scrolling from the page transition lifecycle', async () => {
    let afterPageEnter: (() => void) | undefined
    const TransitionProbe = createTransitionProbe((handler) => {
      afterPageEnter = handler
    })
    const pending = waitForPageTransitionScroll('/', {
      el: '#selected-projects',
    })

    await mountApp('/', { transition: TransitionProbe })

    expect(afterPageEnter).toBeTypeOf('function')
    afterPageEnter?.()
    await expect(pending).resolves.toEqual({ el: '#selected-projects' })
  })

  it('does not let a stale enter event complete the current route scroll', async () => {
    let staleAfterEnter: (() => void) | undefined
    const TransitionProbe = createTransitionProbe((handler) => {
      staleAfterEnter ??= handler
    })
    const { router } = await mountApp('/', {
      transition: TransitionProbe,
    })
    const staleHandler = staleAfterEnter

    await router.push('/about')
    await flushPromises()

    const pending = waitForPageTransitionScroll('/about', {
      el: '#profile',
    })
    let resolved = false
    void pending.then(() => {
      resolved = true
    })

    staleHandler?.()
    await Promise.resolve()

    expect(resolved).toBe(false)
    cancelPendingPageTransitionScroll()
    await expect(pending).resolves.toBe(false)
  })

  it('cancels a pending route scroll when the app unmounts', async () => {
    const { wrapper } = await mountApp()
    const pending = waitForPageTransitionScroll('/', {
      el: '#selected-projects',
    })
    let result: unknown = 'pending'
    void pending.then((position) => {
      result = position
    })

    wrapper.unmount()
    await Promise.resolve()

    expect(result).toBe(false)
  })

  it('exposes the editorial navigation and the exact footer contact contract', async () => {
    const { wrapper } = await mountApp()
    const navigationLinks = wrapper.find('nav').findAll('a').map((link) => link.text())

    expect(navigationLinks).toContain('Work')
    expect(navigationLinks).toContain('About')
    expect(navigationLinks).toContain('Experience')
    expect(navigationLinks).toContain('LinkedIn ↗')
    expect(wrapper.text()).not.toMatch(/Let's talk|Let's collaborate|available for/i)
    const customCursorSelector = `.${['cursor', 'dot'].join('-')}`
    expect(wrapper.find(customCursorSelector).exists()).toBe(false)

    const contactHeading = wrapper.get('footer .footer-contact-heading')
    expect(contactHeading.element.tagName).toBe('P')
    expect(contactHeading.classes()).toEqual(['footer-contact-heading'])
    expect(contactHeading.text()).toBe(
      'Speaking invitations, product design consultations, or coffee chats',
    )

    const sitemapHeading = wrapper
      .findAll('footer h2')
      .find((heading) => heading.text() === 'Sitemap')
    expect(sitemapHeading).toBeDefined()

    const email = wrapper.get<HTMLAnchorElement>(
      'footer a[href="mailto:byby325@gmail.com"]',
    )
    expect(email.attributes('href')).toBe('mailto:byby325@gmail.com')

    const linkedIn = wrapper.get<HTMLAnchorElement>(
      'footer a[href="https://www.linkedin.com/in/dilly-chen/"]',
    )
    expect(linkedIn.attributes('target')).toBe('_blank')
    expect(linkedIn.attributes('rel')).toBe('noopener noreferrer')
  })

  it('uses calm opaque navigation surfaces without scale effects', async () => {
    const { wrapper } = await mountApp()
    const trigger = wrapper.get<HTMLButtonElement>(
      '[aria-controls="mobile-navigation"]',
    )

    expect(wrapper.find('.glass').exists()).toBe(false)
    expect(wrapper.get('nav img').attributes('class')).not.toMatch(
      /scale|transition-transform/,
    )

    await trigger.trigger('click')

    expect(wrapper.get('#mobile-navigation').classes()).toContain('bg-white')
    expect(wrapper.find('.glass').exists()).toBe(false)
  })

  it('opens a navigation disclosure, locks scrolling, and closes it with Escape', async () => {
    document.documentElement.style.overflow = 'clip'
    document.body.style.overflow = 'scroll'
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
    expect(mobileNavigation.attributes('role')).toBeUndefined()
    expect(mobileNavigation.attributes('aria-modal')).toBeUndefined()
    expect(document.documentElement.style.overflow).toBe('hidden')
    expect(document.body.style.overflow).toBe('hidden')

    const firstMobileLink = mobileNavigation.get<HTMLAnchorElement>('a')
    expect(document.activeElement).toBe(firstMobileLink.element)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()

    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(trigger.attributes('aria-label')).toBe('Open navigation')
    expect(document.activeElement).toBe(trigger.element)
    expect(document.documentElement.style.overflow).toBe('clip')
    expect(document.body.style.overflow).toBe('scroll')
  })

  it('closes at the desktop breakpoint, restores scroll, and removes its listener', async () => {
    const breakpoint = installDesktopBreakpoint()
    document.documentElement.style.overflow = 'visible'
    document.body.style.overflow = 'auto'
    const { wrapper } = await mountApp()
    const trigger = wrapper.get<HTMLButtonElement>(
      '[aria-controls="mobile-navigation"]',
    )

    await trigger.trigger('click')
    expect(document.documentElement.style.overflow).toBe('hidden')
    expect(document.body.style.overflow).toBe('hidden')
    expect(breakpoint.addEventListener).toHaveBeenCalledWith(
      'change',
      expect.any(Function),
    )

    breakpoint.emit(true)
    await nextTick()

    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(document.documentElement.style.overflow).toBe('visible')
    expect(document.body.style.overflow).toBe('auto')

    wrapper.unmount()
    expect(breakpoint.removeEventListener).toHaveBeenCalledWith(
      'change',
      expect.any(Function),
    )
  })

  it('closes a current-route link and returns focus to the trigger', async () => {
    const { wrapper } = await mountApp()
    const trigger = wrapper.get<HTMLButtonElement>(
      '[aria-controls="mobile-navigation"]',
    )

    await trigger.trigger('click')
    const currentRouteLink = wrapper.get<HTMLAnchorElement>(
      '#mobile-navigation a[href="/"]',
    )
    await currentRouteLink.trigger('click')
    await nextTick()

    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger.element)
  })

  it('explicitly closes mobile links without restoring focus during navigation', async () => {
    const { router, wrapper } = await mountApp()
    const trigger = wrapper.get<HTMLButtonElement>(
      '[aria-controls="mobile-navigation"]',
    )

    await trigger.trigger('click')
    await wrapper
      .get<HTMLAnchorElement>('#mobile-navigation a[href="/about"]')
      .trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.path).toBe('/about')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).not.toBe(trigger.element)

    await trigger.trigger('click')
    const linkedIn = wrapper.get<HTMLAnchorElement>(
      '#mobile-navigation a[href="https://www.linkedin.com/in/dilly-chen/"]',
    )
    linkedIn.element.addEventListener('click', (event) => event.preventDefault(), {
      once: true,
    })
    await linkedIn.trigger('click')

    expect(trigger.attributes('aria-expanded')).toBe('false')
  })
})
