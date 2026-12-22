import { risers, treadOffset } from './elevations.js'
import { desBlocked } from './desjardinsPlan.js'
import { favreauBlocked } from './favreauPlan.js'
import { blockedOutside, eastBlocked } from './streetPlan.js'
import {
  rayons,
  shopLine,
  palais,
  armes,
  placeLanding,
  pinkTrees,
  guideBoards,
  portalAxis,
  edges,
  walls,
  cells,
  len,
  clamp,
  point,
  staircases,
  fountain,
  start,
} from './network.js'

const dist = (a, b) => Math.hypot(len(a, b), b.y - a.y)
export function nearest(p) {
  let off = Infinity,
    edge,
    at
  for (const e of edges) {
    if (p.z >= 395.55 && p.z < 416 && p.x > 610 && p.x < 636) {
      if (p.z >= 401.85 && e.kind === 'northBank') continue
      if (p.z < 401.85 && p.x >= 616.8 && e.kind === 'northGallery') continue
      if (p.z >= 401.85 && e.kind === 'northLobby') continue
    }
    const t = clamp((p.x - e.a.x) * e.ux + (p.z - e.a.z) * e.uz, 0, e.d)
    const d = (p.x - e.a.x - t * e.ux) ** 2 + (p.z - e.a.z - t * e.uz) ** 2
    if (d < off) {
      edge = e
      at = t
      off = d
    }
  }
  return { edge, at, foot: point(edge, at), off: Math.sqrt(off) }
}
export function height(x, z) {
  if (x >= 638.16 && x <= 667 && z >= 630.8 && z < 649.6) {
    if (x >= 654.08) return armes.y
    if (x >= 651.2) return placeLanding.y - (x - 651.2) * 0.5
    if (z >= 634) return palais.y + 0.48 * clamp((649.6 - z) / 1.08, 0, 1)
  }
  if (x >= 466 && x < 649 && z >= 649.6 && z <= 672.45) return palais.y
  return nearest({ x, z }).foot.y
}
const contours = cells.map(({ poly }) => {
  const xs = poly.map((p) => p.x),
    zs = poly.map((p) => p.z)
  return { poly, l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...zs), b: Math.max(...zs) }
})
function contains({ x, z }) {
  return contours.some(
    ({ poly, l, r, t, b }) =>
      x >= l - 0.0001 &&
      x <= r + 0.0001 &&
      z >= t - 0.0001 &&
      z <= b + 0.0001 &&
      poly.every((a, i) => {
        const c = poly[(i + 1) % poly.length]
        return (x - a.x) * (c.z - a.z) - (z - a.z) * (c.x - a.x) >= -0.0001
      }),
  )
}
const obstacles = walls.map(({ a, b }) => ({
  x: a.x,
  z: a.z,
  dx: b.x - a.x,
  dz: b.z - a.z,
  d2: len(a, b) ** 2,
}))
export const planters = [
  ...[593.2, 643.8].flatMap((x) => [221, 242.4, 260.1].map((z) => ({ x, z, r: 0.78 }))),
]
export const kiosk = { x: start.x - 3.32, z: 91.2 }
export const fixtures = [
  { ...kiosk, rx: 1.54, rz: 3.48 },
  { x: start.x - 3.24, z: 114, rx: 1.42, rz: 3.75 },
  { x: start.x - 5.58, z: 101, rx: 1.54, rz: 5.25 },
  { x: start.x - 3.15, z: 135.9, rx: 1.81, rz: 0.89 },
  { x: start.x + 1.95, z: 143, rx: 0.59, rz: 0.39 },
]
export const arcadePosts = []
for (const e of edges) {
  if (e.section.name !== '1253 McGill College' || e.d < 12) continue
  // The row is on the TD side when approaching from Eaton. Keep the
  // projected path to the staircase clear of the final steel base.
  if (e.ux > 0.5) for (const s of [3.8, 10.8, 17.8, 24.8]) arcadePosts.push(point(e, s, -1.16))
}
const throat = edges.find((e) => e.kind === 'passage' && e.a.z > 240 && e.a.z < 245)
export const vestibule = point(throat, 6.13)
const stairs = edges.find((e) => e.kind === 'passage' && e.rise > 0 && e.rise < 1.5)
const atm = point(stairs, -1.28, -2.786)
const hotel = edges.find((e) => e.kind === 'hotel')
export const glassDoors = point(hotel, 3.6)
export const pillars = [
  ...[-2.02, 2.02].map((o) =>
    point(
      edges.find((e) => e.kind === 'hotel' && e.a.z === 414),
      4.25,
      o,
    ),
  ),
]
export const waiting = staircases.flatMap(({ x, z, rz }) =>
  [-1, 1].map((facing) => ({ x, z: z + facing * (rz + 0.375), facing })),
)
const twin = edges.find((e) => e.kind === 'stationLink' && e.ux < -0.5)
export const twinPortal = point(twin, 5.8)
// Pivot lines are shared between the frames, the door leaves and collision checks.
export const passageDoors = [
  [edges.find((e) => e.kind === 'stationLink' && e.d > 50), 54.7],
  ...[7.2, 13.05].map((s) => [edges.find((e) => e.kind === 'passageB'), s]),
].map(([edge, s]) => ({ edge, center: point(edge, s) }))
// These offsets also drive the stair models. +x is to the walker's right.
export function victoriaFlight(e) {
  if (!e.rise) return null
  if (['guyLift', 'northBank', 'desBank'].includes(e.kind))
    return { rails: [-2.65, -1.33, 1.33, 2.65], motors: [-1.99, 1.99], stair: [-1.33, 1.33] }
  if (e.kind === 'viaductLift')
    return { rails: [-3.675, -2.13, -0.71, 0.71, 3.675], motors: [-1.42, 0], stair: [0.71, 3.675] }
  if (e.kind === 'cdpRamp') return { rails: [-2.56, -1.07, 2.56], motors: [], stair: [-1.07, 2.56] }
  if (e.kind === 'palSteps') return { rails: [-2.94, 1.12, 2.94], motors: [], stair: [-2.94, 1.12] }
  if (e.kind === 'palLift')
    return { rails: [-0.66, 0.66, 0.78, 2.1], motors: [0, 1.44], stair: [-0.66, 0.66] }
  if (e.kind === 'eastHall' && e.width > 6)
    return { rails: [-2.22, -0.89, -0.66, 0.66, 1.08, 3.61], motors: [0, -1.55], stair: [1.08, 3.61] }
  if (e.kind === 'stmStair')
    return { rails: [-2.58, -1.26, 1.26, 2.58], motors: [1.92, -1.92], stair: [-1.26, 1.26] }
  if (e.kind === 'lowerStair')
    return { rails: [-2.42, -1.098, 2.42], motors: [-1.759], stair: [-1.098, 2.42] }
  if (['eastHall', 'oaciLift'].includes(e.kind)) {
    const right = e.width / 2 - 0.13,
      inner = right - 1.322
    return { rails: [-right, inner, right], motors: [inner + 0.661], stair: [-right, inner] }
  }
  if (['windowStair', 'atriumStair'].includes(e.kind))
    return { rails: [-1.59, 1.59], motors: [], stair: [-1.59, 1.59] }
  return null
}
export function stepHeight(p) {
  const { edge: e, at } = nearest(p)
  if (!e.rise || at <= 0 || at >= e.d) return 0
  const side = (p.z - e.a.z) * e.ux - (p.x - e.a.x) * e.uz
  if (Math.abs(side) > e.width / 2 + 0.01) return 0
  const layout = victoriaFlight(e)
  if (layout) {
    if (layout.motors.some((x) => Math.abs(x - side) < 0.69)) return 0
    if (e.kind === 'palSteps' && side > 1.12) return 0
  } else if (e.kind === 'transfer' && e.rise < -3) {
    if (side < 0.78) return 0
  } else if (
    ['passage', 'hotel', 'ascentB'].includes(e.kind) &&
    Math.abs(e.rise) > 3 &&
    Math.abs(side) > 1.29
  )
    return 0
  return treadOffset(at / e.d, e.rise, risers(e.kind, e.rise))
}

const gateEdge = edges.find((e) => e.kind === 'citeDoors')
export const citeGates = [1.36, gateEdge.d - 1.16].map((d) => point(gateEdge, d))
// Solid features on the lower landings and the off-centre divider in the tunnel.
const foyer = edges.filter((e) => e.kind === 'eastHall')[2]
const streetLanding = edges.find((e) => e.kind === 'lowerStair')
const lowerTunnel = edges.find((e) => e.kind === 'lowerTurn')
const landingFixtures = [
  [foyer, 2.08, -2.033, 0.412, 0.412],
  [foyer, 2.3, 3.602, 2.18, 0.556],
  [streetLanding, 2.1, -1.599, 0.317, 0.76],
  [lowerTunnel, 3.45, -1.098, 0.25, 0.111],
].map(([edge, at, offset, along, across]) => ({ edge, center: point(edge, at, offset), along, across }))
// The guides, door leaves and collision tests share the same opening centres.
export const cdpDoors = [
  ['cdpRamp', 0, 3.41],
  ['cdpWhite', 0, 2.89],
  ['cdpDay', 0, 10.48],
  ['cdpDay', 0, 14.54],
  ['cdpJunction', 0, 11.82],
].map(([kind, i, t]) => {
  const e = edges.filter((q) => q.kind === kind)[i]
  return { e, t, center: point(e, t) }
})
export const riopellePillars = [
  [450.1, 674.2],
  [450.1, 696.2],
  [471.5, 692.7],
  [470.6, 671.2],
]
const victoriaRails = edges.flatMap((e) => {
  const layout = victoriaFlight(e)
  return layout ? [{ e, ...layout }] : []
})
const rails = edges
  .filter((e) => ['passage', 'hotel', 'transfer', 'ascentB', 'bona'].includes(e.kind) && e.rise)
  .flatMap((e) => {
    const offsets =
      e.kind === 'transfer' && e.rise < -3
        ? [-2.21, -0.89, -0.66, 0.66, 2.66]
        : Math.abs(e.rise) > 3
          ? [1.32, 2.68, -1.32, -2.68]
          : [-1.19, 1.19]
    return offsets.map((offset) => ({ e, offset }))
  })
export const pvmSeats = [286.45, 298.65].map((z) => ({ x: -79.18, z }))
export function walkable(p, r = 0.34) {
  const { x, z } = p
  if (!contains(p) || desBlocked(x, z, r)) return false
  if (x > 609 && x < 655 && z > 415 && z < 620 && favreauBlocked(x, z, r)) return false
  if (x > 465 && x < 669 && z > 622 && z < 674) {
    if (x < 535 && z < 662 && pinkTrees.some((t) => len(t, p) < t.r + r)) return false
    if (guideBoards.some(([a, b]) => Math.abs(x - a) < 0.245 + r && Math.abs(z - b) < 0.577 + r))
      return false
    if (
      x < 520 &&
      z < 657 &&
      [
        [486.9, 653.44],
        [510.4, 651.89],
      ].some(([a, b]) => Math.abs(x - a) < 1.59 + r && Math.abs(z - b) < 0.55 + r)
    )
      return false
    if (Math.abs(x - portalAxis.x) < 0.167 + r && Math.abs(z - portalAxis.z) > 1.024 - r) return false
    if (Math.hypot(x - 630, z - 662.21) < 1.45 + r) return false
    if (z <= 650.07 + r && z >= 648.12 - r && Math.abs(Math.abs(x - 645.85) - 1.24) < 0.065 + r)
      return false
    if (x > 650.05 - r && x < 651.19 + r && Math.abs(Math.abs(z - 639.6) - 1.416) < 0.247 + r)
      return false
    if (x > 650.59 - r && x < 654.51 + r && Math.abs(Math.abs(z - 639.6) - 1.508) < 0.165 + r)
      return false

    if (x > 649.26 - r && z < 635.65 + r && z > 634.53 - r) return false
    if (x > 655.35 - r && x < 658.97 + r && z < 633.93 + r) return false
    if (x > 659.5 - r && z > 645.43 - r) return false
    if (z > 649.6 && x > 481 && z > shopLine(x) - 0.23 - r) return false
  }
  if ((x - fountain.x) ** 2 + (z - fountain.z) ** 2 < (6.3 + r) ** 2) return false
  if (staircases.some((s) => Math.abs(x - s.x) < s.rx + r && Math.abs(z - s.z) < s.rz + r)) return false
  if (planters.some((s) => (x - s.x) ** 2 + (z - s.z) ** 2 < (s.r + r) ** 2)) return false
  if (
    x < 0 &&
    z >= 280 &&
    z <= 301 &&
    pvmSeats.some((s) => Math.abs(x - s.x) < 0.48 + r && z > s.z - 3.95 - r && z < s.z + 0.22 + r)
  )
    return false
  if (x < 0 && z < 280) {
    if (fixtures.some((o) => Math.abs(x - o.x) < o.rx + r && Math.abs(z - o.z) < o.rz + r)) return false
    if (arcadePosts.some((o) => (x - o.x) ** 2 + (z - o.z) ** 2 < (0.31 + r) ** 2)) return false
    const along = (x - vestibule.x) * throat.ux + (z - vestibule.z) * throat.uz
    const cross = (z - vestibule.z) * throat.ux - (x - vestibule.x) * throat.uz
    if (Math.abs(along) < 0.16 + r && Math.abs(cross) > 1.05 - r) return false
    if (len(p, atm) < 0.56 + r) return false
  }
  if (x < 0 && z > 378 && z < 521) {
    if (Math.abs(z - glassDoors.z) < 0.16 + r && Math.abs(x - glassDoors.x) > 1.05 - r) return false
    if (pillars.some((q) => len(p, q) < 0.41 + r)) return false
    if (z > 419 && z < 492.9) {
      const dx = Math.min(Math.abs(x + 206.7), Math.abs(x + 187.5)),
        dz = Math.abs(z - 449.2)
      if (
        (x < -206.7
          ? Math.hypot(x + 206.7, Math.max(0, z - 449.2))
          : x > -187.5
            ? Math.hypot(x + 187.5, Math.min(0, z - 449.2))
            : Math.min(dx, dz)) >
        2.82 - r
      )
        return false
    }
    if (
      z > 493 &&
      z < 520 &&
      (x < -197.58 + r ||
        x > -53.72 - r ||
        (z < 493.46 + r && Math.abs(x + 187.5) > 2.82 - r) ||
        (z > 519.2 - r && Math.abs(x + 187) > 2.76 - r))
    )
      return false
    if (waiting.some((q) => Math.abs(x - q.x) < 2.2 + r && Math.abs(z - q.z) < 0.76 + r)) return false
  }
  // Counters and benches project into the public aisle.
  if (x < -226.4 + r && z > 643.2 - r && z < 656.4 + r) return false
  if (x >= -204 && x < -159 && z > 670) {
    const edgeZ = 668 + (x + 224.3) * 0.008745 + 4.15
    if (x < -171 && z > edgeZ - 0.683 - r) return false
    if (x >= -171 && z > edgeZ - 0.789 - r) return false
    if (z > edgeZ - 1.38 - r && (Math.abs(x + 194.48) < 0.41 + r || Math.abs(x + 172.81) < 0.41 + r))
      return false
  }
  if (x < -185 && z > 602 && z < 628) {
    for (const { edge, center } of passageDoors) {
      const dx = x - center.x,
        dz = z - center.z
      if (
        Math.abs(dx * edge.ux + dz * edge.uz) < r + 0.12 &&
        Math.abs(dz * edge.ux - dx * edge.uz) > 1.06 - r
      )
        return false
    }
  }
  if (x > -205 && x < -180 && z > 538 && z < 548) {
    // Divided open portal on the angled section, offset from the centreline.
    const dx = x - twinPortal.x,
      dz = z - twinPortal.z
    if (
      Math.abs(dx * twin.ux + dz * twin.uz) < r + 0.22 &&
      Math.abs(dz * twin.ux - dx * twin.uz - 1.3) < r + 0.18
    )
      return false
  }
  if (x > 200 && x < 482 && z > 656 && z < 750) {
    if (len(p, rayons) < rayons.r + r) return false
    if (x > 438 && z < 699) {
      // The stair undercroft, entrance drums and glass beside EM1 / EM2.
      if (x < 443.33 + r && z > 672.12 - r && z < 684.33 + r) return false
      if (x > 441 - r && x < 446.15 + r && z < 666.11 + r) return false
      if (x < 441.01 + r && (Math.abs(z - 671.33) < 1.29 + r || Math.abs(z - 661.78) < 1.29 + r))
        return false
      if (z > 692.33 - r && z < 698 && Math.abs(Math.abs(x - 462.52) - 2.287) < 0.069 + r) return false
      if (x > 480.053 - r && z > 673.08 - r && z < 692.92 + r) return false
      if (x < 466 && z < 660.51 + r) return false
    }
    if (x > 438 && z < 699 && riopellePillars.some(([a, b]) => Math.hypot(a - x, b - z) < 0.578 + r))
      return false
    for (const { e, center } of cdpDoors) {
      const dx = x - center.x,
        dz = z - center.z
      if (Math.abs(dx * e.ux + dz * e.uz) > 0.142 + r) continue
      const lateral = dz * e.ux - dx * e.uz
      const cross = Math.abs(lateral)
      if (e.kind === 'cdpRamp') {
        if (Math.abs(lateral + 1.07) < 0.108 + r || (cross < 4.2 && cross > 2.44 - r)) return false
        continue
      }
      if (cross < 4.2 && Math.min(cross, Math.abs(cross - 1.665)) > 0.774 - r) return false
    }
  }
  if (
    (x > -79 && x < 469 && z > 668 && z < 755) ||
    (x > 640 && x < 651 && z > 620 && z < 636) ||
    (x > 630 && x < 644 && z > 495 && z < 504) ||
    (x > 609 && x < 642 && z >= 301 && z < 401.85)
  ) {
    for (const { edge, center, along, across } of landingFixtures) {
      const dx = x - center.x,
        dz = z - center.z
      if (
        Math.abs(dx * edge.ux + dz * edge.uz) < along + r &&
        Math.abs(dz * edge.ux - dx * edge.uz) < across + r
      )
        return false
    }
    for (const g of citeGates) {
      const dx = x - g.x,
        dz = z - g.z
      if (
        Math.abs(dx * gateEdge.ux + dz * gateEdge.uz) < r + 0.11 &&
        Math.abs(dz * gateEdge.ux - dx * gateEdge.uz) > 1.09 - r &&
        Math.abs(dz * gateEdge.ux - dx * gateEdge.uz + 2.34) > 1.09 - r &&
        Math.abs(dz * gateEdge.ux - dx * gateEdge.uz + 1.17) < 3.3
      )
        return false
    }
    for (const { e, rails } of victoriaRails) {
      const dx = x - e.a.x,
        dz = z - e.a.z
      const t = dx * e.ux + dz * e.uz
      if (t <= -0.74 - r || t >= e.d + (e.kind === 'cdpRamp' ? 0.15 : 0.74) + r) continue
      const offset = dz * e.ux - dx * e.uz
      if (Math.abs(offset) > e.width / 2 + r) continue
      if (
        offset < rails[0] + 0.065 + r ||
        offset > rails.at(-1) - 0.065 - r ||
        rails.some((a) => Math.abs(offset - a) < 0.065 + r)
      )
        return false
    }
  }
  if (x < 0 && (z < 416 || (z > 606 && z < 714))) {
    for (const { e, offset } of rails) {
      const dx = x - e.a.x,
        dz = z - e.a.z,
        at = dx * e.ux + dz * e.uz
      if (at > -0.75 - r && at < e.d + 0.75 + r && Math.abs(dz * e.ux - dx * e.uz - offset) < 0.07 + r)
        return false
    }
  }
  if (x > 629.5 && x < 720.5 && z > 467 && z < 492 && eastBlocked(x, z, r)) return false
  if (x >= 719.7 && z > 465 && z < 530 && blockedOutside(x, z, r)) return false
  for (const s of obstacles) {
    const u = clamp(((x - s.x) * s.dx + (z - s.z) * s.dz) / s.d2, 0, 1)
    if ((x - s.x - u * s.dx) ** 2 + (z - s.z - u * s.dz) ** 2 < r * r) return false
  }
  return true
}
export function move(p, dx, dz) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.16))
  for (let i = 0; i < n; i++) {
    if (walkable({ x: p.x + dx / n, z: p.z })) p.x += dx / n
    if (walkable({ x: p.x, z: p.z + dz / n })) p.z += dz / n
  }
  p.y = height(p.x, p.z)
}
function route(n, goal, skip) {
  if (n === goal) return [n]
  for (const e of n.edges) {
    if (e === skip) continue
    const rest = route(e.a === n ? e.b : e.a, goal, e)
    if (rest) return [n, ...rest]
  }
}
function clear(a, b) {
  const steps = Math.ceil(len(a, b) / 0.18)
  for (let i = 1; i <= steps; i++) {
    const f = i / steps
    if (!walkable({ x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f }, 0.26)) return false
  }
  return true
}
// Find a route back to the centreline if the walker has gone behind an obstacle.
function join(a, b) {
  if (len(a, b) < 0.001) return []
  if (clear(a, b)) return [b]
  const queue = [{ ...a, ix: 0, iz: 0 }],
    seen = new Set([0])
  // Narrow diagonal escalator lanes need a finer search at the landing.
  const step =
    (a.x > 625 && a.x < 830 && a.z > 474 && a.z < 521) ||
    (a.z > 665 && a.z < 760 && a.x < 470) ||
    (a.x > 608 && a.z > 301 && a.z <= 416)
      ? 0.23
      : a.x < 0 && ((a.z > 162 && a.z < 274) || (a.z > 401 && a.z < 418) || (a.z > 606 && a.z < 714))
        ? 0.265
        : 0.55
  for (let i = 0; i < queue.length && i < 26000; i++) {
    const n = queue[i]
    if (len(n, b) < 1.3 && clear(n, b)) {
      const path = [b]
      for (let q = n; q.parent; q = q.parent) path.unshift(q)
      return path
    }
    for (const [dx, dz] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ]) {
      const ix = n.ix + dx,
        iz = n.iz + dz,
        key = ix + iz * 3000
      if (seen.has(key)) continue
      seen.add(key)
      const x = a.x + ix * step,
        z = a.z + iz * step
      if (walkable({ x, z }, 0.29)) queue.push({ ix, iz, x, z, y: height(x, z), parent: n })
    }
  }
  throw Error('No walkable connection to route')
}
export function itinerary(p, goal) {
  const { edge: e, foot } = nearest(p)
  const steps = route(e.a, goal, e) || route(e.b, goal, e)
  // A walker resuming beside the central stairs must follow the handrail out
  // to the landing before turning back towards the guided line.
  let connection
  const offset = (p.z - e.a.z) * e.ux - (p.x - e.a.x) * e.uz
  const layout = victoriaFlight(e)
  const inSideBay =
    (e.kind === 'seuil' && Math.abs(offset) > 1.24) ||
    (['sortie', 'marche'].includes(e.kind) && Math.abs(offset) > 1.416 && p.x >= 649.79 && p.x < 654.08)
  if (inSideBay) {
    // Both side bays continue across the brick jambs and the flight. Cross the
    // centre handrails only on the level floor, past the returning rail ends.
    const forward = steps[0] === e.b
    const north = e.kind === 'seuil'
    const left = edges.find((v) => v.kind === (north ? 'seuil' : 'sortie'))
    const right = north ? left : edges.find((v) => v.kind === 'marche')
    const limits = north ? [forward ? e.b : e.a] : forward ? [left.b, right.b] : [right.a]
    const lane = limits
      .filter((n) => ((n.x - p.x) * e.ux + (n.z - p.z) * e.uz) * (forward ? 1 : -1) > 0)
      .map((n) => ({ x: n.x - e.uz * offset, y: n.y, z: n.z + e.ux * offset }))
    const edge = forward ? right : left
    const d = forward ? edge.d + 1.08 : north ? -1.1 : 650.05 - left.a.x - 0.92
    const candidate = [...lane, point(edge, d, offset), point(edge, d)]
    if (candidate.every((n, i) => clear(i ? candidate[i - 1] : p, n))) {
      connection = candidate
      if (!north && ((e === left && forward) || (e === right && !forward))) steps.shift()
      if (north || forward) steps.shift()
    }
  }
  const sideLane = layout && layout.rails.some((a) => a * offset > 0 && Math.abs(offset) > Math.abs(a))
  if (
    steps.length > 1 &&
    (sideLane ||
      (['passage', 'hotel', 'transfer', 'ascentB'].includes(e.kind) &&
        e.rise &&
        Math.abs(offset) > (e.kind === 'transfer' ? 1 : 1.4)))
  ) {
    const up = steps[0] === e.b
    const along = up ? e.d : 0,
      sign = up ? 1 : -1
    const lane = layout
      ? offset
      : (e.kind === 'transfer' && e.rise < -3 ? 1.55 : Math.abs(e.rise) > 3 ? 2 : 1.78) *
        Math.sign(offset)
    const end = point(e, along, lane),
      outside = point(e, along + sign * 1.21, lane)
    const landing = point(e, along + sign * 1.46)
    if (clear(p, end) && clear(end, outside) && clear(outside, landing)) {
      connection = [end, outside, landing]
      steps.shift()
    }
  }
  const path = [{ x: p.x, y: p.y, z: p.z }, ...(connection ?? join(p, foot)), ...steps]
  const parts = [],
    marks = []
  let length = 0
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      d = dist(a, b)
    if (d > 0.00001) parts.push({ a, b, d, s: length })
    length += d
    if (b.mark) marks.push({ node: b, s: length })
  }
  function sample(s) {
    if (s >= length || !parts.length) return { x: goal.x, z: goal.z, y: goal.y }
    const { a, b, d, s: begin } = parts.find((p) => s <= p.s + p.d)
    const f = clamp((s - begin) / d, 0, 1)
    return { x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y), z: a.z + f * (b.z - a.z) }
  }
  return { length, parts, marks, sample }
}
