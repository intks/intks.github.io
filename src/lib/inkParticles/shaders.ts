export const fullscreenVertexShader = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aPosition;
out vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`

export const velocityFragmentShader = `#version 300 es
precision highp float;

uniform sampler2D uPosition;
uniform sampler2D uVelocity;
uniform sampler2D uTarget;
uniform vec2 uPointer;
uniform vec2 uPointerVel;
uniform float uPointerActive;
uniform float uForm;
uniform float uTime;
uniform float uDt;
uniform float uAspect;

in vec2 vUv;
out vec4 outVelocity;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec2 curl(vec2 p) {
  float e = 0.045;
  float n1 = noise(p + vec2(0.0, e));
  float n2 = noise(p - vec2(0.0, e));
  float n3 = noise(p + vec2(e, 0.0));
  float n4 = noise(p - vec2(e, 0.0));
  return vec2(n1 - n2, n4 - n3);
}

void main() {
  vec4 positionSample = texture(uPosition, vUv);
  vec4 velocitySample = texture(uVelocity, vUv);
  vec4 targetSample = texture(uTarget, vUv);

  vec2 position = positionSample.xy;
  vec2 velocity = velocitySample.xy;
  vec2 target = targetSample.xy;
  float isText = targetSample.z;
  float seed = targetSample.w;

  float flowStrength = mix(0.085, 0.012, uForm * isText);
  vec2 flow = curl(position * vec2(uAspect, 1.0) * 2.4 + vec2(uTime * 0.035, seed));
  velocity += flow * flowStrength * uDt * 18.0;

  vec2 toPointer = position - uPointer;
  toPointer.x *= uAspect;
  float distSq = dot(toPointer, toPointer);
  float radius = 0.085;
  float influence = exp(-distSq / (radius * radius)) * uPointerActive;
  vec2 pushDir = distSq > 0.000001 ? normalize(toPointer) : vec2(0.0, 1.0);
  vec2 swirl = vec2(-pushDir.y, pushDir.x);
  velocity += pushDir * influence * 0.62 * uDt * 18.0;
  velocity += swirl * influence * 0.22 * uDt * 18.0;
  velocity += uPointerVel * influence * 0.7;

  float attract = mix(0.0, isText > 0.5 ? 16.5 : 0.28, uForm);
  velocity += (target - position) * attract * uDt;

  velocity *= mix(0.90, 0.78, uForm * isText);

  if (position.x < 0.02) velocity.x += 0.18 * uDt;
  if (position.x > 0.98) velocity.x -= 0.18 * uDt;
  if (position.y < 0.02) velocity.y += 0.18 * uDt;
  if (position.y > 0.98) velocity.y -= 0.18 * uDt;

  float maxSpeed = mix(0.46, 0.34, uForm * isText);
  float speed = length(velocity);
  if (speed > maxSpeed) {
    velocity *= maxSpeed / speed;
  }

  outVelocity = vec4(velocity, velocitySample.zw);
}
`

export const positionFragmentShader = `#version 300 es
precision highp float;

uniform sampler2D uPosition;
uniform sampler2D uVelocity;
uniform sampler2D uTarget;
uniform float uDt;
uniform float uForm;

in vec2 vUv;
out vec4 outPosition;

void main() {
  vec4 positionSample = texture(uPosition, vUv);
  vec2 velocity = texture(uVelocity, vUv).xy;
  vec4 targetSample = texture(uTarget, vUv);
  vec2 position = positionSample.xy + velocity * uDt;
  float settle = uForm * step(0.5, targetSample.z) * 0.085;
  position = mix(position, targetSample.xy, settle);
  position = clamp(position, vec2(0.001), vec2(0.999));
  outPosition = vec4(position, positionSample.zw);
}
`

export const particleVertexShader = `#version 300 es
precision highp float;

uniform sampler2D uPosition;
uniform sampler2D uTarget;
uniform float uTexSize;
uniform float uPointSize;
uniform float uDpr;
uniform float uForm;
uniform float uActiveCount;

out float vAlpha;
out float vText;

void main() {
  float id = float(gl_VertexID);
  if (id >= uActiveCount) {
    gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
    gl_PointSize = 0.0;
    vAlpha = 0.0;
    vText = 0.0;
    return;
  }

  float texSize = uTexSize;
  float x = mod(id, texSize);
  float y = floor(id / texSize);
  vec2 uv = (vec2(x, y) + 0.5) / texSize;
  vec2 position = texture(uPosition, uv).xy;
  float isText = texture(uTarget, uv).z;

  gl_Position = vec4(position.x * 2.0 - 1.0, 1.0 - position.y * 2.0, 0.0, 1.0);
  gl_PointSize = uPointSize * uDpr * mix(1.0, isText > 0.5 ? 1.12 : 0.92, uForm);
  vText = isText;
  vAlpha = mix(0.78, isText > 0.5 ? 1.0 : 0.16, uForm);
}
`

export const particleFragmentShader = `#version 300 es
precision highp float;

uniform vec3 uColor;
uniform float uOpacity;

in float vAlpha;
in float vText;
out vec4 outColor;

void main() {
  vec2 point = gl_PointCoord * 2.0 - 1.0;
  float distSq = dot(point, point);
  if (distSq > 1.0) {
    discard;
  }

  float softness = exp(-distSq * mix(2.8, 2.15, vText));
  float alpha = softness * uOpacity * vAlpha;
  outColor = vec4(uColor * alpha, alpha);
}
`

export const cpuParticleVertexShader = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aPosition;
layout(location = 1) in float aText;

uniform float uPointSize;
uniform float uDpr;
uniform float uForm;

out float vAlpha;
out float vText;

void main() {
  gl_Position = vec4(aPosition.x * 2.0 - 1.0, 1.0 - aPosition.y * 2.0, 0.0, 1.0);
  gl_PointSize = uPointSize * uDpr * mix(1.0, aText > 0.5 ? 1.12 : 0.92, uForm);
  vText = aText;
  vAlpha = mix(0.78, aText > 0.5 ? 1.0 : 0.16, uForm);
}
`
