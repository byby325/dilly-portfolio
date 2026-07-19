<script setup lang="ts">
// cspell:words moodzine iotion firefox
import { onMounted, onUnmounted, ref } from 'vue'
import Marquee from '../components/Marquee.vue'
import HomeHero from '../components/home/HomeHero.vue'
import PracticeSection from '../components/home/PracticeSection.vue'
import ProjectIndex from '../components/home/ProjectIndex.vue'
import SideWorkGallery from '../components/home/SideWorkGallery.vue'
import { practiceItems, projects } from '../content/home'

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

onMounted(() => {
  window.addEventListener('scroll', handleHorizontalScroll, { passive: true })
  window.addEventListener('resize', handleHorizontalScroll, { passive: true })
  handleHorizontalScroll()
})

onUnmounted(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('scroll', handleHorizontalScroll)
  window.removeEventListener('resize', handleHorizontalScroll)
})
</script>

<template>
  <div class="home">
    <HomeHero />
    <ProjectIndex id="selected-projects" :projects="projects" />
    <PracticeSection :items="practiceItems" />

    <SideWorkGallery />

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
