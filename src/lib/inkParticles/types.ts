export type InkQuality = {
  texSize: number
  particleCount: number
  cpuCount: number
  dprCap: number
  pointSize: number
}

export type InkPointer = {
  x: number
  y: number
  vx: number
  vy: number
  active: number
}

export type InkThemeColors = {
  r: number
  g: number
  b: number
  opacity: number
}

export type InkTargets = {
  data: Float32Array
  textCount: number
}

export type InkEngine = {
  resize: () => void
  setTheme: (colors: InkThemeColors) => void
  setTargets: (targets: InkTargets) => void
  setActiveCount: (count: number) => void
  draw: (dt: number, time: number, pointer: InkPointer, form: number) => void
  drawSettled: (form?: number) => void
  dispose: () => void
}
