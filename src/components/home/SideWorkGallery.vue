<script setup lang="ts">
import { ref } from 'vue'

import ImageModal from './ImageModal.vue'

interface SideProject {
  name: string
  description: string
  cover: ResponsiveImage
  images: ModalImage[]
}

interface ResponsiveImage {
  id: string
  src: string
  srcset: string
  sizes: string
  width: number
  height: number
}

interface ModalImage extends ResponsiveImage {
  alt: string
}

interface GalleryImage extends ResponsiveImage {
  alt: string
  caption: string
}

const responsiveImage = (
  folder: 'ui-design' | 'visual-design' | 'photography',
  name: string,
  width: number,
  height: number,
  sizes: string,
): ResponsiveImage => {
  const source = (targetWidth: 640 | 1280) =>
    new URL(
      `../../assets/images/${folder}/optimized/${name}-${targetWidth}.webp`,
      import.meta.url,
    ).href
  return {
    id: name,
    src: source(1280),
    srcset: `${source(640)} 640w, ${source(1280)} 1280w`,
    sizes,
    width,
    height,
  }
}

const uiDimensions: Record<string, [number, number]> = {
  'ui-coffee01': [5989, 3992],
  'ui-coffee02': [5989, 3992],
  'ui-coffee03': [5989, 3992],
  'ui-coffee04': [5989, 3992],
  'ui-payment01': [1882, 1106],
  'ui-payment02': [1882, 1106],
  'ui-payment03': [1882, 1106],
  'ui-payment04': [1882, 1106],
  'ui-payment05': [1882, 1106],
  'ui-payment06': [1882, 1106],
  'ui-pomodoro01': [3840, 2160],
  'ui-pomodoro02': [3840, 2160],
  'ui-pomodoro03': [3840, 2160],
  'ui-pomodoro04': [3840, 2160],
  'ui-pomodoro05': [3840, 2160],
  'ui-pomodoro06': [3840, 2160],
  'ui-reserve01': [4404, 2936],
  'ui-reserve02': [2505, 1670],
  'ui-reserve03': [2505, 1670],
  'ui-reserve04': [2505, 1670],
  'ui-reserve05': [2505, 1670],
  'ui-reserve06': [2505, 1670],
}

const uiImageAlts: Record<string, string> = {
  'ui-reserve01': 'Moo Hostel single-room details with guest name and phone booking fields',
  'ui-reserve02': 'Moo Hostel room type grid comparing occupancy and nightly prices',
  'ui-reserve03': 'Moo Hostel single-room details with an empty guest booking form',
  'ui-reserve04': 'Moo Hostel amenities list beside date and guest booking controls',
  'ui-reserve05': 'Moo Hostel booking form with selected stay dates in the calendar',
  'ui-reserve06': 'Moo Hostel reservation success confirmation dialog',
  'ui-pomodoro01': 'Pomodoro dashboard with to-do list and a ready 25-minute focus timer',
  'ui-pomodoro02': 'Pomodoro dashboard with an active 15-minute focus countdown',
  'ui-pomodoro03': 'Pomodoro dashboard with a green two-minute break countdown',
  'ui-pomodoro04': 'Pomodoro task view separating current, pending, and completed items',
  'ui-pomodoro05': 'Pomodoro analytics view with weekly task and focus-session totals',
  'ui-pomodoro06': 'Pomodoro settings view for work and break notification sounds',
  'ui-coffee01': 'Cafnnect home page with a featured coffee-shop banner',
  'ui-coffee02': 'Cafnnect directory comparing four featured coffee shops',
  'ui-coffee03': 'Cafnnect coffee-shop profile with venue details and opening hours',
  'ui-coffee04': 'Cafnnect menu comparing cappuccino, iced coffee, and mocha drinks',
  'ui-payment01': 'Responsive checkout showing credit card, ATM, barcode, and QR payment options',
  'ui-payment02': 'Responsive checkout with credit card selected as the payment method',
  'ui-payment03': 'Responsive checkout showing empty credit-card detail fields',
  'ui-payment04': 'Responsive checkout showing completed credit-card details',
  'ui-payment05': 'Responsive checkout showing validation errors in credit-card details',
  'ui-payment06': 'Responsive checkout payment-complete confirmation',
}

const uiImage = (name: string) => {
  const [width, height] = uiDimensions[name]
  return {
    ...responsiveImage(
      'ui-design',
      name,
      width,
      height,
      '(min-width: 1200px) 576px, (min-width: 768px) calc((100vw - 2rem) / 2), calc(100vw - 2rem)',
    ),
    alt: uiImageAlts[name],
  }
}

const gallerySizes =
  '(min-width: 1440px) 424px, (min-width: 1024px) calc((100vw - 9rem) / 3), (min-width: 640px) calc((100vw - 5.5rem) / 2), calc(100vw - 2rem)'
const sideProjectSizes =
  '(min-width: 1440px) 648px, (min-width: 1024px) calc((100vw - 7.5rem) / 2), (min-width: 768px) calc((100vw - 5.5rem) / 2), calc(100vw - 2rem)'

const sideProjects: SideProject[] = [
  {
    name: 'Online Reservation',
    description: 'Restaurant booking flow',
    cover: uiImage('ui-reserve01'),
    images: [
      'ui-reserve01',
      'ui-reserve02',
      'ui-reserve03',
      'ui-reserve04',
      'ui-reserve05',
      'ui-reserve06',
    ].map(uiImage),
  },
  {
    name: 'Pomodoro Timer',
    description: 'Focus assistant',
    cover: uiImage('ui-pomodoro01'),
    images: [
      'ui-pomodoro01',
      'ui-pomodoro02',
      'ui-pomodoro03',
      'ui-pomodoro04',
      'ui-pomodoro05',
      'ui-pomodoro06',
    ].map(uiImage),
  },
  {
    name: 'Coffee Shop',
    description: 'Website & ordering',
    cover: uiImage('ui-coffee01'),
    images: [
      'ui-coffee01',
      'ui-coffee02',
      'ui-coffee03',
      'ui-coffee04',
    ].map(uiImage),
  },
  {
    name: 'Online Payment',
    description: 'Mobile payment UI',
    cover: uiImage('ui-payment01'),
    images: [
      'ui-payment01',
      'ui-payment02',
      'ui-payment03',
      'ui-payment04',
      'ui-payment05',
      'ui-payment06',
    ].map(uiImage),
  },
]

const visualImages: GalleryImage[] = [
  {
    ...responsiveImage(
      'visual-design',
      'visual01',
      2212,
      1472,
      gallerySizes,
    ),
    alt: 'Folded editorial newspaper with bold Chinese typography',
    caption: 'Editorial newspaper study',
  },
  {
    ...responsiveImage(
      'visual-design',
      'visual02',
      2212,
      1472,
      gallerySizes,
    ),
    alt: 'Folded Basis of Art and Design editorial poster with Chinese typography',
    caption: 'Basis of Art and Design editorial poster',
  },
  {
    ...responsiveImage(
      'visual-design',
      'visual03',
      2212,
      1472,
      gallerySizes,
    ),
    alt: 'Front and back cover of A Crash Course in Design with geometric forms',
    caption: 'A Crash Course in Design book cover',
  },
  {
    ...responsiveImage(
      'visual-design',
      'visual04',
      4608,
      2592,
      gallerySizes,
    ),
    alt: 'Round illustrated wildlife badge and packaging set',
    caption: 'Wildlife identity study',
  },
  {
    ...responsiveImage(
      'visual-design',
      'visual05',
      2212,
      1476,
      gallerySizes,
    ),
    alt: 'Mobile application identity and interface presentation board',
    caption: 'Mobile interface identity study',
  },
  {
    ...responsiveImage(
      'visual-design',
      'visual06',
      2212,
      1476,
      gallerySizes,
    ),
    alt: 'Two numbered beverage bottles with botanical styling',
    caption: 'Beverage packaging study',
  },
]

const photographyImages: GalleryImage[] = [
  {
    ...responsiveImage(
      'photography',
      'photography01',
      5687,
      3791,
      gallerySizes,
    ),
    alt: 'Iridescent glass object among dried leaves',
    caption: 'Iridescent still life',
  },
  {
    ...responsiveImage(
      'photography',
      'photography02',
      2514,
      1678,
      gallerySizes,
    ),
    alt: 'Overhead coffee workspace with cups, notebook, and laptop',
    caption: 'Coffee workspace still life',
  },
  {
    ...responsiveImage(
      'photography',
      'photography03',
      2516,
      1678,
      gallerySizes,
    ),
    alt: 'Craft beer, bread, and snack still life',
    caption: 'Beer and food still life',
  },
  {
    ...responsiveImage(
      'photography',
      'photography04',
      5005,
      3337,
      gallerySizes,
    ),
    alt: 'Decorated glassware and flowers on a white set',
    caption: 'Floral glassware still life',
  },
  {
    ...responsiveImage(
      'photography',
      'photography05',
      2265,
      3397,
      gallerySizes,
    ),
    alt: 'Perfume bottle against a coral light',
    caption: 'Perfume product study',
  },
  {
    ...responsiveImage(
      'photography',
      'photography06',
      2616,
      3925,
      gallerySizes,
    ),
    alt: 'Beer bottle and filled glass against teal light',
    caption: 'Beer product study',
  },
]

const selectedProject = ref<SideProject | null>(null)
const modalOpen = ref(false)
const failedCovers = ref(new Set<string>())
const failedGalleryImages = ref(new Set<string>())

const openProject = (project: SideProject) => {
  selectedProject.value = project
  modalOpen.value = true
}

const closeProject = () => {
  modalOpen.value = false
}

const markCoverFailed = (projectName: string) => {
  if (failedCovers.value.has(projectName)) return
  failedCovers.value = new Set(failedCovers.value).add(projectName)
}

const markGalleryImageFailed = (imageId: string) => {
  if (failedGalleryImages.value.has(imageId)) return
  failedGalleryImages.value = new Set(failedGalleryImages.value).add(imageId)
}
</script>

<template>
  <div class="side-work-gallery">
    <section
      class="side-projects side-work-section"
      aria-labelledby="side-projects-title"
    >
      <div class="shell">
        <header class="side-work-section__header">
          <h2 id="side-projects-title">UI practice</h2>
        </header>

        <div class="side-projects__grid">
          <button
            v-for="project in sideProjects"
            :key="project.name"
            class="side-project"
            type="button"
            :aria-label="`${project.name}: ${project.description}. View screens`"
            @click="openProject(project)"
          >
            <span class="side-project__media">
              <img
                v-if="!failedCovers.has(project.name)"
                :src="project.cover.src"
                :srcset="project.cover.srcset"
                :sizes="sideProjectSizes"
                :width="project.cover.width"
                :height="project.cover.height"
                :alt="`${project.name} interface preview`"
                loading="lazy"
                decoding="async"
                @error="markCoverFailed(project.name)"
              />
              <span v-else class="side-project__fallback" role="status">
                Preview unavailable
              </span>
            </span>
            <span class="side-project__copy">
              <span class="side-project__title">{{ project.name }}</span>
              <span class="side-project__description">
                {{ project.description }}
              </span>
              <span class="side-project__action" aria-hidden="true">
                View screens →
              </span>
            </span>
          </button>
        </div>
      </div>
    </section>

    <section
      class="visual-work side-work-section"
      aria-labelledby="visual-work-title"
    >
      <div class="shell">
        <header class="side-work-section__header">
          <h2 id="visual-work-title">Visual practice</h2>
        </header>

        <div class="image-study-grid">
          <figure v-for="image in visualImages" :key="image.id">
            <img
              v-if="!failedGalleryImages.has(image.id)"
              :src="image.src"
              :srcset="image.srcset"
              :sizes="image.sizes"
              :width="image.width"
              :height="image.height"
              :alt="image.alt"
              loading="lazy"
              decoding="async"
              @error="markGalleryImageFailed(image.id)"
            />
            <p v-else class="image-study-grid__fallback" role="status">
              Image unavailable
            </p>
            <figcaption>{{ image.caption }}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section
      class="photography side-work-section"
      aria-labelledby="photography-title"
    >
      <div class="shell">
        <header class="side-work-section__header">
          <h2 id="photography-title">Photography</h2>
        </header>

        <div class="image-study-grid">
          <figure v-for="image in photographyImages" :key="image.id">
            <img
              v-if="!failedGalleryImages.has(image.id)"
              :src="image.src"
              :srcset="image.srcset"
              :sizes="image.sizes"
              :width="image.width"
              :height="image.height"
              :alt="image.alt"
              loading="lazy"
              decoding="async"
              @error="markGalleryImageFailed(image.id)"
            />
            <p v-else class="image-study-grid__fallback" role="status">
              Image unavailable
            </p>
            <figcaption>{{ image.caption }}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <ImageModal
      :open="modalOpen"
      :title="selectedProject?.name ?? ''"
      :images="selectedProject?.images ?? []"
      @close="closeProject"
    />
  </div>
</template>

<style scoped>
.side-work-section {
  padding: clamp(4.5rem, 9vw, 8rem) 0;
  border-top: 1px solid #bdbdb7;
  background: #f7f6f2;
  color: #111111;
}

.visual-work {
  background: #ffffff;
}

.side-work-section__header {
  margin-bottom: clamp(2rem, 4vw, 3.5rem);
}

.side-work-section__header h2 {
  margin: 0;
  color: #111111;
  font-size: clamp(2.25rem, 5vw, 4.75rem);
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.045em;
}

.side-projects__grid,
.image-study-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0;
  border-top: 1px solid #9e9e97;
}

.side-project {
  display: grid;
  min-width: 0;
  min-height: 44px;
  grid-template-rows: auto 1fr;
  padding: 0;
  border: 0;
  border-bottom: 1px solid #bdbdb7;
  background: transparent;
  color: #111111;
  cursor: pointer;
  font: inherit;
  text-align: left;
}

.side-project__media {
  display: grid;
  min-width: 0;
  overflow: hidden;
  aspect-ratio: 3 / 2;
  background: #e6e5e0;
  place-items: center;
}

.side-project__media img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.side-project__fallback {
  color: #6b6b65;
  font-size: 0.875rem;
}

.side-project__copy {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.5rem 1rem;
  align-items: end;
  padding: 1.25rem 0;
}

.side-project__title {
  margin: 0;
  color: #111111;
  font-size: clamp(1.4rem, 3vw, 2rem);
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: -0.03em;
}

.side-project__description {
  grid-column: 1;
  margin: 0;
  color: #555550;
  font-size: 0.95rem;
  line-height: 1.5;
}

.side-project__action {
  grid-column: 2;
  grid-row: 1 / span 2;
  align-self: center;
  color: #555550;
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.side-project:hover {
  background: #efeee9;
}

.side-project:focus-visible {
  position: relative;
  z-index: 1;
  outline: 2px solid #111111;
  outline-offset: 3px;
}

.image-study-grid figure {
  min-width: 0;
  margin: 0;
  padding: 1rem 0;
  border-bottom: 1px solid #bdbdb7;
}

.image-study-grid img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

.image-study-grid__fallback {
  display: grid;
  width: 100%;
  margin: 0;
  aspect-ratio: 4 / 3;
  background: #e6e5e0;
  color: #6b6b65;
  font-size: 0.875rem;
  place-items: center;
}

.image-study-grid figcaption {
  margin-top: 0.75rem;
  color: #6b6b65;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
    'Liberation Mono', monospace;
  font-size: 0.7rem;
  line-height: 1.4;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

@media (min-width: 640px) {
  .side-projects__grid,
  .image-study-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 1.5rem;
  }
}

@media (min-width: 1024px) {
  .image-study-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 479px) {
  .side-project__copy {
    grid-template-columns: minmax(0, 1fr);
  }

  .side-project__action {
    grid-column: 1;
    grid-row: auto;
    justify-self: start;
  }
}
</style>
