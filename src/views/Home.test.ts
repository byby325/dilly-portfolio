import { mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { projects } from '../content/home';
import Home from './Home.vue';

vi.mock('lottie-web', () => ({
  default: {
    loadAnimation: vi.fn(() => ({
      addEventListener: vi.fn(),
      destroy: vi.fn(),
      setSpeed: vi.fn()
    }))
  }
}));

const Page = defineComponent({ template: '<div />' });
const wrappers: VueWrapper[] = [];
const approvedHomepageCopy = {
  kicker: 'Senior Product Designer · Taipei',
  title: 'Senior Product Designer working across product strategy, systems, and delivery.',
  supportingCopy:
    'I work with PM, engineering, and QA from product framing through release. Research and business constraints guide decisions the team can act on.',
  facts: [
    ['Current focus', 'SaaS product design'],
    ['Working style', 'Research to release'],
    ['Also working on', 'Design systems · DesignOps']
  ],
  practiceDescriptions: [
    'Clarify the problem, scope, constraints, and decision criteria before moving into solutions.',
    'Build reusable patterns, templates, and workflows that reduce repeated work.',
    'Stay involved through refinement, implementation, QA, and release.'
  ]
} as const;

async function mountHome() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: Home },
      { path: '/project/moodzine', component: Page },
      { path: '/project/firefoxlite', component: Page },
      { path: '/project/iotion', component: Page },
      { path: '/project/blossom', component: Page },
      { path: '/design-methods', component: Page },
      { path: '/design-methods/inspiration', component: Page },
      { path: '/design-methods/ideation', component: Page },
      { path: '/design-methods/implementation', component: Page }
    ]
  });

  await router.push('/');
  await router.isReady();

  const wrapper = mount(Home, {
    global: {
      plugins: [router],
      stubs: {
        LottieAnimation: {
          template: '<div class="lottie-container" />'
        }
      }
    }
  });
  wrappers.push(wrapper);
  return wrapper;
}

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
});

describe('homepage editorial introduction', () => {
  it('renders the approved hero and product practice content', async () => {
    const wrapper = await mountHome();

    expect(wrapper.get('.hero-kicker').text()).toBe(approvedHomepageCopy.kicker);
    expect(wrapper.get('h1').text()).toBe(approvedHomepageCopy.title);
    expect(wrapper.get('.hero-copy').text()).toBe(approvedHomepageCopy.supportingCopy);
    expect(
      wrapper.findAll('.hero-fact').map((fact) => [
        fact.get('dt').text(),
        fact.get('dd').text()
      ])
    ).toEqual(approvedHomepageCopy.facts);
    expect(wrapper.get('#product-practice h2').text()).toBe('Product Practice');
    expect(wrapper.findAll('.practice-item').map((item) => item.get('p').text())).toEqual(
      approvedHomepageCopy.practiceDescriptions
    );
  });

  it('renders every selected project as one accessible case-study link', async () => {
    const wrapper = await mountHome();
    const projectLinks = wrapper.findAll<HTMLAnchorElement>('#selected-projects a.project-row');

    expect(projectLinks).toHaveLength(4);
    expect(projectLinks.map((link) => link.attributes('href'))).toEqual([
      '/project/moodzine',
      '/project/firefoxlite',
      '/project/iotion',
      '/project/blossom'
    ]);
    expect(projectLinks.map((link) => link.get('img').attributes('alt'))).toEqual([
      'MOODZiNE case study cover',
      'Firefox Lite case study cover',
      'IOTION case study cover',
      'Blossom case study cover'
    ]);
    expect(
      projectLinks.map((link) => link.get('.project-row__arrow').text())
    ).toEqual(['→', '→', '→', '→']);
    expect(
      projectLinks.map((link) => {
        const image = link.get('img');
        return {
          width: Number(image.attributes('width')),
          height: Number(image.attributes('height'))
        };
      })
    ).toEqual(
      projects.map((project) => ({
        width: project.coverWidth,
        height: project.coverHeight
      }))
    );
  });

  it('renders the methods entry point without obsolete quote or horizontal behavior', async () => {
    const addEventListener = vi.spyOn(window, 'addEventListener');
    const wrapper = await mountHome();

    expect(wrapper.get('.methods-section h2').text()).toBe(
      'Methods selected for the decision at hand.'
    );
    expect(wrapper.findAll('.method-stage')).toHaveLength(3);
    expect(wrapper.findAll('.method-material')).toHaveLength(6);
    expect(wrapper.get('a[href="/design-methods"]').text()).toBe(
      'Browse method library →'
    );
    expect(wrapper.html()).not.toContain('Steve Jobs');
    expect(wrapper.find('blockquote').exists()).toBe(false);
    expect(wrapper.html()).not.toContain('translateX');
    expect(
      addEventListener.mock.calls.some(
        ([eventName]) => eventName === 'scroll' || eventName === 'resize'
      )
    ).toBe(false);
  });
});
