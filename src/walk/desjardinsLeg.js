import { risers } from './elevations.js'
import * as T from 'three'
import { texture, paint, grain } from '../art.js'
import { atrium, des, plaza, fountain } from './network.js'
import { counters, gates, oblique } from './desjardinsPlan.js'
import { buildFountain } from './desjardinsWater.js'
const pi = Math.PI,
  q = pi / 2,
  white = '#f4f1e9',
  light = '#fffee9',
  silver = '#bfc1be',
  dark = '#383434',
  metal = '#7b7a74',
  coal = '#241f21',
  amber = '#cc954e',
  beige = '#b3a58d'
const upper = atrium.y,
  lower = des.y,
  mall = plaza.y,
  deck = mall + 5.06
export async function buildDesjardins({
  pause,
  scene,
  B,
  C,
  R,
  P,
  S,
  G,
  add,
  local,
  finish,
  stock,
  art,
  opening,
  glazing,
  discLight,
  lettering,
}) {
  let seed = 12165
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const pattern = (fn) => texture(paint(512, 512, fn), true)
  const brick = pattern((g) => {
    g.rectFill('#b9a585')
    for (let j = 0; j < 26; j++)
      for (let i = -1; i < 10; i++) {
        let u = (i + 0.5 * (j % 2)) * 51.2,
          v = (j * 512) / 26
        g.rectFill(
          ['#967451', '#a4825a', '#a48360', '#937455', '#a68a69', '#82664b'][Math.floor(random() * 6)],
          u,
          v,
          50,
          18.2,
        )
        g.rectFill('#24190d45', u, v, 50, 1.9)
        for (let k = 0; k < 18; k++)
          g.rectFill('#2a22181a', u + random() * 43, v + random() * 16, random() * 6, random() * 3)
      }
    grain(g, 38)
  })
  const slats = pattern((g) => {
    g.rectFill('#3b3532')
    for (let i = 0; i < 32; i++) {
      g.rectFill('#9c958a', 16 * i, 0, 12, 512)
      g.rectFill('#e0dacb', 16 * i, 0, 1.6, 512)
    }
    grain(g, 15)
  })
  const stone = pattern((g) => {
    g.rectFill('#b9aa94')
    for (let i = 0; i < 2000; i++)
      g.rectFill(
        i % 2 ? '#33271f0b' : '#fffdfb12',
        random() * 512,
        random() * 512,
        random() * 4,
        random() * 56,
      )
    g.rectFill('#50463a6e', 0, 0, 512, 1.3)
    g.rectFill('#50463a6e', 0, 0, 1.3, 512)
    grain(g, 27)
  })
  const sheet = (x, y, z, w, h, ry = 0, mat = brick, color = 'white', scale = 2.91) =>
    P(x, y + h / 2, z, w, h, mat, ry, color, 0, scale)
  const roof = (x, y, z, w, d, mat = slats, clr = 'white', ry = 0) =>
    P(x, y, z, w, d, mat, ry, clr, q, 3.2)
  const sign = (l, u, h, v, w, d, txt, bg = coal, c = white, size = 77) => {
    // The reverse of a suspended board is opaque.
    l.b(u, h, v - 0.017, w + 0.006, d + 0.006, 0.027, bg, true)
    l.p(u, h, v, w, d, lettering(txt, bg, c, size))
  }
  const grid = (x0, x1, z0, z1, y, dx, dz, r = 0.1) => {
    for (let x = x0; x <= x1; x += dx) for (let z = z0; z <= z1; z += dz) discLight(x, y, z, r)
  }
  function rail(l, x, y, z, w) {
    l.b(x, y + 0.04, z, w, 0.1, 0.13, dark)
    l.p(x, y + 0.536, z, w, 1.03, glazing, '#c4d9dd', 2)
    l.b(x, y + 1.064, z, w, 0.064, 0.083, coal)
    const n = Math.ceil(w / 1.81)
    for (let i = 0; i <= n; i++) l.b(x + w * (i / n - 0.5), y + 0.558, z, 0.041, 1.032, 0.042, metal)
  }
  function bank(l, run, rise, solid = false) {
    const n = risers(solid ? 'northBank' : 'desBank', rise),
      ds = run / n,
      dh = rise / n,
      a = Math.atan2(rise, run)
    l.b(0, rise / 2 - 0.21, -run / 2, 5.49, 0.37, Math.hypot(run, rise), dark, false, a)
    for (let i = 1; i <= n; i++) {
      let h = dh * i,
        z = -ds * (i - 0.5)
      l.b(0, h - dh * 0.56, z, 2.54, dh * 1.13, ds + 0.004, solid ? '#aaa18c' : '#594f44')
      l.b(0, h + 0.002, z + 0.5 * ds - 0.029, 2.55, 0.012, 0.051, solid ? dark : silver, true)
      l.b(0, h - 0.035, z + 0.5 * ds, 2.5, 0.026, 0.014, solid ? metal : light, true)
    }
    for (let s of [-1, 1]) {
      opening.escalator(l, 1.99 * s, run, rise, s > 0, solid)
      R(
        l.pos(s * 1.128, 0.94, 0),
        l.pos(s * 1.128, 0.94 + rise, -run),
        0.033,
        solid ? silver : '#d7b17b',
      )
      for (let j = 0; j <= 6; j++)
        R(
          l.pos(s * 1.128, (j * rise) / 6, (-run * j) / 6),
          l.pos(s * 1.128, 0.933 + (j * rise) / 6, (-run * j) / 6),
          0.022,
          metal,
        )
    }
  }
  function service(l, x, w) {
    l.b(x, 1.18, 0.077, w, 2.377, 0.076, '#918b81')
    l.b(x, 0.16, 0.123, w, 0.31, 0.045, silver)
    for (let i of [-1, 1]) {
      l.b(x + i * 0.052, 1.099, 0.158, 0.035, 0.252, 0.046, silver)
      l.b(x + i * w * 0.5, 1.195, 0.12, 0.036, 2.405, 0.091, silver)
    }
    l.b(x, 1.22, 0.128, 0.013, 2.28, 0.031, dark)
    l.b(x, 2.384, 0.091, w, 0.067, 0.082, silver)
  }
  function bin(x, y, z) {
    B(x, y + 0.481, z, 0.72, 0.96, 0.64, metal)
    B(x, y + 0.967, z, 0.762, 0.096, 0.68, silver)
    for (let i of [-1, 1]) {
      C(x + i * 0.173, y + 1.02, z, 0.129, 0.023, dark)
      B(x + i * 0.164, y + 0.495, z + 0.327, 0.271, 0.709, 0.02, i < 0 ? '#194972' : '#48483e')
    }
  }
  const ficus = art('indoor ficus', 512, 512, () => {})
  function plant(x, y, z, r) {
    C(x, y + 0.299, z, r, 0.598, '#372e28', r * 0.72, 16)
    S(x, y, z, 2.4, 2.4)
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + 0.3,
        u = x + Math.sin(a) * r * 0.52,
        v = z + Math.cos(a) * r * 0.52,
        h = y + 1.38 + (i % 3) * 0.26
      R([x, y + 0.45, z], [u, h, v], 0.022, '#503824')
      const size = 0.78 + (i % 2) * 0.16
      for (let c = 0; c < 2; c++)
        P(
          u,
          h + 0.1,
          v,
          size,
          size,
          ficus,
          a + c * q,
          ['#c0d4a4', '#a8c290', '#d2e0b8'][(i + c) % 3],
          c ? 0.3 : -0.25,
          0,
          3,
        )
    }
  }
  function gallery() {
    // Metal pan ceiling and the white wall that wraps from the atrium to the map.
    roof(621.85, upper + 3.28, 408.94, 23.11, 14.35)
    roof(613.6, upper + 3.28, 398.71, 6.63, 6.53)
    for (let [x, z, ry, w] of [
      [610.45, 405.72, q, 20.69],
      [633.27, 409, -q, 14.38],
      [613.6, 395.55, 0, 6.51],
      [624.99, 401.88, 0, 16.52],
      [616, 416, pi, 10.94],
      [631, 416, pi, 4.9],
    ]) {
      const l = local(x, upper, z, ry)
      l.b(0, 1.627, -0.076, w, 3.37, 0.174, white, true)
      l.b(0, 3.17, 0.54, w, 0.207, 1.087, white, true)
      for (let h of [0.095, 2.57]) l.b(0, h, 0.03, w, h < 1 ? 0.18 : 0.018, 0.02, metal)
      let count = Math.floor(w / 2.32)
      for (let j = 0; j < count; j++) {
        let u = ((j + 0.5 - count / 2) * w) / count
        discLight(...l.pos(u, 3.06, 0.554), 0.073)
        l.g(u, 2.647, 0.062, 2.26, 2.56, '#857759')
        l.b(u, 1.352, 0.026, 0.009, 2.392, 0.011, '#b9b6ac')
      }
    }
    grid(613.6, 631, 404.15, 415.6, upper + 3.271, 4, 3.5)
    service(local(633.27, upper, 409, -q), 0, 1.87)
    service(local(613.6, upper, 395.55), 0, 2.131)
    service(local(622.19, upper, 401.9), 0, 1.94)
    sheet(620.37, upper, 401.968, 6.91, 3.091)
    const guide = art('north RÉSO', 768, 416, (g) => {
      g.rectFill('#f1efe5')
      for (let j = 0; j < 152; j++)
        g.rectFill(
          '#c6c7bc',
          36 + 46 * (j % 15),
          68 + 30 * Math.floor(j / 15),
          random() * 25 + 15,
          random() * 12 + 12,
        )
      for (let i = 0; i < 12; i++) {
        g.rectFill(
          ['#476988', '#508a63', '#c9774b'][i % 3],
          41 + random() * 80,
          97 + i * 22,
          random() * 206 + 416,
          5,
        )
        g.rectFill('#40787f', 61 + i * 54, 74 + random() * 40, 5, 192 + 68 * random())
      }
      g.type('Plan du réseau', 33, 32, 27, '#233f52', 'left')
    })
    P(618.45, upper + 1.57, 402.02, 2.13, 1.16, guide)
    sign(
      local(626.19, upper, 406),
      0,
      2.604,
      0,
      5.71,
      0.47,
      '←    Complexe Desjardins       •       Place des Arts',
      white,
      coal,
    )
    sign(local(615.65, upper, 404.1, q), 0, 2.594, 0, 3.84, 0.48, '↱   Complexe Desjardins', white, coal)
    sign(
      local(619.19, upper, 404.83, -q),
      0,
      2.555,
      0,
      3.62,
      0.431,
      '↑     Atrium    •    Métro',
      white,
      coal,
    )
    // Eastbound descent. The wall across from the double doors bears the name.
    bank(local(625.6, lower, 398.7, q), 8.8, upper - lower, true)
    sheet(621.17, lower - 0.04, 395.56, 9.06, 7.48)
    sheet(625.72, lower - 0.04, 401.817, 20.44, 7.42, pi)
    roof(621.34, upper + 3.28, 398.69, 9.42, 6.51)
    sheet(625.57, lower, 391.49, 8.25, 3.68, q)
    sheet(635.72, lower, 394.55, 15.41, 7.5, -q)
    const far = local(625.67, lower, 398.66, -q)
    far.b(0, 5.425, 0.018, 6.353, 3.881, 0.207, beige)
    sheet(625.503, lower + 3.478, 398.66, 6.44, 3.872, -q)
    for (let h of [3.51, 6.83]) far.b(0, h, 0.175, 6.411, 0.111, 0.158, silver)
    sign(far, 0, 4.182, 0.184, 4.183, 0.592, '←   Complexe Desjardins', white, coal)
    for (let u of [-1.87, 1.87]) far.g(u, 4.371, 0.196, 2.94, 3.03, '#866c49')
    for (let i of [618, 621, 624]) for (let j of [396.96, 400.34]) discLight(i, upper + 3.26, j)
    roof(630.63, lower + 3.53, 394.6, 10.38, 14.75)
    grid(627.2, 635, 389.6, 401, lower + 3.5, 2.36, 2.45, 0.096)
    const elevator = local(635.64, lower, 398.25, -q)
    service(elevator, 0, 1.74)
    sign(elevator, 0, 2.576, 0.17, 1.25, 0.256, 'Ascenseur', white, coal)
    const logo = art('Favreau north', 1024, 292, (g) => {
      for (let i of [0, 1]) {
        let col = i ? '#ddd5bc' : '#49352b'
        for (let [str, y, size] of [
          ['Les boutiques du', 49, 53],
          ['Complexe', 113, 62],
          ['Guy-Favreau', 208, 100],
        ])
          g.type(str, 207 - i * 6, y - i * 7, size, col, 'left', '600 @ Arial', 650)
        g.fillStyle = col
        for (let u of [17, 99, 849, 931]) {
          g.beginPath()
          g.moveTo(u - i * 4, 110 - i * 6)
          g.lineTo(u + 81 - i * 4, 110 - i * 6)
          g.lineTo(u + 40 - i * 4, 186 - i * 6)
          g.fill()
        }
      }
    })
    P(629.31, lower + 1.96, 401.759, 4.46, 1.294, logo, pi, 'white', 0, 0, 2)
    G(629.31, lower + 2.61, 401.69, 6.22, 3.7, '#74614a', pi)
    finish()
  }
  function tunnel() {
    // The doors stand open against both side jambs. Keep the centre stile.
    for (const [x, z] of gates) {
      const l = local(x - 1.17, lower, z)
      const w = z > 350 ? 13.45 : z < 330 ? 12.38 : 6.43
      for (const side of [-1, 1]) {
        const extent = w / 2 + 1.17 * side - 2.26
        l.b(
          side * (2.26 + extent / 2),
          1.742,
          0,
          extent + 0.12,
          3.54,
          0.193,
          z >= 350 ? beige : white,
          true,
        )
        l.b(side * 2.31, 1.244, 0, 0.109, 2.542, 0.37, silver)
        const swing = z < 330 ? -1 : 1
        l.b(side * 2.257, 1.22, swing * 1.04, 0.079, 2.41, 2.1, metal)
        l.b(side * 2.193, 1.03, swing * 1.04, 0.068, 0.085, 1.939, silver)
      }
      l.b(0, 1.23, 0, 0.18, 2.54, 0.424, silver)
      l.b(0, 2.94, 0, 4.681, 0.917, 0.41, silver)
      l.b(0, 2.483, 0, 4.67, 0.069, 0.413, dark)
      if (z === 329.2) {
        sign(local(630.5, lower, z, pi), 0, 2.784, 0.236, 5.17, 0.373, 'COMPLEXE DESJARDINS')
        sign(local(630.5, lower, z), 0, 2.781, 0.242, 5.17, 0.373, 'COMPLEXE DESJARDINS')
      }
      if (z > 330 && z < 380) {
        sign(l, 0, 2.778, 0.228, 4.551, 0.392, 'COMPLEXE DESJARDINS')
      }
      if (z === 387.5) {
        sheet(633.951, lower, 387.608, 3.636, 3.542)
        sheet(633.95, lower, 387.392, 3.677, 3.53, pi)
        l.b(2.674, 1.506, -0.16, 0.522, 2.775, 0.166, metal)
        for (let j = 0; j < 32; j++) l.b(2.674, 0.239 + 0.081 * j, -0.256, 0.49, 0.031, 0.049, silver)
      }
      if (z === 387.5) sign(l, 0, 2.733, 0.219, 3.96, 0.336, '↑   Complexe Desjardins')
    }
    const a = Math.atan2(-1.2, 58.3),
      l = local(629.3, lower, 387.5, a)
    const d = Math.hypot(1.2, 58.3)
    for (let s of [-1, 1]) {
      let angle = a - s * q
      sheet(...l.pos(3.08 * s, -0.057, -d / 2), d + 0.19, 3.472, angle, brick, '#b4ab95', 2.828)
      l.b(s * 3.031, 0.09, -d / 2, 0.096, 0.18, d, metal)
      for (let i = 0; i < 8; i++) {
        let t = -4.61 - i * 6.61
        l.b(s * 2.926, 1.62, t, 0.34, 3.26, 0.719, '#866c4b')
        sheet(...l.pos(2.748 * s, 0, t), 0.738, 3.265, angle, brick, '#baad9d', 2.828)
        // Original abstract exhibition panels in the positions of the dark-backed prints.
        const poster = art('filaments' + (i % 4), 384, 496, (g) => {
          g.rectFill('#141517')
          for (let j = 0; j < 149; j++) {
            let v = random() * 6.28,
              r = 32 + random() * 94
            g.strokeStyle = ['#ae90ca4d', '#e5a4514d', '#5891d764', '#dccfb954'][i % 4]
            g.beginPath()
            g.moveTo(195 + random() * 55, 388 - r * 0.32)
            g.bezierCurveTo(
              122 + Math.cos(v) * r,
              301,
              224 + Math.sin(v) * r,
              235,
              195 + Math.cos(v) * r * 0.62,
              131 + r * Math.sin(v),
            )
            g.stroke()
          }
        })
        P(...l.pos(3.026 * s, 1.597, t - 2.06), 1.11, 1.42, poster, angle)
        // Lower flush access panels between brick piers, as seen in the
        // Art Souterrain passage pan. The exhibition mounts are later.
        if (i % 2 === 1) {
          const inset = t - 4.16
          l.b(3.046 * s, 0.691, inset, 0.069, 1.237, 0.894, '#918c79')
          l.b(3.007 * s, 0.691, inset, 0.019, 1.171, 0.839, '#c0bda9')
          for (const dy of [0.31, 1.09]) l.b(2.991 * s, dy, inset + 0.397, 0.024, 0.096, 0.021, metal)
          l.b(2.985 * s, 0.78, inset - 0.321, 0.028, 0.113, 0.028, dark)
        }
        // Turn the same brick bond around the two narrow reveals.
        for (const dir of [-1, 1])
          sheet(
            ...l.pos(2.912 * s, 0, t + dir * 0.361),
            0.327,
            3.257,
            a + (dir < 0 ? pi : 0),
            brick,
            '#a29781',
            2.828,
          )
      }
    }
    roof(...l.pos(0, 3.208, -d / 2), 6.373, d + 0.21, slats, '#d9cfb5', a)
    for (let j = 0; j < 18; j++) {
      const t = (-d * (j + 0.5)) / 18
      l.b(0, 3.012, t, 6.22, 0.346, 0.196, silver)
      for (let s of [-1, 1]) {
        l.b(0, 3.144, t + 0.46 * s, 5.99, 0.082, 0.59, light, true)
        G(...l.pos(0, 3.073, t + 0.46 * s), 8.61, 2.57, '#c4be9e', a, q)
      }
      for (let i = 0; i < 19; i++) l.b(-2.91 + 0.323 * i, 3.08, t, 0.019, 0.039, 1.631, metal)
      l.b(0, 2.829, t, 6.23, 0.036, 0.234, metal)
    }
    finish()
  }
  function display(l, w, title, kind, shade = coal) {
    const { b, p } = l
    b(0, 1.87, -2.67, w, 4.01, 0.16, beige)
    if (title === 'SAQ') {
      for (let s of [-1, 1])
        for (let k = 0; k < 3; k++) {
          const y = 0.894 + k * 0.429
          b(s * w * 0.35, y, -0.245, 2.153, 0.038, 0.301, '#5e3324')
          for (let i = 0; i < 13; i++) {
            const x = s * w * 0.35 + (i - 6) * 0.151,
              c = ['#28352a', '#48322c', '#926f32'][(k + i) % 3]
            C(...l.pos(x, y + 0.137, -0.216), 0.058, 0.24, c, 0.047, 8)
            C(...l.pos(x, y + 0.278, -0.216), 0.025, 0.099, c, 0.024, 8)
            b(x, y + 0.123, -0.157, 0.08, 0.099, 0.016, k === 1 ? '#ad5143' : white, true)
          }
        }
    }
    p(0, 1.43, -2.57, w, 2.847, stock(kind))
    b(0, 0.051, -1.34, w, 0.09, 2.687, beige, true)
    b(0, 2.998, -1.14, w, 0.147, 2.91, light, true)
    for (let s of [-1, 1]) {
      b(w * s * 0.489, 1.703, -1.11, 0.174, 3.57, 3.067, '#473b32')
      b(w * s * 0.376, 0.443, -0.79, w * 0.192, 0.803, 1.32, '#d9c8af')
      for (let j = -2; j <= 2; j++) {
        b(
          w * s * 0.376 + j * 0.225,
          1.041,
          -0.592,
          0.163,
          0.44 + 0.19 * random(),
          0.209,
          ['#ba8d59', '#bcb3a9', '#71624e'][Math.abs(j) % 3],
        )
      }
      p(w * s * 0.337, 1.431, 0, w * 0.29, 2.873, glazing, '#e3e3ea', 2)
      for (let k of [0.199, 0.345, 0.478]) b(w * s * k, 1.46, 0, 0.047, 2.973, 0.068, metal)
      b(s * (w * 0.5 - 0.095), 1.621, 0.022, 0.176, 3.392, 0.168, dark)
      for (let j = 0; j < 4; j++)
        b(w * s * (0.063 + j * 0.115), 2.812, -0.373, 0.084, 0.119, 0.164, light, true)
    }
    b(0, 3.394, -0.3, w, 0.946, 0.783, shade)
    const sw = Math.min(w * 0.841, Math.max(2.56, title.length * 0.44))
    b(0, 2.938, 0.174, sw + 0.13, 0.73, 0.167, shade)
    sign(l, 0, 2.936, 0.265, sw, 0.674, title, shade, light, title.length < 8 ? 122 : 83)
  }
  function lowerHall() {
    for (let s of [-1, 1]) {
      const x = 630.5 + s * 6.02,
        ry = -s * q
      const l = local(x, lower, 321.36, ry)
      l.b(0, 1.664, -0.078, 16.06, 3.342, 0.187, '#d3cfc4', true)
      for (let i = -7; i <= 7; i++) l.b(i * 1.008, 1.618, 0.041, 0.011, 3.173, 0.018, '#afa89c')
      l.b(0, 2.923, 0.037, 16.05, 0.083, 0.131, silver)
      l.b(0, 0.114, 0.041, 15.99, 0.211, 0.068, dark)
      for (let i = 0; i < 3; i++) {
        const u = i * 5.09 - 5.09
        const artboard = art('light poster ' + (i + s * 4), 384, 600, (g) => {
          const tone = ['#144b84', '#ab215e', '#026975'][s > 0 ? i : 2 - i]
          g.rectFill(tone)
          for (let j = 0; j < 12; j++) g.disc(348, 390 + j * 18, 168 - j * 12, '#e9eff32a')
          for (const [j, t] of ['VOTRE', 'CENTRE', 'AU CŒUR', 'DE LA VILLE'].entries())
            g.type(t, 23, 116 + j * 62, 55, '#fffbe8', 'left', '700 @ Arial', 331)
          g.type('COMPLEXE DESJARDINS', 22, 554, 21, 'white', 'left')
        })
        l.b(u, 1.451, 0.083, 1.601, 2.69, 0.114, coal)
        l.p(u, 1.456, 0.145, 1.507, 2.586, artboard)
        l.g(u, 1.473, 0.166, 2.51, 3.81, '#30445c')
      }
    }
    B(630.5, lower + 3.411, 321.31, 12.56, 0.238, 15.94, '#d9d3c9', 0, 0, 0, true)
    for (let z of [325.7, 320.68, 315.66]) {
      B(630.5, lower + 3.103, z, 12.31, 0.395, 0.747, white, 0, 0, 0, true)
      for (let d of [-1, 1])
        B(630.5, lower + 3.23, z + 0.478 * d, 11.67, 0.064, 0.219, light, 0, 0, 0, true)
    }
    grid(625.86, 635.7, 315, 329, 2.896 + lower, 2.336, 2.518)
    for (let s of [-1, 1]) {
      const wall = local(630.5 + s * 4.503, lower, 313.633)
      wall.b(0, 1.467, 0, 3.12, 2.971, 0.114, '#726c61')
      for (let i of [-1, 0, 1]) {
        wall.p(
          i * 0.951,
          1.43,
          0.076,
          0.897,
          2.51,
          art('glass ad' + i, 316, 640, (g) => {
            g.rectFill(['#d7c7bf', '#225362', '#a4402f'][i + 1])
            g.disc(133, 300, 107, '#f3d3b798')
            g.type(
              ['DÉCOUVRIR', 'MONTRÉAL', 'ENSEMBLE'][i + 1],
              154,
              481,
              45,
              'white',
              'center',
              '700 @ Arial',
              285,
            )
          }),
        )
        wall.b(0.477 + 0.954 * i, 1.45, 0.131, 0.061, 2.779, 0.083, light, true)
      }
    }
    // IMG_8736, viewed from the passage. Full-height accessible lift
    // with stainless reveals, glass door, notice and two short guards.
    const [cx, cz, rx, rz] = counters.find((c) => c[4] === 'lift')
    const enclosure = local(cx, lower, cz)
    enclosure.b(0, 1.567, 0, 2 * rx - 0.16, 3.134, 2 * rz - 0.33, '#4f5c5d')
    enclosure.b(0, 0.094, 0, 2 * rx, 0.188, 2 * rz, metal)
    enclosure.b(0, 3.013, 0, 2 * rx, 0.301, 2 * rz, silver, true)
    for (let i = 0; i < 4; i++) {
      const l = local(cx, lower, cz, i * q)
      const face = i % 2 === 0
      const w = face ? rx : rz,
        d = face ? rz : rx
      l.b(0, 1.489, d - 0.142, w * 2 - 0.11, 2.784, 0.071, '#364342')
      l.p(0, 1.518, d - 0.09, 2 * w - 0.14, 2.703, glazing, '#95b0b6', 2)
      for (let s of [-1, 1]) {
        l.b(s * (w - 0.056), 1.5, d - 0.049, 0.112, 2.995, 0.098, silver)
        l.b(s * (w - 0.129), 1.5, d - 0.029, 0.032, 2.994, 0.053, metal)
      }
      if (!face) {
        l.b(0, 1.537, d - 0.046, 0.044, 2.882, 0.065, metal)
        l.b(0, 0.683, d - 0.058, 2 * w - 0.29, 1.048, 0.055, '#879997')
        continue
      }
      const x = -0.111
      for (let s of [-1, 1]) {
        l.b(x + s * 0.573, 1.349, d - 0.041, 0.134, 2.663, 0.071, metal)
        l.b(x + s * 0.513, 1.336, d, 0.019, 2.671, 0.018, silver)
        l.b(s * 0.91, 0.509, d + 0.044, 0.061, 1.018, 0.064, silver)
        l.b(s * 0.91, 0.05, d + 0.044, 0.124, 0.095, 0.125, metal)
      }
      l.b(x, 2.719, d - 0.043, 1.298, 0.319, 0.082, metal)
      l.b(x, 0.729, d - 0.016, 0.983, 1.145, 0.028, '#98a8a4')
      l.b(0.618, 1.214, d, 0.116, 0.308, 0.033, coal)
      l.b(0.618, 1.246, d + 0.02, 0.06, 0.058, 0.018, light, true)
      // A square decal keeps the pictogram legible on the glass.
      l.p(
        x,
        1.236,
        d + 0.013,
        0.183,
        0.183,
        art('lift access', 180, 180, (g) => {
          g.rectFill('#225889')
          g.disc(65, 28, 15, light)
          g.strokeStyle = light
          g.lineWidth = 11
          g.beginPath()
          g.arc(70, 114, 42, -0.05, Math.PI * 1.39)
          g.stroke()
          g.beginPath()
          g.moveTo(64, 45)
          g.lineTo(71, 95)
          g.lineTo(116, 95)
          g.lineTo(137, 140)
          g.lineTo(154, 133)
          g.moveTo(68, 71)
          g.lineTo(105, 71)
          g.stroke()
        }),
      )
      l.b(x, 1.701, d, 0.407, 0.55, 0.033, '#cf5924')
      for (let j = 0; j < 3; j++)
        for (let s of [-1, 1])
          R(
            l.pos(x, 1.718 - j * 0.074, d + 0.024),
            l.pos(x + s * 0.16, 1.795 - j * 0.074, d + 0.024),
            0.009,
            '#ffd696',
          )
      S(...l.pos(0, 0.016, d + 0.14), 2.5, 0.912)
    }
    // Paired perpendicular lightboxes flank the approach, blue to the
    // west and pink to the east. The campaign itself is illustrative.
    for (let s of [-1, 1]) {
      const poster = local(cx + s * 4.024, lower, 317.22)
      const tint = s < 0 ? '#1e7fc0' : '#c32d79'
      poster.b(0, 1.396, 0, 1.412, 2.792, 0.26, coal)
      poster.p(
        0,
        1.43,
        0.137,
        1.307,
        2.563,
        art('lift posters ' + s, 300, 600, (g) => {
          g.rectFill(tint)
          for (let i = 0; i < 9; i++) g.disc(290, 140 + i * 41, 203 - i * 14, '#fffcfa19')
          for (const [i, line] of ['AU CŒUR', 'DE MONTRÉAL'].entries())
            g.type(line, 16, 239 + 48 * i, 36, white, 'left', '700 @ Arial', 268)
          g.type('COMPLEXE DESJARDINS', 14, 569, 22, white, 'left')
        }),
      )
      poster.g(0, 0.338, 0.247, 1.92, 2.83, tint)
      S(...poster.pos(0, 0.013, 0), 2.21, 0.81)
    }
    for (let s of [-1, 1]) {
      B(630.5 + s * 4.432, lower + 1.962, 313.483, 3.278, 4.1, 0.215, white, 0, 0, 0, true)
      const l = local(630.5 + s * 2.827, lower, 308.7, -s * q)
      l.b(0, 2.719, -0.12, 9.86, 5.481, 0.217, '#4a4036')
      rail(l, 0, 4.32, 0, 9.74)
      B(630.5 + s * 7.035, mall - 0.38, 308.81, 8.46, 0.731, 10.14, white)
      display(local(630.5 + s * 10.96, mall, 309.15, -s * q), 10.5, s > 0 ? 'LA SOURCE' : 'OPTICAL', 2)
    }
    const lift = local(630.5, lower, 313.5)
    bank(lift, 9.6, mall - lower)
    lift.b(0, 3.724, 0.473, 5.997, 1.271, 1.245, white, true)
    lift.b(0, 3.521, -0.707, 5.782, 0.084, 1.593, white, true, 0.393)
    B(630.5, mall + 3.799, 307.42, 23, 0.34, 13.72, white, 0, 0, 0, true)
    grid(622.44, 640, 305.5, 313, mall + 3.612, 2.721, 2.25)
    sheet(630.5, mall, 313.55, 22.5, 3.78, pi, stone)
    rail(local(630.5, mall, 313.38, pi), 0, 0, 0, 5.77)
    sign(
      local(630.5, mall, 303.79, pi),
      0,
      2.657,
      0,
      5.011,
      0.411,
      '↓  Complexe Guy-Favreau     •     Métro',
    )
    finish()
  }
  // Curved case on the fountain end of the island seen from the glass lift.
  // Fit the sneeze guard, trim and menu inside the existing kiosk footprint.
  function iceCounter(l, width) {
    const { b, p, pos } = l
    const tones = ['#efbf7f', '#d7868a', '#9fba77', '#653b29', '#f6e1b6', '#d5534d']
    const board = art('cream menu', 850, 190, (g) => {
      g.rectFill('#3b2620')
      g.type('CRÈME GLACÉE', 420, 43, 39, '#fff7d8', 'center', '600 @ Georgia')
      g.type('MOLLE     •     DURE', 420, 93, 23, white)
      g.type('LAITS FOUETTÉS', 420, 143, 26, '#f4bc7c')
      for (let side of [0, 1]) {
        const x = side ? 645 : 6
        g.rectFill('#ffe9c1', x, 6, 199, 178)
        for (let j = 0; j < 3; j++) {
          const u = x + 44 + 54 * j
          g.rectFill('#c18a50', u - 19, 86, 38, 74)
          for (let k = 0; k < 3; k++) g.disc(u + 9 * (k - 1), 87 - k * 16, 21, tones[side * 3 + k])
        }
      }
      grain(g, 11)
    })
    b(0, 0.491, 0, width, 0.978, 0.605, '#392326')
    b(0, 0.118, 0.32, width, 0.155, 0.035, metal)
    b(0, 0.922, 0.221, width, 0.084, 0.254, white, true)
    b(0, 2.401, -0.36, width, 0.584, 0.142, coal)
    p(0, 2.406, -0.278, width - 0.059, 0.539, board)
    b(0, 2.927, -0.251, width, 0.374, 0.181, white, true)
    p(
      0,
      2.929,
      -0.146,
      2.918,
      0.359,
      lettering('La Crémière', white, '#922637', 136, 'italic bold @ Georgia'),
    )
    for (let s of [-1, 1]) {
      b(s * (width / 2 - 0.025), 1.996, -0.107, 0.043, 2.151, 0.043, silver)
      b(s * (width / 2 - 0.029), 1.232, 0.017, 0.046, 0.523, 0.512, metal)
    }
    const n = Math.round(width / 0.375)
    for (let j = 0; j < n; j++) {
      const x = width * ((j + 0.5) / n - 0.5)
      b(x, 0.965, -0.001, width / n - 0.017, 0.038, 0.463, silver)
      add(
        new T.SphereGeometry(0.152, 9, 6).scale(1, 0.57, 1.39),
        ...pos(x, 0.988, -0.028),
        0,
        0,
        0,
        tones[(j + 2) % 6],
      )
      b(x, 0.963, 0.254, 0.136, 0.061, 0.019, white, true)
    }
    for (let j = 0; j < 6; j++) {
      const a = (j + 0.5) * 0.25,
        H = 1.021 + 0.507 * Math.sin(a),
        Z = -0.147 + 0.507 * Math.cos(a)
      const [x, , z] = pos(0, 0, 0),
        [x1, , z1] = pos(0, 0, 1)
      P(...pos(0, H, Z), width, 0.132, glazing, Math.atan2(x1 - x, z1 - z), '#eaf6ff', -a, 0, 2)
      for (const s of [-1, 1]) b(s * (width * 0.5 - 0.034), H, Z, 0.026, 0.131, 0.029, silver, false, -a)
    }
    b(0, 1.52, -0.117, width, 0.043, 0.124, silver)
    b(0, 1.499, -0.051, width, 0.027, 0.031, '#fff5c3', true)
    for (let v of [-0.31, 0.31]) discLight(...pos(v * width, 2.122, -0.34), 0.055)
  }
  function shops() {
    for (let s of [-1, 1]) {
      const x = s < 0 ? 619 : 641.5,
        rot = -s * q
      for (let [i, title] of (s < 0
        ? ['SAQ', 'Optique', 'YVES ROCHER']
        : ['LA SOURCE', 'Claire de Lune', 'Stokes']
      ).entries()) {
        const z = 299.17 - 9.41 * i
        display(
          local(x, mall, z, rot),
          9.442,
          title,
          i + 1,
          s < 0 && !i ? '#811c32' : i === 1 ? '#714622' : coal,
        )
      }
      const X = 630.25 + s * 8.094
      B(X, mall + 3.635, 289.803, 6.591, 0.479, 28.6, white, 0, 0, 0, true)
      grid(X - 1.74, X + 1.84, 277.26, 304, mall + 3.38, 1.795, 2.311, 0.081)
      rail(local(X - s * 3.16, deck, 289.803, rot), 0, 0, 0, 28.56)
      B(X, mall + 4.407, 289.803, 6.59, 1.337, 28.6, white, 0, 0, 0, true)
      for (let i = 0; i < 3; i++)
        display(
          local(x, deck, 299.1 - i * 9.47, rot),
          9.52,
          ['Chocolats', 'Boutiques', 'Collection'][i],
          i,
        )
      sheet(x, deck + 3.689, 289.77, 29.1, 12.89, rot, stone)
      for (let j = 0; j < 9; j++) {
        let bay = local(x, deck, 277.13 + j * 3.189, rot)
        bay.b(0, 14.79, 0.064, 3.199, 3.736, 0.113, '#c9e4f6', true)
        bay.b(1.5, 14.76, 0.19, 0.072, 3.897, 0.167, dark)
        bay.b(0, 14.81, 0.19, 3.21, 0.082, 0.163, metal)
        if (j % 3 === 0) {
          bay.b(0, 8.45, 1.384, 1.743, 7.75, 0.038, ['#21718d', '#9b324f', '#645587'][j / 3], true)
          R(bay.pos(0, 12.31, 1.384), bay.pos(0, 16.42, 1.384), 0.021, metal)
        }
      }
    }
    B(630.25, mall + 3.575, 279.186, 22.54, 0.47, 7.35, white, 0, 0, 0, true)
    B(630.25, mall + 3.571, 301.4, 22.54, 0.48, 5.47, white, 0, 0, 0, true)
    grid(628, 633, 277.6, 282, mall + 3.311, 2.31, 1.81)
    grid(628, 633, 299.18, 303.7, mall + 3.309, 2.22, 2.13)
    for (let z of [278.92, 301.35]) {
      B(630.25, mall + 4.407, z, 22.54, 1.337, 6.98, white, 0, 0, 0, true)
      rail(local(630.25, deck, z + (z < 290 ? 3.48 : -3.48)), 0, 0, 0, 11)
    }
    sheet(630.3, mall + 3.725, 303.89, 22.64, 19.82, pi, stone)
    const south = local(630.24, deck, 303.75, pi)
    south.b(0, 7.98, 0.064, 12.07, 16.09, 0.091, '#def1ff', true)
    for (let j = -4; j <= 4; j++) south.b(j * 1.49, 7.98, 0.181, 0.078, 16.1, 0.163, metal)
    for (let j = 0; j <= 6; j++) south.b(0, 2.539 * j, 0.181, 12.1, 0.076, 0.188, metal)
    // The straight-ahead flight continues up to the street balcony. Walk past on its east side.
    bank(local(628.63, mall, 296.52), 9.42, deck - mall)
    for (let side of [-1, 1]) {
      const l = local(628.63 + side * 2.758, mall, 291.81, -side * q)
      l.b(0, 1.28, -0.11, 9.44, 2.605, 0.17, '#423935')
    }
    B(628.63, mall + 1.106, 291.81, 5.39, 2.242, 9.49, '#413832', 0, 0.472)
    // Vertical lightbox and the storefront pier face the top of the escalators.
    const saq = local(619.34, mall, 300.35, q)
    saq.b(0, 1.59, 0, 1.162, 3.229, 0.19, '#781f32')
    saq.p(
      0,
      1.591,
      0.108,
      1.118,
      3.189,
      art('Burgundy', 196, 544, (g) => {
        g.rectFill('#7a1b30')
        g.translate(105, 266)
        g.rotate(-q)
        g.type('SAQ', 0, 3, 147, light, 'center', '700 @ Georgia')
      }),
    )
    // Two different counters share the island. Guiderail and fascia align with
    // the long direction of the shop gallery.
    const shop = local(628.43, mall, 278.29)
    shop.b(0, 0.49, 0, 4.695, 0.969, 6.69, '#392526')
    shop.b(0, 0.983, 0, 4.803, 0.058, 6.78, white, true)
    shop.b(0, 1.51, -0.25, 2.02, 3.012, 4.88, '#4c3026')
    shop.b(0, 3.21, 0, 4.843, 0.23, 6.716, '#ede4d7', true)
    for (let s of [-1, 1]) {
      const l = local(628.43 + s * 2.315, mall, 278.29, s * q)
      iceCounter(local(628.43 + s * 2.31, mall, 276.79, s * q), 3.287)
      l.b(-s * 1.701, 0.51, 0.068, 3.288, 0.981, 0.421, '#553d30')
      l.b(-s * 1.701, 1.034, 0.068, 3.29, 0.066, 0.539, white, true)
      l.p(-s * 1.701, 1.815, -1.266, 3.29, 1.605, stock(4))
      l.b(-s * 1.701, 2.747, -0.11, 3.325, 0.622, 0.232, white, true)
      sign(l, -s * 1.701, 2.76, 0.019, 2.91, 0.439, 'Sushi Shop', white, '#802b21')
      for (let i = 0; i < 3; i++) {
        const a = -s * (0.43 + i * 0.255)
        C(...l.pos(a, 1.209, -0.011), 0.072, 0.315, white, 0.103, 14)
        for (let j = 0; j < 6; j++)
          C(...l.pos(a, 1.342 + j * 0.027, -0.011), 0.103, 0.012, silver, 0.104, 12)
      }
      l.b(-s * 1.869, 1.162, -0.056, 0.155, 0.23, 0.125, metal)
      l.b(-s * 1.869, 1.343, -0.056, 0.443, 0.292, 0.056, coal)
      l.b(-s * 1.869, 1.341, -0.019, 0.403, 0.244, 0.019, '#80979d')
    }
    iceCounter(local(628.43, mall, 274.978, pi), 4.992)
    shop.p(0, 1.826, 2.912, 4.454, 1.61, stock(4))
    shop.p(0, 1.343, 3.36, 4.561, 0.704, glazing, 'white', 2)
    shop.b(0, 2.836, 3.189, 4.822, 0.546, 0.201, white, true)
    sign(shop, 0, 2.836, 3.3, 3.28, 0.479, 'Sushi Shop', white, '#7b3926')
    for (let s of [-1, 1]) {
      let l = local(630.26, mall, 275.59, s > 0 ? 0 : pi)
      l.b(0, 4.433, s * 0.017, 22.67, 1.264, 0.212, white, true)
      sign(l, 0, 4.43, 0.174, 8, 0.708, s > 0 ? 'GRANDE-PLACE' : 'PALAIS DES CONGRÈS   ↓', white, coal)
      rail(l, 0, 5.061, 0, 22.65)
    }
    sign(
      local(634.87, mall, 285.21),
      0,
      2.756,
      0,
      3.611,
      0.389,
      '↑  Grande-Place  •  Fontaine',
      white,
      coal,
    )
    finish()
  }
  function fixtures() {
    for (let [x, z, w, d, kind] of counters) {
      const y = z > 401.85 || (x < 612 && z > 390) ? upper : z > 315 ? lower : mall
      if (kind === 'tree') plant(x, y, z, w)
      if (kind === 'bin') bin(x, y, z)
      if (kind === 'pier') {
        B(x, y + 1.872, z, w * 2, 3.811, d * 2, z > 301 ? '#422f29' : amber, 0, 0, 0, true)
        B(x, y + 0.228, z, 2 * w + 0.04, 0.456, 2 * d + 0.054, dark)
        for (let i = 1; i < 6; i++) B(x, y + 0.606 * i, z, 2 * w + 0.021, 0.011, 2 * d + 0.03, metal)
      }
      if (kind === 'bar') {
        B(x, y + 0.963, z, w * 2, 0.11, 0.873, '#a97e4b')
        B(x, y + 0.446, z, w * 1.94, 0.898, 0.084, coal)
        B(x, y + 2.354, z, w * 2, 0.055, 0.073, coal)
        for (let i of [-1, 1]) B(x + i * (w - 0.04), y + 1.194, z, 0.058, 2.393, 0.072, dark)
        for (let j = x - w + 0.411; j < x + w; j += 0.692) {
          add(new T.SphereGeometry(0.091, 9, 7), j, y + 2.219, z, 0, 0, 0, light, null, true)
          G(j, y + 2.22, z + 0.116, 0.971, 0.971, '#bb8556')
          for (let k of [-1, 1]) {
            C(j, y + 0.312, z + k * 0.601, 0.033, 0.62, coal)
            C(j, y + 0.652, z + k * 0.601, 0.191, 0.093, '#8e6850')
            B(j, y + 0.838, z + k * 0.796, 0.333, 0.267, 0.053, '#88634f')
          }
        }
        S(x, y, z, w * 3, 2.39)
      }
      if (kind === 'sign') {
        B(x, y + 1.16, z, 0.818, 2.332, 0.418, coal)
        for (let s of [-1, 1]) {
          const l = local(x, y, z, s > 0 ? 0 : pi)
          l.p(
            0,
            1.19,
            0.22,
            0.73,
            1.98,
            art('Bornes', 274, 641, (g) => {
              g.rectFill('#142328')
              for (let [i, t] of [
                'RÉPERTOIRE',
                'SAQ',
                'Stokes',
                'Restaurants',
                'Ascenseurs',
                'Métro',
                'Guy-Favreau',
              ].entries())
                g.type(t, 24, 56 + i * 63, 26, white, 'left')
              g.type('↑', 123, 548, 106, '#ba8ae8')
            }),
          )
        }
      }
      if (kind === 'info') {
        B(x, y + 0.526, z, 6.44, 1.055, 2.78, white)
        B(x, y + 1.118, z, 6.61, 0.127, 2.862, metal)
        C(x, y + 1.944, z, 0.054, 1.711, dark)
        P(
          x,
          y + 2.841,
          z,
          0.956,
          0.956,
          art('Mall info', 192, 192, (g) => {
            g.rectFill(coal)
            g.disc(96, 96, 82, light)
            g.type('i', 96, 115, 147, dark)
          }),
        )
      }
    }
  }
  function tower(x, z) {
    // Cast concrete piers have open, six-sided cut-outs on each face.
    const l = local(x, mall, z)
    l.b(0, 2.572, 0, 3.12, 5.144, 3.12, '#534a41')
    l.b(0, 5.06, 0, 3.32, 0.228, 3.32, metal)
    for (let k = 0; k < 4; k++) {
      const a = q * k,
        L = local(x, mall, z, a)
      L.b(0, 1.586, 1.564, 1.042, 3.172, 0.04, '#272422')
      L.b(0, 3.793, 1.591, 1.103, 0.111, 0.075, metal)
      for (let v of [-0.98, 0.98]) {
        L.b(v, 5.25, 1.353, 0.548, 0.246, 0.658, dark)
        L.g(v, 5.629, 1.31, 2.13, 4.781, '#b0753d')
      }
      for (let j = 0; j < 5; j++) {
        const mask = new T.Shape(),
          hole = new T.Path(),
          h = 3.66
        mask.moveTo(-1.225, 0)
        mask.lineTo(-1.225, h)
        mask.lineTo(1.225, h)
        mask.lineTo(1.225, 0)
        mask.closePath()
        hole.moveTo(0, 0.486)
        hole.lineTo(0.872, 1.235)
        hole.lineTo(0.872, 2.434)
        hole.lineTo(0, 3.174)
        hole.lineTo(-0.872, 2.434)
        hole.lineTo(-0.872, 1.235)
        hole.closePath()
        mask.holes.push(hole)
        const mesh = new T.ExtrudeGeometry(mask, { depth: 0.241, bevelEnabled: false })
        add(mesh, ...L.pos(0, 5.12 + j * h, 0.983), 0, a, 0, '#d7c6af')
        L.b(0, 5.118 + j * h, 1.224, 2.46, 0.027, 0.013, metal)
      }
    }
  }
  function roofGrid() {
    // The roof deck is about 24 m above the Grande-Place. A diagonal
    // lattice between the towers carries recessed lamps and skylights.
    const h = mall + 24
    B(618.45, h + 0.48, 251.58, 65.77, 0.311, 104.71, beige)
    const grid = local(617.6, h, 241.3, pi / 4),
      n = 4.52
    for (let i = -12; i <= 12; i++) {
      grid.b(i * n, -0.256, 0, 0.416, 1.045, 116, '#806a51')
      grid.b(0, -0.241, i * n, 116, 0.998, 0.419, '#977b5a')
      grid.b(i * n, -0.782, 0, 0.461, 0.043, 116, '#76624d')
      for (let j = -12; j <= 12; j++) {
        let u = (i + 0.5) * n,
          v = (j + 0.5) * n,
          [x, , z] = grid.pos(u, 0, v)
        if (x < 584 || x > 652 || z < 200 || z > zLimit(x)) continue
        const lit = (i * 7 + j * 3) % 11 === 0 || (Math.abs(z - 241.3) > 21 && Math.abs(x - 618) < 5)
        grid.b(
          u,
          0.165,
          v,
          n - 0.376,
          0.186,
          n - 0.376,
          lit ? '#e9faff' : random() > 0.49 ? '#ded2bc' : '#e5c9b1',
          true,
        )
        if (lit) {
          for (let t of [-1, 0, 1]) grid.b(u + t * 1.15, 0.017, v, 0.061, 0.138, 4.109, silver)
        } else {
          B(x, h - 0.093, z, 1.174, 0.319, 1.164, metal)
          B(x, h - 0.271, z, 0.984, 0.082, 0.984, white, 0, 0, 0, true)
          C(x, h - 0.34, z, 0.252, 0.068, white)
          G(x, h - 0.41, z, 3.646, 3.646, '#a7835d', 0, q)
        }
      }
    }
    function zLimit(x) {
      return x > 613 && x < 646 ? 308 : 280
    }
    // Small truss-mounted floods under the main coffer grid.
    for (let side of [-1, 1]) {
      const l = local(fountain.x, mall + 19.96, fountain.z + side * 12.74)
      for (let t of [-1, 1]) l.b(0, t * 0.173, 0, 29.44, 0.074, 0.215, coal)
      for (let i = 0; i < 48; i++) {
        const x = (i - 24) * 0.609
        R(l.pos(x, 0.172, 0), l.pos(x + 0.608, -0.172, 0), 0.026, dark)
        if (i % 4 === 0) {
          R(l.pos(x, 0, 0), l.pos(x, 3.81, 0), 0.019, dark)
          C(...l.pos(x, -0.438, 0), 0.168, 0.477, coal, 0.135, 10)
          l.b(x, -0.685, 0, 0.228, 0.024, 0.221, '#ffebc4', true)
          G(...l.pos(x, -0.714, 0), 1.454, 1.459, '#e0b770', 0, q)
        }
      }
    }
    // Suspended light sculpture above the water.
    const { x, z } = fountain
    B(x, h - 2.11, z, 16.27, 0.41, 16.27, dark, pi / 4)
    B(x, h - 2.353, z, 15.67, 0.108, 15.67, '#946f6f', pi / 4, 0, 0, true)
    for (let k of [-1, 1])
      for (let s of [-1, 1])
        R([x + 6 * k, h - 2.035, z + 4 * s], [x + 6 * k, h, z + 4 * s], 0.043, metal)
    for (let j = 0; j < 55; j++) {
      const a = j * 2.4,
        r = 5.182 * Math.sqrt(j / 55)
      const X = x + r * Math.cos(a),
        Z = z + r * Math.sin(a),
        drop = 2.31 + random() * 5.28
      C(X, h - 2.47 - drop * 0.5, Z, 0.024, drop, '#d9a4a4', 0.024, 6)
      B(
        X,
        h - 2.47 - drop * 0.5,
        Z,
        0.039,
        drop,
        0.048,
        ['#ffcebb', '#e4ddfe', '#fbaec7'][j % 3],
        0,
        0,
        0,
        true,
      )
      G(X, h - 2.51 - drop, Z, 0.54, 0.54, '#df7b7e')
    }
  }
  function square() {
    for (const [x, z, , , kind] of counters) if (kind === 'tower') tower(x, z)
    for (const [x, z, a] of oblique) {
      const l = local(x, mall, z, a)
      // Put the foot of each diagonal bank toward the centre of the room.
      bank(local(...l.pos(0, 0, -5.36), a + pi), 10.72, deck - mall)
      l.b(0, 2.22, 0, 5.768, 0.472, 11.774, white, true, -Math.atan2(5.06, 10.72))
      l.b(0, 0.466, 0, 5.63, 0.932, 9.162, '#302824')
    }
    finish()
    const wings = [
      [
        588.21,
        241.3,
        q,
        69.16,
        ['Maison', 'Bijoux', 'Chaussures', 'Centre photo', 'Boulangerie', 'Renaud-Bray', 'Yves Rocher'],
      ],
      [
        648.79,
        241.3,
        -q,
        69.16,
        ['Stokes', 'Lunetterie', 'Café', 'Mode', 'Sport', 'Cuisine', 'La Crémière'],
      ],
      [
        618.5,
        207.22,
        0,
        61.17,
        ['Café', 'Bagages', 'Boulangerie', 'Place des Arts', 'Chocolats', 'Mode', 'Services'],
      ],
      [603.44, 275.56, pi, 31.38, ['Yves Rocher', 'Renaud-Bray', 'Bijoux']],
      [645.38, 275.56, pi, 8.18, ['Stokes']],
    ]
    for (let [x, z, a, w, brands] of wings) {
      const l = local(x, mall, z, a),
        nb = brands.length,
        bay = w / nb
      for (let j = 0; j < nb; j++) {
        const u = (j + 0.5) * bay - w / 2
        display(local(...l.pos(u, 0, 0), a), bay, brands[j], (j + 2) % 5, j === 0 ? '#523b32' : coal)
        const L = local(...l.pos(u, 5.06, 0), a)
        L.p(0, 1.726, 0.027, bay - 0.112, 3.487, stock(j % 5), '#d0b798')
        L.p(0, 1.735, 0.086, bay, 3.526, glazing, '#adbbcb', 2)
        L.b(0, 3.784, 0.095, bay, 0.549, 0.216, dark)
        for (let k = -2; k <= 2; k++) L.b((k * bay) / 5, 1.62, 0.135, 0.057, 3.38, 0.064, metal)
        if (j % 2 === 0)
          sign(
            L,
            0,
            3.776,
            0.248,
            4.07,
            0.5,
            ['Galerie', 'Boutiques', 'LILIANNE', 'Restaurants'][j / 2],
            dark,
          )
      }
      sheet(x, mall + 8.91, z, w + 0.211, 15.21, a, stone)
      const side = Math.abs(Math.sin(a)) > 0.5
      for (let k = 0; k < (side ? 3 : 1); k++) {
        const h = 5.06 + k * 4.684
        for (let j = 0; j < nb; j++) {
          const u = (j + 0.5) * bay - w * 0.5,
            v = side ? 4.954 + Math.max(0, 2 - Math.abs(j - 3)) * 1.26 : 5.452
          l.b(u, h - 0.73, v * 0.5 - 0.043, bay + 0.043, 1.463, v + 0.16, '#c8bfb0')
          l.b(u, h - 0.466, v + 0.044, bay, 0.874, 0.092, '#e9e2d6', true)
          l.b(u, h - 1.104, v + 0.044, bay, 0.378, 0.118, '#70645b')
          l.b(u, h - 0.918, v + 0.059, bay, 0.031, 0.052, '#acaaa1')
          l.b(u, h - 0.101, v + 0.06, bay, 0.079, 0.074, white, true)
          rail(l, u, h, v - 0.099, bay)
          if (side && j > 0 && j < 6) l.b(u - bay * 0.5, h + 0.486, v - 0.631, 0.176, 1.01, 1.331, metal)
          for (let i = -2; i <= 2; i++) {
            discLight(...l.pos(u + i * bay * 0.19, h - 1.49, v - 1.117), 0.091)
            if (k === 0) discLight(...l.pos(u + i * bay * 0.19, h - 1.49, 1.558), 0.072)
          }
          if (k === 0 && j % 2 === 1) plant(...l.pos(u, h, v - 0.61), 0.49)
          if (k > 0) {
            l.b(u, h - 2.78, 0.131, bay, 3.13, 0.21, '#464343')
            for (let n = -2; n <= 2; n++) {
              l.b(u + (n * bay) / 5, h - 2.88, 0.279, bay / 5 - 0.08, 3.381, 0.098, '#625c57')
              l.b(u + (n * bay) / 5, h - 4.22, 0.357, bay / 5, 0.092, 0.26, light, true)
            }
          }
        }
      }
      const sky = !side && z < 210
      if (sky) {
        l.b(5, 12.722, 1.46, 21.36, 15.27, 0.352, '#e8f1ff', true)
        for (let k = -3; k <= 3; k++) {
          let x = 5 + 2.82 * k,
            hh = 4.68 + random() * 6.42
          l.b(x, 5.118 + hh / 2, 1.702, 2.77, hh, 0.094, '#c9c8c0', true)
          for (let i = 0; i < Math.floor(hh / 1.049); i++)
            for (let j of [-1, 0, 1])
              l.b(x + j * 0.823, 5.713 + 1.031 * i, 1.771, 0.6, 0.58, 0.042, '#a4b6c3', true)
        }
        l.p(5, 12.722, 1.813, 21.36, 15.27, glazing, '#bce8ff', 2)
        for (let s of [-1, 1]) {
          const banner = local(x + 5 + 13.982 * s, mall, z + 2)
          banner.b(0, 11.14, 0.161, 3.419, 9.122, 0.12, s > 0 ? '#267a90' : '#a94048')
          banner.p(
            0,
            11.14,
            0.241,
            3.37,
            9.069,
            art('north banner' + s, 244, 616, (g) => {
              g.rectFill(s > 0 ? '#267a90' : '#a94048')
              g.translate(119, 310)
              g.rotate(-q)
              g.type(s > 0 ? 'Célébrez' : 'Savourez', 0, 0, 84, 'white')
            }),
          )
        }
        for (let j = -5; j <= 5; j++) l.b(5 + j * 2.046, 12.748, 1.778, 0.091, 15.6, 0.327, metal)
        for (let j = 0; j < 7; j++) l.b(5, 5.26 + j * 2.4, 1.78, 21.735, 0.071, 0.275, metal)
        sign(l, 5, 4.34, 5.54, 8.22, 0.699, 'PLACE DES ARTS    ↑', white, coal)
      }
      for (let j = 0; j < Math.ceil(w / 2.906); j++) {
        const u = ((j + 0.5) * w) / Math.ceil(w / 2.906) - w / 2
        l.b(u, 21.035, 0.136, 2.898, 4.4, 0.178, '#dceeff', true)
        l.b(u + 1.4, 21.044, 0.278, 0.095, 4.67, 0.188, dark)
        l.b(u, 21.089, 0.291, 2.908, 0.081, 0.166, metal)
      }
      finish()
    }
    for (let s of [-1, 1]) {
      const l = local(624.8 + s * 12.7, mall, 262.53, -s * q)
      for (let k = 0; k < 2; k++) {
        const u = k === 0 ? 0 : 4.82
        const l2 = local(...l.pos(u, 0, 0), -s * q)
        l2.b(0, 13.68, 0, 2.131, 8.303, 0.043, ['#c93c4a', '#2278a1'][k], true)
        for (let side of [-1, 1])
          R(l2.pos(side * 0.947, 17.8, 0), l2.pos(side * 0.947, 23.5, 0), 0.014, dark)
        const label = art('colours' + k, 166, 640, (g) => {
          g.rectFill(k ? '#2678a2' : '#b93451')
          g.translate(88, 318)
          g.rotate(-q)
          g.type(k ? 'Célébrez' : 'Savourez', 0, 0, 62, 'white')
        })
        l2.p(0, 13.68, 0.034, 2.112, 8.301, label)
      }
    }
    roofGrid()
    finish()
  }
  gallery()
  await pause()
  tunnel()
  await pause()
  lowerHall()
  await pause()
  shops()
  await pause()
  fixtures()
  await pause()
  square()
  return buildFountain(scene, mall)
}
