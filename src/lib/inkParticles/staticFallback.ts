import { readInkDpr } from './quality'
import { isHeroInkActive, readInkExclusionRects, sampleInkTextTargets, waitForInkFont } from './textTargets'
import { readInkThemeColors } from './theme'

const FALLBACK_COUNT = 1400
const LAYOUT_SETTLE_MS = 800
const RESIZE_DEBOUNCE_MS = 120

export const mountStaticInkFallback = (host: HTMLElement) => {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  host.replaceChildren(canvas)
  host.dataset.inkMode = 'static'
  let disposed = false
  let resizeTimer = 0
  let heroActive = isHeroInkActive()

  const draw = () => {
    if (disposed) {
      return
    }

    const dpr = readInkDpr(1.5)
    const width = Math.max(1, host.clientWidth)
    const height = Math.max(1, host.clientHeight)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)

    const context = canvas.getContext('2d')
    if (!context) {
      return
    }

    context.setTransform(dpr, 0, 0, dpr, 0, 0)
    context.clearRect(0, 0, width, height)

    const colors = readInkThemeColors(isHeroInkActive())
    const targets = sampleInkTextTargets(host, FALLBACK_COUNT)
    const formed = targets.textCount > 0
    context.fillStyle = `rgba(${Math.round(colors.r * 255)}, ${Math.round(colors.g * 255)}, ${Math.round(colors.b * 255)}, ${colors.opacity})`

    const exclusions = formed ? [] : readInkExclusionRects(host)

    for (let index = 0; index < FALLBACK_COUNT; index += 1) {
      const offset = index * 4
      const isMark = (targets.data[offset + 2] ?? 0) >= 0.5
      if (formed && !isMark) {
        continue
      }
      const x = (targets.data[offset] ?? 0) * width
      const y = (targets.data[offset + 1] ?? 0) * height
      if (!formed && exclusions.some((rect) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom)) {
        continue
      }
      context.beginPath()
      context.arc(x, y, formed ? 1.05 : 0.9, 0, Math.PI * 2)
      context.fill()
    }
  }

  const scheduleResize = () => {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      draw()
    }, RESIZE_DEBOUNCE_MS)
  }

  draw()
  void waitForInkFont().then(() => {
    draw()
  })
  const settleTimer = window.setTimeout(() => {
    draw()
  }, LAYOUT_SETTLE_MS)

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
      draw()
    },
    { threshold: [0.35, 0.5, 0.65] },
  )
  const heroSection = document.querySelector('.snap-page-hero')
  if (heroSection) {
    heroObserver.observe(heroSection)
  }

  const themeObserver = new MutationObserver(() => {
    draw()
  })
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })

  window.addEventListener('resize', scheduleResize)
  window.visualViewport?.addEventListener('resize', scheduleResize)

  return () => {
    disposed = true
    window.clearTimeout(settleTimer)
    window.clearTimeout(resizeTimer)
    resizeObserver.disconnect()
    heroObserver.disconnect()
    themeObserver.disconnect()
    window.removeEventListener('resize', scheduleResize)
    window.visualViewport?.removeEventListener('resize', scheduleResize)
    host.replaceChildren()
    delete host.dataset.inkMode
  }
}
