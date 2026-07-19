import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import Marquee from './Marquee.vue'

describe('Marquee', () => {
  it('exposes a labelled, focusable pause region', () => {
    const wrapper = mount(Marquee, {
      props: { items: ['Inspiration', 'Ideation', 'Implementation'] },
    })

    expect(wrapper.attributes('data-marquee')).toBe('')
    expect(wrapper.attributes('tabindex')).toBe('0')
    expect(wrapper.attributes('aria-label')).toBe(
      'Animated process stages; focus or hover to pause',
    )
    expect(wrapper.attributes('aria-hidden')).toBeUndefined()
  })

  it('renders two visual tracks and hides only the repeated track', () => {
    const wrapper = mount(Marquee, {
      props: { items: ['Inspiration', 'Ideation', 'Implementation'] },
    })
    const tracks = wrapper.findAll('.marquee__track')

    expect(tracks).toHaveLength(2)
    expect(tracks[0].attributes('aria-hidden')).toBeUndefined()
    expect(tracks[1].attributes('aria-hidden')).toBe('true')
    expect(tracks[1].classes()).toContain('marquee__track--duplicate')
  })

  it('announces one semantic set of items from the visible track', () => {
    const items = ['Inspiration', 'Ideation', 'Implementation']
    const wrapper = mount(Marquee, {
      props: { items, repeat: 3 },
    })
    const primaryTrack = wrapper.findAll('.marquee__track')[0]
    const announcedItems = primaryTrack
      .findAll('.marquee__item')
      .filter((item) => item.attributes('aria-hidden') !== 'true')
    const repeatedItems = primaryTrack.findAll('.marquee__item--duplicate')

    expect(primaryTrack.attributes('role')).toBe('list')
    expect(announcedItems.map((item) => item.text())).toEqual(items.map((item) => `${item}→`))
    expect(announcedItems.every((item) => item.attributes('role') === 'listitem')).toBe(true)
    expect(repeatedItems).toHaveLength(items.length * 2)
    expect(repeatedItems.every((item) => item.attributes('aria-hidden') === 'true')).toBe(true)
  })

  it('defines hover, keyboard focus, and reduced-motion CSS contracts', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/components/Marquee.vue'),
      'utf8',
    )

    expect(source).toMatch(/\.marquee:hover\s+\.marquee__track/)
    expect(source).toMatch(/\.marquee:focus-visible\s+\.marquee__track/)
    expect(source).toContain('animation-play-state: paused')
    expect(source).toContain('@media (prefers-reduced-motion: reduce)')
    expect(source).toMatch(/\.marquee__track--duplicate[\s\S]*display:\s*none/)
    expect(source).toMatch(/animation:\s*none/)
    expect(source).toMatch(/transform:\s*none/)
  })
})
