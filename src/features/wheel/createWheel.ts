/*
  Draws the wheel on a canvas with WebGL. No React in here.
  WebGL only draws triangles, so a card is a ladder of thin ones with a picture on them.
*/
import { wheel } from '../../config/wheel'
import { createCard, type CardMedia } from './createCard'
import { createGlow } from './glow'
import {
  addScroll,
  between,
  brightness,
  cardsForSwipe,
  clamp,
  curvature,
  during,
  ease,
  energyForJump,
  fadeEnergy,
  follow,
  growth,
  snapTarget,
  stepBend,
  stepOpenness,
  targetBend,
  wrap,
} from './motion'
import { createProgram } from './program'
import { fragmentShader, vertexShader } from './shaders'

type WheelOptions = {
  canvas: HTMLCanvasElement
  /** The part of the page the wheel should be centered in while it turns */
  area: HTMLElement
  /** An empty box where the resting card should go */
  cardSpace: HTMLElement
  /** The sidebar. The cards cast some color under it, so its glass has something to blur. */
  glass: HTMLElement | null
  media: CardMedia[]
  /** Finds the box behind the title of the case study on the page. The video goes in there. */
  findCover: () => Element | null
  /** Called when another card comes to the front, or the wheel starts or settles */
  onChange: (front: number, settled: boolean) => void
  /** Called when the front card is clicked, or Enter is pressed */
  onOpen: (index: number) => void
  /** Called when Escape is pressed in a case study */
  onClose: () => void
  /** Called when a different case study should be on the page, or none */
  onStudyChange: (index: number | null) => void
  /** Called while a project opens or closes, with how visible the case study is, 0 to 1 */
  onStudyFade: (opacity: number) => void
  /** Called when a project has finished opening */
  onOpened: () => void
  /** Called if the graphics card gives up while the wheel is running */
  onFail: () => void
}

/** Which keys move the wheel, and by how many cards */
const KEYS: Record<string, number> = {
  ArrowDown: 1,
  ArrowRight: 1,
  PageDown: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
  PageUp: -1,
}

/**
 * Starts the wheel on the canvas, with one card for each project.
 * Call stop to clean up. Returns null if this browser has no WebGL.
 */
export function createWheel(options: WheelOptions) {
  const { canvas, area, cardSpace, glass, media, findCover } = options
  const { onChange, onOpen, onClose, onStudyChange, onStudyFade, onOpened, onFail } = options
  const gl = canvas.getContext('webgl2')
  if (!gl) return null

  // ---------- Set up the graphics card ----------

  const program = createProgram(gl, vertexShader, fragmentShader)
  gl.useProgram(program)
  // Never let a far pixel cover a near one. A card can curl right round behind itself.
  gl.enable(gl.DEPTH_TEST)
  // When two cards are equally far away, as at rest, the one painted later goes on top.
  // Their edges overlap a little while they are blurred.
  gl.depthFunc(gl.LEQUAL)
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
    center: uniform('center'),
    curvature: uniform('curvature'),
    wheelDepth: uniform('wheelDepth'),
    tilt: uniform('tilt'),
    lean: uniform('lean'),
    pullBack: uniform('pullBack'),
    bend: uniform('bend'),
    brightness: uniform('brightness'),
    paper: uniform('paper'),
    spill: uniform('spill'),
    opacity: uniform('opacity'),
    blur: uniform('blur'),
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

  const cards = media.map((item) =>
    createCard(gl, item, () => {
      // Behind an open case study nothing needs drawing. The page shows the video itself.
      if (openness === 1) return
      lastChange = performance.now()
      wake()
    }),
  )
  const glow = createGlow(gl)

  // Wait for every still, so the opening spin has no gaps.
  // "Settled" means loaded or failed: one missing picture shouldn't stop the wheel.
  Promise.allSettled(cards.map((card) => card.loadStill())).then(() => {
    started = true
    wake()
  })

  // ---------- Where everything is ----------

  let view = { width: 0, height: 0 }
  let card = { width: 0, height: 0 }
  /** The middle of the front card, from the middle of the view: at rest, and as a wheel */
  let restCenter = { x: 0, y: 0 }
  let wheelCenter = { x: 0, y: 0 }
  /** The sidebar's box, in px from the bottom left of the view. Null on phones. */
  let glassBox: { x: number; y: number; width: number; height: number } | null = null
  /** From the middle of one card to the middle of the next, in px */
  let spacing = 1
  /** Extra space between cards at rest, for the text */
  let textRoom = 0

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
  /** How quickly it settles. A spin coasts, so it is slower. */
  let settleSpeed: number = wheel.followSpeedSettling
  /** Until this time a spin stays a full wheel */
  let spinUntil = 0
  let lastScroll = 0
  /** Where the finger or mouse was last seen while dragging */
  let dragY: number | null = null
  /** How far this drag has gone, in px. Hardly at all means it was a click. */
  let dragged = 0
  /** The card at the front when the drag began */
  let dragStart = 0
  /** Where the finger has been lately, and when. Its speed comes from these. */
  let trail: { y: number; time: number }[] = []
  let paused = false
  /** The page's color, as red, green and blue from 0 to 1 */
  let paper = readPaper()
  /** When a card last moved or got a new picture. The glow needs a moment to catch up. */
  let lastChange = 0

  /** 0 is the wheel, 1 is a case study. The whole opening follows this number. */
  let openness = 0
  /** The project the address asks for, or null for the wheel */
  let wanted: number | null = null
  /** The project whose case study is on the page now. It changes only while out of sight. */
  let study: number | null = null
  /** Whether the card travels between its place on the wheel and the case study's cover */
  let travels = false
  /** Which way the card's curve runs. It only changes at either end: halfway, it would jump. */
  let closing = false

  /** The CSS gives the canvas the page's color as its text color, so ask the browser for that */
  function readPaper() {
    const numbers = getComputedStyle(canvas).color.match(/[\d.]+/g) ?? []
    return [0, 1, 2].map((index) => Number(numbers[index] ?? 0) / 255)
  }

  /** How many cards from the front a card is. Below 0 is above it. */
  function offsetOf(index: number) {
    return wrap(index - position, cards.length)
  }

  /** Which card is at the front */
  function frontCard() {
    return ((Math.round(position) % cards.length) + cards.length) % cards.length
  }

  /** At rest, or close enough to show the text */
  function isSettled() {
    if (wanted !== null || openness > 0.12) return false
    return dragY === null && settling && Math.abs(target - position) < 0.04 && bend < 0.3
  }

  // Tell React, but only when something has changed
  let told = ''
  function reportChange() {
    const front = frontCard()
    const settled = isSettled()
    if (told === `${front} ${settled}`) return
    told = `${front} ${settled}`
    onChange(front, settled)
  }

  function isPhone() {
    return view.width < wheel.phoneWidth
  }

  /** Only the videos near the front play, and none while paused or in a hidden tab. A click on
      a project stops them all. Its own video goes on once it is in place. */
  function playVideos() {
    const canPlay = !paused && !document.hidden
    const reach = isPhone() ? wheel.playReachPhone : wheel.playReach
    cards.forEach((card, index) => {
      const onShow =
        wanted === null
          ? Math.abs(offsetOf(index)) < reach
          : openness === 1 && index === study
      card.setPlaying(canPlay && onShow)
    })
  }

  /** The middle of an element, from the middle of the view, with y pointing up */
  function middleOf(box: DOMRect) {
    const from = canvas.getBoundingClientRect()
    return {
      x: box.left + box.width / 2 - from.left - from.width / 2,
      y: from.top + from.height / 2 - box.top - box.height / 2,
    }
  }

  /** Moves the open project's video onto its page, so the same frame simply carries on there */
  function placeVideo() {
    if (study === null) return
    const cover = findCover()
    const { video } = cards[study]
    if (cover && video.parentElement !== cover) cover.append(video)
  }

  /** The place the opened card grows into: the case study's cover. Null if it should stay. */
  function coverPlace() {
    const cover = travels && study !== null ? findCover() : null
    if (!cover) return null
    // Measured every frame, so it is right on any screen, and even if the page scrolls
    const box = cover.getBoundingClientRect()
    return { ...middleOf(box), width: box.width, height: box.height }
  }

  // ---------- Draw ----------

  function draw() {
    if (!gl || !started) return
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

    // 1 at rest and 0 as a wheel. It moves the card aside for the text, and on narrow
    // screens it opens a gap for the text below.
    const flatness = ease(1 - bend)
    const x = wheelCenter.x + (restCenter.x - wheelCenter.x) * flatness
    const y = wheelCenter.y + (restCenter.y - wheelCenter.y) * flatness
    const lightPage = paper[1] > 0.5
    // The light moves to the middle of the view while the case study appears
    const arrival = during(openness, wheel.studyFade)
    const center = { x: x * (1 - arrival), y: y * (1 - arrival) }
    glow.draw({ view, card, center, flatness, arrival, lightPage })
    // Behind an open case study there is only the light
    if (openness === 1) return

    gl.useProgram(program)
    gl.uniform2f(uniforms.center, x, y)
    gl.uniform3f(uniforms.paper, paper[0], paper[1], paper[2])

    // Everything here grows with the bend, so at rest there is no tilt at all
    const phone = isPhone()
    const stripLength = cards.length * spacing
    const tilt = ((wheel.tilt * Math.PI) / 180) * bend * (phone ? wheel.tiltPhone : 1)
    gl.uniform2f(uniforms.viewSize, view.width, view.height)
    // A smooth corner starts curving twice as far away as a round one
    const shorterSide = Math.min(card.width, card.height)
    const cornerReach = Math.min(wheel.cornerRadius * 2, shorterSide * wheel.cornerMaxShare)
    gl.uniform1f(uniforms.cornerReach, cornerReach)
    gl.uniform1f(uniforms.curvature, curvature(bend, stripLength))
    gl.uniform1f(uniforms.wheelDepth, (stripLength / (2 * Math.PI)) * bend)
    gl.uniform1f(uniforms.tilt, tilt)
    gl.uniform1f(uniforms.lean, tilt * wheel.lean)
    gl.uniform1f(uniforms.pullBack, (phone ? wheel.pullBackPhone : wheel.pullBack) * bend)
    // Opening a project blurs the cards while they fade out. The opened one is drawn last, below.
    gl.uniform1f(uniforms.blur, wheel.openBlur * during(openness, wheel.cardBlur))
    gl.uniform1f(uniforms.opacity, 1 - during(openness, wheel.cardFade))
    gl.uniform1f(uniforms.bend, bend)

    // Paint the far cards first. Soft edges mix with what's behind them, so it must be there.
    const farToNear = cards
      .map((card, index) => ({ card, offset: offsetOf(index) }))
      .filter(({ card }) => card.isReady())
      .sort((a, b) => Math.abs(b.offset) - Math.abs(a.offset))

    function drawCards(list: typeof farToNear) {
      if (!gl) return
      for (const { card, offset } of list) {
        gl.uniform1f(uniforms.cardOffset, offset * (spacing + textRoom * flatness))
        gl.uniform1f(uniforms.brightness, brightness(offset, cards.length, bend))
        gl.bindTexture(gl.TEXTURE_2D, card.texture)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, (wheel.cardSlices + 1) * 2)
      }
    }

    if (glassBox) {
      // First, the color that spills under the sidebar: the same cards, but wide and blurry.
      // "Scissor" cuts off everything outside a box. The depth buffer is off, so the real
      // cards are always painted over this.
      gl.enable(gl.SCISSOR_TEST)
      gl.disable(gl.DEPTH_TEST)
      const sharpness = canvas.width / view.width
      const { x, y, width, height } = glassBox
      gl.scissor(x * sharpness, y * sharpness, width * sharpness, height * sharpness)
      gl.uniform2f(uniforms.cardSize, card.width * wheel.spillWidth, card.height * wheel.spillHeight)
      gl.uniform2f(uniforms.spill, wheel.spillWidth, wheel.spillHeight)
      drawCards(farToNear.filter(({ offset }) => Math.abs(offset) < wheel.spillReach))
      gl.disable(gl.SCISSOR_TEST)
      gl.enable(gl.DEPTH_TEST)
    }

    gl.uniform2f(uniforms.cardSize, card.width, card.height)
    gl.uniform2f(uniforms.spill, 0, 0)
    const cover = coverPlace()
    if (!cover) {
      drawCards(farToNear)
      return
    }
    drawCards(farToNear.filter((item) => item.card !== cards[study!]))

    // The opened card stays solid, and grows until it fills the cover. The shader crops
    // the picture to the card's shape, the same way object-fit: cover does on the page.
    // The case study then fades in on top of it.
    const grown = growth(openness, closing)
    gl.uniform2f(uniforms.center, between(x, cover.x, grown), between(y, cover.y, grown))
    gl.uniform2f(
      uniforms.cardSize,
      between(card.width, cover.width, grown),
      between(card.height, cover.height, grown),
    )
    // The cover has square corners. At least 1, because the shader divides by it.
    gl.uniform1f(uniforms.cornerReach, Math.max(1, between(cornerReach, 0, grown)))
    // A hill: 0 at the start, 1 halfway and 0 again at the end
    const halfway = 4 * grown * (1 - grown)
    gl.uniform1f(uniforms.blur, wheel.growBlur * halfway)
    gl.uniform1f(uniforms.opacity, 1)
    drawCards(farToNear.filter((item) => item.card === cards[study!]))
  }

  // ---------- The loop: once per screen refresh, but only while there is something new ----------

  /** True once the pictures are in */
  let started = false
  let stopped = false
  /** The number of the frame we are waiting for. 0 means the loop is asleep. */
  let nextFrame = 0
  let lastFrame = 0

  /** Lets the glow follow whatever is at the front, or halfway between two cards */
  function updateGlow(dt: number) {
    const first = Math.floor(position)
    const at = (index: number) => cards[((index % cards.length) + cards.length) % cards.length]
    glow.update(at(first).texture, at(first + 1).texture, position - first, dt)
  }

  function showStudy(index: number | null) {
    study = index
    onStudyChange(index)
  }

  /** One frame of opening or closing a project */
  function stepOpening(dt: number) {
    // Going to the next project fades this one out first. Swap them once it's out of sight,
    // before the cards come back.
    const outOfSight = openness <= wheel.studyFade[0]
    if (wanted !== null && study !== wanted && outOfSight) showStudy(wanted)

    const goal = wanted !== null && study === wanted ? 1 : 0
    if (openness === goal) return
    // The page takes a moment to build. Start once the video is on it, or a slow phone would
    // skip the fastest part of the zoom.
    if (goal === 1 && !cards[wanted!].video.isConnected) return
    const duration = goal === 1 ? wheel.openDuration : wheel.closeDuration
    openness = stepOpenness(openness, goal, dt, duration)
    onStudyFade(during(openness, wheel.studyFade))
    if (openness === 1) onOpened()
    if (openness === 0 && wanted === null) showStudy(null)
  }

  function frame(now: number) {
    const dt = Math.max(0, now - lastFrame) / 1000
    lastFrame = now

    const quiet = dragY === null && now - lastScroll > wheel.settleDelay
    if (!settling && quiet) {
      target = snapTarget(target, direction)
      settling = true
      settleSpeed = wheel.followSpeedSettling
    }
    position = follow(position, target, dt, settling ? settleSpeed : wheel.followSpeed)

    if (now > spinUntil) energy = fadeEnergy(energy, dt, settling)
    if (settling && Math.abs(target - position) < wheel.nearlySettled) energy = 0
    const next = stepBend(bend, bendSpeed, targetBend(energy), dt)
    bend = next.bend
    bendSpeed = next.speed
    stepOpening(dt)

    placeVideo()
    playVideos()
    for (const card of cards) card.uploadNewFrame()
    updateGlow(dt)
    draw()
    reportChange()

    const opened = study === wanted && openness === (wanted === null ? 0 : 1)
    const atRest = settling && position === target && bend === 0 && opened
    if (!atRest) lastChange = now
    const glowDone = now - lastChange > wheel.glowSettle
    nextFrame = atRest && glowDone ? 0 : requestAnimationFrame(frame)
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

  /** Pulls the strip along with the finger, at most one card. Lifting it decides the rest. */
  function dragBy(amount: number) {
    target = clamp(target + amount, dragStart - 1, dragStart + 1)
    direction = Math.sign(amount)
    settling = false
    lastScroll = performance.now()
    wake()
  }

  /** The finger's speed as it lifts, in px a second. Holding still first makes it slow. */
  function swipeSpeed(now: number) {
    const recent = trail.filter(({ time }) => now - time <= wheel.swipeWindow)
    if (recent.length < 2) return 0
    const first = recent[0]
    const last = recent[recent.length - 1]
    // Only while it moved: the moment between the last move and the lift would slow it down.
    // At least one screen refresh, 16 ms, so two moves at once don't look impossibly fast.
    const time = Math.max(16, last.time - first.time)
    return ((first.y - last.y) / time) * 1000
  }

  /** Goes to a position, counted in cards, without waiting for the scrolling to stop */
  function jumpTo(next: number) {
    settleSpeed = wheel.followSpeedSettling
    energy = Math.max(energy, energyForJump(next - position))
    target = next
    settling = true
    wake()
  }

  /** A hard swipe: curls into the full wheel at once, and coasts to a position */
  function spinTo(next: number) {
    jumpTo(next)
    energy = addScroll(0, Infinity)
    spinUntil = performance.now() + wheel.spinHold
    settleSpeed = wheel.spinSettleSpeed
  }

  /** Goes to a card the short way round */
  function goTo(index: number) {
    const here = Math.round(position)
    jumpTo(here + wrap(index - here, cards.length))
  }

  /** Opens a project, or closes it with null. It animates, unless the wheel hasn't started yet. */
  function setOpen(index: number | null) {
    if (index === wanted) return
    if (index !== null) {
      // From the wheel its card travels. From another case study there is no card to see.
      if (openness === 0) {
        travels = true
        closing = false
      } else if (index !== study) {
        travels = false
      }
    } else if (openness === 1) {
      closing = true
      // Closing: only travel back if the cover hasn't been scrolled out of view
      const cover = findCover()
      travels = cover !== null && cover.getBoundingClientRect().bottom > 0
    }
    wanted = index
    if (index !== null) {
      // Bring its card to the front. From another case study, nobody sees it jump.
      const here = Math.round(position)
      target = here + wrap(index - here, cards.length)
      if (Math.abs(target - position) > 0.5) position = target
      settling = true
      settleSpeed = wheel.followSpeedSettling
      dragY = null
      energy = 0
      spinUntil = 0
    }
    if (!started) {
      // Someone followed a link straight here, so show the page as it is
      openness = index === null ? 0 : 1
      bend = 0
      showStudy(index)
      onStudyFade(openness)
    }
    wake()
  }

  /** Moves on by a number of cards. Pressing a key twice quickly moves two. */
  function step(amount: number) {
    jumpTo(Math.round(target) + amount)
  }

  // ---------- Listen for scrolling, dragging and keys ----------

  // One signal removes all of these listeners at once when the wheel stops
  const listeners = new AbortController()
  const { signal } = listeners

  // On the whole window, so it also works over the text and buttons
  window.addEventListener(
    'wheel',
    (event) => {
      // With ctrl it is a pinch, which should zoom the page as usual
      if (event.ctrlKey) return
      // An open case study scrolls like any page
      if (wanted !== null || openness > 0) return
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
      dragged = 0
      trail = [{ y: event.clientY, time: event.timeStamp }]
      // Keep getting its moves, even outside the canvas
      canvas.setPointerCapture(event.pointerId)
    },
    { signal },
  )

  canvas.addEventListener(
    'pointermove',
    (event) => {
      if (dragY === null) return
      const moved = dragY - event.clientY
      dragY = event.clientY
      const wasClick = dragged <= wheel.clickSlop
      dragged += Math.abs(moved)
      trail.push({ y: event.clientY, time: event.timeStamp })
      if (dragged <= wheel.clickSlop) return
      if (wasClick) {
        // The drag begins here. If the wheel was still spinning, this catches it.
        dragStart = Math.round(position)
        target = position
        spinUntil = 0
      }
      dragBy((moved * wheel.dragSpeed) / spacing)
    },
    { signal },
  )

  canvas.addEventListener(
    'pointerup',
    (event) => {
      if (dragY === null) return
      dragY = null
      if (dragged > wheel.clickSlop) {
        const count = cardsForSwipe(trail[0].y - event.clientY, swipeSpeed(event.timeStamp))
        if (Math.abs(count) > 1) spinTo(dragStart + count)
        else jumpTo(dragStart + count)
        return
      }
      // A click: on the front card opens it, above or below moves one card
      const box = cardSpace.getBoundingClientRect()
      const beside = event.clientX < box.left || event.clientX > box.right
      if (event.clientY < box.top) step(-1)
      else if (event.clientY > box.bottom) step(1)
      else if (!beside && isSettled()) onOpen(frontCard())
    },
    { signal },
  )

  window.addEventListener(
    'keydown',
    (event) => {
      // Leave browser shortcuts alone, like alt + left for Back
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (wanted !== null) {
        if (event.key === 'Escape') onClose()
        return
      }
      if (openness > 0) return
      const amount = KEYS[event.key]
      if (amount) {
        event.preventDefault()
        step(amount)
      } else if (event.key === 'Enter' && event.target === document.body && isSettled()) {
        // Only when nothing is focused. Otherwise Enter belongs to that button or link.
        onOpen(frontCard())
      }
    },
    { signal },
  )

  // Rare: the browser can take the graphics card away, after sleep for example
  canvas.addEventListener('webglcontextlost', onFail, { signal })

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

  function measureGlass() {
    glassBox = null
    // On phones it is a bar across the top, with the cards right behind it
    if (!glass || view.width <= wheel.topBarWidth) return
    const box = glass.getBoundingClientRect()
    const from = canvas.getBoundingClientRect()
    // A little smaller, so the square corners stay inside the sidebar's round ones
    glassBox = {
      x: box.left - from.left + wheel.spillInset,
      y: from.bottom - box.bottom + wheel.spillInset,
      width: Math.max(0, box.width - wheel.spillInset * 2),
      height: Math.max(0, box.height - wheel.spillInset * 2),
    }
  }

  const resizeObserver = new ResizeObserver(() => {
    view = { width: canvas.clientWidth, height: canvas.clientHeight }
    const space = cardSpace.getBoundingClientRect()
    card = { width: space.width, height: space.height }
    restCenter = middleOf(space)
    wheelCenter = middleOf(area.getBoundingClientRect())
    spacing = card.height + wheel.cardGap
    textRoom = view.width <= wheel.narrowWidth ? wheel.narrowTextRoom : 0
    // On phones the next card waits just below the window, so the button there isn't on top of it
    if (view.width <= wheel.topBarWidth) textRoom = canvas.getBoundingClientRect().bottom - space.bottom
    measureGlass()
    // A canvas has its own pixel count. Sharp screens need more pixels than CSS px.
    const sharpness = Math.min(window.devicePixelRatio, wheel.maxSharpness)
    canvas.width = Math.round(view.width * sharpness)
    canvas.height = Math.round(view.height * sharpness)
    // Changing the size empties the canvas, so draw now rather than next frame
    draw()
    wake()
  })
  resizeObserver.observe(canvas)
  resizeObserver.observe(cardSpace)

  // The sidebar grows when it opens, and the color under it has to keep up
  const glassObserver = new ResizeObserver(() => {
    measureGlass()
    wake()
  })
  if (glass) glassObserver.observe(glass)

  /** Light and dark have different page colors. Draws at once, so nothing shows the old one. */
  function updateColors() {
    paper = readPaper()
    draw()
    wake()
  }

  function setPaused(value: boolean) {
    paused = value
    wake()
  }

  function stop() {
    if (!gl) return
    stopped = true
    cancelAnimationFrame(nextFrame)
    listeners.abort()
    resizeObserver.disconnect()
    glassObserver.disconnect()
    glow.stop()
    for (const card of cards) card.stop()
    gl.deleteBuffer(pointBuffer)
    gl.deleteProgram(program)
  }

  return { goTo, setOpen, setPaused, updateColors, stop }
}
