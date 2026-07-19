<script setup lang="ts">
// cspell:words pomodoro moodzine iotion firefox
import { onMounted, onUnmounted, ref } from 'vue'
import UiPlaceholder from '../components/UiPlaceholder.vue'
import Marquee from '../components/Marquee.vue'
import SectionHeader from '../components/SectionHeader.vue'
import HomeHero from '../components/home/HomeHero.vue'
import PracticeSection from '../components/home/PracticeSection.vue'
import ProjectIndex from '../components/home/ProjectIndex.vue'
import { practiceItems, projects } from '../content/home'

import './Home.scss'

// =========================================================
// UI design tile + modal
// =========================================================
interface Design {
  name: string
  subtitle: string
  images: string[]
  description?: string
  cover: string
}

const tiles: Design[] = [
  {
    name: 'Online Reservation',
    subtitle: 'Restaurant booking flow',
    cover: new URL('../assets/images/ui-design/ui-reserve01.jpg', import.meta.url).href,
    images: [
      'ui-reserve01',
      'ui-reserve02',
      'ui-reserve03',
      'ui-reserve04',
      'ui-reserve05',
      'ui-reserve06',
    ],
  },
  {
    name: 'Pomodoro Timer',
    subtitle: 'Focus assistant',
    cover: new URL('../assets/images/ui-design/ui-pomodoro01.jpg', import.meta.url).href,
    images: [
      'ui-pomodoro01',
      'ui-pomodoro02',
      'ui-pomodoro03',
      'ui-pomodoro04',
      'ui-pomodoro05',
      'ui-pomodoro06',
    ],
  },
  {
    name: 'Coffee Shop',
    subtitle: 'Website & ordering',
    cover: new URL('../assets/images/ui-design/ui-coffee01.jpg', import.meta.url).href,
    images: ['ui-coffee01', 'ui-coffee02', 'ui-coffee03', 'ui-coffee04'],
  },
  {
    name: 'Online Payment',
    subtitle: 'Mobile payment UI',
    cover: new URL('../assets/images/ui-design/ui-payment01.jpg', import.meta.url).href,
    images: [
      'ui-payment01',
      'ui-payment02',
      'ui-payment03',
      'ui-payment04',
      'ui-payment05',
      'ui-payment06',
    ],
  },
]

const showDetailsModal = ref(false)
const currentDesign = ref<Design>({ name: '', subtitle: '', images: [], cover: '' })

const showUIDetails = (tile: Design) => {
  currentDesign.value = tile
  showDetailsModal.value = true
}
const closeModal = () => (showDetailsModal.value = false)

const handleImageError = (event: Event) => {
  const target = event.target as HTMLImageElement
  if (target) target.style.display = 'none'
}

const getImagePath = (name: string) => {
  try {
    return new URL(`../assets/images/ui-design/${name}.jpg`, import.meta.url).href
  } catch (error) {
    console.error('Failed to load image:', name, error)
    return ''
  }
}

// =========================================================
// Visual / Photography / Inspiration assets
// =========================================================
const visualImages = Array.from({ length: 6 }, (_, i) => {
  const n = String(i + 1).padStart(2, '0')
  return new URL(`../assets/images/visual-design/visual${n}.jpg`, import.meta.url).href
})

const photographyImages = Array.from({ length: 6 }, (_, i) => {
  const n = String(i + 1).padStart(2, '0')
  return new URL(`../assets/images/photography/photography${n}.jpg`, import.meta.url).href
})

const inspirationImages = Array.from({ length: 6 }, (_, i) => {
  const n = String(i + 1).padStart(2, '0')
  return new URL(`../assets/images/inspiration/inspiration${n}.jpg`, import.meta.url).href
})

// =========================================================
// Horizontal scroll for inspiration (scroll-driven)
// =========================================================
const horizontalScrollEl = ref<HTMLElement | null>(null)

let raf = 0
const handleHorizontalScroll = () => {
  if (!horizontalScrollEl.value) return
  const container = horizontalScrollEl.value
  const track = container.querySelector('.flex') as HTMLElement | null
  if (!track) return
  const max = track.scrollWidth - container.clientWidth
  if (max <= 0) return
  const rect = container.getBoundingClientRect()
  const winH = window.innerHeight
  // 進度從 container 進入視窗開始，到完全離開時結束
  const progress = Math.max(0, Math.min(1, (winH - rect.top) / (winH + rect.height)))
  cancelAnimationFrame(raf)
  raf = requestAnimationFrame(() => {
    track.style.transform = `translateX(-${max * progress}px)`
  })
}

// ESC closes modal
const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') closeModal()
}

onMounted(() => {
  window.addEventListener('scroll', handleHorizontalScroll, { passive: true })
  window.addEventListener('resize', handleHorizontalScroll, { passive: true })
  window.addEventListener('keydown', onKeyDown)
  handleHorizontalScroll()
})

onUnmounted(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('scroll', handleHorizontalScroll)
  window.removeEventListener('resize', handleHorizontalScroll)
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<template>
  <div class="home">
    <HomeHero />
    <ProjectIndex id="selected-projects" :projects="projects" />
    <PracticeSection :items="practiceItems" />

    <!-- =========================================================
         UI DESIGN tiles
         ========================================================= -->
    <section class="bg-white py-20 md:py-28">
      <div class="shell">
        <SectionHeader
          eyebrow="UI Explorations"
          title="Daily UI design"
          subtitle="Side projects and design challenges that explore systems, interaction patterns, and small product moments."
          align="left"
        />

        <div class="mt-12 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <button
            v-for="tile in tiles"
            :key="tile.name"
            v-reveal
            type="button"
            class="card-flush card group relative aspect-[3/2] cursor-pointer text-left overflow-hidden"
            @click="showUIDetails(tile)"
          >
            <img
              :src="tile.cover"
              :alt="tile.name"
              loading="lazy"
              class="w-full h-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.06]"
              @error="handleImageError"
            />
            <div class="fallback absolute inset-0">
              <UiPlaceholder :title="tile.name" :subtitle="tile.subtitle" />
            </div>
            <!-- Bottom gradient + caption -->
            <div
              class="absolute inset-x-0 bottom-0 p-6 md:p-7 flex items-end justify-between gap-3 bg-gradient-to-t from-black/70 via-black/20 to-transparent text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            >
              <div>
                <div class="text-[10px] uppercase tracking-[0.2em] opacity-70">{{ tile.subtitle }}</div>
                <div class="text-lg md:text-xl font-display font-medium">{{ tile.name }}</div>
              </div>
              <span class="inline-flex w-9 h-9 items-center justify-center rounded-full bg-white text-primary-950 transform transition-transform duration-300 ease-out-expo group-hover:translate-x-0 -translate-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7" /><path d="M7 7h10v10" /></svg>
              </span>
            </div>
          </button>
        </div>
      </div>
    </section>

    <!-- UI Detail Modal -->
    <Transition name="modal">
      <div
        v-if="showDetailsModal"
        class="fixed inset-0 z-[80] flex items-end md:items-center justify-center p-0 md:p-6"
        role="dialog"
        aria-modal="true"
        @click.self="closeModal"
      >
        <div
          class="absolute inset-0 bg-primary-950/70 backdrop-blur-sm"
          aria-hidden="true"
          @click="closeModal"
        />
        <div class="relative bg-white rounded-t-3xl md:rounded-3xl w-full max-w-6xl max-h-[92vh] overflow-auto shadow-elevated">
          <div class="p-6 md:p-8 border-b border-primary-100 flex justify-between items-center sticky top-0 bg-white/90 backdrop-blur z-10">
            <div>
              <div class="text-xs uppercase tracking-[0.2em] text-primary-500">{{ currentDesign.subtitle }}</div>
              <h3 class="text-xl md:text-2xl font-display font-semibold text-primary-900 mt-1">
                {{ currentDesign.name }}
              </h3>
            </div>
            <button
              class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-primary-100 text-primary-700 hover:bg-primary-200 transition-colors"
              aria-label="Close modal"
              @click="closeModal"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18 18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div class="p-6 md:p-8">
            <p v-if="currentDesign.description" class="text-primary-700 mb-8 max-w-3xl">
              {{ currentDesign.description }}
            </p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div
                v-for="(image, index) in currentDesign.images"
                :key="image"
                class="img-wrap aspect-[3/2]"
              >
                <img
                  :src="getImagePath(image)"
                  :alt="`${currentDesign.name} - screen ${index + 1}`"
                  loading="lazy"
                  class="w-full h-full object-cover"
                  @error="handleImageError"
                />
                <div class="fallback absolute inset-0">
                  <UiPlaceholder :title="currentDesign.name" :subtitle="`Screen ${index + 1}`" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- =========================================================
         VISUAL DESIGN
         ========================================================= -->
    <section class="bg-primary-50 py-20 md:py-28">
      <div class="shell">
        <SectionHeader
          eyebrow="Visual Design"
          title="Posters, marketing &amp; branding"
          subtitle="Brand-leaning work that balances editorial typography, identity, and rhythm."
          align="left"
        />
        <div v-reveal.stagger class="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          <div
            v-for="(src, i) in visualImages"
            :key="src"
            class="img-wrap aspect-[4/3]"
          >
            <img
              :src="src"
              :alt="`Visual design ${i + 1}`"
              loading="lazy"
              class="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- =========================================================
         PHOTOGRAPHY
         ========================================================= -->
    <section class="bg-white py-20 md:py-28">
      <div class="shell">
        <SectionHeader
          eyebrow="Photography"
          title="Frames, captured between projects"
          subtitle="A small selection of moments — light, geometry, people, places."
          align="left"
        />
        <div v-reveal class="mt-12 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          <div class="img-wrap aspect-[4/3]">
            <img :src="photographyImages[0]" alt="Photography 01" loading="lazy" class="w-full h-full object-cover" />
          </div>
          <div class="img-wrap aspect-[4/3]">
            <img :src="photographyImages[1]" alt="Photography 02" loading="lazy" class="w-full h-full object-cover" />
          </div>
          <div class="img-wrap md:row-span-2 aspect-[4/3] md:aspect-auto">
            <img :src="photographyImages[4]" alt="Photography 05" loading="lazy" class="w-full h-full object-cover" />
          </div>
          <div class="img-wrap md:row-span-2 aspect-[4/3] md:aspect-auto">
            <img :src="photographyImages[5]" alt="Photography 06" loading="lazy" class="w-full h-full object-cover" />
          </div>
          <div class="img-wrap aspect-[4/3]">
            <img :src="photographyImages[2]" alt="Photography 03" loading="lazy" class="w-full h-full object-cover" />
          </div>
          <div class="img-wrap aspect-[4/3]">
            <img :src="photographyImages[3]" alt="Photography 04" loading="lazy" class="w-full h-full object-cover" />
          </div>
        </div>
      </div>
    </section>

    <!-- =========================================================
         INSPIRATION → IDEATION → IMPLEMENTATION
         ========================================================= -->
    <section class="bg-primary-50 py-20 md:py-28 overflow-hidden">
      <div class="-mx-1 mb-10 md:mb-14">
        <Marquee
          :items="['Inspiration', 'Ideation', 'Implementation']"
          :duration="35"
          separator="→"
          item-class="text-display-lg font-display font-bold tracking-tight text-primary-900"
        />
      </div>

      <div ref="horizontalScrollEl" class="relative mb-16">
        <div class="flex space-x-4 py-4 w-max px-4 md:px-8 lg:px-12">
          <div
            v-for="(src, i) in inspirationImages"
            :key="src"
            class="w-[420px] md:w-[540px] flex-shrink-0 img-wrap aspect-[16/8]"
          >
            <img :src="src" :alt="`Inspiration ${i + 1}`" loading="lazy" class="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      <!-- Quote -->
      <div v-reveal class="shell">
        <figure class="max-w-4xl mx-auto text-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-8 w-8 mx-auto mb-6 text-primary-400"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M9 7H5a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2v3l4-3V9a2 2 0 0 0-2-2Zm10 0h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2v3l4-3V9a2 2 0 0 0-2-2Z" />
          </svg>
          <blockquote class="text-2xl md:text-3xl text-primary-800 font-display font-light leading-relaxed text-balance">
            "Design is not just what it looks like and feels like. Design is how it works."
          </blockquote>
          <figcaption class="mt-6 text-sm tracking-wider uppercase text-primary-500">
            — Steve Jobs
          </figcaption>
        </figure>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Modal transition */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 250ms var(--ease-out-expo);
}
.modal-enter-active > .relative,
.modal-leave-active > .relative {
  transition: transform 350ms var(--ease-out-expo),
    opacity 350ms var(--ease-out-expo);
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from > .relative,
.modal-leave-to > .relative {
  opacity: 0;
  transform: translateY(20px) scale(0.97);
}
</style>
