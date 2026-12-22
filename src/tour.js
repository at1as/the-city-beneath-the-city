import { spawn, height, escalator, move } from './route.js'
// Distance-based sampling keeps walking speed constant across rounded turns.
// The path is shared by the player and the look-ahead camera. Drags temporarily
// override the framing without deflecting the walker.
const stops = [
  [spawn.x, spawn.z],
  [-1.25, -17.8],
  [-1.44, -23.8],
  [1.38, -26.7],
  [1.38, -36.9],
  [-1.86, -42.4],
  [-1.91, -54.9],
  [1.15, -65],
  [1.35, -90.94],
  [27.8, -90.94],
  [27.9, -116.1],
  [0.16, -116.1],
  [0.2, -141.27],
  [20.6, -141.27],
]
const points = []
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
function push(p) {
  const last = points.at(-1)
  points.push({ p, s: last ? last.s + distance(p, last.p) : 0 })
}
push(stops[0])
for (let i = 1; i < stops.length - 1; i++) {
  const v = stops[i]
  const edge = (u) => blend(v, u, Math.min(0.42, 2.16 / distance(v, u)))
  const a = edge(stops[i - 1]),
    b = edge(stops[i + 1])
  for (let k = 0; k <= 12; k++) {
    const t = k / 12
    push(blend(blend(a, v, t), blend(v, b, t), t))
  }
}
push(stops.at(-1))
const end = points.at(-1).s
function sample(s) {
  let i = 1
  while (points[i].s < s && i < points.length - 1) i++
  const a = points[i - 1],
    b = points[i]
  return blend(a.p, b.p, Math.min(1, (s - a.s) / (b.s - a.s)))
}
export function guideWalk(p, s, dt, look = true) {
  const speed = escalator(p.x, p.z) ? 1.05 : 1.54
  const next = Math.min(end, s + speed * dt),
    [x, z] = sample(next)
  move(p, x - p.x, z - p.z, false)
  if (look) {
    const [ax, az] = sample(Math.max(0, next - 0.62)),
      [bx, bz] = sample(next + 3.12)
    let angle = Math.atan2(ax - bx, az - bz)
    let tilt = Math.atan2(height(bx, bz) - height(x, z), 3.2) * 0.68 - 0.035
    const glance = (mid, r) => Math.exp(-(((z - mid) / r) ** 2))
    if (z > 0) angle -= 0.72 * glance(5, 3.2)
    if (z < -32 && z > -59) {
      angle -= 0.28 * glance(-43, 4.6)
      tilt += 0.29 * glance(-39, 4.7)
    }
    if (z < -94 && z > -111) angle += 1.04 * glance(-103, 3.65)
    if (z < -135) {
      const t = Math.min(1, Math.max(0, (x - 10) / 10))
      tilt += 0.283 * (1 - t)
      angle -= 0.36 * (1 - t) + 1.36 * t
    }
    const k = 1 - Math.exp(-dt * 3.11)
    p.yaw += Math.atan2(Math.sin(angle - p.yaw), Math.cos(angle - p.yaw)) * k
    p.pitch += (tilt - p.pitch) * k
  }
  return next >= end ? null : next
}
