import { risers } from './elevations.js'
import * as T from 'three'
import { grain } from '../art.js'
import { edges, point, bona, victoria } from './network.js'
import { victoriaFlight, citeGates } from './navigation.js'

const pi = Math.PI,
  half = pi / 2
const ink = '#212229',
  graphite = '#454648',
  steel = '#a8acad',
  light = '#fffdf3',
  milk = '#e9e7e1',
  warm = '#ffeac2',
  amber = '#d5af70'
const angle = (e) => Math.atan2(-e.ux, -e.uz)
export const onVictoria = (e) => e.id > bona.id && (e.id < victoria.id || e.a === victoria)
export const victoriaCeilings = {
  eastHall: 4.23,
  eastBend: 3.63,
  windowStair: 4.75,
  lowerStair: 3.52,
  lowerTurn: 2.93,
  crossing: 2.77,
  oaciLift: 3.33,
  oaciTurn: 3.15,
  courtyard: 5.98,
  skylight: 6.95,
  atriumStair: 4.95,
  citeDoors: 3.05,
  mosaic: 2.92,
  stmStair: 3.6,
}
export function victoriaLeg({
  scene,
  local,
  art,
  lettering,
  discLight,
  B,
  P,
  G,
  C,
  S,
  R,
  add,
  roof,
  finish,
  opening,
}) {
  const { glass } = opening
  const at = (e, t) => {
    const a = point(e, t)
    return local(a.x, a.y, a.z, angle(e))
  }
  const surface = (name, draw, w = 512, h = 512) => art('oaci ' + name, w, h, draw)
  const concrete = surface('shuttering', (g) => {
    g.rectFill('#bbb7af')
    for (let j = 0; j < 144; j++) {
      const x = (281 * j) % 512
      g.rectFill(j % 3 ? '#544b4124' : '#ffefdc36', x, 0, 1 + (j % 4), 512)
      g.rectFill('#37332d36', x, 1, 1, 31 + ((j * 391) % 187))
    }
    for (let x of [42, 467])
      for (let y of [58, 443]) {
        g.disc(x, y, 3, '#eadfcd')
        g.disc(x - 0.9, y - 0.9, 2.6, '#393638')
      }
    g.rectFill('#514d4b', 0, 0, 2, 512)
    g.rectFill('#635f55', 0, 250, 512, 1)
    grain(g, 52)
  })
  const birch = surface('wood', (g) => {
    g.rectFill('#caab85')
    for (let i = 0; i < 512; i++) g.rectFill(i % 3 ? '#80502d19' : '#ffffed1d', i, 0, 1, 512)
    for (let j = 0; j < 4; j++) g.rectFill('#53371887', j * 128, 0, 2, 512)
    grain(g, 11)
  })
  const tile = surface('tesserae', (g) => {
    g.rectFill('#ad9b73')
    for (let j = 0; j < 96; j++)
      for (let i = 0; i < 96; i++) {
        const shade = Math.round(
          165 + 10 * Math.cos(i * 761 + j * 77 + i * j * 23) + 7 * Math.sin(i + j * j),
        )
        g.rectFill(
          'rgb(' + (shade + 37) + ',' + (shade + 14) + ',' + (shade - 39) + ')',
          (i * 512) / 96,
          (j * 512) / 96,
          5.12,
          5.16,
        )
        if ((j * i * 17 + j) % 9 === 2) g.rectFill('#fff9c75c', (i * 512) / 96, (j * 512) / 96, 5, 0.56)
      }
    grain(g, 13)
  })
  const brick = surface('glazed brick', (g) => {
    g.rectFill('#514c45')
    for (let y = 0; y < 32; y++)
      for (let x = -1; x < 13; x++) {
        let X = x * 44 + (y % 2) * 22
        g.rectFill(
          ['#c9c4b6', '#dad5c7', '#c6c3b9', '#d3d1c9'][(x * x + 2 * y + x * y + 40) % 4],
          X,
          y * 16,
          42,
          14.5,
        )
        g.rectFill('#fff9e7bd', X, y * 16, 42, 1.8)
      }
    grain(g, 17)
  })
  const sky = surface('daylight', (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 512)
    grad.addColorStop(0, '#87b4d1')
    grad.addColorStop(0.75, '#e1eff1')
    grad.addColorStop(1, '#faf9ee')
    g.rectFill(grad)
    grain(g, 5)
  })
  const concreteCity = surface(
    'courtyard offices',
    (g) => {
      g.rectFill('#cdd4d7')
      for (let i = 0; i < 14; i++) {
        const x = i * 84
        g.rectFill('#b1b8bd', x, 0, 2, 550)
        for (let j = 0; j < 5; j++) {
          const y = j * 108 - 24
          g.rectFill('#a9b4bd', x + 5, y, 78, 91)
          g.rectFill(j > 2 ? '#89a5af' : '#9cb7c6', x + 9, y, 72, 84)
          g.rectFill('#7694a4', x + 10, y + 2, 70, 6)
          g.rectFill('#d3e1e6', x + 42, y, 3, 87)
          if ((i + j) % 5 === 1) g.rectFill('#fff4d9ae', x + 11, y + 16, 26, 3)
        }
      }
      grain(g, 9)
    },
    1024,
    512,
  )
  const street = surface(
    'robert bourassa',
    (g) => {
      g.drawImage(sky.image, 0, 0, 1024, 512)
      // Layered downtown towers with recessed spandrels and soft sky reflection.
      const tones = ['#b5b3ac', '#8f9ba3', '#c2bcb2', '#7c8b96', '#aea89e', '#96a2a9', '#bbb6ad']
      for (let j = 0; j < 7; j++) {
        const x = j * 164 - 20,
          y = [0, 96, 152, 34, 12, 82, 26][j],
          w = 158
        g.rectFill(tones[j], x, y, w, 478)
        const shade = g.createLinearGradient(x, y, x + w, y)
        shade.addColorStop(0, '#ffffff22')
        shade.addColorStop(0.7, '#00000000')
        shade.addColorStop(1, '#1d242b2e')
        g.rectFill(shade, x, y, w, 478)
        for (let i = y + 12; i < 428; i += 28) {
          g.rectFill(j % 2 ? '#596d79' : '#7b92a1', x + 6, i, w - 12, 18)
          g.rectFill('#d6e5ee38', x + 6, i, w - 12, 5)
          for (let c = 0; c < 8; c++) g.rectFill('#3c464f55', x + c * 19 + 6, i, 2, 19)
        }
      }
      g.rectFill('#969998', 0, 438, 1024, 74)
      g.rectFill('#cecec9', 0, 429, 1024, 10)
      // Organic street trees with branching silhouettes and shaded leaf clusters.
      let seed = 7109
      const r = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
      const greens = ['#3b5130', '#4f6b3c', '#688248', '#2d4026', '#7d9254']
      for (let i = 0; i < 8; i++) {
        const x = 44 + i * 128 + (r() - 0.5) * 18,
          topY = 278 + (r() - 0.5) * 32
        g.line(x, 436, x + (r() - 0.5) * 6, topY + 45, '#463b32', 7)
        for (const side of [-1, 1]) g.line(x, topY + 62, x + side * 26, topY + 26, '#463b32', 3)
        for (let j = 0; j < 65; j++) {
          const rad = Math.sqrt(r()) * 56,
            ang = r() * 6.28
          const lx = x + Math.cos(ang) * rad * 1.15,
            ly = topY + 24 + Math.sin(ang) * rad * 0.85
          const col = greens[ly > topY + 34 ? (j % 2 ? 0 : 3) : 1 + (j % 4)]
          g.disc(lx, ly, 4 + r() * 7, col)
        }
      }
      grain(g, 15)
    },
    1024,
    512,
  )
  const frost = surface('upper glazing', (g) => {
    const c = g.createLinearGradient(0, 0, 50, 512)
    c.addColorStop(0, '#272a2a')
    c.addColorStop(0.25, '#464947')
    c.addColorStop(0.52, '#829599')
    c.addColorStop(0.53, '#b4c2c2')
    c.addColorStop(1, '#e6e6dd')
    g.rectFill(c)
    for (let i = 0; i < 4; i++) {
      g.rectFill('#f0f5fb80', i * 128, 0, 2, 512)
      g.rectFill('#fdf8df95', i * 128 + 23, 47 + (i % 2) * 17, 75, 4)
    }
    grain(g, 7)
  })
  const grille = surface('louvres', (g) => {
    g.rectFill('#2a2a2b')
    for (let y = 0; y < 512; y += 9) {
      g.rectFill('#89898a', 0, y, 512, 3)
      g.rectFill('#cfcdca', 0, y, 512, 1)
    }
  })
  const wash = surface('wall light', (g) => {
    g.clearRect(0, 0, 512, 512)
    for (let y = 0; y < 512; y++) {
      const t = y / 512
      const c = g.createLinearGradient(0, y, 512, y)
      const radius = 0.035 + 0.455 * Math.sqrt(t)
      c.addColorStop(0.5 - radius, '#fffaf100')
      c.addColorStop(0.5, 'rgba(255,248,237,' + 0.79 * Math.pow(1 - t, 1.5) + ')')
      c.addColorStop(0.5 + radius, '#fffaf100')
      g.rectFill(c, 0, y, 512, 1)
    }
  })
  const signage = (e, t, a, back, w = 3.63, y = 2.47, black = false) => {
    const { b, pos } = at(e, t),
      bg = black ? '#1a1b1d' : '#e6e6e4',
      fg = black ? light : ink
    b(0, y, 0, w, 0.416, 0.105, bg, true)
    for (let v of [-1, 1]) {
      b(v * w * 0.41, (roof(e) + y) / 2, 0, 0.016, roof(e) - y, 0.02, graphite)
      b(v * (w / 2 - 0.076), y, 0, 0.148, 0.423, 0.122, ink, true)
      P(
        ...pos(0, y, 0.062 * v),
        w - 0.34,
        0.353,
        lettering(v > 0 ? a : back, bg, fg, 92),
        angle(e) + (v < 0 ? pi : 0),
      )
    }
  }
  function plant(l, x, z) {
    l.b(x, 0.369, z, 1.508, 0.732, 0.615, '#d8b584')
    l.b(x, 0.735, z, 1.406, 0.05, 0.55, '#3a3429')
    for (let j = 0; j < 26; j++) {
      const h = 0.21 + 0.15 * Math.cos(j * 13),
        a = j * 2.45
      add(
        new T.SphereGeometry(1, 6, 5).scale(0.065, h, 0.117),
        ...l.pos(x + 0.585 * Math.sin(a), 0.743 + h * 0.865, z + 0.162 * Math.cos(9 * a)),
        0.52,
        a,
        0.29,
        j % 3 ? '#415d39' : '#758055',
      )
    }
    S(...l.pos(x, 0.01, z), 1.92, 1.18)
  }
  function glazing(l, u, H, streetView = false, i = 0, count = 1) {
    const { p, b, pos } = l
    // Project a second facade behind the glazing so mullions move against the view.
    const depth = streetView ? 3.42 : 4.46
    if (streetView) p(0, H * 0.5, -depth, u + 0.11, H * 1.48, street)
    else if (i % 2 === 0) p(-u / 2, H * 0.5, -depth, u * 2 + 0.013, H * 1.23, concreteCity)
    b(0, 0.017, -depth / 2, u + 0.04, 0.034, depth, '#e4e9e8', true)
    b(0, H - 0.035, -depth / 2, u + 0.04, 0.07, depth, '#e8edef', true)
    for (let v of [-1, 1]) {
      if (streetView || (v === 1 ? i === 0 : i === count - 1))
        b(
          v * (u / 2 - 0.027),
          H * 0.5,
          -depth / 2,
          0.055,
          H,
          depth,
          streetView ? '#bcc7ca' : '#d6dcdd',
          true,
        )
      b(v * (u / 2 - 0.11), H * 0.5, 0.045, 0.218, H, 0.329, '#eeeae1', true)
      b(v * u * 0.172, H * 0.5, 0.024, 0.044, H, 0.088, steel)
      if (!streetView && i < 6) {
        b(v * u * 0.217, 1.663, -1.744, 0.031, 3.321, 0.031, steel)
        b(
          v * u * 0.217 + 0.219,
          3.028,
          -1.737,
          0.421,
          0.488,
          0.03,
          ['#366595', '#e6bd42', '#498bd1', '#b53438', '#e9eeeb', '#3d8a69'][(i + (v > 0 ? 1 : 0)) % 6],
          true,
        )
      }
    }
    p(0, H * 0.49, 0.014, u - 0.18, H * 0.975, glass, '#c7e7ff', 2)
    b(0, H * 0.691, -0.03, u, 0.089, 0.134, steel)
    for (let h of [0.208, 0.276, 0.344]) b(0, h, 0.079, u, 0.032, 0.154, '#dcdede')
    b(0, 0.092, 0.026, u, 0.161, 0.097, graphite)
    l.g(0, H * 0.6, 0.193, u * 1.41, H * 1.3, '#283844')
  }
  function service(l, u, label) {
    const { b, p } = l,
      w = Math.min(u - 0.15, 1.87)
    b(0, 1.136, 0.027, w, 2.273, 0.084, '#414245')
    for (let v of [-1, 1]) {
      b(v * w * 0.241, 1.106, 0.084, w * 0.474, 2.212, 0.054, '#959898')
      b(v * w * 0.185, 1.601, 0.111, w * 0.088, 0.518, 0.024, '#343636')
      b(v * 0.092, 1.052, 0.175, 0.121, 0.031, 0.099, steel)
    }
    p(0, 2.395, 0.071, w, 0.212, lettering(label, ink, light, 104))
    b(w * 0.5 + 0.128, 1.136, 0.054, 0.116, 0.282, 0.077, ink)
  }
  function wall({ a, b: other, e, side, cap }, ry, d, y, h) {
    const k = e.kind,
      H = h + Math.abs(e.rise)
    const window = (k === 'courtyard' && side === 1) || (k === 'windowStair' && side > 0)
    if (k === 'stmStair' && !e.rise && side > 0 && e.ux > 0.9) {
      streetExit(local((a.x + other.x) / 2, y, (a.z + other.z) / 2, ry), d)
      return
    }
    const count = cap
      ? 1
      : Math.max(1, Math.round(d / (k === 'courtyard' ? 5.4 : k === 'skylight' ? 5.32 : 4.02)))
    const u = d / count
    for (let i = 0; i < count; i++) {
      const v = (i + 0.5) / count,
        x = a.x + (other.x - a.x) * v,
        z = a.z + (other.z - a.z) * v
      const l = local(x, y, z, ry),
        { p, b, pos } = l
      const floor = Math.abs(e.rise) * (e.rise < 0 ? 1 - v : v)
      if (cap && k === 'metro' && u > 3.6) {
        b(0, H / 2, -0.055, u + 0.053, H, 0.14, graphite)
        p(0, H / 2, 0.028, u, H, grille)
        for (let j = -2; j <= 2; j++) b(j * u * 0.197, H / 2, 0.051, 0.056, H, 0.081, steel)
        if (e.b !== victoria) {
          b(0, 1.479, 0.135, 2.822, 2.076, 0.186, steel)
          p(0, 1.475, 0.235, 2.654, 1.811, routeMap)
        }
        continue
      }
      if (cap) {
        b(0, H / 2, -0.055, u + 0.056, H, 0.14, k === 'metro' ? concreteColor : milk)
        continue
      }
      if (window) {
        glazing(l, u, H, k !== 'courtyard', i, count)
        continue
      }
      b(0, H * 0.5, -0.08, u + 0.047, H, 0.158, k === 'crossing' ? '#d9d6cf' : '#e9e7e2')
      b(0, 0.077, 0.021, u, 0.151, 0.065, '#38383a')
      if (k === 'eastHall' || k === 'eastBend' || k === 'windowStair') {
        // The glass curves past a pair of dark doors at 240. It ends at
        // the white return carrying the building manager and métro signs.
        if (k === 'eastBend' && side > 0 && e.a.edges.some((q) => q.kind === 'eastHall')) {
          b(0, H * 0.5, 0.023, u, H, 0.062, '#eeeae6')
          const mid = -0.34
          for (const s of [-1, 1]) {
            const X = mid + s * 0.54
            b(X, 1.315, 0.073, 1.078, 2.63, 0.086, graphite)
            b(X, 1.322, 0.127, 1.014, 2.544, 0.035, '#15171b')
            b(X, 1.655, 0.148, 1.01, 0.521, 0.01, '#2a333d')
            p(X, 1.3, 0.158, 1.012, 2.55, glass, '#b2bfcd', 2)
            b(mid + s * 0.079, 1.19, 0.211, 0.024, 1.594, 0.053, steel)
          }
          p(mid + 0.531, 1.46, 0.178, 0.305, 0.106, lettering('240', '#222628', light, 126))
          b(1.194, 1.58, 0.063, 0.805, 0.423, 0.096, ink)
          p(1.194, 1.58, 0.116, 0.782, 0.385, lettering('kevric', ink, light, 133, '@ Georgia'))
          b(1.194, 1.258, 0.062, 0.802, 0.149, 0.09, graphite)
          p(1.194, 1.258, 0.115, 0.733, 0.129, lettering('240', graphite, light, 120))
          continue
        }
        if (k === 'eastBend' && side > 0) {
          p(0, H / 2, 0.002, u + 0.01, H, frost)
          for (const s of [-0.49, 0, 0.49]) b(u * s, H * 0.77, 0.012, 0.019, H * 0.46, 0.027, steel)
          b(0, 0.715, 0.029, u, 1.43, 0.07, '#dadad7')
          b(0, 1.42, 0.043, u, 0.052, 0.066, steel)
          continue
        }
        p(0, H * 0.5, 0.006, u, H, concrete, k === 'eastHall' ? '#dfdedc' : 'white')
        if (k === 'eastHall' && e.a.z < 674) {
          if (side < 0) service(l, u, '↕   ASCENSEUR')
          else if (u > 3) plant(l, 0, 0.397)
        } else if (!e.rise && k === 'eastHall' && side > 0 && e.width > 6) {
          // Broad side stairs at the lower foyer, visible beyond the column.
          const stairs = local(x, y, z, ry)
          for (let j = 0; j < 6; j++)
            stairs.b(0, 0.081 + 0.162 * j, 0.996 - 0.17 * j, u - 0.246, 0.16, 0.189, '#d6cabc')
          b(0, 1.694, 0.065, u - 0.295, 1.548, 0.081, '#5d5650')
          p(0, 1.747, 0.111, u * 0.77, 0.344, lettering('LE 1000  •  MÉTRO BONAVENTURE', ink, light, 84))
          R(pos(0.56, 0.913, 1.141), pos(0.56, 1.847, 0.046), 0.034, steel)
        } else if (!e.rise && k === 'eastHall' && e.width < 6) {
          // Long lower foyer. A dark walking strip and the intermittent
          // ribs of the existing structure run towards the next flight.
          b(-u / 2 + 0.17, H / 2, 0.086, 0.33, H, 0.19, concreteColor)
          if (side < 0 && i % 2 === 1) {
            b(0, 1.621, 0.054, u - 0.44, 3.17, 0.076, graphite)
            p(0, 1.621, 0.119, u - 0.59, 3.073, glass, '#939c9d', 2)
            for (let d of [-1, 1]) b(d * u * 0.207, 1.621, 0.137, 0.046, 3.129, 0.06, steel)
          }
        } else if (k === 'eastBend' && side < 0 && e.b.edges.some((q) => q.kind === 'windowStair')) {
          b(0, H * 0.5, 0.033, u, H, 0.062, '#303034')
          for (const s of [-1, 1]) b(s * (u / 2 - 0.13), H * 0.5, 0.131, 0.244, H, 0.232, '#d7d0c7')
        } else if (k === 'eastHall' && e.rise) {
          p(0, H * 0.65, 0.014, u - 0.021, H * 0.6, frost)
        }
        if (k === 'windowStair' && side < 0) {
          b(0, floor + 1.344, 0.089, u, 0.155, 0.191, steel)
          p(0, floor + 2.461, 0.071, u - 0.051, 1.941, frost)
        }
      } else if (k === 'lowerStair') {
        p(0, H * 0.5, 0.004, u, H, concrete)
        if (!e.rise && side < 0) {
          p(0, 1.68, 0.023, u, 3.29, birch)
          for (let j = -2; j <= 2; j++) b(0, 1.7 + j * 0.64, 0.055, u, 0.012, 0.031, ink)
        }
      } else if (k === 'skylight' || k === 'courtyard') {
        b(0, H * 0.5, 0.096, 0.177, H, 0.196, '#f2f2ed', true)
        b(0, 0.276, 0.102, u, 0.296, 0.209, '#d9dfe0')
        b(0, 0.406, 0.151, u, 0.038, 0.153, slate)
        b(-u * 0.34, 0.371, 0.223, 0.42, 0.746, 0.25, '#b9c3ca', false, -0.169)
        b(-u * 0.34, 0.483, 0.353, 0.298, 0.139, 0.025, warm, true)
        l.g(-u * 0.34, 0.547, 0.392, 0.883, 1.121, '#826946')
        l.p(0, H * 0.55, 0.024, u, H * 0.89, wash, '#9dacc0', 1)
        if (k === 'courtyard' && i === 1 && side < 0 && u > 2.7) service(l, u, 'OACI')
      } else if (k === 'mosaic' || k === 'metro') {
        p(0, H * 0.5, 0.018, u + 0.007, H, tile)
        b(u * 0.5 - 0.011, H / 2, 0.025, 0.018, H, 0.022, '#918471')
        if (
          (k === 'metro' && (e.b === victoria || (e.d > 12 && i === 0))) ||
          (k === 'mosaic' && i === 0 && side < 0)
        ) {
          p(0, 1.416, 0.049, u - 0.19, 2.698, grille)
          for (let v of [-1, 1]) b(v * (u * 0.5 - 0.056), 1.45, 0.078, 0.11, 2.9, 0.151, steel)
        }
        if (k === 'metro' && e.d > 10 && i > 0) {
          if (i === 1 || i === 3) {
            b(0, 1.496, 0.072, 2.144, 1.299, 0.102, steel)
            p(0, 1.496, 0.132, 2.034, 1.203, (i === 1) === side > 0 ? routeMap : poster)
          }
          if (i === 2 && side > 0) service(l, u, 'STM')
          if (i === 4 && side === 1) {
            for (let j = 0; j < 4; j++) C(...pos((j - 1.5) * 0.621, 0.5, 0.208), 0.024, 0.99, steel)
            R(pos(-1, 0.974, 0.207), pos(1, 0.974, 0.207), 0.033, steel)
          }
        }
        if (k === 'mosaic' && i % 2 === 1) l.g(0, 1.606, 0.07, u * 1.6, 3.77, '#483e31')
      } else if (k === 'stmStair') {
        p(0, H * 0.5, 0.017, u + 0.011, H, brick)
        if (!e.rise && side > 0 && i === 0 && u > 3 && e.uz < -0.8) {
          b(0, 1.46, 0.109, 2.949, 1.759, 0.181, steel)
          p(0, 1.46, 0.212, 2.819, 1.624, poster)
        }
      } else if (k === 'crossing' || k === 'lowerTurn') {
        b(0, H - 0.249, 0.059, u * 0.737, 0.041, 0.081, light, true)
        b(0, H - 0.178, 0.024, u, 0.021, 0.028, steel)
        l.g(0, H - 0.267, 0.132, u * 1.23, 1.175, '#b4afa3')
        p(0, H * 0.5, 0.008, u, H, concrete, '#dedbd4')
        p(0, H * 0.5, 0.044, u + 0.195, H - 0.356, wash, '#736e69', 1)
        // Brushed stainless luggage rub-rail and vertical architectural expansion joints.
        b(0, 0.88, 0.024, u, 0.078, 0.036, '#9da1a2')
        b(0, 0.88, 0.043, u, 0.024, 0.012, '#626668')
        b(u * 0.5 - 0.01, H * 0.5, 0.016, 0.016, H - 0.22, 0.022, '#928e88')
        if (i === 1 && side === 1) {
          b(-u * 0.35, 0.268, 0.014, 0.134, 0.123, 0.039, '#929090')
          C(...pos(-u * 0.217, H - 0.414, 0.076), 0.076, 0.121, '#a64035')
        }
        // Recessed red fire-extinguisher cabinet & alarm pull cleanly above the rub-rail.
        if (k === 'crossing' && i % 5 === 2 && side < 0 && u > 2.2) {
          b(0.15, 1.46, 0.032, 0.58, 0.92, 0.065, '#8e2824')
          b(0.15, 1.46, 0.068, 0.46, 0.78, 0.018, '#282c31')
          p(0.15, 1.5, 0.081, 0.36, 0.58, glass, '#a4b7be', 2)
          b(0.35, 1.46, 0.082, 0.024, 0.11, 0.026, steel)
          b(-0.46, 1.38, 0.034, 0.12, 0.16, 0.055, '#b82925')
          b(-0.46, 1.36, 0.064, 0.072, 0.052, 0.02, light)
        }
        // Wall-mounted illuminated green SORTIE exit sign in long tunnel bays.
        if (k === 'crossing' && i % 4 === 1 && side > 0 && u > 2.2) {
          b(0, H - 0.56, 0.042, 0.46, 0.22, 0.07, '#222628')
          p(0, H - 0.56, 0.081, 0.41, 0.17, lettering('SORTIE  →', '#1d7e4e', '#f5fff8', 112, 'bold @ Arial'))
        }
        // Subtle corridor wayfinding wall plaque.
        if (k === 'crossing' && i === 3 && side > 0 && u > 2.2) {
          b(0, 1.62, 0.026, 1.18, 0.28, 0.038, '#2c3035')
          p(0, 1.62, 0.048, 1.12, 0.23, lettering('RÉSO  ·  OACI  ↔  BONAVENTURE', '#2c3035', light, 56))
        }
      } else {
        p(0, H * 0.5, 0.021, u + 0.155, H, wash, '#cecabf', 1)
        if (k === 'atriumStair' && !e.rise && side > 0 && i === 1) service(l, u, 'P    INDIGO')
        if (k === 'atriumStair' && e.rise && side < 0)
          p(0, H * 0.721, 0.029, u - 0.079, H * 0.493, concreteCity)
        if (k === 'oaciLift' && e.rise && side < 0) {
          p(0, H * 0.739, 0.03, u - 0.245, H * 0.422, concreteCity)
          b(0, H * 0.53, 0.054, u, 0.097, 0.11, steel)
        }
        if (k === 'oaciTurn' && i === 0 && side < 0 && u > 2) service(l, u, 'ISSUE')
        if (k === 'citeDoors') {
          b(0, 1.498, 0.029, u, 0.107, 0.026, '#bc3038', true)
          if (side > 0 && i === 0 && u > 2.6) service(l, u, '↕    ASCENSEUR')
        }
      }
    }
  }
  const routeMap = surface(
    'wayfinding',
    (g) => {
      g.rectFill('#eae9dd')
      g.rectFill('#323334', 0, 0, 768, 53)
      g.type('Square-Victoria–OACI', 210, 29, 27, light, 'center', 'bold @ Arial')
      g.type('Réseau du métro', 630, 29, 21, light, 'center', '400 @ Arial')
      for (const [color, path] of [
        [
          '#178055',
          [
            [78, 430],
            [224, 289],
            [452, 289],
            [580, 164],
            [686, 164],
          ],
        ],
        [
          '#e67c20',
          [
            [79, 93],
            [203, 214],
            [477, 214],
            [611, 360],
            [611, 426],
          ],
        ],
        [
          '#2476a9',
          [
            [255, 138],
            [522, 138],
            [591, 206],
          ],
        ],
        [
          '#f3b528',
          [
            [432, 289],
            [571, 430],
          ],
        ],
      ]) {
        g.lineWidth = 9
        g.strokeStyle = color
        g.beginPath()
        path.forEach(([x, y]) => g.lineTo(x, y))
        g.stroke()
        for (let i = 1; i < path.length; i++) {
          const [a, b] = path[i - 1],
            [x, y] = path[i],
            N = Math.ceil(Math.hypot(a - x, b - y) / 36)
          for (let j = 0; j <= N; j++) {
            const X = a + ((x - a) * j) / N,
              Y = b + ((y - b) * j) / N
            g.disc(X, Y, 6, ink)
            g.disc(X, Y, 3.5, light)
            g.rectFill('#4c5054', X - 12, Y + 11, 23, 2)
          }
        }
      }
      grain(g, 8)
    },
    768,
    480,
  )
  const exitSign = surface(
    'saint antoine',
    (g) => {
      g.rectFill('#e7e7de')
      g.rectFill('#a72226', 0, 0, 237, 130)
      g.type('SORTIE', 116, 68, 45, light, 'center', 'bold @ Arial')
      g.type('A    Saint-Antoine', 613, 68, 57, ink, 'center', '500 @ Arial')
    },
    965,
    130,
  )
  // The path to the street is visible across the top landing, outside the guided route.
  function streetExit(l, u) {
    const { b, p, pos } = l
    b(0, -0.062, -3.06, u, 0.124, 6.26, slate)
    b(0, 3.534, -3.012, u, 0.16, 6.166, milk, true)
    p(0, 1.739, -6.03, u + 0.06, 3.68, street)
    for (let s of [-1, 1]) {
      b(s * (u / 2 - 0.04), 1.722, -3, 0.088, 3.51, 6.095, milk)
      b(s * (u * 0.25 + 0.604), 1.764, -0.12, u / 2 - 1.2, 3.56, 0.21, '#ecece7')
      for (let j = 1; j < 7; j++)
        b(s * (u * 0.25 + 0.604), j * 0.545, -0.01, u / 2 - 1.2, 0.02, 0.018, '#757474')
      b(s * 1.169, 1.222, 0.012, 0.106, 2.446, 0.164, ink)
      b(s * 0.585, 0.127, 0.023, 1.113, 0.241, 0.055, steel)
      b(s * 0.594, 1.002, 0.076, 1.102, 0.064, 0.067, steel)
      b(s * 0.041, 1.211, 0.016, 0.077, 2.422, 0.113, steel)
      p(s * 0.602, 1.233, 0.034, 1.126, 2.341, glass, '#b8cedc', 2)
      R(pos(s * 1.481, 0.851, -2.241), pos(s * 1.481, 2.673, -5.823), 0.036, steel)
    }
    b(0, 2.961, 0, 2.469, 1.071, 0.22, graphite)
    p(0, 2.719, 0.12, 2.311, 0.356, exitSign)
    for (let j = 0; j < 11; j++)
      b(0, 0.086 + j * 0.166, -2.33 - j * 0.325, 3.02, 0.179, 0.339, '#858989')
    l.g(0, 2.086, 0.099, 2.698, 3.087, '#656f7a')
  }
  const concreteColor = '#a7a39e',
    slate = '#52555b'
  const poster = surface(
    'poster',
    (g) => {
      g.rectFill('#e7e1d6')
      g.rectFill('#0c545c', 0, 0, 435, 410)
      for (let j = 0; j < 15; j++)
        g.disc(j * 29, 305 - Math.cos(j * 0.4) * 56, 47, j % 2 ? '#ef884a' : '#e9bf77')
      g.type('MONTRÉAL', 226, 87, 51, light, 'center', 'bold @ Arial')
      g.type('Profitez de', 591, 116, 36, ink, 'center', 'bold @ Arial')
      g.type('la ville.', 591, 171, 48, ink, 'center', 'bold @ Arial')
      g.type('RÉSO', 592, 325, 34, '#0c545c', 'center', 'bold @ Arial')
      grain(g, 11)
    },
    740,
    410,
  )

  function flight(e) {
    const arrangement = victoriaFlight(e)
    if (!arrangement) return
    const {
      stair: [left, right],
      motors,
      rails,
    } = arrangement
    const { rise, d, width } = e,
      dir = Math.sign(rise)
    const { pos, b } = at(e, 0),
      low = dir > 0 ? at(e, 0) : local(e.b.x, e.b.y, e.b.z, angle(e) + pi)
    const dark = e.kind === 'atriumStair',
      pitch = Math.atan2(rise, d)
    const n = risers(e.kind, rise),
      run = d / n,
      r = Math.abs(rise) / n
    const mid = (left + right) / 2
    // The top of each tread meets the sloping collision floor at its low edge.
    for (let i = 0; i < n; i++) {
      const y = (dir > 0 ? i + 1 : -i) * r
      b(
        mid,
        y - r * 0.5,
        -run * (i + 0.5),
        right - left,
        r + 0.009,
        run + 0.006,
        dark ? '#53565b' : '#ababa9',
      )
      b(
        mid,
        y + 0.006,
        -run * (i + 0.5 - dir * 0.396),
        right - left,
        0.017,
        0.049,
        i === 0 || i === n - 1 ? amber : dark ? '#bcc1c5' : '#484a4e',
      )
    }
    for (const x of [left, right]) {
      for (let end of [0, 1]) {
        C(...pos(x, rise * end + 0.021, -d * end), 0.099, 0.042, graphite, 0.073)
        for (let H of [0.666, 0.983]) {
          const z = end ? -d - 0.55 : 0.55
          R(pos(x, rise * end + H, z), pos(x, rise * end + H - 0.135, z), 0.035, steel)
          C(...pos(x, rise * end + H - 0.134, z), 0.036, 0.031, graphite)
        }
      }
      const guard = motors.length && (x === right || e.kind === 'stmStair')
      if (guard) b(x, rise / 2 + 0.392, -d * 0.5, 0.105, 0.92, e.length, steel, false, pitch)
      for (let i = 0; i <= 6; i++) {
        const p = pos(x, (rise * i) / 6, (-d * i) / 6)
        C(p[0], p[1] + 0.482, p[2], 0.028, 0.966, steel)
        C(p[0], p[1] + 0.115, p[2], 0.061, 0.034, slate)
      }
      for (const h of [0.983, 0.666]) {
        R(pos(x, h, 0), pos(x, h + rise, -d), 0.036, steel)
        R(pos(x, h, 0.55), pos(x, h, 0), 0.036, steel)
        R(pos(x, h + rise, -d), pos(x, h + rise, -d - 0.55), 0.036, steel)
      }
      const side = x < 0 ? -1 : 1,
        outside = side < 0 ? rails[0] : rails.at(-1)
      const margin = width / 2 - Math.abs(outside)
      if (margin > 0.19)
        b(
          outside + (side * margin) / 2,
          rise / 2 + 0.391,
          -d / 2,
          margin,
          0.96,
          e.length,
          dark ? '#60646b' : milk,
          false,
          pitch,
        )
    }
    motors.forEach((x, i) =>
      opening.escalator(
        low,
        x * dir,
        d,
        Math.abs(rise),
        i === 0 ? dir > 0 : dir < 0,
        e.kind === 'stmStair',
      ),
    )
  }
  const ribs = '#5d676c'
  function atrium(e) {
    const { b, pos } = at(e, 0),
      h = roof(e),
      d = e.d
    // Cap the tie rods on both sides of the skylight. The inner seals cast a
    // second, finer line parallel to each bar when looking up the link.
    for (let j = 0; j < 20; j++) {
      const z = (-(j + 0.5) * d) / 20
      for (let s of [-1, 1]) {
        b(s * 2.836, h - 1.542, z, 0.164, 0.126, d / 20 - 0.042, steel)
        b(s * 2.798, h - 1.608, z, 0.064, 0.021, d / 20 - 0.056, graphite)
        if (j % 4 === 0) {
          b(s * 2.876, h - 1.277, z + d / 40, 0.24, 0.341, 0.192, steel)
          for (let v of [-1, 1])
            b(s * 2.748, h - 1.271, z + d / 40 + v * 0.059, 0.036, 0.042, 0.042, graphite)
        }
      }
    }
    // Sloping glass bays and tie rods below the ridge.
    for (let s of [-1, 1]) {
      B(...pos(s * 1.445, h - 0.616, -d / 2), 3.086, 0.04, d, '#c4dbe6', angle(e), 0, -s * 0.349, true)
      b(s * 3.267, h - 1.248, -d / 2, 0.92, 0.311, d, '#e0e0dc', true)
      for (const off of [0.742, 1.468, 2.19, 2.867])
        b(s * off, h - 0.15 - off * 0.363, -d / 2, 0.048, 0.097, d, ribs)
      b(s * 2.857, h - 1.307, -d / 2, 0.107, 0.395, d, slate)
    }
    b(0, h - 0.17, -d / 2, 0.133, 0.195, d, ribs)
    for (let j = 0; j <= 20; j++) {
      const z = (-d * j) / 20
      const major = j % 4 === 0
      for (let s of [-1, 1]) {
        R(pos(0, h - 0.143, z), pos(s * 2.98, h - 1.219, z), major ? 0.087 : 0.028, ribs)
        if (!major) continue
        R(pos(s * 2.91, h - 1.263, z), pos(0, h - 2.056, z), 0.032, slate)
        R(pos(s * 1.43, h - 0.71, z), pos(s * 1.43, h - 1.658, z), 0.022, slate)
        R(pos(s * 1.43, h - 0.71, z), pos(0, h - 2.056, z), 0.026, slate)
        b(s * 3.46, (h - 1.32) / 2, z, 0.382, h - 1.32, 0.367, milk, true)
        b(s * 3.256, h - 0.854, z, 0.913, 1.684, 0.359, '#dcdad5')
      }
      if (major) {
        C(...pos(0, h - 1.119, z), 0.036, 1.922, ribs)
        C(...pos(0, h - 2.038, z), 0.116, 0.101, steel)
      }
    }
  }
  function ceiling(e) {
    const { kind: k, d, rise, width } = e,
      h = roof(e)
    const { pos, b } = at(e, 0),
      pitch = Math.atan2(rise, d)
    if (k === 'skylight') atrium(e)
    if (k === 'metro' || k === 'mosaic' || k === 'stmStair') {
      const N = Math.ceil(d / 3.74)
      for (let j = 0; j < N; j++) {
        const u = (j + 0.5) / N
        if (!rise && k !== 'metro')
          P(
            ...pos(0, h - 0.007, -d * u),
            width,
            d / N,
            concrete,
            angle(e),
            k === 'mosaic' ? '#fffaf5' : '#c6c4bb',
            half,
          )
        const y = h + rise * u - (k === 'mosaic' ? 0.143 : 0.29)
        if ((k === 'metro' && e.b === victoria) || (k === 'stmStair' && !rise && d < 3.3)) continue
        b(0, y, -d * u, width * 0.83, 0.214, 0.277, ink)
        b(0, y - 0.114, -d * u, width * 0.79, 0.041, 0.19, light, true)
        b(0, y - 0.069, -d * u + 0.144, width * 0.748, 0.035, 0.021, light, true)
        G(...pos(0, y - 0.138, -d * u), width, 1.285, '#b9ae8b', angle(e), half)
        for (let s of [-1, 1]) {
          b(s * width * 0.301, y + 0.16, -d * u, 0.032, 0.275, 0.032, ink)
          b(s * width * 0.36, y - 0.119, -d * u, 0.102, 0.033, 0.276, ink)
        }
      }
      if (k === 'metro' || k === 'mosaic') {
        for (let i = 0; i < 5; i++) {
          const x = (i - 2) * 0.084 - width * 0.424
          R(pos(x, h - 0.138, 0), pos(x, h - 0.138, -d), i === 0 ? 0.055 : 0.025, steel)
        }
        for (let x of [-0.642, 0.642]) b(x, h - 0.048, -d / 2, 0.062, 0.091, d, slate)
      }
    } else if (k === 'crossing' || k === 'lowerTurn') {
      const n = Math.ceil(d / 4.01)
      for (let j = 0; j < n; j++) {
        const z = (-(j + 0.5) * d) / n
        for (let v of [-1, 1]) {
          const a = v * (width / 2 - 0.319)
          b(a, h - 0.16, z, 0.636, 0.328, d / n, '#e1dfd8')
          b(a, h - 0.338, z, 0.163, 0.033, (d / n) * 0.745, light, true)
          G(...pos(a, h - 0.381, z), 1.53, d / n, '#a8a39b', angle(e), half)
        }
        if (j % 3 === 0) b(0, h - 0.029, z, 0.317, 0.071, 0.317, '#b8bab9')
      }
    } else {
      const upper = k === 'eastHall' || k === 'eastBend',
        gallery = k === 'skylight' || k === 'courtyard'
      const n = Math.max(1, Math.round(d / (upper ? 2.55 : 2.13)))
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5) / n,
          z = -u * d,
          y = h + rise * u
        if (upper) {
          for (let s of [-1, 1]) {
            const a = s * width * 0.233
            b(a, y - 0.224, z, width * 0.414, 0.101, (e.length / n) * 0.84, '#edede7', true, pitch)
            b(a, y - 0.288, z, width * 0.26, 0.044, 0.178, light, true, pitch)
            G(...pos(a, y - 0.319, z), 2.51, 1.141, '#b5a787', angle(e), half)
          }
        } else if (gallery) {
          for (let s of [-1, 1]) {
            const H = y - (k === 'skylight' ? 1.424 : 0.11)
            b(3.284 * s, H, z, 0.354, 0.075, 0.354, graphite)
            b(3.284 * s, H - 0.041, z, 0.279, 0.047, 0.279, warm, true)
            G(...pos(3.284 * s, H - 0.088, z), 2.181, 2.181, '#ebbb82', angle(e), half)
          }
        } else if (k === 'windowStair' || k === 'lowerStair') {
          if (!rise) P(...pos(0, y - 0.024, z), width, d / n, birch, angle(e), 'white', half)
          for (let v of [-1, 1]) discLight(...pos(v * 1.356, y - 0.052, z), 0.117)
        } else {
          for (let v of [-1, 1]) discLight(...pos(v * (width / 2 - 0.571), y - 0.022, z), 0.103)
          if (j % 3 === 0) b(0, y - 0.026, z, 0.54, 0.053, 0.292, steel, false, pitch)
        }
      }
    }
    flight(e)
    finish()
  }
  function gate(e, p) {
    const yaw = angle(e),
      { b, pos } = at(e, Math.hypot(p.x - e.a.x, p.z - e.a.z))
    const red = '#bf2436'
    b(-1.17, 2.69, 0, 5.4, 0.719, 0.279, steel)
    for (let side of [-1, 1]) {
      P(
        ...pos(-1.17, 2.69, side * 0.151),
        3.91,
        0.372,
        lettering('PLACE DE LA CITÉ INTERNATIONALE', '#b5b7b5', ink, 93),
        yaw + (side < 0 ? pi : 0),
      )
      b(-1.17 + side * 2.48, 1.164, 0, 0.441, 2.33, 0.292, steel)
    }
    b(-1.17, 1.166, 0, 0.18, 2.331, 0.273, steel)
    for (let offset of [0, -2.34])
      for (let side of [-1, 1]) {
        const hinge = new T.Group()
        hinge.position.set(...pos(offset + side * 1.106, 0, 0))
        const part = (x, y, z, w, h, d, color, clear = false) => {
          const obj = new T.Mesh(
            new T.BoxGeometry(w, h, d),
            new T.MeshBasicMaterial({
              color,
              transparent: clear,
              depthWrite: !clear,
              opacity: clear ? 0.21 : 1,
            }),
          )
          obj.position.set(-side * x, y, z)
          hinge.add(obj)
        }
        part(0.55, 1.16, 0, 1.096, 2.32, 0.027, '#91b2c4', true)
        for (let x of [0.034, 1.061]) part(x, 1.167, 0, 0.062, 2.334, 0.078, steel)
        part(0.55, 2.281, 0, 1.097, 0.114, 0.081, steel)
        part(0.55, 0.117, 0, 1.097, 0.227, 0.083, steel)
        part(0.55, 1.42, 0, 1.094, 0.092, 0.089, red)
        for (let v of [-1, 1]) {
          part(0.925, 1.09, v * 0.104, 0.047, 0.819, 0.048, steel)
          for (let h of [0.77, 1.416]) part(0.925, h, v * 0.064, 0.041, 0.046, 0.115, slate)
        }
        scene.add(hinge)
        const [x, y, z] = pos(offset, 0, 0)
        opening.doors.push({ p: { x, y, z }, e, side, yaw, hinge, facing: 1, open: 0 })
      }
  }
  function build() {
    const of = (k) => edges.filter((e) => e.kind === k)
    const [entry, , foyer] = of('eastHall')
    signage(
      entry,
      2.56,
      '↓    Square-Victoria–OACI',
      'Place Bonaventure   •   Gare Centrale   →',
      4.77,
      2.742,
    )
    const column = at(foyer, 2.08)
    column.b(-2.033, 2.11, 0, 0.805, 4.22, 0.805, concreteColor)
    column.p(-2.033, 2.11, 0.416, 0.79, 4.22, concrete)
    S(...column.pos(-2.033, 0.015, 0), 1.826, 1.826)
    signage(
      of('windowStair')[0],
      1.754,
      '↓    Square-Victoria–OACI',
      '↑    Place Bonaventure',
      3.997,
      2.74,
    )
    plant(at(of('lowerStair')[0], 1.77), -1.599, -0.33)
    const tunnel = of('lowerTurn')[0]
    const { b, p, pos } = at(tunnel, 3.45)
    b(0, 2.614, 0, 4.598, 0.628, 0.511, '#e9e7e2')
    for (let x of [-2.17, -1.098, 2.17]) b(x, 1.183, 0, 0.2, 2.366, 0.482, ink)
    // Open leaves fold back against the dark reveals in the tunnel.
    for (let x of [-2.145, 2.145]) {
      b(x, 1.136, 0.748, 0.085, 2.27, 1.015, graphite)
      b(x - Math.sign(x) * 0.071, 1.044, 0.996, 0.085, 0.053, 0.311, steel)
    }
    P(
      ...pos(0, 2.615, -0.268),
      3.724,
      0.344,
      lettering('PLACE BONAVENTURE', light, ink, 95),
      angle(tunnel) + pi,
    )
    p(0, 2.591, 0.264, 3.22, 0.31, lettering('↑    Place de la Cité internationale', ink, light, 78))
    // At the head of the stair the strip window looks straight out over the flight.
    const bottom = of('lowerStair')[1]
    const head = at(bottom, 2.4)
    head.b(0, 2.343, 0, 5.098, 0.294, 0.48, concreteColor)
    head.b(0, 2.179, 0.093, 4.74, 0.048, 0.11, light, true)
    head.p(0, 3.025, -0.1, 5.08, 1.19, street)
    head.p(0, 3.04, 0.08, 5.08, 1.11, glass, '#c1dbe7', 2)
    for (let j = -3; j <= 3; j++) head.b(j * 0.812, 3.04, 0.134, 0.045, 1.136, 0.106, steel)
    for (let h of [2.485, 2.864, 3.49]) head.b(0, h, 0.142, 5.071, 0.057, 0.117, steel)
    const run = of('windowStair').at(-1)
    const lobby = at(run, 2.2)
    lobby.b(-2.61, 1.67, 0, 0.052, 3.31, 4.8, '#534f4d')
    for (let j = 0; j < 12; j++) lobby.b(-2.546, 1.61, 2.145 - j * 0.39, 0.083, 3.211, 0.366, '#b18f70')
    lobby.b(0, 0.013, 0.03, 2.42, 0.025, 4.43, '#544f4a')
    // Glass street doors set into the window wall.
    for (const s of [-1, 1]) {
      lobby.b(2.462, 0.101, s * 0.626, 0.065, 0.2, 1.237, steel)
      lobby.b(2.427, 1.217, s * 1.206, 0.114, 2.432, 0.068, steel)
      lobby.b(2.397, 1.14, s * 0.615, 0.083, 0.065, 1.17, steel)
      lobby.b(2.42, 1.22, s * 0.032, 0.088, 2.44, 0.062, steel)
    }
    lobby.b(2.418, 2.416, 0, 0.143, 0.089, 2.504, steel)
    const [approach, , , landing] = of('oaciLift')
    signage(
      approach,
      9.522,
      '↑    OACI    •    Square-Victoria',
      '↑    Place Bonaventure',
      3.57,
      2.51,
      true,
    )
    signage(
      landing,
      8.178,
      '↑    Place de la Cité internationale',
      'Place Bonaventure    →',
      3.655,
      2.508,
      true,
    )
    signage(
      of('oaciTurn')[2],
      2.18,
      '↑    Métro    •    Square-Victoria–OACI',
      'Place Bonaventure   →',
      3.415,
      2.542,
      true,
    )
    signage(
      of('atriumStair')[1],
      7.62,
      '↑    Square-Victoria–OACI',
      '↑    Place Bonaventure',
      3.441,
      2.601,
      true,
    )
    const [doors] = of('citeDoors')
    for (const center of citeGates) gate(doors, center)
    const [mosaic] = of('mosaic')
    signage(
      mosaic,
      27.713,
      '←    MÉTRO   •   Square-Victoria–OACI',
      '↑    OACI   •   Place Bonaventure',
      4.395,
      2.305,
      true,
    )
    // Looking across the foot of the paired escalators. The métro is to the left.
    const west = edges.find((e) => e.a === victoria && e.uz < 0)
    const l = at(west, 6.955)
    const strip = surface(
      'exit A',
      (g) => {
        g.rectFill(ink)
        g.rectFill('#faf8ea', 576, 0, 554, 156)
        g.rectFill('#c53232', 1130, 0, 406, 156)
        g.rectFill('#1673a0', 143, 36, 85, 83)
        g.type('↓', 185, 77, 69, light, 'center', '700 @ Arial')
        g.type('↑   Métro', 395, 81, 76, light, 'center', '600 @ Arial')
        g.type('Saint-Antoine    A  →', 851, 81, 56, ink, 'center', '600 @ Arial')
        g.type('SORTIE  →', 1336, 81, 56, light, 'center', 'bold @ Arial')
        grain(g, 7)
      },
      1536,
      156,
    )
    for (let x of [-1.75, 1.75]) l.b(x, 3.065, 0, 0.037, 0.984, 0.037, steel)
    l.b(0, 2.495, 0, 4.44, 0.563, 0.153, ink)
    l.p(0, 2.503, 0.087, 4.324, 0.441, strip)
    P(
      ...l.pos(0, 2.503, -0.086),
      4.274,
      0.423,
      lettering('Place Bonaventure   •   OACI    →', ink, light, 88),
      angle(west) + pi,
    )
    const hub = at(edges[victoria.id - 1], edges[victoria.id - 1].d)
    for (let z of [-1.77, 0, 1.77]) {
      hub.b(0, 3.118, z, 5.388, 0.201, 0.241, ink)
      hub.b(0, 3.009, z, 5.186, 0.031, 0.199, light, true)
      for (let x of [-1.86, 1.86]) hub.b(x, 3.316, z, 0.051, 0.567, 0.043, steel)
    }
    for (let j = 0; j < 8; j++) {
      const z = j * 0.153 - 1.111
      R(
        hub.pos(-3.06, 3.392, z),
        hub.pos(3.011, 3.392, z),
        j === 3 ? 0.08 : 0.046,
        j % 2 ? '#a7a6a1' : '#d7d6d2',
      )
      for (const s of [-1, 1]) hub.b(s * 2, 3.392, z, 0.059, 0.166, 0.164, slate)
    }
    for (let x of [-2.12, 2.12]) hub.b(x, 0.012, 0, 0.354, 0.019, 4.81, '#585452')
    hub.b(0, 2.61, -2.188, 4.673, 0.496, 0.205, ink)
    hub.p(
      0,
      2.61,
      -2.076,
      4.588,
      0.411,
      lettering('←   Métro     •     Square-Victoria–OACI', ink, light, 92),
    )
    hub.b(0, 2.373, -2.078, 4.644, 0.041, 0.024, '#df6b26', true)
    finish()
  }
  return { wall, ceiling, build }
}
