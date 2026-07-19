import type { RouterScrollBehavior } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('../views/Home.vue', () => ({
  default: { template: '<div />' },
}))

import router from './index'

const routeFor = (path: string) =>
  router.resolve(path) as Parameters<RouterScrollBehavior>[0]

afterEach(() => {
  vi.restoreAllMocks()
})

describe('production router contract', () => {
  it('publishes Experience with its document title', () => {
    const route = router.resolve('/experience')

    expect(route.name).toBe('experience')
    expect(route.meta.title).toBe('Experience — Dilly Chen')
  })

  it.each([
    ['/design-methods/inspiration', 'Inspiration — Design Methods — Dilly Chen'],
    ['/design-methods/ideation', 'Ideation — Design Methods — Dilly Chen'],
    [
      '/design-methods/implementation',
      'Implementation — Design Methods — Dilly Chen',
    ],
  ])('provides a document title for %s', (path, title) => {
    expect(router.resolve(path).meta.title).toBe(title)
  })

  it.each([
    '/project/moodzine',
    '/project/firefoxlite',
    '/project/iotion',
    '/project/blossom',
  ])('preserves the case-study route %s', (path) => {
    expect(router.resolve(path).matched).toHaveLength(1)
  })

  it('returns saved positions before consulting motion preferences', () => {
    const matchMedia = vi.spyOn(window, 'matchMedia')
    const savedPosition = { left: 12, top: 24 }
    const scrollBehavior = router.options
      .scrollBehavior as RouterScrollBehavior

    expect(
      scrollBehavior(routeFor('/about'), routeFor('/'), savedPosition),
    ).toEqual(savedPosition)
    expect(matchMedia).not.toHaveBeenCalled()
  })

  it('disables smooth scrolling when reduced motion is preferred', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
    } as MediaQueryList)
    const scrollBehavior = router.options
      .scrollBehavior as RouterScrollBehavior

    expect(scrollBehavior(routeFor('/#work'), routeFor('/about'), null)).toEqual(
      {
        el: '#work',
        top: 80,
        behavior: undefined,
      },
    )
    expect(scrollBehavior(routeFor('/about'), routeFor('/'), null)).toEqual({
      top: 0,
      behavior: undefined,
    })
  })

  it('keeps smooth scrolling when reduced motion is not preferred', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: false,
    } as MediaQueryList)
    const scrollBehavior = router.options
      .scrollBehavior as RouterScrollBehavior

    expect(scrollBehavior(routeFor('/about'), routeFor('/'), null)).toEqual({
      top: 0,
      behavior: 'smooth',
    })
  })
})
