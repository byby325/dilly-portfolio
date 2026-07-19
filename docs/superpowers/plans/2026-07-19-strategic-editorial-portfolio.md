# Strategic Editorial Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the portfolio homepage and global frame in the approved Strategic Editorial direction while preserving case-study layouts, keeping Marquee and Lottie motion, improving responsive behavior, and strengthening accessibility, performance, and release gates.

**Architecture:** Move homepage content into typed data and split the current monolithic `Home.vue` into focused components under `src/components/home/`. Keep route-level lazy loading, use GSAP only for homepage entrance motion, and use shared composables for reduced motion and modal behavior. Treat the global frame, routing, CI, and image pipeline as separate commits so visual and infrastructure regressions remain easy to isolate.

**Tech Stack:** Vue 3, Vue Router, TypeScript, Vite 8.1.5, Tailwind CSS, GSAP 3.15.0, Lottie Web, Vitest 4.1.10, Vue Test Utils 2.4.11, Happy DOM 20.11.0, Sharp 0.35.3, Firebase Hosting.

---

## File Map

### Create

- `src/content/home.ts` — typed homepage project, practice, method, and contact content.
- `src/content/home.test.ts` — content integrity and banned-copy tests.
- `src/App.test.ts` — global navigation and cursor-removal regression tests.
- `src/router/index.test.ts` — production route metadata and reduced-motion scroll tests.
- `src/components/home/HomeHero.vue` — positioning, supporting facts, GSAP entrance, and Lottie cue.
- `src/components/home/ProjectIndex.vue` — approved Editorial rows.
- `src/components/home/PracticeSection.vue` — three product-practice areas.
- `src/components/home/SideWorkGallery.vue` — UI, visual, and photography sections.
- `src/components/home/MethodsSection.vue` — Marquee, method links, and working materials.
- `src/components/home/MethodsSection.test.ts` — method links, copy, media, and keyboard-scroll contracts.
- `src/components/home/ImageModal.vue` — accessible image viewer with focus restoration.
- `src/components/home/ImageModal.test.ts` — modal keyboard, focus, and scroll-lock tests.
- `src/components/home/SideWorkGallery.test.ts` — gallery semantics, fallbacks, and responsive image contracts.
- `src/views/Home.test.ts` — approved homepage copy, project-link, and layout contracts.
- `src/components/Marquee.test.ts` — pause and reduced-motion tests.
- `src/components/LottieAnimation.test.ts` — motion preference, reactive prop, failure, and cleanup tests.
- `src/composables/useGsapEntrance.ts` — scoped, reduced-motion-aware GSAP lifecycle.
- `src/composables/useGsapEntrance.test.ts` — animation bypass and cleanup tests.
- `src/test/setup.ts` — DOM API mocks used by component tests.
- `scripts/optimize-home-images.mjs` — deterministic Sharp-based cover generation.
- `scripts/optimize-home-images.test.ts` — committed WebP format, size, and dimension checks.
- `scripts/optimize-side-work-images.mjs` — deterministic responsive Side Work image generation.
- `scripts/optimize-side-work-images.test.ts` — exact artifact manifest, size, and stale-file checks.
- `scripts/optimize-method-images.mjs` — batch-atomic responsive Working Materials generation.
- `scripts/optimize-method-images.test.ts` — fixture rollback, freshness, and artifact checks.
- Four `.webp` project covers next to the existing JPEG covers.

### Modify

- `package.json`
- `package-lock.json`
- `vite.config.ts`
- `src/main.ts`
- `src/App.vue`
- `src/router/index.ts`
- `src/views/Home.vue`
- `src/views/About.vue`
- `src/views/Resume.vue`
- `src/views/DesignMethods.vue`
- `src/views/Inspiration.vue`
- `src/views/Ideation.vue`
- `src/views/Implementation.vue`
- `src/views/ProjectA.vue`
- `src/views/ProjectB.vue`
- `src/views/ProjectC.vue`
- `src/views/ProjectD.vue`
- `src/components/Footer.vue`
- `src/components/Marquee.vue`
- `src/components/LottieAnimation.vue`
- `src/assets/base.css`
- `src/assets/main.css`
- `src/views/Home.scss`
- `index.html`
- `.github/workflows/dev-deploy.yml`
- `.github/workflows/prod-deploy.yml`

### Delete after import verification

- `src/components/CustomCursor.vue`
- `src/components/MagneticButton.vue`
- `src/directives/magnetic.ts`
- `src/directives/spotlight.ts`
- `src/composables/useScrollProgress.ts`
- `src/stores/counter.ts`
- `src/components/ToolModal.vue`
- `src/components/icons/IconCommunity.vue`
- `src/components/icons/IconDocumentation.vue`
- `src/components/icons/IconEcosystem.vue`
- `src/components/icons/IconSupport.vue`
- `src/components/icons/IconTooling.vue`
- `src/lottie.d.ts`

---

### Task 1: Upgrade the Toolchain and Add a Test Harness

**Files:**

- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `vite.config.ts`
- Modify: `src/main.ts`
- Modify: `.github/workflows/dev-deploy.yml`
- Create: `src/test/setup.ts`
- Delete: `vitest.config.ts`
- Delete: `tsconfig.vitest.json`
- Delete: `src/stores/counter.ts`

- [ ] **Step 1: Record the baseline before changing dependencies**

Run:

```bash
npm run type-check
./node_modules/.bin/eslint . --ext .vue,.js,.jsx,.cjs,.mjs,.ts,.tsx,.cts,.mts
npm run build
npm audit --omit=dev
npm audit
```

Expected:

- Type-check exits `0`.
- ESLint reports zero errors and the three existing `src/lottie.d.ts` warnings.
- Build exits `0`.
- Production audit reports zero vulnerabilities.
- Full audit reports the existing Vite-centered development vulnerabilities.

- [ ] **Step 2: Update scripts and pin implementation dependencies**

Change the `scripts` block in `package.json` to:

```json
{
  "dev": "vite",
  "build": "vite build",
  "build:typed": "vue-tsc --noEmit && vite build",
  "preview": "vite preview",
  "lint": "eslint . --ext .vue,.js,.jsx,.cjs,.mjs,.ts,.tsx,.cts,.mts",
  "lint:fix": "npm run lint -- --fix",
  "format": "prettier --write src/",
  "type-check": "vue-tsc --noEmit",
  "test": "vitest",
  "test:run": "vitest run --passWithNoTests",
  "check": "npm run lint && npm run type-check && npm run test:run && npm run build",
  "optimize:home-images": "node scripts/optimize-home-images.mjs"
}
```

Run:

```bash
npm uninstall pinia
npm install gsap@3.15.0
npm install --save-dev vite@8.1.5 @vitejs/plugin-vue@6.0.8 vitest@4.1.10 @vue/test-utils@2.4.11 happy-dom@20.11.0 sharp@0.35.3 firebase-tools@15.24.0
```

Expected: `package.json` and `package-lock.json` update without peer-dependency errors.

- [ ] **Step 3: Remove Pinia wiring and the obsolete Vitest override**

Add this runtime contract to `package.json`:

```json
"engines": {
  "node": "^20.19.0 || >=22.12.0"
}
```

Change only the Node version in `.github/workflows/dev-deploy.yml` to `20.19.0`;
the remaining workflow modernization stays in Task 11.

Remove only the Pinia import and `app.use(createPinia())` from `src/main.ts`. Keep the
existing router and directive setup for their later tasks. Delete the unused
`src/stores/counter.ts`.

Delete the root `vitest.config.ts`; its `jsdom` override would otherwise take
precedence over the new Happy DOM configuration.

Delete `tsconfig.vitest.json`; it references removed `jsdom` types and excludes the
colocated `*.test.ts` files used by this plan.

- [ ] **Step 4: Configure Vitest**

Replace `vite.config.ts` with:

```ts
import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'happy-dom',
    setupFiles: ['./src/test/setup.ts'],
    restoreMocks: true,
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
})
```

- [ ] **Step 5: Add deterministic DOM mocks**

Create `src/test/setup.ts`:

```ts
import { vi } from 'vitest'

Object.defineProperty(window, 'matchMedia', {
  configurable: true,
  value: vi.fn((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

class IntersectionObserverMock implements IntersectionObserver {
  readonly root = null
  readonly rootMargin = '0px'
  readonly thresholds = [0]
  disconnect = vi.fn()
  observe = vi.fn()
  takeRecords = vi.fn(() => [])
  unobserve = vi.fn()
}

Object.defineProperty(window, 'IntersectionObserver', {
  configurable: true,
  value: IntersectionObserverMock,
})
Object.defineProperty(globalThis, 'IntersectionObserver', {
  configurable: true,
  value: IntersectionObserverMock,
})
```

- [ ] **Step 6: Verify the upgraded baseline**

Run:

```bash
npm run lint
npm run type-check
npm run test:run
npm run build
npm audit --omit=dev
npm audit
```

Expected:

- All commands exit `0`.
- Test runner reports no test files yet without configuration errors.
- The Vite advisories recorded in the design spec no longer appear.

- [ ] **Step 7: Commit the toolchain upgrade**

```bash
git add package.json package-lock.json vite.config.ts src/main.ts src/test/setup.ts .github/workflows/dev-deploy.yml
git add -u vitest.config.ts tsconfig.vitest.json src/stores/counter.ts
git commit -m "build: upgrade frontend toolchain and add tests"
```

---

### Task 2: Add the Homepage Content Model and Optimize Project Covers

**Files:**

- Create: `src/content/home.ts`
- Create: `src/content/home.test.ts`
- Create: `scripts/optimize-home-images.mjs`
- Create: `scripts/optimize-home-images.test.ts`
- Create: `src/assets/images/projects/project-1/cover/projectCover-moodzine.webp`
- Create: `src/assets/images/projects/project-2/cover/projectCover-firefoxLite.webp`
- Create: `src/assets/images/projects/project-3/cover/projectCover-iotion.webp`
- Create: `src/assets/images/projects/project-4/cover/projectCover-blossom.webp`

- [ ] **Step 1: Write failing content-integrity tests**

Create `src/content/home.test.ts`:

```ts
import { describe, expect, it } from 'vitest'

import router from '../router'
import { contact, methodStages, practiceItems, projects } from './home'

describe('homepage content', () => {
  it('publishes four unique internal case studies', () => {
    expect(projects).toHaveLength(4)
    expect(new Set(projects.map((project) => project.id)).size).toBe(4)
    for (const project of projects) {
      expect(project.to.startsWith('/project/')).toBe(true)
      expect(router.resolve(project.to).matched.length).toBeGreaterThan(0)
    }
  })

  it('represents strategy, systems, and delivery', () => {
    expect(practiceItems.map((item) => item.title)).toEqual([
      'Product framing',
      'Systems & operations',
      'Scrum delivery',
    ])
  })

  it('links every method stage to its existing route', () => {
    expect(methodStages.map((stage) => stage.to)).toEqual([
      '/design-methods/inspiration',
      '/design-methods/ideation',
      '/design-methods/implementation',
    ])
    for (const stage of methodStages) {
      expect(router.resolve(stage.to).matched.length).toBeGreaterThan(0)
    }
  })

  it('uses the approved contact purpose and excludes template phrases', () => {
    expect(contact.heading).toBe(
      'Speaking invitations, product design consultations, or coffee chats',
    )
    expect(JSON.stringify({ contact, projects, practiceItems, methodStages })).not.toMatch(
      /Let's talk|Let's collaborate|memorable|built with care|available for/i,
    )
  })
})
```

- [ ] **Step 2: Run the test and verify it fails**

Run:

```bash
npm run test:run -- src/content/home.test.ts
```

Expected: FAIL because `src/content/home.ts` does not exist.

- [ ] **Step 3: Add the typed content source**

Create `src/content/home.ts` with these exported interfaces and values:

```ts
export interface ProjectSummary {
  id: string
  number: string
  title: string
  type: string
  focus: string
  cover: string
  coverWidth: number
  coverHeight: number
  to: string
}

export interface PracticeItem {
  number: string
  title: string
  description: string
}

export interface MethodStage {
  number: string
  label: string
  title: string
  description: string
  to: string
}

export const projects: ProjectSummary[] = [
  {
    id: 'moodzine',
    number: '01',
    title: 'MOODZiNE',
    type: 'Mobile product',
    focus: 'Research, product framing, and an emotional tracking experience.',
    cover: new URL(
      '../assets/images/projects/project-1/cover/projectCover-moodzine.webp',
      import.meta.url,
    ).href,
    coverWidth: 1600,
    coverHeight: 1067,
    to: '/project/moodzine',
  },
  {
    id: 'firefoxlite',
    number: '02',
    title: 'Firefox Lite',
    type: 'Browser UX',
    focus: 'Reader mode, sharing flow, and usability redesign.',
    cover: new URL(
      '../assets/images/projects/project-2/cover/projectCover-firefoxLite.webp',
      import.meta.url,
    ).href,
    coverWidth: 1600,
    coverHeight: 1066,
    to: '/project/firefoxlite',
  },
  {
    id: 'iotion',
    number: '03',
    title: 'IOTION',
    type: 'Dating product',
    focus: 'User research, product direction, and interaction design.',
    cover: new URL(
      '../assets/images/projects/project-3/cover/projectCover-iotion.webp',
      import.meta.url,
    ).href,
    coverWidth: 1449,
    coverHeight: 966,
    to: '/project/iotion',
  },
  {
    id: 'blossom',
    number: '04',
    title: 'Blossom',
    type: 'Service design',
    focus: 'Research and wearable-product planning for older adults.',
    cover: new URL(
      '../assets/images/projects/project-4/cover/projectCover-blossom.webp',
      import.meta.url,
    ).href,
    coverWidth: 1600,
    coverHeight: 1067,
    to: '/project/blossom',
  },
]

export const practiceItems: PracticeItem[] = [
  {
    number: '01',
    title: 'Product framing',
    description:
      'Clarify the problem, scope, constraints, and decision criteria before moving into solutions.',
  },
  {
    number: '02',
    title: 'Systems & operations',
    description:
      'Build reusable patterns, templates, and workflows that reduce repeated work.',
  },
  {
    number: '03',
    title: 'Scrum delivery',
    description:
      'Stay involved through refinement, implementation, QA, and release.',
  },
]

export const methodStages: MethodStage[] = [
  {
    number: '01 / Frame',
    label: 'Inspiration',
    title: 'Business context and user evidence',
    description: 'Make the problem, assumptions, and constraints visible.',
    to: '/design-methods/inspiration',
  },
  {
    number: '02 / Explore',
    label: 'Ideation',
    title: 'Options and trade-offs',
    description: 'Compare directions and make product choices discussable.',
    to: '/design-methods/ideation',
  },
  {
    number: '03 / Validate',
    label: 'Implementation',
    title: 'Prototype, test, and release',
    description: 'Work with the team to validate and deliver the chosen direction.',
    to: '/design-methods/implementation',
  },
]

export const contact = {
  heading: 'Speaking invitations, product design consultations, or coffee chats',
  email: 'byby325@gmail.com',
  linkedin: 'https://www.linkedin.com/in/dilly-chen/',
}
```

- [ ] **Step 4: Add the deterministic image optimizer**

Create `scripts/optimize-home-images.mjs`:

```js
import { rename, stat, unlink } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const covers = [
  ['project-1', 'projectCover-moodzine'],
  ['project-2', 'projectCover-firefoxLite'],
  ['project-3', 'projectCover-iotion'],
  ['project-4', 'projectCover-blossom'],
]

for (const [folder, name] of covers) {
  const directory = path.join(
    repositoryRoot,
    'src/assets/images/projects',
    folder,
    'cover',
  )
  const source = path.join(directory, `${name}.jpg`)
  const output = path.join(directory, `${name}.webp`)
  const temporary = path.join(directory, `.${name}.${process.pid}.tmp.webp`)

  try {
    await sharp(source)
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 82, effort: 5 })
      .toFile(temporary)

    const [sourceSize, outputSize, metadata] = await Promise.all([
      stat(source),
      stat(temporary),
      sharp(temporary).metadata(),
    ])

    if (
      metadata.format !== 'webp' ||
      (metadata.width ?? Number.POSITIVE_INFINITY) > 1600 ||
      outputSize.size >= sourceSize.size
    ) {
      throw new Error(`${temporary} failed cover validation`)
    }

    await rename(temporary, output)
    process.stdout.write(`${name}: ${sourceSize.size} -> ${outputSize.size}\n`)
  } finally {
    await unlink(temporary).catch((error) => {
      if (error?.code !== 'ENOENT') throw error
    })
  }
}
```

- [ ] **Step 5: Add committed-asset integrity tests**

Create `scripts/optimize-home-images.test.ts`. For all four source/output pairs, use
Sharp and `stat` to verify:

- the output exists and is readable;
- `metadata.format === 'webp'`;
- output width is at most 1600 pixels;
- output byte size is smaller than the JPEG source.

Resolve repository paths from the test file's `import.meta.url`, not the current
working directory.

- [ ] **Step 6: Generate the covers and pass content tests**

Run:

```bash
npm run optimize:home-images
npm run test:run -- src/content/home.test.ts
npm run test:run -- scripts/optimize-home-images.test.ts
```

Expected:

- Four WebP files are created.
- Every generated file is smaller than its JPEG source.
- The content test reports four passing tests.

- [ ] **Step 7: Commit content and optimized covers**

```bash
git add src/content scripts/optimize-home-images.mjs scripts/optimize-home-images.test.ts src/assets/images/projects/*/cover/*.webp
git commit -m "feat: add editorial homepage content and covers"
```

---

### Task 3: Replace the Global Cursor and Navigation Frame

**Files:**

- Create: `src/App.test.ts`
- Create: `src/router/index.test.ts`
- Modify: `src/App.vue`
- Modify: `src/components/Footer.vue`
- Modify: `src/router/index.ts`
- Modify: `src/main.ts`

- [ ] **Step 1: Write failing global-frame tests**

Create `src/App.test.ts`:

```ts
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { describe, expect, it } from 'vitest'

import App from './App.vue'

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div>Work</div>' } },
      { path: '/about', component: { template: '<div>About</div>' } },
      { path: '/experience', component: { template: '<div>Experience</div>' } },
    ],
  })
}

describe('global frame', () => {
  it('uses direct navigation labels and no job-search CTA', async () => {
    const router = createTestRouter()
    await router.push('/')
    await router.isReady()
    const wrapper = mount(App, { global: { plugins: [router] } })

    expect(wrapper.text()).toContain('Experience')
    expect(wrapper.text()).toContain('LinkedIn')
    expect(wrapper.text()).not.toMatch(/Let's talk|Let's collaborate|available for/i)
    expect(wrapper.find('.cursor-dot').exists()).toBe(false)
  })

  it('opens and closes the mobile navigation with accurate labels', async () => {
    const router = createTestRouter()
    await router.push('/')
    await router.isReady()
    const wrapper = mount(App, { global: { plugins: [router] } })
    const trigger = wrapper.get('[aria-controls="mobile-navigation"]')

    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(trigger.attributes('aria-label')).toBe('Open navigation')
    await trigger.trigger('click')
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(trigger.attributes('aria-label')).toBe('Close navigation')
    await trigger.trigger('keydown', { key: 'Escape' })
    expect(trigger.attributes('aria-expanded')).toBe('false')
  })
})
```

- [ ] **Step 2: Run the test and verify it fails**

Run:

```bash
npm run test:run -- src/App.test.ts
```

Expected: FAIL because the old frame contains the custom cursor and `Let's talk`.

- [ ] **Step 3: Update the router**

In `src/router/index.ts`:

- Add the existing resume view at `/experience`.
- Add document titles to all three Design Methods child routes.
- Make hash scrolling respect reduced motion.

Use:

```ts
{
  path: '/experience',
  name: 'experience',
  component: () => import('../views/Resume.vue'),
  meta: { title: 'Experience — Dilly Chen' },
},
```

and update scroll behavior to:

```ts
scrollBehavior(to, _from, savedPosition) {
  if (savedPosition) return savedPosition
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (to.hash) {
    return { el: to.hash, top: 80, behavior: reduced ? undefined : 'smooth' }
  }
  return { top: 0, behavior: reduced ? undefined : 'smooth' }
},
```

- [ ] **Step 4: Replace the navigation markup and state**

In `src/App.vue`:

- Remove `CustomCursor`.
- Remove all `v-magnetic` usage.
- Use navigation items `Work`, `About`, and `Experience`.
- Replace the CTA with a plain `LinkedIn ↗` link.
- Give the mobile panel `id="mobile-navigation"`.
- Use `:aria-label="mobileMenuOpen ? 'Close navigation' : 'Open navigation'"`.
- On Escape, close the menu and focus the trigger.
- On open, move focus to the first link on the next tick.
- Treat the menu as a navigation disclosure; do not use modal dialog semantics.
- Close explicitly when a mobile route is clicked, including the current route.
- Listen to `(min-width: 768px)` and close/release scroll lock when entering desktop.
- Remove the breakpoint listener and restore document overflow on unmount.
- Remove the logo scale, blur, and `glass` effects from the global frame.
- Keep the current route-close behavior and body-scroll cleanup.

The mobile trigger must use:

```vue
<button
  ref="mobileMenuButton"
  class="md:hidden inline-flex min-h-11 min-w-11 items-center justify-center"
  aria-controls="mobile-navigation"
  :aria-label="mobileMenuOpen ? 'Close navigation' : 'Open navigation'"
  :aria-expanded="mobileMenuOpen"
  @click="toggleMobileMenu"
  @keydown.esc.prevent="closeMobileMenu(true)"
>
```

- [ ] **Step 5: Replace the footer**

In `src/components/Footer.vue`, render:

```vue
<p class="footer-contact-heading">
  Speaking invitations, product design consultations, or coffee chats
</p>
<a href="mailto:byby325@gmail.com">byby325@gmail.com</a>
<a
  href="https://www.linkedin.com/in/dilly-chen/"
  target="_blank"
  rel="noopener noreferrer"
>
  LinkedIn ↗
</a>
```

Keep the sitemap, but remove the marketing band, generic biography, and `Designed & built with care`.
Use an `h2` for the `Sitemap` heading so the footer heading order does not skip a level.

- [ ] **Step 6: Remove global cursor and decorative directives from app setup**

Replace `src/main.ts` imports and registration with:

```ts
import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import { reveal } from './directives/reveal'
import router from './router'

const app = createApp(App)

app.use(router)
app.directive('reveal', reveal)
app.mount('#app')
```

- [ ] **Step 7: Pass global-frame tests**

Run:

```bash
npm run test:run -- src/App.test.ts
npm run test:run -- src/router/index.test.ts
npm run type-check
```

Expected: Tests pass and type-check exits `0`.

- [ ] **Step 8: Commit the global frame**

```bash
git add src/App.vue src/App.test.ts src/components/Footer.vue src/router/index.ts src/main.ts
git commit -m "feat: replace global frame with editorial navigation"
```

---

### Task 4: Remove Pointer-driven Effects and Fix the CSS Foundation

**Files:**

- Modify: `src/assets/base.css`
- Modify: `src/assets/main.css`
- Modify: `src/views/Home.scss`
- Modify: `src/views/About.vue`
- Modify: `src/views/Resume.vue`
- Modify: `src/views/DesignMethods.vue`
- Modify: `src/views/Inspiration.vue`
- Modify: `src/views/Ideation.vue`
- Modify: `src/views/Implementation.vue`
- Delete the confirmed files listed in the File Map.

- [ ] **Step 1: Remove directive usage from templates**

Remove every `v-magnetic`, `v-spotlight`, and `data-cursor-hover` attribute from the listed Vue files.

Run:

```bash
rg -n "v-magnetic|v-spotlight|data-cursor-hover" src
```

Expected: no matches.

- [ ] **Step 2: Fix global typography and remove cursor CSS**

In `src/assets/base.css`:

- Delete `font-weight: normal` from the universal selector.
- Change body `font-size` from `15px` to `16px`.
- Delete cursor tokens and the complete custom-cursor block.
- Delete spotlight and magnetic styles.
- Remove `mix-blend-mode: difference`.
- Keep reduced-motion and reveal rules.

In `src/assets/main.css`:

- Remove `.spotlight` rules and `--cursor-glow`.
- Replace `transition-all` in shared buttons and cards with explicit color, border-color, background-color, box-shadow, transform, and opacity transitions.
- Reduce default button and card rounding to the approved editorial level.
- Keep 44-pixel minimum interactive sizes where controls are icon-only.

- [ ] **Step 3: Remove cursor-only and starter files**

Before deletion, verify imports:

```bash
rg -n "CustomCursor|MagneticButton|directives/magnetic|directives/spotlight|useScrollProgress|ToolModal|IconCommunity|IconDocumentation|IconEcosystem|IconSupport|IconTooling|stores/counter" src
```

After the Task 3 and template edits, expected matches are only inside the files being deleted.

Delete the confirmed files in the File Map.

- [ ] **Step 4: Verify CSS and imports**

Run:

```bash
rg -n "cursor-dot|cursor-glow|cursor--hover|v-magnetic|v-spotlight|data-cursor-hover|font-weight: normal" src
npm run lint
npm run type-check
npm run build
```

Expected:

- Search returns no matches.
- All three commands exit `0`.

- [ ] **Step 5: Commit effect removal**

```bash
git add src
git commit -m "refactor: remove pointer-driven portfolio effects"
```

---

### Task 5: Implement Scoped GSAP Entrance Motion

**Files:**

- Create: `src/composables/useGsapEntrance.ts`
- Create: `src/composables/useGsapEntrance.test.ts`

- [ ] **Step 1: Write failing reduced-motion and cleanup tests**

Create `src/composables/useGsapEntrance.test.ts`:

```ts
import { mount } from '@vue/test-utils'
import { defineComponent, nextTick, ref } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { revert, from } = vi.hoisted(() => ({
  revert: vi.fn(),
  from: vi.fn(),
}))

vi.mock('gsap', () => ({
  gsap: {
    context: (callback: () => void) => {
      callback()
      return { revert }
    },
    from,
  },
}))

import { useGsapEntrance } from './useGsapEntrance'

const observe = vi.fn()
const disconnect = vi.fn()
let intersectionCallback: IntersectionObserverCallback

const TestHost = defineComponent({
  template: '<div ref="root"><span class="item">Item</span></div>',
  setup() {
    const root = ref<HTMLElement | null>(null)
    useGsapEntrance(root, '.item')
    return { root }
  },
})

describe('useGsapEntrance', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback) {
          intersectionCallback = callback
        }
        observe = observe
        disconnect = disconnect
        unobserve = vi.fn()
        takeRecords = vi.fn(() => [])
        root = null
        rootMargin = '0px'
        thresholds = [0.15]
      },
    )
  })

  it('does not animate when reduced motion is requested', async () => {
    vi.mocked(window.matchMedia).mockReturnValueOnce({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList)

    const wrapper = mount(TestHost)
    await nextTick()

    expect(observe).not.toHaveBeenCalled()
    expect(from).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('animates on intersection and cleans up during teardown', async () => {
    const wrapper = mount(TestHost)
    await nextTick()

    expect(observe).toHaveBeenCalledOnce()
    intersectionCallback(
      [{ isIntersecting: true } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    )

    expect(from).toHaveBeenCalledWith('.item', expect.objectContaining({ opacity: 0 }))
    wrapper.unmount()

    expect(revert).toHaveBeenCalled()
    expect(disconnect).toHaveBeenCalled()
  })
})
```

- [ ] **Step 2: Run the test and verify it fails**

Run:

```bash
npm run test:run -- src/composables/useGsapEntrance.test.ts
```

Expected: FAIL because the composable does not exist.

- [ ] **Step 3: Implement the composable**

Create `src/composables/useGsapEntrance.ts`:

```ts
import { onMounted, onUnmounted, type Ref } from 'vue'
import { gsap, type Context } from 'gsap'

interface EntranceOptions {
  y?: number
  duration?: number
  stagger?: number
  delay?: number
}

export function useGsapEntrance(
  root: Ref<HTMLElement | null>,
  selector: string,
  options: EntranceOptions = {},
) {
  let context: Context | null = null
  let observer: IntersectionObserver | null = null

  onMounted(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!root.value || reduced) return

    observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || !root.value) return

        context = gsap.context(() => {
          gsap.from(selector, {
            y: options.y ?? 24,
            opacity: 0,
            duration: options.duration ?? 0.7,
            stagger: options.stagger ?? 0.08,
            delay: options.delay ?? 0,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          })
        }, root.value)

        observer?.disconnect()
        observer = null
      },
      { threshold: 0.15 },
    )

    observer.observe(root.value)
  })

  onUnmounted(() => {
    observer?.disconnect()
    observer = null
    context?.revert()
    context = null
  })
}
```

- [ ] **Step 4: Pass tests**

Run:

```bash
npm run test:run -- src/composables/useGsapEntrance.test.ts
npm run type-check
```

Expected: Both commands pass.

- [ ] **Step 5: Commit the composable**

```bash
git add src/composables/useGsapEntrance.ts src/composables/useGsapEntrance.test.ts
git commit -m "feat: add scoped homepage entrance motion"
```

---

### Task 6: Build the Hero, Editorial Project Rows, and Practice Section

**Files:**

- Create: `src/components/home/HomeHero.vue`
- Create: `src/components/home/ProjectIndex.vue`
- Create: `src/components/home/PracticeSection.vue`
- Create: `src/views/Home.test.ts`
- Modify: `src/views/Home.vue`

- [ ] **Step 1: Create `HomeHero.vue`**

The component must:

- Render the approved heading and supporting copy.
- Render the three supporting facts.
- Keep the Lottie scroll cue as a native anchor to `#selected-projects`.
- Use `useGsapEntrance` for `.hero-kicker`, `.hero-title`, `.hero-copy`, and `.hero-facts`.
- Avoid pointer listeners and parallax.

Use this template content:

```vue
<p class="hero-kicker">Senior Product Designer · Taipei</p>
<h1 class="hero-title">
  Senior Product Designer working across product strategy, systems, and delivery.
</h1>
<p class="hero-copy">
  I work with PM, engineering, and QA from product framing through release.
  Research and business constraints guide decisions the team can act on.
</p>
```

The facts are:

```ts
const facts = [
  ['Current focus', 'SaaS product design'],
  ['Working style', 'Research to release'],
  ['Also working on', 'Design systems · DesignOps'],
]
```

- [ ] **Step 2: Create `ProjectIndex.vue`**

Accept:

```ts
defineProps<{ projects: ProjectSummary[] }>()
```

Render every project as a `RouterLink` with:

```vue
<RouterLink :to="project.to" class="project-row">
  <span class="project-row__number">{{ project.number }}</span>
  <div class="project-row__copy">
    <span class="project-row__type">{{ project.type }}</span>
    <h3>{{ project.title }}</h3>
    <p>{{ project.focus }}</p>
  </div>
  <div class="project-row__media">
    <img
      :src="project.cover"
      :alt="`${project.title} case study cover`"
      :width="project.coverWidth"
      :height="project.coverHeight"
      loading="lazy"
    />
  </div>
  <span class="project-row__arrow" aria-hidden="true">→</span>
</RouterLink>
```

Use `useGsapEntrance` with the row selector. The page remains readable before JavaScript and in reduced-motion mode.

- [ ] **Step 3: Create `PracticeSection.vue`**

Accept:

```ts
defineProps<{ items: PracticeItem[] }>()
```

Render a numbered three-column section on desktop and a one-column ruled list on mobile. Do not use pill cards.

- [ ] **Step 4: Replace the top half of `Home.vue`**

`Home.vue` must import:

```ts
import HomeHero from '../components/home/HomeHero.vue'
import PracticeSection from '../components/home/PracticeSection.vue'
import ProjectIndex from '../components/home/ProjectIndex.vue'
import { practiceItems, projects } from '../content/home'
```

Replace the current hero, progress bar, and selected-project card section with:

```vue
<HomeHero />
<ProjectIndex id="selected-projects" :projects="projects" />
<PracticeSection :items="practiceItems" />
```

Delete the old hero parallax, scroll progress, project interface, and project array from `Home.vue`.

- [ ] **Step 5: Verify responsive CSS**

Add component-scoped CSS or shared editorial classes with these contracts:

- At 1024 px and wider: `project-row` uses `48px minmax(240px,.8fr) minmax(360px,1.2fr) 24px`.
- Below 768 px: copy appears before image, the image spans the content columns, and the link remains at least 44 pixels tall.
- Heading text does not exceed 72 characters per line.
- No rounded independent card container surrounds each project.

Run:

```bash
npm run lint
npm run type-check
npm run test:run
npm run build
```

Expected: all commands pass.

- [ ] **Step 6: Commit the primary homepage**

```bash
git add src/components/home/HomeHero.vue src/components/home/ProjectIndex.vue src/components/home/PracticeSection.vue src/views/Home.vue
git commit -m "feat: build strategic editorial homepage"
```

---

### Task 7: Make Marquee and Lottie Accessible

**Files:**

- Modify: `src/components/Marquee.vue`
- Create: `src/components/Marquee.test.ts`
- Modify: `src/components/LottieAnimation.vue`
- Create: `src/components/LottieAnimation.test.ts`

- [ ] **Step 1: Write failing Marquee behavior tests**

Create `src/components/Marquee.test.ts`:

```ts
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import Marquee from './Marquee.vue'

describe('Marquee', () => {
  it('provides a focusable pause control', () => {
    const wrapper = mount(Marquee, { props: { items: ['Inspiration', 'Ideation'] } })
    const region = wrapper.get('[data-marquee]')
    expect(region.attributes('tabindex')).toBe('0')
    expect(region.attributes('aria-label')).toBe('Animated process stages; focus or hover to pause')
  })

  it('marks repeated visual tracks as hidden', () => {
    const wrapper = mount(Marquee, { props: { items: ['Inspiration', 'Ideation'] } })
    expect(wrapper.findAll('.marquee__track')).toHaveLength(2)
    expect(wrapper.findAll('.marquee__track')[1].attributes('aria-hidden')).toBe('true')
  })
})
```

- [ ] **Step 2: Run the Marquee test and verify it fails**

Run:

```bash
npm run test:run -- src/components/Marquee.test.ts
```

Expected: FAIL because the current Marquee is hidden from accessibility and cannot receive focus.

- [ ] **Step 3: Update Marquee behavior**

The outer element must be:

```vue
<div
  class="marquee"
  data-marquee
  tabindex="0"
  aria-label="Animated process stages; focus or hover to pause"
>
```

Add CSS:

```css
.marquee:hover .marquee__track,
.marquee:focus-visible .marquee__track {
  animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
  .marquee__track {
    animation: none;
    transform: none;
  }
  .marquee__track:nth-child(2) {
    display: none;
  }
}
```

- [ ] **Step 4: Type and reduce the Lottie component**

In `src/components/LottieAnimation.vue`:

- Import `type AnimationItem` from `lottie-web`.
- Replace `any` with `AnimationItem | null`.
- Read `prefers-reduced-motion` before loading.
- If reduced motion is requested, load with `autoplay: false`, move to the first frame after DOM load, and do not loop.
- Store named event callbacks and remove them before `destroy()`.
- Keep the container `aria-hidden="true"` because the parent anchor provides the accessible action.

The animation declaration must be:

```ts
let animation: AnimationItem | null = null
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

animation = lottie.loadAnimation({
  container: container.value,
  renderer: 'svg',
  loop: reduced ? false : props.loop,
  autoplay: reduced ? false : props.autoplay,
  path: props.path,
})
```

- [ ] **Step 5: Pass animation checks**

Run:

```bash
npm run test:run -- src/components/Marquee.test.ts
npm run lint
npm run type-check
npm run build
```

Expected:

- Marquee tests pass.
- The three `no-explicit-any` warnings disappear.
- Build succeeds.

- [ ] **Step 6: Commit animation accessibility**

```bash
git add src/components/Marquee.vue src/components/Marquee.test.ts src/components/LottieAnimation.vue
git commit -m "fix: make homepage motion accessible"
```

---

### Task 8: Rebuild Side Work and the Image Modal

**Files:**

- Create: `src/components/home/ImageModal.vue`
- Create: `src/components/home/ImageModal.test.ts`
- Create: `src/components/home/SideWorkGallery.vue`
- Create: `src/components/home/SideWorkGallery.test.ts`
- Create: `scripts/optimize-side-work-images.mjs`
- Create: `scripts/optimize-side-work-images.test.ts`
- Create: 68 responsive Side Work WebP variants under asset `optimized/` directories.
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `src/views/Home.vue`

- [ ] **Step 1: Write failing modal interaction tests**

Create `src/components/home/ImageModal.test.ts`:

```ts
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'

import ImageModal from './ImageModal.vue'

afterEach(() => {
  document.documentElement.style.overflow = ''
  document.body.innerHTML = ''
})

describe('ImageModal', () => {
  it('locks scroll, focuses close, handles Escape, and restores focus', async () => {
    const trigger = document.createElement('button')
    document.body.append(trigger)
    trigger.focus()

    const wrapper = mount(ImageModal, {
      attachTo: document.body,
      props: {
        open: true,
        title: 'Online Reservation',
        images: ['/screen-1.jpg'],
      },
    })

    expect(document.documentElement.style.overflow).toBe('hidden')
    expect(document.activeElement).toBe(wrapper.get('[aria-label="Close image viewer"]').element)
    await wrapper.trigger('keydown', { key: 'Escape' })
    expect(wrapper.emitted('close')).toHaveLength(1)
    await wrapper.setProps({ open: false })
    expect(document.activeElement).toBe(trigger)
  })
})
```

- [ ] **Step 2: Run the test and verify it fails**

Run:

```bash
npm run test:run -- src/components/home/ImageModal.test.ts
```

Expected: FAIL because the component does not exist.

- [ ] **Step 3: Implement `ImageModal.vue`**

Requirements:

- Use `role="dialog"` and `aria-modal="true"`.
- Use `aria-labelledby` tied to the visible title.
- Record `document.activeElement` when opening.
- Lock document scrolling only while open.
- Focus the close button after `nextTick`.
- Close on Escape.
- Restore focus and scrolling on close and unmount.
- Render each image with a descriptive `alt` based on title and screen number.
- Emit only `close`.

The root interaction must use:

```vue
<div
  v-if="open"
  class="image-modal"
  role="dialog"
  aria-modal="true"
  aria-labelledby="image-modal-title"
  @keydown.esc.prevent="emit('close')"
>
```

- [ ] **Step 4: Create `SideWorkGallery.vue`**

Move UI tile, visual-design, and photography data and markup out of `Home.vue`.

Use section names:

- `Side projects`
- `Visual work`
- `Photography`

Use buttons for UI projects, plain image grids for visual and photography work, and `ImageModal` for expanded UI screens. Remove generic subtitles and hover-only captions that are the only source of meaning.

- [ ] **Step 5: Replace the old gallery and inline modal in `Home.vue`**

Import and render:

```vue
<SideWorkGallery />
```

Delete the old tile data, modal state, asset arrays, error handlers, and modal template from `Home.vue`.

- [ ] **Step 6: Pass modal and build checks**

Run:

```bash
npm run test:run -- src/components/home/ImageModal.test.ts
npm run lint
npm run type-check
npm run build
```

Expected: all commands pass.

- [ ] **Step 7: Commit side work**

```bash
git add src/components/home/ImageModal.vue src/components/home/ImageModal.test.ts src/components/home/SideWorkGallery.vue src/views/Home.vue
git commit -m "feat: rebuild side work and image viewer"
```

---

### Task 9: Turn the Methods Block into a Useful Entry Point

**Files:**

- Create: `src/components/home/MethodsSection.vue`
- Create: `src/components/home/MethodsSection.test.ts`
- Create: `scripts/optimize-method-images.mjs`
- Create: `scripts/optimize-method-images.test.ts`
- Create: 12 responsive Working Materials WebP variants.
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `src/views/Home.vue`

- [ ] **Step 1: Create `MethodsSection.vue`**

Accept:

```ts
defineProps<{
  stages: MethodStage[]
  materials: string[]
}>()
```

Render:

- The retained Marquee with `Inspiration`, `Ideation`, and `Implementation`.
- Heading `Methods selected for the decision at hand.`
- Supporting copy from the approved spec.
- Three `RouterLink` stages.
- A `Working materials` strip.
- A direct `Browse method library →` link to `/design-methods`.

The supporting copy must be:

```text
I use these tools to make assumptions visible, align the team, and decide what to test next. They are a working reference, not a fixed process.
```

- [ ] **Step 2: Add responsive behavior**

Desktop:

- Three ruled columns.
- Materials in three columns.

Below 768 px:

- Stage and material containers use `overflow-x: auto`.
- Child width is `82%`.
- Use `scroll-snap-type: x mandatory`.
- No JavaScript scroll translation.

- [ ] **Step 3: Replace the old Methods block**

In `Home.vue`, define material image URLs and render:

```vue
<MethodsSection :stages="methodStages" :materials="inspirationImages" />
```

Delete:

- `horizontalScrollEl`.
- `handleHorizontalScroll`.
- Related `requestAnimationFrame`.
- Scroll and resize listeners.
- Steve Jobs quote.

- [ ] **Step 4: Verify Methods routes and overflow**

Run:

```bash
rg -n "Steve Jobs|handleHorizontalScroll|horizontalScrollEl" src
npm run lint
npm run type-check
npm run test:run
npm run build
```

Expected:

- Search returns no matches.
- All commands pass.

- [ ] **Step 5: Commit the Methods section**

```bash
git add src/components/home/MethodsSection.vue src/views/Home.vue
git commit -m "feat: connect homepage methods to working practice"
```

---

### Task 10: Tighten About, Experience, Metadata, and Case Navigation

**Files:**

- Modify: `src/views/About.vue`
- Modify: `src/views/Resume.vue`
- Modify: `index.html`
- Modify: `src/views/ProjectA.vue`
- Modify: `src/views/ProjectB.vue`
- Modify: `src/views/ProjectC.vue`
- Modify: `src/views/ProjectD.vue`

- [ ] **Step 1: Replace the About introduction with evidence-oriented copy**

Use:

```text
我是擁有五年產品設計經驗的 Senior Product Designer，主要參與 SaaS 產品。工作範圍從需求探索、產品策略、interaction design 到 release，也持續投入 Design System 與 workflow improvement。

我長期在 Scrum team 中與 PM、engineer、QA 協作，從 refinement、設計驗證到 implementation review 都保持參與。研究與商業限制會一起進入設計判斷，而不是在完成畫面後才補充。

近年的工作也包含 design workflow automation、Figma templates 與 sprint communication improvement，讓團隊流程效率提升至少 20%。
```

Replace section headings:

- `What I bring to the table` → `Product practice`
- `Tools of the trade` → `Working tools`
- `Sharing what I learn` → `Talks & writing`

Remove the waving-hand emoji.

- [ ] **Step 2: Remove job-search wording from Experience**

In `src/views/Resume.vue`:

- Remove `Available for SaaS product collaborations`.
- Replace `Hiring a senior product designer?` with `Speaking, consulting, and professional conversations`.
- Replace the full-time-role paragraph with the approved speaking, consultation, and coffee-chat contact purpose.

- [ ] **Step 3: Update document metadata**

In `index.html`, use:

```html
<title>Dilly Chen — Senior Product Designer</title>
<meta
  name="description"
  content="Senior Product Designer in Taipei working across SaaS product strategy, design systems, user research, and Scrum delivery."
/>
```

Apply the same description to Open Graph and Twitter metadata.

- [ ] **Step 4: Replace delayed return navigation in all case studies**

In every `ProjectA.vue` through `ProjectD.vue`, replace the existing `backToHome` implementation with:

```ts
function backToHome() {
  router.push({ path: '/', hash: '#selected-projects' })
}
```

Remove every related `setTimeout`, direct `document.getElementById`, and hard-coded scroll coordinate.

- [ ] **Step 5: Run the copy and navigation sweep**

Run:

```bash
rg -n -i "Let's talk|Let's collaborate|memorable|built with care|available for|Hiring a senior|What I bring to the table|Tools of the trade|Steve Jobs|scrollTop: 800|setTimeout" src index.html
```

Expected: no matches related to the removed global or navigation copy. Unrelated legitimate uses must be reviewed individually rather than suppressed.

- [ ] **Step 6: Pass project checks**

Run:

```bash
npm run lint
npm run type-check
npm run test:run
npm run build
```

Expected: all commands pass.

- [ ] **Step 7: Commit the copy and routing changes**

```bash
git add src/views index.html
git commit -m "fix: align portfolio copy and case navigation"
```

---

### Task 11: Strengthen Development and Production Workflows

**Files:**

- Modify: `.github/workflows/dev-deploy.yml`
- Modify: `.github/workflows/prod-deploy.yml`

- [ ] **Step 1: Update both workflows to supported actions and Node**

Use:

```yaml
- name: Checkout code
  uses: actions/checkout@v4

- name: Setup Node.js
  uses: actions/setup-node@v4
  with:
    node-version: '20'
    cache: 'npm'
```

- [ ] **Step 2: Make quality checks blocking**

After `npm ci`, both workflows must run:

```yaml
- name: Lint
  run: npm run lint

- name: Type check
  run: npm run type-check

- name: Test
  run: npm run test:run

- name: Build
  run: npm run build
```

Delete:

- `|| echo "Type check failed but continuing"`.
- `npm run build || npx vite build`.
- Any lint command that mutates the checkout.

- [ ] **Step 3: Use the pinned Firebase CLI**

In production, replace:

```bash
npx --yes firebase-tools@latest deploy
```

with:

```bash
./node_modules/.bin/firebase deploy \
  --only hosting:production \
  --project dilly-portfolio \
  --non-interactive
```

Use the same pinned CLI for testing deployment. Keep credential validation and key-file cleanup, but do not print credential field values.

- [ ] **Step 4: Verify workflow text and local gates**

Run:

```bash
rg -n "actions/(checkout|setup-node)@v3|Type check failed but continuing|firebase-tools@latest|npm run build \\|\\|" .github/workflows
npm run check
```

Expected:

- Search returns no matches.
- `npm run check` exits `0`.

- [ ] **Step 5: Commit CI changes**

```bash
git add .github/workflows
git commit -m "ci: enforce portfolio release checks"
```

---

### Task 12: Complete Responsive and Browser Verification

**Files:**

- Modify only files required to fix issues found during verification.

- [ ] **Step 1: Run the complete automated suite**

Run:

```bash
npm run check
npm audit --omit=dev
npm audit
git diff --check
git status --short --branch
```

Expected:

- Lint, type-check, tests, and build pass.
- Production dependencies report zero vulnerabilities.
- Any remaining development advisory is documented with the exact package and reason it cannot be safely fixed.
- Diff check returns no output.

- [ ] **Step 2: Start the local production preview**

Run:

```bash
npm run build
npm run preview -- --host 127.0.0.1
```

Expected: Vite prints a local preview URL.

- [ ] **Step 3: Verify all public routes**

Open and inspect:

```text
/
/about
/experience
/design-methods
/design-methods/inspiration
/design-methods/ideation
/design-methods/implementation
/project/moodzine
/project/firefoxlite
/project/iotion
/project/blossom
```

For each route confirm:

- Correct document title.
- No console error.
- No broken image.
- No custom cursor element.
- Global navigation and footer render.

- [ ] **Step 4: Verify required responsive widths**

At `375`, `768`, `1024`, and `1440` px confirm:

- `document.documentElement.scrollWidth === document.documentElement.clientWidth`.
- Editorial rows match the approved desktop and mobile order.
- Marquee does not clip vertically.
- Method stages use manual horizontal snap below 768 px.
- Navigation controls and modal close control are at least 44 px.
- Case-study internal layouts are unchanged apart from shared frame and overflow fixes.

- [ ] **Step 5: Verify keyboard and reduced motion**

Keyboard:

- Tab through global navigation.
- Open and close mobile navigation.
- Open a UI project image modal.
- Close with Escape.
- Confirm focus returns to the opening tile.
- Reach all four case-study links.

Reduced motion:

- Emulate `prefers-reduced-motion: reduce`.
- Confirm GSAP entrance is bypassed.
- Confirm Marquee stops.
- Confirm Lottie stops on a static frame.
- Confirm all content is immediately visible.

- [ ] **Step 6: Verify copy requirements**

Run:

```bash
rg -n -i "Let's talk|Let's collaborate|memorable|built with care|available for|Hiring a senior|Steve Jobs" src index.html
```

Expected: no matches.

- [ ] **Step 7: Record bundle and asset evidence**

From the build output, record:

- Main JavaScript size.
- Home CSS size.
- Four WebP cover sizes.
- Largest ten remaining case-study assets.

Compare against the pre-change build without promising a fixed percentage reduction.

- [ ] **Step 8: Commit verification fixes**

If browser verification required changes:

```bash
git add src/components/home src/views/Home.vue src/views/Home.scss src/assets/base.css src/assets/main.css
git commit -m "fix: resolve responsive portfolio regressions"
```

If no files changed, do not create an empty commit.

- [ ] **Step 9: Confirm the final branch state**

Run:

```bash
git status --short --branch
git log --oneline --decorate -12
```

Expected:

- Worktree is clean.
- The branch contains the design-doc commit, plan commit, and the implementation commits listed above.
- No production deployment has occurred.

---

## Implementation Record — 2026-07-19

Tasks 1–12 were completed on `feat/strategic-editorial-redesign`.

- Automated gate: lint, type-check, 215 tests, and production build pass.
- Production audit: zero vulnerabilities.
- Development audit: five moderate advisories remain in `firebase-tools`
  transitive dependencies (`@opentelemetry/core`, `gaxios`, and `uuid`).
  npm's suggested forced fix would downgrade the pinned CLI from `15.24.0`
  to `14.23.0`, so the breaking downgrade was not applied.
- Browser verification covered `/`, About, Experience, all four case studies,
  the Methods index, and all three Methods detail routes.
- Responsive checks covered 375, 768, 1024, and 1440 px without page-level
  horizontal overflow.
- Keyboard checks covered the mobile menu, image modal focus trap, Escape,
  focus restoration, and method scroller access.
- Reduced-motion contracts cover GSAP, Marquee, Lottie, router scrolling, and
  View Transition animations.
- The case-study return regression found during browser testing was replaced
  with route-bound, transition-lifecycle scrolling and cancellation tests.
- Four homepage covers are WebP files between roughly 32 and 61 KB.
- Side Work and Methods responsive-image batches reduce their source sets by
  roughly 52–76%, depending on the gallery.
- No production deployment was performed from this feature branch.
