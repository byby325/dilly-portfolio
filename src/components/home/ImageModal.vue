<script lang="ts">
let imageModalInstance = 0
</script>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps<{
  open: boolean
  title: string
  images: string[]
}>()

const emit = defineEmits<{
  close: []
}>()

const titleId = `image-viewer-title-${++imageModalInstance}`
const dialog = ref<HTMLElement | null>(null)
const closeButton = ref<HTMLButtonElement | null>(null)
const failedImages = ref(new Set<number>())

let originalFocus: HTMLElement | null = null
let htmlOverflow = ''
let bodyOverflow = ''
let active = false

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

const getFocusableElements = () =>
  Array.from(
    dialog.value?.querySelectorAll<HTMLElement>(focusableSelector) ?? [],
  ).filter((element) => !element.hasAttribute('hidden'))

const onKeydown = (event: KeyboardEvent) => {
  if (!props.open) return

  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
    return
  }

  if (event.key !== 'Tab') return

  const focusable = getFocusableElements()
  if (focusable.length === 0) {
    event.preventDefault()
    dialog.value?.focus()
    return
  }

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const focused = document.activeElement

  if (!dialog.value?.contains(focused)) {
    event.preventDefault()
    ;(event.shiftKey ? last : first).focus()
  } else if (event.shiftKey && focused === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && focused === last) {
    event.preventDefault()
    first.focus()
  }
}

const activate = async () => {
  if (active) return
  active = true
  originalFocus =
    document.activeElement instanceof HTMLElement ? document.activeElement : null
  htmlOverflow = document.documentElement.style.overflow
  bodyOverflow = document.body.style.overflow
  document.documentElement.style.overflow = 'hidden'
  document.body.style.overflow = 'hidden'
  document.addEventListener('keydown', onKeydown)

  await nextTick()
  if (active && props.open) closeButton.value?.focus()
}

const deactivate = () => {
  if (!active) return
  active = false
  document.removeEventListener('keydown', onKeydown)
  document.documentElement.style.overflow = htmlOverflow
  document.body.style.overflow = bodyOverflow

  const focusTarget = originalFocus
  originalFocus = null
  if (focusTarget?.isConnected) focusTarget.focus()
}

const markImageFailed = (index: number) => {
  if (failedImages.value.has(index)) return
  failedImages.value = new Set(failedImages.value).add(index)
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      failedImages.value = new Set()
      void activate()
    } else {
      deactivate()
    }
  },
  { immediate: true },
)

onBeforeUnmount(deactivate)
</script>

<template>
  <Teleport to="body">
    <Transition name="image-viewer">
      <div
        v-if="open"
        class="image-viewer"
        data-modal-backdrop
        @click.self="emit('close')"
      >
        <section
          ref="dialog"
          class="image-viewer__dialog"
          data-modal-content
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          tabindex="-1"
        >
          <header class="image-viewer__header">
            <h2 :id="titleId">{{ title }}</h2>
            <button
              ref="closeButton"
              class="image-viewer__close"
              type="button"
              aria-label="Close image viewer"
              @click="emit('close')"
            >
              <span aria-hidden="true">×</span>
            </button>
          </header>

          <div class="image-viewer__images">
            <figure v-for="(image, index) in images" :key="image">
              <img
                v-if="!failedImages.has(index)"
                :src="image"
                :alt="`${title} screen ${index + 1}`"
                loading="lazy"
                decoding="async"
                @error="markImageFailed(index)"
              />
              <p v-else role="status">
                {{ title }} screen {{ index + 1 }} is unavailable.
              </p>
            </figure>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.image-viewer {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  overflow-y: auto;
  padding: clamp(1rem, 4vw, 3rem);
  background: rgb(17 17 17 / 82%);
}

.image-viewer__dialog {
  width: min(72rem, 100%);
  max-height: calc(100vh - 2rem);
  overflow: auto;
  background: #f7f6f2;
  color: #111111;
  outline: none;
}

.image-viewer__header {
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem clamp(1rem, 3vw, 2rem);
  border-bottom: 1px solid #9e9e97;
  background: #f7f6f2;
}

.image-viewer__header h2 {
  margin: 0;
  color: #111111;
  font-size: clamp(1.25rem, 3vw, 2rem);
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: -0.025em;
}

.image-viewer__close {
  display: inline-grid;
  flex: 0 0 44px;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 1px solid #6b6b65;
  background: transparent;
  color: #111111;
  cursor: pointer;
  place-items: center;
}

.image-viewer__close span {
  font-size: 1.75rem;
  font-weight: 300;
  line-height: 1;
}

.image-viewer__close:hover {
  background: #e6e5e0;
}

.image-viewer__close:focus-visible {
  outline: 2px solid #111111;
  outline-offset: 3px;
}

.image-viewer__images {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1px;
  padding: 1px;
  background: #bdbdb7;
}

.image-viewer__images figure {
  display: grid;
  min-width: 0;
  min-height: 12rem;
  margin: 0;
  background: #ffffff;
  place-items: center;
}

.image-viewer__images img {
  display: block;
  width: 100%;
  max-width: 100%;
  height: auto;
}

.image-viewer__images p {
  margin: 0;
  padding: 2rem;
  color: #555550;
  text-align: center;
}

.image-viewer-enter-active,
.image-viewer-leave-active {
  transition: opacity 180ms ease;
}

.image-viewer-enter-from,
.image-viewer-leave-to {
  opacity: 0;
}

@media (min-width: 768px) {
  .image-viewer__images {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (prefers-reduced-motion: reduce) {
  .image-viewer-enter-active,
  .image-viewer-leave-active {
    transition: none;
  }
}
</style>
