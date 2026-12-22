// BGIS, 200 René-Lévesque Ouest, ground floor. Top-left pixels of the
// 591 × 453 overview embedded on page 2, not the enlarged 015 detail.
// The coloured unit is a lease outline. Its current use isn't specified.
export const groundPlan =
  'https://www.bgis.com/assets/200-boul.-Ren%C3%A9-L%C3%A9vesque-Ouest-MTL-QC-Flyer-EN-2026-01-26.pdf#page=2'

// [image u,v, local east,south in m]. Two curved tower noses, the street
// portal and three corners north of the opening on the Place-d'Armes plan.
// Neither the aisle nor the edges of 015 are used to fit the transform.
export const controls = [
  [275, 127, 624.68, 411.27],
  [313, 127, 637.09, 410.7],
  [548, 338, 722.65, 482.21],
  [308, 229, 637.11, 446.65],
  [308, 288, 638.38, 466.78],
  [325, 305, 645.88, 473.54],
]
// Least-squares similarity fit. Preserve the angles and the grid pitch.
const [u0, v0, x0, z0] = controls[0].map(
  (_, i) => controls.reduce((sum, row) => sum + row[i], 0) / controls.length,
)
let dot = 0,
  cross = 0,
  sum = 0
for (const [u, v, x, z] of controls) {
  dot += (u - u0) * (x - x0) + (v - v0) * (z - z0)
  cross += (u - u0) * (z - z0) - (v - v0) * (x - x0)
  sum += (u - u0) ** 2 + (v - v0) ** 2
}
const a = dot / sum,
  b = cross / sum
export function groundPoint(u, v) {
  return { x: x0 + a * (u - u0) - b * (v - v0), z: z0 + b * (u - u0) + a * (v - v0) }
}
// Section a line of constant image v at a given local x.
function row(x, v) {
  return z0 + b * ((x - x0 + b * (v - v0)) / a) + a * (v - v0)
}
// The centre of the continuous clear strip is also the centre of the
// passage beyond the recess. Don't steer into either widening.
export const aisleZ = (x) => row(x, (330 + 347) / 2)
export const galleryStart = 630.4
export const mouthNorth = row(galleryStart, 288)
export const mouthSouth = row(galleryStart, 347)
const front = groundPoint(307.5, 347)
const bevel = groundPoint(316, 355.5)
const pier = groundPoint(333, 330)
const recess = groundPoint(359, 355.5)
// One section per change of wall direction. At a perpendicular return
// the incoming and outgoing cells meet at different offsets.
export const groundCuts = [
  { x: galleryStart, n: mouthNorth, s: mouthSouth },
  { x: front.x, n: row(front.x, 288), nextN: row(front.x, 305), s: front.z },
  {
    x: bevel.x,
    n: row(front.x, 305) + ((pier.z - row(front.x, 305)) * (bevel.x - front.x)) / (pier.x - front.x),
    s: bevel.z,
  },
  { x: pier.x, n: pier.z, s: row(pier.x, 355.5) },
  { x: recess.x, n: row(recess.x, 330), s: recess.z, nextS: row(recess.x, 347) },
  { x: 667, n: 481.84, s: 486.8 }, // join the narrower STM passage
]
export const unit015 = [groundPoint(282, 347), front, bevel, groundPoint(282, 355.5)]
// The first post in the north row is shared with the seating gallery.
export const mouthPost = groundPoint(282, 330)
export const galleryPillars = [
  groundPoint(307.5, 330),
  groundPoint(333, 330),
  groundPoint(333, 347),
  groundPoint(307.5, 347),
  groundPoint(359, 347),
]
