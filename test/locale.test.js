import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CHALLENGES, MODES, buildSignpostHint, turnPhrase } from '../src/walk/game.js'
import { edges } from '../src/walk/network.js'
import { french } from '../src/walk/fr-CA.js'
import { t, distance, collisions } from '../src/walk/locale.js'

test('Québec French covers modes, route descriptions and every turn', () => {
  for (const mode of MODES) {
    for (const field of ['label', 'short', 'blurb']) assert.ok(french[mode[field]], mode[field])
  }
  for (const c of CHALLENGES) assert.ok(french[c.blurb], c.blurb)
  for (const angle of [-3, -1.5, -0.6, 0, 0.6, 1.5, 3]) assert.ok(french[turnPhrase(angle)])
  for (const { section: { notes } } of edges) {
    assert.doesNotMatch(french[notes] ?? notes, /\b(the|to|toward|stairs|steps|escalators|and|doors|shops|left|right|through|past)\b/i)
  }
})

test('French distances, plurals and signpost instructions follow the active language', tCase => {
  globalThis.document = { documentElement: { lang: 'fr-CA' } }
  tCase.after(() => { delete globalThis.document })
  assert.equal(distance(2357), '2,36 km')
  assert.equal(distance(594), '594 m')
  assert.equal(collisions(0), '0 collision')
  assert.equal(collisions(2), '2 collisions')
  const edge = edges[0]
  const trip = { length: 80, sample: () => ({ y: 4 }), marks: [{ s: 25, node: { mark: 'Chinatown' } }] }
  const hint = buildSignpostHint({ y: 0 }, trip, 0, edge, 'Chinatown')
  assert.match(hint, /25 m.*Quartier chinois.*Montez/)
  assert.equal(t('Place Ville Marie'), 'Place Ville Marie')
  document.documentElement.lang = 'en-CA'
  assert.equal(t('Chinatown'), 'Chinatown')
  assert.equal(distance(2357), '2.36 km')
})
