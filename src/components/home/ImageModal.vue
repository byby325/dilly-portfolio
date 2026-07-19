<script lang="ts">
let imageModalInstance = 0

interface ModalOwner {
  focus: () => void
  keydown: (event: KeyboardEvent) => void
}

const modalStack: ModalOwner[] = []
let baseFocus: HTMLElement | null = null
let baseHtmlOverflow = ''
let baseBodyOverflow = ''

const onModalStackKeydown = (event: KeyboardEvent) => {
  modalStack[modalStack.length - 1]?.keydown(event)
}

const acquireModal = (owner: ModalOwner) => {
  if (modalStack.includes(owner)) return
  if (modalStack.length === 0) {
    baseFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    baseHtmlOverflow = document.documentElement.style.overflow
    baseBodyOverflow = document.body.style.overflow
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onModalStackKeydown)
  }
  modalStack.push(owner)
}

const releaseModal = (owner: ModalOwner) => {
  const index = modalStack.indexOf(owner)
  if (index === -1) return
  const wasTop = index === modalStack.length - 1
  modalStack.splice(index, 1)

  if (modalStack.length > 0) {
    if (wasTop) modalStack[modalStack.length - 1]?.focus()
    return
  }

  document.removeEventListener('keydown', onModalStackKeydown)
  document.documentElement.style.overflow = baseHtmlOverflow
  document.body.style.overflow = baseBodyOverflow
  const focusTarget = baseFocus
  baseFocus = null
  if (focusTarget?.isConnected) focusTarget.focus()
}

const focusModalIfTop = (owner: ModalOwner) => {
  if (modalStack[modalStack.length - 1] === owner) owner.focus()
}
</script>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps<{
  open: boolean
  title: string
  images: Array<
    | string
    | {
        id: string
        src: string
        srcset?: string
        sizes?: string
        width?: number
        height?: number
      }
  >
}>()

const emit = defineEmits<{
  close: []
}>()

const titleId = `image-viewer-title-${++imageModalInstance}`
const dialog = ref<HTMLElement | null>(null)
const closeButton = ref<HTMLButtonElement | null>(null)
const failedImages = ref(new Set<string>())
let active = false

const imageKey = (image: (typeof props.images)[number]) =>
  typeof image === 'string' ? image : `${image.id}:${image.src}`
const imageSource = (image: (typeof props.images)[number]) =>
  typeof image === 'string' ? image : image.src
const imageSrcset = (image: (typeof props.images)[number]) =>
  typeof image === 'string' ? undefined : image.srcset
const imageSizes = (image: (typeof props.images)[number]) =>
  typeof image === 'string' ? undefined : image.sizes
const imageWidth = (image: (typeof props.images)[number]) =>
  typeof image === 'string' ? undefined : image.width
const imageHeight = (image: (typeof props.images)[number]) =>
  typeof image === 'string' ? undefined : image.height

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

const focusModal = () => {
  const target = closeButton.value ?? dialog.value
  target?.focus()
}

const owner: ModalOwner = {
  focus: focusModal,
  keydown: onKeydown,
}

const activate = async () => {
  if (active) return
  active = true
  acquireModal(owner)
  await nextTick()
  if (active && props.open) focusModalIfTop(owner)
}

const deactivate = () => {
  if (!active) return
  active = false
  releaseModal(owner)
}

const markImageFailed = (image: (typeof props.images)[number]) => {
  const key = imageKey(image)
  if (failedImages.value.has(key)) return
  failedImages.value = new Set(failedImages.value).add(key)
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      void activate()
    } else {
      deactivate()
    }
  },
  { immediate: true },
)

watch(
  () => props.images.map(imageKey),
  (keys) => {
    const currentKeys = new Set(keys)
    failedImages.value = new Set(
      [...failedImages.value].filter((key) => currentKeys.has(key)),
    )
  },
)

onBeforeUnmount(deactivate)
</script>

<template>
  <Teleport to="body">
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
          <figure v-for="(image, index) in images" :key="imageKey(image)">
            <img
              v-if="!failedImages.has(imageKey(image))"
              :src="imageSource(image)"
              :srcset="imageSrcset(image)"
              :sizes="imageSizes(image)"
              :width="imageWidth(image)"
              :height="imageHeight(image)"
              :alt="`${title} screen ${index + 1}`"
              loading="lazy"
              decoding="async"
              @error="markImageFailed(image)"
            />
            <p v-else role="status">
              {{ title }} screen {{ index + 1 }} is unavailable.
            </p>
          </figure>
        </div>
      </section>
    </div>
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

@media (min-width: 768px) {
  .image-viewer__images {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

</style>
