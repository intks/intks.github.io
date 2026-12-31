import { createProgram, resizeInkCanvas } from './glUtils'
import { cpuParticleVertexShader, particleFragmentShader } from './shaders'
import type { InkEngine, InkPointer, InkQuality, InkTargets, InkThemeColors } from './types'

type CpuParticle = {
  x: number
  y: number
  vx: number
  vy: number
  tx: number
  ty: number
  text: number
  seed: number
}

const hash = (x: number, y: number) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return value - Math.floor(value)
}

const noise = (x: number, y: number) => {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const a = hash(ix, iy)
  const b = hash(ix + 1, iy)
  const c = hash(ix, iy + 1)
  const d = hash(ix + 1, iy + 1)
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy
}

const curl = (x: number, y: number) => {
  const e = 0.045
  return {
    x: noise(x, y + e) - noise(x, y - e),
    y: noise(x - e, y) - noise(x + e, y),
  }
}

export const createCpuInkEngine = (
  canvas: HTMLCanvasElement,
  host: HTMLElement,
  gl: WebGL2RenderingContext,
  quality: InkQuality,
): InkEngine | null => {
  const program = createProgram(gl, cpuParticleVertexShader, particleFragmentShader)
  const vao = gl.createVertexArray()
  const buffer = gl.createBuffer()
  if (!program || !vao || !buffer) {
    return null
  }

  const particleCount = quality.cpuCount
  const particles: CpuParticle[] = Array.from({ length: particleCount }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.02,
    vy: (Math.random() - 0.5) * 0.02,
    tx: Math.random(),
    ty: Math.random(),
    text: 0,
    seed: Math.random(),
  }))
  const packed = new Float32Array(particleCount * 3)

  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, packed.byteLength, gl.DYNAMIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 12, 0)
  gl.enableVertexAttribArray(1)
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 12, 8)
  gl.bindVertexArray(null)

  const uniforms = {
    pointSize: gl.getUniformLocation(program, 'uPointSize'),
    dpr: gl.getUniformLocation(program, 'uDpr'),
    form: gl.getUniformLocation(program, 'uForm'),
    color: gl.getUniformLocation(program, 'uColor'),
    opacity: gl.getUniformLocation(program, 'uOpacity'),
  }

  let theme: InkThemeColors = { r: 0.1, g: 0.1, b: 0.09, opacity: 0.26 }
  let activeCount = particleCount
  let dpr = resizeInkCanvas(canvas, host, quality.dprCap)
  let disposed = false

  const packParticles = () => {
    for (let index = 0; index < particleCount; index += 1) {
      const particle = particles[index]
      const offset = index * 3
      packed[offset] = particle.x
      packed[offset + 1] = particle.y
      packed[offset + 2] = particle.text
    }
  }

  const render = (form: number) => {
    dpr = resizeInkCanvas(canvas, host, quality.dprCap)
    packParticles()
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.useProgram(program)
    gl.uniform1f(uniforms.pointSize, quality.pointSize)
    gl.uniform1f(uniforms.dpr, dpr)
    gl.uniform1f(uniforms.form, form)
    gl.uniform3f(uniforms.color, theme.r, theme.g, theme.b)
    gl.uniform1f(uniforms.opacity, theme.opacity)
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, packed)
    gl.drawArrays(gl.POINTS, 0, activeCount)
    gl.bindVertexArray(null)
  }

  const stepParticle = (
    particle: CpuParticle,
    dt: number,
    time: number,
    pointer: InkPointer,
    form: number,
    aspect: number,
  ) => {
    const flowStrength = 0.085 + (0.012 - 0.085) * form * particle.text
    const flow = curl(particle.x * aspect * 2.4 + time * 0.035, particle.y * 2.4 + particle.seed)
    particle.vx += flow.x * flowStrength * dt * 18
    particle.vy += flow.y * flowStrength * dt * 18

    const dx = (particle.x - pointer.x) * aspect
    const dy = particle.y - pointer.y
    const distSq = dx * dx + dy * dy
    const radius = 0.085
    const influence = Math.exp(-distSq / (radius * radius)) * pointer.active
    const dist = Math.sqrt(distSq) || 1
    const pushX = dx / dist
    const pushY = dy / dist
    particle.vx += pushX * influence * 0.62 * dt * 18
    particle.vy += pushY * influence * 0.62 * dt * 18
    particle.vx += -pushY * influence * 0.22 * dt * 18
    particle.vy += pushX * influence * 0.22 * dt * 18
    particle.vx += pointer.vx * influence * 0.7
    particle.vy += pointer.vy * influence * 0.7

    const attract = form * (particle.text > 0.5 ? 16.5 : 0.28)
    particle.vx += (particle.tx - particle.x) * attract * dt
    particle.vy += (particle.ty - particle.y) * attract * dt

    const damping = 0.9 + (0.78 - 0.9) * form * particle.text
    particle.vx *= damping
    particle.vy *= damping

    if (particle.x < 0.02) particle.vx += 0.18 * dt
    if (particle.x > 0.98) particle.vx -= 0.18 * dt
    if (particle.y < 0.02) particle.vy += 0.18 * dt
    if (particle.y > 0.98) particle.vy -= 0.18 * dt

    const maxSpeed = 0.46 + (0.34 - 0.46) * form * particle.text
    const speed = Math.hypot(particle.vx, particle.vy)
    if (speed > maxSpeed) {
      particle.vx *= maxSpeed / speed
      particle.vy *= maxSpeed / speed
    }

    particle.x = Math.min(0.999, Math.max(0.001, particle.x + particle.vx * dt))
    particle.y = Math.min(0.999, Math.max(0.001, particle.y + particle.vy * dt))
    if (particle.text > 0.5 && form > 0) {
      const settle = form * 0.085
      particle.x += (particle.tx - particle.x) * settle
      particle.y += (particle.ty - particle.y) * settle
    }
  }

  return {
    resize: () => {
      dpr = resizeInkCanvas(canvas, host, quality.dprCap)
    },
    setTheme: (colors) => {
      theme = colors
    },
    setTargets: (targets: InkTargets) => {
      for (let index = 0; index < particleCount; index += 1) {
        const source = Math.min(index, Math.floor(targets.data.length / 4) - 1)
        const offset = Math.max(0, source) * 4
        const particle = particles[index]
        particle.tx = targets.data[offset] ?? particle.tx
        particle.ty = targets.data[offset + 1] ?? particle.ty
        particle.text = targets.data[offset + 2] ?? 0
        particle.seed = targets.data[offset + 3] ?? particle.seed
      }
    },
    setActiveCount: (count) => {
      activeCount = Math.max(180, Math.min(particleCount, Math.floor(count)))
    },
    draw: (dt, time, pointer, form) => {
      if (disposed) {
        return
      }
      const aspect = canvas.width / Math.max(1, canvas.height)
      for (let index = 0; index < activeCount; index += 1) {
        stepParticle(particles[index], dt, time, pointer, form, aspect)
      }
      render(form)
    },
    drawSettled: (form = 1) => {
      if (disposed) {
        return
      }
      for (const particle of particles) {
        particle.x = particle.tx
        particle.y = particle.ty
        particle.vx = 0
        particle.vy = 0
      }
      render(form)
    },
    dispose: () => {
      disposed = true
      if (gl.isContextLost()) {
        return
      }
      gl.deleteProgram(program)
      gl.deleteVertexArray(vao)
      gl.deleteBuffer(buffer)
    },
  }
}
