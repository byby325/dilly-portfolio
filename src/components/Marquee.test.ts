import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { mount } from '@vue/test-utils'
import { h } from 'vue'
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
    expect(tracks[1].attributes('inert')).toBe('')
    expect(tracks[1].classes()).toContain('marquee__track--duplicate')
  })

  it('supports a custom accessible label while retaining the approved default', () => {
    const defaultWrapper = mount(Marquee)
    const customWrapper = mount(Marquee, {
      props: { ariaLabel: 'Animated delivery stages; focus or hover to pause' },
    })

    expect(defaultWrapper.attributes('aria-label')).toBe(
      'Animated process stages; focus or hover to pause',
    )
    expect(customWrapper.attributes('aria-label')).toBe(
      'Animated delivery stages; focus or hover to pause',
    )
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
    expect(repeatedItems.every((item) => item.attributes('inert') === '')).toBe(true)
  })

  it('keeps interactive slot content out of duplicate interaction semantics', () => {
    const items = ['Inspiration', 'Ideation']
    const wrapper = mount(Marquee, {
      props: { items, repeat: 2 },
      slots: {
        default: ({ item }: { item: string }) =>
          h('button', { type: 'button', 'data-stage': item }, item),
      },
    })
    const buttons = wrapper.findAll('button')
    const interactiveButtons = buttons.filter(
      (button) => button.element.closest('[inert]') === null,
    )

    expect(buttons).toHaveLength(items.length * 4)
    expect(interactiveButtons.map((button) => button.text())).toEqual(items)
    expect(
      buttons
        .filter((button) => !interactiveButtons.includes(button))
        .every((button) => button.element.closest('[inert]') !== null),
    ).toBe(true)
  })

  it('owns hover, descendant focus, and reduced-motion CSS contracts locally', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/components/Marquee.vue'),
      'utf8',
    )
    const globalCss = readFileSync(
      resolve(process.cwd(), 'src/assets/base.css'),
      'utf8',
    )

    expect(source).toMatch(/\.marquee:hover\s+\.marquee__track/)
    expect(source).toMatch(/\.marquee:focus-within\s+\.marquee__track/)
    expect(source).toContain('animation-play-state: paused')
    expect(source).toContain('@media (prefers-reduced-motion: reduce)')
    expect(source).toMatch(/\.marquee__track--duplicate[\s\S]*display:\s*none/)
    expect(source).toMatch(/animation:\s*none/)
    expect(source).toMatch(/transform:\s*none/)
    expect(globalCss).not.toMatch(/\.marquee(?:__track|:hover|\s*\{)/)
    expect(globalCss).not.toContain('@keyframes marquee')
  })
})
