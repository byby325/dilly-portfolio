import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'

const PAGE_TRANSITION_SCROLL_DELAY_MS = 450
const REDUCED_MOTION_SCROLL_DELAY_MS = 50

// 解決 TypeScript 錯誤
declare module 'vue-router' {
  interface RouteMeta {
    title?: string
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home,
      meta: { title: 'Dilly Chen — Senior Product Designer' },
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('../views/About.vue'),
      meta: { title: 'About — Dilly Chen' },
    },
    {
      path: '/experience',
      name: 'experience',
      component: () => import('../views/Resume.vue'),
      meta: { title: 'Experience — Dilly Chen' },
    },
    {
      path: '/project/moodzine',
      name: 'project-moodzine',
      component: () => import('../views/ProjectA.vue'),
      meta: { title: 'MOODZiNE — Case Study' },
    },
    {
      path: '/project/firefoxlite',
      name: 'project-firefoxlite',
      component: () => import('../views/ProjectB.vue'),
      meta: { title: 'FirefoxLite Browser Feature — Case Study' },
    },
    {
      path: '/project/iotion',
      name: 'project-iotion',
      component: () => import('../views/ProjectC.vue'),
      meta: { title: 'IOTION — Case Study' },
    },
    {
      path: '/project/blossom',
      name: 'project-blossom',
      component: () => import('../views/ProjectD.vue'),
      meta: { title: 'Blossom 智慧項鍊 — Case Study' },
    },
    {
      path: '/design-methods',
      name: 'design-methods',
      component: () => import('../views/DesignMethods.vue'),
      meta: { title: 'Design Methods — Dilly Chen' },
    },
    {
      path: '/design-methods/inspiration',
      name: 'design-methods-inspiration',
      component: () => import('../views/Inspiration.vue'),
      meta: { title: 'Inspiration — Design Methods — Dilly Chen' },
    },
    {
      path: '/design-methods/ideation',
      name: 'design-methods-ideation',
      component: () => import('../views/Ideation.vue'),
      meta: { title: 'Ideation — Design Methods — Dilly Chen' },
    },
    {
      path: '/design-methods/implementation',
      name: 'design-methods-implementation',
      component: () => import('../views/Implementation.vue'),
      meta: { title: 'Implementation — Design Methods — Dilly Chen' },
    },
  ],
  // 路由切換時的捲動行為：有 hash 就到 hash，否則回到頂部
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (to.hash) {
      const position = {
        el: to.hash,
        top: 80,
        behavior: reduced ? undefined : ('smooth' as const),
      }

      // `out-in` keeps the incoming route unmounted until the leave transition
      // finishes, so defer selector lookup during client-side navigation.
      if (from.matched.length > 0 && to.fullPath !== from.fullPath) {
        return new Promise((resolve) => {
          window.setTimeout(
            () => resolve(position),
            reduced
              ? REDUCED_MOTION_SCROLL_DELAY_MS
              : PAGE_TRANSITION_SCROLL_DELAY_MS,
          )
        })
      }

      return position
    }
    return { top: 0, behavior: reduced ? undefined : 'smooth' }
  },
})

// 更新瀏覽器標題
router.afterEach((to) => {
  if (to.meta?.title && typeof document !== 'undefined') {
    document.title = to.meta.title
  }
})

export default router
