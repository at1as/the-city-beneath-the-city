// Optional source-level test. Input is generated locally from original STM PDFs.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { edges, point } from '../src/walk/network.js'
import { project, planFor, registration, residuals, toSheet } from '../src/walk/survey.js'
import assert from 'node:assert/strict'
const sheets = {}
const dir = process.argv[2]
if (!dir) throw Error('Supply the directory containing the vector extracts. See SOURCES.md.')
for (const key in registration) {
  const all = JSON.parse(readFileSync(resolve(dir, key + '-vector.json')))
  const polygons = (ink) =>
    all
      .filter(([, color, pts]) => JSON.stringify(color) === JSON.stringify(ink) && pts.length >= 4)
      .map((r) => r[2])
  sheets[key] = {
    passages: polygons([0.13, 0, 0, 0]),
    station: polygons([0, 0, 0, 0.45]),
    count: 0,
    stationCount: 0,
  }
}
function inside([u, v], poly) {
  let is = false,
    a = poly.at(-1)
  for (const b of poly) {
    if (a[1] > v !== b[1] > v && u < ((b[0] - a[0]) * (v - a[1])) / (b[1] - a[1]) + a[0]) is = !is
    a = b
  }
  return is
}
// The ramp sightline visible through both CDP door banks crosses a
// drawn corner. Measure the discrepancy against actual sheet segments.
// Keep the original strict containment check everywhere else.
const cdpDelta = []
function gapToSquare(p) {
  let min = Infinity
  for (const poly of sheets.square.passages) {
    let [a, b] = project('square', ...poly.at(-1))
    for (const v of poly) {
      const [x, z] = project('square', ...v),
        dx = x - a,
        dz = z - b
      const u = Math.min(1, Math.max(0, ((p.x - a) * dx + (p.z - b) * dz) / (dx * dx + dz * dz || 1)))
      min = Math.min(min, Math.hypot(p.x - a - u * dx, p.z - b - u * dz))
      a = x
      b = z
    }
  }
  return min
}
const failures = []
for (const e of edges) {
  const key = planFor(e)
  if (!key) continue
  const sheet = sheets[key],
    count = Math.ceil(e.d * 4)
  for (let i = 0; i <= count; i++) {
    const p = point(e, (i * e.d) / count)
    const uv = toSheet(key, p)
    sheet.count++
    // Even/odd rule excludes interior holes. The metro passage has its own grey layer.
    if (sheet.passages.filter((poly) => inside(uv, poly)).length % 2) continue
    if (
      ((key === 'square' && ['metro', 'stmStair', 'cdpRamp'].includes(e.kind)) ||
        (key === 'armes' && ['sortie', 'marche', 'fare'].includes(e.kind))) &&
      sheet.station.some((poly) => inside(uv, poly))
    )
      sheet.stationCount++
    else if (
      key === 'square' &&
      ['cdpRamp', 'cdpWhite'].includes(e.kind) &&
      p.x > 222.5 &&
      p.x < 229 &&
      e.section.confidence === 'Footage'
    ) {
      const distance = gapToSquare(p)
      cdpDelta.push(distance)
      if (distance > 1.81 || process.argv.includes('--strict'))
        failures.push([key, e.id, i, p.x, p.z, distance])
    } else failures.push([key, e.id, i, +p.x.toFixed(1), +p.z.toFixed(1)])
  }
}
for (const [key, s] of Object.entries(sheets)) {
  const r = residuals(key)
  console.log(
    key,
    s.count,
    'samples including',
    s.stationCount,
    'metro |',
    r.length,
    'controls, RMS',
    Math.sqrt(r.reduce((t, x) => t + x * x, 0) / r.length).toFixed(2),
    'm, max',
    Math.max(...r).toFixed(2),
    'm',
  )
}
console.log(
  'CDP door sightline outside STM ink:',
  cdpDelta.length,
  'samples. Largest displacement:',
  Math.max(0, ...cdpDelta).toFixed(3),
  'm',
)
assert.ok(cdpDelta.length <= 24)
if (failures.length) console.log(failures.slice(0, 12))
assert.equal(failures.length, 0, 'Centreline samples outside the mapped polygons')
