<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  /** Items rendered. If a string is supplied, it's used as a single span. */
  items?: string[]
  /** seconds for one full loop */
  duration?: number
  /** 'left' (default) or 'right' */
  direction?: 'left' | 'right'
  /** how many times to repeat the items inside each track for seamless loop */
  repeat?: number
  /** include a separator dot/arrow between items */
  separator?: string
  /** className applied to each item */
  itemClass?: string
  /** accessible name for the pausable marquee region */
  ariaLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  duration: 30,
  direction: 'left',
  repeat: 4,
  separator: '→',
  items: () => [],
  itemClass: '',
  ariaLabel: 'Animated process stages; focus or hover to pause',
})

const repeatedItems = computed(() => {
  const arr: Array<{ item: string; repetition: number }> = []
  for (let repetition = 0; repetition < props.repeat; repetition++) {
    props.items.forEach((item) => arr.push({ item, repetition }))
  }
  return arr
})

const trackStyle = computed(() => ({
  animationDuration: `${props.duration}s`,
  animationDirection: props.direction === 'right' ? 'reverse' : 'normal',
}))
</script>

<template>
  <div
    class="marquee"
    role="region"
    data-marquee
    tabindex="0"
    :aria-label="ariaLabel"
  >
    <div class="marquee__track" :style="trackStyle" role="list">
      <span
        v-for="({ item, repetition }, i) in repeatedItems"
        :key="`a-${i}`"
        :class="[
          'marquee__item inline-flex items-center px-6 whitespace-nowrap',
          { 'marquee__item--duplicate': repetition > 0 },
          itemClass,
        ]"
        :role="repetition === 0 ? 'listitem' : undefined"
        :aria-hidden="repetition > 0 ? 'true' : undefined"
        :inert="repetition > 0 ? true : undefined"
      >
        <slot :item="item" :index="i">{{ item }}</slot>
        <span v-if="separator" class="ml-6 opacity-40">{{ separator }}</span>
      </span>
    </div>
    <div
      class="marquee__track marquee__track--duplicate"
      :style="trackStyle"
      aria-hidden="true"
      inert
    >
      <span
        v-for="({ item }, i) in repeatedItems"
        :key="`b-${i}`"
        :class="['marquee__item inline-flex items-center px-6 whitespace-nowrap', itemClass]"
      >
        <slot :item="item" :index="i">{{ item }}</slot>
        <span v-if="separator" class="ml-6 opacity-40">{{ separator }}</span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.marquee {
  display: flex;
  width: 100%;
  overflow: hidden;
  mask-image: none;
  -webkit-mask-image: none;
}

.marquee:focus-visible {
  outline: 2px solid currentcolor;
  outline-offset: 4px;
}

.marquee__track {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  min-width: 100%;
  animation: marquee-motion linear infinite;
}

.marquee:hover .marquee__track,
.marquee:focus-within .marquee__track {
  animation-play-state: paused;
}

@keyframes marquee-motion {
  to {
    transform: translateX(-100%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .marquee {
    overflow: visible;
  }

  .marquee__track {
    flex-wrap: wrap;
    flex: 1 1 100%;
    width: 100%;
    min-width: 0;
    animation: none;
    transform: none;
  }

  .marquee__track--duplicate,
  .marquee__item--duplicate {
    display: none;
  }
}
</style>
