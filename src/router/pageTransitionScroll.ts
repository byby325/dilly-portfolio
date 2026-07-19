export type PageTransitionScrollPosition = {
  el: string
  top?: number
  left?: number
  behavior?: 'auto' | 'instant' | 'smooth'
}

type PendingScroll = {
  fullPath: string
  position: PageTransitionScrollPosition
  resolve: (position: false | PageTransitionScrollPosition) => void
}

let pendingScroll: PendingScroll | null = null

export function cancelPendingPageTransitionScroll() {
  if (!pendingScroll) return false

  const { resolve } = pendingScroll
  pendingScroll = null
  resolve(false)
  return true
}

export function waitForPageTransitionScroll(
  fullPath: string,
  position: PageTransitionScrollPosition,
) {
  cancelPendingPageTransitionScroll()

  return new Promise<false | PageTransitionScrollPosition>((resolve) => {
    pendingScroll = { fullPath, position, resolve }
  })
}

export function completePageTransitionScroll(fullPath: string) {
  if (!pendingScroll || pendingScroll.fullPath !== fullPath) return false

  const { position, resolve } = pendingScroll
  pendingScroll = null
  resolve(position)
  return true
}
