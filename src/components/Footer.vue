<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { reveal as vReveal } from '../directives/reveal'

const year = new Date().getFullYear()

const links = [
  { label: 'Work', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Experience', to: '/experience' },
  { label: 'Methods', to: '/design-methods' },
]
</script>

<template>
  <footer class="relative isolate overflow-hidden bg-primary-950 text-white">
    <!-- Subtle mono glow -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 -z-10 opacity-60"
      style="
        background:
          radial-gradient(60% 60% at 12% 0%, rgba(255,255,255,0.06), transparent 60%),
          radial-gradient(50% 50% at 100% 100%, rgba(255,255,255,0.04), transparent 60%);
      "
    />

    <div class="shell py-16 md:py-24">
      <div v-reveal class="grid gap-12 md:grid-cols-[minmax(0,2fr)_minmax(12rem,1fr)] md:gap-16">
        <div>
          <p class="footer-contact-heading">
            Speaking invitations, product design consultations, or coffee chats
          </p>
          <div class="mt-8 flex flex-col items-start gap-3 text-primary-200 sm:flex-row sm:gap-6">
            <a
              href="mailto:byby325@gmail.com"
              class="hover:text-white transition-colors"
            >
              byby325@gmail.com
            </a>
            <a
              href="https://www.linkedin.com/in/dilly-chen/"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:text-white transition-colors"
            >
              LinkedIn ↗
            </a>
          </div>
        </div>

        <div>
          <h2 class="text-xs font-semibold tracking-[0.2em] uppercase text-primary-400 mb-4">
            Sitemap
          </h2>
          <ul class="space-y-2.5 text-sm">
            <li v-for="link in links" :key="link.to">
              <RouterLink
                :to="link.to"
                class="text-primary-200 hover:text-white transition-colors"
              >
                {{ link.label }}
              </RouterLink>
            </li>
          </ul>
        </div>
      </div>

      <div class="hairline opacity-40 my-12" />

      <div class="flex flex-col gap-4 text-xs text-primary-400 md:flex-row md:items-center md:justify-between">
        <p>© {{ year }} Dilly Chen.</p>
        <p>
          Taiwan
        </p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer-contact-heading {
  color: white;
  @apply max-w-3xl text-display-lg font-display font-semibold tracking-tight text-balance;
}
</style>
