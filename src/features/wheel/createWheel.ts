/*
  Draws the wheel on a canvas with WebGL. No React in here.
  WebGL only draws triangles, so a card is two triangles with a picture on them.
*/
import { wheel } from '../../config/wheel'
import { follow, snapTarget, wrap } from './motion'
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

/** A texture is a picture stored on the graphics card */
function createTexture(gl: WebGL2RenderingContext) {
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  // Use smaller copies when the card is drawn small, so it doesn't shimmer
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  return texture
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/**
 * Starts the wheel on the canvas, with one card for each image.
 * Returns a function that stops and cleans up, or null if this browser has no WebGL.
 */
export function createWheel(canvas: HTMLCanvasElement, imageAddresses: string[]) {
  const gl = canvas.getContext('webgl2')
  if (!gl) return null

  // ---------- Set up the graphics card ----------

  const program = createProgram(gl)
  gl.useProgram(program)
  const cardSize = gl.getUniformLocation(program, 'cardSize')
  const cardOffset = gl.getUniformLocation(program, 'cardOffset')
  const viewSize = gl.getUniformLocation(program, 'viewSize')

  // The four corners of a card. In this order WebGL can make two triangles of them.
  // Every card uses the same four, moved to a different place.
  const corners = new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5])
  const cornerBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, cornerBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'corner')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  const cards = imageAddresses.map((address) => {
    const card = { texture: createTexture(gl), ready: false }
    const image = new Image()
    image.onload = () => {
      // It may finish loading after the page has moved on
      if (stopped) return
      gl.bindTexture(gl.TEXTURE_2D, card.texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      gl.generateMipmap(gl.TEXTURE_2D)
      card.ready = true
      wake()
    }
    image.src = address
    return card
  })

  // ---------- Where everything is ----------

  let view = { width: 0, height: 0 }
  let card = { width: 0, height: 0 }
  /** From the middle of one card to the middle of the next, in px */
  let spacing = 1

  /** Where the strip is, and where it is heading, in cards */
  let position = 0
  let target = 0
  /** Which way the last scroll went: 1 is down, -1 is up */
  let direction = 0
  /** True once scrolling has stopped and a card has been chosen */
  let settling = true
  let lastScroll = 0
  /** Where the finger or mouse was last seen while dragging */
  let dragY: number | null = null

  // ---------- Draw ----------

  function draw() {
    if (!gl) return
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(viewSize, view.width, view.height)
    gl.uniform2f(cardSize, card.width, card.height)

    cards.forEach(({ texture, ready }, index) => {
      const offset = wrap(index - position, cards.length) * spacing
      const onScreen = Math.abs(offset) < (view.height + card.height) / 2
      if (!ready || !onScreen) return
      gl.uniform1f(cardOffset, offset)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    })
  }

  // ---------- The loop: once per screen refresh, but only while something moves ----------

  let stopped = false
  /** The number of the frame we are waiting for. 0 means the loop is asleep. */
  let nextFrame = 0
  let lastFrame = 0

  function frame(now: number) {
    const dt = Math.max(0, now - lastFrame) / 1000
    lastFrame = now

    const quiet = dragY === null && now - lastScroll > wheel.settleDelay
    if (!settling && quiet) {
      target = snapTarget(target, direction)
      settling = true
    }
    position = follow(position, target, dt, settling)
    draw()

    const atRest = settling && position === target
    nextFrame = atRest ? 0 : requestAnimationFrame(frame)
  }

  function wake() {
    if (nextFrame || stopped) return
    lastFrame = performance.now()
    nextFrame = requestAnimationFrame(frame)
  }

  /** Moves the strip by a number of cards */
  function scrollBy(amount: number) {
    if (amount === 0) return
    target = clamp(target + amount, position - wheel.maxLead, position + wheel.maxLead)
    direction = Math.sign(amount)
    settling = false
    lastScroll = performance.now()
    wake()
  }

  // ---------- Listen for scrolling and dragging ----------

  // One signal removes all of these listeners at once when the wheel stops
  const listeners = new AbortController()
  const { signal } = listeners

  canvas.addEventListener(
    'wheel',
    (event) => {
      // With ctrl it is a pinch, which should zoom the page as usual
      if (event.ctrlKey) return
      event.preventDefault()
      const step = clamp(event.deltaY, -wheel.maxScrollStep, wheel.maxScrollStep)
      scrollBy((step * wheel.scrollSpeed) / spacing)
    },
    // passive: false is what allows preventDefault
    { signal, passive: false },
  )

  canvas.addEventListener(
    'pointerdown',
    (event) => {
      dragY = event.clientY
      // Keep getting its moves, even outside the canvas
      canvas.setPointerCapture(event.pointerId)
    },
    { signal },
  )

  canvas.addEventListener(
    'pointermove',
    (event) => {
      if (dragY === null) return
      scrollBy(((dragY - event.clientY) * wheel.dragSpeed) / spacing)
      dragY = event.clientY
    },
    { signal },
  )

  // Fires when the finger lifts, and also if the browser takes over the gesture
  canvas.addEventListener('lostpointercapture', () => (dragY = null), { signal })

  // ---------- Fit the window ----------

  const resizeObserver = new ResizeObserver(() => {
    view = { width: canvas.clientWidth, height: canvas.clientHeight }
    card = fitCard(view.width, view.height)
    spacing = card.height + wheel.cardGap
    // A canvas has its own pixel count. Sharp screens need more pixels than CSS px.
    const sharpness = Math.min(window.devicePixelRatio, wheel.maxSharpness)
    canvas.width = Math.round(view.width * sharpness)
    canvas.height = Math.round(view.height * sharpness)
    // Changing the size empties the canvas, so draw now rather than next frame
    draw()
  })
  resizeObserver.observe(canvas)

  return function stop() {
    stopped = true
    cancelAnimationFrame(nextFrame)
    listeners.abort()
    resizeObserver.disconnect()
    for (const { texture } of cards) gl.deleteTexture(texture)
    gl.deleteBuffer(cornerBuffer)
    gl.deleteProgram(program)
  }
}
