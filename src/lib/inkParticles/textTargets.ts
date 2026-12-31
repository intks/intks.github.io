import { profile } from '../../data/profile'
import type { InkTargets } from './types'

const SAMPLE_ALPHA = 72

const readHeroFont = () => {
  const heroName = document.querySelector('.hero-name')
  if (!(heroName instanceof HTMLElement)) {
    return {
      family: '"IBM Plex Sans", "Segoe UI", sans-serif',
      weight: '500',
      size: 72,
    }
  }

  const styles = getComputedStyle(heroName)
  return {
    family: styles.fontFamily || '"IBM Plex Sans", "Segoe UI", sans-serif',
    weight: styles.fontWeight || '500',
    size: Number.parseFloat(styles.fontSize) || 72,
  }
}

const collectInkPixels = (image: ImageData, step: number) => {
  const points: Array<[number, number]> = []
  const { width, height, data } = image

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const alpha = data[(y * width + x) * 4 + 3]
      if (alpha >= SAMPLE_ALPHA) {
        points.push([x, y])
      }
    }
  }

  return points
}

const shuffleInPlace = <T,>(items: T[]) => {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    const current = items[index]
    items[index] = items[swapIndex]
    items[swapIndex] = current
  }
}

export const sampleInkTextTargets = (
  host: HTMLElement,
  particleCount: number,
): InkTargets => {
  const width = Math.max(1, Math.round(host.clientWidth))
  const height = Math.max(1, Math.round(host.clientHeight))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  const data = new Float32Array(particleCount * 4)

  if (!context) {
    fillAmbientTargets(data, particleCount)
    return { data, textCount: 0 }
  }

  const font = readHeroFont()
  let fontSize = Math.min(font.size * 1.16, width * 0.22, height * 0.22)
  context.clearRect(0, 0, width, height)
  context.fillStyle = '#ffffff'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.font = `${font.weight} ${fontSize}px ${font.family}`

  const heroName = host.parentElement?.querySelector('.hero-name')
  let textX = width * 0.5
  let textY = height * 0.5
  let maxTextWidth = Math.max(48, width - 28)

  if (heroName instanceof HTMLElement) {
    const hostRect = host.getBoundingClientRect()
    const range = document.createRange()
    range.selectNodeContents(heroName)
    const textRect = range.getBoundingClientRect()
    const nameRect = textRect.width > 0 ? textRect : heroName.getBoundingClientRect()
    const localLeft = nameRect.left - hostRect.left
    const localRight = nameRect.right - hostRect.left
    textX = localLeft + nameRect.width / 2
    textY = nameRect.top - hostRect.top + nameRect.height / 2
    const sideRoom = Math.max(8, Math.min(localLeft, width - localRight) - 6)
    maxTextWidth = Math.min(maxTextWidth, nameRect.width + sideRoom * 2)
  }

  const measuredWidth = context.measureText(profile.name).width
  const viewportFit = Math.max(48, Math.min(textX - 10, width - 10 - textX) * 2)
  const allowedWidth = Math.min(maxTextWidth, viewportFit)
  if (measuredWidth > allowedWidth) {
    fontSize *= allowedWidth / measuredWidth
    context.font = `${font.weight} ${fontSize}px ${font.family}`
  }

  context.fillText(profile.name, textX, textY)

  const step = Math.max(1, Math.round(Math.min(width, height) / 360))
  const pixels = collectInkPixels(context.getImageData(0, 0, width, height), step)
  shuffleInPlace(pixels)

  const textCount =
    pixels.length === 0 ? 0 : Math.min(particleCount, Math.max(pixels.length, Math.round(particleCount * 0.78)))
  const jitter = 0.7 / Math.max(width, height)

  for (let index = 0; index < particleCount; index += 1) {
    const offset = index * 4

    if (index < textCount) {
      const point = pixels[index % pixels.length]
      data[offset] = point[0] / width + (Math.random() - 0.5) * jitter
      data[offset + 1] = point[1] / height + (Math.random() - 0.5) * jitter
      data[offset + 2] = 1
      data[offset + 3] = Math.random()
      continue
    }

    data[offset] = Math.random()
    data[offset + 1] = Math.random()
    data[offset + 2] = 0
    data[offset + 3] = Math.random()
  }

  return { data, textCount }
}

const fillAmbientTargets = (data: Float32Array, particleCount: number) => {
  for (let index = 0; index < particleCount; index += 1) {
    const offset = index * 4
    data[offset] = Math.random()
    data[offset + 1] = Math.random()
    data[offset + 2] = 0
    data[offset + 3] = Math.random()
  }
}

export const waitForInkFont = async () => {
  if (!document.fonts) {
    return
  }

  try {
    await document.fonts.load('500 72px "IBM Plex Sans"')
    await document.fonts.ready
  } catch {
    // Canvas sampling falls back to the next available family.
  }
}
