import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'

import SideWorkGallery from './SideWorkGallery.vue'

const wrappers: VueWrapper[] = []

const expectedVisualMedia = [
  {
    alt: 'Folded editorial newspaper with bold Chinese typography',
    caption: 'Editorial newspaper study',
  },
  {
    alt: 'Folded Basis of Art and Design editorial poster with Chinese typography',
    caption: 'Basis of Art and Design editorial poster',
  },
  {
    alt: 'Front and back cover of A Crash Course in Design with geometric forms',
    caption: 'A Crash Course in Design book cover',
  },
  {
    alt: 'Round illustrated wildlife badge and packaging set',
    caption: 'Wildlife identity study',
  },
  {
    alt: 'Mobile application identity and interface presentation board',
    caption: 'Mobile interface identity study',
  },
  {
    alt: 'Two numbered beverage bottles with botanical styling',
    caption: 'Beverage packaging study',
  },
] as const

const expectedPhotographyMedia = [
  {
    alt: 'Iridescent glass object among dried leaves',
    caption: 'Iridescent still life',
  },
  {
    alt: 'Overhead coffee workspace with cups, notebook, and laptop',
    caption: 'Coffee workspace still life',
  },
  {
    alt: 'Craft beer, bread, and snack still life',
    caption: 'Beer and food still life',
  },
  {
    alt: 'Decorated glassware and flowers on a white set',
    caption: 'Floral glassware still life',
  },
  {
    alt: 'Perfume bottle against a coral light',
    caption: 'Perfume product study',
  },
  {
    alt: 'Beer bottle and filled glass against teal light',
    caption: 'Beer product study',
  },
] as const

const expectedSideProjectAlts = [
  [
    'Moo Hostel single-room details with guest name and phone booking fields',
    'Moo Hostel room type grid comparing occupancy and nightly prices',
    'Moo Hostel single-room details with an empty guest booking form',
    'Moo Hostel amenities list beside date and guest booking controls',
    'Moo Hostel booking form with selected stay dates in the calendar',
    'Moo Hostel reservation success confirmation dialog',
  ],
  [
    'Pomodoro dashboard with to-do list and a ready 25-minute focus timer',
    'Pomodoro dashboard with an active 15-minute focus countdown',
    'Pomodoro dashboard with a green two-minute break countdown',
    'Pomodoro task view separating current, pending, and completed items',
    'Pomodoro analytics view with weekly task and focus-session totals',
    'Pomodoro settings view for work and break notification sounds',
  ],
  [
    'Cafnnect home page with a featured coffee-shop banner',
    'Cafnnect directory comparing four featured coffee shops',
    'Cafnnect coffee-shop profile with venue details and opening hours',
    'Cafnnect menu comparing cappuccino, iced coffee, and mocha drinks',
  ],
  [
    'Responsive checkout showing credit card, ATM, barcode, and QR payment options',
    'Responsive checkout with credit card selected as the payment method',
    'Responsive checkout showing empty credit-card detail fields',
    'Responsive checkout showing completed credit-card details',
    'Responsive checkout showing validation errors in credit-card details',
    'Responsive checkout payment-complete confirmation',
  ],
] as const

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
  document.body.innerHTML = ''
})

describe('SideWorkGallery', () => {
  it('renders the three approved editorial sections and non-interactive image grids', () => {
    const wrapper = mount(SideWorkGallery, { attachTo: document.body })
    wrappers.push(wrapper)

    expect(wrapper.findAll('h2').map((heading) => heading.text())).toEqual([
      'UI practice',
      'Visual practice',
      'Photography',
    ])
    expect(wrapper.findAll('.visual-work figure')).toHaveLength(6)
    expect(wrapper.findAll('.photography figure')).toHaveLength(6)
    expect(wrapper.findAll('.visual-work button')).toHaveLength(0)
    expect(wrapper.findAll('.photography button')).toHaveLength(0)
  })

  it('keeps every side-project title and description visible inside semantic buttons', () => {
    const wrapper = mount(SideWorkGallery, { attachTo: document.body })
    wrappers.push(wrapper)
    const projectButtons = wrapper.findAll<HTMLButtonElement>(
      '.side-projects__grid > button',
    )

    expect(projectButtons).toHaveLength(4)
    expect(projectButtons.every((button) => !button.find('h3').exists())).toBe(true)
    expect(
      projectButtons.map((button) => button.get('.side-project__title').text()),
    ).toEqual([
      'Online Reservation',
      'Pomodoro Timer',
      'Coffee Shop',
      'Online Payment',
    ])
    expect(
      projectButtons.map((button) =>
        button.get('.side-project__description').text(),
      ),
    ).toEqual([
      'Restaurant booking flow',
      'Focus assistant',
      'Website & ordering',
      'Mobile payment UI',
    ])
    projectButtons.forEach((button) => {
      expect(
        button.find('h1,h2,h3,h4,h5,h6,p,div,section,article').exists(),
      ).toBe(false)
      const title = button.get('.side-project__title').text()
      const description = button.get('.side-project__description').text()
      expect(button.attributes('aria-label')).toBe(
        `${title}: ${description}. View screens`,
      )
    })
  })

  it('provides optimized responsive sources and intrinsic dimensions', () => {
    const wrapper = mount(SideWorkGallery, { attachTo: document.body })
    wrappers.push(wrapper)
    const images = wrapper.findAll<HTMLImageElement>(
      '.side-project__media img, .visual-work img, .photography img',
    )

    expect(images).toHaveLength(16)
    images.forEach((image) => {
      expect(image.attributes('src')).toMatch(/optimized\/.+-1280\.webp$/)
      expect(image.attributes('srcset')).toMatch(
        /optimized\/.+-640\.webp 640w, .+optimized\/.+-1280\.webp 1280w$/,
      )
      expect(image.attributes('sizes')).toBeTruthy()
      expect(Number(image.attributes('width'))).toBeGreaterThan(0)
      expect(Number(image.attributes('height'))).toBeGreaterThan(0)
    })
    const covers = wrapper.findAll<HTMLImageElement>('.side-project__media img')
    covers.forEach((image) => {
      expect(image.attributes('sizes')).toBe(
        '(min-width: 1440px) 648px, (min-width: 1024px) calc((100vw - 7.5rem) / 2), (min-width: 768px) calc((100vw - 5.5rem) / 2), calc(100vw - 2rem)',
      )
    })
    const galleryImages = wrapper.findAll<HTMLImageElement>(
      '.visual-work img, .photography img',
    )
    galleryImages.forEach((image) => {
      expect(image.attributes('sizes')).toBe(
        '(min-width: 1440px) 424px, (min-width: 1024px) calc((100vw - 9rem) / 3), (min-width: 640px) calc((100vw - 5.5rem) / 2), calc(100vw - 2rem)',
      )
    })
  })

  it('describes every visual and photography image with meaningful alt text and captions', () => {
    const wrapper = mount(SideWorkGallery, { attachTo: document.body })
    wrappers.push(wrapper)

    const readMedia = (selector: string) =>
      wrapper.findAll(selector).map((figure) => ({
        alt: figure.get('img').attributes('alt'),
        caption: figure.get('figcaption').text(),
      }))

    expect(readMedia('.visual-work figure')).toEqual(expectedVisualMedia)
    expect(readMedia('.photography figure')).toEqual(expectedPhotographyMedia)
  })

  it('replaces failed visual and photography images with one-shot fallbacks', async () => {
    const wrapper = mount(SideWorkGallery, { attachTo: document.body })
    wrappers.push(wrapper)
    const visualFigure = wrapper.findAll('.visual-work figure')[0]
    const photographyFigure = wrapper.findAll('.photography figure')[0]

    await visualFigure.get('img').trigger('error')
    await photographyFigure.get('img').trigger('error')
    await nextTick()

    expect(visualFigure.find('img').exists()).toBe(false)
    expect(photographyFigure.find('img').exists()).toBe(false)
    expect(visualFigure.get('[role="status"]').text()).toBe('Image unavailable')
    expect(photographyFigure.get('[role="status"]').text()).toBe(
      'Image unavailable',
    )

    await nextTick()
    expect(visualFigure.findAll('[role="status"]')).toHaveLength(1)
    expect(photographyFigure.findAll('[role="status"]')).toHaveLength(1)
    expect(visualFigure.find('img').exists()).toBe(false)
    expect(photographyFigure.find('img').exists()).toBe(false)
  })

  it('opens one image dialog with the selected project title', async () => {
    const wrapper = mount(SideWorkGallery, { attachTo: document.body })
    wrappers.push(wrapper)

    await wrapper
      .findAll<HTMLButtonElement>('.side-projects__grid > button')[1]
      .trigger('click')
    await nextTick()
    await nextTick()

    const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog?.querySelector('h2')?.textContent).toBe('Pomodoro Timer')
    expect(document.body.querySelectorAll('[role="dialog"]')).toHaveLength(1)
    const modalImages = Array.from(dialog?.querySelectorAll('img') ?? [])
    expect(modalImages).toHaveLength(6)
    modalImages.forEach((image) => {
      expect(image.src).toMatch(/optimized\/.+-1280\.webp$/)
      expect(image.srcset).toContain('-640.webp 640w')
      expect(image.sizes).toBe(
        '(min-width: 1200px) 576px, (min-width: 768px) calc((100vw - 2rem) / 2), calc(100vw - 2rem)',
      )
      expect(image.width).toBeGreaterThan(0)
      expect(image.height).toBeGreaterThan(0)
    })
  })

  it('gives every modal screen a content-specific alt instead of an order-only label', async () => {
    const wrapper = mount(SideWorkGallery, { attachTo: document.body })
    wrappers.push(wrapper)
    const projectButtons = wrapper.findAll<HTMLButtonElement>(
      '.side-projects__grid > button',
    )

    for (const [projectIndex, expectedAlts] of expectedSideProjectAlts.entries()) {
      await projectButtons[projectIndex].trigger('click')
      await nextTick()
      await nextTick()

      const alts = Array.from(
        document.body.querySelectorAll<HTMLImageElement>(
          '[role="dialog"] .image-viewer__images img',
        ),
      ).map((image) => image.alt)
      expect(alts).toEqual(expectedAlts)
      expect(alts.every((alt) => !/\bscreen\s+\d+\b/i.test(alt))).toBe(true)

      document.body
        .querySelector<HTMLButtonElement>(
          '[role="dialog"] button[aria-label="Close image viewer"]',
        )
        ?.click()
      await nextTick()
    }
  })
})
