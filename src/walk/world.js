import { buildEast } from './eastGallery.js'
import { buildDesjardins } from './desjardinsLeg.js'
import { buildFavreau, onFavreau } from './favreauLeg.js'
import { castCrowd } from './personality.js'
import { crowdPlan } from './crowdPlan.js'
import { street } from './street.js'
import { buildArmes, onArmes, armesCeilings } from './armesLeg.js'
import { palaisLeg, onPalais, palaisCeilings, ceilingTone } from './palaisLeg.js'
import { victoriaLeg, victoriaCeilings, onVictoria } from './victoriaLeg.js'
import { bonaventureLeg, isBona } from './bonaventureLeg.js'
import { stationLeg, onRail } from './stationLeg.js'
import * as T from 'three'
import { stage, half, quad } from './engine.js'
import { paint, texture, grain, stone } from '../art.js'
import { commuter, updateCrowd } from './people.js'
import { firstLeg, onFirstLeg } from './firstLeg.js'
import { height, planters } from './navigation.js'
import { cells, walls, len, point, edges, onDesjardins, fork } from './network.js'
const pi = Math.PI,
  steel = '#7f8f90',
  metal = '#aeb6b8',
  milk = '#fffcf3',
  cream = '#eee2c7',
  ink = '#18191b'
const ceilings = {
  eaton: 17.6,
  shop: 3.29,
  passage: 3.36,
  pvm: 3.49,
  hotel: 3.56,
  market: 3.57,
  station: 12,
  stationLink: 3.23,
  transfer: 3.11,
  passageB: 3.04,
  ascentB: 3.62,
  galleryB: 4.16,
  ...victoriaCeilings,
  ...palaisCeilings,
  ...armesCeilings,
  metro: 3.6,
  art: 4,
  palais: 10,
  guy: 5,
  des: 4.3,
  plaza: 25,
}
const roof = (e) => ceilings[e.kind] ?? 3.4
const bespokeStreet = (e) => ['exit', 'outside', 'street'].includes(e.kind)
const room = (e) => ['station', 'plaza', 'riopelle'].includes(e.kind)
const angle = (e) => Math.atan2(-e.ux, -e.uz)
export async function world(scene, atlas, stationAtlas, crowd, progress) {
  // Let input, painting and asset decoding run between batches. A timer also
  // works in browsers without scheduler.yield and in the offline renderer.
  let deadline = performance.now() + 16
  async function pause(step, label) {
    if (step) progress(step, label)
    if (globalThis.scheduler?.yield) await scheduler.yield()
    else await new Promise(resolve => setTimeout(resolve, 0))
    deadline = performance.now() + 16
  }
  scene.userData.crowd = crowd
  const {
    box: B,
    plane: P,
    pole: C,
    glow: G,
    shade: S,
    rod: R,
    add,
    finish,
    materials: m,
  } = stage(scene)
  function local(x, y, z, ry = 0) {
    const s = Math.sin(ry),
      c = Math.cos(ry)
    const pos = (a, h, b) => [x + c * a + s * b, y + h, z + c * b - s * a]
    return {
      pos,
      b: (a, h, b, w, l, d, col, lit = false, rx = 0) =>
        B(...pos(a, h, b), w, l, d, col, ry, rx, 0, lit),
      p: (a, h, b, w, l, map, tint = 'white', blend = 0) =>
        P(...pos(a, h, b), w, l, map, ry, tint, 0, 0, blend),
      g: (a, h, b, w, l, col) => G(...pos(a, h, b), w, l, col, ry),
    }
  }
  const maps = new Map()
  function art(id, w, h, draw) {
    if (!maps.has(id)) maps.set(id, texture(paint(w, h, draw)))
    return maps.get(id)
  }
  function lettering(text, bg = ink, col = milk, size = 89, font = '500 @ Arial') {
    return art(text + bg + col + size, 1024, 168, (g) => {
      g.rectFill(bg)
      g.type(text, 512, 91, size, col, 'center', font, 964)
      grain(g, 6)
    })
  }
  function discLight(x, y, z, r = 0.1) {
    C(x, y - 0.018, z, r * 1.27, 0.038, '#76716c', r * 1.4)
    add(new T.CylinderGeometry(r, r, 0.02, 14), x, y - 0.042, z, 0, 0, 0, milk, null, true)
    G(x, y - 0.065, z, r * 11, r * 11, '#ba945b', 0, half)
    G(x, y - 0.083, z, r * 7, r * 4, '#73502b')
  }
  // Deep display windows. Illuminated stock walls sit behind real racks and glass.
  function stock(kind) {
    return art('stock' + kind, 1024, 512, (g) => {
      const plain = kind % 2 === 0,
        food = kind > 3
      g.rectFill(plain ? '#e9ded0' : '#53483f')
      for (let j = 0; j < 6; j++) {
        const l = 12 + j * 169
        g.rectFill(plain ? '#9d8771' : '#211e1b', l, 44, 155, 454)
        for (let i = 0; i < 5; i++) {
          const h = 50 + i * 87,
            gl = g.createLinearGradient(l, h, l, h + 87)
          gl.addColorStop(0, '#ffefc9')
          gl.addColorStop(1, plain ? '#b5a38b' : '#564329')
          g.rectFill(gl, l + 3, h, 149, 85)
          for (let k = 0; k < (food ? 10 : 4); k++) {
            const c = ['#dfdcce', '#1f1c1a', '#b26a43', '#956445', '#504340', '#e8b679', '#683934'][
              Math.floor(Math.random() * 7)
            ]
            const w = food ? 12 : 31,
              x = l + 7 + k * (food ? 14 : 36),
              s = food ? 47 + Math.random() * 23 : 20 + Math.random() * 29
            g.rectFill(c, x, h + 79 - s, w, s)
            g.rectFill('#fff3', x + 3, h + 80 - s, 2, s - 4)
            if (food) g.rectFill('#fff9', x + 1, h + 58, w - 2, 12)
            else {
              g.strokeStyle = c
              g.lineWidth = 3
              g.beginPath()
              g.arc(x + 15, h + 79 - s, 8, pi, 2 * pi)
              g.stroke()
            }
          }
          g.rectFill('#312819', l, h + 79, 156, 9)
          g.rectFill('#fff2d9', l, h + 85, 156, 2)
        }
      }
      grain(g, 25)
    })
  }
  const glazing = art('glazing', 768, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 768, 75)
    for (const [u, c] of [
      [0, '#aebbbb55'],
      [0.19, '#6689991c'],
      [0.23, '#b1cbd44a'],
      [0.26, '#eaffff24'],
      [0.7, '#20374844'],
      [0.76, '#b1cae452'],
      [1, '#56657022'],
    ])
      gr.addColorStop(u, c)
    g.rectFill(gr)
    g.rectFill('#12192429', 0, 95, 768, 139)
    for (let i = 0; i < 5; i++) {
      g.rectFill('#f7ffff3d', i * 176, 92, 145, 6)
      g.rectFill('#ecf4f81e', i * 176 + 97, 95, 11, 297)
    }
    grain(g, 7)
  })
  function shop(x, z, ry, w, title, kind = 0, floor = height(x, z), roof = 3.45) {
    const { p, b, g, pos } = local(x, floor, z, ry)
    const dark = kind % 2,
      frame = dark ? '#1b1c21' : '#f1ede6',
      bar = kind > 3
    b(0, 1.69, -2.75, w, 3.5, 0.1, ink)
    p(0, 1.54, -2.68, w, 2.95, stock(kind), dark ? '#c8b6a3' : 'white')
    b(0, 0.01, -1.35, w, 0.05, 2.7, dark ? '#73563d' : '#cac0aa')
    b(0, 2.83, -1.35, w, 0.08, 2.66, '#d8d4cd', true)
    for (const f of [-1, 1]) {
      b(f * w * 0.49, 1.54, -1.35, 0.17, 3.08, 2.73, frame)
      b(f * w * 0.491, roof * 0.5, 0.09, 0.19, roof, 0.21, dark ? ink : metal)
      b(f * w * 0.484, 1.29, 0.21, 0.021, 2.58, 0.019, milk, true)
      b(f * w * 0.245, 1.33, 0.052, 0.038, 2.62, 0.046, steel)
      b(f * w * 0.145, 1.069, 0.154, 0.028, 0.65, 0.057, metal)
      b(f * w * 0.145, 1.069, 0.175, 0.01, 0.65, 0.015, milk, true)
    }
    b(0, 2.713, -1.12, w * 0.87, 0.053, 0.12, '#fff5e4', true)
    b(0, 0.097, 0.042, w, 0.194, 0.11, ink)
    b(0, 0.205, 0.055, w, 0.022, 0.14, metal)
    b(0, roof - 0.42, 0.041, w, 0.98, 0.25, frame)
    const named = title === 'GLOBO' ? '#122c59' : dark ? '#111114' : '#ebe8e2'
    const letters = lettering(
      title,
      named,
      dark || title === 'GLOBO' ? milk : '#191719',
      kind === 2 ? 83 : 94,
      kind === 2 ? '@ Georgia' : '600 @ Arial',
    )
    p(0, roof - 0.49, 0.174, w - 0.15, 0.76, letters)
    g(0, roof - 0.5, 0.192, w, 0.88, dark ? '#504535' : '#74614c')
    if (bar) {
      b(0, 0.53, -0.75, w * 0.9, 1.05, 0.72, '#7a4932')
      b(0, 1.093, -0.75, w * 0.93, 0.096, 0.76, '#e8dcc4')
      for (let i = -1; i <= 1; i++) {
        b(i * w * 0.268, 2.17, -1.8, w * 0.25, 0.57, 0.11, ink)
        p(i * w * 0.268, 2.17, -1.742, w * 0.24, 0.49, menuBoard)
        for (let j = -1; j <= 1; j++)
          C(...pos(i * w * 0.26 + j * 0.28, 1.231, -0.59), 0.072, 0.18, cream, 0.091)
      }
    } else if (kind === 3) {
      // Footwear on staggered plinths, with vertical light bars behind.
      for (let i = -2; i <= 2; i++) {
        const a = i * w * 0.176,
          h = 0.64 + 0.22 * Math.cos(i * 2.43)
        b(a, h / 2, -0.844, w * 0.145, h, 0.713, '#bfafa0')
        b(a, h + 0.029, -0.844, w * 0.15, 0.057, 0.732, milk, true)
        b(a, 1.46, -1.7, 0.033, 2.84, 0.055, '#ffe9c9', true)
        for (const v of [-1, 1]) {
          add(
            new T.SphereGeometry(0.5, 12, 7).scale(0.375, 0.131, 0.149),
            ...pos(a, h + 0.151, -0.844 + v * 0.132),
            0,
            ry,
            0,
            v < 0 ? '#c8ae88' : '#563527',
          )
          b(a, h + 0.093, -0.844 + v * 0.132, 0.371, 0.046, 0.149, '#ece2d1')
          b(a - 0.118, h + 0.204, -0.844 + v * 0.132, 0.098, 0.128, 0.138, '#604631')
        }
      }
    } else if (kind === 1 || kind === 2) {
      b(0, 1.92, -1.31, w * 0.82, 0.037, 0.048, metal)
      for (let j = 0; j < 18; j++) {
        const u = (j / 17 - 0.5) * w * 0.76,
          h = 0.84 + 0.17 * Math.sin(j * 41)
        const color = ['#ece1c7', '#b9afa5', '#6e6e68', '#966143', '#25272f', '#424248'][
          Math.floor(j / 3)
        ]
        b(u, 1.83, -1.31, 0.018, 0.18, 0.019, steel)
        b(u, 1.72 - h / 2, -1.32, 0.14, h, 0.487, color)
        b(u + 0.038, 1.65 - h * 0.41, -1.584, 0.122, h * 0.79, 0.117, color)
      }
      if (kind === 2) {
        for (const u of [-1, 1]) {
          const x = u * w * 0.274
          C(...pos(x, 0.88, -0.743), 0.04, 1.76, steel)
          C(...pos(x, 0.135, -0.743), 0.29, 0.07, ink)
          C(...pos(x, 1.25, -0.743), 0.37, 0.97, u > 0 ? '#815141' : '#e7dfd8', 0.22, 19)
          add(new T.SphereGeometry(0.175, 12, 10), ...pos(x, 1.91, -0.743), 0, 0, 0, '#f3e6ce')
        }
      }
    } else {
      for (const f of [-0.28, 0, 0.28]) {
        b(f * w, 0.49, -0.75, w * 0.224, 0.92, 0.77, frame)
        b(f * w, 0.983, -0.75, w * 0.226, 0.061, 0.79, '#ffffff', true)
        for (const i of [-1, 1]) {
          const xx = f * w + i * w * 0.044
          b(xx, 1.165, -0.79, 0.36, 0.31, 0.19, i > 0 ? '#9a5233' : '#232025')
          b(xx, 1.22, -0.682, 0.33, 0.042, 0.021, '#d4b176')
          add(new T.TorusGeometry(0.107, 0.014, 6, 14), ...pos(xx, 1.326, -0.789), 0, ry, 0, ink)
        }
      }
    }
    if (kind === 2 || kind === 0) {
      const poster = art('window' + kind, 288, 438, (g) => {
        g.rectFill(kind ? '#8b241c' : '#dcd6c8')
        const col = kind ? '#fff4db' : '#2a2824'
        g.type(kind ? 'SOLDES' : 'HIVER', 144, 86, 48, col)
        g.type(kind ? '30 %' : 'M T L', 144, 226, 84, col, 'center', '500 @ Georgia', 268)
        g.line(22, 335, 266, 335, col, 2)
        g.type(kind ? 'JUSQU’À DIMANCHE' : 'NOUVELLE COLLECTION', 144, 382, 18, col)
        grain(g, 12)
      })
      p(-w * 0.381, 1.61, -0.023, 0.693, 1.082, poster)
    }
    p(0, 1.387, 0.09, w - 0.15, 2.49, glazing, 'white', 2)
    for (const f of [-1, 0, 1])
      G(...pos(f * w * 0.29, 0.021, 0.22), w * 0.65, 3.8, dark ? '#876636' : '#cda374', ry, -half)
  }
  const menuBoard = art('café', 512, 224, (g) => {
    g.rectFill('#191819')
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 6; j++) {
        g.type(
          ['ESPRESSO', 'CORTADO', 'CAPPUCCINO', 'AMÉRICANO', 'CAFÉ FILTRE', 'THÉ CHAI'][j],
          i * 164 + 12,
          33 + 32 * j,
          13,
          '#ffeac9',
          'left',
        )
        g.type(3 + (j % 3) + '.50', i * 164 + 144, 33 + 32 * j, 14, '#fff', 'right')
      }
  })
  const stoneWall = stone('#d7d0c4', 4, 6, '#917e6b', 14)
  const tile = stone('#ede6d7', 16, 8, '#615f5a', 10)
  const wallArt = (i) =>
    art('exhibit' + (i % 7), 512, 350, (g) => {
      const theme = ['#252732', '#b6462a', '#277e79', '#be9285', '#dcaf48', '#1a414c', '#835437']
      g.rectFill(theme[i % 7])
      for (let j = 1; j < 90; j++) {
        const x = Math.abs(500 * Math.sin(j * 13 + (i % 7))),
          y = Math.abs(340 * Math.cos(j * 8))
        g.line(x, y, x + Math.sin(j) * 158, y + Math.cos(j * 23) * 89, theme[(j * i + j) % 7], j % 24)
      }
      grain(g, 26)
    })
  const palettes = {
    link: ['#cac4b8', stoneWall],
    metro: ['#bab7a6', tile],
    oaci: ['#c9c3b8', stoneWall],
    art: ['#dfd9cb', stoneWall],
    cote: ['#cecbbd', tile],
    guy: ['#ba865f', m.brick],
    exit: ['#cbc8bc', tile],
    station: ['#99866a', stoneWall],
    plaza: ['#e6d6ad', m.marble],
  }
  const storefronts = {
    food: [
      'LES HALLES',
      'Le marché',
      'Première Moisson',
      'Café Dépôt',
      'SUSHI',
      'BAGELS',
      'LE PETIT BISTRO',
      'Café • Comptoir',
    ],
    des: ['Desjardins', 'Café', 'Bureau en Gros', 'Fleuriste', 'LIBRAIRIE', 'LA BOUTIQUE'],
  }
  let shopCount = 0
  function windows(w, x, z, ry, y, d, h) {
    const k = w.e.kind,
      names = storefronts[k],
      idx = shopCount++,
      v = idx % names.length
    const name = names[v]
    const type = k === 'food' || /afé|CAFÉ/.test(name) ? 4 + (v % 2) : idx % 4
    shop(x, z, ry, d, name, type, y, Math.min(3.76, h))
    const l = local(x, y, z, ry)
    if (h > 3.76) l.b(0, (h + 3.76) / 2, 0, d, h - 3.7, 0.1, cream)
  }
  function panel(w, idx, x, y, z, ry, d, h) {
    const k = w.e.kind,
      l = local(x, y, z, ry)
    const { p, b, g } = l
    const [color, material] = palettes[k] || ['#cdccc4', stoneWall]
    b(0, h / 2, -0.1, d + 0.01, h, 0.19, color)
    P(x, y + h / 2, z, d, h, material, ry, '#f3eee6', 0, 4.5)
    b(0, 0.12, 0.024, d, 0.23, 0.07, ink)
    if (w.cap || w.e.rise || d < 2) return
    if (k === 'art' || (k === 'oaci' && idx % 3 === 1)) {
      const width = d * 0.74
      b(0, 1.64, 0.052, width + 0.24, 1.96, 0.14, '#282829')
      b(0, 1.64, 0.13, width + 0.18, 1.9, 0.04, '#d1cfc9')
      p(0, 1.64, 0.155, width - 0.23, 1.57, wallArt(idx + w.e.id))
      b(0, 2.74, 0.14, width + 0.13, 0.086, 0.26, metal)
      b(0, 2.698, 0.23, width, 0.021, 0.08, '#fff2ce', true)
      g(0, 2.38, 0.24, width * 1.5, 1.34, '#bba986')
      b(width * 0.5 - 0.19, 0.572, 0.11, 0.31, 0.14, 0.02, milk)
    } else if (k === 'metro' || k === 'cote' || k === 'exit') {
      b(0, 2.29, 0.025, d, 0.22, 0.07, k === 'metro' ? '#ec7627' : '#546470')
      if ((idx + w.e.id) % 4 === 1) {
        b(0, 1.49, 0.083, 1.27, 1.78, 0.13, ink)
        p(0, 1.49, 0.157, 1.18, 1.69, wallArt(idx + 1))
      } else if (idx % 4 === 2) {
        b(0, 1.08, 0.03, 1.45, 2.16, 0.1, steel)
        for (const s of [-1, 1]) b(s * 0.33, 1.12, 0.09, 0.61, 1.95, 0.05, '#45484b')
        p(0, 2.46, 0.123, 1.16, 0.24, lettering('ACCÈS RÉSERVÉ', ink, milk, 78))
      }
    } else if (k === 'guy') {
      b(0, 1.85, 0.05, d - 0.45, 3.7, 0.13, '#345262')
      p(0, 1.85, 0.14, d - 0.47, 3.5, glazing, 'white', 2)
      for (const s of [-1, 0, 1]) b(s * d * 0.25, 1.88, 0.14, 0.066, 3.76, 0.11, metal)
    } else if (k === 'oaci' || k === 'link') {
      b(0, 0.91, 0.088, d, 0.069, 0.07, steel)
      b(-d / 2, h / 2, 0.03, 0.22, h, 0.2, '#e8e0cc')
    }
  }

  const cafeFront = (i) =>
    art('streetfront' + (i % 5), 640, 350, (g) => {
      const colors = ['#ae3118', '#202523', '#e0bc83', '#254441', '#6f231c']
      const accent = colors[i % 5]
      g.rectFill('#2a2f2d')
      for (let j = 0; j < 3; j++) {
        const shift = j * 220
        g.rectFill(j % 2 ? '#242328' : '#313638', shift, 0, 205, 350)
        g.rectFill('#e3be80', shift + 48, 32, 105, 6)
        for (let n = 0; n < 7; n++) {
          g.rectFill('#806b52', shift + 17 + n * 26, 285, 25, 61)
          g.rectFill('#504333', shift + 15 + n * 26, 238, 8, 103)
        }
        if ((i + j) % 2) {
          g.rectFill('#beb392', shift + 21, 68, 161, 167)
          for (let k = 0; k < 6; k++) {
            const u = shift + 49 + 55 * (k % 3),
              v = k >= 3 ? 190 : 111
            g.disc(u, v, 23, '#fff5df')
            g.disc(u, v, 19, k % 2 ? '#be6237' : '#b88c3d')
            for (let f = 0; f < 21; f++)
              g.disc(
                u + Math.sin(f) * 12,
                v + Math.cos(f * 7) * 12,
                2.58,
                ['#6e9036', '#c4481c', '#f6c478'][f % 3],
              )
          }
        } else {
          g.rectFill(accent, shift + 18, 165, 170, 51)
          g.type(
            ['營 業 中', 'OUVERT', '茶   餐', 'DIM SUM', 'BIENVENUE'][i % 5],
            shift + 102,
            191,
            20,
            '#eee1bc',
          )
          g.rectFill('#996d32', shift + 162, 16, 1, 72)
          g.disc(shift + 161, 106, 21, '#dc371d')
        }
      }
      grain(g, 12)
    })
  await pause()
  const opening = firstLeg({
    atlas,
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
    finish,
    roof,
  })
  const rail = stationLeg({
    atlas: stationAtlas,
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
  })
  await pause()
  const palace = palaisLeg({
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
  })
  const vic = victoriaLeg({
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
  })
  const bon = bonaventureLeg({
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
  })
  await pause(4)
  for (const [i, w] of walls.entries()) {
    if (performance.now() >= deadline) await pause()
    const { e, a, b } = w,
      k = e.kind,
      h = roof(e),
      d = len(a, b)
    const ry =
      Math.atan2(b.z - a.z, a.x - b.x) +
      (w.side === -1 || (w.cap && ((k === 'station' && a.z < 500) || (k === 'eaton' && a.z < 77)))
        ? pi
        : 0)
    if (bespokeStreet(e) || onFavreau(e) || onDesjardins(e)) continue
    if (onArmes(e) && !['viaductLift', 'viaduct'].includes(k)) continue
    if (onPalais(e)) {
      palace.wall(w, ry, d, Math.min(a.y, b.y), h)
      if (i % 6 === 0) finish()
      continue
    }
    if (onVictoria(e)) {
      vic.wall(w, ry, d, Math.min(a.y, b.y), h)
      if (i % 5 === 0) finish()
      continue
    }
    if (isBona(e)) {
      bon.wall(w, ry, d, Math.min(a.y, b.y), h)
      if (i % 5 === 0) finish()
      continue
    }
    if (onRail(e)) {
      if (!room(e)) rail.wall(w, ry, d, Math.min(a.y, b.y), h)
      if (i % 5 === 0) finish()
      continue
    }
    if (onFirstLeg(e)) {
      opening.wall(w, ry, d, Math.min(a.y, b.y), h, rail.pvm)
      if (i % 10 === 0) finish()
      continue
    }
    const shopfront = storefronts[k] && !w.cap && d >= 4.2
    const count = Math.max(1, Math.round(d / (shopfront ? 7.5 : k === 'palais' ? 3.7 : 5.2)))
    for (let j = 0; j < count; j++) {
      const u = (j + 0.5) / count,
        x = a.x + (b.x - a.x) * u,
        z = a.z + (b.z - a.z) * u,
        y = Math.min(a.y, b.y)
      if (shopfront) windows(w, x, z, ry, y, d / count, h)
      else panel(w, j, x, y, z, ry, d / count, h + Math.abs(a.y - b.y))
    }
    if (i % 19 === 0) finish()
  }
  // The ceiling and floor share the mitered path contour. Fill exposed changes of headroom.
  for (const { poly, e } of cells) {
    if (performance.now() >= deadline) await pause()
    if (bespokeStreet(e) || onFavreau(e) || onDesjardins(e)) continue
    const h = roof(e),
      k = e.kind,
      light = onArmes(e)
        ? ['garden', 'tickets'].includes(k)
          ? '#978c83'
          : '#aaa79f'
        : onPalais(e)
          ? ceilingTone(k)
          : onVictoria(e)
            ? k === 'eastHall' || k === 'eastBend'
              ? '#222325'
              : k === 'skylight' || k === 'courtyard'
                ? '#e7e6df'
                : k === 'mosaic' || k === 'metro'
                  ? '#66645e'
                  : '#d7d5cf'
            : isBona(e)
              ? k === 'galleryB' || k === 'bona'
                ? '#202123'
                : k === 'ascentB'
                  ? '#81786d'
                  : '#dedbd4'
              : k === 'market'
                ? '#211e1e'
                : k === 'station'
                  ? '#d5cbb9'
                  : k === 'hotel'
                    ? '#fff8ee'
                    : onFirstLeg(e)
                      ? k === 'eaton'
                        ? '#eef4fa'
                        : k === 'pvm'
                          ? '#f6f0e8'
                          : '#f3efe7'
                      : k === 'plaza'
                        ? '#d9e3e7'
                        : k === 'palais'
                          ? '#4e5052'
                          : '#d2cbc0'
    add(quad(poly, h), 0, 0, 0, 0, 0, 0, light, null, true)
    if (room(e) || (onArmes(e) && !['viaductLift', 'viaduct'].includes(k))) continue
    const { x, y, z } = e.a,
      ry = angle(e),
      W = e.width
    const l = local(x, y, z, ry),
      { b, pos } = l
    const before = e.a.edges.find((v) => v.b === e.a)
    if (before && roof(before) !== h && e.a !== fork) {
      const left = e.left[0],
        right = e.right[0]
      const width = len(left, right) * Math.max(1, before.width / W)
      B(
        x,
        y + (h + roof(before)) * 0.5,
        z,
        width + 0.21,
        Math.abs(h - roof(before)) + 0.05,
        0.28,
        light,
        Math.atan2(right.z - left.z, left.x - right.x),
      )
    }
    if (onArmes(e)) continue
    if (onPalais(e)) {
      palace.ceiling(e)
      continue
    }
    if (onVictoria(e)) {
      vic.ceiling(e)
      continue
    }
    if (isBona(e)) {
      bon.ceiling(e)
      continue
    }
    if (onRail(e)) {
      rail.ceiling(e)
      continue
    }
    if (onFirstLeg(e)) {
      opening.ceiling(e)
      continue
    }
    if (e.rise) {
      const steps = Math.round(Math.abs(e.rise) / 0.167)
      for (let j = 0; j < steps; j++) {
        const v = (j + 0.5) / steps,
          y = e.rise * v
        b(0, y, -e.d * v, W, 0.17, e.d / steps + 0.004, '#767472')
        b(0, y + 0.086, -e.d * v, W, 0.009, 0.048, '#c2bca4')
      }
      for (const side of [-1, 1]) {
        const s = side * (W / 2 - 0.26)
        for (let j = 0; j <= 4; j++) b(s, (e.rise * j) / 4 + 0.5, (-e.d * j) / 4, 0.061, 1, 0.054, steel)
        R(pos(s, 1, 0), pos(s, e.rise + 1, -e.d), 0.057, steel)
      }
      continue
    }
    for (let j = 1.68; j < e.d; j += 3.5) {
      if (k === 'palais' && (j < 8 || j > e.d - 7)) continue
      const low = h - 0.045
      const strip = ['oaci', 'art', 'palais', 'guy', 'link', 'cote'].includes(k)
      if (k === 'palais' || k === 'metro' || k === 'cote' || k === 'link')
        b(0, h - 0.02, -j, W, k === 'palais' ? 0.45 : 0.049, 0.12, k === 'palais' ? steel : '#9a9996')
      for (const s of [-1, 1]) {
        const side = s * W * (k === 'art' ? 0.36 : 0.285)
        if (strip) {
          b(side, low - 0.028, -j, 0.24, 0.08, 2.29, steel)
          b(side, low - 0.081, -j, 0.19, 0.03, 2.17, '#fffde9', true)
          G(...pos(side, low - 0.1, -j), 1.6, 3.85, '#938660', ry, half)
        } else discLight(...pos(side, low - 0.03, -j), 0.109)
      }
    }
  }
  finish()
  // Specific approaches and direction boards, positioned in metres from each bend.
  function board(e, s, label, reverse, level = 2.66, w = 3.61) {
    const q = point(e, s),
      ry = angle(e),
      l = local(q.x, q.y, q.z, ry)
    const { b, p, g } = l
    const h = 0.53
    b(0, level, 0, w + 0.09, h + 0.09, 0.146, ink)
    const length = roof(e) - level - 0.15
    for (const v of [-1, 1]) b(v * w * 0.435, level + length / 2 + 0.16, 0, 0.025, length, 0.025, steel)
    p(0, level, 0.076, w, h, lettering(label, ink, milk, 76))
    p(-w * 0.465, level, 0.081, w * 0.045, h, lettering(' ', '#129c91'))
    const back = local(q.x, q.y, q.z, ry + pi)
    back.p(0, level, 0.077, w, h, lettering(reverse, ink, milk, 76))
    g(0, level + 0.21, 0.13, w, 1.05, '#343029')
  }
  const titles = {
    link: ['Gare Centrale', 'Place Ville Marie'],
    food: ['Gare Centrale', 'Place Ville Marie'],
    oaci: ['Square-Victoria–OACI', 'Place Bonaventure'],
    metro: ['Palais des congrès', 'Bonaventure'],
    art: ['Palais des congrès', 'Square-Victoria–OACI'],
    palais: ['Place-d’Armes', 'Square-Victoria–OACI'],
    cote: ['Complexe Guy-Favreau', 'Place-d’Armes'],
    guyNorth: ['Complexe Desjardins', 'Place-d’Armes'],
    des: ['Grande-Place', 'Guy-Favreau'],
    exit: ['Sortie Saint-Urbain', 'Guy-Favreau'],
  }
  for (const e of edges) {
    if (performance.now() >= deadline) await pause()
    if (
      onFirstLeg(e) ||
      onRail(e) ||
      onPalais(e) ||
      onArmes(e) ||
      onFavreau(e) ||
      onDesjardins(e) ||
      onVictoria(e) ||
      isBona(e) ||
      room(e) ||
      bespokeStreet(e) ||
      e.rise ||
      e.d < 9 ||
      e.kind === 'guyAtrium'
    )
      continue
    const route =
      e.kind === 'link' && e.a.x > 600
        ? ['Complexe Desjardins', 'Guy-Favreau']
        : e.kind === 'link' && e.a.x > 400
          ? ['Palais des congrès', 'Square-Victoria–OACI']
          : e.kind === 'metro' && e.a.x > 600
            ? ['Guy-Favreau', 'Palais des congrès']
            : titles[e.kind]
    const next = e.b.edges.find((n) => n !== e)
    const turn = next ? e.ux * next.uz - e.uz * next.ux : 0
    const arrow = turn > 0.57 ? '→' : turn < -0.57 ? '←' : '↑'
    board(
      e,
      e.d - Math.min(6, e.d * 0.41),
      arrow + '    ' + route[0],
      '↑    ' + route[1],
      e.kind === 'palais' ? 3.34 : 2.64,
      Math.min(e.width - 0.4, 3.61),
    )
    if (e.d > 45) board(e, 11, '↑    ' + route[0], '↑    ' + route[1], 2.66)
  }
  finish()
  await pause(5, 'Building the walk…')
  opening.build()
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
  for (const [i, { x, z, r }] of planters.entries()) {
    const y = height(x, z),
      scale = r / 0.7
    C(x, y + 0.39, z, r * 0.81, 0.78, '#9b9286', r, 24)
    C(x, y + 0.8, z, r * 0.92, 0.06, '#453a28')
    S(x, y, z, r * 5, r * 5)
    C(x, y + 1.46 * scale, z, 0.087, 2.26 * scale, '#675644', 0.055)
    for (let j = 0; j < 14; j++) {
      const theta = j * 2.399 + i * 0.7,
        dist = r * (0.45 + 0.62 * ((j % 3) / 2))
      const a = Math.cos(theta) * dist,
        b = Math.sin(theta) * dist,
        base = y + (2.35 + 0.78 * Math.sin(j * 2.1 + i)) * scale
      R([x, y + 1.48 * scale, z], [x + a, base, z + b], 0.026, '#5c4632')
      const size = (0.95 + 0.35 * ((j + i) % 3) * 0.5) * scale
      for (let k = 0; k < 2; k++) {
        P(
          x + a,
          base + 0.12 * scale,
          z + b,
          size,
          size,
          ficus,
          theta + k * half,
          ['#c9d8b3', '#b3c99b', '#dce6c4', '#a5be8e'][(j + k) % 4],
          (k ? 0.36 : -0.28) + 0.14 * Math.sin(j + i),
          0,
          3,
        )
      }
    }
  }
  await pause(6)
  rail.build()
  await pause(7)
  bon.build()
  await pause(8)
  vic.build()
  await pause(9)
  palace.build()
  await pause(10)
  await buildArmes({
    pause,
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
    finish,
    opening,
    stock,
    glazing,
  })
  await pause(11)
  const favreau = await buildFavreau({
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
  })
  await pause(12)
  const desjardins = await buildDesjardins({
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
  })
  await pause(13)
  const east = buildEast({
    scene,
    B,
    P,
    C,
    R,
    local,
    art,
    lettering,
    discLight,
    stock,
    glazing,
    S,
    finish,
  })
  await pause()
  await street(scene, art, stock, glazing, pause)
  await pause(14, 'Setting up the first view…')
  let people = null
  function attachCrowd(loaded) {
    if (!loaded || people) return
    scene.userData.crowd = loaded
    people = castCrowd(crowdPlan(), loaded).map((plan) => commuter(scene, S, plan))
  }
  if (crowd) attachCrowd(crowd)
  const animate = (t, eye) => {
    favreau(t, eye)
    east(eye)
    opening.animate(t, eye)
    desjardins(t, eye)
    const shift = people ? updateCrowd(people, t, eye) : 0
    animate.nearestPerson = people?.nearest ?? Infinity
    return shift
  }
  animate.nearestPerson = Infinity
  animate.attachCrowd = attachCrowd
  return animate
}
