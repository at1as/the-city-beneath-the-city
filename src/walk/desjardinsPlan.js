// Shared plan coordinates for solid objects and circulation on the final leg.
export const counters = [
  [630.5, 321, 1.12, 1.34, 'lift'],
  [626.476, 317.22, 0.706, 0.13, 'poster'],
  [634.524, 317.22, 0.706, 0.13, 'poster'],
  [634.08, 327.78, 0.38, 0.69, 'bin'],
  [628.63, 291.81, 2.85, 4.93, 'stair'],
  [628.43, 278.29, 2.71, 3.85, 'kiosk'],
  [624.09, 283.33, 0.61, 0.62, 'pier'],
  [636.78, 283.33, 0.61, 0.62, 'pier'],
  [624.09, 295.3, 0.61, 0.62, 'pier'],
  [636.78, 295.3, 0.61, 0.62, 'pier'],
  [627.17, 302.91, 0.54, 0.54, 'pier'],
  [633.83, 302.91, 0.54, 0.54, 'pier'],
  [614.18, 264.77, 5.4, 0.82, 'bar'],
  [624.78, 264.77, 3.24, 0.82, 'bar'],
  [612.29, 217.26, 4.71, 0.82, 'bar'],
  [636.4, 218.71, 3.38, 1.43, 'info'],
  [632.17, 272.11, 0.54, 0.54, 'sign'],
  [620.33, 230.12, 0.43, 0.66, 'sign'],
  ...[599.1, 636.1].flatMap((x) => [217.4, 265.2].map((z) => [x, z, 1.56, 1.56, 'tower'])),
  [611.8, 405.76, 0.47, 0.47, 'tree'],
  [631.88, 403.03, 0.47, 0.47, 'tree'],
  [611.08, 398.98, 0.4, 0.77, 'bin'],
  [626.99, 391, 0.48, 0.46, 'bin'],
]
export const oblique = [
  [599.6, 250.2, -Math.PI / 4],
  [636.32, 232.36, (3 * Math.PI) / 4],
]
export const gates = [
  [629.3, 387.5],
  [630.5, 329.2],
  [630.5, 330.91],
]
export function desBlocked(x, z, r) {
  if (z >= 416 || z < 207 || x < 585 || x > 652) return false
  if (z > 401.85) {
    if (x < 610.55 + r || x > 633.13 - r || (z < 401.97 + r && x > 616.72 - r)) return true
  } else if (z >= 395.55) {
    if (
      x < 610.55 + r ||
      x > 635.57 - r ||
      (z < 395.65 + r && x < 625.63 + r) ||
      (z > 401.73 - r && x > 616.72 - r)
    )
      return true
  } else if (z >= 387.5) {
    if (x < 625.74 + r || x > 635.57 - r || (z > 395.44 - r && x < 625.74 + r)) return true
  } else if (z >= 329.2) {
    if (Math.abs(x - 629.3 - ((387.5 - z) * 1.2) / 58.3) > 3.015 - r) return true
  } else if (z >= 313.5) {
    if (x < 624.64 + r || x > 636.36 - r || (z < 313.53 + r && Math.abs(x - 630.5) > 2.75 - r))
      return true
  } else if (z >= 303.9) {
    if (Math.abs(x - 630.5) > 2.75 - r) return true
  } else if (z > 275.6) {
    if (x < 619.21 + r || x > 641.29 - r || (z > 303.8 - r && Math.abs(x - 630.5) > 2.75 - r))
      return true
  } else {
    if (
      x < 589.3 + r ||
      x > 647.7 - r ||
      z < 208.3 + r ||
      (z > 274.68 - r && (x < 619.24 + r || x > 641.28 - r))
    )
      return true
    for (const [X, Z, a] of oblique) {
      const u = (x - X) * Math.cos(a) - (z - Z) * Math.sin(a),
        v = (x - X) * Math.sin(a) + (z - Z) * Math.cos(a)
      if (Math.abs(u) < 3.1 + r && Math.abs(v) < 5.82 + r) return true
    }
  }
  for (const [X, Z] of gates) {
    if (
      Math.abs(z - Z - (Z < 330 ? -1 : 1)) < 1.08 + r &&
      Math.abs(Math.abs(x - X + 1.17) - 2.257) < 0.053 + r
    )
      return true
    if (Math.abs(z - Z) < 0.132 + r && Math.abs(x - X) > 1.034 - r && Math.abs(x - X + 2.34) > 1.01 - r)
      return true
  }
  return counters.some(([X, Z, w, d]) => Math.abs(x - X) < w + r && Math.abs(z - Z) < d + r)
}
