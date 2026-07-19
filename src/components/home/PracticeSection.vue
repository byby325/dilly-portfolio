<script setup lang="ts">
import type { PracticeItem } from '../../content/home';

defineProps<{
  items: readonly PracticeItem[];
}>();
</script>

<template>
  <section id="product-practice" class="practice-section" aria-labelledby="product-practice-title">
    <div class="shell">
      <header class="practice-section__header">
        <p>How I work</p>
        <h2 id="product-practice-title">Product Practice</h2>
      </header>

      <ol class="practice-list">
        <li v-for="item in items" :key="item.number" class="practice-item">
          <span class="practice-item__number">{{ item.number }}</span>
          <h3>{{ item.title }}</h3>
          <p>{{ item.description }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.practice-section {
  padding: clamp(4.5rem, 9vw, 8rem) 0;
  border-top: 1px solid #d7d7d3;
  background: #eeeeea;
  color: #111111;
}

.practice-section__header {
  display: grid;
  gap: 0.75rem;
  margin-bottom: clamp(2rem, 4vw, 3.5rem);
}

.practice-section__header > p {
  margin: 0;
  color: #6b6b65;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace;
  font-size: 0.7rem;
  line-height: 1.4;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.practice-section__header h2 {
  margin: 0;
  color: #111111;
  font-size: clamp(2.25rem, 5vw, 4.75rem);
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.045em;
}

.practice-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  border-top: 1px solid #9e9e97;
  border-bottom: 1px solid #9e9e97;
  list-style: none;
}

.practice-item {
  min-width: 0;
  padding: 1.5rem clamp(1.25rem, 2.5vw, 2.25rem) 2rem 0;
}

.practice-item + .practice-item {
  padding-left: clamp(1.25rem, 2.5vw, 2.25rem);
  border-left: 1px solid #bdbdb7;
}

.practice-item__number {
  color: #6b6b65;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace;
  font-size: 0.7rem;
  line-height: 1.4;
  letter-spacing: 0.06em;
}

.practice-item h3 {
  margin: 2.5rem 0 0;
  color: #111111;
  font-size: clamp(1.35rem, 2.2vw, 1.75rem);
  font-weight: 500;
  line-height: 1.15;
  letter-spacing: -0.025em;
}

.practice-item p {
  max-width: 34ch;
  margin: 1rem 0 0;
  color: #555550;
  font-size: 0.95rem;
  line-height: 1.6;
}

@media (max-width: 767px) {
  .practice-list {
    grid-template-columns: 1fr;
  }

  .practice-item {
    padding: 1.25rem 0 1.5rem;
  }

  .practice-item + .practice-item {
    padding-left: 0;
    border-top: 1px solid #bdbdb7;
    border-left: 0;
  }

  .practice-item h3 {
    margin-top: 1.75rem;
  }
}
</style>
