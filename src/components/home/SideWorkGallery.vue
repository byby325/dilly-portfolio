<script setup lang="ts">
import { ref } from 'vue'

import ImageModal from './ImageModal.vue'

interface SideProject {
  name: string
  description: string
  cover: string
  images: string[]
}

interface GalleryImage {
  id: string
  src: string
  alt: string
  caption: string
}

const uiImage = (name: string) =>
  new URL(`../../assets/images/ui-design/${name}.jpg`, import.meta.url).href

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
    id: 'editorial-newspaper',
    src: new URL(
      '../../assets/images/visual-design/visual01.jpg',
      import.meta.url,
    ).href,
    alt: 'Folded editorial newspaper with bold Chinese typography',
    caption: 'Editorial newspaper study',
  },
  {
    id: 'museum-editorial',
    src: new URL(
      '../../assets/images/visual-design/visual02.jpg',
      import.meta.url,
    ).href,
    alt: 'Folded Basis of Art and Design editorial poster with Chinese typography',
    caption: 'Basis of Art and Design editorial poster',
  },
  {
    id: 'geometric-publication',
    src: new URL(
      '../../assets/images/visual-design/visual03.jpg',
      import.meta.url,
    ).href,
    alt: 'Front and back cover of A Crash Course in Design with geometric forms',
    caption: 'A Crash Course in Design book cover',
  },
  {
    id: 'wildlife-identity',
    src: new URL(
      '../../assets/images/visual-design/visual04.jpg',
      import.meta.url,
    ).href,
    alt: 'Round illustrated wildlife badge and packaging set',
    caption: 'Wildlife identity study',
  },
  {
    id: 'mobile-interface-identity',
    src: new URL(
      '../../assets/images/visual-design/visual05.jpg',
      import.meta.url,
    ).href,
    alt: 'Mobile application identity and interface presentation board',
    caption: 'Mobile interface identity study',
  },
  {
    id: 'beverage-packaging',
    src: new URL(
      '../../assets/images/visual-design/visual06.jpg',
      import.meta.url,
    ).href,
    alt: 'Two numbered beverage bottles with botanical styling',
    caption: 'Beverage packaging study',
  },
]

const photographyImages: GalleryImage[] = [
  {
    id: 'iridescent-still-life',
    src: new URL(
      '../../assets/images/photography/photography01.jpg',
      import.meta.url,
    ).href,
    alt: 'Iridescent glass object among dried leaves',
    caption: 'Iridescent still life',
  },
  {
    id: 'coffee-workspace',
    src: new URL(
      '../../assets/images/photography/photography02.jpg',
      import.meta.url,
    ).href,
    alt: 'Overhead coffee workspace with cups, notebook, and laptop',
    caption: 'Coffee workspace still life',
  },
  {
    id: 'beer-and-food',
    src: new URL(
      '../../assets/images/photography/photography03.jpg',
      import.meta.url,
    ).href,
    alt: 'Craft beer, bread, and snack still life',
    caption: 'Beer and food still life',
  },
  {
    id: 'floral-glassware',
    src: new URL(
      '../../assets/images/photography/photography04.jpg',
      import.meta.url,
    ).href,
    alt: 'Decorated glassware and flowers on a white set',
    caption: 'Floral glassware still life',
  },
  {
    id: 'perfume-product',
    src: new URL(
      '../../assets/images/photography/photography05.jpg',
      import.meta.url,
    ).href,
    alt: 'Perfume bottle against a coral light',
    caption: 'Perfume product study',
  },
  {
    id: 'beer-product',
    src: new URL(
      '../../assets/images/photography/photography06.jpg',
      import.meta.url,
    ).href,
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
          <h2 id="side-projects-title">Side projects</h2>
        </header>

        <div class="side-projects__grid">
          <button
            v-for="project in sideProjects"
            :key="project.name"
            class="side-project"
            type="button"
            @click="openProject(project)"
          >
            <span class="side-project__media">
              <img
                v-if="!failedCovers.has(project.name)"
                :src="project.cover"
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
              <h3>{{ project.name }}</h3>
              <p>{{ project.description }}</p>
              <span aria-hidden="true">View screens →</span>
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
          <h2 id="visual-work-title">Visual work</h2>
        </header>

        <div class="image-study-grid">
          <figure v-for="image in visualImages" :key="image.id">
            <img
              v-if="!failedGalleryImages.has(image.id)"
              :src="image.src"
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

.side-project__copy h3 {
  margin: 0;
  color: #111111;
  font-size: clamp(1.4rem, 3vw, 2rem);
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: -0.03em;
}

.side-project__copy p {
  grid-column: 1;
  margin: 0;
  color: #555550;
  font-size: 0.95rem;
  line-height: 1.5;
}

.side-project__copy > span {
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

  .side-project__copy > span {
    grid-column: 1;
    grid-row: auto;
    justify-self: start;
  }
}
</style>
