/*
  Draws the wheel on a canvas with WebGL. No React in here.
  WebGL only draws triangles, so a card is two triangles with a picture on them.
*/
import { wheel } from '../../config/wheel'
import { fragmentShader, vertexShader } from './shaders'

/** Turns the text of one shader into a program part the graphics card can run */
function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(`Shader: ${gl.getShaderInfoLog(shader)}`)
  }
  return shader
}

/** Joins the two shaders into one program */
function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()
  const shaders = [
    compile(gl, gl.VERTEX_SHADER, vertexShader),
    compile(gl, gl.FRAGMENT_SHADER, fragmentShader),
  ]
  for (const shader of shaders) gl.attachShader(program, shader)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Program: ${gl.getProgramInfoLog(program)}`)
  }
  // The program has its own copy now
  for (const shader of shaders) gl.deleteShader(shader)
  return program
}

/** The biggest card that fits the view, in px */
function fitCard(viewWidth: number, viewHeight: number) {
  const width = Math.min(
    viewWidth * wheel.cardMaxWidth,
    (viewHeight * wheel.cardMaxHeight) / wheel.cardRatio,
  )
  return { width, height: width * wheel.cardRatio }
}

/**
 * Starts drawing on the canvas. Returns a function that stops and cleans up,
 * or null if this browser has no WebGL.
 */
export function createWheel(canvas: HTMLCanvasElement, imageAddress: string) {
  const gl = canvas.getContext('webgl2')
  if (!gl) return null

  const program = createProgram(gl)
  gl.useProgram(program)
  const cardSize = gl.getUniformLocation(program, 'cardSize')
  const viewSize = gl.getUniformLocation(program, 'viewSize')

  // The four corners of the card. In this order WebGL can make two triangles of them.
  const corners = new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5])
  const cornerBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, cornerBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'corner')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  // A texture is a picture stored on the graphics card
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  // Use smaller copies when the card is drawn small, so it doesn't shimmer
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)

  let imageReady = false
  let stopped = false

  function draw() {
    if (!gl || !imageReady) return
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const card = fitCard(width, height)

    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(viewSize, width, height)
    gl.uniform2f(cardSize, card.width, card.height)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  // A canvas has its own pixel count. Sharp screens need more pixels than CSS px.
  const resizeObserver = new ResizeObserver(() => {
    const sharpness = Math.min(window.devicePixelRatio, wheel.maxSharpness)
    canvas.width = Math.round(canvas.clientWidth * sharpness)
    canvas.height = Math.round(canvas.clientHeight * sharpness)
    draw()
  })
  resizeObserver.observe(canvas)

  const image = new Image()
  image.onload = () => {
    // It may finish loading after the page has moved on
    if (stopped) return
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.generateMipmap(gl.TEXTURE_2D)
    imageReady = true
    draw()
  }
  image.src = imageAddress

  return function stop() {
    stopped = true
    resizeObserver.disconnect()
    gl.deleteTexture(texture)
    gl.deleteBuffer(cornerBuffer)
    gl.deleteProgram(program)
  }
}
