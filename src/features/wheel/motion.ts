/*
  How the wheel moves: numbers in, numbers out. No drawing, no React, no browser.
  Positions are counted in cards: 2 is the third card, 2.5 is halfway to the next.
  Energy is built up by scrolling. Bend goes from 0 (flat) to 1 (full wheel).
*/
import { wheel } from '../../config/wheel'

/** A frame never counts for more than this many seconds, however long the browser was away */
const LONGEST_FRAME = 0.05

/** Closer to the target than anyone could see: under half a px, in cards */
const CLOSE_ENOUGH = 0.0004

/** Closer to flat than anyone could see */
const FLAT_ENOUGH = 0.001

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/** A value part of the way from one number to another: 0 is the first, 1 is the second */
export function between(from: number, to: number, share: number) {
  return from + (to - from) * share
}

/** An S-shaped curve from 0 to 1: slow to start, slow to finish */
export function ease(share: number) {
  const x = clamp(share, 0, 1)
  return x * x * (3 - 2 * x)
}

/** How far along one part of a movement is: 0 before it starts, 1 after it ends */
export function during(share: number, [start, end]: readonly [number, number]) {
  return ease((share - start) / (end - start))
}

/** Starts at full speed and slows to a stop */
export function easeOut(share: number) {
  return 1 - (1 - clamp(share, 0, 1)) ** 3
}

/**
 * How far the clicked card has grown, from 0 to 1. Closing runs backwards, so its curve is
 * turned around too. That way the card starts fast and lands softly in both directions.
 */
export function growth(openness: number, closing: boolean) {
  const [start, end] = wheel.cardGrow
  const share = (openness - start) / (end - start)
  return closing ? 1 - easeOut(1 - share) : easeOut(share)
}

/** Moves the opening one frame closer to 0 (the wheel) or 1 (the case study) */
export function stepOpenness(openness: number, goal: 0 | 1, dt: number, duration: number) {
  const step = Math.min(LONGEST_FRAME, dt) / duration
  return clamp(goal === 1 ? openness + step : openness - step, 0, 1)
}

/**
 * Keeps an offset within half a turn, so the list loops.
 * With 6 cards, 5 steps ahead becomes 1 step back.
 */
export function wrap(offset: number, count: number) {
  const half = count / 2
  // In JavaScript -1 % 6 is -1. Adding count and using % again makes it 5.
  const turned = (((offset + half) % count) + count) % count
  return turned - half
}

/** Which card to settle on. Direction is 1, -1, or 0 for simply the nearest. */
export function snapTarget(position: number, direction: number) {
  return Math.round(position + direction * wheel.snapLean)
}

/** Moves the position one frame closer to its target: quick at first, then easing in */
export function follow(position: number, target: number, dt: number, speed: number) {
  const next = target + (position - target) * Math.exp(-speed * dt)
  return Math.abs(target - next) < CLOSE_ENOUGH ? target : next
}

/**
 * How many cards a swipe moves. A slow one moves to the next card, however long it is.
 * A fast one spins the wheel, and the faster it is the further it goes.
 * Moved is in px and speed in px a second. Below 0 is back up the list.
 */
export function cardsForSwipe(moved: number, speed: number) {
  if (Math.abs(moved) < wheel.swipeMinDistance) return 0
  if (Math.abs(speed) < wheel.spinSwipeSpeed) return Math.sign(moved)

  const [fewest, most] = wheel.spinCards
  const share = (Math.abs(speed) - wheel.spinSwipeSpeed) / (wheel.spinFullSpeed - wheel.spinSwipeSpeed)
  return Math.sign(speed) * Math.round(fewest + (most - fewest) * clamp(share, 0, 1))
}

/** Stores scrolling as energy, up to a limit. Amount is in cards, either direction. */
export function addScroll(energy: number, amount: number) {
  const limit = wheel.scrollForFullWheel * wheel.energyLimit
  return Math.min(limit, energy + Math.abs(amount))
}

/** The energy for jumping straight to a card. The first half a card or so is free. */
export function energyForJump(distance: number) {
  const energy = (Math.abs(distance) - 0.6) * wheel.scrollForFullWheel * wheel.jumpCurl
  return clamp(energy, 0, wheel.scrollForFullWheel)
}

/** Lets energy drain away. dt is the time since the last frame, in seconds. */
export function fadeEnergy(energy: number, dt: number, settling: boolean) {
  const rate = settling ? wheel.energyFadeSettling : wheel.energyFade
  return energy * Math.exp(-rate * dt)
}

/** Turns energy into how far the wheel should bend, from 0 to 1 */
export function targetBend(energy: number) {
  const share = Math.min(1, energy / wheel.scrollForFullWheel)
  return wheel.gentleStart * ease(share) + (1 - wheel.gentleStart) * share
}

/**
 * Moves the bend one frame closer to its target, like a spring that never bounces.
 * One part pulls toward the target, the other slows it down as it gets there.
 */
export function stepBend(bend: number, speed: number, target: number, dt: number) {
  const time = Math.min(LONGEST_FRAME, dt)
  const stiffness = target > bend ? wheel.curlSpeed : wheel.flattenSpeed
  const pull = stiffness * stiffness * (target - bend)
  const drag = 2 * stiffness * speed

  const nextSpeed = speed + (pull - drag) * time
  const nextBend = bend + nextSpeed * time

  // A spring gets closer forever. Stopping it lets the wheel stop drawing.
  const still = Math.abs(nextBend) < FLAT_ENOUGH && Math.abs(nextSpeed) < FLAT_ENOUGH * 10
  if (target < FLAT_ENOUGH && still) return { bend: 0, speed: 0 }

  return { bend: nextBend, speed: nextSpeed }
}

/**
 * How sharply the strip curves: 0 is flat, and 1 / radius closes it into a circle.
 * The strip's length is the circle's edge, which is 2 x pi x radius.
 */
export function curvature(bend: number, stripLength: number) {
  const radius = stripLength / (2 * Math.PI)
  return (bend * wheel.curl) / radius
}

/** How bright a card is, from 0 (black) to 1. Offset is how many cards from the front it is. */
export function brightness(offset: number, count: number, bend: number) {
  const away = Math.abs(offset)

  // At rest, the cards above and below step back. The bend brings them up again.
  const flatness = ease(1 - bend)
  const neighbor = 1 - wheel.neighborDim * flatness * Math.min(1, away)

  // A card at the end of the strip jumps to the other end as the list loops.
  // Until the two ends meet, that would show, so it goes dark first.
  const nearEnd = clamp((away - (count / 2 - 0.9)) / 0.8, 0, 1)
  const closed = clamp((bend * wheel.curl - 0.8) / 0.18, 0, 1)
  const end = 1 - nearEnd * (1 - closed)

  return neighbor * end
}
