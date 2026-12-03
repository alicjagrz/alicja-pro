type AnimationOptions = {
  isInteractive?: () => boolean
  onPause?: () => void
}

// Keep the simulation at 60 Hz on both 60 Hz and high-refresh-rate displays.
// Decorative scenes stop for reduced motion and when the tab is hidden.
export function startPixelAnimation(draw: () => void, options: AnimationOptions = {}) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const step = 1000 / 60
  let request = 0
  let previous: number | undefined
  let elapsed = 0
  let stopped = false

  const tick = (now: number) => {
    if (stopped || document.hidden) return
    if (previous === undefined) previous = now
    elapsed += Math.min(now - previous, step * 3)
    previous = now

    while (elapsed >= step) {
      draw()
      elapsed -= step
    }
    request = requestAnimationFrame(tick)
  }

  const refresh = () => {
    cancelAnimationFrame(request)
    previous = undefined
    elapsed = 0
    if (stopped) return
    if (document.hidden) {
      options.onPause?.()
      return
    }
    draw()
    if (!motion.matches || options.isInteractive?.()) {
      request = requestAnimationFrame(tick)
    }
  }

  motion.addEventListener('change', refresh)
  document.addEventListener('visibilitychange', refresh)
  refresh()

  return {
    refresh,
    stop: () => {
      stopped = true
      cancelAnimationFrame(request)
      motion.removeEventListener('change', refresh)
      document.removeEventListener('visibilitychange', refresh)
    },
  }
}
