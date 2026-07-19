<script setup lang="ts">
import { ref } from 'vue';

import LottieAnimation from '../LottieAnimation.vue';
import { useGsapEntrance } from '../../composables/useGsapEntrance';

const root = ref<HTMLElement | null>(null);

useGsapEntrance(root, '.hero-kicker, .hero-title, .hero-copy, .hero-facts');
</script>

<template>
  <section ref="root" class="home-hero" aria-labelledby="home-hero-title">
    <div class="shell home-hero__inner">
      <div class="home-hero__content">
        <p class="hero-kicker">Senior Product Designer · Taiwan</p>
        <h1 id="home-hero-title" class="hero-title">
          Senior Product Designer working across product strategy, systems, and delivery.
        </h1>
        <p class="hero-copy">
          I work with product owners and developers from product framing through release. Research
          and business constraints guide decisions the team can act on.
        </p>
      </div>

      <dl class="hero-facts">
        <div class="hero-fact">
          <dt>Current focus</dt>
          <dd>SaaS product design</dd>
        </div>
        <div class="hero-fact">
          <dt>Working style</dt>
          <dd>Research to release</dd>
        </div>
        <div class="hero-fact">
          <dt>Also working on</dt>
          <dd>Design systems · DesignOps</dd>
        </div>
      </dl>

      <a class="hero-scroll-cue" href="#selected-projects" aria-label="View selected work">
        <LottieAnimation
          aria-hidden="true"
          path="/animations/arrow-down.json"
          :loop="true"
          :autoplay="true"
          :speed="1"
          color="#0a0a0a"
        />
      </a>
    </div>
  </section>
</template>

<style scoped>
.home-hero {
  border-bottom: 1px solid #d7d7d3;
  background: #f7f6f2;
  color: #111111;
}

.home-hero__inner {
  display: grid;
  gap: clamp(3rem, 7vw, 6rem);
  padding-top: clamp(4.5rem, 10vw, 9rem);
  padding-bottom: clamp(2rem, 5vw, 4rem);
}

.home-hero__content {
  max-width: 76rem;
}

.hero-kicker {
  margin: 0 0 clamp(1.5rem, 3vw, 2.5rem);
  color: #555550;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace;
  font-size: 0.75rem;
  line-height: 1.4;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.hero-title {
  max-width: 18ch;
  margin: 0;
  color: #111111;
  font-size: clamp(2.6rem, 7.2vw, 7rem);
  font-weight: 500;
  line-height: 0.98;
  letter-spacing: -0.055em;
  text-wrap: balance;
}

.hero-copy {
  max-width: 48rem;
  margin: clamp(2rem, 4vw, 3.5rem) 0 0;
  color: #444440;
  font-size: clamp(1rem, 1.5vw, 1.25rem);
  line-height: 1.6;
  text-wrap: pretty;
}

.hero-facts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 0;
  border-top: 1px solid #bdbdb7;
  border-bottom: 1px solid #bdbdb7;
}

.hero-fact {
  min-width: 0;
  padding: 1rem 1.25rem 1.25rem 0;
}

.hero-fact + .hero-fact {
  padding-left: 1.25rem;
  border-left: 1px solid #d7d7d3;
}

.hero-fact dt {
  margin-bottom: 0.45rem;
  color: #6b6b65;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace;
  font-size: 0.68rem;
  line-height: 1.4;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.hero-fact dd {
  margin: 0;
  color: #111111;
  font-size: 0.95rem;
  line-height: 1.4;
}

.hero-scroll-cue {
  display: inline-flex;
  width: 3rem;
  height: 3rem;
  align-items: center;
  justify-content: center;
  justify-self: end;
  color: #111111;
  outline-offset: 4px;
  transition: color 180ms ease;
}

.hero-scroll-cue:hover {
  color: #5a5a55;
}

.hero-scroll-cue:focus-visible {
  outline: 2px solid currentColor;
}

@media (max-width: 767px) {
  .home-hero__inner {
    gap: 2.5rem;
    padding-top: 4rem;
  }

  .hero-title {
    max-width: 100%;
    font-size: clamp(2.4rem, 12.4vw, 4.2rem);
    line-height: 1;
    letter-spacing: -0.045em;
  }

  .hero-facts {
    grid-template-columns: 1fr;
  }

  .hero-fact {
    padding: 0.9rem 0;
  }

  .hero-fact + .hero-fact {
    padding-left: 0;
    border-top: 1px solid #d7d7d3;
    border-left: 0;
  }
}
</style>
