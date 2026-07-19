import { gsap } from 'gsap'
import { onMounted, onUnmounted, type Ref } from 'vue'

interface EntranceOptions {
  y?: number
  duration?: number
  stagger?: number
  delay?: number
}

export function useGsapEntrance(
  root: Ref<HTMLElement | null>,
  selector: string,
  options: EntranceOptions = {},
): void {
  let context: ReturnType<typeof gsap.context> | null = null
  let observer: IntersectionObserver | null = null

  onMounted(() => {
    const rootElement = root.value
    if (!rootElement) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    observer = new IntersectionObserver(
      (entries) => {
        if (!observer || !entries.some((entry) => entry.isIntersecting)) return

        const currentRoot = root.value
        if (!currentRoot) return

        context = gsap.context(() => {
          gsap.from(selector, {
            y: options.y ?? 24,
            opacity: 0,
            duration: options.duration ?? 0.7,
            stagger: options.stagger ?? 0.08,
            delay: options.delay ?? 0,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          })
        }, currentRoot)

        observer.disconnect()
        observer = null
      },
      { threshold: 0.15 },
    )

    observer.observe(rootElement)
  })

  onUnmounted(() => {
    observer?.disconnect()
    observer = null
    context?.revert()
    context = null
  })
}
