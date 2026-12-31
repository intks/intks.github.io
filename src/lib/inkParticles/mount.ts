import { createCpuInkEngine } from './cpuEngine'
import { createGpuInkEngine } from './gpuEngine'
import { chooseInkQuality, lowerInkQuality } from './quality'
import { mountStaticInkFallback } from './staticFallback'
import { isHeroInkActive, sampleInkTextTargets, waitForInkFont } from './textTargets'
import { readInkThemeColors } from './theme'
import type { InkPointer, InkQuality } from './types'

const IDLE_FORM_MS = 2800
const LAYOUT_SETTLE_MS = 800
const RESIZE_DEBOUNCE_MS = 120
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION_QUERY).matches

const createPointerTracker = (host: HTMLElement) => {
  const pointer: InkPointer = { x: 0.5, y: 0.5, vx: 0, vy: 0, active: 0 }
  let lastMotionAt = performance.now()

  const updateFromEvent = (event: PointerEvent) => {
    const rect = host.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) {
      return
    }

    const nextX = (event.clientX - rect.left) / rect.width
    const nextY = (event.clientY - rect.top) / rect.height
    pointer.vx = nextX - pointer.x
    pointer.vy = nextY - pointer.y
    pointer.x = nextX
    pointer.y = nextY

    const inside = nextX >= -0.04 && nextX <= 1.04 && nextY >= -0.04 && nextY <= 1.04
    pointer.active = inside ? 1 : 0
    if (inside) {
      lastMotionAt = performance.now()
    }
  }

  const handlePointerMove = (event: PointerEvent) => {
    updateFromEvent(event)
  }

  const handlePointerDown = (event: PointerEvent) => {
    updateFromEvent(event)
  }

  const handlePointerLeave = () => {
    pointer.active = 0
    pointer.vx = 0
    pointer.vy = 0
  }

  window.addEventListener('pointermove', handlePointerMove, { passive: true })
  window.addEventListener('pointerdown', handlePointerDown, { passive: true })
  window.addEventListener('pointerup', handlePointerMove, { passive: true })
  window.addEventListener('pointercancel', handlePointerLeave, { passive: true })
  document.addEventListener('pointerleave', handlePointerLeave, { passive: true })

  return {
    pointer,
    lastMotionAt: () => lastMotionAt,
    decay: () => {
      pointer.vx *= 0.82
      pointer.vy *= 0.82
    },
    dispose: () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointerup', handlePointerMove)
      window.removeEventListener('pointercancel', handlePointerLeave)
      document.removeEventListener('pointerleave', handlePointerLeave)
    },
  }
}

const createWebglCanvas = (host: HTMLElement) => {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  host.replaceChildren(canvas)
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
  })
  return { canvas, gl }
}

const createEngine = (
  canvas: HTMLCanvasElement,
  host: HTMLElement,
  gl: WebGL2RenderingContext,
  quality: InkQuality,
) => {
  const gpu = createGpuInkEngine(canvas, host, gl, quality)
  if (gpu) {
    host.dataset.inkMode = 'gpu'
    return gpu
  }

  const cpu = createCpuInkEngine(canvas, host, gl, quality)
  if (cpu) {
    host.dataset.inkMode = 'cpu'
    return cpu
  }

  return null
}

const mountAnimatedInk = (host: HTMLElement) => {
  const { canvas, gl } = createWebglCanvas(host)
  if (!gl) {
    return mountStaticInkFallback(host)
  }

  let quality = chooseInkQuality()
  let engine = createEngine(canvas, host, gl, quality)
  if (!engine) {
    return mountStaticInkFallback(host)
  }

  const pointerTracker = createPointerTracker(host)
  let form = 0
  let running = false
  let visible = true
  let frameId = 0
  let lastFrameAt = performance.now()
  let startedAt = lastFrameAt
  let frameEma = 16.7
  let downgrades = 0
  let disposed = false
  let contextLost = false

  const applyTargets = () => {
    if (!engine) {
      return
    }
    const count = host.dataset.inkMode === 'cpu' ? quality.cpuCount : quality.particleCount
    engine.setTargets(sampleInkTextTargets(host, count))
    engine.setTheme(readInkThemeColors(isHeroInkActive()))
  }

  applyTargets()
  void waitForInkFont().then(() => {
    if (!disposed) {
      applyTargets()
    }
  })
  const settleTimer = window.setTimeout(() => {
    if (!disposed) {
      applyTargets()
    }
  }, LAYOUT_SETTLE_MS)

  const stopLoop = () => {
    running = false
    if (frameId) {
      window.cancelAnimationFrame(frameId)
      frameId = 0
    }
  }

  const rebuildEngine = (nextQuality: InkQuality) => {
    engine?.dispose()
    quality = nextQuality
    engine = createEngine(canvas, host, gl, quality)
    if (!engine) {
      return false
    }
    applyTargets()
    return true
  }

  const tick = (now: number) => {
    if (!running || disposed || contextLost || !engine) {
      return
    }

    const rawDt = Math.min(0.033, Math.max(0.008, (now - lastFrameAt) / 1000))
    frameEma = frameEma * 0.92 + (now - lastFrameAt) * 0.08
    lastFrameAt = now

    if (downgrades < 2 && now - startedAt > 2400 && frameEma > 24) {
      const nextQuality = lowerInkQuality(quality)
      if (nextQuality && rebuildEngine(nextQuality)) {
        downgrades += 1
        startedAt = now
        frameEma = 16.7
      }
    }

    const idle = now - pointerTracker.lastMotionAt() > IDLE_FORM_MS
    const targetForm = idle && isHeroInkActive() ? 1 : 0
    form += (targetForm - form) * (targetForm > form ? 0.045 : 0.14)
    pointerTracker.decay()
    engine.draw(rawDt, now / 1000, pointerTracker.pointer, form)
    frameId = window.requestAnimationFrame(tick)
  }

  const startLoop = () => {
    if (running || disposed || contextLost || !visible || document.hidden) {
      return
    }
    running = true
    lastFrameAt = performance.now()
    frameId = window.requestAnimationFrame(tick)
  }

  const syncPlayback = () => {
    if (visible && !document.hidden && !contextLost) {
      startLoop()
      return
    }
    stopLoop()
  }

  let resizeTimer = 0
  let heroActive = isHeroInkActive()

  const scheduleResize = () => {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      engine?.resize()
      applyTargets()
    }, RESIZE_DEBOUNCE_MS)
  }

  const resizeObserver = new ResizeObserver(() => {
    scheduleResize()
  })
  resizeObserver.observe(host)

  const syncHeroSection = () => {
    const nextHeroActive = isHeroInkActive()
    if (nextHeroActive === heroActive) {
      return
    }
    heroActive = nextHeroActive
    applyTargets()
  }

  const heroObserver = new IntersectionObserver(
    () => {
      syncHeroSection()
    },
    { threshold: [0.35, 0.5, 0.65] },
  )
  const heroSection = document.querySelector('.snap-page-hero')
  if (heroSection) {
    heroObserver.observe(heroSection)
  }

  const themeObserver = new MutationObserver(() => {
    engine?.setTheme(readInkThemeColors(isHeroInkActive()))
  })
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })

  const handleVisibility = () => {
    syncPlayback()
  }

  const handleContextLost = (event: Event) => {
    event.preventDefault()
    contextLost = true
    stopLoop()
  }

  const handleContextRestored = () => {
    contextLost = false
    engine = createEngine(canvas, host, gl, quality)
    if (!engine) {
      return
    }
    applyTargets()
    syncPlayback()
  }

  document.addEventListener('visibilitychange', handleVisibility)
  window.addEventListener('resize', scheduleResize)
  window.visualViewport?.addEventListener('resize', scheduleResize)
  canvas.addEventListener('webglcontextlost', handleContextLost)
  canvas.addEventListener('webglcontextrestored', handleContextRestored)

  startLoop()

  return () => {
    disposed = true
    window.clearTimeout(settleTimer)
    window.clearTimeout(resizeTimer)
    stopLoop()
    pointerTracker.dispose()
    resizeObserver.disconnect()
    heroObserver.disconnect()
    themeObserver.disconnect()
    document.removeEventListener('visibilitychange', handleVisibility)
    window.removeEventListener('resize', scheduleResize)
    window.visualViewport?.removeEventListener('resize', scheduleResize)
    canvas.removeEventListener('webglcontextlost', handleContextLost)
    canvas.removeEventListener('webglcontextrestored', handleContextRestored)
    engine?.dispose()
    host.replaceChildren()
    delete host.dataset.inkMode
  }
}

const mountReducedMotionInk = (host: HTMLElement) => {
  const { canvas, gl } = createWebglCanvas(host)
  if (!gl) {
    return mountStaticInkFallback(host)
  }

  const quality = chooseInkQuality()
  const engine = createEngine(canvas, host, gl, quality)
  if (!engine) {
    return mountStaticInkFallback(host)
  }

  host.dataset.inkMode = `${host.dataset.inkMode ?? 'gpu'}-static`

  const drawStatic = () => {
    const count = host.dataset.inkMode?.startsWith('cpu') ? quality.cpuCount : quality.particleCount
    engine.setTargets(sampleInkTextTargets(host, count))
    engine.setTheme(readInkThemeColors(isHeroInkActive()))
    engine.drawSettled(isHeroInkActive() ? 1 : 0)
  }

  drawStatic()
  void waitForInkFont().then(() => {
    drawStatic()
  })
  const settleTimer = window.setTimeout(() => {
    drawStatic()
  }, LAYOUT_SETTLE_MS)

  let resizeTimer = 0
  let heroActive = isHeroInkActive()

  const scheduleResize = () => {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      engine.resize()
      drawStatic()
    }, RESIZE_DEBOUNCE_MS)
  }

  const resizeObserver = new ResizeObserver(() => {
    scheduleResize()
  })
  resizeObserver.observe(host)

  const heroObserver = new IntersectionObserver(
    () => {
      const nextHeroActive = isHeroInkActive()
      if (nextHeroActive === heroActive) {
        return
      }
      heroActive = nextHeroActive
      drawStatic()
    },
    { threshold: [0.35, 0.5, 0.65] },
  )
  const heroSection = document.querySelector('.snap-page-hero')
  if (heroSection) {
    heroObserver.observe(heroSection)
  }

  const themeObserver = new MutationObserver(() => {
    drawStatic()
  })
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })

  window.addEventListener('resize', scheduleResize)
  window.visualViewport?.addEventListener('resize', scheduleResize)

  return () => {
    window.clearTimeout(settleTimer)
    window.clearTimeout(resizeTimer)
    resizeObserver.disconnect()
    heroObserver.disconnect()
    themeObserver.disconnect()
    window.removeEventListener('resize', scheduleResize)
    window.visualViewport?.removeEventListener('resize', scheduleResize)
    engine.dispose()
    host.replaceChildren()
    delete host.dataset.inkMode
  }
}

export const mountInkBackground = (host: HTMLElement) => {
  let disposeCurrent: (() => void) | undefined

  const mountForMotionPreference = () => {
    disposeCurrent?.()
    disposeCurrent = prefersReducedMotion()
      ? mountReducedMotionInk(host)
      : mountAnimatedInk(host)
  }

  mountForMotionPreference()

  const motionQuery = window.matchMedia(REDUCED_MOTION_QUERY)
  const handleMotionChange = () => {
    mountForMotionPreference()
  }
  motionQuery.addEventListener('change', handleMotionChange)

  return () => {
    motionQuery.removeEventListener('change', handleMotionChange)
    disposeCurrent?.()
  }
}
