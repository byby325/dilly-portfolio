import { shallowMount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import ProjectA from './ProjectA.vue'
import ProjectB from './ProjectB.vue'
import ProjectC from './ProjectC.vue'
import ProjectD from './ProjectD.vue'

const push = vi.fn()

vi.mock('vue-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vue-router')>()

  return {
    ...actual,
    useRouter: () => ({ push }),
  }
})

const projects = [
  { component: ProjectA, returnLabel: '← Back to Projects' },
  { component: ProjectB, returnLabel: 'All Projects' },
  { component: ProjectC, returnLabel: '← Back to Projects' },
  { component: ProjectD, returnLabel: '← Back to Projects' },
] as const

const wrappers: VueWrapper[] = []

beforeEach(() => {
  push.mockReset()
})

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
  vi.useRealTimers()
})

describe.each(projects)('$component.__name return navigation', ({ component, returnLabel }) => {
  it('routes directly to the selected projects hash without timer or DOM scrolling', async () => {
    vi.useFakeTimers()
    const setTimeoutSpy = vi.spyOn(window, 'setTimeout')
    const getElementByIdSpy = vi.spyOn(document, 'getElementById')
    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
    const wrapper = shallowMount(component, {
      global: {
        stubs: {
          ProjectNavbar: true,
          RouterLink: {
            emits: ['click'],
            template: '<a href="#" @click.prevent="$emit(\'click\')"><slot /></a>',
          },
        },
        directives: {
          reveal: {},
        },
      },
    })
    wrappers.push(wrapper)

    const returnLink = wrapper
      .findAll('a')
      .find((link) => link.text().trim() === returnLabel)
    expect(returnLink).toBeDefined()

    setTimeoutSpy.mockClear()
    getElementByIdSpy.mockClear()
    scrollToSpy.mockClear()
    await returnLink!.trigger('click')
    const returnTimerCalls = setTimeoutSpy.mock.calls.length
    vi.runAllTimers()

    expect(push).toHaveBeenCalledTimes(1)
    expect(push).toHaveBeenCalledWith({ path: '/', hash: '#selected-projects' })
    expect(returnTimerCalls).toBe(0)
    expect(getElementByIdSpy).not.toHaveBeenCalled()
    expect(scrollToSpy).not.toHaveBeenCalled()
  })
})
