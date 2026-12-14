import { createRouter, createWebHistory } from 'vue-router'
import Home from '../lead/Portfolio.vue'
import {
  cancelPendingPageTransitionScroll,
  waitForPageTransitionScroll
} from './pageTransitionScroll'

// 解決 TypeScript 錯誤
declare module 'vue-router' {
  interface RouteMeta {
    title?: string
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...['orders', 'handoff', 'leadership'].map((story) => ({
      path: '/work/' + story,
      name: story,
      component: Home,
      props: { story },
      meta: { title: story + ' — Dilly Chen' }
    })),
    {
      path: '/',
      name: 'home',
      component: Home,
      meta: { title: 'Dilly Chen — Product Design Team Lead' }
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('../views/About.vue'),
      meta: { title: 'About — Dilly Chen' }
    },
    {
      path: '/experience',
      name: 'experience',
      component: () => import('../lead/Resume.vue'),
      meta: { title: 'Experience — Dilly Chen' }
    },
    {
      path: '/project/moodzine',
      name: 'project-moodzine',
      component: () => import('../views/ProjectA.vue'),
      meta: { title: 'MOODZiNE — Case Study' }
    },
    {
      path: '/project/firefoxlite',
      name: 'project-firefoxlite',
      component: () => import('../views/ProjectB.vue'),
      meta: { title: 'FirefoxLite Browser Feature — Case Study' }
    },
    {
      path: '/project/iotion',
      name: 'project-iotion',
      component: () => import('../views/ProjectC.vue'),
      meta: { title: 'IOTION — Case Study' }
    },
    {
      path: '/project/blossom',
      name: 'project-blossom',
      component: () => import('../views/ProjectD.vue'),
      meta: { title: 'Blossom 智慧項鍊 — Case Study' }
    },
    {
      path: '/design-methods',
      name: 'design-methods',
      component: () => import('../views/DesignMethods.vue'),
      meta: { title: 'Design Methods — Dilly Chen' }
    },
    {
      path: '/design-methods/inspiration',
      name: 'design-methods-inspiration',
      component: () => import('../views/Inspiration.vue'),
      meta: { title: 'Inspiration — Design Methods — Dilly Chen' }
    },
    {
      path: '/design-methods/ideation',
      name: 'design-methods-ideation',
      component: () => import('../views/Ideation.vue'),
      meta: { title: 'Ideation — Design Methods — Dilly Chen' }
    },
    {
      path: '/design-methods/implementation',
      name: 'design-methods-implementation',
      component: () => import('../views/Implementation.vue'),
      meta: { title: 'Implementation — Design Methods — Dilly Chen' }
    }
  ],
  // 路由切換時的捲動行為：有 hash 就到 hash，否則回到頂部
  scrollBehavior(to, from, savedPosition) {
    cancelPendingPageTransitionScroll()

    if (savedPosition) return savedPosition

    const reduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (to.hash) {
      const position = {
        el: to.hash,
        top: 80,
        behavior: reduced ? undefined : ('smooth' as const)
      }

      // `out-in` keeps the incoming route unmounted until its enter lifecycle.
      if (from.matched.length > 0 && to.fullPath !== from.fullPath) {
        return waitForPageTransitionScroll(to.fullPath, position)
      }

      return position
    }
    return { top: 0, behavior: reduced ? undefined : 'smooth' }
  }
})

// 更新瀏覽器標題
router.afterEach((to) => {
  if (to.meta?.title && typeof document !== 'undefined') {
    document.title = to.meta.title
  }
})

export default router
