import type { InkQuality } from './types'

const readDeviceMemory = () => {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  return typeof memory === 'number' ? memory : 8
}

export const chooseInkQuality = (): InkQuality => {
  const cores = navigator.hardwareConcurrency || 4
  const memory = readDeviceMemory()
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const narrow = window.innerWidth < 768
  const mobile = coarse || narrow
  const constrained = cores <= 4 || memory <= 4

  if (mobile && constrained) {
    return {
      texSize: 40,
      particleCount: 1600,
      cpuCount: 420,
      dprCap: 1.25,
      pointSize: 1.65,
    }
  }

  if (mobile) {
    return {
      texSize: 48,
      particleCount: 2304,
      cpuCount: 560,
      dprCap: 1.5,
      pointSize: 1.75,
    }
  }

  if (constrained) {
    return {
      texSize: 64,
      particleCount: 4096,
      cpuCount: 760,
      dprCap: 1.5,
      pointSize: 1.9,
    }
  }

  return {
    texSize: 80,
    particleCount: 6400,
    cpuCount: 980,
    dprCap: 1.5,
    pointSize: 2.05,
  }
}

export const lowerInkQuality = (quality: InkQuality): InkQuality | null => {
  if (quality.texSize >= 80) {
    return {
      ...quality,
      texSize: 64,
      particleCount: 4096,
      cpuCount: Math.max(360, Math.round(quality.cpuCount * 0.72)),
    }
  }

  if (quality.texSize >= 64) {
    return {
      ...quality,
      texSize: 48,
      particleCount: 2304,
      cpuCount: Math.max(320, Math.round(quality.cpuCount * 0.72)),
    }
  }

  if (quality.texSize >= 48) {
    return {
      ...quality,
      texSize: 40,
      particleCount: 1600,
      cpuCount: Math.max(280, Math.round(quality.cpuCount * 0.75)),
      dprCap: Math.min(quality.dprCap, 1.25),
    }
  }

  if (quality.texSize >= 40) {
    return {
      ...quality,
      texSize: 32,
      particleCount: 1024,
      cpuCount: 280,
      dprCap: Math.min(quality.dprCap, 1.25),
    }
  }

  return null
}

export const readInkDpr = (cap: number) => Math.min(window.devicePixelRatio || 1, cap)
