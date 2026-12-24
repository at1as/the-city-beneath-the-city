import { risers } from './elevations.js'
import * as T from 'three'
import { paint, texture, grain } from '../art.js'
import { half as q } from './engine.js'
import { mouthNorth, mouthSouth } from './eastPlan.js'
import { edges, point, len, atrium, palais } from './network.js'
import { doorway, furniture } from './favreauPlan.js'

export const onFavreau = (e) =>
  [
    'viaductLift',
    'viaduct',
    'coteSteps',
    'coteTurn',
    'cote',
    'coteDoor',
    'guyBase',
    'guyLift',
    'guyTop',
    'guy',
    'guyAtrium',
  ].includes(e.kind)
const pi = Math.PI,
  ink = '#292a2c',
  steel = '#9a9d99',
  chrome = '#d7d6ce',
  cream = '#f1eadd',
  lit = '#fffce6',
  charcoal = '#433832',
  concrete = '#a69c8d'
const low = palais.y,
  high = atrium.y
export async function buildFavreau({
  pause,
  scene,
  stock,
  B,
  C,
  R,
  P,
  S,
  G,
  add,
  local,
  finish,
  art,
  opening,
  glazing,
  discLight,
  lettering,
}) {
  let seed = 8319
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const flight = edges.find((e) => e.kind === 'viaductLift'),
    top = flight.b.y
  const masonry = (base, tint, shade) => {
    return texture(
      paint(768, 768, (g) => {
        g.rectFill(base)
        for (let row = 0; row < 32; row++)
          for (let i = -1; i < 12; i++) {
            const x = (i + 0.5 * (row % 2)) * 64,
              y = row * 24
            const k = Math.floor(shade * rnd())
            g.rectFill(
              'rgb(' + (tint[0] - k) + ',' + (tint[1] - k) + ',' + (tint[2] - k) + ')',
              x + 0.8,
              y + 1,
              62.65,
              22,
            )
            g.rectFill('#48271c57', x + 1, y + 1, 62, 1.9)
            g.rectFill('#f3d6ad48', x + 1, y + 21, 62, 1.3)
            for (let l = 0; l < 6; l++)
              g.rectFill('#54332725', x + 3 + rnd() * 43, y + 3 + rnd() * 15, 3 + 13 * rnd(), 1.96)
          }
        grain(g, 36)
      }),
      true,
    )
  }
  const brick = masonry('#a49383', [133, 104, 91], 24),
    buff = masonry('#a4917e', [180, 146, 112], 35)
  const cast = texture(
    paint(768, 768, (g) => {
      g.rectFill('#b4ac9d')
      for (let i = 0; i < 550; i++) {
        const x = rnd() * 768,
          y = rnd() * 768
        g.rectFill(rnd() > 0.61 ? '#42392a0e' : '#fffdec0d', x, y, 1 + 38 * rnd(), 260 * rnd())
        g.disc(x, y, 2 * rnd(), '#3e33282b')
      }
      for (let x = 0; x < 767; x += 256) {
        g.rectFill('#54463942', x, 0, 2.2, 768)
        for (let y of [106, 642])
          for (let dx of [39, 217]) {
            g.disc(x + dx, y, 4, '#f7f0e584')
            g.disc(x + dx, y - 1, 3.9, '#50483f78')
          }
      }
      grain(g, 46)
    }),
    true,
  )
  const louvre = texture(
    paint(512, 512, (g) => {
      g.rectFill('#423c36')
      for (let i = 0; i < 32; i++) {
        g.rectFill('#aba89f', 0, i * 16, 512, 12)
        g.rectFill('#ede6db', 0, i * 16, 512, 3)
        g.rectFill('#665f59', 0, i * 16 + 10, 512, 2)
      }
      grain(g, 13)
    }),
    true,
  )
  function sheet(x, y, z, w, h, mat, ry = 0, tint = 'white', scale = 2.65) {
    P(x, y + h / 2, z, w, h, mat, ry, tint, 0, scale)
  }
  function ceiling(x, y, z, w, d, mat = cast, angle = 0, tint = 'white') {
    P(x, y, z, w, d, mat, angle, tint, q, mat === louvre ? 3.08 : 3.5)
  }
  const board = (x, y, z, w, h, title, ry = 0, bg = cream, col = ink, size = 86) =>
    P(x, y, z, w, h, lettering(title, bg, col, size), ry)
  function tube(l, x, y, z, w, tilt = 0) {
    l.b(x, y + 0.037, z, w + 0.079, 0.069, 0.097, '#888477', false, tilt)
    l.b(x, y - 0.007, z, w, 0.049, 0.072, lit, true, tilt)
    G(...l.pos(x, y - 0.048, z), w * 1.55, 1.02, '#ba9865', 0, q)
    G(...l.pos(x, y - 0.035, z), w * 1.57, 0.294, '#715d40')
  }
  function stairs(l, w, d, rise, n) {
    const dh = rise / n,
      ds = d / n
    for (let i = 0; i < n; i++) {
      const y = dh * (i + 0.5),
        z = -ds * (i + 0.5)
      l.b(0, y - 0.025, z, w, Math.abs(dh) + 0.052, ds + 0.005, '#908b81')
      l.b(
        0,
        y + Math.abs(dh) / 2 + 0.005,
        z + Math.sign(dh) * (ds / 2 - 0.036),
        w - 0.04,
        0.012,
        0.038,
        '#494440',
      )
      l.b(
        0,
        y + Math.abs(dh) / 2 + 0.008,
        z + Math.sign(dh) * (ds / 2 - 0.012),
        w - 0.04,
        0.011,
        0.013,
        chrome,
        true,
      )
    }
  }
  // The daylit box spans Viger. All views past the window mullions have depth.
  function city() {
    const sky = art('viger sky', 256, 512, (g) => {
      const c = g.createLinearGradient(0, 0, 0, 512)
      c.addColorStop(0, '#6e91bd')
      c.addColorStop(0.73, '#deebf1')
      c.addColorStop(1, '#fdf7ec')
      g.rectFill(c)
    })
    for (const s of [-1, 1]) {
      P(647 + s * 56, 21, 605, 87, 59, sky, -s * q)
      B(647 + s * 29, 1.61, 606, 57, 0.52, 18, '#6c7173', 0, 0, 0, true)
      for (let i = 0; i < 13; i++)
        for (let z of [602.7, 606.5, 610.3])
          B(647 + s * (2 + i * 4), 1.882, z, 1.95, 0.014, 0.107, cream)
      for (let j = 0; j < 6; j++) {
        const x = 647 + s * (10.6 + 8.32 * j),
          h = 14 + 3 * (j % 4)
        const clr = ['#aa6047', '#ae8760', '#cabca8', '#a37868'][j % 4]
        B(x, h / 2 + 2, 587, 8.342, h, 18, clr, 0, 0, 0, true)
        sheet(x, 2, 596.025, 8.31, h, buff, 0, clr)
        for (let r = 0; r < Math.floor(h / 3.1); r++)
          for (let t = -1; t < 2; t++) {
            const X = x + 2.28 * t,
              Y = 3.9 + 3.17 * r
            B(X, Y, 596.063, 1.29, 1.98, 0.17, '#513e32')
            B(X, Y, 596.161, 1.16, 1.82, 0.07, r % 2 ? '#738897' : '#566472', 0, 0, 0, true)
            B(X, Y - 0.97, 596.16, 1.42, 0.127, 0.24, cream)
            B(X, Y, 596.213, 0.043, 1.845, 0.077, cream)
          }
        B(x, 2 + h, 587, 8.4, 0.223, 18.58, '#864330')
        if (j % 2 === 0) {
          C(x, 5.56, 597.91, 0.116, 7.32, '#463a30')
          for (let k = 0; k < 18; k++) {
            const a = rnd() * 6.28,
              r = rnd() * 2.13
            add(
              new T.IcosahedronGeometry(1.41 + rnd() * 0.54, 0),
              x + Math.cos(a) * r,
              7.05 + 3.1 * rnd(),
              598.18 + Math.sin(a) * r,
              0,
              a,
              0,
              ['#839454', '#7a8038', '#c1a045'][k % 3],
            )
          }
        }
        B(x, 10.352, 623, 8.38, 17.41, 11.91, '#516470')
        for (let k = 0; k < 6; k++) B(x, 2 + k * 2.86, 616.95, 8.4, 0.12, 0.24, chrome)
        for (let k = 0; k < 5; k++) B(x - 4.1 + k * 1.66, 10.3, 616.92, 0.07, 17.38, 0.197, metalTone(j))
        if (j > 0) B(x, 4.733, 616.82, 8.35, 7.93, 0.2, '#7e9099', 0, -0.41)
        const z = 602.5 + 4.87 * (j % 3)
        B(x, 2.39, z, 4.18, 0.945, 1.824, [cream, ink, '#704743'][j % 3])
        B(x, 2.979, z, 2.716, 0.645, 1.743, '#324554')
      }
      B(647 + s * 27, 1.1, 595, 52, 0.43, 49, '#9e978b')
      B(647 + s * 15, 5.68, 582.8, 18, 9.65, 13, '#c7bdab')
    }
    function metalTone(j) {
      return j % 2 ? '#bfc7cd' : '#a8b4b9'
    }
    // The eastern block runs back down Côté.
    B(664, 10, 573, 9, 17, 26, '#c8baad', 0, 0, 0, true)
    for (let side of [-1, 1]) {
      const x = side > 0 ? 659.38 : 639.87
      B(x + side * 3.5, 10, 577.1, 6.9, 20, 31.2, '#dbd0bb', 0, 0, 0, true)
      for (let k = 0; k < 10; k++)
        for (let j = 0; j < 5; j++) {
          const z = 563 + k * 2.94
          B(x, 4 + j * 3.12, z, 0.13, 1.86, 1.345, '#798692')
          B(x - side * 0.057, 4 + j * 3.12, z, 0.085, 1.89, 0.058, cream)
          B(x, 3.06 + j * 3.12, z, 0.26, 0.137, 1.56, chrome)
        }
    }
    B(647, 1.48, 581, 15, 0.298, 35, '#aaa495')
    finish()
  }
  function bridge() {
    const lift = local(645.85, flight.a.y, 634)
    const slope = Math.atan2(flight.rise, flight.d)
    lift.b(0, 3.951, 0, 7.76, 1.381, 0.36, concrete)
    for (const [i, word] of [
      'Palais des congrès',
      'Complexe Guy-Favreau',
      'Complexe Desjardins',
      'Place des Arts',
      'Musée d’art contemporain',
      'Rue De La Gauchetière',
    ].entries()) {
      const x = 645.85 + (i - 2.5) * 1.09
      B(x, 5.505, 634.251, 1.075, 0.48, 0.11, '#c7bbaa')
      board(x, 5.57, 634.315, 1.025, 0.216, word, 0, '#c7bbaa', ink, 94)
      board(x, 5.316, 634.324, 0.205, 0.192, i === 0 ? '↖' : '↑', 0, ink, cream, 107)
    }
    for (let v of [-1, 1]) {
      const x = v * 3.794
      lift.b(x, 4.46, -5.875, 0.145, 2.694, 13.29, concrete, true, slope)
      for (let j = 0; j < 9; j++) {
        let u = (j + 0.5) / 9,
          y = flight.rise * u,
          z = -flight.d * u
        lift.b(x, y + 3.05, z, 0.132, 3.353, 1.369, '#b6c9ce', true)
        lift.b(x - v * 0.093, y + 3.182, z, 0.076, 3.656, 0.077, steel)
        if (j % 2 === 0) lift.b(x - v * 0.114, y + 2.12, z, 0.065, 0.09, 2.377, lit, true, slope)
      }
    }
    lift.b(0, flight.rise / 2 + 4.433, -5.875, 7.823, 0.339, 13.67, concrete, true, slope)
    for (const X of [-1.75, -0.71, 0.4, 2.15])
      R(lift.pos(X, 4.05, 0), lift.pos(X, 4.05 + flight.rise, -flight.d), 0.036, steel)
    for (let i = 1; i <= 6; i++)
      lift.b(
        0,
        (flight.rise * i) / 6 + 4.159,
        (-flight.d * i) / 6,
        7.69,
        0.172,
        0.318,
        '#93897d',
        false,
        slope,
      )
    B(645.85, top + 3.606, 622.26, 7.76, 1.329, 0.36, concrete)
    for (const v of [-1, 1]) B(645.85 + v * 3.364, top + 1.596, 622.23, 0.912, 3.268, 0.38, concrete)
    for (const e of edges.filter((e) => e.kind === 'viaduct')) {
      const yaw = Math.atan2(-e.ux, -e.uz),
        l = local(e.a.x, top, e.a.z, yaw)
      const n = Math.ceil(e.d / 1.582)
      const mid = l.pos(0, 3.34, -e.d * 0.5)
      ceiling(...mid, e.width + 0.32, e.d + 1.85, cast, yaw)
      l.b(0, 3.437, -e.d * 0.5, e.width + 0.29, 0.156, e.d + 1.8, concrete)
      l.b(0, -0.231, -e.d * 0.5, e.width + 0.12, 0.455, e.d + 1.4, '#7f786f')
      for (let v of [-1, 1]) {
        const [a, b] = v > 0 ? e.left : e.right,
          d = len(a, b),
          ay = Math.atan2(a.x - b.x, a.z - b.z),
          side = local(a.x, top, a.z, ay)
        const dark = v < 0 && e.a.z <= 597.6,
          post = dark ? '#413c3a' : '#b1babf'
        const m = Math.max(1, Math.round(d / 1.386))
        if (dark) side.b(-0.35, 1.6, -d / 2, 0.48, 3.58, d + 0.24, '#393836')
        for (let j = 0; j < m; j++) {
          const z = (-(j + 0.5) * d) / m
          side.b(0, 1.64, (-j * d) / m, 0.142, 3.48, 0.109, post, true)
          side.b(-v * 0.081, 1.627, (-j * d) / m, 0.037, 3.43, 0.044, chrome, true)
          P(
            ...side.pos(0, 1.675, z),
            d / m,
            3.283,
            glazing,
            ay - v * q,
            dark ? '#94a6a3' : '#ddf7ff',
            0,
            0,
            2,
          )
          side.b(-v * 0.045, 1.053, z, 0.175, 0.251, d / m - 0.118, dark ? cream : '#a3a4a3', true)
          side.b(-v * 0.048, 1.183, z, 0.189, 0.026, d / m - 0.121, chrome, true)
        }
        side.b(0, 0.092, -d / 2, 0.25, 0.184, d + 0.01, concrete)
        side.b(0, 3.176, -d / 2, 0.262, 0.36, d + 0.023, concrete)
        side.b(0, 1.586, 0, 0.226, 3.478, 0.234, concrete)
        R(l.pos(v * 0.58, 3.199, 0), l.pos(v * 0.58, 3.199, -e.d), 0.023, steel)
      }
      for (let i = 0; i < n; i++) {
        const z = (-(i + 0.5) * e.d) / n
        l.b(0, 3.164, z, e.width + 0.48, 0.34, 0.229, concrete)
        for (let v of [-1, 1]) tube(l, v * e.width * 0.235, 2.949, z, e.width * 0.357)
      }
    }
    for (let v of [-1, 1]) {
      B(648.75 + v * 2.649, top + 1.662, 597.58, 0.741, 3.39, 0.491, concrete)
      B(647.95 + v * 1.965, top + 0.456, 582.1, 0.604, 0.914, 0.41, concrete)
    }
    // Double-sided suspended bridge sign so reverse walkers see valid wayfinding, not mirrored text.
    B(648.75, top + 2.607, 597.83, 3.94, 0.36, 0.08, cream, 0, 0, 0, true)
    for (const s of [-1, 1]) B(648.75 + s * 1.56, top + 2.91, 597.83, 0.018, 0.36, 0.018, steel)
    board(648.75, top + 2.607, 597.878, 3.86, 0.3, '←   Sortie      •      Complexe Guy-Favreau    ↑', 0)
    board(
      648.75,
      top + 2.607,
      597.782,
      3.86,
      0.3,
      '↑   Métro   Place-d’Armes      •      Palais des congrès',
      pi,
    )
    C(651.08, top + 0.505, 601.16, 0.282, 1.005, chrome, 0.291, 18)
    C(651.08, top + 1.016, 601.16, 0.3, 0.147, '#2265a3')
    finish()
  }
  function descent() {
    const list = edges.filter((e) => e.kind === 'coteSteps')
    for (const e of list) {
      const l = local(e.a.x, e.a.y, e.a.z),
        angle = Math.atan2(e.rise, e.d)
      if (e.rise) stairs(l, 3.27, e.d, e.rise, risers(e.kind, e.rise))
      const start = 3.61
      l.b(0, start + e.rise / 2 + 0.111, -e.d / 2, 3.57, 0.243, e.length + 0.223, '#9f9686', true, angle)
      P(
        ...l.pos(0, start + e.rise / 2 - 0.022, -e.d / 2),
        3.42,
        e.length + 0.05,
        cast,
        0,
        '#d4cbb7',
        q + angle,
        3.16,
      )
      for (const [u, r] of [
        [-0.23, 0.081],
        [-1.47, 0.023],
        [0.815, 0.016],
      ])
        R(l.pos(u, 3.369, 0), l.pos(u, 3.369 + e.rise, -e.d), r, steel)
      const n = e.rise ? 5 : 2
      for (let i = 0; i < n; i++) {
        const f = (i + 0.5) / n
        for (let v of [-1, 1]) tube(l, v * 0.818, 3.412 + e.rise * f, -e.d * f, 1.23, angle)
      }
      for (const v of [-1, 1]) {
        const x = 1.664 * v
        const glass = v > 0 && !e.rise
        l.b(x, 0.483 + e.rise / 2, -e.d / 2, 0.272, 1.08, e.length + 0.28, concrete, true, angle)
        if (v < 0 || !glass) {
          l.b(
            x,
            e.rise / 2 + (v < 0 ? 1.838 : 2.919),
            -e.d / 2,
            0.159,
            v < 0 ? 4.09 : 1.387,
            e.length + 0.16,
            concrete,
            true,
            angle,
          )
          if (v < 0)
            sheet(e.a.x - 1.58, e.b.y - 0.11, e.a.z - e.d / 2, e.d + 0.03, 3.993 - e.rise, cast, q)
        }
        const X = 1.425 * v
        R(l.pos(X, 0.964, 0.008), l.pos(X, e.rise + 0.964, -e.d - 0.008), 0.033, chrome)
        R(l.pos(X, 0.921, 0.008), l.pos(X, e.rise + 0.921, -e.d - 0.008), 0.019, steel)
        for (let j = 0; j < 4; j++) {
          const t = (j + 0.21) / 4
          R(l.pos(X, 0.94 + t * e.rise, -e.d * t), l.pos(x, 0.816 + t * e.rise, -e.d * t), 0.019, steel)
        }
      }
    }
    // Lintel returns on both sides of the narrower flight.
    for (let s of [-1, 1]) {
      B(647.95 + s * 1.967, top + 1.679, 582.073, 0.598, 3.4, 0.196, concrete)
      for (const e of list) {
        const l = local(e.a.x, e.a.y, e.a.z)
        const a = Math.atan2(e.rise, e.d)
        l.b(s * 1.609, 0.065, -0.128, 0.153, 0.133, 0.42, '#817365', false, a)
      }
    }
    B(647.95, top + 3.378, 582.12, 4.76, 0.724, 0.18, concrete)
    for (let j = 0; j < 9; j++) {
      const z = 582.1 - 1.36 * (j + 0.5)
      B(649.676, top - 0.72, z - 0.68, 0.115, 8.49, 0.063, steel)
      P(649.67, top - 0.72, z, 1.37, 8.45, glazing, -q, '#efffff', 0, 0, 2)
    }
    B(649.68, top - 2.17, 576.12, 0.224, 0.168, 12.74, chrome)
    // Lower return beside the street door and the circular light in the return wall.
    sheet(646.292, low, 567.734, 4.69, 4.71, cast, q)
    B(647.95, low + 3.919, 569.96, 3.65, 1.621, 0.188, concrete)
    B(647.95, low + 3.423, 567.54, 3.68, 0.224, 5.23, concrete, 0, 0, 0, true)
    const skyDoor = local(649.584, low, 568.142, -q)
    skyDoor.b(0, 1.556, -0.193, 4.02, 3.56, 0.164, '#dfeaf0', true)
    for (let i of [-1, 1]) {
      skyDoor.b(i * 1.22, 1.43, 0, 0.072, 2.98, 0.18, steel)
      skyDoor.b(i * 0.629, 1.438, 0, 1.131, 2.623, 0.053, '#ccdeec', true)
      skyDoor.b(i * 0.629, 1.06, 0.08, 1.134, 0.118, 0.065, steel)
    }
    skyDoor.b(0, 1.36, 0, 0.071, 2.92, 0.18, steel)
    skyDoor.b(0, 2.67, 0, 3.84, 0.143, 0.171, steel)
    skyDoor.b(0, 3.04, 0, 4.58, 0.728, 0.21, concrete)
    const bend = local(646.79, low, 564.11)
    bend.b(0, 1.514, -0.18, 2.172, 3.182, 0.221, '#895d49')
    sheet(646.79, low, 564.05, 2.28, 3.282, brick)
    // Faceted return keeps the mortar joints vertical.
    for (let j = 0; j < 18; j++) {
      const a = ((j + 0.5) * pi) / 18
      sheet(647.866 + Math.sin(a) * 0.928, low, 563.12 + Math.cos(a) * 0.928, 0.168, 3.116, brick, a)
    }
    B(647.078, low + 3.56, 563.11, 3.4, 1.34, 2.069, concrete)
    sheet(647.28, low, 562.174, 2.491, 3.156, brick, pi)
    sheet(646.347, low, 563.11, 2.264, 3.374, brick, q)
    // The splayed return faces the person walking back from the shops.
    const port = local(650.86, low, 565.205, -q - 0.674)
    for (const [r, t, col] of [
      [0.708, 0.036, steel],
      [0.623, 0.081, '#584e45'],
      [0.592, 0.124, '#fdf8df'],
    ]) {
      add(
        new T.CylinderGeometry(r, r, 0.06, 8, 1, false, pi / 8),
        ...port.pos(0, 1.645, t),
        q,
        -q - 0.674,
        0,
        col,
        null,
        true,
      )
    }
    port.g(0, 1.645, 0.17, 2.62, 2.62, '#cbbda3')
    B(650, low + 3.208, 563.741, 6.6, 0.25, 6.5, concrete, 0, 0, 0, true)
    for (let [x, z, yaw, w] of [
      [650.86, 565.205, -q - 0.674, 4.638],
      [652.45, 562.39, -q, 4.786],
    ]) {
      sheet(x, low, z, w, 3.466, cast, yaw)
    }
    sheet(649.689, low, 566.453, 1.262, 3.907, cast, -q)
    tube(local(647.93, low, 568), 0, 3.163, 0, 2.387)
    B(647.95, low + 3.365, 570.378, 3.51, 0.337, 0.633, concrete, 0, 0, 0, true)
    R([647.72, low + 3.367, 570], [647.72, low + 3.11, 565.9], 0.081, steel)
    R([647.72, low + 3.11, 565.9], [650.32, low + 2.944, 565.9], 0.081, steel)
    tube(local(650.34, low, 563.2), 0, 2.918, 0, 2.547)
  }
  const leaves = []
  function tunnel() {
    const e = edges.find((e) => e.kind === 'cote'),
      f = edges.find((e) => e.kind === 'coteDoor')
    const a = Math.atan2(-e.ux, -e.uz),
      l = local(e.a.x, low, e.a.z, a),
      d = e.d + f.d
    const { pos, b } = l
    for (const s of [-1, 1]) {
      const ry = a - s * q
      P(...pos(s * 2.31, 1.57, -d / 2), d + 0.29, 3.19, brick, ry, s < 0 ? '#e5dfd9' : 'white', 0, 2.81)
      b(s * 2.271, 0.065, -d / 2, 0.121, 0.128, d, '#5e493d')
      b(s * 2.32, 2.853, -19, 0.22, 0.311, 38.31, concrete, true)
      R(pos(s * 2.194, 2.718, 0), pos(s * 2.194, 2.718, -39), s < 0 ? 0.061 : 0.032, steel)
      for (let t = 3; t < 42; t += 7.99) {
        b(s * 2.285, 1.31, -t, 0.066, 2.656, 0.035, charcoal)
        b(s * 2.214, 2.712, -t, 0.161, 0.18, 0.055, '#77756e')
      }
      for (let t of [3.45, 30.28, 47.01]) {
        R(pos(2.212 * s, 2.65, -t), pos(2.212 * s, 2.36, -t - 0.35), 0.048, steel)
        R(pos(2.212 * s, 2.36, -t - 0.35), pos(2.212 * s, 0.04, -t - 0.35), 0.048, steel)
        for (let h of [0.25, 1.65, 2.1]) b(s * 2.203, h, -t - 0.35, 0.163, 0.049, 0.148, chrome)
      }
      if (s > 0) {
        add(
          new T.CylinderGeometry(0.315, 0.315, 0.052, 32),
          ...pos(2.274, 0.69, -23.6),
          0,
          a,
          q,
          '#ac3f27',
        )
        b(s * 2.214, 2.223, -38.32, 0.057, 0.273, 0.635, '#298865', true)
        board(...pos(2.17, 2.222, -38.32), 0.528, 0.176, '↑  SORTIE', ry, '#14744c', lit)
      }
      if (s < 0) {
        b(-2.277, 1.126, -42.48, 0.083, 2.252, 1.169, '#918c81')
        b(-2.211, 1.063, -42.085, 0.071, 0.044, 0.235, chrome)
      }
    }
    // Light wells over the public corridor below the plaza. Only the bridges between wells are solid.
    for (let j = 0; j < 5; j++) {
      const t = -3.11 - 8 * j
      ceiling(...pos(0, 2.823, t), 4.94, 4.816, cast, a, '#ada099')
      b(0, 2.753, t + 2.364, 4.81, 0.198, 0.335, '#72675c')
      for (let u of [-1, 1]) tube(l, u * 0.978, 2.683, t - 1.954, 1.667)
      for (let v of [-1, 1]) {
        b(0, 3.429, t - 4 + v * 1.33, 4.991, 1.332, 0.119, '#b3aa98', true, v * 0.497)
        tube(l, v * 0.912, 3.337, t - 4, 1.647)
        b(v * 1.828, 3.324, t - 4, 1.99, 0.106, 3.415, '#c7bda7', true)
        b(v * 0.961, 3.646, t - 4, 0.147, 0.745, 2.331, concrete, true)
      }
      b(0, 3.923, t - 4, 1.866, 0.082, 3.356, '#f0f9ff', true)
      for (let v of [-0.7, 0, 0.7]) b(0, 3.862, t - 4 + v, 1.686, 0.071, 0.042, steel)
      G(...pos(0, 3.322, t - 4), 4.686, 4.08, '#b5a984', a, q)
      if (j === 0) for (let v of [-1, 1]) tube(l, v * 0.951, 2.657, t + 0.26, 1.502)
    }
    ceiling(...pos(0, 2.795, -0.543), 4.811, 2.78, cast, a)
    ceiling(...pos(0, 2.721, -(d + 39.51) / 2), 4.82, d - 39.39, cast, a)
    for (let j = 0; j < 5; j++) {
      const z = -41.264 - 3.272 * j
      b(0, 2.542, z, 4.684, 0.37, 0.42, '#8d8170')
      if (j > 0) tube(l, 0, 2.551, z - 1.252, 3.889)
    }
    b(0, 2.569, -40.925, 4.717, 0.727, 1.382, '#a34327', true)
    for (let [j, t] of ['Complexe Guy-Favreau', 'Complexe Desjardins', 'Place des Arts'].entries()) {
      const x = (j - 1) * 1.483
      board(...pos(x, 2.402, -40.219), 1.48, 0.26, t, a, '#b44623', lit, 74)
      board(...pos(x, 2.611, -40.211), 0.166, 0.143, '↑', a, '#b44623', lit, 108)
      b(x, 2.206, -40.445, 0.095, 0.02, 0.082, lit, true)
    }
    board(
      ...pos(0, 2.519, -41.638),
      4.626,
      0.452,
      '↑     Métro Place-d’Armes        Palais des congrès',
      a + pi,
      '#a34327',
      lit,
      73,
    )
    for (let s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const k = -43.09 - i * 3.529
        b(s * 2.221, 1.235, k, 0.177, 2.486, 0.17, chrome)
        b(s * 2.209, 1.227, k + 0.034, 0.13, 2.454, 0.24, steel)
      }
    }
    const gate = local(doorway.x, low, doorway.z, doorway.yaw)
    for (let side of [-1, 1]) {
      gate.b(side * 1.072, 1.204, 0, 0.12, 2.442, 0.217, chrome)
      gate.b(side * 1.711, 1.153, 0, 1.177, 2.312, 0.079, '#535756')
      gate.p(side * 1.717, 1.215, 0.053, 1.103, 2.039, glazing, 'white', 2)
      for (let h of [0.129, 1.043, 2.289]) gate.b(side * 1.701, h, 0, 1.19, 0.093, 0.178, chrome)
      const pivot = new T.Group()
      pivot.position.set(...gate.pos(side * 1.011, 0, 0))
      const box = (x, y, w, h, d, mat) => {
        const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), mat)
        mesh.position.set(-side * x, y, 0)
        pivot.add(mesh)
      }
      const steelMat = new T.MeshBasicMaterial({ color: '#adb0ab' })
      box(
        0.484,
        1.149,
        0.967,
        2.206,
        0.029,
        new T.MeshBasicMaterial({
          map: glazing,
          transparent: true,
          depthWrite: false,
          opacity: 0.86,
          color: '#d7edea',
        }),
      )
      for (const x of [0.033, 0.963]) box(x, 1.139, 0.065, 2.272, 0.082, steelMat)
      for (const h of [0.096, 1.123, 2.243]) box(0.506, h, 0.966, 0.091, 0.092, steelMat)
      box(0.836, 1.048, 0.082, 0.396, 0.202, steelMat)
      scene.add(pivot)
      leaves.push({ pivot, side })
    }
    gate.b(0, 2.511, 0, 4.76, 0.402, 0.308, chrome)
    gate.b(0, 2.295, 0, 2.15, 0.047, 0.211, ink)
    finish()
  }
  function recycling(x, y, z, ry) {
    const l = local(x, y, z, ry)
    l.b(0, 0.451, 0, 1.133, 0.89, 0.558, '#545656')
    for (const s of [-1, 1]) {
      const col = s < 0 ? '#265488' : '#222723'
      l.b(s * 0.28, 0.522, 0.282, 0.498, 0.671, 0.039, col)
      l.b(s * 0.28, 0.922, 0, 0.544, 0.063, 0.475, col)
      l.b(s * 0.28, 0.958, 0, 0.316, 0.009, 0.226, ink)
      l.b(s * 0.28, 1.028, -0.21, 0.549, 0.216, 0.077, cream)
      board(
        ...l.pos(s * 0.28, 1.029, -0.166),
        0.519,
        0.135,
        s < 0 ? 'RECYCLAGE' : 'DÉCHETS',
        ry,
        cream,
        col,
      )
      for (let k = 0; k < 6; k++) l.b(s * 0.28, 0.269 + 0.052 * k, 0.307, 0.317, 0.01, 0.009, chrome)
    }
    S(x, y, z, 2.39, 1.22)
  }
  function entrance() {
    // Bronze brick sign wall straight ahead. The bank climbs west.
    const x = 646.7,
      z = 500.8
    sheet(645.5, low, 497.68, 8.93, 4.59, buff)
    sheet(649.79, low, 501.71, 8.31, 4.59, buff, -q)
    sheet(644.341, low, 504.72, 1.774, 2.852, brick, q)
    sheet(644.068, low, 503.92, 0.604, 3.593, buff, pi)
    sheet(649.031, low, 504.845, 1.591, 3.375, brick, -q)
    B(649.414, low + 1.654, 505.637, 0.821, 3.41, 0.179, concrete)
    sheet(642.795, low, 503.92, 3.423, 3.83, buff, pi)
    B(646.7, low + 3.416, 505.595, 6.22, 1.569, 0.262, concrete)
    sheet(649.42, low, 505.621, 0.992, 3.26, buff, pi)
    ceiling(645.44, low + 3.434, 501.749, 8.843, 8.287, louvre)
    sheet(649.639, low, 505.615, 1.179, 3.426, brick, pi)
    B(643.925, low + 1.579, 504.812, 0.815, 3.262, 1.821, concrete)
    const letters = art('Favreau lettering', 1536, 416, (g) => {
      for (const [text, y, size] of [
        ['Les boutiques du', 68, 94],
        ['Complexe', 177, 94],
        ['Guy-Favreau', 313, 138],
      ]) {
        for (let j = 0; j <= 1; j++)
          g.type(
            text,
            262 - 6 * j,
            y - 12 * j,
            size,
            j ? '#e1dbcb' : '#392c20cc',
            'left',
            size > 100 ? '700 @ Arial' : '400 @ Arial',
            1064,
          )
      }
      for (const u of [7, 111, 1280, 1384]) {
        g.fillStyle = '#dfd7c3'
        g.beginPath()
        g.moveTo(u, 146)
        g.lineTo(u + 109, 146)
        g.lineTo(u + 57, 244)
        g.fill()
      }
    })
    P(646.04, low + 1.729, 497.716, 4.17, 1.093, letters, 0, 'white', 0, 0, 2)
    for (let i = 0; i < 3; i++) {
      const X = 642.75 + 2.711 * i
      G(X, low + 2.36, 497.813, 3.847, 3.42, '#b18c56')
      for (let j = 0; j < 3; j++) discLight(X, low + 3.415, 498.579 + 2.51 * j, 0.085)
    }
    const lift = local(641.16, low, z, q),
      d = 8.44
    stairs(lift, 2.476, d, 4, risers('guyLift', 4))
    for (const side of [-1, 1]) {
      opening.escalator(lift, side * 1.99, d, 4, side > 0, true)
      sheet(636.918, low - 0.12, z + 3.116 * side, 8.643, 7.838, buff, side < 0 ? 0 : pi)
      for (let i = 0; i < 3; i++) {
        const X = 639.997 - i * 2.961,
          Y = low + 2.748 + i * 1.394
        B(X, Y, z + side * 3.024, 0.571, 0.091, 0.143, steel)
        G(X, Y, z + side * 2.977, 2.441, 2.387, '#cc9957', side > 0 ? pi : 0)
      }
      R(lift.pos(side * 1.139, 0.924, 0), lift.pos(side * 1.139, 4.924, -d), 0.034, chrome)
      for (let i = 0; i < 6; i++)
        R(
          lift.pos(side * 1.139, (4 * i) / 5, (-d * i) / 5),
          lift.pos(side * 1.139, (4 * i) / 5 + 0.93, (-d * i) / 5),
          0.024,
          steel,
        )
    }
    ceiling(636.91, high + 3.422, z, 6.34, 8.947, louvre, q)
    B(636.87, high + 3.507, z, 9.372, 0.145, 6.731, steel)
    B(641.186, low + 3.396, z, 0.211, 0.244, 6.36, '#a39a8b')
    sheet(641.219, low + 3.42, z, 6.36, 4.11, buff, -q)
    sheet(641.219, low + 3.42, z, 6.36, 4.11, buff, q)
    for (let i = 0; i < 4; i++)
      for (let s of [-1, 1]) discLight(633.73 + i * 2.1, high + 3.399, z + s * 1.796, 0.114)
    // Pale panels, telephones, restaurant corner and south-facing entry vestibule.
    const X = 621.88
    B(627.24, high + 3.415, 500.77, 11.084, 0.199, 6.559, cream, 0, 0, 0, true)
    B(625, high + 3.415, 495.1, 6.387, 0.199, 5.69, cream, 0, 0, 0, true)
    B(629.53, high + 1.703, 497.62, 6.356, 3.472, 0.123, cream, 0, 0, 0, true)
    B(628.22, high + 1.63, 494.998, 0.208, 3.348, 5.66, cream, 0, 0, 0, true)
    B(630.317, high + 1.63, 503.929, 5.692, 3.348, 0.201, cream, 0, 0, 0, true)
    B(621.792, high + 1.624, 501.371, 0.21, 3.459, 5.14, cream, 0, 0, 0, true)
    for (let h of [0.085, 2.59, 3.14]) {
      B(621.912, high + h, 501.41, 0.079, h === 0.085 ? 0.165 : 0.02, 5.22, steel)
    }
    ceiling(625, high + 3.297, 501.154, 5.834, 5.701, louvre)
    B(621.94, high + 3.111, 501.405, 0.191, 0.094, 5.141, lit, 0, 0, 0, true)
    G(622.12, high + 3.067, 501.35, 6.446, 1.887, '#c29a6a', q)
    for (const [x, z] of furniture.filter((p) => p[4] === 'phone')) {
      const phone = local(x, high, z, q)
      phone.b(0, 1.291, 0, 0.501, 0.83, 0.217, '#3a3632')
      phone.b(0, 1.4, 0.117, 0.321, 0.44, 0.056, steel)
      phone.b(0, 1.63, 0.109, 0.337, 0.088, 0.086, '#233e77')
      phone.b(-0.116, 1.329, 0.219, 0.079, 0.344, 0.074, ink)
      for (let s of [-1, 1]) phone.b(-0.115, 1.333 + s * 0.183, 0.233, 0.092, 0.089, 0.131, ink)
      for (let j = 0; j < 4; j++)
        for (let v of [-1, 0, 1])
          phone.b(0.055 + v * 0.039, 1.377 + j * 0.039, 0.162, 0.028, 0.027, 0.013, ink)
      R(phone.pos(-0.099, 1.172, 0.229), phone.pos(-0.131, 0.864, 0.19), 0.012, ink)
    }
    const foyer = local(625, high, 503.912, pi)
    foyer.b(0, 1.441, -2.49, 6.669, 3.661, 0.22, '#d9e5ef', true)
    for (let x of [-2.5, -1.25, 0, 1.25, 2.5]) foyer.b(x, 1.689, 0, 0.068, 3.48, 0.121, chrome)
    for (let y of [0.072, 0.98, 2.312, 2.988]) foyer.b(0, y, 0, 5.53, 0.084, 0.162, steel)
    foyer.p(0, 1.294, 0.035, 5.07, 2.575, glazing, 'white', 2)
    board(625, high + 2.663, 503.792, 4.581, 0.334, 'Rue De La Gauchetière Ouest', pi, cream)
    recycling(629.11, high, 503.4, pi)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 2; j++) discLight(623.37 + 2.497 * i, high + 3.284, 499.172 + j * 2.98)
    finish()
  }
  function bench(x, z, yaw) {
    const f = local(x, high, z, yaw)
    for (let i = 0; i < 6; i++) {
      const timber = ['#865940', '#78523a', '#906043'][i % 3]
      f.b(0, 0.443, -0.211 + i * 0.075, 2.391, 0.052, 0.063, timber)
      f.b(0, 0.549 + i * 0.077, -0.24 - 0.012 * i, 2.39, 0.058, 0.056, timber)
    }
    for (let t of [-0.912, 0.912]) {
      for (let j = 0; j < 6; j++) {
        C(...f.pos(t, 0.471, -0.211 + j * 0.075), 0.006, 0.005, steel, 0.006, 6)
        f.b(t, 0.549 + j * 0.077, -0.209 - 0.012 * j, 0.013, 0.013, 0.009, steel)
      }
      f.b(t, 0.662, 0.012, 0.067, 0.026, 0.474, '#835739')
      for (let v of [-1, 1]) f.b(t, 0.211, 0.179 * v, 0.072, 0.424, 0.059, ink, false, v * 0.164)
      f.b(t, 0.621, -0.29, 0.057, 0.776, 0.063, ink, false, -0.166)
      f.b(t, 0.626, 0, 0.055, 0.065, 0.584, ink)
      f.b(t, 0.492, 0.237, 0.059, 0.294, 0.059, ink)
    }
    S(
      x,
      high,
      z,
      yaw === 0 || yaw === pi ? 3.842 : 1.633,
      yaw === 0 || yaw === pi ? 1.633 : 3.842,
      0.798,
    )
  }
  const ficus = art('indoor ficus', 512, 512, (g) => {
    let s = 4127
    const r = () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296
    const greens = ['#374e2d', '#4c6737', '#617d42', '#2e4226', '#728e4c', '#455c31']
    function branch(x, y, len, a, d) {
      const X = x + len * Math.sin(a),
        Y = y - len * Math.cos(a)
      g.line(x, y, X, Y, '#4a3d2d', 1 + d * 1.4)
      for (let j = 0; j < (d === 0 ? 16 : 10); j++) {
        const rad = Math.sqrt(r()) * (d === 0 ? 36 : 26),
          t = r() * 6.28
        g.save()
        g.translate(X + rad * Math.cos(t), Y + rad * Math.sin(t))
        g.rotate(t + 0.4)
        g.fillStyle = greens[Math.floor(r() * greens.length)]
        g.beginPath()
        g.ellipse(0, 0, 6 + r() * 6, 13 + r() * 9, 0, 0, pi * 2)
        g.fill()
        g.restore()
      }
      if (d > 0)
        for (const side of [-1, 1]) branch(X, Y, len * (0.64 + 0.16 * r()), a + side * (0.35 + 0.5 * r()), d - 1)
    }
    for (let i = 0; i < 6; i++) branch(256, 266, 48 + r() * 20, i * 1.05 + 0.2, 2)
  })
  function plant(x, y, z, tall = false) {
    const k = tall ? 1.49 : 1
    C(x, y + 0.313 * k, z, 0.274 * k, 0.626 * k, '#3b3734', 0.341 * k, 16)
    C(x, y + 0.624 * k, z, 0.352 * k, 0.058, '#594f48', 0.352 * k, 16)
    C(x, y + 1.303 * k, z, 0.051 * k, 1.578 * k, '#60412a', 0.028)
    for (let t = 0; t < 11; t++) {
      const a = 2.399 * t,
        r = (0.16 + rnd() * 0.42) * k,
        h = (1.36 + rnd() * 0.72) * k
      const X = x + Math.sin(a) * r,
        Z = z + Math.cos(a) * r
      R([x, y + k * 1.133, z], [X, y + h, Z], 0.019 * k, '#51452d')
      const size = (0.72 + rnd() * 0.28) * k
      for (let c = 0; c < 2; c++)
        P(
          X,
          y + h + 0.08 * k,
          Z,
          size,
          size,
          ficus,
          a + c * q,
          ['#c5d7ad', '#aec897', '#d8e4be', '#9db886'][(t + c) % 4],
          (c ? 0.34 : -0.26) + (rnd() - 0.5) * 0.22,
          0,
          3,
        )
    }
    S(x, y, z, 1.78 * k, 1.78 * k)
  }
  // Northbound footage, 9:45 to 10:00. Keep the café's blue soffit,
  // counter-height glazing and queue to the west of the crossing.
  function cafe(l) {
    const menu = art('Délizia menu', 768, 256, (g) => {
      g.rectFill('#132942')
      for (let i = 0; i < 3; i++) {
        g.rectFill('#dce0db', i * 256 + 3, 11, 246, 233)
        g.rectFill('#183451', i * 256 + 12, 17, 228, 47)
        g.type(
          ['CAFÉ', 'PANINIS', 'DESSERTS'][i],
          i * 256 + 126,
          42,
          23,
          '#f4f3df',
          'center',
          '600 @ Arial',
        )
        for (let j = 0; j < 9; j++) {
          g.rectFill('#69757b', i * 256 + 20, 83 + j * 17, 86 + ((j * 41 + i * 29) % 64), 5)
          g.rectFill('#56647b', i * 256 + 197, 83 + j * 17, 25, 5)
        }
      }
      grain(g, 12)
    })
    l.b(0, 2.45, -1.146, 8.77, 0.27, 2.84, '#162539')
    l.p(0.41, 1.986, -2.496, 2.62, 0.758, menu)
    for (const t of [-3.31, -1.1, 1.1, 3.31]) {
      l.b(t, 2.291, -0.594, 1.99, 0.042, 0.066, '#bcdcfb', true)
      l.g(t, 2.3, -0.52, 3.7, 1.69, '#426093')
    }
    l.b(-0.4, 0.48, 0.19, 3.86, 0.92, 0.41, '#8a9fa0')
    l.b(-0.4, 0.07, 0.212, 3.88, 0.143, 0.434, '#665e51')
    l.b(-0.4, 0.966, 0.17, 3.952, 0.075, 0.506, '#424443')
    l.p(-0.4, 0.555, 0.414, 3.84, 0.744, glazing, '#dce7df', 2)
    for (let i = 0; i < 3; i++) {
      l.b(-0.35, 1.027 + 0.143 * i, 0.15, 2.019, 0.025, 0.375, steel)
      for (let j = 0; j < 7; j++)
        l.b(
          -1.184 + 0.263 * j,
          1.094 + 0.143 * i,
          0.152,
          0.191,
          0.083,
          0.185,
          ['#d8a261', '#c1854e', '#eec896'][(j + i) % 3],
        )
    }
    l.p(-0.35, 1.233, 0.35, 2.06, 0.458, glazing, '#c4dfea', 2)
    for (const u of [-1.375, 0.675]) l.b(u, 1.24, 0.351, 0.027, 0.491, 0.035, steel)
    // A light inside the case and small label clips are visible from the phone bank.
    l.b(-0.35, 1.456, 0.264, 1.942, 0.018, 0.043, '#fff3c4', true)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 4; j++) {
        const a = -1.131 + 0.517 * j
        l.b(a, 1.044 + 0.143 * i, 0.345, 0.121, 0.055, 0.008, '#efddbe', true)
        l.b(a, 1.055 + 0.143 * i, 0.351, 0.089, 0.011, 0.006, ink)
      }
    for (let s of [-1, 1]) {
      const x = 1.032 + 0.242 * s
      C(...l.pos(x, 1.162, 0.149), 0.073, 0.323, '#f2e5d5', 0.096, 12)
      for (let j = 0; j < 7; j++) C(...l.pos(x, 1.321 + j * 0.022, 0.149), 0.096, 0.015, '#e3d5be')
    }
    l.b(-0.35, 1.486, 0.172, 2.091, 0.036, 0.417, charcoal)
    for (let v of [-0.91, 0.91]) {
      C(621.82, high + 0.025, 481.18 + v, 0.141, 0.056, steel, 0.127)
      C(621.82, high + 0.468, 481.18 + v, 0.024, 0.923, chrome, 0.024)
      C(621.82, high + 0.912, 481.18 + v, 0.046, 0.121, ink, 0.046)
    }
    B(621.82, high + 0.922, 481.18, 0.016, 0.056, 1.824, ink)
    C(620.91, high + 0.044, 485.2, 0.261, 0.055, steel, 0.236)
    C(620.91, high + 0.527, 485.2, 0.056, 1.024, ink, 0.056)
    C(620.91, high + 1.026, 485.2, 0.451, 0.062, charcoal, 0.451, 28)
    S(620.28, high, 483.38, 2.59, 6.27, 0.65)
  }
  function shops() {
    const shop = (x, z, angle, w, kind, title) => {
      const l = local(x, high, z, angle)
      const dental = kind === 0,
        coffee = kind === 1
      l.b(0, 1.54, -2.717, w, 3.46, 0.15, dental ? '#c6b395' : coffee ? '#56493c' : '#b8c9c5', true)
      l.b(0, -0.047, -1.355, w, 0.091, 2.83, '#7a7161')
      for (let s of [-1, 1]) l.b(s * (w / 2 - 0.06), 1.623, -1.309, 0.124, 3.31, 2.83, '#ada087')
      if (coffee) l.p(0, 1.41, -2.62, w * 0.78, 2.636, stock(4))
      else {
        for (let i = 0; i < 5; i++) {
          const u = ((i - 2) * w) / 5.4
          l.b(u, 1.441, -2.543, w / 5.55, 2.179, 0.074, dental ? '#d8c9ae' : '#40719a', true)
          l.b(u, 1.611, -2.486, 0.031, 2.132, 0.051, lit, true)
        }
      }
      l.b(0, 0.503, -1.033, w * 0.71, 0.991, 0.685, coffee ? '#4e382d' : '#d5c3a4')
      l.b(0, 1.026, -1.009, w * 0.725, 0.054, 0.764, ink)
      for (let u of [-0.19, 0.17]) {
        l.b(u * w, 1.309, -1.007, 0.57, 0.354, 0.073, ink)
        l.b(u * w, 1.144, -1.03, 0.048, 0.252, 0.062, steel)
        discLight(...l.pos(u * w, 2.671, -1.551))
      }
      const n = Math.ceil(w / 1.672)
      for (let j = 0; j < n; j++) {
        const a = ((j + 0.5 - n / 2) * w) / n
        if (!coffee || j === 0 || j === n - 1)
          l.p(a, 1.305, 0.002, w / n - 0.032, 2.557, glazing, '#b8dfef', 2)
        if (!coffee || j === 0 || j >= n - 2) l.b(a + w / n / 2, 1.36, 0, 0.037, 2.74, 0.045, steel)
      }
      if (coffee) cafe(l)
      l.b(0, 2.891, 0, w, 0.494, 0.438, cream, true)
      board(
        ...l.pos(0, 2.874, 0.23),
        Math.min(w - 0.21, 3.94),
        0.38,
        title,
        angle,
        cream,
        coffee ? '#4c3229' : '#53442f',
        84,
      )
    }
    shop(621.861, 495.531, q, 6.192, 0, 'CENTRE DENTAIRE')
    shop(619.61, 483.214, q, 8.81, 1, 'CAFÉ   DÉLIZIA')
    shop(619.61, 475.192, q, 7.146, 2, 'LES BOUTIQUES')
    for (const s of [-1, 1]) {
      const x = 625 + s * 5.4,
        angle = -s * q
      const span = s > 0 ? mouthNorth - 450 : 21.633
      sheet(x, high, 450 + span / 2, span, 3.779, buff, angle, '#ded4ce')
      for (let j = 0; j < (s > 0 ? 2 : 3); j++) {
        const l = local(x, high, 453.89 + j * 6.38, angle)
        l.b(0, 1.442, 0.054, 5.968, 2.834, 0.152, s < 0 ? '#66574c' : '#394753')
        l.p(0, 1.411, 0.145, 5.902, 2.578, glazing, '#bdcda3', 2)
        for (let k = -1; k < 2; k++) l.b(k * 1.395, 1.418, 0.186, 0.055, 2.82, 0.055, steel)
      }
      if (s > 0) {
        B(
          x,
          high + 1.747,
          (492.7 + mouthSouth) / 2,
          0.164,
          3.48,
          492.7 - mouthSouth,
          cream,
          0,
          0,
          0,
          true,
        )
        board(x - 0.11, high + 1.71, 490.54, 2.954, 0.483, 'Rue Saint-Urbain    →', angle)
      }
      B(x, high + 3.247, 471.2, 0.22, 0.96, 42.409, cream, 0, 0, 0, true)
      B(629.21, high + 1.61, 492.48, 2.319, 3.317, 0.186, cream, 0, 0, 0, true)
    }
    for (let z of [498.213, 492.506, 488.046, 479.9, 471.51, 463.24, 455.06]) {
      const x = z > 492 ? 622.078 : 620.71
      B(x, high + 1.674, z, 0.101, 0.754, 0.068, lit, 0, 0, 0, true)
      G(x, high + 1.652, z, 1.166, 2.037, '#e3b780', q)
    }
    // A narrower passage leads west to Jeanne-Mance. The east arm remains walkable.
    B(620.768, high + 1.613, 492.437, 2.308, 3.332, 0.151, cream, 0, 0, 0, true)
    sheet(619.6, high, 487.443, 1.54, 3.312, buff, q)
    B(612.46, high + 1.404, 490.02, 0.23, 3.822, 4.522, '#c2cfd4', 0, 0, 0, true)
    B(615.99, high - 0.06, 490.02, 7.66, 0.102, 4.881, '#b8ac96')
    for (let z of [488.05, 491.998]) B(616.08, high + 1.61, z, 7.659, 3.261, 0.153, cream)
    B(619.86, high + 2.844, 490.144, 0.08, 0.36, 3.82, cream, 0, 0, 0, true)
    board(619.91, high + 2.844, 490.144, 3.76, 0.314, '↑  Rue Jeanne-Mance  ·  Jeanne-Mance Street', q)
    B(615.98, high + 3.139, 490.007, 7.699, 0.162, 4.561, cream)
    for (let j = 0; j < 11; j++) {
      const z = 490.381 - j * 3.86
      B(625, high + 3.647, z, 12.047, 0.197, 3.98, cream, 0, 0, 0, true)
      B(625, high + 3.268, z, 6.262, 0.537, 3.783, '#d4cebf', 0, 0, 0, true)
      B(625, high + 2.991, z + 0.136, 5.913, 0.105, 0.322, '#99958c', 0, 0, 0, true)
      for (let v of [-1, 1]) {
        ceiling(625 + v * 4.653, high + 3.381, z, 2.542, 4.055, louvre)
        B(625 + v * 3.161, high + 3.19, z, 0.161, 0.394, 3.889, '#544e41')
        B(625 + v * 3.159, high + 3.071, z, 0.18, 0.055, 3.885, chrome)
        B(625 + v * 4.238, high + 3.129, z, 2.291, 0.137, 0.24, '#928a7b')
        if (j < 6) {
          for (let i = 0; i < 7; i++)
            B(
              625 + v * 3.07,
              high + 3.057 + i * 0.046,
              z,
              0.091,
              0.026,
              3.85,
              i % 2 ? '#79776f' : '#adaea6',
            )
        }
        if (j > 0) B(625 + v * 5.229, high + 2.936, z, 0.112, 0.083, 3.897, '#948b7b')
      }
      for (let i of [-1, 0, 1]) discLight(625 + 2.013 * i, high + 2.936, z + 0.136, 0.119)
    }
    for (const [x, z, w, d, kind] of furniture) {
      if (kind === 'bench') bench(x, z, -q)
      if (kind === 'seat') bench(x, z, z === 466.595 || z === 457.345 ? 0 : pi)
      if (kind === 'plant') plant(x, high, z)
      if (kind === 'tree') {
        B(x, high + 0.294, z, 1.61, 0.588, 2.354, '#b2a38c')
        B(x, high + 0.568, z, 1.669, 0.104, 2.407, '#e0cdb2')
        plant(x, high + 0.071, z, true)
      }
      if (kind === 'post') {
        C(x, high + 1.552, z, 0.454, 3.13, cream, 0.454, 24)
        for (let h of [0.09, 2.813, 3.021])
          C(x, high + h, z, 0.469, h < 1 ? 0.161 : 0.037, steel, 0.469, 24)
        B(x + Math.sign(625 - x) * 0.459, high + 1.769, z, 0.062, 0.862, 0.093, lit, 0, 0, 0, true)
        G(x, high + 1.769, z, 1.843, 2.88, '#cfac6c', x < 625 ? q : -q)
      }
      if (kind === 'info') {
        C(x, high + 0.52, z, 0.383, 1.011, cream, 0.355, 32)
        C(x, high + 0.057, z, 0.392, 0.091, steel, 0.392, 32)
        add(
          new T.CylinderGeometry(0.421, 0.422, 0.088, 32),
          x,
          high + 1.036,
          z,
          0.345,
          0,
          0,
          lit,
          null,
          true,
        )
        G(x, high + 1.043, z, 1.65, 1.189, '#f3dca8')
        const badge = art('Favreau information', 256, 256, (g) => {
          g.rectFill(cream)
          g.disc(128, 128, 94, ink)
          g.disc(128, 128, 86, cream)
          g.disc(128, 81, 12, ink)
          g.rectFill(ink, 118, 109, 20, 77)
        })
        B(x, high + 2.687, z, 0.561, 0.561, 0.066, steel)
        for (const s of [-1, 1]) {
          P(x, high + 2.687, z + s * 0.036, 0.539, 0.539, badge, s < 0 ? pi : 0)
          B(x + s * 0.176, high + 3.216, z, 0.016, 0.534, 0.016, steel)
        }
      }
    }
    for (const [z, front, back, angle] of [
      [
        486.94,
        '↑  Atrium    •    Complexe Desjardins      Saint-Urbain  →',
        '←  Rue Saint-Urbain      •      Métro   Place-d’Armes  ↑',
        0,
      ],
      [
        478.62,
        '↑  Métro   Place-d’Armes      •      Palais des congrès',
        '↑  Atrium    •    Complexe Desjardins',
        pi,
      ],
    ]) {
      B(625, high + 2.799, z, 4.718, 0.392, 0.104, cream, 0, 0, 0, true)
      board(625, high + 2.787, z + 0.068 * Math.cos(angle), 4.603, 0.353, front, angle)
      board(625, high + 2.787, z - 0.068 * Math.cos(angle), 4.603, 0.353, back, angle + pi)
    }
    finish()
  }
  function hall() {
    const brickTower = masonry('#a6917c', [163, 114, 87], 47)
    const glassSky = art('Guy-Favreau window', 1024, 768, (g) => {
      const grad = g.createLinearGradient(0, 0, 0, 768)
      grad.addColorStop(0, '#82b6e8')
      grad.addColorStop(0.65, '#f5fcff')
      grad.addColorStop(1, '#fff8df')
      g.rectFill(grad)
      for (let j = 0; j < 6; j++) {
        const x = j * 176 - 30,
          h = 260 + rnd() * 140 + (j === 0 || j === 5 ? 288 : 0)
        g.rectFill(['#b19b87', '#939b9f', '#aa9080'][j % 3], x, 768 - h, 169, h)
        for (let k = 0; k < h / 41; k++)
          for (let i = 0; i < 5; i++) {
            g.rectFill('#6d8398', x + 9 + i * 31, 775 - h + k * 41, 21, 28)
            g.rectFill('#c4cad3', x + 10 + i * 31, 775 - h + k * 41, 19, 6)
          }
      }
      g.rectFill('#f5faff51')
      grain(g, 8)
    })
    const roof = texture(
      paint(1024, 1024, (g) => {
        g.rectFill('#626466')
        for (let j = 0; j < 512; j++) {
          let x = rnd() * 1024,
            y = rnd() * 1024
          g.rectFill(
            ['#3b383770', '#dfdfdb36', '#a2bcca46', '#55575b95'][j % 4],
            x,
            y,
            4 + rnd() * 48,
            rnd() * 151,
          )
        }
        for (let j = 0; j < 256; j++) g.rectFill('#181e2277', j * 4, 0, 1, 1024)
        grain(g, 16)
      }),
      true,
    )
    for (let s of [-1, 1]) {
      const Z = 433 + 17 * s,
        angle = s > 0 ? pi : 0
      const wall = local(625, high, Z, angle)
      wall.b(0, 4.595, -0.283, 30.766, 2.663, 0.661, '#6e5040')
      sheet(625, high + 3.293, Z - 0.078 * s, 30.453, 2.662, brickTower, angle)
      for (let x of [-12, -9, -6, -3, 3, 6, 9, 12]) {
        add(
          new T.CylinderGeometry(0.201, 0.201, 0.103, 20),
          ...wall.pos(x, 4.532, 0.128),
          q,
          0,
          0,
          '#26221f',
        )
        wall.b(x, 4.538, 0.096, 0.502, 0.521, 0.037, '#5f463a')
      }
      for (let v of [-1, 1]) {
        const span = s > 0 ? 5.4 : 3.6
        sheet(
          625 + (v * (15 + span)) / 2,
          high,
          Z - 0.1 * s,
          15 - span,
          3.35,
          brickTower,
          angle,
          '#987f73',
        )
        wall.b(v * 9.831, 1.523, 0.195, 6.219, 3.044, 0.194, '#282723')
        wall.p(v * 9.831, 1.53, 0.304, 6.172, 2.843, glazing, '#aaa998', 2)
        for (let j of [-2, -1, 0, 1, 2])
          wall.b(v * 9.831 + 1.29 * j, 1.517, 0.342, 0.081, 2.918, 0.081, steel)
      }
      wall.b(0, 3.302, 0.085, 29.98, 0.12, 0.28, chrome)
      const crest = art('Guy-Favreau crest', 256, 320, (g) => {
        for (let i = 0; i < 3; i++) {
          g.lineWidth = 7
          g.strokeStyle = ['#4a3b2d', '#ece0be', '#bc9259'][i]
          g.beginPath()
          g.moveTo(57, 77 + i * 5)
          g.lineTo(199, 77 + i * 5)
          g.quadraticCurveTo(214, 201, 128, 246 + i * 5)
          g.quadraticCurveTo(42, 201, 57, 77 + i * 5)
          g.stroke()
        }
        for (let k = 0; k < 5; k++) g.disc(83 + 22 * k, 44 + 8 * (k % 2), 12, '#e4ce99')
        g.type('✦', 128, 151, 94, '#d4c4a3')
        for (let side of [-1, 1])
          for (let i = 0; i < 19; i++)
            g.disc(128 + side * (86 + Math.sin(i * 0.26) * 18), 75 + i * 10, 7, '#c7b691')
      })
      wall.p(0, 4.594, 0.145, 1.383, 1.813, crest, 'white', 2)
      wall.p(0, 14.221, -2.847, 38.272, 19.524, glassSky)
      wall.p(0, 14.599, -0.103, 30.241, 17.703, glazing, 'white', 2)
      wall.b(0, 5.959, -1.207, 32, 0.166, 3.462, concrete)
      for (let k = -10; k <= 10; k++) {
        wall.b(k * 1.476, 14.776, -0.008, 0.065, 17.645, 0.164, chrome, true)
        wall.b(k * 1.476, 6.465, 0.055, 0.065, 1.167, 0.073, steel)
      }
      for (let k = 0; k < 8; k++) wall.b(0, 6.26 + k * 2.426, -0.009, 30.363, 0.085, 0.172, chrome, true)
      wall.p(0, 6.477, 0.135, 29.94, 1.091, glazing, 'white', 2)
      wall.b(0, 6.996, 0.142, 29.895, 0.066, 0.091, chrome, true)
      for (let k of [-5, -4, -3, 3, 4, 5]) plant(625 + k * 1.673, high + 6.005, Z + s * 0.925)
      // One overhead gallery framed against the window wall.
      wall.b(0, 14.375, 0.771, 30.66, 1.278, 1.891, '#534d48')
      wall.b(0, 14.873, 1.785, 30.66, 0.162, 0.143, chrome)
      wall.p(0, 15.732, 1.741, 30.1, 1.658, glazing, 'white', 2)
      const X = 625.5 + s * 15
      sheet(X, high, 433, 34.5, 23.86, brickTower, -s * q)
      for (let j = 0; j < 5; j++) {
        const y = high + 5.071 + j * 3.987
        B(X - s * 0.35, y, 433, 0.987, 0.517, 34.229, '#975e41')
        for (let k = 0; k < 11; k++) {
          const z = 418.222 + k * 2.928
          B(X - s * 0.28, y + 2.001, z, 0.313, 3.381, 2.743, '#4b4746')
          P(X - s * 0.556, y + 2.001, z, 2.7, 3.309, glazing, -s * q, 'white', 0, 0, 2)
        }
        B(X - s * 0.916, y + 0.928, 433, 0.054, 0.071, 34.08, steel)
      }
      // Projecting tower faces and vertical identifiers.
      for (let z of [423.06, 446.08]) {
        const x = 625 + s * 10.81
        B(x, high + 11.684, z, 6.356, 23.388, 6.167, '#774f39')
        for (let v of [-1, 1]) sheet(x, high, z + v * 3.102, 6.428, 23.39, brickTower, v < 0 ? pi : 0)
        sheet(x - s * 3.21, high, z, 6.251, 23.39, brickTower, -s * q)
        const name = art('tower' + s, 320, 1080, (g) => {
          g.translate(167, 540)
          g.rotate(-q)
          g.type(
            s > 0 ? 'Tour Est    /    East Tower' : 'Tour Ouest    /    West Tower',
            0,
            0,
            78,
            '#e1dcca',
            'center',
            '500 @ Arial',
            1024,
          )
        })
        P(x - s * 3.233, high + 8.224, z, 1.81, 6.601, name, -s * q, 'white', 0, 0, 2)
        for (let k = 0; k < 10; k++) discLight(x - s * 3.347, high + 23.221, z - 2.98 + 0.64 * k, 0.092)
      }
    }
    for (let side of [-1, 1]) {
      for (let z of [423.06, 446.08]) {
        const x = 625 + side * 7.52
        for (let i = 0; i < 10; i++)
          B(x, high + 22.93, z - 2.735 + i * 0.602, 0.321, 0.168, 0.142, lit, 0, 0, 0, true)
        B(x, high + 23.114, z, 0.454, 0.274, 6.175, '#504b45')
      }
      sheet(625 + side * 14.439, high, 433, 33.88, 4.112, brickTower, -side * q)
    }
    P(625, high + 23.34, 433, 31.28, 34.51, roof, 0, 'white', q)
    for (let i = 0; i < 12; i++) B(625, high + 23.308, 417 + i * 2.893, 31.28, 0.087, 0.072, steel)
    // Diagonal bars of sunlight and soft edges on the tall brick piers.
    for (let k = 0; k < 6; k++) G(617.5, high + 9.53, 419.9 + k * 0.99, 2.21, 17.841, '#bc9670', q)
    for (let k of [-1, 1])
      for (let j of [-1, 1]) S(625 + k * 7.97, high, 434.55 + j * 11.43, 7.83, 10.65)
    finish()
  }
  city()
  await pause()
  bridge()
  await pause()
  descent()
  await pause()
  tunnel()
  await pause()
  entrance()
  await pause()
  shops()
  await pause()
  hall()
  return (t, eye) => {
    const dx = eye.x - doorway.x,
      dz = eye.z - doorway.z
    const along = dx * Math.sin(doorway.yaw) + dz * Math.cos(doorway.yaw)
    const f = Math.max(0, Math.min(1, (6.4 - Math.hypot(dx, dz)) / 3.0))
    const open = f * f * (3 - 2 * f)
    for (const leaf of leaves) {
      if (!open) leaf.direction = along >= 0 ? -1 : 1
      if (leaf.direction === undefined) leaf.direction = along >= 0 ? -1 : 1
      leaf.pivot.rotation.y = doorway.yaw + leaf.side * leaf.direction * open * 1.537
    }
  }
}
