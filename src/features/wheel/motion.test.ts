import { describe, expect, test } from 'vitest'
import { wheel } from '../../config/wheel'
import { addScroll, brightness, cardsForSwipe, curvature, during, energyForJump, fadeEnergy, follow, growth, snapTarget, stepBend, stepOpenness, targetBend, wrap } from './motion'

const FRAME = 1 / 60
const fullWheel = wheel.scrollForFullWheel

/** Runs the bend for a while, the way the wheel will: one frame at a time */
function runBend(start: { bend: number; speed: number }, target: number, seconds: number, dt = FRAME) {
  let state = start
  for (let time = 0; time < seconds; time += dt) {
    state = stepBend(state.bend, state.speed, target, dt)
  }
  return state
}

/** Scrolls one notch at a time and returns the most the wheel wanted to bend */
function mostBendWhile(notches: number, notchSize: number, secondsBetween: number) {
  let energy = 0
  let most = 0
  for (let i = 0; i < notches; i++) {
    energy = addScroll(energy, notchSize)
    most = Math.max(most, targetBend(energy))
    // Once it has been quiet for settleDelay, the wheel starts settling
    const scrolling = Math.min(secondsBetween, wheel.settleDelay / 1000)
    energy = fadeEnergy(energy, scrolling, false)
    energy = fadeEnergy(energy, secondsBetween - scrolling, true)
  }
  return most
}

describe('wrap', () => {
  test('leaves a nearby card where it is', () => {
    expect(wrap(1, 6)).toBe(1)
    expect(wrap(-2, 6)).toBe(-2)
  })

  test('going past the last card comes back to the first', () => {
    // On card 5 of 0 to 5, card 0 is one step ahead, not five behind
    expect(wrap(0 - 5, 6)).toBe(1)
  })

  test('going back from the first card reaches the last', () => {
    expect(wrap(5 - 0, 6)).toBe(-1)
  })

  test('still works after many turns, in both directions', () => {
    expect(wrap(601, 6)).toBe(1)
    expect(wrap(-601, 6)).toBe(-1)
  })

  test('works with an odd number of cards', () => {
    expect(wrap(4, 5)).toBe(-1)
    expect(wrap(2, 5)).toBe(2)
  })
})

describe('snapTarget', () => {
  // A notch is 100 to 120px of scrolling. The bigger the card, the smaller its share.
  test.each([400, 520, 720, 900])('one notch moves exactly one card when cards are %ipx apart', (spacing) => {
    for (const notch of [100, 120]) {
      const amount = (notch * wheel.scrollSpeed) / spacing
      expect(snapTarget(3 + amount, 1)).toBe(4)
      expect(snapTarget(3 - amount, -1)).toBe(2)
    }
  })

  test('a tiny nudge goes back to the same card', () => {
    expect(snapTarget(3.05, 1)).toBe(3)
    expect(snapTarget(2.95, -1)).toBe(3)
  })

  test('with no direction it settles on the nearest card', () => {
    expect(snapTarget(3.4, 0)).toBe(3)
    expect(snapTarget(3.6, 0)).toBe(4)
  })
})

describe('follow', () => {
  test('moves part of the way toward the target', () => {
    const position = follow(2, 3, FRAME, wheel.followSpeed)
    expect(position).toBeGreaterThan(2)
    expect(position).toBeLessThan(3)
  })

  test('is quicker while scrolling than while settling', () => {
    expect(follow(2, 3, FRAME, wheel.followSpeed)).toBeGreaterThan(
      follow(2, 3, FRAME, wheel.followSpeedSettling),
    )
  })

  test('lands exactly on the target, so the wheel can stop drawing', () => {
    let position = 2
    for (let i = 0; i < 180; i++) position = follow(position, 3, FRAME, wheel.followSpeedSettling)
    expect(position).toBe(3)
  })
})

describe('cardsForSwipe', () => {
  const slow = wheel.spinSwipeSpeed - 1

  test('a slow swipe moves one card, however long it is', () => {
    expect(cardsForSwipe(60, slow)).toBe(1)
    expect(cardsForSwipe(600, slow)).toBe(1)
    expect(cardsForSwipe(-600, -slow)).toBe(-1)
  })

  test('stopping before letting go counts as slow', () => {
    expect(cardsForSwipe(300, 0)).toBe(1)
  })

  test('a fast swipe spins, and a faster one goes further', () => {
    const [fewest, most] = wheel.spinCards
    expect(cardsForSwipe(80, wheel.spinSwipeSpeed)).toBe(fewest)
    expect(cardsForSwipe(80, wheel.spinFullSpeed)).toBe(most)
    expect(cardsForSwipe(-80, -99999)).toBe(-most)
  })

  test('a spin never lands on the card it started from', () => {
    const [fewest, most] = wheel.spinCards
    for (let count = fewest; count <= most; count++) expect(count % 5).not.toBe(0)
  })

  test('a shaky tap goes nowhere, even a quick one', () => {
    expect(cardsForSwipe(10, 5000)).toBe(0)
  })
})

describe('energy', () => {
  test('scrolling adds energy in either direction', () => {
    expect(addScroll(0.5, 0.25)).toBeCloseTo(0.75)
    expect(addScroll(0.5, -0.25)).toBeCloseTo(0.75)
  })

  test('there is a limit, so a wild scroll does not spin on for ages', () => {
    expect(addScroll(0, 1000)).toBeCloseTo(fullWheel * wheel.energyLimit)
  })

  test('it fades over time, and faster once settling', () => {
    const scrolling = fadeEnergy(1, 0.5, false)
    const settling = fadeEnergy(1, 0.5, true)
    expect(scrolling).toBeLessThan(1)
    expect(settling).toBeLessThan(scrolling)
    expect(settling).toBeGreaterThan(0)
  })

  test('it fades the same amount at any frame rate', () => {
    const twoFrames = fadeEnergy(fadeEnergy(1, FRAME / 2, false), FRAME / 2, false)
    expect(twoFrames).toBeCloseTo(fadeEnergy(1, FRAME, false))
  })
})

describe('energyForJump', () => {
  test('one card along stays nearly flat', () => {
    expect(targetBend(energyForJump(1))).toBeLessThan(0.2)
    expect(energyForJump(-1)).toBeCloseTo(energyForJump(1))
  })

  test('a far jump curls the wheel', () => {
    expect(targetBend(energyForJump(3))).toBeGreaterThan(0.8)
  })

  test('staying put adds nothing', () => {
    expect(energyForJump(0)).toBe(0)
  })
})

describe('targetBend', () => {
  test('no energy is flat and enough energy is the full wheel', () => {
    expect(targetBend(0)).toBe(0)
    expect(targetBend(fullWheel)).toBeCloseTo(1)
  })

  test('extra energy never bends past the full wheel', () => {
    expect(targetBend(fullWheel * wheel.energyLimit)).toBeCloseTo(1)
  })

  test('slow scrolling stays nearly flat', () => {
    // One notch a second, for ten seconds
    expect(mostBendWhile(10, 0.25, 1)).toBeLessThan(0.2)
  })

  test('fast scrolling reaches the full wheel', () => {
    // Ten notches in half a second
    expect(mostBendWhile(10, 0.25, 0.05)).toBeCloseTo(1)
  })
})

describe('curvature', () => {
  const stripLength = 5 * 720

  test('no bend is perfectly flat', () => {
    expect(curvature(0, stripLength)).toBe(0)
  })

  test('a full bend turns the whole strip through exactly one circle', () => {
    expect(curvature(1, stripLength) * stripLength).toBeCloseTo(2 * Math.PI * wheel.curl)
  })

  test('half a bend turns it through half as much', () => {
    expect(curvature(0.5, stripLength)).toBeCloseTo(curvature(1, stripLength) / 2)
  })
})

describe('brightness', () => {
  test('the front card is always at full brightness', () => {
    expect(brightness(0, 5, 0)).toBe(1)
    expect(brightness(0, 5, 0.5)).toBe(1)
    expect(brightness(0, 5, 1)).toBe(1)
  })

  test('at rest the cards above and below are equally darker', () => {
    expect(brightness(1, 5, 0)).toBeCloseTo(1 - wheel.neighborDim)
    expect(brightness(-1, 5, 0)).toBeCloseTo(1 - wheel.neighborDim)
  })

  test.each([5, 6])('with %i cards, one jumping from end to end is black until the wheel closes', (count) => {
    const end = count / 2
    expect(brightness(end, count, 0)).toBeCloseTo(0)
    expect(brightness(end, count, 0.7)).toBeCloseTo(0)
    expect(brightness(end, count, 1)).toBeCloseTo(1)
  })
})

describe('stepBend', () => {
  test('moves toward the target a little at a time', () => {
    const { bend } = stepBend(0, 0, 1, FRAME)
    expect(bend).toBeGreaterThan(0)
    expect(bend).toBeLessThan(0.1)
  })

  test('reaches the full wheel without shooting past it', () => {
    let state = { bend: 0, speed: 0 }
    for (let i = 0; i < 180; i++) {
      state = stepBend(state.bend, state.speed, 1, FRAME)
      expect(state.bend).toBeLessThanOrEqual(1)
    }
    expect(state.bend).toBeCloseTo(1)
  })

  test('curls faster than it flattens', () => {
    const curled = runBend({ bend: 0, speed: 0 }, 1, 0.3).bend
    const flattened = 1 - runBend({ bend: 1, speed: 0 }, 0, 0.3).bend
    expect(curled).toBeGreaterThan(flattened)
  })

  test('ends at exactly 0, so the wheel can stop drawing', () => {
    expect(runBend({ bend: 1, speed: 0 }, 0, 3)).toEqual({ bend: 0, speed: 0 })
  })

  test('feels nearly the same at 60 and 120 frames a second', () => {
    const at60 = runBend({ bend: 0, speed: 0 }, 1, 0.25, 1 / 60).bend
    const at120 = runBend({ bend: 0, speed: 0 }, 1, 0.25, 1 / 120).bend
    expect(Math.abs(at60 - at120)).toBeLessThan(0.05)
  })

  test('a long pause, like switching tabs, does not make it jump wildly', () => {
    const { bend } = stepBend(0, 0, 1, 30)
    expect(bend).toBeGreaterThanOrEqual(0)
    expect(bend).toBeLessThanOrEqual(1)
  })
})

describe('opening a project', () => {
  /** Counts the seconds until the opening gets where it is going */
  function secondsToReach(goal: 0 | 1, duration: number) {
    let openness: number = 1 - goal
    let frames = 0
    while (openness !== goal && frames < 1000) {
      openness = stepOpenness(openness, goal, FRAME, duration)
      frames++
    }
    return frames * FRAME
  }

  test('takes openDuration, and closing takes closeDuration', () => {
    expect(secondsToReach(1, wheel.openDuration)).toBeCloseTo(wheel.openDuration, 1)
    expect(secondsToReach(0, wheel.closeDuration)).toBeCloseTo(wheel.closeDuration, 1)
  })

  test('one very slow frame does not skip the animation', () => {
    expect(stepOpenness(0, 1, 5, wheel.openDuration)).toBeLessThan(0.1)
  })

  test('a part does nothing before it starts and stays finished after it ends', () => {
    expect(during(0.2, [0.32, 0.8])).toBe(0)
    expect(during(0.9, [0.32, 0.8])).toBe(1)
  })

  test('the card grows fast at first and lands softly, both ways', () => {
    const [start, end] = wheel.cardGrow
    const early = start + (end - start) * 0.25
    const late = start + (end - start) * 0.75
    expect(growth(early, false)).toBeGreaterThan(0.5)
    // Closing starts at the late end
    expect(growth(late, true)).toBeLessThan(0.5)
    for (const closing of [false, true]) {
      expect(growth(0, closing)).toBe(0)
      expect(growth(1, closing)).toBe(1)
    }
  })

  test('the card is gone before the case study starts to appear', () => {
    expect(during(wheel.cardFade[1], wheel.studyFade)).toBe(0)
  })
})
