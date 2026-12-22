import { walkable } from './navigation.js'
import { blockedOutside } from './streetPlan.js'
import { runPhase } from './gait.js'

const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const smooth = (x) => {
  x = clamp(x, 0, 1)
  return x * x * (3 - 2 * x)
}
const delta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
const yaw = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)
const blend = (a, b, s) => ({ x: a.x + (b.x - a.x) * s, z: a.z + (b.z - a.z) * s })
const length = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

// Only stop at destinations. Round the other corners so that a change of
// direction doesn't mean stopping, pivoting, and restarting mid-aisle.
function curve(nodes) {
  const points = [nodes[0]]
  for (let i = 1; i < nodes.length - 1; i++) {
    const a = nodes[i - 1],
      b = nodes[i],
      c = nodes[i + 1]
    const enter = blend(b, a, Math.min(0.44, 1.46 / length(a, b)))
    const exit = blend(b, c, Math.min(0.44, 1.46 / length(c, b)))
    for (let j = 0; j <= 6; j++) {
      const f = j / 6
      points.push(blend(blend(enter, b, f), blend(b, exit, f), f))
    }
  }
  points.push(nodes.at(-1))
  let d = 0
  const segments = points.slice(1).map((b, i) => {
    const a = points[i],
      start = d
    d += length(a, b)
    return { start, end: d, a, b }
  })
  function at(s) {
    const part = segments.find((v) => s <= v.end) || segments.at(-1)
    return blend(part.a, part.b, clamp((s - part.start) / (part.end - part.start), 0, 1))
  }
  return { d, at, points }
}

// Build one clock for a whole party. Each companion has their own stride,
// arrival lag, gaze and passing offset. No hidden simulation state is needed
// when jumping between stops on the map.
export function itinerary(nodes, pace, turn, loop = false) {
  const legs = []
  let period = 0,
    total = 0,
    chain = [nodes[0]]
  const visit = loop
    ? [...nodes.slice(1), nodes[0]]
    : [...nodes.slice(1), ...nodes.slice(0, -1).reverse()]
  for (const next of visit) {
    chain.push(next)
    if (!next.wait && next !== nodes[0] && (loop || next !== nodes.at(-1))) continue
    const path = curve(chain)
    const belt = chain.length === 2 && !!next.platform && chain[0].platform === next.platform
    const speed = belt ? 0.48 : pace
    const ease = belt ? 0 : Math.min(0.58, (path.d / speed) * 0.4)
    const duration = path.d / speed + ease
    const wait = belt ? 0.18 : (next.wait ?? turn)
    legs.push({ path, speed, ease, duration, wait, start: period, total, belt, destination: next })
    period += duration + wait
    total += path.d
    chain = [next]
  }
  for (const [i, leg] of legs.entries()) {
    const next = legs[(i + 1) % legs.length].path
    const { path: p, destination: b } = leg
    leg.arrive = yaw(p.at(p.d - 0.3), b)
    leg.leave = yaw(b, next.at(0.3))
    leg.look = b.face ?? leg.arrive + delta(leg.arrive, leg.leave) * 0.5
  }
  return { legs, period, total }
}

export function sample(person, t) {
  const { route, x, z, face, shift, action } = person
  if (!route) return { x, z, heading: face, travel: 0, speed: 0, focus: 1, action, locked: true }
  const time = t + shift
  const cycle = Math.floor(time / route.period)
  const elapsed = time - cycle * route.period
  const leg = route.legs.find((l) => elapsed < l.start + l.duration + l.wait) || route.legs.at(-1)
  const { path, destination, duration, wait, arrive, look, leave, belt } = leg
  const s = elapsed - leg.start
  const { metres, speed } = runPhase(s, path.d, leg.speed, leg.ease)
  const pos = path.at(metres)
  const heading = s < duration ? yaw(path.at(metres - 0.35), path.at(metres + 0.35)) : arrive
  const turn = Math.min(0.72, wait * 0.5)
  const focus =
    smooth((s - duration + 0.54) / (0.54 + turn)) * (1 - smooth((s - duration - wait + turn) / turn))
  const toward = smooth((s - duration + 0.16) / (turn + 0.16))
  const away = smooth((s - duration - wait + turn) / turn)
  const facing = heading + delta(heading, look) * toward + delta(look, leave) * away
  const lookAhead = delta(facing, look) * smooth((s - duration + 1.8) / 1.3) * (1 - away)
  return {
    x: pos.x + person.dx,
    z: pos.z + person.dz,
    heading: facing,
    travel: cycle * route.total + leg.total + metres,
    speed: belt ? 0 : speed,
    focus,
    action: destination.action,
    lookAhead,
    locked: belt || (s >= duration && !!destination.action),
    riding: !!belt,
  }
}

export function clearSpace(p) {
  // The built street continues beyond the end of the guided route at Clark.
  return p.x > 828 ? !blockedOutside(p.x, p.z, 0.3) : walkable(p, 0.3)
}
// The two modeled escalator banks with riders run north/south. A walker
// overtaking a standing rider can use half the tread, but cannot step through
// a handrail. Split the clearance between their shoulders. Keep the underlying
// route, map position and travel distance unchanged.
export function passRider(active, eye) {
  for (const p of active) {
    if (!p.s.riding) continue
    const lateral = eye.x - p.s.x
    const ahead = Math.abs(eye.z - p.s.z)
    if (Math.abs(lateral) >= 0.66 || ahead >= 3.4) continue
    const mix = 1 - smooth((ahead - 0.65) / 2.75)
    const side = lateral > 0.001 ? 1 : -1
    const room = 0.31 * mix * (1 - smooth((Math.abs(lateral) - 0.31) / 0.35))
    p.px = p.s.x - side * room
    return side * Math.max(0, 0.31 - Math.abs(lateral)) * mix
  }
  return 0
}
// Choose the passing side before contact. Companions temporarily break formation to pass.
export function placeCrowd(people, t, eye) {
  const active = []
  for (const p of people) {
    if (eye.x < p.left - 45 || eye.x > p.right + 45 || eye.z < p.top - 45 || eye.z > p.bottom + 45)
      continue
    const s = sample(p, t)
    if ((s.x - eye.x) ** 2 + (s.z - eye.z) ** 2 > 44 ** 2) continue
    p.s = s
    p.px = s.x
    p.pz = s.z
    p.ux = Math.sin(s.heading)
    p.uz = Math.cos(s.heading)
    p.steer = 0
    active.push(p)
  }
  for (const p of active) {
    const { s, ux, uz } = p
    if (s.locked) {
      p.offset = 0
      p.last = t
      continue
    }
    const dt = t - p.last
    const previous = dt >= 0 && dt < 0.48 ? p.offset : 0
    let side = 0.057 * Math.sin(0.83 * t + p.id * 2.39)
    function avoid(x, z, r, reach, mult) {
      const dx = s.x - x,
        dz = s.z - z
      const ahead = -dx * ux - dz * uz
      if (ahead > reach || ahead < -1.35) return
      const across = dx * uz - dz * ux
      if (Math.abs(across) > r) return
      const sign = Math.sign(across + 0.54 * previous) || 1
      side +=
        mult *
        sign *
        (r - sign * across) *
        (1 - smooth((Math.abs(ahead) - 0.28) / ((ahead < 0 ? 1.35 : reach) - 0.28)))
    }
    for (const q of active)
      if (q !== p && p.party !== q.party)
        avoid(q.s.x, q.s.z, q.seated ? 0.94 : 0.94, 3.05, q.s.locked ? 1 : 0.62)
    side = clamp(side, -0.65, 0.65)
    avoid(eye.x, eye.z, 0.99, 3.16, 1)
    const desired = clamp(side, -1.06, 1.06) * smooth(s.speed)
    const offset =
      dt >= 0 && dt < 0.48 ? previous + clamp(desired - previous, -1.45 * dt, 1.45 * dt) : desired
    p.last = t
    p.offset = offset
    p.steer = clamp(((offset - previous) * 0.16) / Math.max(0.045, dt || 1), -0.18, 0.18)
    p.px += uz * offset
    p.pz -= ux * offset
  }
  // Short-range constraints include the viewer. Project back toward the
  // original clear route at walls, handrails, benches and street furniture.
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < active.length; i++) {
      const p = active[i]
      for (let j = 0; j < i; j++) {
        const q = active[j]
        if (p.s.locked && q.s.locked) continue
        const dx = p.px - q.px,
          dz = p.pz - q.pz
        const radius = p.seated || q.seated ? 0.84 : p.party === q.party ? 0.685 : 0.78
        if (dx * dx + dz * dz >= radius * radius) continue
        const d = Math.hypot(dx, dz)
        const m = (radius - d) * (p.s.locked || q.s.locked ? 1 : 0.5)
        const x = d ? (m * dx) / d : m,
          z = d ? (m * dz) / d : 0
        if (!p.s.locked) {
          p.px += x
          p.pz += z
        }
        if (!q.s.locked) {
          q.px -= x
          q.pz -= z
        }
      }
    }
    for (const p of active) {
      if (p.s.locked) continue
      const dx = p.px - eye.x,
        dz = p.pz - eye.z,
        d = Math.hypot(dx, dz)
      if (d < 0.78 && d > 0) {
        p.px += dx * (0.78 / d - 1)
        p.pz += dz * (0.78 / d - 1)
      }
      if ((pass === 3 || d < 0.78) && !clearSpace({ x: p.px, z: p.pz })) {
        let a = 0,
          b = 1
        for (let j = 0; j < 5; j++) {
          const c = (a + b) * 0.5
          if (clearSpace(blend(p.s, { x: p.px, z: p.pz }, c))) a = c
          else b = c
        }
        p.px = p.s.x + (p.px - p.s.x) * a
        p.pz = p.s.z + (p.pz - p.s.z) * a
      }
    }
  }
  return active
}
