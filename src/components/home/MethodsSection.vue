<script lang="ts">
export interface MethodMaterial {
  id: string
  src: string
  srcset: string
  sizes: string
  width: number
  height: number
  alt: string
  caption: string
}
</script>

<script setup lang="ts">
import type { MethodStage } from '../../content/home'
import Marquee from '../Marquee.vue'

defineProps<{
  stages: readonly MethodStage[]
  materials: readonly MethodMaterial[]
}>()
</script>

<template>
  <section
    class="methods-section"
    aria-labelledby="methods-section-title"
  >
    <div class="methods-section__marquee">
      <Marquee
        :items="['Inspiration', 'Ideation', 'Implementation']"
        :duration="35"
        direction="left"
        separator="→"
        item-class="methods-section__marquee-item"
      />
    </div>

    <div class="shell">
      <header class="methods-section__intro">
        <h2 id="methods-section-title">
          Methods selected for the decision at hand.
        </h2>
        <p class="methods-section__intro-copy">
          I use these tools to make assumptions visible, align the team, and
          decide what to test next. They are a working reference, not a fixed
          process.
        </p>
      </header>

      <nav aria-label="Design method stages">
        <div class="method-stage-track">
          <RouterLink
            v-for="stage in stages"
            :key="stage.number"
            class="method-stage"
            :to="stage.to"
          >
            <span class="method-stage__number">{{ stage.number }}</span>
            <span class="method-stage__label">{{ stage.label }}</span>
            <h3>{{ stage.title }}</h3>
            <p>{{ stage.description }}</p>
            <span class="method-stage__arrow" aria-hidden="true">→</span>
          </RouterLink>
        </div>
      </nav>

      <div class="methods-section__materials">
        <div class="methods-section__materials-header">
          <h3 id="working-materials-title">Working materials</h3>
          <RouterLink class="methods-section__library-link" to="/design-methods">
            <span>{{ 'Browse method library ' }}</span>
            <span aria-hidden="true">→</span>
          </RouterLink>
        </div>

        <div
          class="method-material-track"
          aria-labelledby="working-materials-title"
        >
          <figure
            v-for="material in materials"
            :key="material.id"
            class="method-material"
          >
            <img
              :src="material.src"
              :srcset="material.srcset"
              :sizes="material.sizes"
              :width="material.width"
              :height="material.height"
              :alt="material.alt"
              loading="lazy"
              decoding="async"
            />
            <figcaption>{{ material.caption }}</figcaption>
          </figure>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.methods-section {
  overflow: hidden;
  padding: clamp(4.5rem, 9vw, 8rem) 0;
  border-top: 1px solid #bdbdb7;
  background: #eeeae2;
  color: #111111;
}

.methods-section__marquee {
  margin-bottom: clamp(3.5rem, 7vw, 6.5rem);
  border-top: 1px solid #bdbdb7;
  border-bottom: 1px solid #bdbdb7;
  padding: 0.8rem 0;
}

.methods-section__marquee :deep(.methods-section__marquee-item) {
  color: #111111;
  font-size: clamp(1.5rem, 3.5vw, 3.25rem);
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: -0.035em;
}

.methods-section__intro {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(16rem, 1fr);
  gap: clamp(2rem, 7vw, 7rem);
  align-items: end;
  margin-bottom: clamp(2.5rem, 5vw, 4.5rem);
}

.methods-section__intro h2 {
  max-width: 16ch;
  margin: 0;
  color: #111111;
  font-size: clamp(2.25rem, 5vw, 4.75rem);
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.045em;
  text-wrap: balance;
}

.methods-section__intro-copy {
  max-width: 36rem;
  margin: 0;
  color: #4f4f4a;
  font-size: 1rem;
  line-height: 1.65;
}

.method-stage-track,
.method-material-track {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1px solid #8f8f89;
}

.method-stage {
  position: relative;
  display: grid;
  min-width: 0;
  min-height: 21rem;
  grid-template-rows: auto auto 1fr auto auto;
  padding: 1.5rem clamp(1.25rem, 2.5vw, 2.25rem) 1.75rem 0;
  color: #111111;
  text-decoration: none;
  outline-offset: 4px;
  transition: background-color 180ms ease;
}

.method-stage + .method-stage {
  border-left: 1px solid #b7b7b0;
  padding-left: clamp(1.25rem, 2.5vw, 2.25rem);
}

.method-stage__number,
.method-stage__label,
.method-material figcaption {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
    'Liberation Mono', monospace;
  font-size: 0.72rem;
  line-height: 1.45;
  letter-spacing: 0.06em;
}

.method-stage__number {
  color: #62625d;
}

.method-stage__label {
  margin-top: 3.5rem;
  color: #62625d;
  text-transform: uppercase;
}

.method-stage h3 {
  align-self: end;
  margin: 1rem 0 0;
  color: #111111;
  font-size: clamp(1.4rem, 2.2vw, 1.85rem);
  font-weight: 500;
  line-height: 1.15;
  letter-spacing: -0.025em;
}

.method-stage p {
  max-width: 32ch;
  margin: 1rem 0 0;
  color: #4f4f4a;
  font-size: 1rem;
  line-height: 1.6;
}

.method-stage__arrow {
  margin-top: 2rem;
  font-size: 1rem;
  line-height: 1;
  transition: transform 180ms ease;
}

.method-stage:hover {
  background: #e5e1d9;
}

.method-stage:hover .method-stage__arrow,
.method-stage:focus-visible .method-stage__arrow {
  transform: translateX(0.2rem);
}

.method-stage:focus-visible,
.methods-section__library-link:focus-visible {
  outline: 2px solid #111111;
}

.methods-section__materials {
  margin-top: clamp(4.5rem, 9vw, 8rem);
}

.methods-section__materials-header {
  display: flex;
  gap: 1.5rem;
  align-items: end;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.methods-section__materials-header h3 {
  margin: 0;
  color: #111111;
  font-size: clamp(1.75rem, 3vw, 2.75rem);
  font-weight: 500;
  line-height: 1.05;
  letter-spacing: -0.035em;
}

.methods-section__library-link {
  display: inline-flex;
  min-height: 44px;
  gap: 0.45rem;
  align-items: center;
  flex: 0 0 auto;
  color: #111111;
  font-size: 1rem;
  line-height: 1.4;
  text-underline-offset: 0.25rem;
  outline-offset: 4px;
}

.method-material {
  min-width: 0;
  margin: 0;
  padding: 1.5rem clamp(1.25rem, 2.5vw, 2.25rem) 1.5rem 0;
  border-bottom: 1px solid #b7b7b0;
}

.method-material:nth-child(3n + 2),
.method-material:nth-child(3n + 3) {
  border-left: 1px solid #b7b7b0;
  padding-left: clamp(1.25rem, 2.5vw, 2.25rem);
}

.method-material img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 3 / 2;
  background: #d9d5cd;
  object-fit: cover;
}

.method-material figcaption {
  margin-top: 0.85rem;
  color: #4f4f4a;
}

@media (prefers-reduced-motion: reduce) {
  .method-stage,
  .method-stage__arrow {
    transition: none;
  }

  .method-stage:hover .method-stage__arrow,
  .method-stage:focus-visible .method-stage__arrow {
    transform: none;
  }
}

@media (max-width: 767px) {
  .methods-section__intro {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .methods-section__intro h2 {
    max-width: 100%;
  }

  .methods-section__materials-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .method-stage-track,
  .method-material-track {
    display: flex;
    width: 100%;
    overflow-x: auto;
    overscroll-behavior-inline: contain;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
  }

  .method-stage,
  .method-material {
    width: 82%;
    flex: 0 0 82%;
    scroll-snap-align: start;
  }

  .method-stage {
    min-height: 20rem;
    padding: 1.25rem 1.25rem 1.5rem 0;
  }

  .method-stage + .method-stage {
    border-left: 1px solid #b7b7b0;
    padding-left: 1.25rem;
  }

  .method-material {
    border-bottom: 1px solid #b7b7b0;
    padding: 1.25rem 1.25rem 1.25rem 0;
  }

  .method-material:nth-child(n + 2) {
    border-left: 1px solid #b7b7b0;
    padding-left: 1.25rem;
  }
}
</style>
