import { readInkDpr } from './quality'
import { sampleInkTextTargets } from './textTargets'
import { readInkThemeColors } from './theme'

export const mountStaticInkFallback = (host: HTMLElement) => {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  host.replaceChildren(canvas)
  host.dataset.inkMode = 'static'

  const draw = () => {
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

    const colors = readInkThemeColors()
    const targets = sampleInkTextTargets(host, 1400)
    context.fillStyle = `rgba(${Math.round(colors.r * 255)}, ${Math.round(colors.g * 255)}, ${Math.round(colors.b * 255)}, ${colors.opacity})`

    for (let index = 0; index < 1400; index += 1) {
      const offset = index * 4
      if ((targets.data[offset + 2] ?? 0) < 0.5) {
        continue
      }
      const x = (targets.data[offset] ?? 0) * width
      const y = (targets.data[offset + 1] ?? 0) * height
      context.beginPath()
      context.arc(x, y, 1.05, 0, Math.PI * 2)
      context.fill()
    }
  }

  draw()

  const resizeObserver = new ResizeObserver(() => {
    draw()
  })
  resizeObserver.observe(host)

  const themeObserver = new MutationObserver(() => {
    draw()
  })
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })

  return () => {
    resizeObserver.disconnect()
    themeObserver.disconnect()
    host.replaceChildren()
    delete host.dataset.inkMode
  }
}
