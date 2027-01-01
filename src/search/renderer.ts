// Draws the field with WebGL2 (D025): one buffer of resting points, and two
// small ones refilled each frame for the points and lines that are lit.
import { CLEAR, DOT, LINE, MAX_BOXES, type Lens, type View } from './geometry'
import dotVertex from './shaders/dot.vert.glsl?raw'
import dotFragment from './shaders/dot.frag.glsl?raw'
import lineVertex from './shaders/line.vert.glsl?raw'
import lineFragment from './shaders/line.frag.glsl?raw'
import plane from './shaders/plane.glsl?raw'

export type Color = [number, number, number]

/** Floats written and drawn afresh each frame; `length` counts those in use. */
export interface Batch {
  data: Float32Array<ArrayBuffer>
  length: number
}

interface Program {
  program: WebGLProgram
  at: Record<string, WebGLUniformLocation | null>
}

export class Renderer {
  #gl: WebGL2RenderingContext
  #dot: Program
  #line: Program
  #rest: WebGLVertexArrayObject
  #lit: WebGLVertexArrayObject
  #lines: WebGLVertexArrayObject
  #restBuffer: WebGLBuffer
  #litBuffer: WebGLBuffer
  #lineBuffer: WebGLBuffer
  #count = 0

  constructor(gl: WebGL2RenderingContext) {
    this.#gl = gl
    this.#dot = this.#build(dotVertex, dotFragment)
    this.#line = this.#build(lineVertex, lineFragment)
    this.#restBuffer = gl.createBuffer()!
    this.#litBuffer = gl.createBuffer()!
    this.#lineBuffer = gl.createBuffer()!
    this.#rest = this.#layout(this.#restBuffer, [2, 1, 1, 1], DOT, 0)
    this.#lit = this.#layout(this.#litBuffer, [2, 1, 1, 1], DOT, 0)
    this.#lines = this.#layout(this.#lineBuffer, [2, 2, 1, 1], LINE, 1)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  }

  #build(vertex: string, fragment: string): Program {
    const gl = this.#gl
    const program = gl.createProgram()!
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source.replace('#include plane', plane))
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(program) ?? 'link failed')
    const at: Program['at'] = {}
    const uniforms = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS)
    for (let i = 0; i < uniforms; i++) {
      const { name } = gl.getActiveUniform(program, i)!
      at[name.replace('[0]', '')] = gl.getUniformLocation(program, name)
    }
    return { program, at }
  }

  /** Attributes 0, 1, … of the given sizes, packed in one buffer. */
  #layout(
    buffer: WebGLBuffer,
    sizes: number[],
    floats: number,
    divisor: number,
  ): WebGLVertexArrayObject {
    const gl = this.#gl
    const array = gl.createVertexArray()!
    gl.bindVertexArray(array)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    let offset = 0
    sizes.forEach((size, i) => {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, floats * 4, offset * 4)
      gl.vertexAttribDivisor(i, divisor)
      offset += size
    })
    return array
  }

  setPoints(dots: Float32Array<ArrayBuffer>): void {
    const gl = this.#gl
    gl.bindBuffer(gl.ARRAY_BUFFER, this.#restBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, dots, gl.STATIC_DRAW)
    this.#count = dots.length / DOT
  }

  setColors(rest: Color, lit: Color): void {
    const gl = this.#gl
    for (const { program, at } of [this.#dot, this.#line]) {
      gl.useProgram(program)
      gl.uniform3fv(at.u_rest, rest)
      gl.uniform3fv(at.u_lit, lit)
    }
  }

  setView(view: View, ratio: number): void {
    const gl = this.#gl
    gl.canvas.width = Math.round(view.width * ratio)
    gl.canvas.height = Math.round(view.height * ratio)
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height)
    const boxes = view.boxes.slice(0, MAX_BOXES)
    for (const { program, at } of [this.#dot, this.#line]) {
      gl.useProgram(program)
      gl.uniform2f(at.u_size, view.width, view.height)
      gl.uniform3f(at.u_fit, view.scale, view.dx, view.dy)
      gl.uniform1f(at.u_ratio, ratio)
      gl.uniform2fv(at.u_foot, view.foot)
      gl.uniform2f(at.u_clear, CLEAR.from, CLEAR.to)
      gl.uniform1i(at.u_count, boxes.length)
      if (boxes.length) gl.uniform4fv(at.u_boxes, boxes.flat())
    }
  }

  draw(lens: Lens, dots: Batch, lines: Batch): void {
    const gl = this.#gl
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    for (const { program, at } of [this.#line, this.#dot]) {
      gl.useProgram(program)
      gl.uniform4f(at.u_lens, lens.x, lens.y, lens.radius, lens.power)
    }
    gl.bindVertexArray(this.#rest)
    gl.drawArrays(gl.POINTS, 0, this.#count)
    if (lines.length) {
      gl.useProgram(this.#line.program)
      this.#fill(this.#lineBuffer, lines)
      gl.bindVertexArray(this.#lines)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, lines.length / LINE)
    }
    if (dots.length) {
      gl.useProgram(this.#dot.program)
      this.#fill(this.#litBuffer, dots)
      gl.bindVertexArray(this.#lit)
      gl.drawArrays(gl.POINTS, 0, dots.length / DOT)
    }
  }

  #fill(buffer: WebGLBuffer, batch: Batch): void {
    const gl = this.#gl
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      batch.data.subarray(0, batch.length),
      gl.STREAM_DRAW,
    )
  }
}
