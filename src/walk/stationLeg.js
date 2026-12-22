import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { grain } from '../art.js'
import { hall, hallCeiling, concourse, staircases, point, gare, edges } from './network.js'
import { glassDoors, pillars, waiting } from './navigation.js'
const steel = '#8a9091',
  pi = Math.PI,
  half = pi / 2,
  ink = '#191a1c',
  brass = '#c7994b',
  oak = '#b07948',
  dark = '#433027',
  silver = '#bbbdb9',
  stone = '#c4bdaf',
  cream = '#f8edd5',
  milk = '#fffef9'
const angle = (e) => Math.atan2(-e.ux, -e.uz)
export const onRail = (e) => ['market', 'hotel', 'station'].includes(e.kind)

// PVM, the Queen Elizabeth link, the food arcade and the train hall have
// separate lighting, construction and wayfinding systems.
export function stationLeg({
  atlas,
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
  finish,
  roof,
  opening,
}) {
  const panels = Array.from({ length: 8 }, (_, id) =>
    art('station' + id, 640, 320, (g) => {
      const w = atlas.width / 2,
        h = atlas.height / 4
      g.drawImage(atlas, (id % 2) * w + 4, Math.floor(id / 2) * h + 4, w - 8, h - 8, 0, 0, 640, 320)
    }),
  )
  function disc(x, y, z, r, h, c, tr = r) {
    add(new T.CylinderGeometry(tr, r, h, 32), x, y, z, 0, 0, 0, c, null, true)
  }
  function sign(e, s, label, reverse, y = 2.73, w = 3.86) {
    const q = point(e, s),
      yaw = angle(e),
      l = local(q.x, q.y, q.z, yaw)
    l.b(0, y, 0, w, 0.51, 0.115, ink)
    l.b(0, y + 0.236, 0, w, 0.026, 0.132, brass, true)
    for (let v of [-1, 1]) {
      l.b(v * w * 0.38, y + 0.48, 0, 0.035, 0.54, 0.036, ink)
      P(
        ...l.pos(0, y, 0.06 * v),
        w - 0.04,
        0.436,
        lettering(v === 1 ? label : reverse, ink, milk, 76),
        v === 1 ? yaw : yaw + pi,
      )
    }
  }
  const finishTile = art('cream stone', 512, 512, (g) => {
    g.rectFill('#dfd9cd')
    for (let v = 0; v < 512; v += 128) {
      g.rectFill('#938f85', v, 0, 2, 512)
      g.rectFill('#fffaeb', v + 2, 0, 2, 512)
      g.rectFill('#9e988e', 0, v, 512, 2)
      g.rectFill('#f8f3e9', 0, v + 2, 512, 2)
    }
    grain(g, 15)
  })
  const pier = art('Halles tile', 128, 704, (g) => {
    g.rectFill('#e9d9c0')
    for (let y = 0; y < 550; y += 32)
      for (let x = 0; x < 128; x += 32) {
        g.rectFill('#cabda6', x, y, 31, 31)
        g.rectFill(
          y >= 416 && y <= 480 ? ((x + y) % 64 ? '#1c1e21' : '#e3a441') : '#f8ebd9',
          x + 1,
          y + 1,
          29,
          29,
        )
      }
    g.rectFill('#43352a', 0, 512, 128, 192)
    for (let i = 0; i < 128; i += 16) g.rectFill('#6c503d', i, 512, 3, 192)
    g.rectFill('#242329', 0, 644, 128, 60)
    g.rectFill('#b09658', 0, 634, 128, 5)
    grain(g, 11)
  })
  const floralPier = art('Halles painted piers', 512, 768, (g) => {
    g.rectFill('#7462a7')
    g.rectFill('#b53268', 244, 171, 22, 597)
    g.disc(255, 103, 78, '#83cce2')
    for (let i = 0; i < 9; i++)
      for (let s of [-1, 1]) {
        g.save()
        g.translate(255 + s * 48, 237 + i * 66)
        g.rotate(-s * 0.69)
        g.fillStyle = s === 1 ? '#f2eddd' : '#d6df77'
        g.beginPath()
        g.ellipse(0, 0, 59, 16, 0, 0, Math.PI * 2)
        g.fill()
        g.restore()
      }
    grain(g, 9)
  })
  const mural = art('garden mosaic', 1024, 512, (g) => {
    g.rectFill('#514087')
    for (let i = 0; i < 41; i++) {
      const x = ((i * 173) % 1121) - 49,
        y = ((i * 241) % 593) - 37
      g.save()
      g.translate(x, y)
      g.rotate(Math.sin(i * 73) * 1.89)
      g.fillStyle = ['#c779b1', '#ebb737', '#22266d', '#8c5bac', '#33b7b5', '#e67d4e', '#5369b6'][i % 7]
      g.beginPath()
      g.moveTo(0, -108)
      g.quadraticCurveTo(87, 1, 0, 105)
      g.quadraticCurveTo(-64, 24, 0, -108)
      g.fill()
      g.rectFill('#ffe8b6aa', 0, -73, 2, 171)
      g.restore()
    }
    grain(g, 8)
  })
  const perforated = art('perforated steel', 256, 256, (g) => {
    g.rectFill('#989489')
    for (let i = 0; i < 256; i += 8)
      for (let j = 0; j < 256; j += 8) g.disc(i + 4, j + 4, 2.45, '#393835')
    for (let x of [0, 253]) g.rectFill('#393931', x, 0, 3, 256)
    for (let y of [0, 254]) g.rectFill('#5a554b', 0, y, 256, 2)
    grain(g, 10)
  })
  // Small vessels and spreading foliage give the café edges depth, including
  // when the walker looks sideways through the glass.
  function plant(l, x, z, size = 1) {
    C(...l.pos(x, 0.29 * size, z), 0.213 * size, 0.58 * size, '#51483d', 0.28 * size)
    for (let j = 0; j < 14; j++) {
      let a = j * 2.4,
        r = size * (0.1 + 0.04 * (j % 6))
      add(
        new T.SphereGeometry(1, 5, 4).scale(0.067 * size, (0.34 + (j % 4) * 0.09) * size, 0.108 * size),
        ...l.pos(x + Math.sin(a) * r, (0.86 + 0.071 * (j % 5)) * size, z + Math.cos(a) * r),
        0.12 + 0.15 * (j % 5),
        a,
        0,
        ['#40592d', '#81944c', '#365132', '#617839'][j % 4],
      )
    }
  }
  function table(l, x, z) {
    const { b, pos } = l
    C(...pos(x, 0.718, z), 0.487, 0.059, '#d6a473', 0.49, 22)
    C(...pos(x, 0.367, z), 0.054, 0.72, ink)
    C(...pos(x, 0.04, z), 0.316, 0.055, ink)
    for (const v of [-1, 1]) {
      let m = x + v * 0.741
      b(m, 0.452, z, 0.434, 0.06, 0.457, oak)
      b(m + v * 0.2, 0.73, z, 0.047, 0.24, 0.45, '#ab713b')
      for (let n of [-1, 1])
        for (let k of [-1, 1])
          b(m + 0.18 * k, k === v ? 0.42 : 0.23, z + n * 0.179, 0.029, k === v ? 0.84 : 0.45, 0.029, ink)
    }
    C(...pos(x + 0.18, 0.806, z - 0.14), 0.039, 0.125, milk, 0.052)
    C(...pos(x + 0.18, 0.88, z - 0.14), 0.053, 0.018, ink)
  }
  function cathcart(l, w, h, i) {
    const { b, p, pos } = l
    b(0, -0.057, -3.95, w, 0.114, 8.06, '#ad9276')
    b(0, 3.6, -8, w, 7.2, 0.14, '#504437')
    b(0, 7, -4, w, 0.152, 8, '#d6e6ed', true)
    b(0, h - 0.145, -0.1, w, 0.29, 0.39, '#bdb3a8')
    const open = i % 3 !== 1
    b(-w / 2 + 0.31, h / 2, 0, 0.62, h, 0.27, '#969389')
    b(w / 2 - 0.29, h / 2, 0, 0.58, h, 0.27, '#bab6ae')
    for (let j = -1; j <= 1; j++) {
      const a = (j * w) / 3
      b(a, 6.87, -4, 0.078, 0.19, 8, '#615657')
      b(a, 6.13, -7.78, 0.13, 1.49, 0.172, '#b5aca2')
      b(a, 4.67, -7.78, w / 3, 2.43, 0.18, '#cfdee4', true)
      b(a, 3.23, -7.78, w / 3, 0.32, 0.19, ink)
      b(a, 3.76, -4, 0.105, 0.19, 8, ink)
      discLight(...pos(a, 3.73, -1.6), 0.079)
    }
    p(0, 1.48, -7.88, w, 2.86, panels[i % 2 ? 4 : 5], '#d9c7b0')
    b(0, 0.47, -6.92, w, 0.94, 1.04, '#805737')
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * w * 0.19
      b(x, 3.05, -5.89, 0.023, 1.82, 0.023, ink)
      disc(...pos(x, 2.15, -5.89), 0.143, 0.195, '#ffce86', 0.076)
      l.g(x, 2.09, -5.67, 1.32, 1.67, '#b57742')
    }
    for (let j of [-1, 1]) {
      table(l, j * w * 0.238, -1.24)
      table(l, j * w * 0.207, -4.31)
      plant(l, j * (w / 2 - 0.73), -2.86, 1.26)
    }
    b(-1.46, 3.12, -3.64, 0.364, 6.24, 0.451, '#b55538')
    for (let k = 0; k < 10; k++)
      add(new T.SphereGeometry(0.106, 12, 8), ...pos(-1.46, 0.34 + k * 0.54, -3.478), 0, 0, 0, '#502a24')
    if (open) {
      for (let v of [-1, 1]) b(v * w * 0.185, 1.51, -0.032, 0.031, 3, 0.079, '#6f695e')
      p(0, 1.51, 0.013, w - 0.99, 3.02, opening.glass, 'white', 2)
      b(0, 0.33, 0.011, w - 0.97, 0.665, 0.115, '#3b3938')
      b(0, 2.859, 0.04, 3.98, 0.461, 0.116, ink)
      p(0, 2.86, 0.103, 3.88, 0.424, lettering('LE  CATHCART', ink, milk, 78, 'bold @ Georgia'))
    } else {
      b(0, h * 0.5, -0.071, w - 1.08, h, 0.142, '#393431')
      for (let j = -1; j <= 1; j++) {
        const x = (j * (w - 1.22)) / 3
        const poster = art('cathcartFood' + j, 320, 520, (g) => {
          g.drawImage(panels[[1, 4, 5][j + 1]].image, 210, 0, 197, 320, 0, 0, 320, 520)
          g.rectFill('#170f0a8f', 0, 366, 320, 154)
          g.type('Le Cathcart', 160, 448, 35, milk, 'center', 'bold @ Georgia')
        })
        p(x, 1.62, 0.02, (w - 1.37) / 3, 2.94, poster)
      }
    }
  }
  function business(l, w, h, name, id, color, market = false, variant = 0) {
    const { b, p, pos } = l,
      food = id < 2 || id === 4 || id === 5
    const back = id === 6 ? 3.92 : 2.91
    b(0, -0.043, -back * 0.5, w, 0.086, back + 0.02, food ? '#a18f73' : '#c5bdb0')
    b(0, 2.925, -back * 0.5, w, 0.16, back + 0.07, food ? '#594831' : '#fffaf3', true)
    for (let v of [-1, 1]) {
      b(v * (w / 2 - 0.06), 1.51, -back / 2, 0.12, 3.02, back + 0.071, '#635d55')
      b(v * (w / 2 - 0.102), 1.5, 0, 0.149, 3, 0.174, market ? dark : silver)
    }
    p(0, 1.436, -back + 0.015, w, 2.88, panels[id], market ? '#ead8c9' : milk)
    const light = color === '#f1efe9'
    b(0, (h + 2.44) * 0.5, -0.134, w, h - 2.44, 0.292, market ? ink : '#eee9e1', true)
    b(0, 2.793, 0.038, w - 0.194, 0.699, 0.109, color, true)
    b(0, 2.432, 0.074, w - 0.2, 0.048, 0.204, market ? brass : silver)
    if (name) {
      let a = Math.min(w - 0.45, Math.max(1.84, name.length * 0.252))
      p(
        0,
        2.79,
        0.098,
        a,
        0.572,
        lettering(
          name,
          color,
          light ? '#b31b33' : milk,
          name.length < 6 ? 127 : 96,
          id === 0 || id === 4 ? 'bold @ Georgia' : 'bold @ Arial',
        ),
      )
      l.g(0, 2.8, 0.101, a + 0.3, 1.18, '#43382a')
    }
    for (let j of [-1, 0, 1]) {
      const x = j * w * 0.306
      if (id === 6) {
        b(x, 2.803, -2, 0.155, 0.035, 3.64, milk, true)
        for (let a = 0; a < 4; a++) {
          const zx = -0.86 - 0.731 * a
          b(x, 0.859, zx, 0.71, 1.718, 0.667, '#ecebea')
          for (let n = 0; n < 5; n++) {
            b(x, 0.328 + n * 0.299, zx + 0.345, 0.739, 0.073, 0.038, n === 4 ? '#b41622' : '#8c928f')
            for (let k = -1; k <= 1; k++)
              b(
                x + 0.196 * k,
                0.477 + n * 0.299,
                zx + 0.376,
                0.153,
                0.205,
                0.062,
                ['#edc482', '#a8bece', '#ba999f', '#eaefed'][(j + 2 + n + k + variant) % 4],
              )
          }
        }
      } else {
        b(x, 2.48, -1.27, 0.021, 0.821, 0.021, ink)
        C(...pos(x, 2.125, -1.27), 0.165, 0.177, market ? ink : brass, 0.058)
        disc(...pos(x, 2.033, -1.27), 0.128, 0.016, '#ffebbe')
        l.g(x, 2.01, -1.188, 1.41, 1.35, '#be863e')
      }
    }
    if (food) {
      const W = (w - 0.52) * 0.714,
        X = 0.098 * w
      b(X, 0.39, -0.47, W, 0.78, 0.863, dark)
      b(X, 0.417, -0.031, W, 0.529, 0.062, oak)
      for (let i = 0; i < W / 0.134; i++)
        b(X - W / 2 + i * 0.134, 0.417, 0.01, 0.022, 0.534, 0.03, '#905c39')
      b(X, 0.824, -0.46, W + 0.07, 0.088, 1.04, stone)
      const sweet = id !== 5
      if (sweet) {
        const D = Math.min(2.21, W * 0.541)
        for (let v = 0; v < (D * 2 + 0.04 < W ? 2 : 1); v++) {
          let x = X + W / 2 - D * (0.5 + v)
          p(x, 1.105, -0.437, D - 0.04, 0.794, panels[id === 4 ? 0 : 1])
          for (let row = 0; row < 2; row++) {
            const Y = 0.89 + 0.29 * row
            b(x, Y, -0.18, D - 0.051, 0.029, 0.428, silver)
            b(x, Y + 0.02, 0.036, D - 0.078, 0.027, 0.014, '#ffe4ae', true)
            for (let k = 0; k < 6; k++) {
              const U = x + ((k - 2.5) * (D - 0.105)) / 6
              const color = ['#b67838', '#d6a462', '#b87336', '#814228'][(k + row + variant) % 4]
              if (id === 4) {
                C(...pos(U, Y + 0.121, -0.18), 0.056, 0.193, color, 0.079, 9)
                C(...pos(U, Y + 0.222, -0.18), 0.081, 0.019, cream)
              } else {
                const loaf = new T.SphereGeometry(0.098, 8, 6).scale(1.2, 0.692, 1.34)
                add(loaf, ...pos(U, Y + 0.071, -0.189), 0, k * 0.57, 0, color)
                for (let v of [-1, 0, 1])
                  b(
                    U + 0.05 * v,
                    Y + 0.131 - 0.012 * Math.abs(v),
                    -0.189,
                    0.015,
                    0.008,
                    0.103,
                    '#f3cd87',
                  )
              }
              b(U, Y + 0.053, 0.017, 0.117, 0.065, 0.008, milk, true, -0.209)
              b(U, Y + 0.056, 0.023, 0.069, 0.008, 0.006, ink)
            }
          }
          b(x, 1.483, -0.069, D - 0.06, 0.021, 0.034, '#ffebbc', true)
          b(x, 1.52, -0.189, D, 0.039, 0.566, silver)
          for (let j of [-1, 1]) b(x + j * D * 0.49, 1.12, 0.076, 0.039, 0.813, 0.042, brass)
          p(x, 1.115, 0.104, D, 0.79, opening.glass, 'white', 2)
        }
      }
      b(X - W * 0.424, 0.926, -0.13, 0.176, 0.161, 0.164, ink)
      b(X - W * 0.424, 1.11, -0.122, 0.412, 0.274, 0.082, '#323233')
      b(X - W * 0.424, 1.11, -0.071, 0.344, 0.217, 0.021, '#73858c', true)
      if (id === 5) {
        for (let n = -1; n <= 1; n++) {
          const x = n * W * 0.286
          b(x, 1.093, -0.376, 0.74, 0.357, 0.391, '#c1c4c0')
          b(x, 1.28, -0.276, 0.76, 0.047, 0.513, ink)
          b(x, 1.302, -0.28, 0.694, 0.039, 0.404, n === 1 ? '#72803e' : '#b7672e')
        }
        p(0, 1.176, 0.021, w - 0.61, 0.603, opening.glass, 'white', 2)
      }
    } else if (id === 3) {
      const bouquet = (variant) =>
        art('halles-bouquet-' + variant, 256, 256, (g) => {
          let s = 9103 + variant * 131
          const r = () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296
          const blooms = [
            ['#e68a86', '#cf536a', '#f7dce0'],
            ['#f3d589', '#e5a349', '#fff4d2'],
            ['#d490b8', '#9e477c', '#f3dff0'],
            ['#f2ede2', '#d7e3c1', '#ebd09a'],
          ][variant % 4]
          const leaves = ['#3b5732', '#557540', '#6d8b4d', '#2f4729']
          for (let i = 0; i < 24; i++) {
            const x = 128 + (r() - 0.5) * 140,
              y = 95 + (r() - 0.5) * 110
            g.line(128, 252, x, y, '#4a6638', 3 + r() * 2)
            g.save()
            g.translate(x + (r() - 0.5) * 18, y + 18 + r() * 30)
            g.rotate((r() - 0.5) * 1.4)
            g.fillStyle = leaves[i % 4]
            g.beginPath()
            g.ellipse(0, 0, 8 + r() * 7, 18 + r() * 12, 0, 0, Math.PI * 2)
            g.fill()
            g.restore()
          }
          for (let i = 0; i < 22; i++) {
            const x = 128 + (r() - 0.5) * 136,
              y = 84 + (r() - 0.5) * 96
            const rad = 10 + r() * 11,
              col = blooms[i % 3]
            for (let p = 0; p < 5; p++) {
              const a = p * 1.257 + r()
              g.disc(x + Math.cos(a) * rad * 0.48, y + Math.sin(a) * rad * 0.48, rad * 0.58, col)
            }
            g.disc(x, y, rad * 0.34, '#f5d276')
          }
        })
      const yaw = Math.atan2(l.pos(0, 0, 1)[0] - l.pos(0, 0, 0)[0], l.pos(0, 0, 1)[2] - l.pos(0, 0, 0)[2])
      for (let j = 0; j < 9; j++) {
        let x = ((j - 4) * (w - 0.83)) / 9,
          z = -0.61 - 0.254 * (j % 2),
          potH = 0.48 + (j % 3) * 0.08
        C(...pos(x, potH / 2, z), 0.16, potH, j % 2 ? '#989a97' : '#7b7c7a', 0.255, 16)
        C(...pos(x, potH + 0.015, z), 0.26, 0.025, silver, 0.26, 16)
        const tex = bouquet(j % 4),
          size = 0.72 + (j % 3) * 0.08
        for (let k = 0; k < 2; k++)
          P(...pos(x, potH + size * 0.42, z), size, size, tex, yaw + j * 0.4 + k * half, 'white', 0, 0, 3)
      }
      plant(l, -w * 0.34, -1.64, 1.52)
    } else {
      for (let i = -2; i <= 2; i++) b(i * w * 0.193, 1.25, 0, 0.058, 2.49, 0.079, silver)
      p(0, 1.22, 0.048, w - 0.26, 2.417, opening.glass, 'white', 2)
      b(0, 0.071, 0.031, w, 0.14, 0.099, steel)
      if (id === 2) {
        b(0, 0.409, -1.38, w * 0.67, 0.81, 0.661, dark)
        for (let j = 0; j < 17; j++) {
          const x = (j - 8) * w * 0.034
          C(...pos(x, 1, -1.33), 0.057, 0.351, j % 3 ? '#3d2b21' : '#34422a', 0.027)
          C(...pos(x, 0.98, -1.33), 0.051, 0.128, cream)
        }
      }
    }
  }
  // The Renaud-Bray frontage on the westbound aisle spans several bays.
  function books(l, w, h, i) {
    const { b, p, pos } = l
    const palette = [
      '#793735',
      '#dfd1aa',
      '#355266',
      '#ac8f62',
      '#b64932',
      '#d2b64e',
      '#33373e',
      '#f2e6d1',
      '#8a9a81',
    ]
    const shelves = art('books' + i, 1280, 512, (g) => {
      g.rectFill('#513e32')
      for (let j = 0; j < 6; j++) {
        let bottom = 502 - 84 * j
        for (let k = 0, x = 0; x < 1280; k++) {
          let W = 4 + ((k * 5 + j + 3 * i) % 11)
          const index = ((i + 1) * k * 71 + j * 31 + k * k) % 47,
            H = 46 + (index % 28)
          g.rectFill(palette[index % 9], x, bottom - H, W - 1, H)
          g.rectFill('#0003', x, bottom - H, 2, H)
          g.rectFill('#fff9', x + 1, bottom - H + 6, W - 3, 3)
          g.rectFill('#f4dabd99', x + W * 0.45, bottom - H + 11, 1, H * 0.51)
          g.rectFill('#2b1f1866', x, bottom - 7, W - 1, 6)
          x += W
        }
        g.rectFill('#d5b08e', 0, bottom, 1280, 7)
        for (let k = 0; k < 8; k++) g.rectFill('#ad8d75', k * 167, bottom - 78, 7, 84)
      }
      grain(g, 10)
    })
    p(0, 1.332, -2.57, w + 0.015, 2.67, shelves)
    b(0, -0.045, -1.31, w, 0.09, 2.64, '#ae8260')
    b(0, 2.69, -1.31, w, 0.09, 2.64, '#f7ede0', true)
    for (let v of [-1, 1]) {
      b(v * (w / 2 - 0.04), 1.34, -1.31, 0.074, 2.68, 2.65, oak)
      discLight(...pos(v * 1.78, 2.59, -0.79), 0.087)
      b(v * 1.89, 0.38, -1.18, 2.81, 0.762, 0.881, oak)
      for (let n = 0; n < 8; n++) {
        const height = 0.069 + ((i + n) % 4) * 0.052,
          x = v * 1.89 + (n - 3.5) * 0.32
        b(x, 0.767 + height / 2, -1.013, 0.298, height, 0.412, cream)
        b(x, 0.767 + height, -1.013, 0.299, 0.014, 0.414, palette[(i + n) % 9])
        b(x, 0.767 + height / 2, -0.806, 0.297, height, 0.026, palette[(i + n) % 9])
      }
    }
    for (let n of [-2, -1, 0, 1, 2]) b((n * w) / 4, 1.341, 0, 0.049, 2.688, 0.076, ink)
    p(0, 1.315, 0.04, w, 2.63, opening.glass, 'white', 2)
    b(0, 0.105, 0, w, 0.211, 0.134, ink)
    b(0, (2.61 + h) * 0.5, 0, w + 0.01, h - 2.61, 0.211, ink)
    if (i === 5 || i === 8)
      p(0, 2.98, 0.113, 3.59, 0.521, lettering('RENAUD-BRAY', ink, milk, 91, 'bold @ Arial'))
  }
  function pvm(l, w, h, side, x, z, i, e) {
    if (z < 305 || e.a.z < 310) return false
    if (e.a.z === 310 && e.ux < -0.9) {
      if (side === 1 && e.a.x < -90 && i >= 5 && i <= 8) {
        books(l, w, h, i)
        return true
      }
      if (side === -1 && x < -155) {
        cathcart(l, w, h, i)
        return true
      }
      return false
    }
    if (e.d > 60 && side === -1 && z < 373) {
      cathcart(l, w, h, i)
      return true
    }
    if (e.d > 60 && side === 1 && z < 359) {
      business(l, w, h, i === 0 || i === 4 ? 'Pharmaprix' : '', 6, '#f1efe9', false, i)
      return true
    }
    if (w < 4.2) return false
    const coffee = side < 0
    business(
      l,
      w,
      h,
      i === 0 || i === 7 || (coffee && z > 373 && i === 9) || e.d < 16
        ? coffee
          ? 'STARBUCKS'
          : 'Au Pain Doré'
        : '',
      coffee ? 4 : 0,
      coffee ? '#154236' : '#4e2d21',
    )
    return true
  }

  const bakery = ['Première Moisson', 0, '#52281f'],
    florist = ['Fleuriste Centre-Ville', 3, '#45523c'],
    wine = ['SAQ', 2, '#721536'],
    cafe = ['Second Cup', 4, '#463023'],
    mart = ['Couche-Tard', 6, '#a5232a'],
    grille = ['', -1, ink]
  function tenant(e, right, i) {
    if (e.a.z < 440)
      return (
        (right
          ? [grille, bakery, ['', 1, '#52281f'], ['Première Moisson', 1, '#52281f']]
          : [florist, ['', 3, '#45523c'], ['Bento Sushi', 5, '#171819'], wine])[i] || bakery
      )
    if (e.ux > 0.9)
      return (
        (right
          ? [['', 0, '#52281f'], ['Jus Jugo Juice', 4, '#613961'], cafe]
          : [['Bento Sushi', 5, ink], wine, ['', 2, '#721536'], ['Kim Chi', 5, '#a12f29']])[i] || wine
      )
    return (
      (right
        ? [
            ['Jus Jugo Juice', 4, '#613961'],
            grille,
            mart,
            ['Wetzel’s Pretzels', 1, '#374471'],
            grille,
            grille,
          ]
        : [cafe, ['', 4, '#463023'], grille, grille, ['', -1, ink], ['', -1, ink]])[i] || grille
    )
  }
  const shutter = art('sliding steel', 512, 384, (g) => {
    g.rectFill('#463f37')
    for (let j = 0; j < 8; j++) {
      const y = j * 48
      for (let i = -1; i < 32; i++) {
        const x = i * 16 + 8 * (j % 2)
        const stripe = g.createLinearGradient(x, 0, x + 13, 0)
        stripe.addColorStop(0, '#dbcdb5')
        stripe.addColorStop(0.46, '#9c9282')
        stripe.addColorStop(1, '#695e51')
        g.rectFill(stripe, x, y, 11, 48)
        g.rectFill('#fce8c3', x, y, 1, 48)
      }
      g.rectFill('#b9aa90', 0, y, 512, 2)
    }
    grain(g, 13)
  })
  // Brass-bound tablets and two-sided projecting bakery sign at the corner
  // visible at 30:45–31:03. Fixed to the pier, above shoulder height.
  const tablet = art('hall wayfinding', 256, 442, (g) => {
    g.rectFill('#292830')
    g.rectFill('#c79a54', 7, 7, 242, 3)
    g.type('LES HALLES', 128, 50, 31, cream, 'center', 'bold @ Georgia')
    g.type('DE LA GARE', 128, 82, 18, cream)
    for (const [i, label] of [
      'Gare Centrale',
      'VIA Rail',
      'Métro',
      'Bonaventure',
      'Place Ville Marie',
      'Reine Elizabeth',
    ].entries()) {
      const y = 140 + 47 * i
      g.type(i < 4 ? '↓' : '↑', 20, y, 25, '#efcb85')
      g.type(label, 42, y, 20, milk, 'left', '500 @ Arial', 202)
      g.rectFill('#977e57', 16, y + 19, 220, 1)
    }
  })
  function bakerySign(l, ry, x) {
    const { b, pos } = l
    const sign = art('bakery blade', 576, 190, (g) => {
      g.rectFill('#ad8656')
      g.rectFill('#f0c783', 7, 7, 562, 176)
      g.rectFill('#3a2421', 12, 12, 552, 166)
      g.type('PREMIÈRE MOISSON', 288, 95, 46, cream, 'center', 'bold @ Georgia', 514)
    })
    b(x, 2.73, 0.72, 0.045, 0.053, 1.33, ink)
    for (const v of [0.52, 1.19]) b(x, 2.605, v, 0.022, 0.239, 0.022, brass)
    b(x, 2.38, 0.86, 0.109, 0.382, 1.12, brass)
    for (const s of [-1, 1]) P(...pos(x + s * 0.056, 2.38, 0.86), 1.109, 0.37, sign, ry + s * half)
  }
  function wall(w, ry, d, y, h) {
    const { e, a, b } = w,
      hotel = e.kind === 'hotel'
    const n = Math.max(1, Math.round(d / (hotel ? 3.1 : 7.4))),
      u = d / n
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        x = a.x + (b.x - a.x) * t,
        z = a.z + (b.z - a.z) * t
      const l = local(x, y, z, ry),
        H = h + Math.abs(e.rise)
      if (hotel || w.cap) {
        l.b(0, H / 2, -0.081, u + 0.012, H, 0.156, '#c7c2b5')
        l.p(0, H / 2, 0, u + 0.005, H, z > 414 ? mural : finishTile)
        l.b(0, 0.136, 0.014, u, 0.271, 0.04, dark)
        if (z < 406) {
          l.b(u / 2, H / 2, 0.024, 0.068, H, 0.058, brass)
          if (z > 398 && i % 2) {
            l.b(0, 1.613, 0.058, 1.22, 1.893, 0.099, ink)
            l.p(0, 1.72, 0.112, 1.14, 1.52, panels[w.side === 1 ? 1 : 3])
            l.p(0, 0.824, 0.113, 1.135, 0.224, lettering('LES HALLES', ink, cream, 93))
          }
        }
        continue
      }
      const [label, id, bg] = tenant(e, w.side > 0, i)
      if (id < 0) {
        l.p(0, 1.43, 0, u + 0.02, 2.87, shutter, '#969087')
        if (e.a.z > 440 && i % 2 === 1) {
          l.b(0, 1.31, 0.1, u - 0.32, 2.62, 0.055, ink)
          for (let j = -2; j <= 2; j++) {
            const X = (j * (u - 0.34)) / 5
            l.p(X, 1.304, 0.135, (u - 0.42) / 5, 2.57, panels[5], '#574940')
            for (let n = 0; n < 6; n++)
              l.b(X + ((u - 0.34) / 30) * (n - 2.5), 1.304, 0.149, 0.021, 2.57, 0.035, brass)
            l.b(X, 1.32, 0.16, (u - 0.34) / 5, 0.063, 0.033, brass)
          }
          l.b(0, 0.294, 0.19, u - 0.29, 0.586, 0.162, dark)
          l.b(0, 0.6, 0.197, u - 0.26, 0.076, 0.211, oak)
        }
        l.b(0, 3.06, 0, u, 1, 0.221, ink)
        if (label) l.p(0, 2.84, 0.114, 3.43, 0.518, lettering(label, bg))
        for (let j = -1; j <= 1; j++) l.b((j * u) / 3, 1.31, 0.037, 0.071, 2.62, 0.079, silver)
        l.b(0, 0.086, 0.043, u, 0.169, 0.113, ink)
      } else {
        // At an inside corner a shallow glazed display hides the perpendicular stockroom.
        if (
          (e.a.z < 440 && w.side < 0 && i === n - 1) ||
          (e.ux > 0.9 && ((w.side < 0 && i === 0) || (w.side > 0 && i === n - 1))) ||
          (e.a.z > 440 && e.uz > 0 && w.side > 0 && i === 0)
        ) {
          l.b(0, h / 2, -0.105, u + 0.012, h, 0.19, ink)
          l.p(0, 1.239, 0.008, u - 0.091, 2.47, panels[id])
          l.p(0, 1.239, 0.027, u - 0.091, 2.47, opening.glass, 'white', 2)
          for (let i of [-1, 0, 1]) l.b(i * u * 0.265, 1.24, 0.061, 0.061, 2.47, 0.092, silver)
          l.b(0, 2.76, 0.026, u, 0.642, 0.12, bg)
          l.p(0, 2.76, 0.091, id === 2 ? 1.512 : 3.67, 0.538, lettering(label, bg, milk, 110))
        } else business(l, u, h, label, id, bg, true, i)
      }
      if (label === 'Première Moisson' && e.uz > 0.9 && i === 1) bakerySign(l, ry, -u * 0.36)
      const px = u / 2 - 0.28
      l.b(px, 1.395, 0.104, 0.55, 2.79, 0.417, dark)
      l.p(px, 1.342, 0.319, 0.561, 2.684, pier)
      for (let j of [-1, 1]) P(...l.pos(px + 0.281 * j, 1.342, 0.099), 0.441, 2.684, pier, ry + j * half)
      for (let j = 0; j < 4; j++)
        C(
          ...l.pos(px, 2.71 + j * 0.089, 0.028),
          0.436 + 0.054 * j,
          0.09,
          [dark, brass, oak, dark][j],
          0.47 + 0.055 * j,
          24,
        )
      if (e.uz > 0.9 && [1, 3].includes(i)) {
        l.b(px, 1.524, 0.349, 0.493, 0.88, 0.04, brass)
        l.p(px, 1.524, 0.371, 0.471, 0.85, tablet)
        l.b(px, 2.18, 0.401, 0.271, 0.096, 0.188, brass)
        l.g(px, 2.09, 0.44, 0.66, 0.85, '#8e6b3a')
      }
      l.b(px, 3.311, 0.067, 0.72, 0.614, 0.705, ink)
      S(...l.pos(px, 0, 0.171), 1.36, 1.41, 0.69)
    }
  }
  function ceiling(e) {
    const { x, y, z } = e.a,
      d = e.d,
      h = roof(e),
      ry = angle(e),
      l = local(x, y, z, ry)
    if (e.kind === 'hotel') {
      if (e.rise) {
        opening.flight({ ...e, a: e.b, b: e.a, ux: -e.ux, uz: -e.uz, rise: -e.rise })
        return
      }
      for (let j of [-1, 1]) {
        l.b(j * 2.87, h - 0.087, -d / 2, 0.434, 0.182, d, '#fffbec', true)
        for (let t = 1; t < d; t += 1.94) discLight(...l.pos(j * 1.1, h - 0.017, -t), 0.081)
      }
      if (z === 394) {
        opening.vestibule(e, glassDoors)
        l.b(0, 3.223, -11.67, 6.2, 0.677, 0.27, brass)
        l.p(
          0,
          3.141,
          -11.522,
          4.66,
          0.46,
          lettering('↓   Gare Centrale    /    VIA Rail', ink, milk, 67),
        )
        for (const v of [-1, 1]) l.b(v * 2.97, 1.54, -11.67, 0.252, 3.08, 0.26, brass)
      } else {
        sign(e, 2.33, '↑    Les Halles de la Gare', '↑    Place Ville Marie', 2.62, 4.2)
      }
      return
    }
    // Exposed dark services, gold trim and the perforated suspended spine.
    for (let v of [-1, 1]) {
      for (let i = 0; i < 4; i++)
        l.b(v * (1.49 + i * 0.314), 3.36, -d / 2, 0.118, 0.151, d, i === 0 ? '#684831' : '#373232')
      l.b(v * 1.321, 3.092, -d / 2, 0.074, 0.179, d, brass)
      l.b(v * 1.268, 3.022, -d / 2, 0.043, 0.04, d, '#fff3ca', true)
      l.b(v * 1.753, 3.096, -d / 2, 0.102, 0.095, d, ink)
    }
    for (let i = 0; i < d; i += 1.22) {
      const span = Math.min(1.22, d - i)
      l.b(0, 3.288, -i - span / 2, 6.17, 0.077, 0.062, '#454341')
      P(...l.pos(0, 3.107, -i - span / 2), 2.61, span + 0.002, perforated, ry, '#fbf6e8', half)
    }
    for (let i = 1; i < d; i += 1.89)
      for (let v of [-1, 1]) {
        const x = v * 1.758
        l.b(x, 2.993, -i, 0.055, 0.22, 0.056, ink)
        C(...l.pos(x, 2.879, -i), 0.117, 0.156, ink, 0.074)
        disc(...l.pos(x, 2.795, -i), 0.094, 0.018, '#ffe7ac')
        G(...l.pos(x, 2.768, -i), 0.851, 0.831, '#ad7e40', ry, half)
        l.g(x, 2.795, -i + 0.109, 0.82, 0.661, '#714121')
      }
    if (e.a.z < 440) sign(e, d - 3.85, 'Gare Centrale   ←', 'Place Ville Marie   ↑')
    else if (e.ux > 0.9) sign(e, d - 3.72, 'Gare Centrale   →', 'Place Ville Marie   →')
    else {
      sign(e, 4.58, '↑   Gare Centrale    •    VIA', '←   Place Ville Marie')
      sign(e, d - 5.25, '↑   VIA Rail    /    Bonaventure', '↑   Les Halles de la Gare')
    }
  }
  const timeBoard = art('trains', 860, 372, (g) => {
    g.rectFill('#141c24')
    g.type('DÉPARTS   /   DEPARTURES', 32, 38, 28, '#fff', 'left')
    for (let i = 0; i < 7; i++) {
      let y = 86 + i * 43
      g.rectFill(i % 2 ? '#223549' : '#192b3b', 0, y - 19, 860, 40)
      g.type(
        ['12 h 32', '12 h 40', '12 h 57', '13 h 30', '13 h 45', '14 h 09', '14 h 28'][i],
        18,
        y,
        22,
        'white',
        'left',
      )
      g.type(
        ['TORONTO', 'QUÉBEC', 'OTTAWA', 'MONCTON • HALIFAX', 'TORONTO', 'QUÉBEC', 'OTTAWA'][i],
        205,
        y,
        21,
        'white',
        'left',
      )
      g.type(i === 2 ? 'EMBARQUEMENT' : 'À L’HEURE', 597, y, 20, i === 2 ? '#ffbf38' : '#94ccad', 'left')
      g.type(String(6 + 2 * i), 817, y, 24, '#ffc951')
    }
  })

  const glazing = art('station clerestory', 640, 320, (g) => {
    const c = g.createLinearGradient(0, 0, 0, 320)
    c.addColorStop(0, '#e0eaef')
    c.addColorStop(0.62, '#fff9ec')
    c.addColorStop(1, '#b4c1c2')
    g.rectFill(c)
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 6; j++)
        g.rectFill((i * 13 + j * 23) % 5 < 2 ? '#ffffef47' : '#acc3c425', i * 40, j * 54, 40, 54)
    for (let i = 0; i <= 16; i++) g.rectFill('#394042', i * 40 - 2, 0, i % 4 ? 3 : 8, 320)
    for (let i = 0; i <= 6; i++) g.rectFill('#303c3a', 0, i * 53 - 2, 640, i % 2 ? 3 : 6)
    grain(g, 14)
  })
  function endWindow(l) {
    const { b, p } = l
    b(0, 6, -0.11, 27, 12, 0.23, stone)
    b(0, 2.04, 0.087, 26.9, 4.08, 0.195, '#7d7568')
    b(0, 3.282, 0.26, 26.7, 0.71, 0.291, ink)
    for (let i = -4; i <= 4; i++) {
      const x = 2.77 * i
      b(x, 1.442, 0.215, 2.68, 2.89, 0.192, '#444746')
      p(x, 1.448, 0.32, 2.41, 2.608, opening.glass, '#d8f1fd', 2)
      for (let v of [-1, 1]) b(x + v * 1.295, 1.54, 0.327, 0.115, 3.07, 0.13, silver)
      b(x, 1.15, 0.348, 2.548, 0.079, 0.122, silver)
      b(x, 1.45, 0.334, 0.089, 2.82, 0.129, silver)
    }
    p(0, 3.219, 0.438, 4.81, 0.553, lettering('GARE  CENTRALE', ink, milk, 104))
    for (let v of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const h = 4.62 + i * 0.65
        b(v * (12.55 - i * 0.95), h / 2, 0.43, 0.92, h, 0.351, '#cabb9d')
      }
      b(v * 7.61, 5.033, 0.19, 5.32, 2.71, 0.315, '#516682')
      p(v * 7.61, 5.054, 0.357, 5.11, 2.47, panels[7])
      b(v * 7.61, 6.471, 0.178, 5.32, 0.18, 0.291, '#e3d7be')
    }
    b(0, 5.207, 0.249, 10.28, 3.328, 0.408, '#516988')
    p(0, 5.24, 0.468, 9.97, 3.16, panels[7])
    b(0, 6.991, 0.347, 10.28, 0.224, 0.313, cream)
    for (let i = -10; i <= 10; i++) {
      const x = i * 1.076,
        h = 4.41 - 2.14 * (x / 11) ** 2
      p(x, 7.051 + h / 2, 0.045, 1.073, h, glazing)
      b(x - 0.538, 7.051 + h / 2, 0.069, 0.095, h, 0.141, '#635945')
      b(x, 7.051 + h, 0.056, 1.071, 0.155, 0.172, dark)
    }
    l.g(0, 8.46, 0.313, 25, 8.1, '#9c9e91')
  }
  function longWall(side) {
    const y = gare.y,
      z = side === 1 ? 493 : 520,
      ry = side === 1 ? 0 : pi
    const count = 18,
      w = (hall.x1 - hall.x0) / count
    for (let i = 0; i < count; i++) {
      const x = hall.x0 + (i + 0.5) * w,
        l = local(x, y, z, ry),
        { b, p } = l
      const openingBay = i === 1,
        via = side < 0 && i >= 5 && i < 13
      b(0, 7.863, -0.166, w + 0.02, 8.274, 0.332, '#ada798')
      b(0, 3.483, 0.065, w + 0.014, 0.786, 0.354, ink)
      b(0, 3.964, 0.109, w, 0.132, 0.489, '#e7dabd')
      b(0, 10.866, 0.016, w, 2.27, 0.091, '#c8baa2')
      b(0, 6.98, 0.032, w - 1.183, 2.911, 0.147, '#413e3d')
      p(0, 6.98, 0.118, w - 1.381, 2.73, glazing, i % 3 ? '#b3c7df' : '#c7cfd6')
      b(0, 5.521, 0.186, w - 1.092, 0.138, 0.271, '#4e4843')
      b(0, 4.113, 0.237, w - 0.511, 0.053, 0.111, '#ffe6a8', true)
      l.g(0, 4.247, 0.306, w * 1.98, 2.874, '#ffc687')
      const v = side * w * 0.5
      b(v, 6.321, 0.185, 0.565, 11.36, 0.576, '#b6ad9c')
      b(v, 6.321, 0.696, 0.52, 6.2, 0.62, '#514e4b', false, 0.162)
      b(v, 3.71, 0.348, 0.687, 0.38, 0.76, '#dfd3bb')
      b(v, 1.74, 0.223, 0.673, 3.49, 0.598, '#4b4948')
      if (openingBay) {
        const center = side > 0 ? -187.5 : -187,
          halfWidth = side > 0 ? 3.1 : 2.9
        for (let k of [-1, 1]) {
          let end = center + k * halfWidth,
            start = x + (k * w) / 2
          if ((start - end) * k > 0)
            B((start + end) / 2, y + 1.557, z, Math.abs(start - end), 3.12, 0.22, stone)
        }
        p(
          0,
          3.475,
          0.254,
          5.91,
          0.593,
          lettering(
            side === 1
              ? 'Hôtel   •   Rue Mansfield    ↑    Place Ville Marie'
              : '↑   Bonaventure    •    Métro',
            ink,
            milk,
            62,
          ),
        )
      } else {
        b(0, 1.565, -0.11, w + 0.018, 3.192, 0.201, via ? '#697579' : '#9c9b93')
        if (via) {
          p(0, 1.845, 0.024, w - 0.51, 2.41, glazing, '#7d8589')
          b(0, 0.536, 0.36, w - 0.25, 1.072, 0.795, '#8d8780')
          b(0, 1.097, 0.403, w - 0.187, 0.102, 0.911, '#bfb9ac')
          for (let v of [-1, 1]) {
            b(v * 1.69, 2.06, 0.066, 0.063, 2.121, 0.111, ink)
            b(v * 1.69, 1.36, 0.365, 0.44, 0.376, 0.089, ink)
            p(
              v * 1.69,
              2.702,
              0.099,
              0.627,
              0.49,
              lettering(String(i * 2 + (v === 1 ? 0 : 1)), ink, milk, 142),
            )
          }
        } else if (side > 0 && [3, 8, 10, 12, 14, 17].includes(i)) {
          p(0, 1.51, 0.031, w - 0.49, 2.932, shutter, '#918e84')
          for (let n of [-1, 0, 1]) b(n * 1.79, 1.48, 0.083, 0.097, 3, 0.14, silver)
          b(0, 0.116, 0.094, w - 0.33, 0.231, 0.184, ink)
          if (i === 3 || i === 14) {
            b(0, 1.873, 0.207, 4.428, 2.06, 0.26, ink)
            p(0, 1.874, 0.351, 4.246, 1.931, timeBoard)
            l.g(0, 1.903, 0.363, 4.932, 2.274, '#17263b')
          }
        } else if (side > 0 || i === 16) {
          p(
            0,
            1.51,
            0.031,
            w - 0.49,
            2.932,
            panels[i === 2 ? 6 : i === 16 || i === 5 ? 5 : i % 3 === 1 ? 0 : 4],
            '#978b79',
          )
          p(0, 1.56, 0.052, w - 0.54, 2.936, opening.glass, 'white', 2)
          for (let n = -2; n <= 2; n++) b(n * 1.26, 1.554, 0.091, 0.079, 3.103, 0.12, ink)
          b(0, 0.297, 0.076, w - 0.39, 0.595, 0.16, '#3b3837')
        } else {
          for (let k = -1; k <= 1; k++) {
            b(k * 1.824, 1.476, 0.102, 1.772, 2.94, 0.229, ink)
            p(k * 1.824, 1.634, 0.227, 1.646, 2.357, glazing, '#747673')
            b(k * 1.824, 1.038, 0.28, 1.733, 0.078, 0.16, silver)
          }
        }
        const name = via
          ? i % 2
            ? 'VIA  Rail Canada'
            : 'Billetterie   /   Tickets'
          : side < 0 && i === 16
            ? 'McDonald’s'
            : side > 0 && i < 6
              ? [
                  'Sortie',
                  '',
                  'Couche-Tard',
                  'Départs    /    Departures',
                  'Dame Nature',
                  'Déli Planet',
                ][i]
              : side > 0 && i === 14
                ? 'Salon Affaires'
                : i % 4 === 0
                  ? 'Sortie   /   Exit'
                  : ''
        if (name)
          p(0, 3.498, 0.253, 4.57, 0.594, lettering(name, ink, via && i % 2 ? '#ffce24' : milk, 86))
      }
      if (i % 4 === 0) finish()
    }
  }
  const boardHeight = concourse.crest
  const departures = art('gare trains overhead', 892, 696, (g) => {
    g.rectFill('#10101c')
    for (const s of [107, 785]) {
      g.type('VIA', s, 49, 78, '#f8dd9a', 'center', 'italic 900 @ Arial')
      g.type('VIA Rail Canada', s, 97, 18, cream)
    }
    g.type('12:23', 446, 54, 41, milk)
    for (let i = 0; i < 2; i++) {
      const top = 101 + i * 303
      g.type(i ? 'ARRIVÉES      ARRIVALS' : 'DÉPARTS      DEPARTURES', 446, top, 28, '#d0e2ff')
      g.line(12, top + 59, 880, top + 59, '#669f82', 4)
      const x = [21, 134, 366, 508, 656, 754]
      const titles = i
        ? ['TRAIN', 'PROVENANCE', 'ARRIVÉE', 'PRÉVUE', 'VOIE', 'ÉTAT']
        : ['TRAIN', 'DESTINATION', 'DÉPART', 'PRÉVU', 'VOIE', 'ÉTAT']
      titles.forEach((t, j) => g.type(t, x[j], top + 35, 17, '#c3dcff', 'left'))
      for (let j = 0; j < 5; j++) {
        const k = (j + 3 * i) % 7
        const data = [
          [63, 28, 35, 15, 65, 24, 37][k],
          ['TORONTO', 'QUÉBEC', 'OTTAWA', 'HALIFAX', 'TORONTO', 'QUÉBEC', 'OTTAWA'][k],
          '1' + (2 - i + Math.floor(j / 3)) + ':' + [32, 41, 57, 12, 39][j],
          '—',
          String([14, 13, 16, 18, 17, 15, 12][k]),
          i ? 'ARRIVÉ' : 'À L’HEURE',
        ]
        data.forEach((t, v) =>
          g.type(
            String(t),
            x[v],
            top + 82 + j * 31,
            20,
            '#ffac66',
            'left',
            '500 @ monospace',
            118 + (v === 1 ? 88 : 0),
          ),
        )
      }
    }
  })
  const screens = art('gare platform monitors', 168, 316, (g) => {
    g.rectFill('#172334')
    g.rectFill('#f3cc64', 0, 0, 168, 42)
    g.type('VIA', 84, 23, 34, ink, 'center', 'bold italic @ Arial')
    g.type('Départs', 84, 82, 30, milk)
    g.type('Departures', 84, 116, 23, cream)
    g.rectFill('#c9dbef', 7, 156, 154, 149)
    g.type('↓', 84, 217, 111, ink)
  })
  function stair({ x, z, rx, rz, tracks }, index) {
    const y = gare.y,
      l = local(x, y, z, half)
    const { b } = l
    b(0, 0.034, 0, rz * 2, 0.071, rx * 2, '#201f1f')
    for (let side of [-1, 1]) {
      b(side * (rz - 0.099), 0.558, 0, 0.188, 1.107, rx * 2, '#41403f')
      b(side * (rz - 0.099), 1.118, 0, 0.209, 0.053, rx * 2, steel)
      b(side * (rz - 0.029), 0.079, 0, 0.068, 0.146, rx * 2, ink)
      for (let v of [-1, 1]) {
        const pos = l.pos(side * 1.95, 0, v * 0.16)
        R([pos[0], y + 0.955, pos[2]], l.pos(side * 1.95, 0.343, v * (rx - 0.26)), 0.034, silver)
      }
    }
    b(0, 0.533, 0, rz * 2 - 0.23, 1.04, 0.21, '#464342')
    for (let end of [-1, 1]) {
      const f = local(x + end * (rx - 0.23), y, z, end * half)
      const { pos, b, p } = f
      for (let s of [-1, 1]) {
        const a = s * (rz - 0.427),
          track = tracks[s * end > 0 ? 1 : 0]
        b(a, 0.622, 0, 0.831, 1.238, 0.435, '#d0c7b4')
        b(a, 1.256, 0, 0.854, 0.038, 0.455, cream)
        b(a, 0.631, 0.231, 0.663, 1.098, 0.033, '#d5ccb7')
        b(a + 0.231 * s, 0.651, 0.264, 0.035, 0.089, 0.028, brass)
        b(a, 2.366, 0, 0.113, 2.23, 0.151, '#cebfa9')
        b(a, 2.691, 0.123, 0.457, 0.341, 0.134, '#d8d3bf')
        p(
          a,
          2.691,
          0.198,
          0.435,
          0.316,
          art('track ' + track, 186, 147, (g) => {
            g.rectFill('#eef3ed')
            g.type(String(track), 93, 78, 123, '#101116')
          }),
        )
        b(a + s * 0.208, 1.91, 0.057, 0.519, 0.913, 0.097, ink)
        p(a + s * 0.208, 1.911, 0.109, 0.455, 0.842, screens)
        for (let v of [-1, 1]) {
          const u = a + v * 0.125
          B(...pos(u, 3.467, 0), 0.176, 0.783, 0.164, steel, half, 0, v * 0.183)
          for (let j = 0; j < 10; j++)
            b(u + (j - 4.5) * v * 0.012, 3.181 + j * 0.061, 0.091, 0.141, 0.018, 0.019, ink)
        }
      }
      // Brass framed half-height doors with clear glass leaves.
      for (let k = -2; k <= 2; k++) {
        const u = k * 0.751
        b(u, 0.53, 0.102, 0.053, 1.038, 0.089, brass)
        b(u, 0.992, 0.105, 0.074, 0.159, 0.107, '#dec28a')
        if (k === 2) continue
        const a = u + 0.375
        b(a, 0.095, 0.096, 0.734, 0.054, 0.054, brass)
        b(a, 1.024, 0.099, 0.751, 0.047, 0.065, '#d0a563')
        p(a, 0.555, 0.095, 0.729, 0.899, opening.glass, '#cce7f7', 2)
      }
    }
    if (index === 0 || index === 3 || index === 5) {
      const h = boardHeight - 3.491
      const f = local(x, y, z, -half)
      f.b(0, h, 0, 4.974, 3.924, 0.237, ink)
      f.p(0, h, 0.128, 4.87, 3.805, departures)
      P(x + 0.128, y + h, z, 4.87, 3.805, departures, half)
      for (let s of [-1, 1]) f.b(s * 1.296, h + 2.647, 0, 0.081, 1.578, 0.078, ink)
      f.g(0, h, 0.148, 6.24, 4.069, '#111a29')
    }
    S(x, y, z, 11.8, 7.32, 0.785)
  }
  function build() {
    const y = gare.y
    // Yellow returns and leaf-painted piers at the bottom of the hotel bank.
    const arch = local(-206.7, y, 417.55)
    arch.b(0, 3.015, 0, 6.172, 0.766, 0.541, '#deb33c', true)
    arch.p(0, 3.112, 0.287, 6.17, 0.584, mural)
    arch.b(0, 2.94, 0.325, 1.32, 0.337, 0.107, steel)
    arch.p(0, 2.94, 0.387, 1.286, 0.3, lettering('SORTIE  EXIT', milk, '#c52e2d', 129))
    for (let s of [-1, 1]) {
      arch.b(s * 2.99, 1.32, 0, 0.212, 2.64, 0.525, '#ddb33c', true)
      arch.b(s * 2.945, 1.32, 0.764, 0.079, 2.64, 1.021, '#e9b939', true)
      arch.b(s * 2.884, 0.99, 0.754, 0.091, 0.043, 0.89, ink)
    }
    for (const q of pillars) {
      add(
        new T.CylinderGeometry(0.384, 0.384, 3.52, 32),
        q.x,
        y + 1.76,
        q.z,
        0,
        0,
        0,
        milk,
        floralPier,
        true,
      )
      C(q.x, y + 0.232, q.z, 0.401, 0.464, silver, 0.401, 24)
      C(q.x, y + 0.482, q.z, 0.409, 0.06, brass, 0.409, 24)
      S(q.x, y, q.z, 1.76, 1.721, 0.756)
    }
    for (const [x, z] of [
      [-206.7, 419],
      [-206.7, 449.2],
      [-187.5, 449.2],
      [-187.5, 469.3],
    ]) {
      C(x, y + 3.201, z, 2.742, 0.584, ink, 2.75, 56)
      disc(x, y + 2.971, z, 2.68, 0.14, brass)
      disc(x, y + 2.89, z, 2.59, 0.069, '#ffdf95')
      disc(x, y + 2.84, z, 2.367, 0.064, '#ac8341')
      disc(x, y + 2.761, z, 2.312, 0.114, '#eac185')
      for (let i = 0; i < 12; i++) {
        const a = (2 * pi * i) / 12
        discLight(x + Math.cos(a) * 2.11, y + 2.713, z + Math.sin(a) * 2.11, 0.061)
      }
    }
    finish()
    // The station's short end walls carry the reliefs below arched glazing.
    endWindow(local(hall.x0, y, 506.5, half))
    endWindow(local(hall.x1, y, 506.5, -half))
    longWall(1)
    longWall(-1)
    const acoustic = art('station acoustic panels', 512, 512, (g) => {
      g.rectFill('#c3af95')
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          const a = i * 64,
            b = j * 64
          g.rectFill((i * 11 + j * 3) % 9 < 4 ? '#dccbad' : '#dac9ac', a, b, 63, 63)
          for (let k = 0; k < 3; k++)
            g.disc(a + 13 + k * 16, b + 12 + ((k * 17 + i * 7 + j * 11) % 42), 1.069, '#725e48')
        }
      grain(g, 11)
    })
    // Suspended acoustic tile follows the two halves of the rigid frame.
    // The shopfronts stand inboard of the structural span.
    const run = concourse.span / 2
    const slope = Math.atan2(concourse.crest - concourse.pier, run)
    const mid = 506.5
    const start = staircases[0].x - concourse.pitch / 2
    const end = start + concourse.length
    const bounds = [
      hall.x0,
      ...Array.from({ length: 22 }, (_, j) => start + (j * concourse.length) / 21),
      hall.x1,
    ]
    for (let i = 1; i < bounds.length; i++) {
      const x = (bounds[i - 1] + bounds[i]) / 2,
        span = bounds[i] - bounds[i - 1]
      for (const sign of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          const z = mid + (sign * (j + 0.5) * run) / 3
          P(
            x,
            y + hallCeiling(z),
            z,
            span + 0.015,
            run / 3 / Math.cos(slope) + 0.017,
            acoustic,
            0,
            '#ece5da',
            half + sign * slope,
          )
        }
      }
      for (let k = -2; k <= 2; k++) {
        const z = mid + k * 4.86,
          H = y + hallCeiling(z)
        disc(x, H - 0.057, z, 0.421, 0.107, '#c7b9a5')
        disc(x, H - 0.111, z, 0.221, 0.032, '#7c776d')
        disc(x, H - 0.134, z, 0.149, 0.033, '#fffaf2')
        G(x, H - 0.159, z, 2.16, 2.16, '#97adb9', 0, half + Math.sign(k) * slope)
      }
    }
    for (const x of [start, end]) {
      for (const s of [-1, 1]) {
        const z = mid + s * 6.75
        B(x, y + hallCeiling(z) - 0.1, z, 0.214, 0.256, 13.5 / Math.cos(slope), '#b8a589', 0, s * slope)
      }
    }
    for (let s of [-1, 1]) {
      const z = 506.5 + s * 11.986
      B(
        (hall.x0 + hall.x1) * 0.5,
        y + hallCeiling(z) - 0.212,
        z,
        hall.x1 - hall.x0,
        0.284,
        3.027,
        '#ad8f80',
        0,
        0,
        0,
        true,
      )
      B(
        (hall.x0 + hall.x1) * 0.5,
        y + hallCeiling(z) - 0.179,
        z - s * 1.514,
        hall.x1 - hall.x0,
        0.391,
        0.103,
        ink,
      )
    }
    for (const [i, q] of staircases.entries()) stair(q, i)
    for (const [id, { x, z, facing }] of waiting.entries()) {
      const l = local(x, y, z, facing > 0 ? 0 : pi)
      for (let j = -3; j <= 4; j++) {
        const a = j * 0.616 - 0.31
        l.b(a, 0.501, 0.019, 0.033, 0.292, 0.032, steel)
        l.b(a, 0.644, 0.034, 0.052, 0.041, 0.353, ink)
      }
      l.b(0, 0.346, 0, 4.369, 0.126, 0.118, steel)
      for (let j of [-1, 1]) l.b(j * 1.672, 0.187, 0, 0.081, 0.374, 0.46, silver)
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.616
        add(
          new RoundedBoxGeometry(0.565, 0.106, 0.543, 1, 0.051),
          ...l.pos(a, 0.447, 0),
          0,
          0,
          0,
          '#e0ddd7',
        )
        add(
          new RoundedBoxGeometry(0.565, 0.548, 0.113, 1, 0.055),
          ...l.pos(a, 0.697, -0.243),
          -0.179,
          facing > 0 ? 0 : pi,
          0,
          '#e6e3dd',
        )
        l.b(a, 0.898, -0.158, 0.32, 0.016, 0.019, '#bfb8a9')
      }
      S(x, y, z, 6.12, 1.79, 0.761)
      if (id % 3 === 2) continue
      const color = ['#384048', '#843232', '#9c7645', '#2e384d'][id % 4]
      add(
        new RoundedBoxGeometry(0.446, 0.67, 0.313, 2, 0.053),
        ...l.pos(0.132, 0.409, 0.493),
        0,
        0,
        0,
        color,
      )
      for (let k of [-1, 1]) {
        l.b(0.132 + k * 0.098, 0.826, 0.482, 0.021, 0.46, 0.022, silver)
        l.b(0.132 + k * 0.168, 0.059, 0.483, 0.048, 0.116, 0.096, ink)
        l.b(0.132 + k * 0.12, 0.42, 0.644, 0.017, 0.511, 0.024, ink)
      }
      l.b(0.132, 1.067, 0.477, 0.252, 0.048, 0.062, ink)
    }
    // Fabric flags at the ticket-office side. Model the folds in the geometry.
    for (const v of [-1, 1]) {
      const flag = art('flag' + v, 512, 300, (g) => {
        if (v === 1) {
          g.rectFill('#e32b31')
          g.rectFill(milk, 128, 0, 256, 300)
          g.fillStyle = '#dc232c'
          g.beginPath()
          for (let sign of [1, -1]) {
            const pts = [
              [0, 41],
              [23, 84],
              [45, 69],
              [37, 135],
              [63, 106],
              [69, 122],
              [108, 114],
              [94, 150],
              [105, 158],
              [53, 200],
              [60, 221],
              [4, 214],
              [4, 261],
            ]
            for (let [x, y] of sign === 1 ? pts : pts.reverse()) g.lineTo(256 + sign * x, y)
          }
          g.fill()
        } else {
          g.rectFill('#2856a8')
          g.rectFill(milk, 231, 0, 50, 300)
          g.rectFill(milk, 0, 127, 512, 46)
          for (let x of [114, 398])
            for (let y of [65, 237]) g.type('⚜', x, y, 103, milk, 'center', '500 @ Arial')
        }
      })
      const cloth = new T.PlaneGeometry(3.54, 2.067, 32, 8),
        p = cloth.attributes.position
      for (let j = 0; j < p.count; j++) p.setZ(j, 0.082 * Math.sin(8 * p.getX(j) + 0.21 * p.getY(j)))
      cloth.computeVertexNormals()
      const X = -159 + v * 2.395
      add(cloth, X, y + 6.728, 517.54, 0, pi, 0, milk, flag)
      for (let n of [-1, 1])
        R(
          [X + n * 1.63, y + 7.73, 517.54],
          [X + n * 1.63, y + hallCeiling(517.54) - 0.28, 517.54],
          0.014,
          ink,
        )
      B(X, y + 7.798, 517.54, 3.713, 0.08, 0.08, silver)
    }
    finish()
  }
  return { ceiling, wall, pvm, build }
}
