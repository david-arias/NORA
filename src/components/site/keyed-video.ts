/**
 * Pinta un video de fondo liso sobre un lienzo y vuelve transparente ese fondo. Igualar el color
 * con CSS no basta: cada navegador y pantalla convierte los colores del video a su manera.
 * El color que se quita se lee de las esquinas del propio cuadro, así que sirve cualquier fondo liso.
 */
const VERTEX = `
attribute vec2 corner;
varying vec2 at;
void main() {
  at = vec2(corner.x + 1.0, 1.0 - corner.y) / 2.0;
  gl_Position = vec4(corner, 0.0, 1.0);
}`
// La mezcla resta solo la parte de fondo: conserva sombras suaves, pelo y bordes sin halo.
const FRAGMENT = `
precision mediump float;
uniform sampler2D frame;
varying vec2 at;
void main() {
  vec3 back = (texture2D(frame, vec2(0.01, 0.01)).rgb + texture2D(frame, vec2(0.99, 0.01)).rgb
    + texture2D(frame, vec2(0.01, 0.99)).rgb + texture2D(frame, vec2(0.99, 0.99)).rgb) / 4.0;
  vec3 color = texture2D(frame, at).rgb;
  vec3 apart = abs(color - back);
  float alpha = smoothstep(0.02, 0.3, max(apart.r, max(apart.g, apart.b)));
  gl_FragColor = vec4(clamp(color - (1.0 - alpha) * back, 0.0, alpha), alpha);
}`

type Painter = (video: HTMLVideoElement) => boolean
const painters = new WeakMap<HTMLCanvasElement, Painter>()

function createPainter(canvas: HTMLCanvasElement): Painter | null {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false })
  const program = gl?.createProgram()
  if (!gl || !program) return null
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'corner')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const [name, value] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ]) gl.texParameteri(gl.TEXTURE_2D, name, value)

  return (video) => {
    if (gl.isContextLost() || !video.videoWidth) return false
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    return gl.getError() === gl.NO_ERROR
  }
}

/**
 * Pinta cada cuadro hasta que se llame a la función que devuelve. Si el navegador no puede,
 * se ve el video tal cual.
 */
export function paintKeyed(video: HTMLVideoElement, canvas: HTMLCanvasElement): () => void {
  let next = 0
  const show = (keyed: boolean) => {
    canvas.style.opacity = keyed ? '1' : '0'
    video.style.opacity = keyed ? '0' : '1'
  }
  const draw = () => {
    let painted = false
    try {
      let painter = painters.get(canvas)
      if (!painter) {
        const created = createPainter(canvas)
        if (created) painters.set(canvas, (painter = created))
      }
      painted = painter?.(video) ?? false
    } catch {
      // Sin WebGL o sin permiso para leer el cuadro.
    }
    show(painted)
    if (painted) next = requestAnimationFrame(draw)
  }
  draw()
  return () => cancelAnimationFrame(next)
}
