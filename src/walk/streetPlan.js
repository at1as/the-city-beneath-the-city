import { galleryPillars } from './eastPlan.js'
// Along De La Gauchetière, u increases towards Clark, v towards the south shopfronts.
export const bearing = Math.atan2(9.3, 80)
const c = Math.cos(bearing),
  s = Math.sin(bearing)
export function streetPoint(u, v = 0) {
  return { x: 747 + c * u + s * v, z: 510.4 - s * u + c * v }
}
export function streetCoords(x, z) {
  return [(x - 747) * c - (z - 510.4) * s, (x - 747) * s + (z - 510.4) * c]
}

// Keep links tied to the individual Street View captures used for the model.
// No panorama pixels or live connection are required to walk.
export const views = [
  ['Passage', 'JNycLfTXGpGbhMkcRMlfAQ', 212],
  ['Southbound', 'FgVJoYIrezcF574draVQRw', 128],
  ['Crossing', 'bYAylLS1ekqKeTzYxXTOyQ', 24],
  ['Harmonie', '5DoQbvxnNdYtB3NAfW-lXw', 29],
  ['Jade', 'jumQuNanK56Qxd5cI3s0Qg', 28],
  ['Clark', 'Mrx1ZS9TQhSD0plm60aN_Q', 35],
  ['Doors', 'JNycLfTXGpGbhMkcRMlfAQ', 217, -4, 28],
  ['CIBC', 'FgVJoYIrezcF574draVQRw', 182],
  ['Arcade', 'bYAylLS1ekqKeTzYxXTOyQ', 232],
  ['Looking west', 'Mrx1ZS9TQhSD0plm60aN_Q', 211],
].map(([label, id, heading, pitch = 4, fov = 90]) => ({
  label,
  url:
    'https://www.google.com/maps/@?api=1&map_action=pano&pano=' +
    id +
    '&heading=' +
    heading +
    '&pitch=' +
    pitch +
    '&fov=' +
    fov,
}))
export const streetTour = 'https://www.youtube.com/watch?v=raaQ76diL48&t=851s'
export const streetRefs = {
  plan: 'https://sigma.iimas.unam.mx/laura/PastCourses/math363-w16/pdf/363/parcours-souterrain_feb2016.pdf#page=8',
  photo:
    'https://ocpm.qc.ca/sites/default/files/pdf/P119/3-2_lucelaf_quartierchinois_final_compresse.pdf#page=155',
  inside: 'https://www.youtube.com/watch?v=vDgMu6u6eps&t=598s',
  summer: 'https://www.youtube.com/watch?v=lKTrKroCPDg&t=',
}
// Each address is measured from the west end of the pedestrian block.
export const racks = [
  [59.34, -2.69],
  [62.54, 3.415],
  [69.7, 3.31],
  [73.37, 3.39],
]
export const flowerTubs = [
  [730.19, 493.22],
  [729.96, 477.56],
  [744.43, 493.52],
]
export const exitDoors = [715.57, 719.7]
export function eastBlocked(x, z, r) {
  if (x < 659 && galleryPillars.some((p) => Math.hypot(p.x - x, p.z - z) < 0.44 + r)) return true
  if (exitDoors.some((X) => Math.abs(x - X) < 0.106 + r) && Math.abs(z - 483.4) > 1.048 - r) return true
  return false
}
export const plazaTrees = [
  [729.97, 490.5, 3.35],
  [730.46, 500.6, 4.1],
  [744.1, 483.8, 4.65],
  [744.13, 498.31, 5.15],
  [747.87, 502.36, 3.84],
  [732.31, 530.57, 4.4],
  [741.41, 454, 5],
  [728.51, 472, 4.8],
  [739.95, 431, 5],
  [744.63, 548, 5],
]
export const alleyTrees = [
  [6.9, -2.23, 2.79],
  [29.6, -2.22, 3.47],
  [45.28, -2.56, 3.87],
  [56.45, -2.31, 3.81],
  [67.8, -2.17, 3.49],
  [98.21, -3.78, 5.14],
  [106, -2.2, 4.39],
  [119, -3.63, 4],
]
export const cornerBins = [
  [744.13, 506.834],
  [743.53, 506.756],
  [730.43, 517.56],
  [744.38, 498.978],
]
export const westSeats = [492, 497.61, 502.71]
export const benches = [
  [13.1, -2.17],
  [17, -2.17],
  [32.04, -2.21],
  [70.22, -2.24],
]
export const boards = [
  [2.51, 3.43],
  [9.55, 3.44],
  [13.73, 3.42],
  [14.82, 3.42],
  [27.35, 3.36],
  [32.5, -3.56],
  [38.95, 3.5],
  [46.11, 3.72],
  [63.41, 3.67],
  [75.36, -3.6],
  [76.52, -3.52],
]
export const lamps = [
  [729.88, 486.54],
  [730.22, 506.76],
  [744.91, 506.29],
  [744.24, 476.41],
  [743.75, 521.25],
  [730.9, 521.17],
]
export const rails = [-2.96, -1.03, 1.03, 2.96]
export function blockedOutside(x, z, r) {
  const [u, v] = streetCoords(x, z)
  if (Math.abs(x - 726.37) < 0.159 + r && Math.abs(z - 486.502) < 0.501 + r) return true
  if (x < 726.07 + r && z < 480.06 + r) return true
  if (flowerTubs.some(([X, Z]) => Math.hypot(x - X, z - Z) < 0.545 + r)) return true
  if (
    x > 721.57 - r &&
    x < 725.97 + r &&
    rails.some((offset) => Math.abs(z - 483.4 - offset) < 0.06 + r)
  )
    return true
  if (x > 724 && x < 733) {
    if (z > 486.8 - r && z < 508 && x < 726.02 + r) return true
    if (v < -4.82 + r && x > 730.91 + (z - 483) * 0.023 - r) return true
  }
  if (x >= 730 && u < 0 && Math.abs(v) > 4.92 - r) return true
  if (
    plazaTrees.some(([a, b]) => Math.hypot(a - x, b - z) < 0.29 + r) ||
    lamps.some(([a, b]) => Math.hypot(a - x, b - z) < 0.185 + r)
  )
    return true
  if (cornerBins.some(([a, b]) => Math.hypot(a - x, b - z) < 0.316 + r)) return true
  if (Math.abs(x - 750.31) < 0.362 + r && westSeats.some((Z) => Math.abs(Z - z) < 1.18 + r)) return true
  if (x < 742) return false
  if (u >= 0 && u < 81 && Math.abs(v) > 4.12 - r) return true
  if (
    (Math.abs(u - 5.025) < 0.061 + r && Math.abs(v - 3.513) < 0.06 + r) ||
    (Math.abs(u - 79.659) < 0.06 + r && Math.abs(v + 3.513) < 0.06 + r)
  )
    return true
  if (Math.abs(u - 60.87) < 0.64 + r && Math.abs(v + 2.981) < 0.36 + r) return true
  if (racks.some(([X, Z]) => Math.abs(u - X) < 0.779 + r && Math.abs(v - Z) < 0.341 + r)) return true
  if (u > 35.77 - r && u < 39.29 + r && v < -3.35 + r) return true
  if (u > 39.2 - r && u < 63.3 + r && v < -3.12 + r) return true
  if (Math.hypot(744.22 - x, 505.48 - z) < 0.58 + r) return true
  if (alleyTrees.some(([a, b]) => Math.hypot(a - u, b - v) < 0.24 + r)) return true
  if (benches.some(([a, b]) => Math.abs(a - u) < 1.19 + r && Math.abs(b - v) < 0.36 + r)) return true
  return boards.some(([a, b]) => Math.abs(a - u) < 0.36 + r && Math.abs(b - v) < 0.38 + r)
}
