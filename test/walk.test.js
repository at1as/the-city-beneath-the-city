import { crowdPlan } from '../src/walk/crowdPlan.js'
import {
  itinerary as socialTrip,
  sample,
  clearSpace,
  placeCrowd,
  passRider,
} from '../src/walk/crowdMotion.js'
import { footfall, solveLeg } from '../src/walk/gait.js'
import { concourse, hallCeiling } from '../src/walk/network.js'
import { landingOffset, risers, treadOffset } from '../src/walk/elevations.js'
import { alignment } from '../src/walk/evidence.js'
import { counters, gates } from '../src/walk/desjardinsPlan.js'
import { doorway, furniture } from '../src/walk/favreauPlan.js'
import {
  streetCoords,
  cornerBins,
  westSeats,
  blockedOutside,
  streetPoint,
  benches,
  boards,
  alleyTrees,
  racks,
  flowerTubs,
  exitDoors,
} from '../src/walk/streetPlan.js'
import { galleryPillars, groundCuts, groundPoint, controls, unit015 } from '../src/walk/eastPlan.js'
import { CHALLENGES, recordForWalk } from '../src/walk/game.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  pvm,
  gallery,
  gare,
  bona,
  victoria,
  palais,
  armes,
  atrium,
  placeLanding,
  pinkTrees,
  inGaleries,
  vestibuleA,
  rayons,
  edges,
  nodes,
  stations,
  staircases,
  start,
  fork,
  plaza,
  chinatown,
  door,
  len,
  point,
} from '../src/walk/network.js'
import {
  cdpDoors,
  stepHeight,
  waiting,
  victoriaFlight,
  citeGates,
  itinerary,
  height,
  move,
  walkable,
} from '../src/walk/navigation.js'
import { lonLat, project, registration, residuals, toSheet } from '../src/walk/survey.js'

test('records require a complete challenge from its own start to the matching destination', () => {
  for (const { from, to, id } of CHALLENGES) {
    const { x, y, z } = from
    assert.equal(recordForWalk({ x, y, z }, to), id)
    const walk = itinerary(from, to)
    assert.equal(recordForWalk(walk.sample(walk.length - 34), to), undefined)
    assert.equal(recordForWalk({ x, y: y + 1, z }, to), undefined)
  }
  assert.equal(recordForWalk(gallery, chinatown), undefined)
  assert.equal(recordForWalk(start, plaza), 'eaton-desjardins')
  assert.equal(recordForWalk(start, chinatown), 'eaton-chinatown')
})

test('both directions stay inside one navigable surface, including bends, stairs and portals', () => {
  for (const e of edges) {
    // The centre of the paired escalator has just 1.18 m between balustrades.
    const narrow =
      [...e.a.edges, ...e.b.edges].some((q) => ['palLift', 'viaductLift'].includes(q.kind)) ||
      (e.kind === 'eastHall' && e.width > 6) ||
      (e.kind === 'transfer' &&
        (e.rise < -3 || [...e.a.edges, ...e.b.edges].some((other) => other.rise < -3)))
    for (const offset of narrow ? [-0.2, 0, 0.2] : [-0.38, 0, 0.38]) {
      for (let i = 0; i < e.d; i += 0.2) {
        const p = point(e, i, offset)
        assert.ok(walkable(p), 'Unwalkable edge ' + e.id + ' at ' + i + ' lateral ' + offset)
        if (!offset) assert.ok(Math.abs(height(p.x, p.z) - p.y) < 0.001)
      }
    }
    const next = e.b.edges.find((q) => q !== e)
    if (
      next &&
      e.b !== victoria &&
      e.b !== vestibuleA &&
      !inGaleries(e) &&
      !inGaleries(next) &&
      next.kind !== 'exit' &&
      !['station', 'plaza', 'riopelle'].includes(e.kind) &&
      !['station', 'plaza', 'riopelle'].includes(next.kind)
    ) {
      const l = e.left[1],
        r = next.left[0],
        n = e.b
      assert.ok(
        Math.abs((l.x - n.x) * (r.z - n.z) - (l.z - n.z) * (r.x - n.x)) < 0.001,
        'Mismatched floor end on ' + e.id,
      )
    }
  }
})
test('the local walk enters PVM after two long climbs and the McGill College steps', () => {
  const trip = itinerary(start, gallery)
  assert.ok(Math.abs(trip.length - 265.04) < 0.01)
  for (let s = 217; s < 252; s++) assert.ok(Math.abs(trip.sample(s).x - pvm.x) < 0.001)
  assert.ok(gallery.x < pvm.x)
  assert.ok(Math.abs(itinerary(start, pvm).length - 216.34) < 0.01)
  assert.deepEqual(
    edges.filter((e) => e.id < pvm.id && e.rise).map((e) => e.b.y),
    [3.45, 4.42, 7.65],
  )
})
test('the guide leaves each side lane at the landing and passes between the open doors', () => {
  for (const edge of edges.filter((e) => ['hotel', 'passage'].includes(e.kind) && e.rise)) {
    for (const side of [1, -1])
      for (const goal of [start, gare]) {
        const p = point(edge, edge.d * 0.45, side * 2)
        const path = itinerary(p, goal)
        for (let i = 0; i < 14; i += 0.05) {
          const q = path.sample(i)
          assert.ok(walkable(q, 0.23))
          assert.ok(Math.abs(height(q.x, q.z) - q.y) < 0.02)
        }
      }
  }
})
test('the route branches at Guy-Favreau, and only the Chinatown walk goes outdoors', () => {
  const toD = itinerary(start, plaza),
    toC = itinerary(start, chinatown)
  assert.deepEqual(
    toD.marks.slice(0, 6).map((m) => m.node),
    toC.marks.slice(0, 6).map((m) => m.node),
  )
  assert.equal(toD.marks[5].node, fork)
  assert.equal(toC.marks[6].node, door)
  assert.ok(Math.abs(toD.length - 2357.313) < 0.01)
  assert.ok(Math.abs(toC.length - 2285.642) < 0.01)
  assert.ok(
    Math.abs(itinerary(plaza, chinatown).length - (toD.length + toC.length - 2 * toC.marks[5].s)) < 1e-6,
  )
  assert.ok(Math.abs(itinerary(door, chinatown).length - 136) < 0.1)
})
test('all landmarks are connected in both directions', () => {
  for (const a of stations)
    for (const b of stations) {
      const outward = itinerary(a, b),
        back = itinerary(b, a)
      assert.ok(Math.abs(outward.length - back.length) < 0.001)
      assert.ok(len(outward.sample(0), a) < 0.001)
      assert.ok(len(outward.sample(outward.length), b) < 0.001)
      for (let s = 0; s < outward.length; s += 4.174) {
        assert.ok(len(outward.sample(s), back.sample(back.length - s)) < 0.001)
      }
    }
  assert.equal(nodes.length, edges.length + 1)
})
test('manual input respects walls and auto-walk can rejoin from behind obstructions', () => {
  const p = { x: start.x, y: start.y, z: start.z }
  move(p, 100, 0)
  assert.ok(walkable(p))
  assert.ok(p.x - start.x < 8.5)
  for (const q of [
    { x: 601, z: 241.3 },
    { x: -102, z: 517 },
    { x: -112, z: 91 },
  ]) {
    q.y = height(q.x, q.z)
    assert.ok(walkable(q))
    const trip = itinerary(q, plaza)
    for (let s = 0; s < trip.length; s += 0.17)
      assert.ok(walkable(trip.sample(s), 0.23), 'Route rejoin at ' + s)
  }
})
test('plan coordinates round-trip and Géobase registration stays within the measured bounds', () => {
  for (const key in registration) {
    assert.ok(Math.max(...residuals(key)) < 7.6)
    for (const [, , , x, z] of registration[key].pairs) {
      const [a, b] = project(key, ...toSheet(key, { x, z }))
      assert.ok(Math.hypot(a - x, b - z) < 1e-6)
    }
  }
  const [lng, lat] = lonLat({ x: 736.26, z: 511.57 })
  assert.ok(Math.abs(lng + 73.56086) < 0.0001 && Math.abs(lat - 45.50692) < 0.0001)
})

test('the station walk descends between the doors and the market and enters the west end of the hall', () => {
  const trip = itinerary(gallery, gare)
  assert.ok(Math.abs(trip.length - 328.938) < 0.01)
  assert.ok(Math.abs(trip.length - itinerary(gare, gallery).length) < 0.001)
  assert.ok(trip.sample(205).y > trip.sample(220).y)
  assert.equal(trip.sample(230).y, gare.y)
  assert.ok(trip.sample(315).x < -180)
  for (let i = 0; i < trip.length; i += 0.15) assert.ok(walkable(trip.sample(i)))
})

test('Bonaventure drops twice before climbing from Le Passage into level 1', () => {
  const path = itinerary(gare, bona)
  assert.ok(Math.abs(path.length - 340.036) < 0.01)
  assert.deepEqual(
    [0, 127.7, 136.7, 185.7, 216.7].map((s) => +path.sample(s).y.toFixed(2)),
    [3.9, -0.7, -1.55, -1.55, 3.9],
  )
  const leg = edges.slice(gare.id, bona.id)
  assert.deepEqual(
    leg.filter((e) => e.section.confidence !== 'Plan').map((e) => e.kind),
    [],
  )
  for (const e of leg.filter((e) => e.rise)) {
    for (const goal of [bona, gare])
      for (const side of [-1, 1]) {
        const x = side * (e.rise < -3 ? 1.55 : e.rise < 0 ? 1.78 : 2)
        const p = point(e, e.d * 0.45, x)
        assert.ok(walkable(p))
        const guide = itinerary(p, goal)
        for (let s = 0; s < 14; s += 0.07) {
          const q = guide.sample(s)
          assert.ok(walkable(q, 0.28), 'Handrail on ' + e.id + ' at ' + s)
          assert.ok(Math.abs(height(q.x, q.z) - q.y) < 0.02)
        }
      }
  }
})

test('Bonaventure to the métro junction follows the two landings, gallery, gates and lower stairs', () => {
  const parts = edges.slice(bona.id, victoria.id)
  const walk = itinerary(bona, victoria)
  assert.ok(Math.abs(walk.length - 456.951) < 0.01)
  assert.deepEqual(
    parts.filter((e) => e.rise).map((e) => Math.sign(e.rise)),
    [-1, -1, -1, -1, 1, 1, -1, -1],
  )
  const glass = parts.filter((e) => e.kind === 'eastBend')
  assert.ok(glass[0].uz > 0.98 && glass.at(-1).uz < -0.93)
  const stair = parts.find((e) => e.kind === 'lowerStair' && e.rise)
  const portal = parts.find((e) => e.kind === 'lowerTurn')
  assert.ok(stair.ux > 0.99 && stair.ux === portal.ux && stair.b === portal.a)
  assert.ok(!walkable(point(portal, 3.45, -1.098)))
  assert.ok(walkable(point(portal, 3.45, -1.72)))
  for (const edge of parts.filter((e) => e.rise)) {
    const layout = victoriaFlight(edge)
    for (const offset of layout.rails) assert.ok(!walkable(point(edge, edge.d / 2, offset)))
    for (const offset of [...layout.motors, (layout.stair[0] + layout.stair[1]) / 2])
      assert.ok(walkable(point(edge, edge.d / 2, offset)))
  }
  assert.equal(victoria.edges.length, 3)
  assert.ok(toSheet('square', parts.find((e) => e.kind === 'stmStair').b)[0] > 590)
  assert.equal(citeGates.length, 2)
  for (const g of citeGates) {
    assert.ok(walkable(g))
    assert.ok(!walkable({ ...g, z: g.z + 1.12 }))
  }
  for (let s = 0; s < walk.length; s += 0.7) {
    const p = walk.sample(s)
    assert.ok(walkable(p))
    assert.ok(Math.abs(itinerary(p, victoria).length - (walk.length - s)) < 0.01)
    assert.ok(Math.abs(itinerary(p, bona).length - s) < 0.01)
  }
})

test('both escalators, the centre stairs and the two banks of swinging doors can rejoin the guide', () => {
  for (const e of edges.slice(bona.id, victoria.id).filter((e) => e.rise)) {
    const { stair, motors } = victoriaFlight(e)
    for (const offset of [...motors, (stair[0] + stair[1]) / 2]) {
      for (const goal of [bona, victoria]) {
        const path = itinerary(point(e, e.d * 0.48, offset), goal)
        for (let i = 0; i < Math.min(path.length, 11); i += 0.1) {
          const p = path.sample(i)
          assert.ok(walkable(p, 0.26), 'Side lane blocked ' + e.kind + ' at ' + i)
          assert.ok(Math.abs(height(p.x, p.z) - p.y) < 0.08)
        }
      }
    }
  }
  const gate = edges.find((e) => e.kind === 'citeDoors')
  for (let d of [1.36, gate.d - 1.16]) {
    assert.ok(walkable(point(gate, d, -2.34)))
    assert.ok(!walkable(point(gate, d, -1.17)))
  }
  const north = victoria.edges.find((e) => e.uz < -0.9)
  const route = itinerary(north.b, bona)
  for (let i = 0; i < 31; i += 0.1) assert.ok(walkable(route.sample(i)))
})

test('the CDP connection crosses the Sortie A landing, circles Rayons, then climbs into Hall Riopelle', () => {
  const path = itinerary(victoria, palais)
  assert.ok(Math.abs(path.length - 318.329) < 0.01)
  assert.ok(
    Math.abs(
      itinerary(bona, palais).length -
        itinerary(bona, vestibuleA).length -
        itinerary(vestibuleA, palais).length,
    ) < 0.001,
  )
  assert.ok(
    path.sample(24).y > victoria.y &&
      path.sample(263).y > path.sample(248).y &&
      path.sample(306).y > path.sample(285).y,
  )
  assert.ok(!walkable(rayons))
  assert.equal(cdpDoors.length, 5)
  for (const { center, e, t } of cdpDoors) {
    assert.ok(walkable(center))
    if (e.kind === 'cdpRamp') {
      assert.ok(!walkable(point(e, t, -1.07)))
      for (let offset of [-1.76, 1.2]) assert.ok(walkable(point(e, t, offset)))
    } else assert.ok(!walkable(point(e, t, 0.83)))
  }
  // Looking through the gallery doors the frame above the metro
  // must stay visible along a single, unobstructed ramp axis.
  const [startDoor, endDoor] = cdpDoors
  for (const e of edges.slice(startDoor.e.id, endDoor.e.id + 1)) {
    assert.ok(Math.abs(e.uz * startDoor.e.ux - e.ux * startDoor.e.uz) < 0.00001)
    assert.equal(e.section.confidence, 'Footage')
  }
  for (const route of [path, itinerary(palais, victoria)]) {
    for (let s = 0; s < route.length; s += 0.15) {
      const p = route.sample(s)
      assert.ok(walkable(p), 'Blocked at ' + s)
      assert.ok(Math.abs(height(p.x, p.z) - p.y) < 0.01)
    }
  }
})

test('rejoin the guided walk from both sides of the handrails and from the entrance hall', () => {
  for (const [kind, lateral] of [
    ['cdpRamp', -1.7],
    ['palSteps', 2],
    ['palLift', 1.44],
  ]) {
    const flight = edges.find((e) => e.kind === kind && e.rise)
    const start = point(flight, 0.6 * flight.d, lateral)
    assert.ok(walkable(start))
    for (const goal of [victoria, palais]) {
      const route = itinerary(start, goal)
      for (let s = 0; s < Math.min(14, route.length); s += 0.1) {
        const p = route.sample(s)
        assert.ok(walkable(p, 0.26))
        assert.ok(Math.abs(height(p.x, p.z) - p.y) < 0.05)
      }
    }
  }
  for (const [x, z] of [
    [445, 671],
    [467, 697],
    [478, 682],
  ]) {
    const start = { x, z, y: palais.y }
    assert.ok(walkable(start))
    const route = itinerary(start, palais)
    for (let s = 0; s < route.length; s += 0.14) assert.ok(walkable(route.sample(s), 0.26))
  }
})

test('Nature légère is traversable between 52 trunks, with a clear path to the métro', () => {
  assert.equal(pinkTrees.length, 52)
  assert.ok(pinkTrees.every((p) => !walkable(p)))
  const path = itinerary(palais, armes)
  assert.ok(Math.abs(path.length - 231.067) < 0.01)
  const leg = edges.slice(palais.id, armes.id)
  assert.ok(leg.every((e) => ['Plan', 'Footage'].includes(e.section.confidence)))
  assert.ok(Math.abs(placeLanding.y - palais.y - 0.48) < 0.001)
  assert.ok(Math.abs(armes.y - palais.y + 0.96) < 0.001)
  for (const route of [path, itinerary(armes, palais)]) {
    for (let s = 0; s < route.length; s += 0.1) {
      const p = route.sample(s)
      assert.ok(walkable(p), 'Blocked at ' + s)
      assert.ok(Math.abs(height(p.x, p.z) - p.y) < 0.01)
    }
  }
})
test('three brick bays serve the station, the Guy-Favreau walk turns off before them', () => {
  for (const o of [0, -2.82, 2.82]) assert.ok(walkable({ x: 650.55, z: 639.6 + o }))
  for (const o of [-1.416, 1.416]) assert.ok(!walkable({ x: 650.55, z: 639.6 + o }))
  const onward = itinerary(palais, plaza)
  assert.ok(!onward.marks.some((m) => m.node === armes))
  assert.ok(
    Math.abs(
      onward.length - itinerary(palais, placeLanding).length - itinerary(placeLanding, plaza).length,
    ) < 0.01,
  )
})

test('rejoin from the winter garden, doors, side landings and both outer stair lanes', () => {
  const pairs = [
    [486, 656],
    [500, 652.55],
    [563, 655],
    [622.5, 651],
    [630.7, 660],
    [650.7, 642.4],
    [650.7, 636.77],
    [655.8, 642.4],
    [662, 643],
  ]
  for (const [kind, offset] of [
    ['seuil', 2.25],
    ['marche', 2.82],
    ['viaductLift', 2.86],
  ]) {
    const e = edges.find((e) => e.kind === kind)
    for (const v of [-offset, offset]) {
      const p = point(e, e.d * 0.5, v)
      pairs.push([p.x, p.z])
    }
  }
  for (const [x, z] of pairs) {
    const p = { x, z, y: height(x, z) }
    assert.ok(walkable(p))
    for (const goal of [armes, palais]) {
      const route = itinerary(p, goal)
      for (let s = 0; s < Math.min(23, route.length); s += 0.09) {
        const q = route.sample(s)
        assert.ok(walkable(q, 0.24))
        assert.ok(Math.abs(q.y - height(q.x, q.z)) < 0.01)
      }
    }
  }
})

test('the Saint-Urbain crossing and the pedestrian street remain clear in both directions', () => {
  for (const trip of [itinerary(door, chinatown), itinerary(chinatown, door)]) {
    assert.equal(Math.round(trip.length), 136)
    for (let s = 0; s < trip.length; s += 0.1) {
      const p = trip.sample(s)
      assert.ok(walkable(p), 'Blocked at ' + s)
      assert.ok(Math.abs(height(p.x, p.z) - p.y) < 0.001)
    }
  }
  // The old gate pillars used to block this part of the plaza.
  assert.ok(walkable(streetPoint(8, 3.25)))
  for (const [u, v] of [...boards, ...benches, ...alleyTrees.filter(([u]) => u < 80)]) {
    const p = streetPoint(u, v)
    const [i, j] = streetCoords(p.x, p.z)
    assert.ok(Math.hypot(i - u, j - v) < 1e-8)
    assert.ok(!walkable(p))
  }
})
test('walkers can rejoin the guide beside the benches and storefronts', () => {
  for (const [u, v] of [
    [8, -3.34],
    [16.9, -3.39],
    [32.45, 2.6],
    [44, -1.45],
    [74, -2.35],
  ]) {
    const p = { ...streetPoint(u, v), y: door.y }
    assert.ok(walkable(p), 'Origin ' + [u, v])
    for (const goal of [door, chinatown]) {
      const trip = itinerary(p, goal)
      for (let s = 0; s < Math.min(14, trip.length); s += 0.1)
        assert.ok(walkable(trip.sample(s), 0.23), 'Blocked from ' + [u, v] + ' at ' + s)
    }
  }
})

test('Place-d’Armes to Guy-Favreau follows the Viger stairs, the westward ascent and the atrium in both directions', () => {
  const leg = edges.filter((e) => e.id >= armes.id - 3 && e.id < atrium.id)
  const metres = (source) =>
    leg.filter((e) => e.section.confidence === source).reduce((m, e) => m + e.length, 0)
  assert.equal(leg.length, 28)
  assert.equal(metres('Plan').toFixed(1), '112.7')
  assert.equal(metres('Footage').toFixed(1), '141.2')
  assert.deepEqual(
    leg.filter((e) => e.kind === 'coteSteps').map((e) => +e.rise.toFixed(3)),
    [-2.965, 0, -2.965],
  )
  const lift = leg.find((e) => e.kind === 'guyLift')
  assert.ok(lift.a.x > lift.b.x && lift.a.z === lift.b.z && lift.rise === 4)
  assert.equal(fork.y, door.y)
  assert.ok(walkable(doorway))
  assert.ok(!walkable({ ...doorway, x: doorway.x + 1.09 }))
  for (const [x, z] of furniture) assert.ok(!walkable({ x, z }), 'Fixture at ' + [x, z])
  for (const route of [itinerary(armes, atrium), itinerary(atrium, armes)]) {
    assert.equal(route.length.toFixed(1), '253.9')
    for (let s = 0; s < route.length; s += 0.1) {
      const p = route.sample(s)
      assert.ok(walkable(p))
      assert.ok(Math.abs(height(p.x, p.z) - p.y) < 0.01)
    }
  }
})
test('Return to the Guy-Favreau route from either escalator, the landing, passage, gallery and atrium', () => {
  const lift = edges.find((e) => e.kind === 'guyLift')
  for (const [x, z] of [
    [648, 568],
    [649.18, 543],
    [626.3, 496],
    [622.8, 474],
    [629.5, 431],
    ...[-1.99, 1.99].map((s) => {
      const p = point(lift, lift.d * 0.51, s)
      return [p.x, p.z]
    }),
  ]) {
    const p = { x, z, y: height(x, z) }
    assert.ok(walkable(p), 'Origin ' + [x, z])
    for (const goal of [armes, atrium]) {
      const route = itinerary(p, goal)
      for (let s = 0; s < Math.min(16, route.length); s += 0.1) {
        const q = route.sample(s)
        assert.ok(walkable(q, 0.23), 'Blocked from ' + [x, z] + ' at ' + [q.x, q.z])
        assert.ok(Math.abs(height(q.x, q.z) - q.y) < 0.01, 'Elevation from ' + [x, z] + ' at ' + s)
      }
    }
  }
})

test('The Desjardins guide doubles back, descends east, crosses the tunnel and climbs north to the fountain', () => {
  const seg = edges.slice(atrium.id, plaza.id)
  assert.deepEqual(
    seg.filter((e) => e.rise).map((e) => [e.kind, +e.rise.toFixed(2), e.ux, e.uz]),
    [
      ['northBank', -4, 1, 0],
      ['desBank', 4.32, 0, -1],
    ],
  )
  for (const [name, m] of [
    ['Plan', '131.1'],
    ['Footage', '115.7'],
    ['Reconstructed', '0.0'],
  ]) {
    const s = seg.filter((e) => e.section.confidence === name)
    assert.equal(s.reduce((a, e) => a + e.length, 0).toFixed(1), m)
  }
  for (const [x, z] of gates) {
    assert.ok(walkable({ x, z }))
    assert.ok(!walkable({ x: x - 1.17, z }))
  }
  for (const [x, z] of counters) assert.ok(!walkable({ x, z }), 'Fixture at ' + [x, z])
  const [x, z] = counters.find((c) => c[4] === 'lift')
  const aisle = seg.find((e) => e.a.z > z && e.b.z < z)
  assert.ok(aisle.a.x < x - 1.6 && aisle.b.x < x - 1.6)
  assert.ok(!walkable({ x, z }))
  const there = itinerary(atrium, plaza),
    back = itinerary(plaza, atrium)
  assert.equal(there.length.toFixed(2), '246.83')
  for (let s = 0; s < there.length; s += 0.093) {
    const p = there.sample(s)
    assert.ok(walkable(p))
    assert.ok(len(p, back.sample(back.length - s)) < 0.002)
    assert.ok(Math.abs(p.y - height(p.x, p.z)) < 0.001)
  }
})
test('Rejoin either direction from the upper return, side escalators, the glass lift, glass doors and Grande-Place', () => {
  const starts = [
    [620.1, 403.4],
    [613.4, 399.1],
    [632.4, 396.2],
    [628.52, 351.3],
    [627.68, 321.16],
    [623, 290],
    [601, 241.3],
    [619, 232],
  ]
  for (const e of edges.filter((e) => ['northBank', 'desBank'].includes(e.kind)))
    for (let s of [-1.99, 1.99]) {
      const pos = point(e, 0.47 * e.d, s)
      starts.push([pos.x, pos.z])
    }
  for (const [x, z] of starts) {
    const p = { x, z, y: height(x, z) }
    assert.ok(walkable(p), 'Origin ' + [x, z])
    for (const goal of [plaza, atrium]) {
      const trip = itinerary(p, goal)
      for (let s = 0; s < Math.min(40, trip.length); s += 0.12) {
        const q = trip.sample(s)
        assert.ok(walkable(q, 0.23), 'From ' + [x, z] + ' near ' + [q.x, q.z])
        assert.ok(Math.abs(q.y - height(q.x, q.z)) < 0.01, 'Rise at ' + [q.x, q.z])
      }
    }
  }
})

test('Guy-Favreau to Clark passes through both door banks and reverses on the same route', () => {
  const there = itinerary(atrium, chinatown),
    back = itinerary(chinatown, atrium)
  assert.equal(there.length.toFixed(2), '286.38')
  const uncertain = edges.filter((e) => e.kind === 'exit' && e.section.confidence === 'Reconstructed')
  assert.deepEqual(uncertain, [])
  for (let s = 0; s <= there.length; s += 0.079) {
    const p = there.sample(s)
    assert.ok(walkable(p), 'Blocked at ' + s)
    assert.ok(len(p, back.sample(back.length - s)) < 0.002)
    assert.ok(Math.abs(p.y - height(p.x, p.z)) < 0.001)
  }
  for (let x of exitDoors) {
    assert.ok(walkable({ x, z: door.z }))
    assert.ok(!walkable({ x, z: door.z + 1.6 }))
  }
  for (const p of galleryPillars) assert.ok(!walkable(p))
  for (let [u, v] of racks) assert.ok(!walkable(streetPoint(u, v)))
  for (let [x, z] of flowerTubs) assert.ok(!walkable({ x, z }))
})
test('The east gallery follows the BGIS aisle past unit 015 in both directions', () => {
  const rms = Math.sqrt(
    controls.reduce((d, [u, v, x, z]) => d + len(groundPoint(u, v), { x, z }) ** 2, 0) / controls.length,
  )
  assert.ok(rms < 0.81)
  // The 763 × 592 inset gives a 439 px frontage and a 148 px depth and bevel.
  // Compare this independent scale against the fitted overview.
  const area = unit015.reduce((a, p, i) => {
    const q = unit015[(i + 1) % unit015.length]
    return a + p.x * q.z - p.z * q.x
  }, 0)
  assert.ok(Math.abs(Math.abs(area) / 2 - 31.75) < 1.1)
  assert.ok(
    Math.abs(
      len(groundPoint(282, 347), groundPoint(307.5, 347)) -
        439 * Math.sqrt(31.75 / ((439 + 148 / 2) * 148)),
    ) < 0.16,
  )
  const out = itinerary(fork, door),
    back = itinerary(door, atrium)
  // Compare against image-space samples, including both ends of the former gap.
  for (let u = 283; u < 359; u += 0.25) {
    const centre = groundPoint(u, 338.5)
    const distance = len(fork, centre)
    assert.ok(len(out.sample(distance), centre) < 0.01)
    assert.ok(len(back.sample(out.length - distance), centre) < 0.01)
    for (const v of [335, 338.5, 342]) assert.ok(walkable(groundPoint(u, v), 0.34), [u, v].join(','))
  }
  for (const [u, v] of [
    [293, 351],
    [313, 354],
    [330, 315],
    [352, 361],
  ])
    assert.ok(!walkable(groundPoint(u, v)))
  assert.ok(!walkable({ x: 639, z: 481.7 })) // centre of a mapped support
  assert.ok(walkable(groundPoint(320, 350)))
  assert.ok(walkable(groundPoint(290, 304)))
  for (const { x } of groundCuts.slice(1))
    assert.ok(edges.some((e) => e.kind === 'exit' && e.b.x === x && e.section.confidence === 'Plan'))
})
test('Off-centre walkers can rejoin inside the mall, between rails or by the summer stalls', () => {
  for (let p of [
    { x: 637.4, z: 481.7 },
    { x: 640.3, z: 481.7 },
    groundPoint(290, 304),
    groundPoint(320, 350),
    groundPoint(331, 351),
    { x: 670, z: 485.51 },
    { x: 713, z: 481.62 },
    { x: 716.5, z: 481.94 },
    { x: 723, z: 485.31 },
    { x: 727, z: 499 },
    streetPoint(60.9, -2.03),
    streetPoint(70.54, 2.2),
  ]) {
    p.y = door.y
    assert.ok(walkable(p), 'Origin ' + JSON.stringify(p))
    for (let dest of [chinatown, atrium]) {
      const path = itinerary(p, dest)
      for (let i = 0; i < Math.min(path.length, 21); i += 0.09)
        assert.ok(walkable(path.sample(i), 0.21), 'Blocked at ' + i + ' from ' + JSON.stringify(p))
    }
  }
})

test('The through walk crosses Gare Centrale between its west portals without turning back', () => {
  const t = itinerary(gallery, bona)
  const mid = t.marks.find((m) => m.node === gare).s
  for (let i = -13.5; i <= 13.5; i += 0.125) {
    const { x, z } = t.sample(mid + i)
    assert.ok(Math.abs(x - gare.x) < 0.26 && Math.abs(z - gare.z - i) < 0.004)
  }
})
test('Alignment includes the initial leg and only counts the selected fork, in either direction', () => {
  for (const [dest, expected, unverified] of [
    [plaza, 0, []],
    [chinatown, 0, []],
  ]) {
    const outward = itinerary(start, dest),
      back = itinerary(dest, start)
    const { metres, runs } = alignment(outward)
    assert.ok(Math.abs(metres.Reconstructed - expected) < 0.001)
    assert.ok(Math.abs(Object.values(metres).reduce((a, b) => a + b) - outward.length) < 0.001)
    for (const [key, m] of Object.entries(alignment(back).metres))
      assert.ok(Math.abs(metres[key] - m) < 0.001)
    assert.deepEqual(
      runs.filter((r) => r.source === 'Reconstructed').map((r) => r.name),
      unverified,
    )
    const outside = runs.filter((r) => r.outside)
    if (dest === plaza) assert.equal(outside.length, 0)
    else {
      assert.equal(outside.length, 1)
      assert.ok(Math.abs(outside[0].to - outside[0].from - 135.97) < 0.01)
      assert.equal(outside[0].source, 'Footage')
    }
  }
})
test('The pedestrian street crosses Saint-Urbain at the municipal control and heads for Clark', () => {
  const control = (id) => registration.armes.pairs.find((p) => p[0] === id).slice(3)
  const [x, z] = control(11816)
  const street = edges.filter((e) => ['outside', 'street'].includes(e.kind))
  assert.ok(street.some((e) => len(e.b, { x, z }) < 0.1))
  const [cx, cz] = control(17704)
  const a = street.at(-1)
  const t = (cx - a.b.x) * a.ux + (cz - a.b.z) * a.uz
  assert.ok(t > 5 && t < 7 && len(point(a, a.d + t), { x: cx, z: cz }) < 0.1)
})

test('Tread motion follows each fixed flight and returns smoothly to the landing in both directions', () => {
  for (const e of edges.filter((e) => e.rise)) {
    const n = risers(e.kind, e.rise)
    if (!n) {
      assert.ok(['palLift', 'cdpRamp'].includes(e.kind))
      continue
    }
    const h = Math.abs(e.rise)
    assert.ok(h / n > 0.145 && h / n < 0.185, e.kind + ' riser height')
    assert.equal(treadOffset(0, e.rise, n), 0)
    assert.equal(treadOffset(1, e.rise, n), 0)
    let prev = 0
    for (let i = 0; i <= n * 30; i++) {
      const t = i / (n * 30)
      const up = treadOffset(t, h, n)
      assert.ok(Math.abs(up - treadOffset(1 - t, -h, n)) < 1e-8)
      assert.ok(up >= 0 && up < 0.097)
      assert.ok(t * h + up >= prev - 1e-8, 'Continuous ascent of ' + e.kind)
      prev = t * h + up
    }
  }
  for (const [kind, n] of [
    ['seuil', 3],
    ['palSteps', 9],
    ['coteSteps', 18],
    ['guyLift', 24],
  ]) {
    const e = edges.find((e) => e.kind === kind && e.rise)
    assert.equal(risers(kind, e.rise), n)
    assert.ok(stepHeight(point(e, 0.5 * e.d)) > 0.03, kind)
  }
})
test('Ramps, moving stairs and flat landings stay smooth', () => {
  for (const e of edges.filter((e) => e.rise)) {
    const layout = victoriaFlight(e)
    for (const x of layout?.motors ?? []) assert.equal(stepHeight(point(e, e.d * 0.5, x)), 0)
    if (['cdpRamp', 'palLift'].includes(e.kind)) assert.equal(stepHeight(point(e, e.d * 0.5)), 0)
  }
  const stair = edges.find((e) => e.kind === 'palSteps' && e.rise)
  assert.equal(stepHeight(point(stair, stair.d * 0.5, 2)), 0)
  assert.equal(stepHeight(start), 0)
})
test('Street furniture footprints include the paired bins and public seating', () => {
  for (const [x, z] of cornerBins) assert.ok(blockedOutside(x, z, 0.15))
  for (const z of westSeats) assert.ok(blockedOutside(750.31, z, 0.15))
  for (const [u] of benches) {
    const { x, z } = streetPoint(u, 0)
    assert.ok(!blockedOutside(x, z, 0.29))
  }
})

test('Gare Centrale stairwells and benches follow the long axis, leaving the western crossing clear', () => {
  assert.equal(staircases.length, 7)
  assert.equal(waiting.length, 14)
  for (const [i, s] of staircases.entries()) {
    assert.ok(s.rx > s.rz)
    assert.equal(s.z, 506.5)
    if (i) assert.ok(s.x > staircases[i - 1].x + 2 * s.rx)
    for (let side of [-1, 1]) {
      assert.ok(!walkable({ x: s.x + side * (s.rx - 0.02), z: s.z }, 0.1))
      const seat = waiting.find((row) => row.x === s.x && row.facing === side)
      assert.ok((seat.z - s.z) * side > s.rz)
      assert.ok(!walkable(seat, 0.18))
      assert.ok(walkable({ x: s.x + side * (s.rx + 1), z: s.z }, 0.28))
    }
  }
  assert.ok(walkable(gare, 0.3))
})

test('The original structural span, ridge, pier and platform pitches use CNR dimensions', () => {
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6)
  close(concourse.length, 106.68)
  close(concourse.span, 31.6992)
  close(hallCeiling(506.5), 10.0584)
  close(hallCeiling(506.5 + concourse.span / 2), 8.2296)
  for (let i = 1; i < 7; i++) close(staircases[i].x - staircases[i - 1].x, 15.24)
})
test('The camera rounds both ends of a slope without displacing the flat walk', () => {
  const trip = {
    length: 6,
    sample(s) {
      return { y: 0.5 * Math.max(0, Math.min(s - 2, 2)) }
    },
  }
  for (let i = 0; i <= 600; i++) {
    const s = i / 100
    const delta = landingOffset(trip, s, trip.sample(s).y)
    assert.ok(Math.abs(delta) < 0.045)
    assert.ok(Math.abs(delta + landingOffset(trip, 6 - s, trip.sample(6 - s).y)) < 1e-7)
    if (s < 1.6 || s > 4.4 || (s > 2.4 && s < 3.6)) assert.equal(delta, 0)
  }
})
test('Commuters brake, turn continuously and resume at either end of a lane', () => {
  for (const size of [1.8, 6, 32]) {
    const route = socialTrip(
      [
        { x: 0, z: 0 },
        { x: size, z: 0 },
      ],
      1.27,
      1.4,
    )
    const p = { route, shift: 0.12, dx: 0, dz: 0 }
    let previous = sample(p, 0)
    for (let i = 1; i < 6500; i++) {
      const q = sample(p, i * 0.01)
      assert.ok(q.x >= 0 && q.x <= size)
      assert.ok(q.travel >= previous.travel - 1e-7 && q.travel - previous.travel <= 0.012701)
      assert.ok(Math.abs(Math.sin((previous.heading - q.heading) * 0.5)) < 0.03)
      previous = q
    }
  }
})
test('Tour-based activity stays local and waiting passengers occupy actual seats', () => {
  const people = crowdPlan()
  const section = (name) => people.filter((p) => p.zone === name)
  assert.ok(section('Chinatown').length > section('Desjardins').length)
  assert.ok(section('Bonaventure').length < section('Eaton').length)
  const gare = section('Gare')
  assert.ok(gare.some((p) => p.action === 'board'))
  assert.ok(gare.some((p) => p.action === 'phone' && p.seated))
  assert.ok(
    gare
      .filter((p) => p.seated)
      .every((p) =>
        waiting.some(
          (q) =>
            q.z === p.z &&
            Math.abs(q.x - p.x) <= 1.85 &&
            Math.abs(Math.round((q.x - p.x) / 0.616) * 0.616 - q.x + p.x) < 1e-7,
        ),
      ),
  )
  for (const name of ['Eaton', 'PVM', 'Palais', 'Guy-Favreau', 'Desjardins', 'Chinatown']) {
    assert.ok(
      section(name).some((p) => p.route?.legs.some((l) => l.destination.action === 'browse')),
      name,
    )
  }
})
test('Every standing destination and rounded walking route clears solid fixtures', () => {
  for (const p of crowdPlan()) {
    if (p.seated) continue
    for (let t = 0; t < (p.route?.period || 0.1); t += 0.1) {
      const s = sample(p, t)
      assert.ok(clearSpace(s), p.zone + ' ' + p.id + ' at ' + s.x + ',' + s.z)
    }
  }
})
test('Companions stay together, stagger their arrivals and resume after looking at the glass', () => {
  const people = crowdPlan()
  const a = people.find((p) => p.partner && p.route?.legs.some((l) => l.destination.action === 'browse'))
  const b = people.find((p) => p.party === a.party && p !== a)
  assert.notEqual(a.shift, b.shift)
  const leg = a.route.legs.find((l) => l.destination.action === 'browse')
  const t = a.route.period + leg.start + leg.duration - a.shift
  const paused = sample(a, t + 2)
  assert.equal(paused.speed, 0)
  assert.equal(sample(a, t + 4).travel, paused.travel)
  assert.ok(Math.cos(paused.heading - leg.destination.face) > 0.999)
  assert.ok(sample(a, t + leg.wait + 1).travel > paused.travel)
  for (let u = 0; u < a.route.period; u += 0.2) {
    const d = len(sample(a, u), sample(b, u))
    assert.ok(d > 0.61 && d < 1.65)
  }
})
test('Paired escalators carry standing riders in both directions at belt speed', () => {
  for (const zone of ['Armes', 'Desjardins']) {
    const p = crowdPlan().find((p) => p.zone === zone && p.route?.legs.some((l) => l.belt))
    const legs = p.route.legs.filter((l) => l.belt)
    assert.equal(legs.length, 2)
    for (const [i, l] of legs.entries()) {
      const t = p.route.period + l.start + 2 - p.shift
      const a = sample(p, t),
        b = sample(p, t + 1)
      assert.equal(a.speed, 0)
      assert.ok(a.riding && Math.abs(b.z - a.z - (i ? 0.48 : -0.48)) < 0.00001)
    }
  }
})
test('A delayed guide can overtake a rider on the shared Viger escalator tread', () => {
  const people = crowdPlan(),
    trip = itinerary(start, plaza)
  let passed = false
  for (let m = 1875; m <= 1894; m += 0.04) {
    const eye = trip.sample(m)
    const active = placeCrowd(people, m / 1.4 + 48, eye)
    const shift = passRider(active, eye)
    assert.ok(Math.abs(shift) <= 0.31)
    if (Math.abs(shift) > 0.3) passed = true
    for (const p of active)
      if (p.s.riding) {
        assert.ok(Math.hypot(p.px - eye.x - shift, p.pz - eye.z) > 0.6)
        assert.ok(clearSpace({ x: p.px, z: p.pz }))
        assert.ok(clearSpace({ x: eye.x + shift, z: eye.z }))
      }
  }
  assert.ok(passed)
})
test('A pass through both guided walks leaves the viewer space between people', () => {
  for (const destination of [plaza, chinatown]) {
    const route = itinerary(start, destination),
      people = crowdPlan()
    // The two itineraries are identical until Guy-Favreau.
    for (let m = destination === plaza ? 0 : 2054; m < route.length; m += 0.125) {
      const eye = route.sample(m)
      const active = placeCrowd(people, m / 1.4, eye)
      for (let i = 0; i < active.length; i++) {
        const p = active[i],
          d = Math.hypot(p.px - eye.x, p.pz - eye.z)
        if (d > 20) continue
        assert.ok(d >= 0.6, 'viewer at ' + m + ' m near ' + p.id)
        for (let j = 0; j < i; j++) {
          const q = active[j]
          assert.ok((p.px - q.px) ** 2 + (p.pz - q.pz) ** 2 >= 0.5 ** 2, 'overlap near ' + m + ' m')
        }
      }
    }
  }
})
test('Foot contact follows ground speed, and the knee solution reaches the target', () => {
  for (let i = 0; i < 48; i++) {
    const a = i / 100
    const p = footfall(a, 1.27, 1),
      q = footfall(a + 0.01, 1.27, 1)
    assert.ok(Math.abs(p.z - q.z - 0.0127) < 1e-7)
  }
  for (let i = 0; i <= 100; i++) {
    const { z, y } = footfall(i / 100, 1.25, 1)
    const [a, b] = solveLeg(0.44, 0.44, 0.745 - y, z)
    assert.ok(Math.abs(0.44 * (Math.cos(a) + Math.cos(b)) - 0.745 + y) < 1e-7)
    assert.ok(Math.abs(-0.44 * (Math.sin(a) + Math.sin(b)) - z) < 1e-7)
  }
})
