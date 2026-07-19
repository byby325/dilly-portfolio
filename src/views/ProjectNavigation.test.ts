import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent } from 'vue'
import {
  createMemoryHistory,
  createRouter,
  type Router,
} from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vitest'

import ProjectA from './ProjectA.vue'
import ProjectB from './ProjectB.vue'
import ProjectC from './ProjectC.vue'
import ProjectD from './ProjectD.vue'

const EmptyPage = defineComponent({ template: '<main />' })

const projects = [
  { component: ProjectA, path: '/project/moodzine' },
  { component: ProjectB, path: '/project/firefoxlite' },
  { component: ProjectC, path: '/project/iotion' },
  { component: ProjectD, path: '/project/blossom' },
] as const

const wrappers: VueWrapper[] = []

async function mountProject(
  component: (typeof projects)[number]['component'],
  path: string,
) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: EmptyPage },
      { path: '/project/moodzine', component: EmptyPage },
      { path: '/project/firefoxlite', component: EmptyPage },
      { path: '/project/iotion', component: EmptyPage },
      { path: '/project/blossom', component: EmptyPage },
    ],
  })
  await router.push(path)
  await router.isReady()

  const wrapper = mount(component, {
    global: {
      plugins: [router],
      stubs: { ProjectNavbar: true },
      directives: { reveal: {} },
    },
  })
  wrappers.push(wrapper)
  return { router, wrapper }
}

async function expectModifiedClickKeepsCurrentRoute(
  router: Router,
  link: ReturnType<VueWrapper['get']>,
  modifier: 'metaKey' | 'ctrlKey',
  originalPath: string,
) {
  await link.trigger('click', { [modifier]: true })
  await flushPromises()
  expect(router.currentRoute.value.fullPath).toBe(originalPath)
}

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
  vi.restoreAllMocks()
})

describe.each(projects)('$component.__name project-return navigation', ({ component, path }) => {
  it('uses native hash links at both the header and footer', async () => {
    const { wrapper } = await mountProject(component, path)
    const returnLinks = wrapper.findAll<HTMLAnchorElement>(
      'a[href="/#selected-projects"]',
    )

    expect(returnLinks).toHaveLength(2)
    expect(returnLinks[0].text()).toMatch(/All projects/i)
    expect(returnLinks[1].text()).toMatch(/Back to Projects|All Projects/i)
  })

  it('navigates an ordinary click to the selected-projects hash', async () => {
    const { router, wrapper } = await mountProject(component, path)
    const footerReturnLink = wrapper.findAll<HTMLAnchorElement>(
      'a[href="/#selected-projects"]',
    )[1]

    await footerReturnLink.trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.fullPath).toBe('/#selected-projects')
  })

  it('preserves native Cmd- and Ctrl-click behavior without changing the current route', async () => {
    const { router, wrapper } = await mountProject(component, path)
    const footerReturnLink = wrapper.findAll<HTMLAnchorElement>(
      'a[href="/#selected-projects"]',
    )[1]

    await expectModifiedClickKeepsCurrentRoute(
      router,
      footerReturnLink,
      'metaKey',
      path,
    )
    await expectModifiedClickKeepsCurrentRoute(
      router,
      footerReturnLink,
      'ctrlKey',
      path,
    )
  })
})
