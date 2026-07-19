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

async function mountHome() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: Home },
      { path: '/project/moodzine', component: Page },
      { path: '/project/firefoxlite', component: Page },
      { path: '/project/iotion', component: Page },
      { path: '/project/blossom', component: Page }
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

    expect(wrapper.get('h1').text()).toBe(
      'Senior Product Designer working across product strategy, systems, and delivery.'
    );
    expect(wrapper.text()).toContain('Senior Product Designer · Taipei');
    expect(wrapper.text()).toContain('Current focus');
    expect(wrapper.text()).toContain('SaaS product design');
    expect(wrapper.get('#product-practice h2').text()).toBe('Product Practice');
    expect(wrapper.findAll('#product-practice li')).toHaveLength(3);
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
});
