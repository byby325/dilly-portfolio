import type { RouterScrollBehavior } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('../views/Home.vue', () => ({
  default: { template: '<div />' },
}))

import router from './index'
import {
  cancelPendingPageTransitionScroll,
  completePageTransitionScroll,
} from './pageTransitionScroll'

const routeFor = (path: string) =>
  router.resolve(path) as Parameters<RouterScrollBehavior>[0]

afterEach(() => {
  cancelPendingPageTransitionScroll()
  vi.useRealTimers()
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

  it('disables smooth scrolling when reduced motion is preferred', async () => {
    vi.useFakeTimers()
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
    } as MediaQueryList)
    const scrollBehavior = router.options
      .scrollBehavior as RouterScrollBehavior

    const hashPosition = scrollBehavior(
      routeFor('/#work'),
      routeFor('/about'),
      null,
    )
    await vi.runAllTimersAsync()
    completePageTransitionScroll('/#work')

    await expect(hashPosition).resolves.toEqual({
      el: '#work',
      top: 80,
      behavior: undefined,
    })
    expect(scrollBehavior(routeFor('/about'), routeFor('/'), null)).toEqual({
      top: 0,
      behavior: undefined,
    })
  })

  it('does not resolve a cross-page hash position from elapsed time alone', async () => {
    vi.useFakeTimers()
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: false,
    } as MediaQueryList)
    const scrollBehavior = router.options
      .scrollBehavior as RouterScrollBehavior

    const position = scrollBehavior(
      routeFor('/#selected-projects'),
      routeFor('/project/moodzine'),
      null,
    )

    expect(position).toBeInstanceOf(Promise)
    let resolved = false
    void Promise.resolve(position).then(() => {
      resolved = true
    })
    await vi.runAllTimersAsync()
    expect(resolved).toBe(false)

    expect(completePageTransitionScroll('/about')).toBe(false)
    expect(resolved).toBe(false)
    expect(completePageTransitionScroll('/#selected-projects')).toBe(true)
    await expect(position).resolves.toEqual({
      el: '#selected-projects',
      top: 80,
      behavior: 'smooth',
    })
  })

  it('cancels a stale hash position when a newer navigation starts', async () => {
    vi.useFakeTimers()
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: false,
    } as MediaQueryList)
    const scrollBehavior = router.options
      .scrollBehavior as RouterScrollBehavior

    const stalePosition = scrollBehavior(
      routeFor('/#selected-projects'),
      routeFor('/project/moodzine'),
      null,
    )
    scrollBehavior(routeFor('/about'), routeFor('/'), null)

    let staleResult: unknown = 'pending'
    void Promise.resolve(stalePosition).then((position) => {
      staleResult = position
    })
    await Promise.resolve()

    expect(staleResult).toBe(false)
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
