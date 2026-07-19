<script setup lang="ts">
import type { AnimationItem, BMEnterFrameEvent, LottiePlayer } from 'lottie-web'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  path: {
    type: String,
    required: true,
  },
  loop: {
    type: Boolean,
    default: true,
  },
  autoplay: {
    type: Boolean,
    default: true,
  },
  speed: {
    type: Number,
    default: 1,
  },
  className: {
    type: String,
    default: '',
  },
  color: {
    type: String,
    default: '',
  },
})

const emit = defineEmits<{
  complete: []
  loopComplete: []
  enterFrame: [event: BMEnterFrameEvent]
  ready: []
  error: [error: Error]
}>()

const container = ref<HTMLElement | null>(null)
let animation: AnimationItem | null = null
let playerPromise: Promise<LottiePlayer> | null = null
let motionQuery: MediaQueryList | null = null
let prefersReducedMotion = false
let cancelled = false
let generation = 0

interface RuntimeFailureListeners {
  animation: AnimationItem
  onDataFailed: () => void
  onError: (event: unknown) => void
}

let runtimeFailureListeners: RuntimeFailureListeners | null = null

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error))
}

function toRuntimeError(event: unknown, fallbackMessage: string): Error {
  if (event instanceof Error) {
    return event
  }

  if (typeof event === 'object' && event !== null) {
    const eventRecord = event as Record<string, unknown>
    for (const key of ['error', 'nativeError', 'reason']) {
      if (eventRecord[key] !== undefined) {
        return toError(eventRecord[key])
      }
    }
    return new Error(fallbackMessage)
  }

  return event === undefined ? new Error(fallbackMessage) : toError(event)
}

function getLottiePlayer(): Promise<LottiePlayer> {
  if (!playerPromise) {
    playerPromise = import('lottie-web')
      .then((module) => module.default)
      .catch((error: unknown) => {
        playerPromise = null
        throw toError(error)
      })
  }

  return playerPromise
}

function applyColor() {
  if (!props.color || !container.value) {
    return
  }

  const svgElements = container.value.querySelectorAll(
    'svg path, svg circle, svg ellipse, svg rect, svg polygon',
  )
  svgElements.forEach((element) => {
    if (element instanceof SVGElement) {
      element.setAttribute('stroke', props.color)
    }
  })
}

function onComplete() {
  emit('complete')
}

function onLoopComplete() {
  emit('loopComplete')
}

function onEnterFrame(event: BMEnterFrameEvent) {
  emit('enterFrame', event)
}

function onDOMLoaded() {
  if (prefersReducedMotion) {
    animation?.goToAndStop(0, true)
  }

  applyColor()
  emit('ready')
}

function handleRuntimeFailure(
  failedAnimation: AnimationItem,
  failedGeneration: number,
  error: Error,
) {
  if (
    cancelled ||
    generation !== failedGeneration ||
    animation !== failedAnimation
  ) {
    return
  }

  destroyAnimation()
  emit('error', error)
}

function createRuntimeFailureListeners(
  animationInstance: AnimationItem,
  animationGeneration: number,
  path: string,
): RuntimeFailureListeners {
  function onDataFailed() {
    handleRuntimeFailure(
      animationInstance,
      animationGeneration,
      new Error(`Failed to load Lottie animation data from ${path}`),
    )
  }

  function onError(event: unknown) {
    handleRuntimeFailure(
      animationInstance,
      animationGeneration,
      toRuntimeError(event, `Lottie animation failed for ${path}`),
    )
  }

  return { animation: animationInstance, onDataFailed, onError }
}

function destroyAnimation() {
  if (!animation) {
    return
  }

  if (runtimeFailureListeners?.animation === animation) {
    animation.removeEventListener(
      'data_failed',
      runtimeFailureListeners.onDataFailed,
    )
    animation.removeEventListener('error', runtimeFailureListeners.onError)
    runtimeFailureListeners = null
  }
  animation.removeEventListener('complete', onComplete)
  animation.removeEventListener('loopComplete', onLoopComplete)
  animation.removeEventListener('enterFrame', onEnterFrame)
  animation.removeEventListener('DOMLoaded', onDOMLoaded)
  animation.destroy()
  animation = null
}

function syncMotionPlayback() {
  if (!animation) {
    return
  }

  if (prefersReducedMotion) {
    animation.loop = false
    animation.goToAndStop(0, true)
    return
  }

  animation.loop = props.loop
  if (props.autoplay) {
    animation.play()
  } else {
    animation.pause()
  }
}

function onMotionPreferenceChange(event: MediaQueryListEvent) {
  prefersReducedMotion = event.matches
  syncMotionPlayback()
}

function isCurrentRequest(requestGeneration: number, animationContainer: HTMLElement) {
  return (
    !cancelled &&
    generation === requestGeneration &&
    container.value === animationContainer
  )
}

async function loadAnimation(
  requestGeneration: number,
  animationContainer: HTMLElement,
  path: string,
) {
  try {
    const player = await getLottiePlayer()
    if (!isCurrentRequest(requestGeneration, animationContainer)) {
      return
    }

    animation = player.loadAnimation({
      container: animationContainer,
      renderer: 'svg',
      loop: prefersReducedMotion ? false : props.loop,
      autoplay: prefersReducedMotion ? false : props.autoplay,
      path,
    })
    animation.setSpeed(props.speed)
    animation.addEventListener('complete', onComplete)
    animation.addEventListener('loopComplete', onLoopComplete)
    animation.addEventListener('enterFrame', onEnterFrame)
    animation.addEventListener('DOMLoaded', onDOMLoaded)
    runtimeFailureListeners = createRuntimeFailureListeners(
      animation,
      requestGeneration,
      path,
    )
    animation.addEventListener(
      'data_failed',
      runtimeFailureListeners.onDataFailed,
    )
    animation.addEventListener('error', runtimeFailureListeners.onError)
  } catch (error: unknown) {
    if (!isCurrentRequest(requestGeneration, animationContainer)) {
      return
    }

    destroyAnimation()
    emit('error', toError(error))
  }
}

function recreateAnimation() {
  const animationContainer = container.value
  const path = props.path
  const requestGeneration = ++generation

  destroyAnimation()
  if (!animationContainer || !path || cancelled) {
    return
  }

  void loadAnimation(requestGeneration, animationContainer, path)
}

watch(
  () => props.speed,
  (speed) => {
    animation?.setSpeed(speed)
  },
)

watch(
  () => props.loop,
  (loop) => {
    if (animation) {
      animation.loop = prefersReducedMotion ? false : loop
    }
  },
)

watch(
  () => props.autoplay,
  (autoplay) => {
    if (!animation || prefersReducedMotion) {
      return
    }

    if (autoplay) {
      animation.play()
    } else {
      animation.pause()
    }
  },
)

watch(
  () => props.color,
  (color, previousColor) => {
    if (!color && previousColor) {
      recreateAnimation()
      return
    }

    applyColor()
  },
)

watch(
  () => props.path,
  () => {
    recreateAnimation()
  },
)

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  prefersReducedMotion = motionQuery.matches
  motionQuery.addEventListener('change', onMotionPreferenceChange)
  recreateAnimation()
})

onBeforeUnmount(() => {
  cancelled = true
  generation += 1
  motionQuery?.removeEventListener('change', onMotionPreferenceChange)
  motionQuery = null
  destroyAnimation()
})

defineExpose({
  play: () => {
    if (!prefersReducedMotion) animation?.play()
  },
  pause: () => animation?.pause(),
  stop: () => animation?.stop(),
  setSpeed: (speed: number) => animation?.setSpeed(speed),
  setDirection: (direction: number) => {
    if (direction === 1 || direction === -1) animation?.setDirection(direction)
  },
  goToAndPlay: (frame: number, isFrame: boolean = true) =>
    animation?.goToAndPlay(frame, isFrame),
  goToAndStop: (frame: number, isFrame: boolean = true) =>
    animation?.goToAndStop(frame, isFrame),
  playSegments: (segments: [number, number][], forceFlag: boolean = false) =>
    animation?.playSegments(segments, forceFlag),
  getDuration: (inFrames: boolean = true) => animation?.getDuration(inFrames),
})
</script>

<template>
  <div
    :ref="el => container = el as HTMLElement | null"
    :class="['lottie-container', className]"
    aria-hidden="true"
  ></div>
</template>

<style scoped>
.lottie-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
