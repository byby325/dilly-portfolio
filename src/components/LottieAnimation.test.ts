import type {
  AnimationItem,
  BMEnterFrameEvent,
  LottiePlayer,
} from 'lottie-web'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'

const originalMatchMedia = window.matchMedia
const wrappers: VueWrapper[] = []

function mockReducedMotion(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn((query: string): MediaQueryList => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
}

function createAnimationMock() {
  const listeners = new Map<string, (event?: unknown) => void>()
  const removeEventListener = vi.fn()
  const destroy = vi.fn()
  const animation = {
    addEventListener: vi.fn((name: string, callback: (event?: unknown) => void) => {
      listeners.set(name, callback)
      return vi.fn()
    }),
    removeEventListener,
    destroy,
    setSpeed: vi.fn(),
    play: vi.fn(),
    pause: vi.fn(),
    stop: vi.fn(),
    setDirection: vi.fn(),
    goToAndPlay: vi.fn(),
    goToAndStop: vi.fn(),
    playSegments: vi.fn(),
    getDuration: vi.fn(),
    loop: true,
  } as unknown as AnimationItem

  return { animation, destroy, listeners, removeEventListener }
}

function mockLottieModule(animation: AnimationItem) {
  const loadAnimation = vi.fn((): AnimationItem => animation)
  const player = { loadAnimation } as unknown as LottiePlayer

  vi.doMock('lottie-web', () => ({ default: player }))

  return loadAnimation
}

async function loadComponent() {
  return (await import('./LottieAnimation.vue')).default
}

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: originalMatchMedia,
  })
  vi.doUnmock('lottie-web')
  vi.resetModules()
})

describe('LottieAnimation', () => {
  it('loads the normal animation with the public playback props', async () => {
    vi.resetModules()
    mockReducedMotion(false)
    const { animation } = createAnimationMock()
    const loadAnimation = mockLottieModule(animation)
    const Component = await loadComponent()
    const wrapper = mount(Component, {
      props: {
        path: '/animations/arrow-down.json',
        loop: false,
        autoplay: true,
        speed: 1.5,
      },
    })
    wrappers.push(wrapper)

    await flushPromises()

    expect(window.matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
    expect(loadAnimation).toHaveBeenCalledWith({
      container: wrapper.get('.lottie-container').element,
      renderer: 'svg',
      loop: false,
      autoplay: true,
      path: '/animations/arrow-down.json',
    })
    expect(animation.setSpeed).toHaveBeenCalledWith(1.5)
    expect(wrapper.get('.lottie-container').attributes('aria-hidden')).toBe('true')
  })

  it('loads a stopped first frame when reduced motion is requested', async () => {
    vi.resetModules()
    mockReducedMotion(true)
    const { animation, listeners } = createAnimationMock()
    const loadAnimation = mockLottieModule(animation)
    const Component = await loadComponent()
    const wrapper = mount(Component, {
      props: {
        path: '/animations/arrow-down.json',
        loop: true,
        autoplay: true,
      },
    })
    wrappers.push(wrapper)

    await flushPromises()

    expect(loadAnimation).toHaveBeenCalledWith(
      expect.objectContaining({ loop: false, autoplay: false }),
    )
    expect(animation.goToAndStop).not.toHaveBeenCalled()

    listeners.get('DOMLoaded')?.()

    expect(animation.goToAndStop).toHaveBeenCalledWith(0, true)
  })

  it('removes every named listener before destroying the animation', async () => {
    vi.resetModules()
    mockReducedMotion(false)
    const { animation, destroy, listeners, removeEventListener } = createAnimationMock()
    mockLottieModule(animation)
    const Component = await loadComponent()
    const wrapper = mount(Component, {
      props: { path: '/animations/arrow-down.json' },
    })
    wrappers.push(wrapper)

    await flushPromises()
    const enterFrameEvent: BMEnterFrameEvent = {
      currentTime: 1,
      direction: 1,
      totalTime: 10,
      type: 'enterFrame',
    }
    listeners.get('enterFrame')?.(enterFrameEvent)
    wrapper.unmount()
    wrappers.splice(wrappers.indexOf(wrapper), 1)

    for (const name of ['complete', 'loopComplete', 'enterFrame', 'DOMLoaded']) {
      expect(removeEventListener).toHaveBeenCalledWith(name, listeners.get(name))
    }
    expect(removeEventListener).toHaveBeenCalledTimes(4)
    expect(destroy).toHaveBeenCalledOnce()
    expect(removeEventListener.mock.invocationCallOrder.at(-1)).toBeLessThan(
      destroy.mock.invocationCallOrder[0],
    )
  })

  it('does not instantiate an animation when unmounted before the lazy import resolves', async () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/components/LottieAnimation.vue'),
      'utf8',
    )
    expect(source).toContain("await import('lottie-web')")

    vi.resetModules()
    mockReducedMotion(false)
    const { animation } = createAnimationMock()
    const loadAnimation = vi.fn(() => animation)
    const player = { loadAnimation } as unknown as LottiePlayer
    let resolveModule!: (module: { default: LottiePlayer }) => void
    const pendingModule = new Promise<{ default: LottiePlayer }>((resolve) => {
      resolveModule = resolve
    })
    vi.doMock('lottie-web', () => pendingModule)
    const Component = await loadComponent()
    const wrapper = mount(Component, {
      props: { path: '/animations/arrow-down.json' },
    })

    wrapper.unmount()
    resolveModule({ default: player })
    await flushPromises()

    expect(loadAnimation).not.toHaveBeenCalled()
  })
})
