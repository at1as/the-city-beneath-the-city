import { guideWalk } from '../src/tour.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { move, height, gateClosed, clock, nearby, walkable, spawn, high, area } from '../src/route.js'

test('Walk along the escalator and upper passage, then around the gallery to the train hall', () => {
  const p = { ...spawn }
  for (const [x, z] of [
    [-1.25, -24],
    [1.25, -24],
    [1.25, -91],
    [28, -91],
    [28, -116],
    [1, -116],
    [1, -141],
    [21, -141],
  ]) {
    move(p, x - p.x, z - p.z, false)
    assert.ok(Math.hypot(x - p.x, z - p.z) < 0.01)
  }
  assert.equal(area(p.x, p.z), 3)
  assert.equal(nearby(p, new Set(), false).index, 1)
})
test('scheduled closure blocks the shortcut without blocking the lift', () => {
  const p = { x: 0, z: -51 }
  move(p, 0, -33, true)
  assert.ok(p.z > -68)
  assert.equal(nearby(p, new Set(), true).type, 'closed')
  move(p, 0, -51 - p.z, true)
  move(p, -22, 0, true)
  assert.equal(nearby(p, new Set(), true).type, 'lift')
  assert.equal(gateClosed(45, false), true)
  assert.equal(gateClosed(44.99, false), false)
  assert.equal(gateClosed(200, true), false)
})
test('level transitions and game clock', () => {
  assert.equal(height(1, -13.5), high / 2)
  assert.equal(height(1, -80.5), high / 2)
  assert.equal(height(1, -32.5), high / 2)
  assert.deepEqual([0, 30, 119.9, 120].map(clock), ['20:52', '20:54', '20:59', '21:00'])
})
test('walls keep the player inside, even across large steps', () => {
  const p = { ...spawn }
  move(p, 300, 0, false)
  assert.ok(p.x < 6 && walkable(p.x, p.z, false))
  assert.ok(!walkable(-2.5, -12, false))
  assert.equal(nearby({ x: -6, z: -4 }, new Set([0]), false).text, 'View postcard')
})

test('Central stair wells and dividers are not walkable', () => {
  for (const x of [6, 13.5, 21, 28.5, 36, 43.5, 51]) assert.equal(walkable(x, -146, false), false)
  assert.ok(!walkable(0, -32, false) && !walkable(0, -79, false))
})

test('guided walk visits all four districts and ends facing the boarding stairs', () => {
  const p = { ...spawn },
    seen = new Set()
  let s = 0
  for (let i = 0; s !== null && i < 7200; i++) {
    s = guideWalk(p, s, 1 / 30)
    assert.ok(walkable(p.x, p.z, false))
    seen.add(area(p.x, p.z))
  }
  assert.deepEqual([...seen], [0, 1, 2, 3])
  assert.equal(s, null)
  assert.equal(nearby(p, new Set(), false)?.index, 1)
  assert.ok(Math.cos(p.yaw) < -0.8)
})
