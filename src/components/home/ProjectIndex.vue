<script setup lang="ts">
import { ref } from 'vue';

import type { ProjectSummary } from '../../content/home';
import { useGsapEntrance } from '../../composables/useGsapEntrance';

defineProps<{
  projects: readonly ProjectSummary[];
}>();

const root = ref<HTMLElement | null>(null);

useGsapEntrance(root, '.project-row', { stagger: 0.1 });
</script>

<template>
  <section ref="root" class="project-index" aria-labelledby="selected-work-title">
    <div class="shell">
      <header class="project-index__header">
        <p class="project-index__label">Case studies</p>
        <h2 id="selected-work-title">Selected Side Projects</h2>
      </header>

      <div class="project-index__list">
        <RouterLink
          v-for="project in projects"
          :key="project.id"
          class="project-row"
          :to="project.to"
        >
          <span class="project-row__number">{{ project.number }}</span>

          <div class="project-row__copy">
            <span class="project-row__type">{{ project.type }}</span>
            <h3 class="project-row__title">{{ project.title }}</h3>
            <p class="project-row__focus">{{ project.focus }}</p>
          </div>

          <span class="project-row__media">
            <img
              :src="project.cover"
              :alt="`${project.title} case study cover`"
              :width="project.coverWidth"
              :height="project.coverHeight"
              loading="lazy"
              decoding="async"
            />
          </span>

          <span class="project-row__arrow" aria-hidden="true">→</span>
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.project-index {
  padding: clamp(4.5rem, 9vw, 8rem) 0;
  background: #f7f6f2;
  color: #111111;
}

.project-index__header {
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr);
  gap: 0;
  align-items: end;
  margin-bottom: clamp(2rem, 4vw, 3.5rem);
}

.project-index__label {
  grid-column: 1 / -1;
  margin: 0 0 0.75rem;
  color: #6b6b65;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace;
  font-size: 0.7rem;
  line-height: 1.4;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.project-index__header h2 {
  grid-column: 1 / -1;
  margin: 0;
  color: #111111;
  font-size: clamp(2.25rem, 5vw, 4.75rem);
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.045em;
}

.project-index__list {
  border-top: 1px solid #9e9e97;
}

.project-row {
  position: relative;
  display: grid;
  grid-template-columns: 2.5rem minmax(0, 1fr);
  gap: 1.25rem;
  min-width: 0;
  min-height: 44px;
  padding: 1.5rem 0;
  border-bottom: 1px solid #bdbdb7;
  color: #111111;
  text-decoration: none;
  outline-offset: 4px;
  transition:
    background-color 180ms ease,
    border-color 180ms ease;
}

.project-row__number,
.project-row__type {
  color: #6b6b65;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace;
  font-size: 0.7rem;
  line-height: 1.4;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.project-row__copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-self: center;
}

.project-row__title {
  margin-top: 0.45rem;
  margin-bottom: 0;
  color: #111111;
  font-size: clamp(1.5rem, 4.5vw, 2.25rem);
  font-weight: 500;
  line-height: 1.05;
  letter-spacing: -0.035em;
}

.project-row__focus {
  max-width: 36rem;
  margin: 0.75rem 0 0;
  color: #555550;
  font-size: 1rem;
  line-height: 1.5;
}

.project-row__media {
  grid-column: 1 / -1;
  overflow: hidden;
  background: #e6e5e0;
}

.project-row__media img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 3 / 2;
  object-fit: cover;
  transition: transform 240ms ease;
}

.project-row__arrow {
  position: absolute;
  top: 1.5rem;
  right: 0;
  font-size: 1rem;
  line-height: 1;
  transition: transform 180ms ease;
}

.project-row:hover {
  border-color: #111111;
  background: #efeee9;
}

.project-row:hover .project-row__media img {
  transform: scale(1.01);
}

.project-row:hover .project-row__arrow,
.project-row:focus-visible .project-row__arrow {
  transform: translateX(0.2rem);
}

.project-row:focus-visible {
  outline: 2px solid #111111;
}

@media (prefers-reduced-motion: reduce) {
  .project-row__media img,
  .project-row__arrow {
    transition: none;
  }

  .project-row:hover .project-row__media img,
  .project-row:hover .project-row__arrow,
  .project-row:focus-visible .project-row__arrow {
    transform: none;
  }
}

@media (max-width: 767px) {
  .project-row__copy {
    padding-right: 2rem;
  }
}

@media (min-width: 768px) and (max-width: 1023px) {
  .project-row {
    grid-template-columns: 48px minmax(0, 1fr) 24px;
    gap: 1.5rem;
  }

  .project-row__media {
    grid-column: 2 / -1;
  }

  .project-row__arrow {
    position: static;
    grid-column: 3;
    grid-row: 1;
    justify-self: end;
  }
}

@media (min-width: 1024px) {
  .project-row {
    grid-template-columns:
      48px minmax(240px, 0.8fr) minmax(360px, 1.2fr)
      24px;
    gap: 2rem;
    align-items: center;
    padding: 1.75rem 0;
  }

  .project-row__number {
    align-self: start;
    padding-top: 0.25rem;
  }

  .project-row__media {
    grid-column: 3;
  }

  .project-row__arrow {
    position: static;
    grid-column: 4;
    justify-self: end;
  }
}
</style>
