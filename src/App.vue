<script setup lang="ts">
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import Footer from './components/Footer.vue'
import {
  cancelPendingPageTransitionScroll,
  completePageTransitionScroll,
} from './router/pageTransitionScroll'

const router = useRouter()

// 控制行動版選單是否展開
const mobileMenuOpen = ref(false)
const mobileMenuButton = ref<HTMLButtonElement | null>(null)
const mobileNavigation = ref<HTMLElement | null>(null)
let desktopMediaQuery: MediaQueryList | null = null
let previousDocumentOverflow: string | null = null
let previousBodyOverflow: string | null = null

const closeMobileMenu = (returnFocus = false) => {
  mobileMenuOpen.value = false
  if (returnFocus) {
    nextTick(() => mobileMenuButton.value?.focus())
  }
}

const toggleMobileMenu = () => {
  if (mobileMenuOpen.value) {
    closeMobileMenu()
    return
  }

  mobileMenuOpen.value = true
  nextTick(() => mobileNavigation.value?.querySelector<HTMLAnchorElement>('a')?.focus())
}

const handleMobileNavigation = (to: string) => {
  const isCurrentRoute =
    router.resolve(to).fullPath === router.currentRoute.value.fullPath
  closeMobileMenu(isCurrentRoute)
}

const lockPageScroll = () => {
  if (typeof document === 'undefined' || previousDocumentOverflow !== null) return

  previousDocumentOverflow = document.documentElement.style.overflow
  previousBodyOverflow = document.body.style.overflow
  document.documentElement.style.overflow = 'hidden'
  document.body.style.overflow = 'hidden'
}

const releasePageScroll = () => {
  if (typeof document === 'undefined' || previousDocumentOverflow === null) return

  document.documentElement.style.overflow = previousDocumentOverflow
  document.body.style.overflow = previousBodyOverflow ?? ''
  previousDocumentOverflow = null
  previousBodyOverflow = null
}

// 滾動超過閾值後切換 navbar 的視覺狀態
const scrolled = ref(false)
const onScroll = () => {
  scrolled.value = window.scrollY > 8
}

// View Transitions API — 平滑路由切換
let started = false
const removeBeforeResolve = router.beforeResolve((_to, _from, next) => {
  // 第一次載入不啟用 view transition (會閃)
  if (!started) {
    started = true
    return next()
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return next()
  }
  if (typeof document !== 'undefined' && document.startViewTransition) {
    document.startViewTransition(() => next())
  } else {
    next()
  }
})

watch(
  () => router.currentRoute.value.fullPath,
  () => {
    closeMobileMenu()
  },
)

// 鎖定 / 釋放 body scroll
watch(mobileMenuOpen, (open) => {
  if (open) {
    lockPageScroll()
  } else {
    releasePageScroll()
  }
})

// 鍵盤 ESC 關閉 mobile menu
const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && mobileMenuOpen.value) closeMobileMenu(true)
}

const onDesktopBreakpointChange = (event: MediaQueryListEvent) => {
  if (event.matches && mobileMenuOpen.value) closeMobileMenu()
}

const handlePageTransitionComplete = (fullPath: string) => {
  completePageTransitionScroll(fullPath)
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeyDown)
  desktopMediaQuery = window.matchMedia('(min-width: 768px)')
  desktopMediaQuery.addEventListener('change', onDesktopBreakpointChange)
})
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeyDown)
  desktopMediaQuery?.removeEventListener('change', onDesktopBreakpointChange)
  desktopMediaQuery = null
  removeBeforeResolve()
  releasePageScroll()
  cancelPendingPageTransitionScroll()
})

const navItems = [
  { to: '/', label: 'Work' },
  { to: '/about', label: 'About' },
  { to: '/experience', label: 'Experience' },
]

const navClasses = computed(() => [
  'fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,padding] duration-300 ease-out-expo',
  scrolled.value
    ? 'bg-white border-b border-primary-100/80 py-2.5'
    : 'bg-white border-b border-transparent py-4',
])
</script>

<template>
  <div class="flex flex-col min-h-[100dvh]">
    <!-- Navigation -->
    <nav :class="navClasses" aria-label="Primary">
      <div class="shell flex items-center justify-between gap-6">
        <!-- Logo -->
        <RouterLink
          to="/"
          class="flex items-center gap-3"
          aria-label="Dilly Chen — back to home"
        >
          <img
            src="/logo-dilly.png"
            alt="Dilly Chen"
            class="w-10 h-10 object-contain"
          />
        </RouterLink>

        <!-- Desktop Navigation -->
        <div class="hidden md:flex items-center gap-1">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="nav-link"
            active-class="is-active"
            exact-active-class="is-exact"
          >
            <span>{{ item.label }}</span>
          </RouterLink>
        </div>

        <!-- External profile -->
        <div class="hidden md:flex items-center gap-2">
          <a
            href="https://www.linkedin.com/in/dilly-chen/"
            target="_blank"
            rel="noopener noreferrer"
            class="nav-link"
          >
            LinkedIn ↗
          </a>
        </div>

        <!-- Mobile menu button -->
        <button
          ref="mobileMenuButton"
          class="md:hidden inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-primary-900 hover:bg-primary-100"
          aria-controls="mobile-navigation"
          :aria-label="mobileMenuOpen ? 'Close navigation' : 'Open navigation'"
          :aria-expanded="mobileMenuOpen"
          @click="toggleMobileMenu"
          @keydown.esc.prevent="closeMobileMenu(true)"
        >
          <span class="hamburger" :class="{ 'is-active': mobileMenuOpen }">
            <span /><span /><span />
          </span>
        </button>
      </div>

      <!-- Mobile Menu -->
      <Transition name="mobile-menu">
        <div
          v-if="mobileMenuOpen"
          id="mobile-navigation"
          ref="mobileNavigation"
          class="md:hidden absolute top-full left-0 right-0 bg-white border-b border-primary-100"
        >
          <div class="shell py-4 flex flex-col gap-1">
            <RouterLink
              v-for="item in navItems"
              :key="item.to"
              :to="item.to"
              class="py-3 px-3 rounded-lg text-base font-medium text-primary-800 hover:bg-primary-100 transition-colors"
              active-class="bg-primary-900 text-white hover:bg-primary-900"
              @click="handleMobileNavigation(item.to)"
            >
              {{ item.label }}
            </RouterLink>
            <a
              href="https://www.linkedin.com/in/dilly-chen/"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-2 py-3 px-3 rounded-lg text-base font-medium text-primary-800 hover:bg-primary-100 transition-colors"
              @click="closeMobileMenu()"
            >
              LinkedIn ↗
            </a>
          </div>
        </div>
      </Transition>
    </nav>

    <!-- 為了避免 fixed nav 蓋住內容 -->
    <div aria-hidden="true" class="h-[68px] md:h-[72px] print:hidden" />

    <!-- Main Content -->
    <main class="flex-1 w-full">
      <RouterView v-slot="{ Component, route }">
        <Transition
          name="page"
          mode="out-in"
          @after-enter="handlePageTransitionComplete(route.fullPath)"
        >
          <component :is="Component" :key="route.fullPath" />
        </Transition>
      </RouterView>
    </main>

    <Footer />
  </div>
</template>

<style>
@import './assets/base.css';

body {
  margin: 0;
  padding: 0;
}

#app {
  width: 100%;
  min-width: 100%;
  overflow-x: hidden;
  color: #0a0a0a;
}

.container {
  width: 100%;
  max-width: 1320px;
  margin-left: auto;
  margin-right: auto;
}

/* Nav links */
.nav-link {
  display: inline-flex;
  align-items: center;
  position: relative;
  padding: 0.5rem 0.875rem;
  font-size: 0.9rem;
  font-weight: 500;
  color: rgb(63 63 70);
  border-radius: 9999px;
  transition: color 250ms var(--ease-out-expo),
    background-color 250ms var(--ease-out-expo);
}
.nav-link:hover {
  color: rgb(24 24 27);
  background-color: rgba(244, 244, 245, 0.7);
}
.nav-link.is-exact,
.nav-link.is-active {
  color: rgb(24 24 27);
  background-color: rgb(244 244 245);
}

/* Hamburger to X */
.hamburger {
  width: 18px;
  height: 14px;
  position: relative;
  display: inline-block;
}
.hamburger span {
  position: absolute;
  left: 0;
  width: 18px;
  height: 1.5px;
  background: currentColor;
  transition:
    transform 350ms var(--ease-out-expo),
    opacity 250ms var(--ease-out-expo),
    top 350ms var(--ease-out-expo);
  border-radius: 2px;
}
.hamburger span:nth-child(1) {
  top: 1px;
}
.hamburger span:nth-child(2) {
  top: 7px;
}
.hamburger span:nth-child(3) {
  top: 13px;
}
.hamburger.is-active span:nth-child(1) {
  top: 7px;
  transform: rotate(45deg);
}
.hamburger.is-active span:nth-child(2) {
  opacity: 0;
}
.hamburger.is-active span:nth-child(3) {
  top: 7px;
  transform: rotate(-45deg);
}

/* Mobile menu transition */
.mobile-menu-enter-active,
.mobile-menu-leave-active {
  transition: opacity 250ms var(--ease-out-expo),
    transform 350ms var(--ease-out-expo);
}
.mobile-menu-enter-from,
.mobile-menu-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* Page transition fallback when View Transitions API unsupported */
.page-enter-active,
.page-leave-active {
  transition: opacity 320ms var(--ease-out-expo),
    transform 420ms var(--ease-out-expo);
}
.page-enter-from {
  opacity: 0;
  transform: translateY(12px);
}
.page-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
