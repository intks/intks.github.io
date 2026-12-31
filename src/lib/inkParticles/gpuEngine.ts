import {
  canUseFloatTargets,
  createFloatTexture,
  createFullscreenQuad,
  createProgram,
  resizeInkCanvas,
} from './glUtils'
import {
  fullscreenVertexShader,
  particleFragmentShader,
  particleVertexShader,
  positionFragmentShader,
  velocityFragmentShader,
} from './shaders'
import type { InkEngine, InkPointer, InkQuality, InkTargets, InkThemeColors } from './types'

type PingPong = {
  textures: [WebGLTexture, WebGLTexture]
  readIndex: number
}

const createPingPong = (
  gl: WebGL2RenderingContext,
  size: number,
  data: Float32Array,
): PingPong | null => {
  const first = createFloatTexture(gl, size, data)
  const second = createFloatTexture(gl, size, data)
  if (!first || !second) {
    if (first) {
      gl.deleteTexture(first)
    }
    if (second) {
      gl.deleteTexture(second)
    }
    return null
  }

  return { textures: [first, second], readIndex: 0 }
}

const readTexture = (pair: PingPong) => pair.textures[pair.readIndex]
const writeTexture = (pair: PingPong) => pair.textures[1 - pair.readIndex]
const swapPair = (pair: PingPong) => {
  pair.readIndex = 1 - pair.readIndex
}

const seedParticleState = (particleCount: number) => {
  const positions = new Float32Array(particleCount * 4)
  const velocities = new Float32Array(particleCount * 4)

  for (let index = 0; index < particleCount; index += 1) {
    const offset = index * 4
    positions[offset] = Math.random()
    positions[offset + 1] = Math.random()
    positions[offset + 2] = 0
    positions[offset + 3] = Math.random()
    velocities[offset] = (Math.random() - 0.5) * 0.02
    velocities[offset + 1] = (Math.random() - 0.5) * 0.02
  }

  return { positions, velocities }
}

const releasePartial = (
  gl: WebGL2RenderingContext,
  resources: {
    programs: Array<WebGLProgram | null>
    textures: Array<WebGLTexture | null>
    buffers: Array<WebGLBuffer | null>
    vaos: Array<WebGLVertexArrayObject | null>
    framebuffers: Array<WebGLFramebuffer | null>
  },
) => {
  resources.programs.forEach((program) => {
    if (program) {
      gl.deleteProgram(program)
    }
  })
  resources.textures.forEach((texture) => {
    if (texture) {
      gl.deleteTexture(texture)
    }
  })
  resources.buffers.forEach((buffer) => {
    if (buffer) {
      gl.deleteBuffer(buffer)
    }
  })
  resources.vaos.forEach((vao) => {
    if (vao) {
      gl.deleteVertexArray(vao)
    }
  })
  resources.framebuffers.forEach((framebuffer) => {
    if (framebuffer) {
      gl.deleteFramebuffer(framebuffer)
    }
  })
}

export const createGpuInkEngine = (
  canvas: HTMLCanvasElement,
  host: HTMLElement,
  gl: WebGL2RenderingContext,
  quality: InkQuality,
): InkEngine | null => {
  if (!canUseFloatTargets(gl)) {
    return null
  }

  const velocityProgram = createProgram(gl, fullscreenVertexShader, velocityFragmentShader)
  const positionProgram = createProgram(gl, fullscreenVertexShader, positionFragmentShader)
  const particleProgram = createProgram(gl, particleVertexShader, particleFragmentShader)
  const quad = createFullscreenQuad(gl)
  const particleVao = gl.createVertexArray()
  const framebuffer = gl.createFramebuffer()

  if (!velocityProgram || !positionProgram || !particleProgram || !quad || !particleVao || !framebuffer) {
    releasePartial(gl, {
      programs: [velocityProgram, positionProgram, particleProgram],
      textures: [],
      buffers: [quad?.buffer ?? null],
      vaos: [quad?.vao ?? null, particleVao],
      framebuffers: [framebuffer],
    })
    return null
  }

  const size = quality.texSize
  const particleCount = quality.particleCount
  const seeded = seedParticleState(particleCount)
  const positions = createPingPong(gl, size, seeded.positions)
  const velocities = createPingPong(gl, size, seeded.velocities)
  const targetTexture = createFloatTexture(gl, size, new Float32Array(particleCount * 4))

  if (!positions || !velocities || !targetTexture) {
    releasePartial(gl, {
      programs: [velocityProgram, positionProgram, particleProgram],
      textures: [
        positions?.textures[0] ?? null,
        positions?.textures[1] ?? null,
        velocities?.textures[0] ?? null,
        velocities?.textures[1] ?? null,
        targetTexture,
      ],
      buffers: [quad.buffer],
      vaos: [quad.vao, particleVao],
      framebuffers: [framebuffer],
    })
    return null
  }

  let theme: InkThemeColors = { r: 0.1, g: 0.1, b: 0.09, opacity: 0.26 }
  let activeCount = particleCount
  let dpr = resizeInkCanvas(canvas, host, quality.dprCap)
  let disposed = false
  let lastTargets: Float32Array = new Float32Array(particleCount * 4)

  const velocityUniforms = {
    position: gl.getUniformLocation(velocityProgram, 'uPosition'),
    velocity: gl.getUniformLocation(velocityProgram, 'uVelocity'),
    target: gl.getUniformLocation(velocityProgram, 'uTarget'),
    pointer: gl.getUniformLocation(velocityProgram, 'uPointer'),
    pointerVel: gl.getUniformLocation(velocityProgram, 'uPointerVel'),
    pointerActive: gl.getUniformLocation(velocityProgram, 'uPointerActive'),
    form: gl.getUniformLocation(velocityProgram, 'uForm'),
    time: gl.getUniformLocation(velocityProgram, 'uTime'),
    dt: gl.getUniformLocation(velocityProgram, 'uDt'),
    aspect: gl.getUniformLocation(velocityProgram, 'uAspect'),
  }

  const positionUniforms = {
    position: gl.getUniformLocation(positionProgram, 'uPosition'),
    velocity: gl.getUniformLocation(positionProgram, 'uVelocity'),
    target: gl.getUniformLocation(positionProgram, 'uTarget'),
    dt: gl.getUniformLocation(positionProgram, 'uDt'),
    form: gl.getUniformLocation(positionProgram, 'uForm'),
  }

  const particleUniforms = {
    position: gl.getUniformLocation(particleProgram, 'uPosition'),
    target: gl.getUniformLocation(particleProgram, 'uTarget'),
    texSize: gl.getUniformLocation(particleProgram, 'uTexSize'),
    pointSize: gl.getUniformLocation(particleProgram, 'uPointSize'),
    dpr: gl.getUniformLocation(particleProgram, 'uDpr'),
    form: gl.getUniformLocation(particleProgram, 'uForm'),
    activeCount: gl.getUniformLocation(particleProgram, 'uActiveCount'),
    color: gl.getUniformLocation(particleProgram, 'uColor'),
    opacity: gl.getUniformLocation(particleProgram, 'uOpacity'),
  }

  const bindTarget = (texture: WebGLTexture) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    gl.viewport(0, 0, size, size)
  }

  const drawQuad = () => {
    gl.bindVertexArray(quad.vao)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  const uploadTexture = (texture: WebGLTexture, data: Float32Array) => {
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, size, size, gl.RGBA, gl.FLOAT, data)
  }

  const renderParticles = (form: number) => {
    dpr = resizeInkCanvas(canvas, host, quality.dprCap)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.useProgram(particleProgram)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, readTexture(positions))
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, targetTexture)
    gl.uniform1i(particleUniforms.position, 0)
    gl.uniform1i(particleUniforms.target, 1)
    gl.uniform1f(particleUniforms.texSize, size)
    gl.uniform1f(particleUniforms.pointSize, quality.pointSize)
    gl.uniform1f(particleUniforms.dpr, dpr)
    gl.uniform1f(particleUniforms.form, form)
    gl.uniform1f(particleUniforms.activeCount, activeCount)
    gl.uniform3f(particleUniforms.color, theme.r, theme.g, theme.b)
    gl.uniform1f(particleUniforms.opacity, theme.opacity)
    gl.bindVertexArray(particleVao)
    gl.drawArrays(gl.POINTS, 0, activeCount)
    gl.bindVertexArray(null)
  }

  const simulate = (dt: number, time: number, pointer: InkPointer, form: number) => {
    const aspect = canvas.width / Math.max(1, canvas.height)

    gl.disable(gl.BLEND)
    gl.useProgram(velocityProgram)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, readTexture(positions))
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, readTexture(velocities))
    gl.activeTexture(gl.TEXTURE2)
    gl.bindTexture(gl.TEXTURE_2D, targetTexture)
    gl.uniform1i(velocityUniforms.position, 0)
    gl.uniform1i(velocityUniforms.velocity, 1)
    gl.uniform1i(velocityUniforms.target, 2)
    gl.uniform2f(velocityUniforms.pointer, pointer.x, pointer.y)
    gl.uniform2f(velocityUniforms.pointerVel, pointer.vx, pointer.vy)
    gl.uniform1f(velocityUniforms.pointerActive, pointer.active)
    gl.uniform1f(velocityUniforms.form, form)
    gl.uniform1f(velocityUniforms.time, time)
    gl.uniform1f(velocityUniforms.dt, dt)
    gl.uniform1f(velocityUniforms.aspect, aspect)
    bindTarget(writeTexture(velocities))
    drawQuad()
    swapPair(velocities)

    gl.useProgram(positionProgram)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, readTexture(positions))
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, readTexture(velocities))
    gl.activeTexture(gl.TEXTURE2)
    gl.bindTexture(gl.TEXTURE_2D, targetTexture)
    gl.uniform1i(positionUniforms.position, 0)
    gl.uniform1i(positionUniforms.velocity, 1)
    gl.uniform1i(positionUniforms.target, 2)
    gl.uniform1f(positionUniforms.dt, dt)
    gl.uniform1f(positionUniforms.form, form)
    bindTarget(writeTexture(positions))
    drawQuad()
    swapPair(positions)
  }

  return {
    resize: () => {
      dpr = resizeInkCanvas(canvas, host, quality.dprCap)
    },
    setTheme: (colors) => {
      theme = colors
    },
    setTargets: (targets: InkTargets) => {
      lastTargets = new Float32Array(targets.data)
      uploadTexture(targetTexture, targets.data)
    },
    setActiveCount: (count) => {
      activeCount = Math.max(256, Math.min(particleCount, Math.floor(count)))
    },
    draw: (dt, time, pointer, form) => {
      if (disposed || gl.isContextLost()) {
        return
      }
      simulate(dt, time, pointer, form)
      renderParticles(form)
    },
    drawSettled: (form = 1) => {
      if (disposed || gl.isContextLost()) {
        return
      }

      const settled = new Float32Array(particleCount * 4)
      for (let index = 0; index < particleCount; index += 1) {
        const offset = index * 4
        settled[offset] = lastTargets[offset] ?? 0.5
        settled[offset + 1] = lastTargets[offset + 1] ?? 0.5
        settled[offset + 2] = lastTargets[offset + 2] ?? 0
        settled[offset + 3] = lastTargets[offset + 3] ?? 0
      }

      uploadTexture(positions.textures[0], settled)
      uploadTexture(positions.textures[1], settled)
      positions.readIndex = 0
      renderParticles(form)
    },
    dispose: () => {
      disposed = true
      if (gl.isContextLost()) {
        return
      }
      gl.deleteProgram(velocityProgram)
      gl.deleteProgram(positionProgram)
      gl.deleteProgram(particleProgram)
      gl.deleteBuffer(quad.buffer)
      gl.deleteVertexArray(quad.vao)
      gl.deleteVertexArray(particleVao)
      gl.deleteFramebuffer(framebuffer)
      gl.deleteTexture(positions.textures[0])
      gl.deleteTexture(positions.textures[1])
      gl.deleteTexture(velocities.textures[0])
      gl.deleteTexture(velocities.textures[1])
      gl.deleteTexture(targetTexture)
    },
  }
}
