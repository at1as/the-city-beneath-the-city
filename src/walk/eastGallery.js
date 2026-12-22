import * as T from 'three'
import { walls, edges, point, door } from './network.js'
import { exitDoors } from './streetPlan.js'
import { galleryPillars, galleryStart, groundCuts, aisleZ } from './eastPlan.js'
import { half as q } from './engine.js'
import { texture, paint, grain } from '../art.js'

// The shopping area uses the BGIS ground plan and the materials of the
// adjoining gallery. The STM passage leads to the door recess at 1100.
const cream = '#f0ece1',
  nickel = '#b6b3a8',
  ink = '#252628',
  seam = '#756f67',
  ivory = '#fbf7e9'
export function buildEast({ scene, B, P, C, R, local, art, lettering, discLight, glazing, S, finish }) {
  const y = door.y,
    z0 = door.z,
    pi = Math.PI
  const brick = texture(
    paint(768, 768, (g) => {
      g.rectFill('#af957a')
      for (let j = 0; j < 34; j++)
        for (let i = -1; i < 12; i++) {
          const t = (i + (j % 2) * 0.5) * 64,
            h = (j * 768) / 34
          g.rectFill(
            ['#915b41', '#a66e52', '#ad795c', '#a26e53', '#915f4a', '#ad7b60', '#9d6c52'][
              (i * 31 + j * 17 + 79 + j * i * i) % 7
            ],
            t + 1.4,
            h + 1.3,
            61.6,
            20.65,
          )
          g.rectFill('#56341f4d', t, h + 0.8, 63, 1.35)
          g.rectFill('#f2c09844', t + 2, h + 1.9, 59, 1.1)
        }
      grain(g, 36)
    }),
    true,
  )
  const slats = texture(
    paint(256, 256, (g) => {
      for (let i = 0; i < 16; i++) {
        let j = i * 16
        g.rectFill('#615e57', j, 0, 16, 256)
        g.rectFill('#d0ccc3', j + 3, 0, 12, 256)
        g.rectFill('#f7f2e7', j + 3, 0, 1.5, 256)
      }
      grain(g, 8)
    }),
    true,
  )
  function board(l, h, v, w, d, t, bg = cream, col = ink) {
    l.b(0, h, v - 0.032, w + 0.012, d + 0.032, 0.05, bg, true)
    l.p(0, h, v, w, d, lettering(t, bg, col, 82))
  }
  function way(x, z, t, back, w) {
    const h = x > 667 ? 2.505 : x > 656 ? 2.593 : 2.708
    B(x, y + h, z, 0.131, 0.418, w + 0.034, nickel)
    for (const s of [-1, 1]) {
      const sign = local(x, y, z, s * q)
      board(sign, h, 0.077, w, 0.39, s < 0 ? t : back)
      sign.b(w * 0.35, h + 0.35, 0, 0.017, 0.417, 0.014, ink)
    }
  }
  // BGIS p. 2 shows a centred opening over about a third of the front.
  // Depict a closed, unbranded lease bay. The glass and grille are finishes
  // borrowed from the main gallery, not a claim about the current tenant.
  function unitFront(l, w, corner) {
    const head = 2.58
    l.b(0, 1.59, -0.52, w + 0.08, 3.29, 0.16, '#4b4b47')
    l.b(0, 0.02, -0.23, w + 0.06, 0.05, 0.53, '#847e71')
    l.b(0, 2.91, -0.1, w + 0.07, 0.69, 0.4, '#e9e4d8', true)
    l.b(0, head, 0.03, w + 0.05, 0.065, 0.18, '#807b70')
    l.b(0, 2.55, 0.03, w, 0.024, 0.16, '#fff6d8', true)
    const n = corner ? 3 : 6,
      step = w / n
    const screen = art('015 backing', 256, 512, (g) => {
      const shadow = g.createLinearGradient(0, 0, 0, 512)
      shadow.addColorStop(0, '#424039')
      shadow.addColorStop(0.12, '#b7ada0')
      shadow.addColorStop(1, '#736b62')
      g.rectFill(shadow)
      for (let i = 0; i < 512; i += 8) {
        g.rectFill('#12100c45', 0, i, 256, 2)
        g.rectFill('#fff9e75c', 0, i + 2, 256, 1)
      }
      grain(g, 11)
    })
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5 - n / 2) * step
      const entry = !corner && (j === 2 || j === 3)
      const z = entry ? -0.156 : 0
      l.p(u, 1.312, -0.427, step + 0.03, 2.54, screen)
      l.p(u, 1.301, z, step - 0.024, 2.51, glazing, '#b9d6dc', 2)
      l.b(u, 0.086, z, step, 0.149, 0.07, '#625f57')
      l.b(u, entry ? 2.205 : 2.287, z, step, 0.046, 0.06, nickel)
      l.b(u, 1.021, z + 0.01, step, 0.046, 0.012, '#d6d3c6')
      l.b(u, 1.131, z + 0.012, step, 0.019, 0.012, '#e9e4da')
      for (const sign of [-1, 1]) {
        l.b(
          u + sign * (step / 2 - 0.017),
          1.312,
          z - 0.04,
          0.034,
          2.574,
          entry ? 0.301 : 0.123,
          '#8b867d',
        )
        if (entry) {
          const pullX = u - Math.sign(u) * (step / 2 - 0.127)
          l.b(pullX, 1.196 + sign * 0.225, z + 0.063, 0.029, 0.024, 0.128, nickel)
          l.b(pullX, 1.196, z + 0.111, 0.031, 0.52, 0.034, '#c0bdb7')
        }
      }
      if (!entry) l.b(u, 0.54, z - 0.092, step - 0.031, 0.738, 0.084, '#a9b8b3')
    }
    if (!corner) {
      const label = art('local 015', 256, 128, (g) => {
        g.rectFill('#353634')
        g.type('015', 128, 67, 81, '#f8f6e8', 'center', '500 @ Arial')
      })
      l.b(0, 2.813, 0.119, 0.659, 0.352, 0.061, '#797869')
      l.p(0, 2.813, 0.152, 0.616, 0.314, label)
      S(...l.pos(0, 0.008, 0.068), w, 1.03, 0.63)
    }
  }
  // Return angles and the taper are taken from the same mitres used for collisions.
  for (const wall of walls) {
    const { a, b, e, side } = wall
    if (e.kind !== 'exit') continue
    const x = (a.x + b.x) / 2,
      z = (a.z + b.z) / 2,
      w = Math.hypot(b.z - a.z, b.x - a.x)
    const angle = side ? Math.atan2(a.z - b.z, b.x - a.x) + (side > 0 ? pi : 0) : -q
    const l = local(x, y, z, angle)
    const gallery = x < 667,
      vest = x > 715.4
    if (side === 1 && b.x <= groundCuts[2].x) {
      unitFront(l, w, a.x !== galleryStart)
      continue
    }
    const h = gallery ? 3.26 : 3.03
    const isBrick = !gallery && (side === 1 || vest || x > 704)
    l.b(0, h / 2, -0.159, w + 0.086, h + 0.14, 0.295, isBrick ? '#845640' : cream, true)
    if (isBrick)
      P(
        ...l.pos(0, h * 0.5, 0),
        w + 0.023,
        h + 0.014,
        brick,
        angle,
        vest ? '#d6b999' : '#ffead1',
        0,
        2.92,
      )
    else {
      for (let i = 0, n = Math.ceil(w / 1.36); i < n; i++) {
        const u = ((i + 0.5 - n / 2) * w) / n
        l.b(u, 1.427, 0.009, w / n - 0.012, 2.81, 0.027, i % 4 === 1 ? '#e3dfd6' : '#ece8df', true)
      }
      l.b(0, 2.852, 0.03, w, 0.052, 0.096, nickel)
      l.b(0, 2.917, 0.094, w, 0.05, 0.073, '#fff4ce', true)
    }
    l.b(0, 0.083, 0.03, w + 0.014, 0.168, 0.08, vest ? '#353338' : seam)
    l.b(0, 0.18, 0.067, w, 0.025, 0.044, nickel)
    if (w < 5.5 || vest) continue
    if (x < 667) {
      // The turn is flanked by glazed panels and the end of the row of
      // benches visible from the information pedestal in the northbound walk.
      const n = Math.max(2, Math.round(w / 1.55)),
        unit = w / n
      const north = side < 0 && x < 649
      const tint = art('east glass', 768, 512, (g) => {
        const light = g.createLinearGradient(0, 0, 768, 512)
        light.addColorStop(0, '#557684')
        light.addColorStop(0.45, '#9aaba7')
        light.addColorStop(1, '#698b83')
        g.rectFill(light)
        for (let i = 0; i < 22; i++) {
          g.rectFill(i % 2 ? '#485c6720' : '#e8efdf18', i * 35, 86 + ((i * 47) % 157), 33, 512)
        }
        g.rectFill('#e5eddb69', 0, 260, 768, 68)
        g.rectFill('#eef4eead', 0, 334, 768, 4)
        grain(g, 16)
      })
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5 - n / 2) * unit
        if (north) {
          l.p(u, 1.45, 0.064, unit - 0.02, 2.48, tint)
          l.p(u, 1.45, 0.13, unit - 0.026, 2.49, glazing, '#b9dfef', 2)
          l.b(u, 2.72, 0.071, unit, 0.068, 0.134, '#fff4da', true)
          l.b(u - unit / 2, 1.471, 0.101, 0.053, 2.62, 0.112, nickel)
        } else {
          l.b(u, 1.538, 0.046, unit - 0.026, 2.599, 0.06, '#d8d5ca')
          l.b(u, 1.488, 0.089, unit, 0.022, 0.016, nickel)
          if (j % 2 === 0) {
            l.b(u, 2.04, 0.102, 0.205, 0.916, 0.141, nickel)
            l.b(u, 2.04, 0.192, 0.117, 0.85, 0.064, ivory, true)
          }
        }
      }
    } else {
      let count = Math.floor(w / 5.75)
      for (let i = 0; i < count; i++) {
        const u = ((i + 0.5 - count / 2) * w) / count
        if ((side > 0 && i % 3 === 1) || (side < 0 && i === 0)) {
          l.b(u, 1.183, 0.042, 1.341, 2.368, 0.105, seam)
          l.b(u, 1.16, 0.096, 1.195, 2.26, 0.053, '#a6a6a0')
          l.b(u - 0.485, 1.02, 0.165, 0.162, 0.038, 0.085, nickel)
          l.b(u + 0.283, 2.217, 0.138, 0.492, 0.071, 0.022, '#544e46')
        } else if (side > 0 || i % 2) {
          const map = art('east print ' + i + side, 384, 518, (g) => {
            g.rectFill('#ece8d9')
            const palette = ['#386060', '#a7593e', '#d7ac5a', '#212e38', '#bfb6a3']
            g.rectFill(palette[(i + 2) % 5], 23, 26, 338, 386)
            for (let k = 0; k < 7; k++) {
              const t = (i * 71 + k * 23 + 56) % 112
              g.rectFill(palette[(k + i + 3) % 5], 38 + k * 43, 68 + t, 42, 226 - t)
              g.disc(58 + k * 43, 68 + t, 20, palette[(k + i + 3) % 5])
            }
            g.type('MONTRÉAL', 192, 464, 36, ink, 'center', '600 @ Arial')
            grain(g, 18)
          })
          l.b(u, 1.568, 0.073, 1.063, 1.434, 0.118, ink)
          l.p(u, 1.568, 0.135, 1.011, 1.387, map)
          l.p(u, 1.568, 0.14, 1.012, 1.381, glazing, 'white', 2)
        }
      }
    }
  }
  // The north pocket extends behind the benches. This ceiling closes
  // the full return, independently of the narrower strip over the guide.
  B(634.79, y + 3.27, 474.5, 9.16, 0.19, 15.28, cream)
  P(634.79, y + 3.161, 474.5, 9.18, 15.29, slats, 0, '#fffbeb', q, 1.42)
  for (const x of [632.73, 636.52])
    for (const z of [469.2, 473.2, 477.2]) {
      B(x, y + 3.112, z, 1.57, 0.118, 0.361, nickel)
      for (const dx of [-0.493, 0, 0.493]) discLight(x + dx, y + 3.061, z, 0.092)
    }
  // Slatted perimeter with a lower smooth central soffit and recessed spot banks.
  for (const e of edges.filter((e) => e.kind === 'exit')) {
    const gallery = e.a.x < 667,
      h = gallery ? 3.155 : 2.929
    const offset = Math.max(0, (galleryStart - e.a.x) / e.ux)
    const d = e.d - offset
    const angle = Math.atan2(-e.uz, e.ux),
      p = point(e, offset + d / 2),
      l = local(p.x, y, p.z, angle)
    const w = gallery ? 12.41 : e.width
    l.b(0, h + 0.134, 0, d + 0.72, 0.232, w + 0.22, '#bdb5a8', true)
    P(p.x, y + h, p.z, d + 0.18, w + 0.12, slats, angle, '#fffcee', q, 1.52)
    if (d < 0.3) continue
    const n = Math.max(1, Math.round(d / (gallery ? 3.8 : 3.23)))
    for (let j = 0; j < n; j++) {
      const t = ((j + 0.5 - n / 2) * d) / n
      if (e.a.x < 710) {
        l.b(t, h - 0.102, 0, d / n - 0.012, 0.216, gallery ? 3.43 : 2.58, cream, true)
        for (let s of [-1, 1]) {
          l.b(t, h - 0.105, s * (gallery ? 1.733 : 1.304), d / n, 0.199, 0.051, nickel)
          if (e.b.x === 667 && j === n - 1) continue
          l.b(t, h - 0.171, s * 2.04, 0.631, 0.086, 0.142, seam)
          l.b(t, h - 0.224, s * 2.04, 0.608, 0.025, 0.123, '#fff6d7', true)
        }
        l.b(t, h - 0.222, 0, 0.314, 0.028, gallery ? 3.36 : 2.399, nickel, true)
        for (let s of gallery ? [-1, 0, 1] : [-1, 1])
          discLight(...l.pos(t, h - 0.241, s * (gallery ? 1.217 : 0.747)), 0.102)
      } else {
        for (let s of [-1, 1]) {
          l.b(t, h - 0.058, s * 0.932, 0.656, 0.12, 0.649, nickel)
          l.b(t, h - 0.128, s * 0.932, 0.576, 0.036, 0.555, ivory, true)
        }
      }
    }
  }
  for (const { x, z } of galleryPillars) {
    C(x, y + 1.544, z, 0.427, 3.14, cream, 0.427, 32)
    S(x, y, z, 1.94, 1.9, 0.67)
    for (const h of [0.094, 2.31, 2.875]) C(x, y + h, z, 0.438, h < 1 ? 0.182 : 0.022, nickel, 0.438, 32)
    for (const a of [-1, 1]) {
      B(x + 0.419 * a, y + 1.789, z, 0.067, 0.871, 0.108, nickel)
      B(x + 0.455 * a, y + 1.789, z, 0.029, 0.819, 0.068, ivory, 0, 0, 0, true)
    }
  }
  for (let s of [-1, 1]) {
    B(667, y + 1.54, 484.32 + s * 2.96, 0.222, 3.137, 0.966, nickel)
    B(719.62, y + 1.58, z0 + s * 2.943, 0.256, 3.219, 0.961, '#8e674d')
    P(719.755, y + 1.572, z0 + s * 2.93, 0.957, 3.184, brick, q, '#d9bea6', 0, 2.85)
  }
  B(667, y + 3.11, 484.32, 0.332, 0.453, 6.988, cream, true)
  way(
    630.75,
    aisleZ(630.75),
    '↑  Rue Saint-Urbain   ·   Saint-Urbain Street',
    '←  Place-d’Armes     Complexe Desjardins  →',
    4.38,
  )
  way(665.38, 484.26, '↑  Sortie    Rue Saint-Urbain', '↑   Complexe Guy-Favreau', 3.49)
  way(713.07, 483.12, 'SORTIE     ↑     EXIT', 'Complexe Guy-Favreau    ↑', 2.47)
  finish()
  const slides = []
  const steel = new T.MeshBasicMaterial({ color: '#a7a59e' })
  const glass = new T.MeshBasicMaterial({
    color: '#9eb6b9',
    transparent: true,
    opacity: 0.21,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const leafBox = new T.BoxGeometry(1, 1, 1)
  for (let x of exitDoors) {
    B(x, y + 2.368, z0, 0.22, 0.224, 5.059, nickel)
    B(x, y + 2.758, z0, 0.089, 0.543, 5.029, '#514d44')
    // The transom bears the building name above the street doors.
    if (x === exitDoors.at(-1)) {
      const outside = local(x, y, z0, q)
      board(outside, 2.714, 0.094, 3.846, 0.337, 'Complexe Guy-Favreau', '#ccc8b9', ink)
    }
    for (let s of [-1, 1]) {
      for (let u of [1.11, 2.44]) B(x, y + 1.465, z0 + s * u, 0.129, 2.932, 0.103, nickel)
      B(x, y + 0.107, z0 + s * 1.771, 0.18, 0.211, 1.321, nickel)
      B(x, y + 1.11, z0 + s * 1.771, 0.148, 0.099, 1.322, nickel)
      P(x, y + 1.205, z0 + s * 1.773, 1.259, 2.083, glazing, q, '#b9cccd', 0, 0, 2)
      if (s === 1) B(x, y + 2.921, z0, 0.243, 0.19, 5.06, nickel)
      const leaf = new T.Group()
      function part(h, u, d, H, W, mat = steel) {
        const mesh = new T.Mesh(leafBox, mat)
        mesh.position.set(0, h, u)
        mesh.scale.set(d, H, W)
        leaf.add(mesh)
      }
      part(1.149, 0, 0.016, 2.212, 1.017, glass)
      part(0.112, 0, 0.096, 0.206, 1.129)
      part(1.112, 0, 0.099, 0.089, 1.113)
      part(2.192, 0, 0.099, 0.115, 1.113)
      for (let k of [-1, 1]) part(1.124, k * 0.526, 0.092, 2.253, 0.071)
      leaf.position.set(x - 0.116, y, z0 + s * 0.554)
      scene.add(leaf)
      slides.push({ leaf, x, s })
    }
    B(x, y + 0.002, z0, 0.283, 0.014, 4.979, nickel)
  }
  return (eye) => {
    for (const { leaf, x, s } of slides) {
      const k = Math.min(1, Math.max(0, (5.2 - Math.abs(x - eye.x)) / 3.04))
      leaf.position.z = z0 + s * (0.554 + 1.137 * k * k * (3 - 2 * k))
      leaf.visible = eye.x > 616 && eye.x < 769 && eye.z > 410 && eye.z < 570
    }
  }
}
