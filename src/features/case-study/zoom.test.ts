import { expect, test } from 'vitest'
import { viewer } from '../../config/viewer'
import { keepOnScreen, measure, WHOLE_PICTURE, zoomAt } from './zoom'

const phone = { width: 390, height: 844 }
const picture = { width: 366, height: 206 }

test('the spot under the fingers stays put while zooming', () => {
  const point = { x: 100, y: -40 }
  const before = { x: 20, y: 10, scale: 1.5 }
  const after = zoomAt(before, 3, point)
  // Where that spot is on the picture itself, before and after
  expect((point.x - after.x) / after.scale).toBeCloseTo((point.x - before.x) / before.scale)
  expect((point.y - after.y) / after.scale).toBeCloseTo((point.y - before.y) / before.scale)
})

test('zoom stays between the whole picture and the most allowed', () => {
  expect(zoomAt(WHOLE_PICTURE, 0.2, { x: 50, y: 50 })).toEqual(WHOLE_PICTURE)
  expect(zoomAt(WHOLE_PICTURE, 99, { x: 0, y: 0 }).scale).toBe(viewer.maxZoom)
})

test('a picture that fits on the screen stays in the middle', () => {
  const { x, y } = keepOnScreen({ x: 90, y: -200, scale: 1 }, picture, phone)
  expect(x).toBeCloseTo(0)
  expect(y).toBeCloseTo(0)
})

test('a zoomed picture stops at its edges', () => {
  const { x, y } = keepOnScreen({ x: 9999, y: 9999, scale: 2 }, picture, phone)
  expect(x).toBe((366 * 2 - 390) / 2)
  // Twice as tall still fits on a phone, so it can't move up or down
  expect(y).toBe(0)
})

test('two fingers have a middle and a distance, one finger has no distance', () => {
  expect(measure([{ x: 0, y: 0 }, { x: 30, y: 40 }])).toEqual({ x: 15, y: 20, apart: 50 })
  expect(measure([{ x: 7, y: 9 }])).toEqual({ x: 7, y: 9, apart: 0 })
})
