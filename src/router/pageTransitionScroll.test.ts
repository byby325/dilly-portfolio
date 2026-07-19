import { afterEach, describe, expect, it } from 'vitest'

import {
  cancelPendingPageTransitionScroll,
  completePageTransitionScroll,
  waitForPageTransitionScroll,
} from './pageTransitionScroll'

afterEach(() => {
  cancelPendingPageTransitionScroll()
})

describe('page transition scroll coordinator', () => {
  it('completes only the pending position for the matching route', async () => {
    const position = {
      el: '#selected-projects',
      top: 80,
      behavior: 'smooth' as const,
    }
    const pending = waitForPageTransitionScroll(
      '/#selected-projects',
      position,
    )

    expect(completePageTransitionScroll('/about')).toBe(false)
    expect(completePageTransitionScroll('/#selected-projects')).toBe(true)
    await expect(pending).resolves.toEqual(position)
  })

  it('resolves a superseded position as false', async () => {
    const stale = waitForPageTransitionScroll('/#selected-projects', {
      el: '#selected-projects',
    })
    const current = waitForPageTransitionScroll('/about#profile', {
      el: '#profile',
    })

    await expect(stale).resolves.toBe(false)
    expect(completePageTransitionScroll('/about#profile')).toBe(true)
    await expect(current).resolves.toEqual({ el: '#profile' })
  })
})
