import type { AnimationItem } from 'lottie-web'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'

const originalMatchMedia = window.matchMedia
const wrappers: VueWrapper[] = []
const componentSource = readFileSync(
  resolve(process.cwd(), 'src/components/LottieAnimation.vue'),
  'utf8',
)

type AnimationListener = (...args: never[]) => void

function createMotionPreference(initialMatches: boolean) {
  let matches = initialMatches
  const listeners = new Set<(event: MediaQueryListEvent) => void>()
  const addEventListener = vi.fn(
    (_type: string, listener: (event: MediaQueryListEvent) => void) => {
      listeners.add(listener)
    },
  )
  const removeEventListener = vi.fn(
    (_type: string, listener: (event: MediaQueryListEvent) => void) => {
      listeners.delete(listener)
    },
  )
  const query = {
    get matches() {
      return matches
    },
    media: '(prefers-reduced-motion: reduce)',
    onchange: null,
    addEventListener,
    removeEventListener,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } as MediaQueryList

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn(() => query),
  })

  return {
    addEventListener,
    change(nextMatches: boolean) {
      matches = nextMatches
      const event = { matches, media: query.media } as MediaQueryListEvent
      listeners.forEach((listener) => listener(event))
    },
    query,
    removeEventListener,
  }
}

function createAnimationMock() {
  const listeners = new Map<string, AnimationListener>()
  const addEventListener = vi.fn((name: string, callback: AnimationListener) => {
    listeners.set(name, callback)
    return vi.fn()
  })
  const removeEventListener = vi.fn((name: string) => {
    listeners.delete(name)
  })
  const destroy = vi.fn()
  const setSpeed = vi.fn()
  const play = vi.fn()
  const pause = vi.fn()
  const stop = vi.fn()
  const setDirection = vi.fn()
  const goToAndPlay = vi.fn()
  const goToAndStop = vi.fn()
  const playSegments = vi.fn()
  const getDuration = vi.fn()
  const animationMock: Partial<AnimationItem> = {
    addEventListener,
    removeEventListener,
    destroy,
    setSpeed,
    play,
    pause,
    stop,
    setDirection,
    goToAndPlay,
    goToAndStop,
    playSegments,
    getDuration,
    loop: true,
  }
  const animation = animationMock as AnimationItem

  return {
    addEventListener,
    animation,
    destroy,
    getDuration,
    goToAndPlay,
    goToAndStop,
    listeners,
    pause,
    play,
    playSegments,
    removeEventListener,
    setDirection,
    setSpeed,
    stop,
  }
}

function mockLottieModule(loadAnimation: () => AnimationItem) {
  const loadAnimationMock = vi.fn(loadAnimation)
  vi.doMock('lottie-web', () => ({
    default: { loadAnimation: loadAnimationMock },
  }))
  return loadAnimationMock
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
    createMotionPreference(false)
    const animation = createAnimationMock()
    const loadAnimation = mockLottieModule(() => animation.animation)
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
    createMotionPreference(true)
    const animation = createAnimationMock()
    const loadAnimation = mockLottieModule(() => animation.animation)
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

    animation.listeners.get('DOMLoaded')?.()

    expect(animation.goToAndStop).toHaveBeenCalledWith(0, true)
  })

  it('responds to reduced-motion changes and restores current playback props', async () => {
    vi.resetModules()
    const motion = createMotionPreference(false)
    const animation = createAnimationMock()
    mockLottieModule(() => animation.animation)
    const Component = await loadComponent()
    const wrapper = mount(Component, {
      props: {
        path: '/animations/arrow-down.json',
        loop: true,
        autoplay: false,
      },
    })
    wrappers.push(wrapper)
    await flushPromises()

    motion.change(true)

    expect(animation.animation.loop).toBe(false)
    expect(animation.goToAndStop).toHaveBeenCalledWith(0, true)

    motion.change(false)

    expect(animation.animation.loop).toBe(true)
    expect(animation.pause).toHaveBeenCalledOnce()
  })

  it('uses the latest motion preference when it changes before lazy import resolves', async () => {
    vi.resetModules()
    const motion = createMotionPreference(false)
    const animation = createAnimationMock()
    const loadAnimation = vi.fn(() => animation.animation)
    let resolveModule!: (module: { default: { loadAnimation: typeof loadAnimation } }) => void
    const pendingModule = new Promise<{
      default: { loadAnimation: typeof loadAnimation }
    }>((resolve) => {
      resolveModule = resolve
    })
    vi.doMock('lottie-web', () => pendingModule)
    const Component = await loadComponent()
    const wrapper = mount(Component, {
      props: {
        path: '/animations/arrow-down.json',
        loop: true,
        autoplay: true,
      },
    })
    wrappers.push(wrapper)

    motion.change(true)
    resolveModule({ default: { loadAnimation } })
    await flushPromises()

    expect(loadAnimation).toHaveBeenCalledWith(
      expect.objectContaining({ loop: false, autoplay: false }),
    )
  })

  it('removes motion and animation listeners before destroying on unmount', async () => {
    vi.resetModules()
    const motion = createMotionPreference(false)
    const animation = createAnimationMock()
    mockLottieModule(() => animation.animation)
    const Component = await loadComponent()
    const wrapper = mount(Component, {
      props: { path: '/animations/arrow-down.json' },
    })
    wrappers.push(wrapper)
    await flushPromises()

    expect(motion.addEventListener).toHaveBeenCalledOnce()
    const motionListener = motion.addEventListener.mock.calls[0]?.[1]
    const registeredAnimationListeners = new Map(animation.listeners)
    wrapper.unmount()
    wrappers.splice(wrappers.indexOf(wrapper), 1)

    expect(motion.removeEventListener).toHaveBeenCalledWith('change', motionListener)
    for (const name of ['complete', 'loopComplete', 'enterFrame', 'DOMLoaded']) {
      expect(animation.removeEventListener).toHaveBeenCalledWith(
        name,
        registeredAnimationListeners.get(name),
      )
    }
    expect(animation.destroy).toHaveBeenCalledOnce()
    expect(animation.removeEventListener.mock.invocationCallOrder.at(-1)).toBeLessThan(
      animation.destroy.mock.invocationCallOrder[0],
    )
  })

  it('reacts to autoplay without starting playback during reduced motion', async () => {
    vi.resetModules()
    const motion = createMotionPreference(false)
    const animation = createAnimationMock()
    mockLottieModule(() => animation.animation)
    const Component = await loadComponent()
    const wrapper = mount(Component, {
      props: {
        path: '/animations/arrow-down.json',
        autoplay: true,
      },
    })
    wrappers.push(wrapper)
    await flushPromises()

    await wrapper.setProps({ autoplay: false })
    expect(animation.pause).toHaveBeenCalledOnce()

    await wrapper.setProps({ autoplay: true })
    expect(animation.play).toHaveBeenCalledOnce()

    motion.change(true)
    animation.play.mockClear()
    await wrapper.setProps({ autoplay: false })
    await wrapper.setProps({ autoplay: true })
    expect(animation.play).not.toHaveBeenCalled()
  })

  it('applies color on DOMLoaded and when the color prop changes', async () => {
    vi.resetModules()
    createMotionPreference(false)
    const animation = createAnimationMock()
    mockLottieModule(() => animation.animation)
    const Component = await loadComponent()
    const wrapper = mount(Component, {
      props: {
        path: '/animations/arrow-down.json',
        color: '#111111',
      },
    })
    wrappers.push(wrapper)
    await flushPromises()
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    svg.append(path)
    wrapper.get('.lottie-container').element.append(svg)

    animation.listeners.get('DOMLoaded')?.()
    expect(path.getAttribute('stroke')).toBe('#111111')

    await wrapper.setProps({ color: '#222222' })
    expect(path.getAttribute('stroke')).toBe('#222222')
  })

  it('destroys the old animation and recreates it when path changes', async () => {
    vi.resetModules()
    createMotionPreference(false)
    const first = createAnimationMock()
    const second = createAnimationMock()
    const loadAnimation = mockLottieModule(
      vi.fn()
        .mockReturnValueOnce(first.animation)
        .mockReturnValueOnce(second.animation),
    )
    const Component = await loadComponent()
    const wrapper = mount(Component, {
      props: { path: '/animations/first.json' },
    })
    wrappers.push(wrapper)
    await flushPromises()
    const oldListeners = new Map(first.listeners)

    await wrapper.setProps({ path: '/animations/second.json' })
    await flushPromises()

    expect(first.destroy).toHaveBeenCalledOnce()
    for (const name of ['complete', 'loopComplete', 'enterFrame', 'DOMLoaded']) {
      expect(first.removeEventListener).toHaveBeenCalledWith(name, oldListeners.get(name))
    }
    expect(loadAnimation).toHaveBeenLastCalledWith(
      expect.objectContaining({ path: '/animations/second.json' }),
    )
    expect(second.addEventListener).toHaveBeenCalledTimes(4)
  })

  it('only instantiates the latest generation after rapid path changes', async () => {
    vi.resetModules()
    createMotionPreference(false)
    const animation = createAnimationMock()
    const loadAnimation = vi.fn(() => animation.animation)
    let resolveModule!: (module: { default: { loadAnimation: typeof loadAnimation } }) => void
    const pendingModule = new Promise<{
      default: { loadAnimation: typeof loadAnimation }
    }>((resolve) => {
      resolveModule = resolve
    })
    vi.doMock('lottie-web', () => pendingModule)
    const Component = await loadComponent()
    const wrapper = mount(Component, {
      props: { path: '/animations/first.json' },
    })
    wrappers.push(wrapper)

    await wrapper.setProps({ path: '/animations/second.json' })
    await wrapper.setProps({ path: '/animations/final.json' })
    resolveModule({ default: { loadAnimation } })
    await flushPromises()

    expect(loadAnimation).toHaveBeenCalledOnce()
    expect(loadAnimation).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/animations/final.json' }),
    )
  })

  it('does not instantiate an animation when unmounted before the lazy import resolves', async () => {
    expect(componentSource).toContain("import('lottie-web')")
    vi.resetModules()
    createMotionPreference(false)
    const animation = createAnimationMock()
    const loadAnimation = vi.fn(() => animation.animation)
    let resolveModule!: (module: { default: { loadAnimation: typeof loadAnimation } }) => void
    const pendingModule = new Promise<{
      default: { loadAnimation: typeof loadAnimation }
    }>((resolve) => {
      resolveModule = resolve
    })
    vi.doMock('lottie-web', () => pendingModule)
    const Component = await loadComponent()
    const wrapper = mount(Component, {
      props: { path: '/animations/arrow-down.json' },
    })

    wrapper.unmount()
    resolveModule({ default: { loadAnimation } })
    await flushPromises()

    expect(loadAnimation).not.toHaveBeenCalled()
  })

  it('emits an Error when the lazy import fails and retries on a later path', async () => {
    expect(componentSource).toContain("emit('error'")
    vi.resetModules()
    createMotionPreference(false)
    const importError = new Error('lottie import failed')
    const animation = createAnimationMock()
    const loadAnimation = vi.fn(() => animation.animation)
    const moduleFactory = vi
      .fn()
      .mockRejectedValueOnce(importError)
      .mockResolvedValue({ default: { loadAnimation } })
    vi.doMock('lottie-web', moduleFactory)
    const Component = await loadComponent()
    const wrapper = mount(Component, {
      props: { path: '/animations/first.json' },
    })
    wrappers.push(wrapper)

    await flushPromises()
    const emittedError = wrapper.emitted('error')?.[0]?.[0]
    expect(emittedError).toBeInstanceOf(Error)
    expect((emittedError as Error & { cause?: unknown }).cause ?? emittedError).toBe(importError)

    await wrapper.setProps({ path: '/animations/retry.json' })
    await flushPromises()

    expect(moduleFactory).toHaveBeenCalledTimes(2)
    expect(loadAnimation).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/animations/retry.json' }),
    )
  })

  it('emits an Error when loadAnimation throws', async () => {
    expect(componentSource).toContain("emit('error'")
    vi.resetModules()
    createMotionPreference(false)
    const loadError = new Error('animation load failed')
    mockLottieModule(() => {
      throw loadError
    })
    const Component = await loadComponent()
    const wrapper = mount(Component, {
      props: { path: '/animations/arrow-down.json' },
    })
    wrappers.push(wrapper)

    await flushPromises()

    expect(wrapper.emitted('error')?.[0]).toEqual([loadError])
  })

  it('ignores a lazy import failure after unmount', async () => {
    expect(componentSource).toContain("emit('error'")
    vi.resetModules()
    createMotionPreference(false)
    let rejectModule!: (error: Error) => void
    const pendingModule = new Promise<never>((_resolve, reject) => {
      rejectModule = reject
    })
    vi.doMock('lottie-web', () => pendingModule)
    const Component = await loadComponent()
    const wrapper = mount(Component, {
      props: { path: '/animations/arrow-down.json' },
    })

    wrapper.unmount()
    rejectModule(new Error('late import failure'))
    await flushPromises()

    expect(wrapper.emitted('error')).toBeUndefined()
  })
})
