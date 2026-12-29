import { CHARACTER_LAYERS, readFace, visibleBox, type Box, type CharacterArt, type CharacterLayer } from '@/lib/character'

// Margen del lienzo alrededor de la imagen, para que la cabeza no se corte al girar.
export const MARGIN = 0.08

const VERTEX = `#version 300 es
in vec2 corner; out vec2 p;
void main() { p = vec2(corner.x * .5 + .5, .5 - corner.y * .5); gl_Position = vec4(corner, 0., 1.); }`

/**
 * La cara se trata como una cúpula: lo que está más cerca del centro se desplaza más que el borde.
 * Así una imagen plana parece girar. Cada capa se mueve según su profundidad.
 */
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 p; out vec4 color;
uniform sampler2D body, eyes, pupils, lids, head, front;
uniform vec2 look, gaze, center, radius;
uniform float ratio, blink, breath, rigid;

vec4 pick(sampler2D layer, vec2 uv) {
  vec4 texel = texture(layer, uv);
  vec2 inside = step(vec2(0.), uv) * step(uv, vec2(1.));
  return texel * inside.x * inside.y;
}
void over(inout vec4 below, vec4 above) { below = above + below * (1. - above.a); }

void main() {
  vec2 uv = vec2(p.x * ${(1 + MARGIN * 2).toFixed(2)} - ${MARGIN.toFixed(2)}, p.y * ${(1 + MARGIN).toFixed(2)} - ${MARGIN.toFixed(2)});

  // Con el cuerpo en la misma imagen, el borde de abajo se queda quieto.
  float chin = min(center.y + radius.y * .6, .9);
  float hold = mix(1. - smoothstep(chin, 1., uv.y), 1., rigid);
  vec2 q = uv - vec2(look.x * .028, look.y * .016 + breath * .004) * hold;

  // Inclinación desde el cuello.
  vec2 pivot = vec2(center.x, min(center.y + radius.y, 1.));
  float angle = look.x * .045 * hold;
  vec2 d = (q - pivot) * vec2(ratio, 1.);
  d = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * d;
  q = d / vec2(ratio, 1.) + pivot;

  vec2 n = (q - center) / radius;
  float dome = 1. - min(dot(n, n), 1.);
  vec2 turn = look * vec2(.075, .05) * dome * hold;

  color = pick(body, uv - vec2(look.x * .008 * (1. - uv.y), breath * .0025 * (1. - uv.y)));
  over(color, pick(eyes, q - turn));
  over(color, pick(pupils, q - turn - gaze));
  over(color, pick(lids, q - turn) * blink);
  over(color, pick(head, q - turn));
  over(color, pick(front, q - turn * 1.35 - look * vec2(.006, .004) * hold));
}`

type Loaded = { canvas: HTMLCanvasElement; box: Box | null }

/** Un SVG no siempre trae medidas y una foto puede ser enorme: todo pasa por un lienzo del tamaño justo. */
async function load(src: string, ratio: number, size: number): Promise<Loaded> {
  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.src = src
  await image.decode()
  const draw = (height: number) => {
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(height * ratio)
    canvas.height = height
    const context = canvas.getContext('2d', { willReadFrequently: height < 200 })!
    context.imageSmoothingQuality = 'high'
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return { canvas, context }
  }
  const small = draw(160)
  const { width, height } = small.canvas
  return { canvas: draw(size).canvas, box: visibleBox(small.context.getImageData(0, 0, width, height).data, width, height) }
}

export type Pose = { look: [number, number]; gaze: [number, number]; blink: number; breath: number }
export type Stage = {
  /** Centro de la cara, en proporción del lienzo que se ve. */
  center: [number, number]
  draw: (pose: Pose) => void
  destroy: () => void
}

/** Prepara el personaje en WebGL. Devuelve null si el navegador no puede dibujarlo. */
export async function createStage(target: HTMLCanvasElement, art: CharacterArt, size: number): Promise<Stage | null> {
  const loaded = Object.fromEntries(await Promise.all(
    CHARACTER_LAYERS.filter((layer) => art.layers[layer]).map(async (layer) => [layer, await load(art.layers[layer]!, art.ratio, size)]),
  )) as Partial<Record<CharacterLayer, Loaded>>

  const gl = target.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl || gl.isContextLost()) return null
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.bindAttribLocation(program, 0, 'corner')
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  const corners = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, corners)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  const textures = CHARACTER_LAYERS.map((layer, unit) => {
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    const source = loaded[layer]?.canvas
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.uniform1i(gl.getUniformLocation(program, layer), unit)
    return texture
  })

  const face = readFace(Object.fromEntries(CHARACTER_LAYERS.map((layer) => [layer, loaded[layer]?.box])))
  const at = (name: string) => gl.getUniformLocation(program, name)
  gl.uniform2f(at('center'), ...face.center)
  gl.uniform2f(at('radius'), ...face.radius)
  gl.uniform1f(at('ratio'), art.ratio)
  gl.uniform1f(at('rigid'), loaded.body ? 1 : 0)
  const [look, gaze, blink, breath] = [at('look'), at('gaze'), at('blink'), at('breath')]

  return {
    center: [(face.center[0] + MARGIN) / (1 + MARGIN * 2), (face.center[1] + MARGIN) / (1 + MARGIN)],
    draw(pose) {
      gl.viewport(0, 0, target.width, target.height)
      gl.uniform2f(look, ...pose.look)
      gl.uniform2f(gaze, pose.gaze[0] * face.reach[0], pose.gaze[1] * face.reach[1])
      gl.uniform1f(blink, pose.blink)
      gl.uniform1f(breath, pose.breath)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy() {
      textures.forEach((texture) => gl.deleteTexture(texture))
      gl.deleteBuffer(corners)
      gl.deleteProgram(program)
    },
  }
}
