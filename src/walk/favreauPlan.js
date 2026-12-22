import { edges, point } from './network.js'
import { mouthPost, mouthSouth } from './eastPlan.js'
const doorEdge = edges.find((e) => e.kind === 'coteDoor')
export const doorway = {
  ...point(doorEdge, doorEdge.d - 1.95),
  yaw: Math.atan2(-doorEdge.ux, -doorEdge.uz),
}
export const furniture = [
  [626.63, 490.14, 0.51, 0.51, 'info'],
  [629.2, 481.08, 0.39, 0.39, 'plant'],
  [620.01, 483.38, 0.395, 2.39, 'counter'],
  [621.82, 481.18, 0.095, 0.95, 'queue'],
  [620.91, 485.2, 0.46, 0.46, 'table'],
  [620.28, 487.83, 0.443, 0.443, 'post'],
  [mouthPost.x, mouthPost.z, 0.443, 0.443, 'post'],
  [630.04, mouthSouth, 0.443, 0.443, 'post'],
  [620.28, 479.63, 0.443, 0.443, 'post'],
  ...[471.43, 463.23, 455.03].flatMap((z) => [
    [620.28, z, 0.443, 0.443, 'post'],
    [629.72, z, 0.443, 0.443, 'post'],
  ]),
  ...[477, 473.89, 469.35, 466.33, 461.1, 457.98].map((z) => [629.28, z, 0.46, 1.312, 'bench']),
  ...[465, 455.75].flatMap((z) => [
    [627.23, z, 0.807, 1.17, 'tree'],
    [627.23, z + 1.595, 1.352, 0.41, 'seat'],
    [627.23, z - 1.595, 1.352, 0.41, 'seat'],
  ]),
  ...[491.08, 470.73, 462.8, 454.63].map((z) => [628.8, z, 0.392, 0.392, 'plant']),
  ...[502.12, 500.08].map((z) => [622.09, z, 0.283, 0.429, 'phone']),
  ...[614.19, 635.81].flatMap((x) => [423.06, 446.08].map((z) => [x, z, 3.21, 3.1, 'column'])),
  ...[612.07, 638.92].flatMap((x) => [422, 428, 434, 440, 445].map((z) => [x, z, 0.49, 0.49, 'plant'])),
  [651.08, 601.16, 0.31, 0.31, 'bin'],
  [629.11, 503.4, 0.604, 0.42, 'recycle'],
]
export function favreauBlocked(x, z, r) {
  if (x > 645 && x < 651 && z > 569.58 && z < 582.52 && Math.abs(x - 647.95) > 1.47 - r) return true
  if (z > 506 && z < 509) {
    const u = (x - doorway.x) * Math.cos(doorway.yaw) - (z - doorway.z) * Math.sin(doorway.yaw)
    if (Math.abs(x - doorway.x) < 3 && Math.abs(u) > 0.963 - r) return true
  }
  if (z < 450 && z > 416 && (x < 611.42 + r || x > 639.57 - r)) return true
  return furniture.some(([a, b, w, d]) => Math.abs(a - x) < w + r && Math.abs(b - z) < d + r)
}
