<script setup lang="ts">
// cspell:words moodzine iotion firefox
import HomeHero from '../components/home/HomeHero.vue'
import MethodsSection, {
  type MethodMaterial,
} from '../components/home/MethodsSection.vue'
import PracticeSection from '../components/home/PracticeSection.vue'
import ProjectIndex from '../components/home/ProjectIndex.vue'
import SideWorkGallery from '../components/home/SideWorkGallery.vue'
import { methodStages, practiceItems, projects } from '../content/home'

const methodSource = (name: string, width: 640 | 1280) =>
  new URL(
    `../assets/images/inspiration/optimized/${name}-${width}.webp`,
    import.meta.url,
  ).href

const methodSizes =
  '(min-width: 1320px) 408px, (min-width: 1024px) calc((100vw - 6rem) / 3), (min-width: 768px) calc((100vw - 4rem) / 3), calc(82vw - 1.64rem)'

const methodMaterials: MethodMaterial[] = [
  {
    id: 'inspiration01',
    src: methodSource('inspiration01', 1280),
    srcset: `${methodSource('inspiration01', 640)} 640w, ${methodSource('inspiration01', 1280)} 1280w`,
    sizes: methodSizes,
    width: 1280,
    height: 853,
    alt: 'Collaborative workshop table covered with journey maps and colorful sticky notes',
    caption: 'Workshop synthesis',
  },
  {
    id: 'inspiration02',
    src: methodSource('inspiration02', 1280),
    srcset: `${methodSource('inspiration02', 640)} 640w, ${methodSource('inspiration02', 1280)} 1280w`,
    sizes: methodSizes,
    width: 1280,
    height: 853,
    alt: 'Affinity mapping wall with interview notes and clustered sticky notes',
    caption: 'Affinity mapping',
  },
  {
    id: 'inspiration03',
    src: methodSource('inspiration03', 1280),
    srcset: `${methodSource('inspiration03', 640)} 640w, ${methodSource('inspiration03', 1280)} 1280w`,
    sizes: methodSizes,
    width: 1280,
    height: 854,
    alt: 'Service blueprint sheets beside prioritized sticky-note clusters',
    caption: 'Service blueprint review',
  },
  {
    id: 'inspiration04',
    src: methodSource('inspiration04', 1280),
    srcset: `${methodSource('inspiration04', 640)} 640w, ${methodSource('inspiration04', 1280)} 1280w`,
    sizes: methodSizes,
    width: 1280,
    height: 853,
    alt: 'Hand-drawn behavior-change storyboard with notes and interface sketches',
    caption: 'Storyboard exploration',
  },
  {
    id: 'inspiration05',
    src: methodSource('inspiration05', 1280),
    srcset: `${methodSource('inspiration05', 640)} 640w, ${methodSource('inspiration05', 1280)} 1280w`,
    sizes: methodSizes,
    width: 1280,
    height: 853,
    alt: 'Paper wireframe sketches beside a laptop during a design session',
    caption: 'Wireframe working session',
  },
  {
    id: 'inspiration06',
    src: methodSource('inspiration06', 1280),
    srcset: `${methodSource('inspiration06', 640)} 640w, ${methodSource('inspiration06', 1280)} 1280w`,
    sizes: methodSizes,
    width: 1280,
    height: 853,
    alt: 'Designer arranging mobile interface flows on a wall',
    caption: 'Interface flow review',
  },
]
</script>

<template>
  <div class="home">
    <HomeHero />
    <ProjectIndex id="selected-projects" :projects="projects" />
    <PracticeSection :items="practiceItems" />

    <SideWorkGallery />
    <MethodsSection :stages="methodStages" :materials="methodMaterials" />
  </div>
</template>
