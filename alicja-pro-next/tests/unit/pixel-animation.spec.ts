import { test, expect } from '@playwright/test'
import { startPixelAnimation } from '../../src/lib/pixel-animation'
import { drawPixelRecord } from '../../src/lib/pixel-record'

function animationEnvironment(reduced = false) {
  let id = 0
  let draws = 0
  let pauses = 0
  let playing = false
  const queue = new Map<number, FrameRequestCallback>()
  const motion = Object.assign(new EventTarget(), { matches: reduced })
  const document = Object.assign(new EventTarget(), { hidden: false })
  const globals = {
    window: { matchMedia: () => motion },
    document,
    requestAnimationFrame: (callback: FrameRequestCallback) => {
      queue.set(++id, callback)
      return id
    },
    cancelAnimationFrame: (request: number) => queue.delete(request),
  }
  const originals = new Map(Object.keys(globals).map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]))
  for (const [key, value] of Object.entries(globals)) {
    Object.defineProperty(globalThis, key, { configurable: true, value })
  }
  const animation = startPixelAnimation(() => draws++, {
    isInteractive: () => playing,
    onPause: () => pauses++,
  })
  return {
    queue, motion, document, animation,
    get draws() { return draws },
    get pauses() { return pauses },
    play() { playing = true; animation.refresh() },
    advance(time: number) {
      const callbacks = [...queue.values()]
      queue.clear()
      callbacks.forEach((callback) => callback(time))
    },
    restore() {
      animation.stop()
      for (const [key, descriptor] of originals) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor)
        else Reflect.deleteProperty(globalThis, key)
      }
    },
  }
}

for (const hz of [30, 60, 120, 144]) {
  test(`simulation advances equally on a ${hz} Hz display`, () => {
    const env = animationEnvironment()
    try {
      for (let tick = 0; tick <= hz; tick++) env.advance(tick * 1000 / hz)
      expect(Math.abs(env.draws - 61)).toBeLessThanOrEqual(1)
    } finally {
      env.restore()
    }
  })
}

test('reduced motion allows an explicit game, visibility pauses it, and stop removes listeners', () => {
  const env = animationEnvironment(true)
  try {
    expect(env.draws).toBe(1)
    expect(env.queue.size).toBe(0)
    env.play()
    env.advance(0)
    env.advance(100)
    expect(env.draws).toBeGreaterThan(2)
    env.document.hidden = true
    env.document.dispatchEvent(new Event('visibilitychange'))
    expect(env.queue.size).toBe(0)
    expect(env.pauses).toBe(1)
    const paused = env.draws
    env.document.hidden = false
    env.document.dispatchEvent(new Event('visibilitychange'))
    expect(env.draws).toBe(paused + 1)
    expect(env.queue.size).toBe(1)
    env.animation.stop()
    const stopped = env.draws
    env.motion.dispatchEvent(new Event('change'))
    env.document.dispatchEvent(new Event('visibilitychange'))
    expect(env.queue.size).toBe(0)
    expect(env.draws).toBe(stopped)
  } finally {
    env.restore()
  }
})

test('changing motion preferences stops a running decorative animation', () => {
  const env = animationEnvironment()
  try {
    expect(env.queue.size).toBe(1)
    env.motion.matches = true
    env.motion.dispatchEvent(new Event('change'))
    expect(env.queue.size).toBe(0)
    env.motion.matches = false
    env.motion.dispatchEvent(new Event('change'))
    expect(env.queue.size).toBe(1)
  } finally {
    env.restore()
  }
})

test('rotating records keep a circular outline and integer pixels', () => {
  const frames: Map<string, string>[] = []
  for (const angle of [0, 0.4, 1.3, 3]) {
    const pixels = new Map<string, string>()
    drawPixelRecord((x, y, w, h, color) => {
      expect(Number.isInteger(x) && Number.isInteger(y)).toBe(true)
      expect([w, h]).toEqual([1, 1])
      expect(Math.hypot(x - 30, y - 30)).toBeLessThanOrEqual(26)
      pixels.set(`${x},${y}`, color)
    }, 30, 30, angle, 26, '#ff0088')
    expect(pixels.get('30,30')).toBe('#080810')
    if (frames.length) expect([...pixels.keys()]).toEqual([...frames[0].keys()])
    frames.push(pixels)
  }
  expect([...frames[0].values()]).not.toEqual([...frames[1].values()])
})
