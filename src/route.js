// Metres in a compressed route diagram. Local -Z runs from the métro toward the station.
export const zones = ['McGill', 'Centre Eaton', 'Place Ville Marie', 'Gare Centrale']
export const high = 3.2
export const duration = 120,
  closure = 45,
  shutterZ = -68.15
export const areas = [
  [-8, 6, -10, 26],
  [-5.65, 0.65, -17, -10],
  [-8, 6, -29, -17],
  [-3.15, 3.15, -36, -29],
  [-8, 8, -60, -36],
  [-4.5, 4.5, -68, -60],
  [-3.5, 3.5, -77, -68],
  [-3.5, 3.5, -84, -77],
  [-23, -8, -54, -48],
  [-23, -4, -94, -88],
  [-4, 4, -87, -84],
  [-4, 32, -95, -87],
  [24, 32, -112, -95],
  [8, 24, -112, -95],
  [-4, 32, -120, -112],
  [-4, 4, -136, -120],
  [-5, 56, -157, -136],
]
export const obstacles = []
export function block(x, z, w, d) {
  obstacles.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2])
}
export const flights = [
  [-2.5, -10, 1],
  [0, -29, -1],
  [0, -77, 1],
]
for (const [x, z] of flights) block(x, z - 3.5, 0.26, 7.35)
export const escalator = (x, z) => flights.some(([a, b]) => x > a && x < a + 3.15 && z < b && z > b - 7)
export const cards = [
  { x: -6.95, z: -4.2, name: 'The green line', max: 2.15 },
  { x: -6.8, z: -44, name: 'Window shopping', max: 2.25 },
  { x: 29.85, z: -102, name: 'The cruciform tower', max: 2.25 },
  { x: -3.55, z: -147, name: 'All aboard', max: 2.3 },
]
export const wells = [6, 13.5, 21, 28.5, 36, 43.5, 51]
export const gates = wells.slice(1, 4)
for (const x of wells) block(x, -146, 3.32, 5.6)
export const liftEnds = [-51, -91]
export const spawn = { x: -1.25, z: 9, yaw: 0, pitch: -0.028 }
export function height(x, z) {
  if (x > 12 && z > -26) return 0
  const ramp = (t) => Math.min(1, Math.max(0, t / 7))
  return high * (ramp(-z - 10) - ramp(-z - 29) + ramp(-z - 77))
}
export function area(x, z) {
  return z <= -135.95 ? 3 : z <= -83.95 ? 2 : z < -25.9 ? 1 : 0
}
export function gateClosed(time, free) {
  return !free && time >= closure
}
export function isInside(x, z) {
  return areas.some(([x0, x1, z0, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1)
}
export function walkable(x, z, closed) {
  const r = 0.29
  if (closed && Math.abs(x) < 3.55 && Math.abs(z - shutterZ) < 0.42) return false
  if (obstacles.some(([x0, x1, z0, z1]) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r))
    return false
  return (
    isInside(x - r, z - r) && isInside(x + r, z - r) && isInside(x - r, z + r) && isInside(x + r, z + r)
  )
}
export function move(p, dx, dz, closed) {
  const n = Math.ceil(Math.hypot(dx, dz) / 0.11)
  for (let i = 0; i < n; i++) {
    if (walkable(p.x + dx / n, p.z, closed)) p.x += dx / n
    if (walkable(p.x, p.z + dz / n, closed)) p.z += dz / n
  }
}
export function clock(seconds) {
  let t = Math.floor(Math.min(120, seconds) * 4) + 52 * 60
  return t >= 3600 ? '21:00' : '20:' + String(Math.floor(t / 60)).padStart(2, '0')
}
export function nearby(p, collected, closed) {
  const near = (x, z, r) => Math.hypot(p.x - x, p.z - z) < r
  const card = cards.findIndex((c) => near(c.x, c.z, c.max))
  if (card >= 0)
    return {
      type: 'card',
      index: card,
      text: collected.has(card) ? 'View postcard' : 'Pick up postcard',
    }
  const lift = liftEnds.findIndex((z) => near(-22.85, z, 2.85))
  if (lift >= 0) return { type: 'lift', index: lift, text: 'Take lift to ' + zones[2 - lift] }
  if (closed && Math.abs(p.x) < 3.7 && p.z < -63 && p.z > shutterZ)
    return { type: 'closed', text: 'Passage closed · Return to the mall for the lift' }
  const gate = gates.findIndex((x) => near(x, -143.2, 2.85))
  if (gate >= 0) return { type: 'gate', index: gate, text: 'Board at track ' + (gate * 2 + 12) }
  return null
}
