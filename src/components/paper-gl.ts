import { PHOTO, foldBetween } from './paper-mesh'

const vertex = `
attribute vec2 a, b, change;
uniform float t;
varying vec2 ua, ub;
varying float blend;
const vec2 size = vec2(${PHOTO.width}., ${PHOTO.height}.);
void main() {
  ua = a / size;
  ub = b / size;
  blend = smoothstep(change.x, change.y, t);
  gl_Position = vec4(mix(ua, ub, t) * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}`

const fragment = `
precision highp float;
varying vec2 ua, ub;
varying float blend;
uniform sampler2D pa, pb;
uniform float alpha;
void main() { gl_FragColor = mix(texture2D(pa, ua), texture2D(pb, ub), blend) * alpha; }`

const smooth = (from: number, to: number, value: number) => {
  const x = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return x * x * (3 - 2 * x)
}

/** Every panel as a fan of triangles around its middle: ax, ay, bx, by and when it changes photo, per corner. */
function triangles(from: string, to: string) {
  const out: number[] = []
  for (const { points, blend } of foldBetween(from, to) ?? []) {
    const middle = [0, 1, 2, 3].map((i) => points.reduce((sum, point) => sum + point[i], 0) / points.length)
    points.forEach((point, i) => out.push(...middle, ...blend, ...point, ...blend, ...points[(i + 1) % points.length], ...blend))
  }
  return out
}

const { width: W, height: H } = PHOTO
const FLOATS = 6
/** The photo as it is, on two triangles. */
const whole = (blend: readonly [number, number]) =>
  [[0, 0], [W, 0], [0, H], [0, H], [W, 0], [W, H]].flatMap(([x, y]) => [x, y, x, y, ...blend])

/**
 * Draws a row of paper photos as one sheet that folds from each into the next.
 * Returns `draw(at)`, where 1.5 is halfway between the second and third photo,
 * or null when the browser has no WebGL.
 */
export function createPaper(canvas: HTMLCanvasElement, frames: readonly string[], photos: ReadonlyMap<string, HTMLImageElement>) {
  const gl = canvas.getContext('webgl', { antialias: true })
  if (!gl) return null

  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  // The photos have soft edges, so their colours are multiplied by their transparency first.
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const textures = new Map([...photos].map(([name, photo]) => {
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo)
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    return [name, texture] as const
  }))

  // One buffer: both photos as they are first, then the triangles of every fold.
  // Changing after the fold keeps the first photo, changing before it gives the second.
  const data = [...whole([2, 3]), ...whole([-2, -1])]
  const parts = frames.slice(1).map((name, i) => {
    const first = data.length / FLOATS
    data.push(...triangles(frames[i], name))
    return { first, count: data.length / FLOATS - first }
  })
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
  ;['a', 'b', 'change'].forEach((name, i) => {
    const place = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(place)
    gl.vertexAttribPointer(place, 2, gl.FLOAT, false, FLOATS * 4, i * 8)
  })

  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const [t, alpha] = ['t', 'alpha'].map(uniform)
  gl.uniform1i(uniform('pa'), 0)
  gl.uniform1i(uniform('pb'), 1)

  return (at: number) => {
    const { width, height } = canvas
    const scale = Math.min(width / W, height / H)
    gl.viewport((width - W * scale) / 2, (height - H * scale) / 2, W * scale, H * scale)
    gl.clear(gl.COLOR_BUFFER_BIT)

    const i = Math.min(parts.length - 1, Math.max(0, Math.floor(at)))
    const raw = Math.min(1, Math.max(0, at - i))
    const fold = smooth(0, 1, raw)
    ;[frames[i], frames[i + 1]].forEach((name, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, textures.get(name)!)
    })

    gl.uniform1f(t, fold)
    const pass = (first: number, count: number, opacity: number) => {
      gl.uniform1f(alpha, opacity)
      gl.drawArrays(gl.TRIANGLES, first, count)
    }
    const { first, count } = parts[i]
    if (raw > 0 && raw < 1) pass(first, count, 1)
    // The real photo lies on top at both ends, so its own edges are what stands still.
    const start = 1 - smooth(0, 0.015, fold)
    const end = smooth(0.985, 1, fold)
    if (start > 0) pass(0, 6, start)
    if (end > 0) pass(6, 6, end)
  }
}
