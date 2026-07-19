import { mount, type VueWrapper } from '@vue/test-utils'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { defineComponent } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, describe, expect, it } from 'vitest'

import { methodStages } from '../../content/home'
import MethodsSection, { type MethodMaterial } from './MethodsSection.vue'

const Page = defineComponent({ template: '<div />' })
const wrappers: VueWrapper[] = []

const materials: MethodMaterial[] = [
  {
    id: 'inspiration01',
    src: '/inspiration01-1280.webp',
    srcset:
      '/inspiration01-640.webp 640w, /inspiration01-1280.webp 1280w',
    sizes: '(min-width: 1320px) 424px, 82vw',
    width: 4032,
    height: 2688,
    alt: 'Collaborative workshop table covered with journey maps and colorful sticky notes',
    caption: 'Workshop synthesis',
  },
  {
    id: 'inspiration02',
    src: '/inspiration02-1280.webp',
    srcset:
      '/inspiration02-640.webp 640w, /inspiration02-1280.webp 1280w',
    sizes: '(min-width: 1320px) 424px, 82vw',
    width: 3926,
    height: 2617,
    alt: 'Affinity mapping wall with interview notes and clustered sticky notes',
    caption: 'Affinity mapping',
  },
  {
    id: 'inspiration03',
    src: '/inspiration03-1280.webp',
    srcset:
      '/inspiration03-640.webp 640w, /inspiration03-1280.webp 1280w',
    sizes: '(min-width: 1320px) 424px, 82vw',
    width: 1411,
    height: 941,
    alt: 'Service blueprint sheets beside prioritized sticky-note clusters',
    caption: 'Service blueprint review',
  },
  {
    id: 'inspiration04',
    src: '/inspiration04-1280.webp',
    srcset:
      '/inspiration04-640.webp 640w, /inspiration04-1280.webp 1280w',
    sizes: '(min-width: 1320px) 424px, 82vw',
    width: 4032,
    height: 2688,
    alt: 'Hand-drawn behavior-change storyboard with notes and interface sketches',
    caption: 'Storyboard exploration',
  },
  {
    id: 'inspiration05',
    src: '/inspiration05-1280.webp',
    srcset:
      '/inspiration05-640.webp 640w, /inspiration05-1280.webp 1280w',
    sizes: '(min-width: 1320px) 424px, 82vw',
    width: 3711,
    height: 2474,
    alt: 'Paper wireframe sketches beside a laptop during a design session',
    caption: 'Wireframe working session',
  },
  {
    id: 'inspiration06',
    src: '/inspiration06-1280.webp',
    srcset:
      '/inspiration06-640.webp 640w, /inspiration06-1280.webp 1280w',
    sizes: '(min-width: 1320px) 424px, 82vw',
    width: 3042,
    height: 2028,
    alt: 'Designer arranging mobile interface flows on a wall',
    caption: 'Interface flow review',
  },
]

async function mountMethodsSection() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: Page },
      { path: '/design-methods', component: Page },
      { path: '/design-methods/inspiration', component: Page },
      { path: '/design-methods/ideation', component: Page },
      { path: '/design-methods/implementation', component: Page },
    ],
  })

  await router.push('/')
  await router.isReady()

  const wrapper = mount(MethodsSection, {
    props: { stages: methodStages, materials },
    global: { plugins: [router] },
  })
  wrappers.push(wrapper)
  return wrapper
}

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
})

describe('MethodsSection', () => {
  it('introduces methods as a decision-oriented working reference', async () => {
    const wrapper = await mountMethodsSection()

    expect(wrapper.get('h2').text()).toBe(
      'Methods selected for the decision at hand.',
    )
    expect(wrapper.get('.methods-section__intro-copy').text()).toBe(
      'I use these tools to make assumptions visible, align the team, and decide what to test next. They are a working reference, not a fixed process.',
    )
    expect(wrapper.get('[data-marquee]').text()).toContain('Inspiration')
    expect(wrapper.get('[data-marquee]').text()).toContain('Ideation')
    expect(wrapper.get('[data-marquee]').text()).toContain('Implementation')
    expect(
      wrapper
        .get('.marquee__track')
        .attributes('style'),
    ).toContain('animation-direction: normal')
  })

  it('links the three approved stages with their complete content', async () => {
    const wrapper = await mountMethodsSection()
    const links = wrapper.findAll<HTMLAnchorElement>('.method-stage')

    expect(links).toHaveLength(3)
    expect(
      links.map((link) => ({
        href: link.attributes('href'),
        number: link.get('.method-stage__number').text(),
        label: link.get('.method-stage__label').text(),
        title: link.get('h3').text(),
        description: link.get('p').text(),
        arrow: link.get('[aria-hidden="true"]').text(),
      })),
    ).toEqual(
      methodStages.map((stage) => ({
        href: stage.to,
        number: stage.number,
        label: stage.label,
        title: stage.title,
        description: stage.description,
        arrow: '→',
      })),
    )
  })

  it('renders six responsive, meaningfully described working materials', async () => {
    const wrapper = await mountMethodsSection()
    const figures = wrapper.findAll('.method-material')

    expect(wrapper.get('#working-materials-title').text()).toBe(
      'Working materials',
    )
    expect(figures).toHaveLength(6)
    expect(
      figures.map((figure) => {
        const image = figure.get('img')
        return {
          alt: image.attributes('alt'),
          caption: figure.get('figcaption').text(),
          src: image.attributes('src'),
          srcset: image.attributes('srcset'),
          sizes: image.attributes('sizes'),
          width: Number(image.attributes('width')),
          height: Number(image.attributes('height')),
          loading: image.attributes('loading'),
          decoding: image.attributes('decoding'),
        }
      }),
    ).toEqual(
      materials.map((material) => ({
        alt: material.alt,
        caption: material.caption,
        src: material.src,
        srcset: material.srcset,
        sizes: material.sizes,
        width: material.width,
        height: material.height,
        loading: 'lazy',
        decoding: 'async',
      })),
    )
  })

  it('exposes the material scroller as a keyboard-focusable named region', async () => {
    const wrapper = await mountMethodsSection()
    const track = wrapper.get('.method-material-track')

    expect(track.attributes('tabindex')).toBe('0')
    expect(track.attributes('role')).toBe('region')
    expect(track.attributes('aria-labelledby')).toBe(
      'working-materials-title',
    )
  })

  it('keeps material images flush to exact responsive column widths', async () => {
    const source = await readFile(
      path.join(
        process.cwd(),
        'src',
        'components',
        'home',
        'MethodsSection.vue',
      ),
      'utf8',
    )
    const figureRules = [...source.matchAll(/([^{}]*\.method-material[^{}]*)\{([^{}]*)\}/g)]
      .filter(([, selector]) => !selector.includes('figcaption'))
      .filter(([, selector]) => !selector.includes(' img'))
      .filter(([, selector]) => !selector.includes('-track'))

    expect(figureRules.length).toBeGreaterThan(0)
    figureRules.forEach(([, , declarations]) => {
      expect(declarations).not.toMatch(/padding(?:-left|-right)?:/)
    })
    expect(source).toMatch(
      /\.method-material-track:focus-visible\s*\{[^}]*outline:\s*2px solid #111111;[^}]*outline-offset:\s*-2px;/s,
    )
  })

  it('provides direct internal navigation without the obsolete quote treatment', async () => {
    const wrapper = await mountMethodsSection()
    const libraryLink = wrapper.get<HTMLAnchorElement>(
      'a[href="/design-methods"]',
    )

    expect(libraryLink.text()).toBe('Browse method library →')
    expect(libraryLink.get('[aria-hidden="true"]').text()).toBe('→')
    expect(wrapper.find('blockquote').exists()).toBe(false)
    expect(wrapper.find('svg').exists()).toBe(false)
    expect(wrapper.html()).not.toContain('Steve Jobs')
  })
})
