import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { inflateRawSync } from 'node:zlib'
import { castCrowd, gestures, traits } from '../src/walk/personality.js'
import { crowdPlan } from '../src/walk/crowdPlan.js'
import { sample } from '../src/walk/crowdMotion.js'

const bytes = inflateRawSync(readFileSync(new URL('../src/walk/commuters.bin', import.meta.url)))
const header = 4 + bytes.readUInt32LE()
const models = JSON.parse(bytes.subarray(4, header).toString())
for (const m of models) m.bones = m.bones.map(([x, y, z]) => ({ x, y, z }))
const cast = castCrowd(crowdPlan(), models)
const people = cast.map((p) => ({ ...p, traits: traits(p, models[p.variant]) }))

test('each bundled commuter has a complete rig, both expression weights and three valid index sets', () => {
  let cursor = header
  for (const m of models) {
    assert.equal(m.bones.length, 15)
    assert.ok(m.eye.every(Number.isFinite) && m.eye[1] > m.bones[2].y && m.eye[1] < m.height)
    let blink = 0,
      smile = 0
    for (let v = 0; v < m.n; v++, cursor += 22) {
      for (let i = 15; i <= 17; i++) if (bytes[cursor + i] >= 15) assert.fail('Invalid joint')
      blink += Math.abs(bytes.readInt8(cursor + 20))
      smile += Math.abs(bytes.readInt8(cursor + 21))
    }
    assert.ok(blink > 0 && smile > 0)
    assert.equal(m.lods.length, 3)
    assert.ok(m.lods[0] === m.m && m.lods[0] > m.lods[1] && m.lods[1] > m.lods[2] && m.lods[2] > 0)
    for (const length of m.lods) {
      assert.equal(length % 3, 0)
      for (let i = 0; i < length; i++, cursor += 2)
        if (bytes.readUInt16LE(cursor) >= m.n) assert.fail('Invalid triangle')
    }
  }
  assert.equal(cursor, bytes.length)
})

test('the same route casts the same people and companions have distinct features', () => {
  const variants = cast.map((p) => p.variant)
  assert.deepEqual(
    castCrowd(crowdPlan(), models).map((p) => p.variant),
    variants,
  )
  assert.equal(new Set(variants).size, models.length)
  assert.ok(models.length >= 32)
  assert.ok(new Set(models.map((m) => m.skin)).size >= 20)
  assert.ok(new Set(models.map((m) => m.look)).size >= 11)
  assert.ok(new Set(people.map((p) => p.traits.tempo)).size >= 6)
  for (const p of people) {
    const a = models[p.variant]
    if (p.seated) assert.notEqual(a.look, 6)
    assert.deepEqual(traits(p, a), p.traits)
    assert.ok(p.traits.step > 0.8 && p.traits.step < 1.75)
    for (const q of people) {
      if (p.party !== q.party || p.id >= q.id) continue
      const b = models[q.variant]
      for (const key of ['skin', 'cut', 'look']) assert.notEqual(a[key], b[key])
      assert.notEqual(p.traits.step, q.traits.step)
      assert.notEqual(p.traits.seed, q.traits.seed)
    }
  }
})

test('gestures respond to shopping, available hands and companions, and settle between actions', () => {
  const seen = new Set()
  for (const p of people) {
    const { item } = p.traits
    let open = false,
      closed = false,
      drinking = false
    for (let i = 0; i < 750; i++) {
      const t = i / 25
      p.s = sample(p, t)
      const g = gestures(p, t)
      if (!Object.values(g).every(Number.isFinite)) assert.fail('Invalid pose on ' + p.id)
      if (g.blink > 0.8) closed = true
      if (!g.blink) open = true
      if (g.sip > 0.95) drinking = true
      assert.ok(Math.abs(g.eyesX) < 0.35 && Math.abs(g.eyesY) < 0.35)
      if (g.read) assert.equal(item, 'phone')
      if (g.glanceWrist) assert.equal(item, null)
      assert.ok(g.speech >= 0 && g.speech <= 1)
      if (g.speech) assert.ok(p.partner)
      if (g.point) assert.equal(p.s.action, 'browse')
      for (const k of ['hand', 'sip', 'glanceWrist', 'point', 'speech', 'read'])
        if (g[k] > 0.4) seen.add(k)
    }
    assert.ok(open && closed)
    assert.equal(drinking, item === 'coffee')
  }
  assert.deepEqual([...seen].sort(), ['glanceWrist', 'hand', 'point', 'read', 'sip', 'speech'])
})

test('companions take turns speaking and have independent blink timing', () => {
  const p = people.find((p) => p.partner && p.member === 0)
  const q = people.find((q) => q.party === p.party && q.member === 1)
  let turns = 0
  for (let i = 0; i < 600; i++) {
    const t = i / 30
    p.s = sample(p, t)
    q.s = sample(q, t)
    const a = gestures(p, t),
      b = gestures(q, t)
    assert.equal(a.speech * b.speech, 0)
    if (a.speech > 0.3) turns |= 1
    if (b.speech > 0.3) turns |= 2
    if (Math.abs(a.blink - b.blink) > 0.6) turns |= 4
  }
  assert.equal(turns, 7)
})
