import { risers } from './elevations.js'
import * as T from 'three'
import { grain } from '../art.js'
import { edges, point, rayons, riopelleHall, palais } from './network.js'
import { cdpDoors, riopellePillars } from './navigation.js'

const pi = Math.PI,
  half = pi / 2
const angle = (e) => Math.atan2(-e.ux, -e.uz)
const steel = '#a5a8a8',
  coal = '#25282c',
  metal = '#67696b',
  stone = '#ded9c9',
  white = '#fffef2',
  led = '#fff5d2',
  yellow = '#e8ce46'
export const palaisCeilings = {
  cdpRamp: 3.34,
  cdpWhite: 3.39,
  cdpBlue: 3.39,
  rotunda: 3.61,
  cdpEast: 3.49,
  cdpDay: 5.45,
  cdpHall: 3.84,
  cdpJunction: 4.55,
  palSteps: 3.6,
  citron: 3.15,
  palLift: 4.94,
  palTop: 5.32,
  riopelle: 17.9,
}
export const onPalais = (e) => Object.hasOwn(palaisCeilings, e.kind)
export const ceilingTone = (k) =>
  k === 'riopelle'
    ? '#484749'
    : k === 'citron' || k === 'palLift'
      ? '#a99953'
      : k === 'cdpHall' || k === 'cdpJunction'
        ? '#aaa99d'
        : '#e4e2dc'
export function palaisLeg({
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
  const at = (e, t = 0) => {
    const p = point(e, t)
    return local(p.x, p.y, p.z, angle(e))
  }
  const surface = (id, draw, w = 512, h = 512) => art('riopelle ' + id, w, h, draw)
  const gradient = (g, colors, graininess = 5) => {
    const grad = g.createLinearGradient(0, 0, 0, g.canvas.height)
    for (const [p, c] of colors) grad.addColorStop(p, c)
    g.rectFill(grad)
    grain(g, graininess)
  }
  const glaze = (blue) =>
    surface(blue ? 'cobalt' : 'opal', (g) => {
      gradient(
        g,
        blue
          ? [
              [0, '#223850'],
              [0.5, '#3c6183'],
              [0.91, '#799cc2'],
              [1, '#c3e8f3'],
            ]
          : [
              [0, '#89a3a9'],
              [0.47, '#aec3be'],
              [0.77, '#d4e2dc'],
              [0.93, '#ecf7f7'],
              [1, '#fcffff'],
            ],
      )
      for (let i = 0; i < 3; i++) {
        const x = i * 171
        g.rectFill('#3b4f592b', x, 0, 2, 512)
        g.rectFill('#ffffff43', x + 2, 0, 1, 512)
        const glow = g.createLinearGradient(x, 0, x + 171, 0)
        glow.addColorStop(0, '#e2f7ff00')
        glow.addColorStop(0.49, '#e2f7ff14')
        glow.addColorStop(0.55, '#efffff23')
        glow.addColorStop(0.63, '#e2f7ff07')
        glow.addColorStop(1, '#ffffff00')
        g.rectFill(glow, x, 0, 171, 512)
      }
    })
  const opal = glaze(false),
    cobalt = glaze(true)
  const marble = surface('porcelain', (g) => {
    g.rectFill('#dcd7cf')
    for (let j = 0; j < 7; j++) {
      g.rectFill('#817b75', 0, (j * 512) / 7, 512, 1.52)
      g.rectFill('#faf5ed', 0, (j * 512) / 7 + 1.5, 512, 0.7)
    }
    for (let i = 0; i < 3; i++) g.rectFill('#9e9990', (i * 512) / 3, 0, 1, 512)
    grain(g, 14)
  })
  const spot = surface('sconce', (g) => {
    g.clearRect(0, 0, 512, 512)
    for (let i = 0; i < 512; i++) {
      const t = i / 512,
        r = 0.032 + 0.466 * Math.sqrt(t)
      const d = g.createLinearGradient(0, 0, 512, 0)
      d.addColorStop(0.5 - r, '#ffeedc00')
      d.addColorStop(0.5, 'rgba(255,233,194,' + 0.8 * Math.pow(1 - t, 1.32) + ')')
      d.addColorStop(0.5 + r, '#ffeecc00')
      g.rectFill(d, 0, i, 512, 1)
    }
  })
  const limestone = surface('slate', (g) => {
    g.rectFill('#3d3b38')
    for (let j = 0; j < 16; j++)
      for (let i = -1; i < 6; i++) {
        const shade = 68 + Math.round(47 * (0.5 + 0.5 * Math.sin(171 * i + 21 * j * j)))
        g.rectFill(
          'rgb(' + shade + ',' + (shade - 1) + ',' + (shade - 6) + ')',
          128 * i + ((j * 37) % 128),
          32 * j,
          127,
          31,
        )
      }
    grain(g, 27)
  })
  const grille = surface('vent', (g) => {
    g.rectFill('#252727')
    for (let x = 0; x < 512; x += 18) {
      g.rectFill('#69675e', x, 0, 9, 512)
      g.rectFill('#aeaba0', x, 0, 3, 512)
    }
  })
  const sheen = surface('nickel', (g) =>
    gradient(
      g,
      [
        [0, '#77746d'],
        [0.23, '#afafb1'],
        [0.31, '#e7e2d9'],
        [0.39, '#a5a2a0'],
        [0.78, '#5f6163'],
        [0.84, '#858588'],
        [1, '#3e4144'],
      ],
      14,
    ),
  )
  const media = surface(
    'light wall',
    (g) => {
      gradient(g, [
        [0, '#6a9fc4'],
        [0.43, '#d7dfd3'],
        [0.48, '#3f726f'],
        [1, '#153b52'],
      ])
      for (let i = 0; i < 41; i++) {
        const x = i * 27,
          y = 145 + Math.sin(7 * i) * 53 + 28 * Math.sin(0.19 * i)
        g.rectFill('#263f51', x, y, 26, 244 - y)
        for (let j = y + 6; j < 225; j += 8) g.rectFill('#b6d0d2', x + 2, j, 20, 3)
      }
      for (let j = 0; j < 146; j++)
        g.rectFill('#deded639', (41 * j) % 950, 255 + j * 1.6, (65 * j) % 122, 2)
      g.type('MONTRÉAL', 515, 359, 67, white, 'center', 'bold @ Arial')
    },
    1024,
    512,
  )
  function board(e, t, front, back) {
    const w = Math.min(e.width - 0.55, 4.26),
      { pos, b } = at(e, t)
    const h = 2.586
    b(0, h, 0, w, 0.384, 0.099, coal, true)
    for (const v of [-1, 1]) {
      b(v * w * 0.409, (roof(e) + h) / 2, 0, 0.018, roof(e) - h, 0.02, metal)
      P(
        ...pos(0, h, v * 0.053),
        w - 0.082,
        0.334,
        lettering(v > 0 ? front : back, coal, white, 89),
        angle(e) + (v < 0 ? pi : 0),
      )
    }
  }
  function wall(w, ry, d, y, h) {
    const { a, b: end, e, side, cap } = w,
      k = e.kind
    if (k === 'riopelle') return
    const H = h + Math.abs(e.rise),
      blue = k === 'cdpBlue' && side > 0,
      rot = k === 'rotunda'
    const frosted =
      blue || (side < 0 && ['cdpWhite', 'cdpBlue', 'rotunda', 'cdpEast', 'cdpDay'].includes(k))
    const n = cap || rot ? 1 : Math.max(1, Math.round(d / (frosted ? 4.22 : 4.4))),
      u = d / n
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n
      const l = local(a.x + (end.x - a.x) * t, y, a.z + (end.z - a.z) * t, ry),
        { b, p, pos } = l
      if (cap) {
        b(0, H / 2, -0.027, u + 0.035, H, 0.081, '#b0ada5')
        continue
      }
      if (frosted) {
        // 150 mm sill and the strip of light behind the lower edge of the glass.
        b(0, 0.105, -0.045, u + 0.035, 0.208, 0.152, metal)
        p(0, 0.116, 0.038, u + 0.015, 0.209, sheen)
        p(0, H * 0.5 + 0.1, -0.002, u + 0.016, H - 0.178, blue ? cobalt : opal)
        b(0, 0.237, 0.022, u + 0.004, 0.061, 0.026, blue ? '#9ac5d5' : '#f2fffe', true)
        l.g(0, 0.258, 0.076, u * 1.636, 1.11, blue ? '#32567b' : '#729394')
        if (!rot) {
          const c = blue ? '#7ab2d9' : '#cfe2dc'
          b(0, H * 0.46, 0.011, u, 0.019, 0.012, c)
          if (!blue) {
            for (let v of [-1, 1]) {
              const x = v * u * 0.255
              B(...pos(x, H - 0.567, 0.034), 0.131, 0.173, 0.047, steel, ry)
              B(...pos(x, H - 0.567, 0.064), 0.075, 0.113, 0.036, '#535958', ry)
            }
          }
        }
        if (k === 'cdpDay') b(0, H / 2, 0.092, 0.151, H, 0.197, '#bec9cb')
        continue
      }
      b(0, H / 2, -0.088, u + 0.028, H, 0.165, stone)
      b(0, 0.059, 0.014, u, 0.116, 0.05, metal)
      if (k === 'cdpHall' || k === 'cdpJunction') {
        const dark = side > 0
        p(0, H / 2, 0.013, u + 0.01, H, dark ? limestone : opal, dark ? '#8a8b88' : '#b9bbbb')
        b(u * 0.5 - 0.012, H / 2, 0.027, 0.026, H, 0.076, dark ? '#837e6d' : steel)
        b(0, 0.1, 0.04, u, 0.189, 0.092, dark ? '#444039' : metal)
        if (k === 'cdpHall' && i % 4 === 1 && dark) {
          p(0, H * 0.51, 0.071, u - 0.23, 1.891, media)
          for (let v of [-1, 1]) b(v * (u * 0.5 - 0.143), H * 0.51, 0.093, 0.054, 1.944, 0.087, coal)
          l.g(0, H * 0.49, 0.12, u * 1.21, 2.572, '#394c52')
        } else if (!dark && k === 'cdpHall' && i % 4 === 3) {
          p(
            0,
            1.611,
            0.061,
            u - 0.38,
            0.398,
            lettering('Palais des congrès    →', '#b8ceca', '#476866', 75),
          )
        } else if (dark) {
          b(-u * 0.441, H * 0.5, 0.038, 0.112, H, 0.095, led, true)
          l.g(-u * 0.436, H * 0.49, 0.141, 0.993, H * 1.52, '#eed7a0')
        }
        if (k === 'cdpJunction' && !dark) {
          p(0, 1.72, 0.067, u - 0.11, 2.19, media)
          for (let j = 0; j <= 3; j++)
            b((j / 3 - 0.5) * (u - 0.096), 1.72, 0.094, 0.024, 2.21, 0.025, coal)
        }
        if (k === 'cdpJunction' && dark && i === 1) {
          b(0, 1.379, 0.063, u - 0.07, 2.756, 0.12, coal)
          for (let v of [-1, 1]) {
            p(v * 0.881, 1.263, 0.144, 1.67, 2.409, sheen)
            p(v * 0.881, 1.263, 0.157, 1.587, 2.216, opening.glass, 'white', 2)
            b(v * 0.16, 1.192, 0.232, 0.051, 0.868, 0.112, steel)
          }
          p(0, 2.609, 0.14, u - 0.22, 0.292, lettering('Centre de commerce mondial', coal, white, 88))
        }
      } else if (['citron', 'palSteps', 'palLift', 'palTop'].includes(k)) {
        const gold = (side < 0 && k !== 'palTop') || k === 'palLift'
        if (gold) {
          b(0, H / 2, 0.014, u + 0.008, H, 0.042, yellow, true)
          for (let j = 1; j < H / 0.342; j++) b(0, j * 0.342, 0.04, u, 0.014, 0.017, '#b09a33')
          b(0, 0.102, 0.051, u, 0.172, 0.052, coal)
        } else p(0, H / 2, 0.013, u + 0.021, H, limestone)
        if (!e.rise) {
          b(0, H - 0.225, 0.089, u - 0.071, 0.069, 0.108, led, true)
          l.g(0, H - 0.229, 0.167, u * 1.412, 1.76, '#ffc962')
          if (i === 2 && gold) {
            b(0, 1.081, 0.06, 1.034, 2.162, 0.087, '#c6ad40')
            b(0.351, 1.035, 0.151, 0.171, 0.042, 0.105, steel)
            for (let v of [-1, 1]) b(v * 0.534, 1.092, 0.085, 0.032, 2.186, 0.099, metal)
            b(0, 2.177, 0.083, 1.103, 0.043, 0.087, metal)
            p(0, 1.643, 0.12, 0.469, 0.181, lettering('SERVICE', coal, white, 86))
          }
        }
      } else {
        p(0, H / 2, 0.012, u + 0.008, H, marble)
        if (!rot && !e.rise && u > 2) {
          for (let j of [-1, 1]) {
            p(j * u * 0.246, H * 0.502, 0.025, u * 0.61, H * 0.996, spot, '#ecd8b7', 1)
            b(j * u * 0.246, H - 0.081, 0.153, 0.082, 0.041, 0.158, white, true)
          }
          if ((k === 'cdpWhite' || k === 'cdpEast') && i > 0 && i < n - 1) {
            p(0, 1.451, 0.029, u + 0.005, 0.138, sheen)
          }
        }
        if (rot && side > 0 && i === 0 && e.id % 2 === 0) {
          const q = pos(0, 0.021, 0.77)
          C(...q, 0.131, 0.037, metal)
          C(q[0], q[1] + 0.021, q[2], 0.097, 0.016, white)
          P(...pos(0, H * 0.5, 0.034), u * 2.1, H, spot, ry, '#ffd8ae', pi, 0, 1)
          G(...pos(0, 0.059, 0.77), 1.47, 1.47, '#f5cf9a', ry, half)
        }
      }
    }
  }
  function barrier({ e, t, center: p }) {
    const yaw = angle(e),
      { b, pos } = at(e, t),
      h = roof(e),
      w = e.width
    b(0, (h + 2.437) / 2, 0, w, h - 2.437, 0.224, '#8a8880')
    for (let s of [-1, 1]) {
      if (e.kind !== 'cdpRamp') b(s * 0.832, 1.218, 0, 0.109, 2.436, 0.13, steel)
      b(s * 2.502, 1.218, 0, 0.124, 2.436, 0.14, steel)
      const margin = w / 2 - 2.545
      b(s * (2.545 + margin / 2), 1.21, 0, margin + 0.051, 2.435, 0.09, metal)
    }
    if (e.kind === 'cdpRamp') {
      // The station-side frame is open at the head of the métro stairs.
      // A continuous view through it is visible from the far glazed bank.
      b(0, 2.69, 0, 4.97, 0.432, 0.251, '#33383a')
      b(-1.07, 1.213, 0, 0.216, 2.426, 0.24, steel)
      for (let s of [-1, 1]) {
        P(
          ...pos(0, 2.673, s * 0.13),
          2.71,
          0.238,
          lettering(s < 0 ? '↓   Métro' : 'Palais des congrès   ↑', '#242424', '#f6f5ed', 110),
          yaw + (s < 0 ? pi : 0),
        )
      }
      return
    }
    for (let row of [-1, 0, 1])
      for (let s of [-1, 1]) {
        const hinge = new T.Group(),
          offset = row * 1.665
        hinge.position.set(...pos(offset + s * 0.774, 0, 0))
        const part = (x, y, z, w, h, d, c, alpha = 1) => {
          const mesh = new T.Mesh(
            new T.BoxGeometry(w, h, d),
            new T.MeshBasicMaterial({
              color: c,
              opacity: alpha,
              transparent: alpha < 1,
              depthWrite: alpha === 1,
            }),
          )
          mesh.position.set(-s * x, y, z)
          hinge.add(mesh)
        }
        part(0.38, 1.2, 0, 0.757, 2.4, 0.018, '#b6cfd2', 0.17)
        for (let x of [0.033, 0.734]) part(x, 1.204, 0, 0.056, 2.414, 0.07, steel)
        part(0.38, 0.107, 0, 0.76, 0.187, 0.081, steel)
        part(0.38, 2.359, 0, 0.76, 0.104, 0.081, steel)
        part(0.38, 1.522, 0, 0.68, 0.067, 0.024, '#d8e1dc', 0.66)
        for (let v of [-1, 1]) {
          part(0.636, 1.136, 0.102 * v, 0.031, 0.764, 0.031, steel)
          for (let y of [0.801, 1.47]) part(0.636, y, 0.06 * v, 0.036, 0.043, 0.1, steel)
        }
        scene.add(hinge)
        opening.doors.push({
          e,
          p: { x: p.x - e.uz * offset, y: p.y, z: p.z + e.ux * offset },
          side: s,
          yaw,
          hinge,
          facing: 1,
          open: 0,
        })
      }
  }
  function incline(e) {
    const { d, rise, kind: k } = e
    const { pos, b } = at(e),
      pitch = Math.atan2(rise, d)
    if (k === 'palLift') {
      opening.escalator(at(e), 0, d, rise, true)
      opening.escalator(at(e), 1.44, d, rise, false)
      b(-1.486, rise / 2 + 0.135, -d / 2, 1.541, 0.447, e.length, graphite, false, pitch)
      b(-0.781, rise / 2 + 0.481, -d / 2, 0.107, 1.256, e.length, steel, false, pitch)
      return
    }
    if (k === 'palSteps') {
      const n = risers(k, rise)
      b(2.101, rise * 0.5 - 0.067, -d / 2, 1.956, 0.143, e.length, '#827f7a', false, pitch)
      for (let x of [2.859, 1.203])
        b(x, rise * 0.5 + 0.051, -d / 2, 0.075, 0.106, e.length, '#514e47', false, pitch)
      for (let j = 0; j < n; j++) {
        b(
          -0.982,
          ((j + 0.5) * rise) / n,
          (-(j + 0.5) * d) / n,
          4.217,
          rise / n,
          d / n + 0.007,
          '#a7a299',
        )
        b(-0.982, ((j + 1) * rise) / n + 0.006, (-(j + 0.062) * d) / n, 4.215, 0.014, 0.038, coal)
      }
    }
    if (k === 'palSteps') {
      for (let j = 0; j < 2; j++) {
        const i = j ? risers(k, rise) - 1 : 0
        b(
          -0.982,
          ((i + 1) * rise) / risers(k, rise) + 0.009,
          (-(i + 0.186) * d) / risers(k, rise),
          4.215,
          0.012,
          0.029,
          '#e7c67f',
          true,
        )
      }
    }
    const middle = k === 'palSteps' ? 1.12 : -1.07
    for (let x of [middle, e.width / 2 - 0.166, -e.width / 2 + 0.166]) {
      R(pos(x, 0.986, 0), pos(x, rise + 0.986, -d), 0.032, steel)
      for (let t of [0, 1]) {
        const z = -d * t,
          y = rise * t,
          tip = z + (t ? -0.36 : 0.36)
        R(pos(x, y + 0.986, z), pos(x, y + 0.986, tip), 0.032, steel)
        R(pos(x, y + 0.986, tip), pos(x, y + 0.847, tip), 0.032, steel)
        b(x, y + 0.024, z, 0.139, 0.043, 0.134, metal)
      }
      const n = Math.ceil(d / 1.392)
      for (let j = 0; j <= n; j++) {
        const u = j / n
        b(x, rise * u + 0.461, -u * d, 0.036, 1.025, 0.039, steel)
        if (x === middle) {
          const side = Math.sign(middle)
          b(x + side * 0.139, rise * u + 0.637, -u * d, 0.026, 0.667, 0.029, steel)
          b(x + side * 0.069, rise * u + 0.302, -u * d, 0.171, 0.028, 0.029, steel)
          b(x + side * 0.066, rise * u + 0.961, -u * d, 0.171, 0.029, 0.033, steel)
        }
      }
    }
    if (k === 'cdpRamp') {
      const cdpMat = art('cdp ribbed mat', 256, 512, (g) => {
        g.rectFill('#35312e')
        // Transverse charcoal/rubber traction ribbing with worn centre tread.
        for (let y = 0; y < 512; y += 8) {
          g.rectFill('#47423e', 0, y, 256, 3)
          g.rectFill('#24211f', 0, y + 5, 256, 2)
        }
        for (let x = 16; x < 240; x += 28) g.rectFill('#2a272555', x, 0, 2, 512)
        const wear = g.createLinearGradient(0, 0, 256, 0)
        wear.addColorStop(0, '#00000028')
        wear.addColorStop(0.28, '#7c756c1c')
        wear.addColorStop(0.5, '#8a827824')
        wear.addColorStop(0.72, '#7c756c1c')
        wear.addColorStop(1, '#00000028')
        g.rectFill(wear)
        g.rectFill('#9a9d9e', 0, 0, 7, 512)
        g.rectFill('#9a9d9e', 249, 0, 7, 512)
        grain(g, 18)
      })
      cdpMat.wrapS = cdpMat.wrapT = T.RepeatWrapping
      cdpMat.repeat.set(1, Math.max(2, Math.round(e.length / 2.2)))
      for (let x of [-1.801, 0.66]) {
        const mw = x < 0 ? 1.071 : 1.632
        b(x, rise / 2 + 0.011, -d / 2, mw, 0.017, e.length, '#3b3531', true, pitch)
        P(
          ...pos(x, rise / 2 + 0.021, -d / 2),
          mw - 0.02,
          e.length - 0.04,
          cdpMat,
          angle(e),
          'white',
          -half + pitch,
        )
      }
    }
  }
  const graphite = '#545255'

  function ceiling(e) {
    const k = e.kind,
      { b, pos } = at(e),
      h = roof(e),
      w = e.width,
      d = e.d
    if (k === 'rotunda' || k === 'riopelle') return
    const n = Math.max(1, Math.round(d / 2.24)),
      pitch = Math.atan2(e.rise, d)
    if (['citron', 'palLift', 'palSteps'].includes(k)) {
      for (let i = 0; i < 17; i++)
        b(
          ((i - 8) * w) / 17,
          h + e.rise / 2 - 0.034,
          -d / 2,
          w / 17 - 0.012,
          0.057,
          e.length,
          '#a99a5b',
          true,
          pitch,
        )
      for (let s of [-1, 1]) {
        const x = s * (w / 2 - 0.149)
        b(x, h + e.rise / 2 - 0.151, -d / 2, 0.205, 0.083, e.length * 0.98, led, true, pitch)
        if (!e.rise)
          P(
            ...pos(s * (w / 2 - 0.582), h - 0.088, -d * 0.5),
            0.334,
            d * 0.96,
            grille,
            angle(e),
            'white',
            half,
          )
      }
    } else if (k === 'cdpDay') {
      b(0, h - 0.044, -d / 2, w, 0.067, d, '#cae8fa', true)
      for (let i = 0; i <= 12; i++) {
        b(0, h - 0.36, (-i * d) / 12, w, 0.531, 0.096, '#9cabb6')
        if (i % 3 === 0)
          R(pos(-2.61, h - 0.69, (-i * d) / 12), pos(2.61, h - 0.69, (-i * d) / 12), 0.069, steel)
      }
      for (let j = -2; j <= 2; j++) b(j * 1.172, h - 0.219, -d / 2, 0.082, 0.253, d, steel)
    } else if (k === 'cdpHall' || k === 'cdpJunction') {
      for (let i = 0; i < 21; i++)
        b(((i - 10) * w) / 21, h - 0.064, -d / 2, w / 21 - 0.013, 0.128, d, '#bdbbb2', true)
      for (let i = 0; i < n; i++) {
        const z = (-(i + 0.5) * d) / n
        for (let side of [-1, 1]) {
          b(side * w * 0.348, h - 0.121, z, 0.192, 0.1, 1.391, metal)
          b(side * w * 0.348, h - 0.168, z, 0.095, 0.081, 1.279, led, true)
          for (let v of [-1, 1])
            b(side * w * 0.348 + v * 0.066, h - 0.187, z, 0.018, 0.04, 1.297, white, true)
          G(...pos(side * w * 0.348, h - 0.221, z), 1.293, 2.961, '#a2845b', angle(e), half)
        }
      }
    } else {
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n,
          y = h + t * e.rise
        for (let s of [-1, 1]) {
          const x = s * (w / 2 - 0.291)
          if (k === 'cdpBlue' || (s < 0 && ['cdpWhite', 'cdpEast'].includes(k))) continue
          discLight(...pos(x, y - 0.031, -t * d), 0.061)
        }
        if (i % 5 === 2) C(...pos(0, y - 0.031, -t * d), 0.053, 0.052, metal)
      }
    }
    if (e.rise) incline(e)
    finish()
  }
  function rotunda() {
    const { x, z } = rayons,
      y = edges.find((e) => e.kind === 'rotunda').a.y
    const h = palaisCeilings.rotunda
    // Glazed shell around the tapered blue core. Each face moves independently in perspective.
    C(x, y + 0.049, z, 1.181, 0.097, steel, 1.19, 32)
    C(x, y + 0.114, z, 1.112, 0.053, '#b3dafa', 1.11, 32)
    const texture = surface('blue core', (g) => {
      gradient(g, [
        [0, '#30567c'],
        [0.32, '#275783'],
        [0.71, '#254d78'],
        [0.95, '#30648d'],
        [1, '#517ea4'],
      ])
      for (let j = 0; j < 16; j++) {
        g.rectFill(j % 3 ? '#ffffff0a' : '#10234536', j * 32, 0, 32, 512)
        g.rectFill('#8ab3d453', j * 32, 0, 1, 512)
      }
    })
    add(
      new T.CylinderGeometry(0.73, 1.067, h - 0.09, 32),
      x,
      y + h / 2 + 0.045,
      z,
      0,
      0,
      0,
      '#e1edff',
      texture,
      true,
    )
    for (let j = 0; j < 16; j++) {
      const a = (j * pi) / 8,
        s = Math.sin(a),
        c = Math.cos(a)
      P(x + s * 1.112, y + h / 2, z + c * 1.112, 0.444, h, opening.glass, a, '#89c7ff', 0, 0, 2)
      B(x + s * 1.131, y + h / 2, z + c * 1.131, 0.017, h, 0.029, j % 3 ? '#6984a2' : '#bbc2c7', a)
    }
    C(x, y + h - 0.035, z, 1.16, 0.072, metal, 1.17, 32)
    S(x, y + 0.025, z, 4.431, 4.431, 0.7)
    for (let i = 0; i < 9; i++) {
      const a = (i * 2 * pi) / 9
      discLight(x + 3.58 * Math.sin(a), y + h, z + 3.23 * Math.cos(a), 0.057)
    }
  }
  const outdoors = surface(
    'place outside',
    (g) => {
      gradient(g, [
        [0, '#9cccdf'],
        [0.6, '#f3f7f7'],
        [1, '#c2cad1'],
      ])
      for (let j = 0; j < 7; j++) {
        const X = j * 241 - 73,
          Y = [130, 91, 8, 161, 58, 215, 178][j]
        g.rectFill(j % 2 ? '#bfccd3' : '#b4c6cd', X, Y, 238, 647)
        for (let y = Y + 6; y < 654; y += 37) {
          g.rectFill('#8198a7', X + 4, y, 230, 26)
          g.rectFill('#587688', X + 4, y, 230, 5)
          for (let i = 0; i < 9; i++) {
            g.rectFill('#becfd6', X + i * 26 + 2, y, 3, 29)
            if ((i + j) % 5 === 1) g.rectFill('#e3e8dc', X + i * 26 + 5, y + 5, 17, 4)
          }
        }
      }
      g.rectFill('#b2b8bb', 0, 655, 1536, 120)
      for (let j = 0; j < 14; j++) {
        const X = j * 121 + 26
        g.rectFill('#556364', X, 533, 4, 129)
        for (let k = 0; k < 75; k++) {
          g.disc(
            X + 53 * Math.sin(k * 29 + j) * Math.cos(k * 7),
            519 + 49 * Math.cos(13 * k),
            9 + 8 * Math.sin(k),
            k % 3 ? '#6d8b74' : '#93a67b',
          )
        }
      }
      grain(g, 15)
    },
    1536,
    768,
  )
  const tints = [
    '#abdef0',
    '#ff8187',
    '#ffe67c',
    '#a1d997',
    '#afe6dc',
    '#f495ac',
    '#bca2e8',
    '#bbddfd',
    '#f47d8c',
    '#fece8a',
  ]
  function lobby() {
    const { x0, x1, z0, z1 } = riopelleHall,
      y = palais.y,
      h = palaisCeilings.riopelle,
      depth = z1 - z0
    const facade = local(x0, y, (z0 + z1) / 2, half)
    const { pos, b, p } = facade
    p(0, 7, -8.51, 67, 22.1, outdoors)
    b(0, -0.168, -4.339, 59, 0.31, 8.819, '#c1c2c0', true)
    b(0, h - 0.193, -4.318, 58, 0.395, 8.72, '#dae6e7', true)
    for (let v of [-1, 1]) b(v * 26, h / 2, -4.274, 0.121, h, 8.68, '#d1d9dc')
    const unit = depth / 18
    // Tall individual panes, dark mullions and the paired entry doors at Place Riopelle.
    for (let i = 0; i < 18; i++) {
      const x = (i - 8.5) * unit
      b(x - unit / 2, h / 2, 0, 0.146, h, 0.26, '#353840')
      for (let j = 0; j < 4; j++) {
        const a = [0, 3.72, 8.12, 13.22, 17.93],
          height = a[j + 1] - a[j],
          Y = a[j] + height / 2
        const clear = j === 0 && i > 11
        const color = clear ? '#d5f3ff' : tints[(i + (j === 2 ? 4 : 0)) % 10]
        const mat = new T.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: clear ? 0.16 : 0.55,
          depthWrite: false,
          side: T.DoubleSide,
        })
        const window = new T.Mesh(new T.PlaneGeometry(unit - 0.059, height), mat)
        window.position.set(...pos(x, Y, -0.023))
        window.rotation.y = half
        scene.add(window)
        b(x, a[j], 0, unit, 0.128, 0.257, '#343637')
        if (clear) {
          for (let v of [-1, 1]) {
            b(x + v * 0.528, 1.238, 0.171, 0.977, 2.475, 0.227, '#8f9a9e')
            p(x + v * 0.53, 1.36, 0.294, 0.881, 2.082, opal)
            b(x + v * 0.53, 0.993, 0.345, 0.796, 0.062, 0.062, coal)
          }
          b(x, 2.684, 0.123, unit, 0.42, 0.311, coal)
          p(x, 2.676, 0.286, unit - 0.185, 0.27, lettering('SORTIE', coal, white, 97))
        }
      }
      if (i % 3 === 0) {
        b(x - unit / 2, h / 2, 0.372, 0.306, h, 0.554, '#693339')
        for (let j = 0; j < 6; j++)
          b(x - unit / 2, 1.85 + j * 2.76, 0.659, 0.119, 1.84, 0.023, '#372b31')
      }
    }
    // Open switchback stairs rise just inside the west wall.
    for (let i = 0; i < 2; i++) {
      const sign = i ? 1 : -1,
        base = i ? 5.184 : 0,
        z = i ? 3.92 : 1.96
      for (let j = 0; j < 32; j++) {
        const x = 1.61 + sign * (j - 16) * 0.315,
          y = base + (j + 1) * 0.162
        b(x, y - 0.097, z, 0.324, 0.193, 1.97, '#8b8a82')
        b(x, y + 0.011, z - sign * 0.012, 0.282, 0.027, 1.941, '#444339')
        if (j % 4 === 0) b(x, y + 0.576, z + 0.938, 0.034, 1.125, 0.034, steel)
      }
      for (let s of [-1, 1]) {
        const glass = new T.Mesh(
          new T.PlaneGeometry(11.39, 1.052),
          new T.MeshBasicMaterial({
            color: '#d8eeef',
            opacity: 0.38,
            transparent: true,
            depthWrite: false,
            side: T.DoubleSide,
          }),
        )
        glass.position.set(...pos(1.61, base + 3.189, z + s * 0.927))
        glass.rotation.set(0, half, sign * 0.475, 'YXZ')
        scene.add(glass)
        R(
          pos(1.61 - sign * 5.16, base + 1.235, z + s * 0.977),
          pos(1.61 + sign * 5.04, base + 6.398, z + s * 0.977),
          0.048,
          steel,
        )
        R(
          pos(1.61 - sign * 5.16, base - 0.07, z + s * 0.826),
          pos(1.61 + sign * 5.04, base + 5.05, z + s * 0.826),
          0.151,
          coal,
        )
      }
    }
    b(-4.268, 5.052, 2.93, 1.962, 0.284, 4.02, graphite)
    b(-5.215, 5.71, 2.93, 0.094, 1.221, 4.02, '#adbebf')
    for (let x of [-5.09, -3.61]) {
      C(...pos(x, 2.518, 3.074), 0.146, 5.036, steel, 0.146, 16)
      S(x0 + 3.074, y + 0.012, 679 - x, 1.39, 1.391, 0.74)
    }
    // Tie the upper flight into a gallery, with a soffit and a continuous guardrail.
    b(13.04, 10.154, 3.943, 12.45, 0.425, 5.342, graphite)
    b(13.04, 10.445, 6.566, 12.45, 0.19, 0.187, steel)
    b(13.04, 11.547, 6.566, 12.45, 0.081, 0.077, coal)
    for (let j = 0; j < 9; j++) {
      const x = 7.012 + 1.47 * j
      b(x, 10.963, 6.566, 0.048, 1.185, 0.047, metal)
      if (j < 8) p(x + 0.734, 10.965, 6.567, 1.427, 1.138, opening.glass, '#bad9e5', 2)
      discLight(...pos(x, 9.917, 5.235), 0.105)
    }
    for (let x of [7.104, 17.691])
      for (let z of [1.488, 6.258]) {
        C(...pos(x, 5.065, z), 0.162, 10.13, graphite, 0.161, 18)
        S(438.2 + z, y + 0.012, 679 - x, 1.86, 1.86, 0.72)
      }
    for (let z of [1.955, 3.92]) {
      b(-4.21, 5.171, z, 2.25, 0.044, 1.92, metal)
      R(pos(-5.25, 6.27, z - 0.971), pos(-5.25, 6.27, z + 0.971), 0.043, steel)
    }
    // A corner staircase, service doors and entrance vestibule occupy 110c
    // on the level-one plan. Their upper levels are outside the model.
    const north = local(0, y, 660.16)
    for (let j = 0; j < 18; j++) {
      const x = 439.37 + j * 2.347
      north.b(
        x,
        x < 466 ? 6.91 : 8.71,
        0,
        2.314,
        x < 466 ? 13.785 : 10.16,
        0.089,
        j % 3 === 0 ? '#a8adab' : '#b9bcb8',
      )
      north.b(x - 1.166, x < 466 ? 8.72 : 10.53, 0.087, 0.073, x < 466 ? 17.436 : 13.81, 0.119, metal)
      for (let h of [4.8, 9.9, 13.75]) {
        north.b(x, h, 0.158, 2.378, 0.147, 0.23, graphite)
        north.p(x, h + 1.789, 0.075, 2.256, 3.363, opal, h < 11 ? '#658088' : '#9db8ba')
      }
      if (x > 446 && x < 464) {
        north.b(x, 2.35, 0.128, 2.335, 4.635, 0.145, coal)
        for (let side of [-1, 1]) {
          north.p(x + side * 0.528, 1.322, 0.219, 1.033, 2.488, sheen, '#65747b')
          north.b(x + side * 0.127, 1.02, 0.346, 0.035, 0.691, 0.047, steel)
        }
        north.b(x, 2.853, 0.233, 2.28, 0.07, 0.186, led, true)
        north.p(x, 3.71, 0.21, 2.261, 1.529, grille)
      }
    }
    for (let [x, label] of [
      [448.75, '110c'],
      [455.79, 'Toilettes'],
      [460.49, 'Ascenseur'],
    ]) {
      north.p(x, 3.213, 0.346, 2.115, 0.426, lettering(label, coal, white, 85))
    }
    for (let j = 0; j < 19; j++) {
      const z = 5.642 - j * 0.273
      north.b(443.58, (j + 1) * 0.086, z, 4.946, (j + 1) * 0.172, 0.276, '#827f78')
      north.b(443.58, (j + 1) * 0.172, z + 0.122, 4.942, 0.026, 0.028, steel)
    }
    for (let x of [441.12, 443.58, 446.03]) {
      R(north.pos(x, 1.117, 5.785), north.pos(x, 4.318, 0.589), 0.043, steel)
      for (let j = 0; j < 4; j++)
        north.b(x, 0.623 + j * 1.032, 5.606 - j * 1.644, 0.05, 1.064, 0.047, metal)
    }
    // The pair of glazed entrance drums read through the clear lower panes.
    for (let x of [7.67, 17.22]) {
      C(...pos(x, 2.848, 1.246), 1.294, 0.342, steel, 1.294, 32)
      C(...pos(x, 0.029, 1.246), 1.267, 0.046, graphite, 1.267, 32)
      for (let j = 0; j < 14; j++) {
        const a = (pi * j) / 7,
          dx = x + Math.sin(a) * 1.214,
          dz = 1.246 + Math.cos(a) * 1.214
        B(...pos(dx, 1.351, dz), 0.039, 2.692, 0.046, steel, a + half)
        if (j % 7 > 1)
          P(...pos(dx, 1.351, dz), 0.543, 2.692, opening.glass, a + half, '#b8dae7', 0, 0, 2)
      }
    }
    // Low planting and street trees are visible through the entrance glazing.
    for (let j = 0; j < 8; j++) {
      const x = j * 5.7 - 18.48,
        z = -5.9 + 1.689 * Math.sin(j * 2.32)
      C(...pos(x, 2.676, z), 0.112, 5.35, '#55463e', 0.054)
      for (let i = 0; i < 8; i++) {
        const xx = x + Math.sin(i * 7.695 + j) * 1.246,
          zz = z + Math.cos(i * 8.529) * 1.24,
          h = 4.67 + Math.sin(i + 0.912 * j)
        R(pos(x, 2.453, z), pos(xx, h, zz), 0.048, '#4b433e')
        C(...pos(xx, h, zz), 1.042, 1.095, i % 2 ? '#65865f' : '#7a8e5a', 0.628, 7)
      }
    }
    finish()
    // Opaque perimeter walls leave the two actual openings in the walking surface.
    B((x0 + 466) / 2, y + h / 2, z0, 466 - x0, h, 0.21, '#d6d4cd')
    B(473.5, y + (h + 3.6) / 2, z0, 15, h - 3.6, 0.21, metal)
    B(481, y + 6.79, 666.21, 0.29, 6.45, 12.56, metal)
    B((x0 + x1) / 2, y + 11.513, z1, x1 - x0, 12.824, 0.263, '#e2dcd2')
    for (let [a, b] of [
      [x0, 460.25],
      [464.79, x1],
    ])
      B((a + b) / 2, y + 2.626, z1, b - a, 5.252, 0.285, '#ccc9c5')
    B(x1, y + 13.962, (z0 + z1) / 2, 0.253, 7.938, depth, metal)
    B(x1, y + 5, (672.45 + z1) / 2, 0.224, 10, z1 - 672.45, stone)
    // Skylit ceiling grid with suspended luminaires.
    for (let i = 0; i < 12; i++) {
      const x = x0 + 1.18 + 3.649 * i
      B(x, y + h - 0.556, 679, 0.23, 1.069, depth, '#4a4844')
      for (let j = 0; j < 8; j++) {
        const z = z0 + 2.324 + 4.55 * j
        if (i === 0) B((x0 + x1) / 2, y + h - 0.25, z, x1 - x0, 0.49, 0.194, '#626467')
        B(x, y + h - 1.074, z, 2.78, 0.073, 0.261, white, 0, 0, 0, true)
        if (j % 2 === 0) G(x, y + h - 1.132, z, 3.685, 1.561, '#9a8761', 0, half)
      }
    }
    for (let [x, z] of riopellePillars) {
      C(x, y + h / 2, z, 0.563, h, '#c53c35', 0.559, 26)
      for (let v of [-1, 1]) R([x, y + 4.762, z], [x + v * 4.218, y + h - 0.49, z], 0.275, '#d53d37')
      C(x, y + 0.231, z, 0.637, 0.462, steel, 0.636, 22)
      S(x, y + 0.017, z, 2.74, 2.74, 0.79)
    }
    // A second floor balcony overlooks the public hall.
    B(473.8, y + 6.6, 685.3, 14.24, 0.724, 25.4, '#555754')
    for (let i = 0; i < 10; i++) {
      const z = 674 + i * 2.42
      B(466.71, y + 7.535, z, 0.072, 1.221, 2.381, '#b0c7c8')
      B(466.69, y + 8.2, z, 0.123, 0.115, 2.441, metal)
      discLight(468, y + 6.23, z, 0.173)
    }
    // Retail bay along the inland side, beyond the entrance from the escalators.
    const cafe = local(480.459, y, 683, -half)
    cafe.b(0, 2.482, 0, 19.64, 4.975, 0.263, coal)
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 2.105
      cafe.p(x, 2.123, 0.151, 2.021, 3.914, sheen, '#8a7460')
      cafe.b(x, 2.752, 0.19, 1.871, 1.338, 0.074, '#4a3729')
      for (let j = 0; j < 5; j++)
        cafe.b(x, 3.131 - j * 0.193, 0.243, 1.263 - 0.074 * j, 0.035, 0.021, led, true)
      cafe.b(x, 0.64, 0.244, 2.05, 1.281, 0.208, '#705643')
      cafe.p(x, 2.1, 0.39, 2.013, 3.925, opening.glass, 'white', 2)
    }
    cafe.p(0, 4.571, 0.172, 6.1, 0.611, lettering('CAFÉ   VAN HOUTTE', coal, white, 85))
    for (let z of [665.13, 673.8, 681.75, 689.75]) {
      B(457.2, y + 6.212, z, 3.021, 0.13, 0.6, white, 0, 0, 0, true)
      for (let v of [-1, 1]) B(457.2 + v * 1.215, y + 11.913, z, 0.034, 11.349, 0.035, metal)
    }
    // From level one the upper edge of the descending pair is seen through glass.
    for (let v of [-1, 1]) {
      const x = 462.52 + v * 2.287
      for (let j = 0; j < 4; j++) {
        const z = 697.279 - j * 1.411
        P(x, y + 1.952, z, 1.401, 3.904, opening.glass, half, 'white', 0, 0, 2)
        B(x, y + 1.952, z + 0.694, 0.065, 3.904, 0.065, steel)
        B(x, y + 0.922, z, 0.079, 0.085, 1.417, steel)
      }
    }
    B(462.52, y + 4.12, 697.794, 6.142, 0.702, 0.156, coal)
    for (let x of [460.479, 464.561]) B(x, y + 4.806, 697.788, 0.05, 0.753, 0.05, steel)
    P(
      462.52,
      y + 4.121,
      697.885,
      6.056,
      0.634,
      lettering('Hall Place Riopelle    •    Niveau 1', coal, white, 84),
    )
    P(
      462.52,
      y + 4.121,
      697.708,
      6.056,
      0.634,
      lettering('↓    Métro    •    Square-Victoria–OACI', coal, white, 84),
      pi,
    )
    P(
      470.731,
      y + 4.136,
      660.529,
      7.872,
      0.714,
      lettering('Galeries du Palais    •    Place-d’Armes    →', coal, white, 88),
    )
    finish()
  }
  function build() {
    for (const door of cdpDoors) barrier(door)
    const find = (k) => edges.find((e) => e.kind === k)
    board(find('cdpWhite'), 3.56, '↑    Palais des congrès', '↑    Métro   •   Square-Victoria–OACI')
    board(find('cdpDay'), 8.438, '↑    Centre CDP Capital   •   Palais', '↑    Square-Victoria–OACI')
    board(
      find('cdpJunction'),
      2.19,
      '↑    Palais des congrès    •    CCMM   →',
      '↑    Métro   •   Square-Victoria–OACI',
    )
    board(find('citron'), 16.54, '←    Hall Place Riopelle', '↑    Square-Victoria–OACI')
    rotunda()
    lobby()
  }
  return { wall, ceiling, build }
}
