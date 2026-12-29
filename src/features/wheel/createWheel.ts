/*
  Draws the wheel on a canvas with WebGL. No React in here.
  WebGL only draws triangles, so a card is a ladder of thin ones with a picture on them.
*/
import { wheel } from '../../config/wheel'
import { createCard, type CardMedia } from './createCard'
import {
  addScroll,
  brightness,
  clamp,
  curvature,
  fadeEnergy,
  follow,
  snapTarget,
  stepBend,
  targetBend,
  wrap,
} from './motion'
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
 * Starts the wheel on the canvas, with one card for each project.
 * Call stop to clean up. Returns null if this browser has no WebGL.
 */
export function createWheel(canvas: HTMLCanvasElement, media: CardMedia[]) {
  const gl = canvas.getContext('webgl2')
  if (!gl) return null

  // ---------- Set up the graphics card ----------

  const program = createProgram(gl)
  gl.useProgram(program)
  // Never let a far pixel cover a near one. A card can curl right round behind itself.
  gl.enable(gl.DEPTH_TEST)
  // Let the soft edges of a card mix with what is already behind them
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  // The values we send to the shaders, by the names they have there
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const uniforms = {
    cardSize: uniform('cardSize'),
    cardOffset: uniform('cardOffset'),
    cornerReach: uniform('cornerReach'),
    viewSize: uniform('viewSize'),
    curvature: uniform('curvature'),
    wheelDepth: uniform('wheelDepth'),
    tilt: uniform('tilt'),
    lean: uniform('lean'),
    pullBack: uniform('pullBack'),
    bend: uniform('bend'),
    brightness: uniform('brightness'),
  }
  gl.uniform1f(uniform('viewerDistance'), wheel.viewerDistance)

  // Points down the left and right edges of a card, like the ends of a ladder's rungs.
  // Every card uses the same ones, moved to a different place.
  const points: number[] = []
  for (let slice = 0; slice <= wheel.cardSlices; slice++) {
    const y = slice / wheel.cardSlices - 0.5
    points.push(-0.5, y, 0.5, y)
  }
  const pointBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, pointBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW)
  const point = gl.getAttribLocation(program, 'point')
  gl.enableVertexAttribArray(point)
  gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0)

  const cards = media.map((item) => createCard(gl, item, wake))

  // Wait for every still, so the opening spin has no gaps.
  // "Settled" means loaded or failed: one missing picture shouldn't stop the wheel.
  Promise.allSettled(cards.map((card) => card.loadStill())).then(() => {
    started = true
    wake()
  })

  // ---------- Where everything is ----------

  let view = { width: 0, height: 0 }
  let card = { width: 0, height: 0 }
  /** From the middle of one card to the middle of the next, in px */
  let spacing = 1

  /** Where the strip is, and where it is heading, in cards */
  let position = -wheel.openingSpin
  let target = 0
  /** Built up by scrolling, and spent on bending. It starts full, for the opening spin. */
  let energy = addScroll(0, Infinity)
  /** 0 is flat, 1 is the full wheel. Speed is how fast that is changing. */
  let bend = 1
  let bendSpeed = 0
  /** Which way the last scroll went: 1 is down, -1 is up */
  let direction = 0
  /** True once scrolling has stopped and a card has been chosen */
  let settling = true
  let lastScroll = 0
  /** Where the finger or mouse was last seen while dragging */
  let dragY: number | null = null

  /** How many cards from the front a card is. Below 0 is above it. */
  function offsetOf(index: number) {
    return wrap(index - position, cards.length)
  }

  function isPhone() {
    return view.width < wheel.phoneWidth
  }

  /** Only the videos near the front play, and none while the tab is hidden */
  function playNearbyVideos() {
    const reach = isPhone() ? wheel.playReachPhone : wheel.playReach
    cards.forEach((card, index) => {
      card.setPlaying(!document.hidden && Math.abs(offsetOf(index)) < reach)
    })
  }

  // ---------- Draw ----------

  function draw() {
    if (!gl || !started) return
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

    // Everything here grows with the bend, so at rest there is no tilt at all
    const phone = isPhone()
    const stripLength = cards.length * spacing
    const tilt = ((wheel.tilt * Math.PI) / 180) * bend * (phone ? wheel.tiltPhone : 1)
    gl.uniform2f(uniforms.viewSize, view.width, view.height)
    gl.uniform2f(uniforms.cardSize, card.width, card.height)
    // A smooth corner starts curving twice as far away as a round one
    const shorterSide = Math.min(card.width, card.height)
    gl.uniform1f(
      uniforms.cornerReach,
      Math.min(wheel.cornerRadius * 2, shorterSide * wheel.cornerMaxShare),
    )
    gl.uniform1f(uniforms.curvature, curvature(bend, stripLength))
    gl.uniform1f(uniforms.wheelDepth, (stripLength / (2 * Math.PI)) * bend)
    gl.uniform1f(uniforms.tilt, tilt)
    gl.uniform1f(uniforms.lean, tilt * wheel.lean)
    gl.uniform1f(uniforms.pullBack, (phone ? wheel.pullBackPhone : wheel.pullBack) * bend)
    gl.uniform1f(uniforms.bend, bend)

    // Paint the far cards first. Soft edges mix with what's behind them, so it must be there.
    const farToNear = cards
      .map((card, index) => ({ card, offset: offsetOf(index) }))
      .filter(({ card }) => card.isReady())
      .sort((a, b) => Math.abs(b.offset) - Math.abs(a.offset))

    for (const { card, offset } of farToNear) {
      gl.uniform1f(uniforms.cardOffset, offset * spacing)
      gl.uniform1f(uniforms.brightness, brightness(offset, cards.length, bend))
      gl.bindTexture(gl.TEXTURE_2D, card.texture)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, (wheel.cardSlices + 1) * 2)
    }
  }

  // ---------- The loop: once per screen refresh, but only while there is something new ----------

  /** True once the pictures are in */
  let started = false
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

    energy = fadeEnergy(energy, dt, settling)
    if (settling && Math.abs(target - position) < wheel.nearlySettled) energy = 0
    const next = stepBend(bend, bendSpeed, targetBend(energy), dt)
    bend = next.bend
    bendSpeed = next.speed

    playNearbyVideos()
    for (const card of cards) card.uploadNewFrame()
    draw()

    const atRest = settling && position === target && bend === 0
    nextFrame = atRest ? 0 : requestAnimationFrame(frame)
  }

  function wake() {
    if (nextFrame || !started || stopped) return
    lastFrame = performance.now()
    nextFrame = requestAnimationFrame(frame)
  }

  /** Moves the strip by a number of cards */
  function scrollBy(amount: number) {
    if (amount === 0) return
    target = clamp(target + amount, position - wheel.maxLead, position + wheel.maxLead)
    energy = addScroll(energy, amount)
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

  // A hidden tab gets no frames, so the loop can't pause the videos itself
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) for (const card of cards) card.setPlaying(false)
      else wake()
    },
    { signal },
  )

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
    wake()
  })
  resizeObserver.observe(canvas)

  function stop() {
    if (!gl) return
    stopped = true
    cancelAnimationFrame(nextFrame)
    listeners.abort()
    resizeObserver.disconnect()
    for (const card of cards) card.stop()
    gl.deleteBuffer(pointBuffer)
    gl.deleteProgram(program)
  }

  return { stop }
}
