import type { InkTargets } from './types'

const SAMPLE_ALPHA = 72
const WIDE_BREAKPOINT = 768
const MARK_PADDING = 18
const MIN_DESKTOP_MARK = 72
const MIN_MOBILE_GAP = 58
const MIN_MOBILE_MARK = 36

type Rect = {
  left: number
  top: number
  right: number
  bottom: number
}

type MarkPlacement = {
  x: number
  y: number
  size: number
}

const toLocalRect = (rect: DOMRect, hostRect: DOMRect): Rect | null => {
  if (rect.width <= 0 || rect.height <= 0) {
    return null
  }

  return {
    left: rect.left - hostRect.left,
    top: rect.top - hostRect.top,
    right: rect.right - hostRect.left,
    bottom: rect.bottom - hostRect.top,
  }
}

const readLocalRect = (node: Element | null, hostRect: DOMRect): Rect | null => {
  if (!(node instanceof HTMLElement)) {
    return null
  }

  return toLocalRect(node.getBoundingClientRect(), hostRect)
}

const readTextRect = (node: Element | null, hostRect: DOMRect): Rect | null => {
  if (!(node instanceof HTMLElement)) {
    return null
  }

  const range = document.createRange()
  range.selectNodeContents(node)
  const textRect = toLocalRect(range.getBoundingClientRect(), hostRect)
  return textRect ?? readLocalRect(node, hostRect)
}

const unionRects = (rects: Array<Rect | null>): Rect | null => {
  const valid = rects.filter((rect): rect is Rect => rect !== null)
  if (valid.length === 0) {
    return null
  }

  return valid.reduce((union, rect) => ({
    left: Math.min(union.left, rect.left),
    top: Math.min(union.top, rect.top),
    right: Math.max(union.right, rect.right),
    bottom: Math.max(union.bottom, rect.bottom),
  }))
}

const expandRect = (rect: Rect, padding: number): Rect => ({
  left: rect.left - padding,
  top: rect.top - padding,
  right: rect.right + padding,
  bottom: rect.bottom + padding,
})

const overlaps = (a: Rect, b: Rect) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top

const markBox = (placement: MarkPlacement): Rect => ({
  left: placement.x - placement.size / 2,
  top: placement.y - placement.size / 2,
  right: placement.x + placement.size / 2,
  bottom: placement.y + placement.size / 2,
})

export const isHeroInkActive = () => {
  const hero = document.querySelector('.snap-page-hero')
  if (!(hero instanceof HTMLElement)) {
    return false
  }

  const rect = hero.getBoundingClientRect()
  const midpoint = window.innerHeight * 0.5
  return rect.top < midpoint && rect.bottom > midpoint
}

const collectVisibleContentRects = (hostRect: DOMRect) => {
  const sections = Array.from(document.querySelectorAll('.snap-page'))
  return sections
    .filter((section): section is HTMLElement => section instanceof HTMLElement)
    .filter((section) => {
      const rect = section.getBoundingClientRect()
      return rect.bottom > 0 && rect.top < window.innerHeight
    })
    .map((section) => readLocalRect(section.querySelector('.site-shell'), hostRect))
}

const collectHeroExclusions = (hostRect: DOMRect) => {
  const hero = document.querySelector('.snap-page-hero')
  const kicker = hero?.querySelector('.hero-kicker') ?? null
  const name = hero?.querySelector('.hero-name') ?? null
  const lead = hero?.querySelector('.hero-lead') ?? null
  const textGlyphs = unionRects([
    readTextRect(kicker, hostRect),
    readTextRect(name, hostRect),
    readTextRect(lead, hostRect),
  ])
  const textElements = unionRects([
    readLocalRect(kicker, hostRect),
    readLocalRect(name, hostRect),
    readLocalRect(lead, hostRect),
  ])
  const textBlock =
    textGlyphs && textElements
      ? {
          left: textGlyphs.left,
          top: Math.min(textGlyphs.top, textElements.top),
          right: textGlyphs.right,
          bottom: Math.max(textGlyphs.bottom, textElements.bottom),
        }
      : (textGlyphs ?? textElements)
  const scrollCue = readLocalRect(hero?.querySelector('.scroll-cue') ?? null, hostRect)
  const pageIndicator = readLocalRect(document.querySelector('.page-indicator'), hostRect)
  const navDock = readLocalRect(document.querySelector('.nav-dock'), hostRect)

  return {
    textBlock,
    scrollCue,
    pageIndicator,
    navDock,
    exclusions: [textBlock, scrollCue, pageIndicator, navDock]
      .filter((rect): rect is Rect => rect !== null)
      .map((rect) => expandRect(rect, MARK_PADDING)),
    ambientExclusions: [textElements ?? textBlock, scrollCue, pageIndicator, navDock]
      .filter((rect): rect is Rect => rect !== null)
      .map((rect) => expandRect(rect, MARK_PADDING)),
  }
}

const collectPageChromeExclusions = (hostRect: DOMRect) => {
  const pageIndicator = readLocalRect(document.querySelector('.page-indicator'), hostRect)
  const navDock = readLocalRect(document.querySelector('.nav-dock'), hostRect)

  return [pageIndicator, navDock]
    .filter((rect): rect is Rect => rect !== null)
    .map((rect) => expandRect(rect, MARK_PADDING))
}

const collectPageContentRects = (hostRect: DOMRect) =>
  collectVisibleContentRects(hostRect)
    .filter((rect): rect is Rect => rect !== null)
    .map((rect) => expandRect(rect, 10))

export const readInkExclusionRects = (host: HTMLElement) => {
  const hostRect = host.getBoundingClientRect()
  if (!isHeroInkActive()) {
    return collectPageChromeExclusions(hostRect)
  }
  return collectHeroExclusions(hostRect).ambientExclusions
}

const chooseDesktopPlacement = (
  width: number,
  height: number,
  textBlock: Rect | null,
  pageIndicator: Rect | null,
  scrollCue: Rect | null,
): MarkPlacement | null => {
  const leftBound = (textBlock?.right ?? width * 0.42) + 28
  const rightBound = (pageIndicator?.left ?? width - 28) - 20
  const topBound = 88
  const bottomBound = (scrollCue?.top ?? height - 36) - 20
  const availableWidth = rightBound - leftBound
  const availableHeight = bottomBound - topBound
  const size = Math.min(availableWidth * 0.62, availableHeight * 0.46, 210)

  if (size < MIN_DESKTOP_MARK || availableWidth < MIN_DESKTOP_MARK) {
    return null
  }

  return {
    x: leftBound + availableWidth / 2,
    y: Math.min(Math.max(height / 2, topBound + size / 2), bottomBound - size / 2),
    size,
  }
}

const chooseMobilePlacement = (
  width: number,
  textBlock: Rect | null,
  navDock: Rect | null,
): MarkPlacement | null => {
  const gapTop = (navDock?.bottom ?? 56) + 10
  const gapBottom = (textBlock?.top ?? 180) - 12
  const gap = gapBottom - gapTop

  if (gap < MIN_MOBILE_GAP) {
    return null
  }

  const size = Math.min(gap - 8, width * 0.22, 78)
  if (size < MIN_MOBILE_MARK) {
    return null
  }

  return {
    x: width / 2,
    y: gapTop + gap / 2,
    size,
  }
}

const drawRoundedRect = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) => {
  const corner = Math.min(radius, width / 2, height / 2)
  context.beginPath()
  context.moveTo(x + corner, y)
  context.arcTo(x + width, y, x + width, y + height, corner)
  context.arcTo(x + width, y + height, x, y + height, corner)
  context.arcTo(x, y + height, x, y, corner)
  context.arcTo(x, y, x + width, y, corner)
  context.closePath()
  context.fill()
}

const drawLogoMark = (
  context: CanvasRenderingContext2D,
  placement: MarkPlacement,
) => {
  const markWidth = 10.35
  const markHeight = 16
  const scale = placement.size / markHeight
  const originX = placement.x - (markWidth * scale) / 2
  const originY = placement.y - placement.size / 2
  const mapX = (value: number) => originX + (value - 11.75) * scale
  const mapY = (value: number) => originY + (value - 8) * scale

  context.fillStyle = '#ffffff'
  context.beginPath()
  context.arc(mapX(14), mapY(10.25), 2.25 * scale, 0, Math.PI * 2)
  context.fill()
  drawRoundedRect(context, mapX(12), mapY(14.75), 4 * scale, 9.25 * scale, 2 * scale)
  context.beginPath()
  context.arc(mapX(20.25), mapY(22), 1.85 * scale, 0, Math.PI * 2)
  context.fill()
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

const fillAmbientTargets = (
  data: Float32Array,
  particleCount: number,
  width: number,
  height: number,
  exclusions: Rect[],
  sparseRects: Rect[] = [],
) => {
  for (let index = 0; index < particleCount; index += 1) {
    const offset = index * 4
    let x = Math.random() * width
    let y = Math.random() * height

    for (let attempt = 0; attempt < 8; attempt += 1) {
      const blocked = pointHitsExclusion(x, y, exclusions)
      const sparseHit = pointHitsExclusion(x, y, sparseRects) && Math.random() > 0.38
      if (!blocked && !sparseHit) {
        break
      }
      x = Math.random() * width
      y = Math.random() * height
    }

    data[offset] = x / width
    data[offset + 1] = y / height
    data[offset + 2] = 0
    data[offset + 3] = Math.random()
  }
}

const pointHitsExclusion = (x: number, y: number, exclusions: Rect[]) =>
  exclusions.some(
    (rect) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom,
  )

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
    fillAmbientTargets(data, particleCount, width, height, [])
    return { data, textCount: 0 }
  }

  const hostRect = host.getBoundingClientRect()
  if (!isHeroInkActive()) {
    fillAmbientTargets(
      data,
      particleCount,
      width,
      height,
      collectPageChromeExclusions(hostRect),
      collectPageContentRects(hostRect),
    )
    return { data, textCount: 0 }
  }

  const layout = collectHeroExclusions(hostRect)
  const placement =
    width >= WIDE_BREAKPOINT
      ? chooseDesktopPlacement(width, height, layout.textBlock, layout.pageIndicator, layout.scrollCue)
      : chooseMobilePlacement(width, layout.textBlock, layout.navDock)

  if (!placement || layout.exclusions.some((rect) => overlaps(markBox(placement), rect))) {
    fillAmbientTargets(data, particleCount, width, height, layout.ambientExclusions)
    return { data, textCount: 0 }
  }

  context.clearRect(0, 0, width, height)
  drawLogoMark(context, placement)

  const step = Math.max(1, Math.round(placement.size / 90))
  const pixels = collectInkPixels(context.getImageData(0, 0, width, height), step).filter(
    ([x, y]) => !pointHitsExclusion(x, y, layout.exclusions),
  )
  shuffleInPlace(pixels)

  if (pixels.length < 24) {
    fillAmbientTargets(data, particleCount, width, height, layout.ambientExclusions)
    return { data, textCount: 0 }
  }

  const textCount = Math.min(particleCount, Math.max(pixels.length, Math.round(particleCount * 0.72)))
  const jitter = 0.45 / Math.max(width, height)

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

    let ambientX = Math.random() * width
    let ambientY = Math.random() * height
    for (let attempt = 0; attempt < 8; attempt += 1) {
      if (!pointHitsExclusion(ambientX, ambientY, layout.ambientExclusions)) {
        break
      }
      ambientX = Math.random() * width
      ambientY = Math.random() * height
    }

    data[offset] = ambientX / width
    data[offset + 1] = ambientY / height
    data[offset + 2] = 0
    data[offset + 3] = Math.random()
  }

  return { data, textCount }
}

export const waitForInkFont = async () => {
  if (!document.fonts) {
    return
  }

  try {
    await document.fonts.ready
  } catch {
    // Layout can still be measured with the fallback face.
  }
}
