import type { InkThemeColors } from './types'

const parseHex = (value: string) => {
  const hex = value.trim().replace('#', '')
  if (hex.length !== 6) {
    return null
  }

  const numeric = Number.parseInt(hex, 16)
  if (Number.isNaN(numeric)) {
    return null
  }

  return {
    r: ((numeric >> 16) & 255) / 255,
    g: ((numeric >> 8) & 255) / 255,
    b: (numeric & 255) / 255,
  }
}

export const readInkThemeColors = (heroActive = true): InkThemeColors => {
  const styles = getComputedStyle(document.documentElement)
  const ink = parseHex(styles.getPropertyValue('--ink')) ?? { r: 0.1, g: 0.1, b: 0.09 }
  const dark = document.documentElement.dataset.theme === 'dark'
  const heroOpacity = dark ? 0.28 : 0.22
  const pageOpacity = dark ? 0.18 : 0.16

  return {
    ...ink,
    opacity: heroActive ? heroOpacity : pageOpacity,
  }
}
