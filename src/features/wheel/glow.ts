/*
  The light behind the cards, like LEDs behind a TV. It takes three passes:

  1. average: shrink the front picture to 32 x 30, and let that change slowly
  2. spread:  carry its edge colors outwards and blur them, on a small canvas
  3. finish:  scale that up to the full screen and add grain

  Passes 1 and 2 draw into a texture instead of onto the screen. WebGL does that
  through a "framebuffer", which only says: draw into this texture, please.
*/
import { wheel } from '../../config/wheel'
import { averageShader, finishShader, fullScreenShader, spreadShader } from './glowShaders'
import { ease } from './motion'
import { createProgram } from './program'

/** The size of the tiny picture. Nearly the same shape as a card. */
const TINY = { width: 32, height: 30 }

type Size = { width: number; height: number }

export type GlowScene = {
  /** Size of the view and of the front card, in px */
  view: Size
  card: Size
  /** The middle of the front card, from the middle of the view, in px, with y pointing up */
  center: { x: number; y: number }
  /** 1 at rest, 0 as a wheel */
  flatness: number
  /** 0 is the wheel, 1 is an open case study */
  arrival: number
  lightPage: boolean
}

/** A texture we can draw into */
function createTarget(gl: WebGL2RenderingContext, precise: boolean) {
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  const size = { width: 0, height: 0 }
  function resize(width: number, height: number) {
    if (width === size.width && height === size.height) return
    size.width = width
    size.height = height
    gl.bindTexture(gl.TEXTURE_2D, texture)
    // Normal pixels have 256 steps, which shows as bands in soft light. These have more.
    const format = precise ? gl.RGBA16F : gl.RGBA8
    const type = precise ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE
    gl.texImage2D(gl.TEXTURE_2D, 0, format, width, height, 0, gl.RGBA, type, null)
  }
  resize(1, 1)

  const framebuffer = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)

  return {
    texture,
    resize,
    /** Everything drawn after this lands in the texture */
    use() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
      gl.viewport(0, 0, size.width, size.height)
    },
    stop() {
      gl.deleteFramebuffer(framebuffer)
      gl.deleteTexture(texture)
    },
  }
}

export function createGlow(gl: WebGL2RenderingContext) {
  // Not every graphics card can draw into the finer pixels
  const precise = Boolean(
    gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float'),
  )
  const tiny = createTarget(gl, precise)
  tiny.resize(TINY.width, TINY.height)
  const soft = createTarget(gl, precise)

  const average = createProgram(gl, fullScreenShader, averageShader)
  const spread = createProgram(gl, fullScreenShader, spreadShader)
  const finish = createProgram(gl, fullScreenShader, finishShader)

  const averageUniforms = {
    next: gl.getUniformLocation(average, 'next'),
    share: gl.getUniformLocation(average, 'share'),
    amount: gl.getUniformLocation(average, 'amount'),
  }
  const spreadUniforms = {
    pixelSize: gl.getUniformLocation(spread, 'pixelSize'),
    center: gl.getUniformLocation(spread, 'center'),
    halfCard: gl.getUniformLocation(spread, 'halfCard'),
    reach: gl.getUniformLocation(spread, 'reach'),
    strength: gl.getUniformLocation(spread, 'strength'),
  }
  const finishUniforms = {
    canvasSize: gl.getUniformLocation(finish, 'canvasSize'),
    sharpness: gl.getUniformLocation(finish, 'sharpness'),
    lightPage: gl.getUniformLocation(finish, 'lightPage'),
  }

  /** One triangle, big enough to cover everything */
  function fill() {
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  /**
   * Pass 1. Moves the tiny picture a little closer to what's at the front now.
   * Between two cards it mixes both: share is 0 on the first and 1 on the second.
   */
  function update(first: WebGLTexture, second: WebGLTexture, share: number, dt: number) {
    gl.disable(gl.DEPTH_TEST)
    tiny.use()
    gl.useProgram(average)
    gl.uniform1i(averageUniforms.next, 1)
    gl.uniform1f(averageUniforms.share, ease(share))
    // The old picture stays, and the new one is painted over it, slightly see-through
    gl.uniform1f(averageUniforms.amount, 1 - Math.exp(-wheel.glowSpeed * dt))
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, second)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, first)
    fill()
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.enable(gl.DEPTH_TEST)
  }

  /** Passes 2 and 3. Paints the light onto the screen, so call it before drawing the cards. */
  function draw({ view, card, center, flatness, arrival, lightPage }: GlowScene) {
    gl.disable(gl.DEPTH_TEST)

    soft.resize(
      Math.ceil(view.width / wheel.glowShrink),
      Math.ceil(view.height / wheel.glowShrink),
    )
    soft.use()
    gl.useProgram(spread)
    gl.bindTexture(gl.TEXTURE_2D, tiny.texture)
    // As a wheel, the front card looks a bit smaller, so its light does too
    const size = (0.8 + 0.2 * flatness) * (1 + wheel.openGlowGrow * arrival)
    gl.uniform1f(spreadUniforms.pixelSize, wheel.glowShrink)
    gl.uniform2f(spreadUniforms.center, view.width / 2 + center.x, view.height / 2 + center.y)
    gl.uniform2f(spreadUniforms.halfCard, (card.width / 2) * size, (card.height / 2) * size)
    gl.uniform1f(spreadUniforms.reach, Math.max(view.width, view.height) * wheel.glowReach)
    gl.uniform1f(spreadUniforms.strength, wheel.glow * (1 - wheel.openGlowDim * arrival))
    fill()

    const { width, height } = gl.canvas
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, width, height)
    gl.useProgram(finish)
    gl.bindTexture(gl.TEXTURE_2D, soft.texture)
    gl.uniform2f(finishUniforms.canvasSize, width, height)
    gl.uniform1f(finishUniforms.sharpness, width / view.width)
    gl.uniform1i(finishUniforms.lightPage, lightPage ? 1 : 0)
    fill()

    gl.enable(gl.DEPTH_TEST)
  }

  function stop() {
    tiny.stop()
    soft.stop()
    for (const program of [average, spread, finish]) gl.deleteProgram(program)
  }

  return { update, draw, stop }
}
