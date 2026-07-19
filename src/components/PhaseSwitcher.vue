<script setup lang="ts">
import { RouterLink } from 'vue-router'

interface Phase {
  step: string
  glyph: string
  name: string
  label: string
  to: string
}

const phases: Phase[] = [
  { step: '01', glyph: '◐', name: 'Inspiration', label: '洞察發現', to: '/design-methods/inspiration' },
  { step: '02', glyph: '◑', name: 'Ideation', label: '創意發想', to: '/design-methods/ideation' },
  { step: '03', glyph: '●', name: 'Implementation', label: '執行實現', to: '/design-methods/implementation' },
]
</script>

<template>
  <nav class="phase-switcher" aria-label="設計思維三階段">
    <RouterLink
      v-for="phase in phases"
      :key="phase.name"
      :to="phase.to"
      class="phase-switcher__item"
      active-class="phase-switcher__item--active"
    >
      <span class="phase-switcher__glyph" aria-hidden="true">{{ phase.glyph }}</span>
      <span class="phase-switcher__text">
        <span class="phase-switcher__name">{{ phase.name }}</span>
        <span class="phase-switcher__label">{{ phase.step }} · {{ phase.label }}</span>
      </span>
    </RouterLink>
  </nav>
</template>

<style scoped>
.phase-switcher {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
  padding: 0.375rem;
  border-radius: 1rem;
  border: 1px solid theme('colors.primary.200');
  background: rgb(255 255 255 / 0.7);
  backdrop-filter: blur(8px);
}

.phase-switcher__item {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.625rem 0.875rem;
  border-radius: 0.75rem;
  color: theme('colors.primary.600');
  transition:
    background-color 0.3s var(--ease-out-expo, cubic-bezier(0.16, 1, 0.3, 1)),
    color 0.3s var(--ease-out-expo, cubic-bezier(0.16, 1, 0.3, 1));
}

.phase-switcher__item:hover {
  background: theme('colors.primary.100');
  color: theme('colors.primary.900');
}

.phase-switcher__item--active {
  background: theme('colors.primary.900');
  color: #fff;
}

.phase-switcher__item--active:hover {
  background: theme('colors.primary.900');
  color: #fff;
}

.phase-switcher__glyph {
  flex-shrink: 0;
  font-size: 1rem;
  line-height: 1;
}

.phase-switcher__text {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.phase-switcher__name {
  font-weight: 600;
  font-size: 0.875rem;
  line-height: 1.2;
  white-space: nowrap;
}

.phase-switcher__label {
  font-size: 0.6875rem;
  opacity: 0.75;
  line-height: 1.3;
  white-space: nowrap;
}

/* Three columns cannot hold "Implementation" on a phone — it overflows its
   box by ~43px at 375px wide. Stack instead of clipping. */
@media (max-width: 640px) {
  .phase-switcher {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.25rem;
  }

  .phase-switcher__item {
    padding: 0.625rem 0.75rem;
  }
}
</style>
