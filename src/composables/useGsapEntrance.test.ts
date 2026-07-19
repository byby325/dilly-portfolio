import { enableAutoUnmount, mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

enableAutoUnmount((cleanup) => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })
})

const gsapMocks = vi.hoisted(() => {
  const from = vi.fn()
  const revert = vi.fn()
  const context = vi.fn((callback: () => void) => {
    callback()
    return { revert }
  })

  return { context, from, revert }
})

vi.mock('gsap', () => ({
  gsap: {
    context: gsapMocks.context,
    from: gsapMocks.from,
  },
}))

import { useGsapEntrance } from './useGsapEntrance'

type ObserverCallback = (
  entries: IntersectionObserverEntry[],
  observer: IntersectionObserver,
) => void

interface ObserverOptions {
  root?: Element | Document | null
  rootMargin?: string
  threshold?: number | number[]
}

class ControllableIntersectionObserver implements IntersectionObserver {
  static instances: ControllableIntersectionObserver[] = []

  readonly root: Element | Document | null
  readonly rootMargin: string
  readonly thresholds: readonly number[]
  readonly disconnect = vi.fn()
  readonly observe = vi.fn()
  readonly takeRecords = vi.fn(() => [])
  readonly unobserve = vi.fn()

  constructor(
    private readonly callback: ObserverCallback,
    options: ObserverOptions = {},
  ) {
    this.root = options.root ?? null
    this.rootMargin = options.rootMargin ?? '0px'
    this.thresholds = Array.isArray(options.threshold)
      ? options.threshold
      : [options.threshold ?? 0]
    ControllableIntersectionObserver.instances.push(this)
  }

  trigger(isIntersecting: boolean) {
    this.callback(
      [{ isIntersecting } as IntersectionObserverEntry],
      this,
    )
  }
}

function mountEntrance(
  options: Parameters<typeof useGsapEntrance>[2] = {},
) {
  return mount(
    defineComponent({
      setup() {
        const root = ref<HTMLElement | null>(null)
        useGsapEntrance(root, '.entrance-item', options)

        return () =>
          h('section', { ref: root }, [
            h('div', { class: 'entrance-item' }, 'Content'),
          ])
      },
    }),
  )
}

describe('useGsapEntrance', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ControllableIntersectionObserver.instances = []
    vi.stubGlobal('IntersectionObserver', ControllableIntersectionObserver)
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    )
  })

  it('leaves content visible without observing or animating when reduced motion is preferred', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true })),
    )

    const wrapper = mountEntrance()

    expect(ControllableIntersectionObserver.instances).toHaveLength(0)
    expect(gsapMocks.from).not.toHaveBeenCalled()
    expect(wrapper.find('.entrance-item').exists()).toBe(true)
  })

  it('does not animate a non-intersecting entry', () => {
    mountEntrance()
    const observer = ControllableIntersectionObserver.instances[0]

    observer.trigger(false)

    expect(gsapMocks.from).not.toHaveBeenCalled()
    expect(observer.disconnect).not.toHaveBeenCalled()
  })

  it('animates once with defaults and disconnects on the first intersecting entry', () => {
    const wrapper = mountEntrance()
    const observer = ControllableIntersectionObserver.instances[0]

    expect(observer.thresholds).toEqual([0.15])
    expect(observer.observe).toHaveBeenCalledWith(wrapper.element)

    observer.trigger(true)

    expect(gsapMocks.context).toHaveBeenCalledWith(
      expect.any(Function),
      wrapper.element,
    )
    expect(gsapMocks.from).toHaveBeenCalledWith('.entrance-item', {
      y: 24,
      opacity: 0,
      duration: 0.7,
      stagger: 0.08,
      delay: 0,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    })
    expect(observer.disconnect).toHaveBeenCalledOnce()

    observer.trigger(true)
    expect(gsapMocks.from).toHaveBeenCalledOnce()
  })

  it('passes caller entrance overrides to GSAP', () => {
    mountEntrance({ y: 40, duration: 1.2, stagger: 0.2, delay: 0.5 })
    const observer = ControllableIntersectionObserver.instances[0]

    observer.trigger(true)

    expect(gsapMocks.from).toHaveBeenCalledWith(
      '.entrance-item',
      expect.objectContaining({
        y: 40,
        duration: 1.2,
        stagger: 0.2,
        delay: 0.5,
      }),
    )
  })

  it('disconnects without reverting when unmounted before intersection', () => {
    const wrapper = mountEntrance()
    const observer = ControllableIntersectionObserver.instances[0]

    wrapper.unmount()

    expect(observer.disconnect).toHaveBeenCalledOnce()
    expect(gsapMocks.revert).not.toHaveBeenCalled()
  })

  it('ignores a queued intersecting callback after unmount', () => {
    const wrapper = mountEntrance()
    const observer = ControllableIntersectionObserver.instances[0]

    wrapper.unmount()
    observer.trigger(true)

    expect(gsapMocks.context).not.toHaveBeenCalled()
    expect(gsapMocks.from).not.toHaveBeenCalled()
  })

  it('ignores a queued callback when the observed root has been replaced', async () => {
    let replaceRoot = () => {}
    const wrapper = mount(
      defineComponent({
        setup() {
          const root = ref<HTMLElement | null>(null)
          const tag = ref<'section' | 'article'>('section')
          replaceRoot = () => {
            tag.value = 'article'
          }
          useGsapEntrance(root, '.entrance-item')

          return () =>
            h(tag.value, { ref: root }, [
              h('div', { class: 'entrance-item' }, 'Content'),
            ])
        },
      }),
    )
    const observedRoot = wrapper.element
    const observer = ControllableIntersectionObserver.instances[0]

    replaceRoot()
    await nextTick()
    expect(wrapper.element).not.toBe(observedRoot)

    observer.trigger(true)

    expect(gsapMocks.context).not.toHaveBeenCalled()
    expect(gsapMocks.from).not.toHaveBeenCalled()
  })

  it('reverts the GSAP context when unmounted after animation', () => {
    const wrapper = mountEntrance()
    const observer = ControllableIntersectionObserver.instances[0]
    observer.trigger(true)

    wrapper.unmount()

    expect(gsapMocks.revert).toHaveBeenCalledOnce()
  })

  it('does nothing safely when the root element is absent', () => {
    const wrapper = mount(
      defineComponent({
        setup() {
          const root = ref<HTMLElement | null>(null)
          useGsapEntrance(root, '.entrance-item')
          return () => h('div')
        },
      }),
    )

    expect(ControllableIntersectionObserver.instances).toHaveLength(0)
    expect(gsapMocks.from).not.toHaveBeenCalled()

    wrapper.unmount()
  })
})
