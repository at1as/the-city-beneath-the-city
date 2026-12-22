import { risers } from './elevations.js'
import * as T from 'three'
import { grain } from '../art.js'
import { point, edges } from './network.js'
import { passageDoors, twinPortal } from './navigation.js'

const pi = Math.PI,
  half = pi / 2,
  ivory = '#e9e4dd',
  ink = '#202124',
  al = '#bfc0c0',
  cream = '#fff8eb',
  wood = '#ceac81',
  slate = '#464446',
  stone = '#aca399'
const yaw = (e) => Math.atan2(-e.ux, -e.uz)
const kinds = ['stationLink', 'transfer', 'passageB', 'ascentB', 'galleryB', 'bona']
export const isBona = (e) => kinds.includes(e.kind)
export function bonaventureLeg({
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
  scene,
  atlas,
  stationAtlas,
}) {
  const { glass } = opening
  const loc = (e, s) => {
    const p = point(e, s)
    return local(p.x, p.y, p.z, yaw(e))
  }
  function texture(which, id) {
    const a = which ? stationAtlas : atlas
    return art((which ? 'station' : 'inside') + id, 640, 320, (g) => {
      const w = a.width / 2,
        h = a.height / 4
      g.drawImage(a, (id % 2) * w + 4, Math.floor(id / 2) * h + 4, w - 8, h - 8, 0, 0, 640, 320)
    })
  }
  const rib = art('bona formwork', 512, 512, (g) => {
    g.rectFill('#aea799')
    for (let i = 0; i < 512; i += 16) {
      g.rectFill(i % 48 ? '#54463839' : '#e1dbd467', i, 0, 6, 512)
      g.rectFill('#33271c5c', i + 5, 0, 1, 512)
    }
    for (let i = 0; i < 1000; i++)
      g.disc((i * 191.317) % 512, (i * i * 33.22 + 3) % 512, 0.35 + (i % 4) * 0.23, '#46362860')
    for (const x of [43, 470]) for (const y of [48, 464]) g.disc(x, y, 2.6, '#403731')
    grain(g, 36)
  })
  const brick = art('station brick', 768, 512, (g) => {
    g.rectFill('#aba296')
    for (let j = 0; j < 26; j++)
      for (let i = -1; i < 11; i++) {
        const x = 80 * i + (j % 2) * 40,
          y = j * 20
        g.rectFill('#473e37', x, y, 78, 19)
        g.rectFill(
          ['#706860', '#776b60', '#726a62', '#665e55'][(j * 7 + i * i + 5) % 4],
          x + 1,
          y + 1,
          76,
          17,
        )
        g.rectFill('#e6d5c263', x + 2, y + 2, 74, 1)
      }
    grain(g, 47)
  })
  const oak = art('maple veneer', 512, 512, (g) => {
    g.rectFill('#c8a47c')
    for (let i = 0; i < 512; i++) {
      const delta = 5 * Math.sin(i * 0.087)
      g.strokeStyle = i % 3 ? '#68452621' : '#fff8d926'
      g.beginPath()
      g.moveTo(i, 0)
      g.bezierCurveTo(i + delta, 130, i - delta * 1.7, 381, i + 2, 512)
      g.stroke()
    }
    grain(g, 9)
  })
  const ice = art('frosted gallery', 512, 512, (g) => {
    const c = g.createLinearGradient(0, 0, 0, 512)
    for (let [y, col] of [
      [0, '#373634'],
      [0.04, '#b7bdb5'],
      [0.18, '#8e9794'],
      [0.56, '#99a6a6'],
      [0.94, '#7b8181'],
      [1, '#383939'],
    ])
      c.addColorStop(y, col)
    g.rectFill(c)
    for (let x = 0; x < 512; x += 128) {
      g.rectFill('#e3f2fc4a', x, 0, 2, 512)
      g.rectFill('#81949381', x + 2, 0, 1, 512)
    }
    grain(g, 5)
  })
  // New line art in the style of the temporary black-on-white panels.
  function mural(i) {
    return art('flower walk ' + i, 810, 540, (g) => {
      g.rectFill('#f2efe8')
      const stroke = (...points) => {
        g.beginPath()
        points.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y)))
        g.stroke()
      }
      const loop = (x, y, w, h, a = 0) => {
        g.beginPath()
        g.ellipse(x, y, w, h, a, 0, pi * 2)
        g.stroke()
      }
      g.lineWidth = 6
      g.lineCap = 'round'
      g.lineJoin = 'round'
      g.strokeStyle = '#252326'
      for (let n = 0; n < 3; n++) {
        const k = i * 3 + n,
          x = 132 + 265 * n,
          top = 128 + 18 * Math.cos(k * 4)
        g.save()
        g.translate(x, top)
        g.rotate(0.12 * Math.sin(k * 7))
        for (let a = 0; a < 6; a++) {
          g.rotate(pi / 3)
          loop(0, -53, 32 + 4 * Math.sin(a + k), 51 + 7 * Math.cos(k - a), 0.16)
        }
        g.fillStyle = '#f2efe8'
        g.beginPath()
        g.arc(0, 0, 37, 0, pi * 2)
        g.fill()
        g.stroke()
        g.disc(-11, -5, 3.5, ink)
        g.disc(10, -6, 3.5, ink)
        g.beginPath()
        g.arc(0, 3, 15, 0.26, 2.93)
        g.stroke()
        stroke([0, 42], [-11, 116], [0, 201])
        const stride = 31 + 29 * Math.sin(k * 3.79)
        stroke([0, 201], [stride, 253], [58, 320], [82, 319])
        stroke([0, 201], [-stride, 255], [-64, 299], [-43, 303])
        stroke([-11, 116], [-64, 186], [-77, 227])
        stroke([-11, 116], [42, 168], [81, 145])
        if (k % 3 === 1) {
          loop(-72, 301, 46, 46)
          loop(103, 301, 46, 46)
          stroke([-72, 301], [0, 219], [103, 301], [78, 148])
          stroke([-72, 301], [1, 301], [87, 211])
        } else {
          g.strokeRect(-117, 226, 66, 82)
          stroke([-108, 225], [-102, 214], [-81, 212], [-70, 226])
        }
        g.restore()
      }
      grain(g, 7)
    })
  }
  function board(e, s, front, back, w = 3.75, y = 2.57, dark = false) {
    const l = loc(e, s),
      bg = dark ? ink : '#e8e6e2',
      fg = dark ? cream : ink
    l.b(0, y, 0, w, 0.421, 0.084, bg, true)
    for (let sign of [-1, 1]) {
      l.b(sign * w * 0.39, (roof(e) + y) / 2, 0, 0.021, roof(e) - y, 0.027, ink)
      P(
        ...l.pos(0, y, 0.048 * sign),
        w - 0.19,
        0.394,
        lettering(sign > 0 ? front : back, bg, fg, 76),
        yaw(e) + (sign === 1 ? 0 : pi),
      )
      l.b(sign * (w / 2 - 0.048), y, 0, 0.096, 0.426, 0.117, ink)
    }
  }
  function poster(l, w, i) {
    const id = i % 3
    const pic = art('passage print' + id, 384, 576, (g) => {
      const col = ['#234253', '#833345', '#146161'][id]
      g.rectFill(col)
      g.drawImage(texture(true, [2, 3, 1][id]).image, 153, 0, 381, 320, 0, 138, 384, 328)
      g.type(['SAQ', 'MONTRÉAL', 'Les Halles'][id], 192, 73, 65, cream, 'center', 'bold @ Georgia', 358)
      g.type(
        ['VINS DU QUÉBEC', 'EN FLEURS', 'DE LA GARE'][id],
        192,
        518,
        27,
        cream,
        'center',
        '500 @ Arial',
      )
    })
    l.b(0, 1.59, 0.077, w + 0.31, 2.09, 0.16, '#633e35')
    l.b(0, 1.6, 0.172, w + 0.094, 1.799, 0.067, ink)
    l.p(0, 1.601, 0.213, w, 1.71, pic)
    l.g(0, 1.57, 0.238, w * 1.8, 2.68, '#544437')
  }
  function tiled(l, u, H) {
    l.b(0, H / 2, -0.06, u + 0.015, H, 0.122, '#d9cec0')
    l.b(0, 0.188, 0.022, u, 0.377, 0.067, '#afa392')
    l.b(0, 0.068, 0.04, u, 0.135, 0.098, slate)
    for (let x of [-u * 0.333, 0, u * 0.333]) l.b(x, H / 2, 0.007, 0.009, H, 0.012, '#746453')
    l.b(0, H - 0.381, 0.008, u, 0.012, 0.014, slate)
  }
  function stationWall(l, e, side, i, u, H, z) {
    const { b, p, pos } = l
    if (e.d < 20 && e.ux > -0.1) {
      if (side === 1) {
        const name = ['Banque Nationale', 'Bentley', 'Meubles RD'][i] || 'Bentley'
        storefront(l, u, H, name, [6, 0, 7][i] || 0, false, i === 1)
        return
      }
      // Recessed REM access alongside the walk. The fare area stays outside the guide.
      if (i === 1) {
        b(0, 0.42, -7.462, u, 5.49, 0.248, '#adaea9')
        b(0, 3.136, -3.731, u, 0.211, 7.462, ivory, true)
        b(0, -0.079, -1.03, u, 0.155, 2.11, '#d9d5cb')
        b(0, 1.189, -6.64, u, 1.894, 1.535, '#505550')
        b(0, 2.53, -6.64, u, 0.793, 1.49, stone)
        b(0, 1.561, -5.855, u, 0.079, 0.038, '#a4cf61', true)
        p(0, 1.177, -5.856, 3.481, 0.55, lettering('Gare Centrale', '#505550', cream, 98))
        for (let j = -4; j <= 4; j++) b((j * u) / 9, 2.562, -5.887, 0.014, 0.79, 0.036, slate)
        for (let j = 0; j < 12; j++) {
          b(0, -0.113 - j * 0.182, -2.264 - j * 0.343, 3.261, 0.19, 0.351, j % 2 ? '#565756' : '#454943')
          b(0, -0.012 - j * 0.182, -2.09 - j * 0.343, 3.251, 0.02, 0.033, al)
        }
        b(0, 0.017, -1.639, 3.239, 0.036, 0.89, al)
        b(0, 0.039, -1.946, 3.124, 0.013, 0.052, '#ffcc59', true)
        b(0, 2.744, -0.364, u, 0.413, 0.161, '#453944')
        p(0, 2.744, -0.271, 2.57, 0.358, lettering('R    Accès REM', '#453944', cream, 96))
        for (let v of [-1, 1]) {
          b(v * u * 0.49, 0.515, -3.69, 0.183, 5.41, 7.38, cream)
          b(v * 2.389, 0.233, -4.649, 1.636, 1.886, 5.11, '#c5c7c4')
          b(v * 2.389, 1.201, -4.649, 1.636, 0.062, 5.11, al)
          b(v * 2.263, 3.004, -3.941, 0.092, 0.069, 5.3, cream, true)
          b(v * 2.693, 1.887, -5.478, 0.396, 1.67, 0.459, '#999a92')
          b(v * (u * 0.5 - 0.315), 1.58, 0, 0.63, 3.17, 0.381, '#56504b')
          p(
            v * (u * 0.5 - 0.315),
            1.722,
            0.204,
            0.49,
            0.49,
            art('rem monogram', 180, 180, (g) => {
              g.rectFill('#233630')
              g.disc(90, 90, 61, '#a3d86b')
              g.type('R', 90, 96, 86, '#223531', 'center', 'bold @ Arial')
            }),
          )
          for (let j of [-1, 1]) {
            const x = v * 0.812 + j * 0.644
            b(x, 0.463, -1.823, 0.144, 0.881, 0.722, al)
            b(x, 0.893, -1.837, 0.153, 0.052, 0.713, slate)
            b(x, 0.121, -3.916, 0.148, 0.881, 3.927, al, false, -0.441)
            b(x, 0.537, -3.916, 0.153, 0.04, 3.927, '#e0e3dc', true, -0.441)
            b(x, 0.24, -1.447, 0.077, 0.077, 0.017, v > 0 ? '#92e35b' : '#ba4337', true)
            R(pos(x, 0.95, -1.32), pos(x, 0.95, -2.19), 0.044, ink)
            R(pos(x, 0.95, -2.19), pos(x, -0.701, -5.692), 0.044, ink)
            R(pos(x, 0.839, -1.41), pos(x, -0.795, -5.692), 0.035, al)
          }
          for (let j of [1, 2]) discLight(...pos(v * j * 0.94, 2.99, -3.81), 0.088)
        }
        return
      }
      tiled(l, u, H)
      if (i === 0) {
        b(0, 1.157, 0.08, 1.69, 2.314, 0.161, slate)
        for (let s of [-1, 1]) b(s * 0.388, 1.102, 0.179, 0.768, 2.205, 0.038, al)
        p(0, 2.457, 0.102, 1.72, 0.25, lettering('↕   Ascenseur', ink, cream, 84))
        b(1.1, 1.185, 0.121, 0.112, 0.398, 0.069, ink)
      } else poster(l, 1.12, 0)
      return
    }
    tiled(l, u, H)
    if (e.ux < -0.5) {
      if (i === 0) {
        p(0, 1.552, 0.033, u - 0.018, 3.106, oak, '#997253')
        poster(l, 1.116, 1)
        return
      }
      const ad = art('bona digital' + side + i, 1024, 411, (g) => {
        if (i === (side > 0 ? 1 : 2)) {
          const sky = g.createLinearGradient(0, 0, 950, 420)
          sky.addColorStop(0, side > 0 ? '#a1bbdd' : '#fff8eb')
          sky.addColorStop(1, side > 0 ? '#e9dff0' : '#f3c299')
          g.rectFill(sky)
          g.type('iPhone', 226, 173, 79, ink, 'center', 'bold @ Arial')
          g.type('MONTRÉAL', 226, 241, 21, ink, 'center', 'bold @ Arial')
          for (let j = 0; j < 3; j++) {
            g.save()
            g.translate(542 + 128 * j, 61 - j * 29)
            g.rotate(-0.32)
            const color = ['#1e2947', '#acb9c3', '#d96e3e'][j]
            g.beginPath()
            g.roundRect(0, 0, 238, 489, 32)
            g.fillStyle = color
            g.fill()
            g.lineWidth = 5
            g.strokeStyle = '#ffffffaa'
            g.stroke()
            g.beginPath()
            g.roundRect(11, 12, 216, 134, 27)
            g.fillStyle = '#06092c24'
            g.fill()
            for (let [x, y] of [
              [51, 48],
              [108, 78],
              [51, 110],
            ]) {
              g.disc(x, y, 30, '#c6c6ce')
              g.disc(x, y, 27, '#0d1020')
              g.disc(x, y, 14, '#1a1e32')
              g.disc(x + 5, y + 6, 3, '#6293c3')
            }
            g.disc(198, 47, 12, '#fff9dd')
            g.restore()
          }
          grain(g, 6)
          return
        }
        const bg = g.createLinearGradient(0, 0, 50, 411)
        bg.addColorStop(0, side > 0 ? '#14245a' : '#57184b')
        bg.addColorStop(1, side > 0 ? '#67ddea' : '#db77a6')
        g.rectFill(bg)
        g.type('Montréal', 509, 79, 81, '#faf5ff', 'center', 'bold @ Arial')
        g.type('TOUTE LA VILLE À PIED', 509, 149, 28, 'white')
        for (let j = 0; j < 46; j++) {
          const h = 42 + 44 * (Math.cos(j * j) + 1)
          g.rectFill('#19203b', j * 23, 411 - h, 23, h)
          for (let k = 16; k < h; k += 18) g.rectFill('#ffa14c', j * 23 + 6, 411 - k, 6, 9)
        }
        for (let j of [248, 715]) {
          g.rectFill('#252640', j - 20, 207, 44, 196)
          g.rectFill('#252640', j - 5, 173, 13, 39)
        }
        grain(g, 4)
      })
      b(0, 1.63, 0.053, u - 0.22, 2.71, 0.102, slate)
      p(0, 1.63, 0.111, u - 0.316, 2.554, ad)
      l.g(0, 1.61, 0.153, u + 0.63, 3.81, '#36446e')
      return
    }
    if (z < 602 && z > 565 && side > 0) {
      p(0, 1.6, 0.092, u + 0.003, 3.174, mural(i % 4))
      b(u / 2, 1.59, 0.096, 0.019, 3.2, 0.034, al)
      for (let j of [-1, 0, 1]) discLight(...pos(j * u * 0.302, 3.143, 0.414), 0.043)
      return
    }
    for (let v of [-1, 1]) {
      const X = v * (u * 0.5 - 0.189)
      b(X, 1.615, 0.056, 0.341, 3.245, 0.131, '#b7aa95')
      b(X, 2.42, 0.133, 0.166, 0.58, 0.081, '#83613f')
      b(X, 2.42, 0.185, 0.121, 0.493, 0.04, '#ffe4a2', true)
      l.g(X, 2.414, 0.212, 0.891, 1.342, '#ad722e')
      b(v * (u * 0.5 - 0.384), 2.71, 0.051, 0.068, 1.012, 0.116, '#633e35')
    }
    if (z < 602) {
      for (let v of [-1, 1]) {
        b(v * u * 0.293, 1.59, 0.034, u * 0.21, 2.27, 0.071, '#7b6756')
        p(v * u * 0.293, 1.59, 0.079, u * 0.21 - 0.06, 2.191, ice, '#ccafa0')
      }
      poster(l, 1.12, i)
    } else {
      p(0, 1.678, 0.051, u - 0.15, 2.272, ice, '#ebba87')
      b(0, 0.494, 0.046, u, 0.166, 0.107, stone)
      for (let v of [-1, 0, 1]) b(v * u * 0.303, 1.68, 0.086, 0.065, 2.28, 0.07, al)
    }
  }

  function storefront(l, u, H, name, id, food, gate) {
    const { b, p, pos } = l
    const block = name === 'H&R BLOCK',
      green = name === 'GREEN',
      sushi = name === 'VUA',
      bank = name === 'Banque Nationale'
    const bg = block ? '#e6eee6' : sushi ? '#a52e21' : green ? '#252822' : bank ? '#ebebe9' : ink
    const fg = bank ? '#b01c28' : block ? '#16823d' : green ? '#b3cc58' : cream
    const facade = green ? 'GREEN   Traiteur & Café' : sushi ? 'VUA   SANDWICHS  •  SUSHI' : name
    b(0, H / 2, -2.42, u, H, 0.21, ink)
    b(0, -0.056, -1.2, u, 0.108, 2.44, food ? '#806c5e' : '#a5a19c')
    b(0, 2.55, -1.18, u, 0.15, 2.42, '#d8cdbd', true)
    p(0, 1.241, -2.305, u - 0.12, 2.46, texture(food, id), block ? '#b6dabe' : '#fff1dd')
    for (let side of [-1, 1]) {
      b((u * 0.5 - 0.044) * side, 1.269, -1.166, 0.106, 2.555, 2.39, '#60584e')
      b((u * 0.5 - 0.142) * side, H * 0.5, 0.01, 0.26, H, 0.284, food ? stone : '#5a5147')
      for (let j of [1, 2]) discLight(...pos(side * u * 0.17 * j, 2.467, -0.663), 0.074)
      if (block) {
        b(side * u * 0.315, 1.38, -0.15, u * 0.195, 1.59, 0.057, '#139434', true)
        p(side * u * 0.315, 1.56, -0.116, u * 0.175, 0.321, lettering('IMPÔTS', '#139434', cream, 122))
        p(
          side * u * 0.315,
          1.271,
          -0.116,
          u * 0.157,
          0.122,
          lettering('H&R BLOCK', '#139434', cream, 98),
        )
      }
      const x = side * u * 0.288
      p(x, 1.19, 0.039, u * 0.398, 2.365, glass, 'white', 2)
      for (let m of [1, 2]) b(side * u * 0.165 * m, 1.21, 0.053, 0.044, 2.42, 0.06, gate ? ink : al)
      b(x, 0.067, 0.033, u * 0.413, 0.131, 0.07, ink)
      b(x, 2.304, 0.034, u * 0.412, 0.038, 0.082, slate)
      if (gate) {
        for (let j = 0; j < 4; j++) {
          b(x, 0.51 + j * 0.355, -0.589, u * 0.219, 0.038, 0.43, '#c9aa7e')
          b(
            x,
            0.658 + j * 0.355,
            -0.582,
            0.386,
            0.25,
            0.195,
            ['#624037', '#ae755b', '#17181c', '#463633'][j],
          )
          R(
            pos(x - 0.065, 0.73 + j * 0.355, -0.583),
            pos(x + 0.067, 0.73 + j * 0.355, -0.583),
            0.021,
            al,
          )
        }
      }
    }
    if (food && !block) {
      b(0, 0.462, -1.21, u * 0.813, 0.917, 0.848, wood)
      b(0, 0.914, -1.21, u * 0.837, 0.087, 0.881, cream)
      b(0, 0.103, -1.19, u * 0.818, 0.197, 0.867, ink)
      p(0, 1.19, -0.731, u * 0.805, 0.48, glass, 'white', 2)
      b(0, 1.442, -0.861, u * 0.817, 0.026, 0.281, al)
      for (let j = -4; j <= 4; j++) {
        const x = j * u * 0.085
        b(x, 0.982, -0.964, u * 0.067, 0.033, 0.29, ink)
        for (let t of [-1, 0, 1])
          b(x + t * 0.103, 1.031, -0.964, 0.091, 0.089, 0.105, t ? '#88a15c' : '#d78842')
      }
    }
    b(0, (H + 2.382) / 2, 0.009, u - 0.044, H - 2.382, 0.17, bg, true)
    p(
      0,
      2.669,
      0.107,
      Math.min(u * 0.838, facade.length * 0.203 + 0.55),
      0.412,
      lettering(facade, bg, fg, 113),
    )
    b(0, 2.387, 0.078, u - 0.163, 0.035, 0.102, '#ffe5b9', true)
  }
  function passage(l, e, i, side, u, H) {
    const { b, p, pos } = l
    if (e.a.z < 630) {
      b(0, H / 2, -0.071, u + 0.014, H, 0.142, stone)
      p(0, H * 0.5, 0.004, u, H, brick)
      b(0, 0.396, 0.036, u, 0.79, 0.074, stone)
      b(0, 0.79, 0.066, u, 0.06, 0.092, al)
      b(0, 0.092, 0.072, u, 0.183, 0.064, slate)
      R(pos(-u * 0.5, 1.035, 0.141), pos(u * 0.5, 1.035, 0.141), 0.029, '#f2eadb')
      for (let v of [-1, 1]) b(v * u * 0.422, 1.01, 0.072, 0.033, 0.056, 0.143, al)
      if (i === 1 || i === 3) {
        b(0, 1.92, 0.03, 1.51, 0.607, 0.108, ink)
        p(0, 1.919, 0.091, 1.415, 0.389, lettering('LE PASSAGE', ink, cream, 111))
      }
      return
    }
    if (side > 0 && i === 0) {
      // View into the branch to the métro. It is not a through route here.
      b(0, H / 2, -3.8, u, H, 0.122, ink)
      b(0, 1.31, -3.481, u, 2.633, 0.152, slate)
      b(0, 2.74, -1.611, u, 0.4, 3.84, stone)
      b(0, -0.061, -1.822, u, 0.121, 3.742, stone)
      for (let j of [-1, 1]) {
        b(j * (u / 2 - 0.18), 1.53, -1.849, 0.39, 3.06, 4.01, stone)
        b(j * 1.452, 2.529, -1.82, 0.144, 0.035, 3.2, cream, true)
        for (let k of [1, 2]) {
          const x = k * j * 1.044 - j * 0.514
          b(x, 1.144, -3.35, 1.036, 2.29, 0.074, al)
          p(x, 1.292, -3.298, 0.964, 1.848, ice)
          b(x, 1.095, -3.24, 0.926, 0.081, 0.09, al)
        }
      }
      b(0, 2.642, 0, u, 0.575, 0.294, ink)
      for (let v of [-1, 1]) {
        const x = v * (u * 0.5 - 0.506)
        b(x, 1.1, -0.37, 0.642, 2.196, 0.71, '#303539')
        p(x, 1.65, 0.001, 0.606, 0.412, lettering('ATM', '#218259', cream, 126))
        b(x, 1.27, -0.001, 0.412, 0.276, 0.118, al)
        b(x, 1.27, 0.063, 0.343, 0.204, 0.019, '#749aa2', true)
        b(x, 0.975, 0.056, 0.453, 0.054, 0.214, al)
      }
      p(0, 2.644, 0.16, 3.62, 0.478, lettering('↓   Métro    Bonaventure', ink, cream, 94))
      b(-1.967, 2.641, 0.159, 0.187, 0.187, 0.043, '#f08e33', true)
      return
    }
    if ((side > 0 && i === 4) || (side < 0 && i === 3)) {
      b(0, 1.51, -0.079, u, 3.02, 0.167, slate)
      for (let j = 0; j < 34; j++) b(0, j * 0.068 + 0.058, 0.024, u - 0.206, 0.061, 0.043, '#928f88')
      p(0, 2.648, 0.028, u * 0.459, 0.31, lettering('LE PASSAGE', slate, cream, 84))
      return
    }
    const [name, id] = (
      side > 0
        ? [null, ['VUA', 5], ['GREEN', 4], ['GREEN', 0], null, ['H&R BLOCK', 6]]
        : [['Gourmet Express', 5], ['Café', 4], ['Dépanneur', 2], null, ['Services', 6], ['Fleurs', 3]]
    )[i]
    storefront(l, u, H, name, id, true, false)
    if (name === 'GREEN') {
      b(0, 0.964, 0.239, u - 0.44, 0.068, 0.522, '#483b2e')
      for (let j = -2; j <= 2; j++) {
        C(...pos(j * 0.914, 0.331, 0.614), 0.04, 0.661, slate)
        C(...pos(j * 0.914, 0.677, 0.614), 0.161, 0.059, ink)
        C(...pos(j * 0.914, 0.023, 0.614), 0.168, 0.036, slate)
        S(...pos(j * 0.914, 0.018, 0.614), 0.81, 0.81)
      }
    }
  }
  const moss = art('vertical garden', 768, 512, (g) => {
    g.rectFill('#1d3322')
    for (let j = 0; j < 28000; j++) {
      const x = (j * 132.61297) % 768,
        y = (j * j * 7.1355) % 515
      const k = Math.floor(
        3 +
          1.27 * Math.cos(x * 0.005 + y * 0.028) +
          0.83 * Math.sin(y * 0.05 - x * 0.014) +
          Math.sin(j * 0.38),
      )
      g.fillStyle = ['#14231a', '#253722', '#374429', '#415732', '#526b39', '#6c803d', '#8a984d'][
        Math.min(6, Math.max(0, k))
      ]
      g.beginPath()
      g.ellipse(x, y, 2 + (j % 4), 4 + (j % 8), j, 0, pi * 2)
      g.fill()
    }
    grain(g, 18)
  })
  function gallery(l, e, side, i, u, H, x) {
    const { b, p, pos } = l
    const early = e.a.x < -200
    b(0, H * 0.5, -0.1, u + 0.022, H, 0.2, ink)
    if (side < 0) {
      p(0, 1.811, 0.019, u, 3.572, ice)
      p(0, 1.811, 0.026, u, 3.572, glass, 'white', 2)
      for (let v of [-1, 0, 1]) b(v * u * 0.336, 1.8, 0.05, 0.041, 3.6, 0.092, slate)
      for (let h of [0.095, 2.691, 3.511]) b(0, h, 0.049, u, 0.095, 0.106, ink)
      if (i % 2 === 0) {
        b(-u * 0.434, H * 0.5, 0.12, u * 0.146, H, 0.368, '#393735')
        p(-u * 0.434, H * 0.5, 0.31, u * 0.139, H, rib, '#615955')
        b(-u * 0.434, 0.104, 0.296, u * 0.154, 0.194, 0.086, ink)
      }
      if (i === 2 || (x > -120 && i === 11)) {
        b(0, 1.35, 0.116, 2.674, 2.7, 0.252, ink)
        for (let v of [-1, 1]) {
          p(v * 0.65, 1.358, 0.248, 1.248, 2.615, ice)
          b(v * 0.143, 1.164, 0.336, 0.037, 0.761, 0.098, al)
        }
      }
      return
    }
    if (early) {
      p(0, H * 0.5, 0.008, u, H, rib, '#534f4d')
      if (i === 3) {
        b(0, 1.48, 0.056, 1.576, 2.96, 0.134, ink)
        p(0, 1.74, 0.129, 1.39, 1.787, directory)
      } else {
        for (let j = 0; j < 6; j++) b(0, 0.45, 0.215 + j * 0.082, u - 0.074, 0.099, 0.074, wood)
        for (let v of [-1, 1]) b(v * u * 0.338, 0.215, 0.391, 0.139, 0.431, 0.473, slate)
        b(0, 0.701, 0.117, u - 0.072, 0.409, 0.125, wood)
        if (i === 1 || i === 5) {
          C(...pos(-u * 0.33, 0.294, 1.012), 0.268, 0.585, ivory, 0.331, 21)
          S(...pos(-u * 0.33, 0, 1.012), 1.183, 1.231)
          for (let t = 0; t < 19; t++) {
            const h = 0.29 + 0.26 * Math.cos(t * 0.89),
              a = t * 2.4
            const X = pos(
              -u * 0.33 + 0.173 * Math.cos(a),
              0.593 + h * 0.926,
              1.012 + 0.181 * Math.sin(a),
            )
            add(
              new T.SphereGeometry(1, 5, 5).scale(0.052, h, 0.081),
              ...X,
              0.317,
              a,
              0.313,
              t % 2 ? '#678446' : '#435d36',
            )
          }
        }
        S(...pos(0, 0.021, 0.341), u * 1.15, 0.991)
      }
      return
    }
    if ([9, 14].includes(i)) {
      p(0, 1.96, 0.043, u - 0.058, 3.83, moss)
      b(0, 0.232, 0.136, u, 0.463, 0.326, slate)
      b(0, 3.704, 0.183, u, 0.041, 0.241, cream, true)
      return
    }
    if (i === 11) {
      p(
        0,
        1.942,
        0.037,
        u,
        3.849,
        art('night show', 768, 512, (g) => {
          g.rectFill('#14325d')
          for (let j = 0; j < 430; j++)
            g.disc((j * 7.866) % 768, (j * j * 6.732) % 512, 0.3 + (j % 6) * 0.22, cream)
          g.type('MONTRÉAL', 384, 221, 66, cream, 'center', '500 @ Georgia')
          g.type('SOUS LES ÉTOILES', 384, 283, 26, cream, 'center', '500 @ Georgia')
        }),
      )
      return
    }
    for (let j of [-1, 0, 1]) {
      const X = (j * u) / 3
      p(X, 1.981, 0.018, u / 3 - 0.02, 3.884, oak, j === -1 ? '#fff4e9' : 'white')
      b(X, 2.959, 0.032, u / 3, 0.011, 0.023, slate)
    }
    if (i % 4 === 1) {
      b(0, 1.479, 0.07, 2.863, 2.961, 0.119, ink)
      for (let j of [-1, 1]) {
        p(j * 0.673, 1.461, 0.142, 1.298, 2.877, oak, '#d7c6b1')
        b(j * 0.092, 1.202, 0.211, 0.031, 0.784, 0.082, al)
      }
    }
    b(0, 0.105, 0.06, u, 0.187, 0.113, slate)
    b(u * 0.412, 1.932, 0.067, 0.122, 3.862, 0.082, '#84664b')
    b(u * 0.412, 1.932, 0.118, 0.06, 3.862, 0.065, '#fffde0', true)
    l.g(u * 0.412, 1.941, 0.179, 0.72, 6.196, '#795933')
  }
  const directory = art('pb directory', 440, 566, (g) => {
    g.rectFill('#fdf7eb')
    g.type('PLACE BONAVENTURE', 220, 46, 27, ink, 'center', 'bold @ Arial')
    g.type('01   /   RÉPERTOIRE', 220, 105, 18, slate)
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 5; k++)
        g.rectFill(j === 1 && k === 0 ? '#b98149' : '#c1bcb0', 43 + j * 91, 139 + k * 40, 79, 32)
    for (let [i, name] of [
      '←   Gare Centrale',
      '←   Le Passage',
      '→   Portail Nord-Est',
      '→   OACI',
    ].entries())
      g.type(name, 47, 391 + i * 36, 19, ink, 'left', '500 @ Arial')
  })

  // The north entrance is seen from the gallery, across its glass guard.
  // The street lobby sits below the reception level. It is not another route.
  function lobby(l, u, H, ry) {
    const { b, p, pos } = l
    const lights = art('de la gauchet éclairage', 768, 512, (g) => {
      const c = g.createLinearGradient(0, 0, 0, 512)
      c.addColorStop(0, '#a9d6f9')
      c.addColorStop(0.65, '#f6faff')
      c.addColorStop(1, '#b5bfcb')
      g.rectFill(c)
      for (let [X, Y, w] of [
        [0, 78, 193],
        [185, 212, 113],
        [319, 12, 217],
        [535, 158, 311],
      ]) {
        g.rectFill('#8499af', X, Y, w, 512 - Y)
        for (let j = 0; j < 14; j++)
          for (let k = 0; k < 20; k++) {
            if (j * 19 > w - 15) break
            g.rectFill(
              (j * 31 + k * 17) % 9 < 4 ? '#abbaC9' : '#6c849b',
              X + j * 19 + 4,
              Y + k * 24 + 5,
              14,
              15,
            )
          }
      }
      g.rectFill('#a9acb0', 0, 442, 768, 70)
      grain(g, 14)
    })
    b(0, -1.415, -4.47, u, 0.11, 8.95, ivory, true)
    b(0, 7.2, -4.494, u, 0.212, 9, ivory, true)
    p(0, 2.92, -8.955, u, 8.652, lights)
    b(0, 2.941, -8.908, u, 0.138, 0.15, ink)
    for (let v of [-1, 1]) {
      b(v * u * 0.494, 2.905, -4.49, 0.175, 8.69, 9.038, '#dad9d1', true)
      b(v * (u * 0.5 - 0.397), H * 0.5, 0, 0.792, H, 0.57, ivory, true)
      b(v * (u * 0.5 - 0.397), 0.09, 0.036, 0.807, 0.18, 0.584, al)
      for (let i = 0; i < 3; i++)
        b((v * (i + 0.5) * u) / 6, 2.865, -8.899, 0.112, 8.68, 0.142, '#33373a')
      b(v * 3.049, 2.928, -4.78, 0.711, 8.66, 0.912, ivory, true)
      b(v * 3.049, -1.169, -4.78, 0.735, 0.391, 0.95, al)
      b(v * 3.061, -0.033, -1.825, 1.891, 0.061, 3.682, cream, true)
      b(v * 3.061, -0.71, -3.645, 1.891, 1.42, 0.094, ivory)
      p(v * 3.061, 0.574, -3.629, 1.891, 1.149, glass, 'white', 2)
      b(v * 3.061, 1.163, -3.628, 1.891, 0.033, 0.051, al)
      for (let j = 0; j < 2; j++) {
        // Suspended bent light tubes, with short vertical support wires.
        const curve = Array.from({ length: 49 }, (_, k) => {
          const a = (pi * k) / 24,
            r = 1 + 0.22 * Math.sin(3 * a + 0.58)
          return new T.Vector3(
            ...pos(
              v * 1.436 + 1.48 * r * Math.cos(a) + j * 0.2,
              3.34 + j * 1.12 + 0.44 * Math.cos(a * 2 + v),
              -4.14 - j * 1.93 + 1.07 * r * Math.sin(a),
            ),
          )
        })
        for (let i of [0, 18, 35]) {
          let a = curve[i]
          R(a.toArray(), [a.x, a.y + 4.2, a.z], 0.007, slate)
        }
        add(
          new T.TubeGeometry(new T.CatmullRomCurve3(curve), 62, 0.029, 6, true),
          0,
          0,
          0,
          0,
          0,
          0,
          '#fff9d8',
          null,
          true,
        )
        G(...pos(v * 1.436, 3.41 + j * 1.12, -4.018 - j * 1.93), 4.113, 3.289, '#655334', ry)
      }
      for (let j of [-1, 1]) {
        const x = v * 4.376 + j * 0.528
        B(...pos(x, -1.121, -5.998 + j * 0.173), 1.283, 0.473, 0.719, '#939944', ry + j * 0.549)
        B(...pos(x, -0.876, -5.998 + j * 0.173), 1.277, 0.111, 0.718, '#b7bc55', ry + j * 0.549)
        S(...pos(x, -1.344, -5.996), 1.472, 1.029)
      }
      C(...pos(v * 3.861, -1.118, -7.081), 0.284, 0.469, slate, 0.379, 24)
      C(...pos(v * 3.861, -0.872, -7.081), 0.38, 0.035, cream, 0.38, 24)
      for (let j of [0, 1]) {
        const x = v * (0.933 + j * 1.121)
        R(pos(x, 0.88, -0.479), pos(x, -0.477, -3.128), 0.025, al)
        for (let end of [0, 1]) {
          const z = -0.479 - end * 2.649,
            y = -1.357 * end
          R(pos(x, y, z), pos(x, y + 0.88, z), 0.024, slate)
          R(pos(x, y + 0.88, z), pos(x, y + 0.88, z + (end ? -0.41 : 0.41)), 0.025, al)
        }
      }
    }
    b(0, -0.031, -0.26, u, 0.063, 0.532, stone)
    for (let j = 0; j < 8; j++) {
      b(0, -0.175 - j * 0.17, -0.67 - j * 0.334, 4.18, 0.17, 0.335, ivory, true)
      b(0, -0.092 - j * 0.17, -0.832 - j * 0.334, 4.18, 0.018, 0.044, al)
    }
    b(0, -1.352, -4.598, 4.2, 0.033, 2.925, '#2b2a2f')
    b(0, 5.638, 0.041, u, 3.334, 0.125, ivory, true)
    b(0, 3.982, 0.087, u, 0.186, 0.317, ink)
    p(0, 0.56, 0.02, u - 0.81, 1.121, glass, 'white', 2)
    b(0, 1.114, 0.02, u - 0.72, 0.039, 0.064, al)
    b(0, 0.049, 0.02, u - 0.682, 0.093, 0.086, ink)
    for (let j = -3; j <= 3; j++) b(j * 1.433, 0.55, 0.01, 0.014, 1.087, 0.022, al)
  }
  function reception(l, u, H, ry) {
    const { b, p, pos } = l
    b(0, -0.072, -1.522, u, 0.142, 3.082, ivory, true)
    b(0, H - 0.236, -1.501, u, 0.442, 3.061, ivory, true)
    p(0, 1.712, -2.957, u, 3.431, moss)
    b(0, 3.477, -2.809, u, 0.053, 0.26, '#fff4c8', true)
    l.g(0, 3.277, -2.679, u * 1.52, 3.526, '#8a912f')
    b(0, 0.55, -1.318, u * 0.6, 1.1, 0.79, '#dbd7cd')
    b(0, 1.119, -1.318, u * 0.609, 0.078, 0.846, cream, true)
    b(0, 0.098, -0.904, u * 0.611, 0.194, 0.102, ink)
    for (let v of [-1, 1]) {
      b(v * u * 0.483, H / 2, -1.421, 0.453, H, 3.218, ivory, true)
      for (let i = 0; i < 3; i++) discLight(...pos(v * (0.81 + i * 1.54), H - 0.489, -1.03), 0.071)
      const X = v * u * 0.354
      for (let j of [-1, 1]) {
        B(...pos(X + j * 0.417, 0.24, -0.233), 1.023, 0.441, 0.611, '#92973d', ry + j * 0.47)
        B(...pos(X + j * 0.417, 0.489, -0.233), 1.057, 0.118, 0.65, '#b2b94b', ry + j * 0.47)
      }
      C(...pos(X, 0.222, 0.445), 0.222, 0.437, slate, 0.32, 20)
      C(...pos(X, 0.458, 0.445), 0.32, 0.034, cream, 0.32, 20)
      S(...pos(X, 0.012, 0.192), 1.93, 1.44)
    }
  }
  function wall({ a, b, e, side, cap }, ry, d, y, h) {
    const H = h + Math.abs(e.rise),
      k = e.kind
    const n = cap
      ? 1
      : k === 'stationLink'
        ? e.d > 50
          ? 10
          : 3
        : k === 'passageB'
          ? e.d > 30
            ? 6
            : 4
          : Math.max(1, Math.round(d / (k === 'galleryB' ? 5.87 : 3.82)))
    const u = d / n
    for (let i = 0; i < n; i++) {
      const v = (i + 0.5) / n,
        x = a.x + (b.x - a.x) * v,
        z = a.z + (b.z - a.z) * v,
        l = local(x, y, z, ry)
      if (!cap) {
        if (k === 'galleryB' && e.a.x === -171 && i < 2) {
          if (i === 0)
            (side < 0 ? lobby : reception)(
              local(a.x + (b.x - a.x) / n, y, a.z + (b.z - a.z) / n, ry),
              2 * u,
              H,
              ry,
            )
          continue
        }
        if (k === 'stationLink') {
          stationWall(l, e, side, i, u, H, z)
          continue
        }
        if (k === 'passageB') {
          passage(l, e, i, side, u, H)
          continue
        }
        if (k === 'galleryB') {
          gallery(l, e, side, i, u, H, x)
          continue
        }
      }
      const landing = k === 'transfer' && x < -212
      const climb = k === 'ascentB'
      l.b(0, H / 2, -0.08, u + 0.018, H, 0.16, slate)
      if (landing || climb || k === 'bona') {
        l.p(0, H / 2, 0.014, u + 0.012, H, landing ? brick : rib, climb ? '#9b9285' : 'white')
      } else {
        l.p(0, H / 2, 0.013, u + 0.009, H, ice, '#fff2df')
        l.b(0, H * 0.5, 0.031, 0.027, H, 0.049, al)
      }
      l.b(0, 0.098, 0.04, u, 0.199, 0.071, slate)
      if (cap) continue
      const Y = 1.967 + Math.abs(e.rise) * (e.rise < 0 ? 1 - v : v)
      if (climb || landing) {
        l.b(0, Y, 0.162, 0.392, 0.51, 0.31, slate)
        l.b(0, Y + 0.088, 0.209, 0.409, 0.264, 0.292, '#fff3d7', true)
        l.g(0, Y, 0.419, 1.927, 2.196, '#af8e60')
      } else if (k === 'bona' && !e.rise) {
        l.b(u * 0.37, H * 0.5, 0.178, 0.78, H, 0.397, stone)
        if (i % 2 === 1) {
          l.b(-0.281, 1.277, 0.078, 1.73, 2.554, 0.147, ink)
          for (let j of [-1, 1]) l.p(-0.281 + j * 0.405, 1.233, 0.162, 0.784, 2.422, ice)
          l.b(-0.281, 2.444, 0.179, 0.441, 0.124, 0.053, cream, true)
        }
      }
    }
  }
  function flight(e) {
    const up = e.rise > 0 ? e : { ...e, a: e.b, b: e.a, ux: -e.ux, uz: -e.uz, rise: -e.rise }
    const l = loc(up, 0),
      { pos, b } = l,
      { d, rise: r } = up,
      angle = Math.atan2(r, d),
      run = Math.hypot(r, d)
    if (e.kind !== 'transfer') {
      opening.flight(up)
      for (let v of [-1, 1]) {
        const W = e.width / 2 - 2.72
        b(v * (2.72 + W / 2), r * 0.5 + 0.26, -d * 0.5, W, 0.77, run, slate, false, angle)
        b(v * (2.72 + W / 2), r * 0.5 + 0.661, -d * 0.5, W, 0.049, run, al, false, angle)
      }
      return
    }
    const twin = r > 3
    if (twin) {
      opening.escalator(l, 0, d, r, false, true)
      opening.escalator(l, 1.55, d, r, true, true)
      b(2.564, r * 0.5 + 0.352, -d * 0.5, 0.621, 0.851, run, slate, false, angle)
      b(2.564, r * 0.5 + 0.795, -d * 0.5, 0.621, 0.055, run, al, false, angle)
    }
    const n = risers(e.kind, r),
      w = twin ? 2.114 : 5.796,
      x = twin ? -1.835 : 0
    for (let j = 0; j < n; j++) {
      b(x, (r * (j + 0.5)) / n, (-d * (j + 0.5)) / n, w, r / n, d / n + 0.012, stone)
      b(x, (r * (j + 1)) / n + 0.01, (-d * j) / n - 0.044, w, 0.021, 0.077, ink)
      if (!twin) b(x, (r * (j + 1)) / n + 0.024, (-d * j) / n - 0.021, w, 0.009, 0.034, '#ebcd56', true)
    }
    for (let X of twin ? [-2.66] : [-2.71, -1.19, 1.19, 2.71]) {
      for (let h of [0.57, 0.96]) {
        R(pos(X, h, 0), pos(X, h + r, -d), 0.033, ivory)
        R(pos(X, h, 0.487), pos(X, h, 0), 0.033, ivory)
        R(pos(X, h + r, -d), pos(X, h + r, -d - 0.487), 0.033, ivory)
      }
      for (let j = 0; j <= n; j += twin ? 3 : 5)
        R(pos(X, (j * r) / n, (-d * j) / n), pos(X, (j * r) / n + 0.96, (-d * j) / n), 0.026, ivory)
    }
  }
  function ceiling(e) {
    const l = loc(e, 0),
      { b, pos } = l,
      { kind: k, d, rise } = e,
      h = roof(e)
    if (rise) flight(e)
    if (k === 'galleryB') {
      const n = Math.round(d / 5.832),
        u = d / n
      for (let j = 0; j < n; j++) {
        const z = -(j + 0.5) * u
        if (e.a.x === -171 && j < 2) {
          b(0, h - 0.117, z, 8.288, 0.199, u - 0.018, ivory, true)
          for (let v of [-2.79, 0, 2.79])
            for (let j of [-1, 1]) discLight(...pos(v, h - 0.264, z + j * 1.341), 0.07)
          continue
        }
        // Shadow gaps expose the black service channels and recessed round lamps.
        b(-0.823, h - 0.047, z, 6.27, 0.064, u, ink)
        for (let [center, width] of [
          [-3.411, 0.907],
          [-1.245, 2.857],
          [1.286, 1.657],
        ]) {
          b(center, h - 0.154, z, width, 0.235, u - 0.071, '#edeae3', true)
          b(center - width * 0.5, h - 0.253, z, 0.023, 0.029, u - 0.073, ivory)
        }
        for (const offset of [-2.81, 0.32]) {
          for (const side of [-1, 1]) {
            b(offset + 0.07 * side, h - 0.112, z, 0.025, 0.053, u, slate)
            C(...pos(offset, h - 0.197, z + side * u * 0.244), 0.146, 0.196, ink)
          }
        }
        b(3.144, h - 0.223, z, 1.56, 0.311, u - 0.031, '#ded8d1', true)
        b(1.947, h - 0.284, z, 0.119, 0.053, u - 0.028, ink)
        for (let v of [-1, 1]) {
          b(2.229, h - 0.388, z + v * u * 0.34, 0.017, 0.749, 0.017, ink)
          discLight(...pos(-2.81, h - 0.297, z + v * u * 0.244), 0.106)
          discLight(...pos(0.32, h - 0.297, z + v * u * 0.244), 0.089)
        }
        b(2.229, h - 0.779, z, 0.093, 0.155, u - 0.33, slate)
        b(3.978, h - 0.368, z, 0.197, 0.056, u, cream, true)
        G(...pos(3.839, h - 0.477, z), u * 1.35, 1.567, '#856a42', yaw(e) - half)
        b(2.229, h - 0.86, z, 0.113, 0.049, u - 0.335, '#fff7dd', true)
        G(...pos(2.229, h - 0.89, z), 1.73, u * 1.6, '#8a744e', yaw(e), half)
        if (j % 3 === 1) {
          b(-0.635, h - 0.276, z, 0.368, 0.031, 1.426, ink)
          for (let i = -3; i <= 3; i++) b(-0.631, h - 0.296, z + 0.193 * i, 0.311, 0.011, 0.018, al)
        }
      }
      return
    }
    if (k === 'passageB' && d > 30) {
      const n = 26,
        u = d / n
      for (let j = 0; j < n; j++) {
        const z = -(j + 0.5) * u
        b(0, h - 0.13, z, 5.791, 0.218, u - 0.02, slate)
        for (let col of [-1.5, -0.5, 0.5, 1.5]) {
          const x = col * 1.421
          b(x, h - 0.244, z, 1.378, 0.026, u - 0.055, '#b7b6ae', true)
          b(x - 0.673, h - 0.248, z, 0.052, 0.145, u, ivory, true)
          b(x, h - 0.248, z + u * 0.477, 1.401, 0.145, 0.066, ivory, true)
          if ((Math.abs(col) === 0.5 && j % 2 === 0) || (Math.abs(col) > 1 && j % 2)) {
            b(x, h - 0.271, z, 0.809, 0.049, 0.816, '#767673')
            b(x, h - 0.297, z, 0.728, 0.021, 0.735, '#fffdf1', true)
            G(...pos(x, h - 0.374, z), 2.201, 2.224, '#817865', yaw(e), half)
          }
        }
      }
      return
    }
    const run = Math.hypot(d, rise),
      angle = Math.atan2(rise, d)
    if (k === 'stationLink') {
      if (d > 50) {
        b(0, h - 0.162, -d + 1.382, 5.803, 0.214, 3.349, ivory, true)
        for (let x of [-1.62, 0, 1.62]) discLight(...pos(x, h - 0.309, -d + 1.464), 0.091)
      }
      b(0, h - 0.051, -d / 2, 3.61, 0.101, d, '#f4ece1', true)
      for (let v of [-1, 1]) {
        b(v * 1.864, h - 0.05, -d / 2, 0.151, 0.111, d, slate)
        b(v * 1.938, h - 0.139, -d / 2, 0.074, 0.093, d, cream, true)
        b(v * 2.424, h - 0.164, -d / 2, 0.91, 0.291, d, ivory)
      }
      for (let s = 1; s < d; s += 1.294) b(0, h - 0.113, -s, 3.6, 0.026, 0.014, '#9a8877')
    } else {
      b(0, h + rise * 0.5 - 0.074, -d / 2, e.width - 0.065, 0.119, run, '#d3cfc8', true, angle)
      for (let v of [-1, 1]) {
        b(v * 1.971, h + rise * 0.5 - 0.167, -d / 2, 0.165, 0.112, run, ink, false, angle)
        b(v * 1.971, h + rise * 0.5 - 0.241, -d / 2, 0.114, 0.044, run, cream, true, angle)
      }
    }
    for (let s = 1.1; s < d; s += 2.547) {
      const y = h + (rise * s) / d
      for (let v of [-1, 1]) discLight(...pos(v * 1.114, y - 0.159, -s), 0.101)
      if (k === 'stationLink' && s % 7 < 2.547) {
        b(0, y - 0.111, -s, 0.214, 0.051, 0.679, ink)
        for (let j = -3; j <= 3; j++) b(0, y - 0.148, -s + j * 0.093, 0.193, 0.022, 0.011, al)
      }
    }
  }
  function doors({ center: p, edge: e }, index) {
    const l = local(p.x, p.y, p.z, yaw(e)),
      { b } = l,
      H = roof(e),
      framed = index === 0
    b(0, (H + 2.43) * 0.5, 0, 5.816, H - 2.43, 0.222, framed ? stone : '#393936')
    b(0, 2.429, 0, 5.82, 0.091, 0.121, al)
    b(0, 0.017, 0, 5.791, 0.035, 0.122, al)
    for (let side of [-1, 1]) {
      l.p(2.011 * side, 1.18, 0, 1.787, 2.361, glass, 'white', 2)
      for (let j of [1.119, 2.021, 2.868]) b(side * j, 1.198, 0, 0.071, 2.396, 0.098, al)
      for (let j of [0.105, 1.13]) b(side * 2.014, j, 0, 1.786, j < 1 ? 0.209 : 0.06, 0.06, al)
      const hinge = new T.Group()
      hinge.position.set(...l.pos(side * 1.11, 0, 0))
      function part(x, y, z, w, h, d, color, clear = false) {
        const m = new T.Mesh(
          new T.BoxGeometry(w, h, d),
          new T.MeshBasicMaterial({
            color,
            opacity: clear ? 0.18 : 1,
            transparent: clear,
            depthWrite: !clear,
          }),
        )
        m.position.set(-side * x, y, z)
        hinge.add(m)
      }
      part(0.552, 1.19, 0, 1.104, 2.374, 0.027, '#8eb0b6', true)
      if (framed) for (let x of [0.032, 1.07]) part(x, 1.182, 0, 0.064, 2.364, 0.08, al)
      part(0.552, 0.061, 0, 1.104, 0.119, 0.068, al)
      part(0.552, 2.325, 0, 1.104, 0.119, 0.068, al)
      for (let v of [-1, 1]) {
        if (framed) part(0.551, 1.095, 0.084 * v, 1.021, 0.083, 0.055, al)
        else {
          part(0.942, 1.196, 0.084 * v, 0.041, 1.491, 0.044, al)
          for (let h of [0.604, 1.815]) part(0.942, h, 0.042 * v, 0.033, 0.028, 0.089, ink)
          part(0.424, 1.495, 0.016 * v, 0.451, 0.071, 0.004, ivory)
        }
      }
      scene.add(hinge)
      opening.doors.push({ p, e, side, yaw: yaw(e), hinge, facing: 1, open: 0 })
    }
    if (framed) l.p(0, 2.783, 0.119, 3.212, 0.396, lettering('↓    Place Bonaventure', stone, ink, 95))
    else l.p(0, 2.717, 0.119, 2.247, 0.289, lettering('LE  PASSAGE', '#393936', cream, 108))
  }
  function build() {
    passageDoors.forEach(doors)
    const [shops, bend, hall] = edges.filter((e) => e.kind === 'stationLink')
    const l = local(twinPortal.x, twinPortal.y, twinPortal.z, yaw(bend))
    l.b(1.3, 1.48, 0, 0.366, 2.96, 0.397, slate)
    l.b(1.3, 1.47, 0.217, 0.29, 2.943, 0.054, al)
    l.b(0, 2.948, 0, 5.781, 0.472, 0.403, slate)
    board(
      shops,
      2.74,
      '↑  Place Bonaventure     REM  ←',
      '↑  Gare Centrale   •   VIA Rail',
      4.47,
      2.574,
      true,
    )
    board(bend, 5.52, '↑   Place Bonaventure  •  Métro', 'Gare Centrale   •   REM   ↑', 4.79, 2.77, true)
    board(hall, 27.31, '↑    Place Bonaventure', '↑    Gare Centrale', 3.21, 2.581, true)
    board(
      hall,
      49.81,
      '→    Métro   •   Place Bonaventure',
      '↑    Gare Centrale   •   REM',
      4.277,
      2.548,
      true,
    )
    const [transfer] = edges.filter((e) => e.kind === 'transfer')
    board(transfer, 3.171, '↓   Place Bonaventure', '←   Gare Centrale', 3.241, 2.57, true)
    const [entry, shopsB] = edges.filter((e) => e.kind === 'passageB')
    board(entry, 16.31, '↑  Place Bonaventure    Métro  →', '↑  Gare Centrale', 4.132, 2.467, true)
    board(
      shopsB,
      30.26,
      '←    Place Bonaventure   1',
      '↑   Le Passage    •    Gare Centrale',
      4.073,
      2.441,
    )
    const lift = edges.find((e) => e.kind === 'ascentB')
    board(lift, 3.58, '↑    Place Bonaventure   1', 'Le Passage   •   Gare Centrale   →', 4.082, 2.581)
    const [west, east, end] = edges.filter((e) => e.kind === 'galleryB')
    board(west, 8.28, '↑   Portail Nord-Est', '↓   Le Passage    •    Gare Centrale', 4.796, 2.78)
    board(
      west,
      25.81,
      '↑   Portail Nord-Est   •   OACI',
      'Portail Nord-Ouest    •    Gare Centrale',
      4.971,
      2.801,
    )
    board(east, 51.25, '↑   Portail Nord-Est', '↑   Portail Nord-Ouest', 4.062, 2.871)
    board(
      end,
      6.28,
      'OACI   •   Square-Victoria   →',
      '↑   Le Passage    •    Gare Centrale',
      4.66,
      2.736,
    )
    finish()
  }
  return { wall, ceiling, build }
}
