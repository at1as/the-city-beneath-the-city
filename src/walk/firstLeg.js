import { risers } from './elevations.js'
import { windowDisplays } from './windowDisplays.js'
import * as T from 'three'
import { point, len, edges, start } from './network.js'
import { kiosk, arcadePosts, vestibule as doorCenter, pvmSeats } from './navigation.js'
import { grain } from '../art.js'
import { half } from './engine.js'
const pi = Math.PI,
  milk = '#fffcf3',
  cream = '#ede7df',
  ink = '#191b1c',
  silver = '#a4a5a3',
  metal = '#c6c5c3',
  steel = '#777876',
  warm = '#fff4dc'
export const onFirstLeg = (e) => ['passage', 'pvm', 'shop', 'eaton'].includes(e.kind)
const retail = (e) => e.section.name === '1253 McGill College'
const direction = (e) => Math.atan2(-e.ux, -e.uz)
export function firstLeg({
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
}) {
  const panels = Array.from({ length: 8 }, (_, id) =>
    art('inside' + id, 640, 320, (g) => {
      const w = atlas.width / 2,
        h = atlas.height / 4
      g.drawImage(atlas, (id % 2) * w + 4, Math.floor(id / 2) * h + 4, w - 8, h - 8, 0, 0, 640, 320)
    }),
  )
  const glass = art('smoke glass', 512, 256, (g) => {
    const c = g.createLinearGradient(0, 0, 512, 55)
    for (const [t, col] of [
      [0, '#b8d4db48'],
      [0.05, '#a4cad425'],
      [0.52, '#59727a18'],
      [0.55, '#c9e2e433'],
      [0.64, '#92acb41c'],
      [1, '#83a5ae39'],
    ])
      c.addColorStop(t, col)
    g.rectFill(c)
    g.rectFill('#ffffff3e', 0, 1, 512, 2)
    g.rectFill('#0a202b28', 1, 239, 512, 16)
    for (let i = 0; i < 6; i++) g.rectFill('#e9f7ff57', 73 * i + 9, 38, 39, 1.7)
  })
  const granite = art('labrador', 768, 512, (g) => {
    g.rectFill('#353334')
    grain(g, 45)
    for (let j = 0; j < 14500; j++) {
      const x = Math.random() * 768,
        y = Math.random() * 512
      g.line(
        x,
        y,
        x + Math.random() * 3,
        y + Math.random() * 1.5,
        j % 3 ? '#211e1d49' : '#f9ecea2e',
        Math.random() * 1.7,
      )
    }
    let v = g.createLinearGradient(0, 0, 0, 512)
    v.addColorStop(0, '#fff8e65e')
    v.addColorStop(0.18, '#f8f0df09')
    v.addColorStop(0.8, '#0000000a')
    v.addColorStop(1, '#0806059a')
    g.rectFill(v)
  })
  const reflected = art('depth', 640, 360, (g) => {
    const v = g.createLinearGradient(0, 0, 0, 360)
    v.addColorStop(0, '#fffaed25')
    v.addColorStop(0.25, '#373d4710')
    v.addColorStop(0.66, '#1e242a26')
    v.addColorStop(1, '#ffe7ce48')
    g.rectFill(v)
    g.filter = 'blur(2.6px)'
    for (let j = 0; j < 10; j++) {
      const x = j * 73 - 17
      g.rectFill('#ced4da2b', x, 43, 4, 192)
      g.rectFill('#30292726', x + 4, 41, 69, 181)
      g.rectFill('#fffae962', x + 9, 48, 51, 3)
      g.rectFill('#fff7dc28', x + 4, 132, 69, 87)
      if (j % 3 === 0) g.rectFill('#fff7fb48', x + 8, 87, 27, 100)
    }
  })
  const bronze = art('nickel', 512, 48, (g) => {
    const grad = g.createLinearGradient(0, 0, 512, 0)
    for (const [k, t] of [
      [0, '#3a3839'],
      [0.07, '#757876'],
      [0.23, '#b1b0ac'],
      [0.3, '#eceade'],
      [0.46, '#898480'],
      [0.73, '#5f6161'],
      [0.84, '#b3b2b2'],
      [1, '#4b4845'],
    ])
      grad.addColorStop(k, t)
    g.rectFill(grad)
    grain(g, 11)
  })
  const vents = art('vent', 512, 64, (g) => {
    g.rectFill('#7a7773')
    for (let i = 1; i < 64; i += 7) {
      g.rectFill('#34312d', 0, i, 512, 3)
      g.rectFill('#d2cbc1', 0, i + 3, 512, 1)
    }
  })
  const ribs = art('steps', 256, 64, (g) => {
    g.rectFill('#919495')
    for (let i = 0; i < 256; i += 3) {
      g.rectFill('#1f2124', i, 0, 1.4, 64)
      g.rectFill('#c0c2bd', i + 1.5, 0, 0.6, 64)
    }
  })
  function position(e, at) {
    const v = point(e, at)
    return local(v.x, v.y, v.z, direction(e))
  }
  function wash(l, x, h, z, w, d, col) {
    G(
      ...l.pos(x, h, z),
      w,
      d,
      col,
      Math.atan2(l.pos(0, 0, 1)[0] - l.pos(0, 0, 0)[0], l.pos(0, 0, 1)[2] - l.pos(0, 0, 0)[2]),
      -half,
    )
  }
  function twoToneColumn(x, y, z, r = 0.3, h = 3.24) {
    const base = 1.29
    C(x, y + h / 2, z, r, h, '#f5f0e5', r, 32)
    add(
      new T.CylinderGeometry(r + 0.013, r + 0.013, base, 40),
      x,
      y + base / 2,
      z,
      0,
      0,
      0,
      '#dfdfdc',
      bronze,
      true,
    )
    for (const v of [0.06, base, h - 0.08])
      C(x, y + v, z, r + 0.017, 0.068, v === base ? silver : ink, r + 0.017, 32)
    S(x, y, z, 2.43, 2.43, 0.79)
  }
  // Four glazed shop bays and the standing signs have real depth, so their reveals
  // and the rails in front move across the display as the viewer passes.
  const names = {
    eaton: [
      ['Bleu Marine & Co.', 1],
      ['Boutique  •  accessoires', 0],
      ['Bijouterie', 3],
      ['mode', 1],
      ['TABAGIE', 5],
      ['Le café', 4],
      ['Bleu Marine & Co.', 7],
      ['M A R O Q U I N E R I E', 0],
      ['L U N E T T E R I E', 3],
    ],
    left: [
      ['M A T T   &   N A T', 0],
      ['Manteaux', 1],
      ['L I M I T É', 7],
      ['ACCESSOIRES', 0],
      ['T É L É P H O N I E', 5],
      ['CHAUSSURES', 2],
      ['GLOBO', 2],
      ['GLOBO', 2],
    ],
    pvm: [['Galerie PVM', 0]],
  }
  const counts = { eaton: 0, left: 0, pvm: 0 }
  // Breaks on the leasing drawing, oriented in the direction of travel.
  // p.4 rendered at 1970 x 1109, relative to the crop beginning at (778,191).
  // Interpolate between aisle corners, not across the sheet boundary at PVM.
  const northFront = [635, 613, 575, 534, 488, 455, 412, 369, 326, 284, 251, 206, 161, 129, 84, 40]
  const southFront = [635, 615, 562, 534, 475, 451, 411, 370, 326, 285, 238, 201, 163, 124, 84]
  function frontage(e, side) {
    if (retail(e)) {
      if (e.d < 10) return [0, 1]
      if (e.ux > 0.5) return side === 1 ? [0, 6, 14, 22, 31, 39] : [0, 4, 9, 14, 23, 28, 34]
      return side === 1 ? [0, 6, 14, 22, 28, 34] : [0, 6, 14, 19, 28]
    }
    if (e.kind !== 'pvm') return null
    if (e.a.z < 310 && side > 0) return [0, 62, 134, 175, 229]
    if (e.ux < -0.9 && e.a.z === 310) {
      if (e.d < 20) return side > 0 ? [0, 1] : [0, 1, 2]
      return side > 0 ? northFront : southFront
    }
    // The pharmacy ends at the first side aisle. The shorter bays beyond
    // are the bakery and the approach to the René-Lévesque passage.
    if (e.d > 60 && e.uz > 0.9 && side > 0)
      return [230, 265, 303, 341, 379, 420, 469, 514, 553, 590, 630]
    return null
  }
  // The camera walks the opposite way (36:10–37:07). Keep the two sides
  // independent and the café opposite FunHub even when another wall is split.
  function arcadeTenant(e, side, i) {
    if (e.d < 10) return side > 0 ? ['', 5] : ['TD', 3]
    if (e.ux > 0.5)
      return (
        side > 0
          ? [
              ['', 6],
              ['PRINCE DE GALLES', 7],
              ['', 7],
              ['À LOUER', 5],
              ['FUNHUB', 5],
            ]
          : [
              ['', 5],
              ['SORTIE', 5],
              ['HESTIA', 1],
              ['DR. TECH', 5],
              ['Bagel & Café', 4],
              ['', 4],
            ]
      )[i]
    return (
      side > 0
        ? [
            ['', 5],
            ['', 5],
            ['', 6],
            ['', 6],
            ['Poké Océan', 6],
          ]
        : [
            ['', 5],
            ['', 4],
            ['', 4],
            ['', 6],
          ]
    )[i]
  }
  function galerie(e, side, i) {
    const westbound = e.ux < -0.9
    const right = side === 1
    if (e.a.z < 310) {
      return (
        right
          ? [
              ['Tris Coffin', 3],
              ['Galerie PVM', 7],
              ['MONEYSWORTH', 2],
              ['ecco', 2],
            ]
          : [
              ['RBC', 5],
              ['Sur mon chemin', 5],
              ['BANQUE ROYALE', 5],
              ['RBC', 5],
              ['Services bancaires', 5],
            ]
      )[i]
    }
    if (westbound && e.a.z === 310) {
      if (e.d < 20) return right ? ['ecco', 2] : ['Galerie PVM', 0]
      return (
        right
          ? [
              ['Galerie PVM', 7],
              ['VIZONI', 0],
              ['Les Effrontés', 7],
              ['ORLY', 3],
              ['', 3],
              ['RENAUD-BRAY', 5],
              ['', 5],
              ['', 5],
              ['', 5],
              ['', 5],
              ['Studio Résistance', 1],
              ['Spa InterVal', 3],
              ['', 5],
              ['Omer DeSerres', 5],
              ['', 5],
            ]
          : [
              ['Galerie PVM', 0],
              ['Jacob', 7],
              ['UNDERWORLD', 2],
              ['M A S K A', 1],
              ['Atelier 21', 0],
              ['Jean-Paul Fortin', 2],
              ['', 2],
              ['M O U', 0],
              ['', 4],
              ['Le Cathcart', 6],
              ['', 4],
              ['Café Veloce', 4],
              ['', 6],
              ['', 4],
            ]
      )[i]
    }
    if (!westbound && e.d > 60)
      return (
        right
          ? [
              ['Pharmaprix', 5],
              ['', 5],
              ['', 5],
              ['', 5],
              ['', 5],
              ['', 5],
              ['Au Pain Doré', 4],
              ['', 4],
              ['', 4],
            ]
          : [
              ['Le Cathcart', 4],
              ['', 6],
              ['', 4],
              ['', 6],
              ['', 6],
              ['', 4],
              ['', 6],
              ['', 4],
              ['', 6],
            ]
      )[i]
    return right ? ['Galerie PVM', 3] : ['Starbucks', 4]
  }
  function bank(l, w, h, i) {
    const blue = '#102c54',
      lime = '#ffdf54'
    l.b(0, h / 2, -0.08, w + 0.01, h, 0.16, blue)
    l.b(0, 0.093, 0.049, w, 0.186, 0.099, steel)
    l.b(0, h - 0.026, 0.16, w, 0.05, 0.33, cream)
    l.b(0, h - 0.09, 0.28, w, 0.05, 0.07, warm, true)
    for (const s of [-1, 1]) l.b(s * w * 0.49, h * 0.5, 0.01, 0.043, h, 0.036, silver)
    if (i === 1 || i === 3) {
      const text = lettering(i === 1 ? 'Sur mon chemin' : 'BANQUE ROYALE', blue, warm, 87)
      l.p(0, 2.78, 0.035, w * 0.64, 0.51, text)
      for (const s of [-1, 0, 1]) {
        const x = s * 1.43
        l.b(x, 1.12, 0.055, 1.31, 2.24, 0.103, '#d9d7d0')
        l.b(x, 1.34, 0.134, 1.08, 1.4, 0.12, steel)
        l.b(x, 1.39, 0.221, 0.63, 0.58, 0.12, ink)
        l.p(x, 1.39, 0.287, 0.51, 0.4, lettering('RBC', blue, lime, 113))
        l.b(x, 1.051, 0.21, 0.72, 0.064, 0.33, silver)
        l.b(x, 1.58, 0.212, 0.95, 0.059, 0.02, warm, true)
      }
    } else {
      const badge = art('bank-sign', 320, 390, (g) => {
        g.rectFill('#0758a2')
        g.rectFill(lime, 88, 62, 144, 8)
        g.type('RBC', 160, 188, 117, milk, 'center', '700 @ Georgia')
        g.rectFill(lime, 58, 292, 204, 7)
      })
      l.p(0, 1.9, 0.023, 1.058, 1.295, badge)
      for (let j = -5; j <= 5; j++)
        if (Math.abs(j) > 1) l.b((j * w) / 12, 1.676, 0.01, 0.024, 3.35, 0.043, '#25548a')
      l.p(0, 1.64, 0.052, w, 3.25, reflected, '#b5a78e', 2)
    }
    wash(l, 0, 0.02, 0.22, w, 3.91, '#354369')
  }
  const fit = windowDisplays({ add, C, R, art })
  function shop(l, w, h, area, side, z, seed, e) {
    const key = area === 'eaton' && side < 0 ? 'left' : area === 'shop' ? 'eaton' : area
    const index = area === 'passage' ? seed : counts[key]++
    let [name, type] =
      area === 'passage'
        ? arcadeTenant(e, side, seed)
        : area === 'pvm'
          ? (galerie(e, side, seed) ?? names.pvm[0])
          : names[key][index % names[key].length]
    if (area === 'shop' && side === -1) {
      name = 'GLOBO'
      type = 2
    }
    if (area === 'shop' && side === 1) {
      name = '5ième AVENUE'
      type = 1
    }
    if (area === 'eaton' && side === 1 && z > 115 && z < 123) {
      name = 'Bleu Marine & Co.'
      type = 1
    }
    if (area === 'eaton' && side === -1 && z < 86) {
      name = 'M A T T   &   N A T'
      type = 0
    }
    const globo = name === 'GLOBO',
      arcade = area === 'passage',
      pvm = area === 'pvm',
      displayH = arcade ? 2.29 : pvm ? (index % 3 === 1 ? 2.63 : 2.75) : 2.55
    const dark = (pvm && type !== 1 && type !== 4) || globo || (!arcade && type % 3 === 0)
    const bg = globo
      ? '#152c58'
      : name === 'TD'
        ? '#168452'
        : name.includes('PRINCE')
          ? '#6a3620'
          : dark
            ? '#171b1e'
            : arcade
              ? '#d7bea1'
              : '#eeeae2'
    const frame = globo ? '#14254a' : dark ? ink : arcade ? '#948979' : '#ccc7c1'
    const { b, p, g, pos } = l
    if (name === 'TD') {
      // ATM vestibule at the end of the row. The machine projects in
      // front of this tiled wall and has its own collision footprint.
      b(0, h / 2, -0.077, w, h, 0.15, '#ece7d5')
      b(0, 0.508, 0.009, w, 1.016, 0.043, '#d3db41')
      b(0, 1.026, 0.034, w, 0.112, 0.037, ink)
      b(0, 2.544, 0.031, w, 0.455, 0.086, '#2c302e')
      for (const s of [-1, 1]) {
        b(w * 0.395 * s, 1.794, 0.029, 0.041, 1.374, 0.054, steel)
        b(w * 0.396 * s, 1.793, 0.063, 0.012, 1.377, 0.015, silver)
      }
      p(0, 2.533, 0.08, 1.41, 0.37, lettering('GAB   /   ATM', '#2c302e', milk, 102))
      return
    }
    if (arcade && name === 'À LOUER') {
      b(0, h * 0.5, -0.071, w, h, 0.136, '#504e48')
      for (let j = 0; j < 3; j++) {
        let x = ((j - 1) * w) / 3
        b(x, 1.16, 0.027, w / 3 - 0.06, 2.318, 0.067, '#746e61')
        for (let i = -4; i <= 4; i++) b(x + (w * i) / 27, 1.157, 0.081, 0.026, 2.31, 0.05, metal)
      }
      const poster = art('vacant-mcgill', 360, 648, (g) => {
        g.rectFill('#232423')
        g.type('À Louer', 180, 126, 76, milk, 'center', '@ Georgia', 321)
        g.type('Espace commercial', 180, 198, 28, cream)
        g.rectFill('#ebe5d4', 0, 317, 360, 331)
        g.type('1253', 180, 399, 79, ink, 'center', 'bold @ Arial')
        g.type('McGill College', 180, 462, 34, ink)
        g.rectFill('#b89567', 85, 522, 190, 6)
      })
      p(-w * 0.215, 1.396, 0.149, 0.907, 1.639, poster)
      return
    }
    const d = arcade ? 0.89 : pvm ? 1.39 : 1.12
    b(0, h * 0.5, -d - 0.07, w + 0.018, h, 0.13, frame)
    p(0, displayH / 2, -d, w - 0.02, displayH, panels[type])
    b(0, 0.023, -d * 0.5, w, 0.046, d, '#9e8d79')
    b(0, displayH - 0.015, -d * 0.5, w, 0.04, d, cream)
    for (let s of [-1, 1]) {
      b(s * (w / 2 - 0.03), displayH / 2, -d * 0.5, 0.066, displayH, d, frame)
      b(s * (w / 2 - 0.058), h / 2, 0.021, 0.14, h, 0.17, frame)
      b(s * (w / 2 - 0.14), displayH / 2, 0.083, 0.016, displayH, 0.025, warm, true)
      b(s * w * 0.203, displayH / 2, 0.01, 0.027, displayH, 0.044, silver)
      if (!arcade) b(s * w * 0.203, 1.1, 0.06, 0.03, 0.62, 0.068, steel)
      discLight(...pos(s * w * 0.314, displayH - 0.052, -d * 0.47), 0.068)
    }
    b(0, 0.084, 0.018, w, 0.148, 0.08, frame)
    b(0, 0.166, 0.038, w, 0.022, 0.083, silver, true)
    const signH = arcade ? 0.425 : pvm ? 0.51 : 0.49
    b(0, displayH + signH * 0.5, 0.028, w, signH, 0.143, bg, true)
    b(
      0,
      displayH + signH + (h - displayH - signH) * 0.5,
      -0.025,
      w + 0.012,
      h - displayH - signH + 0.012,
      0.15,
      pvm ? cream : '#e4ded4',
    )
    if (!arcade) fit(l, w, d, type, globo ? seed : index, name)
    const font =
      name === '5ième AVENUE' || name === 'Bleu Marine & Co.' || name.includes('PRINCE')
        ? '@ Georgia'
        : '500 @ Arial'
    const logo = lettering(
      name,
      bg,
      dark || bg === '#6a3620' || name === 'TD' ? warm : ink,
      name.length < 7 ? 102 : 89,
      font,
    )
    if (!globo || (z > 145 && z < 153))
      p(
        0,
        displayH + signH * 0.51,
        0.104,
        Math.min(w * 0.91, Math.max(1.65, name.length * 0.25)),
        signH * 0.95,
        logo,
      )
    if (globo && z > 154) {
      b(w * 0.26, 1.35, 0.077, w * 0.46, 2.7, 0.14, '#152c58', true)
      p(w * 0.26, 1.62, 0.159, w * 0.42, 0.47, logo)
    }
    if (arcade && name === 'SORTIE') {
      b(0, 1.19, 0.096, w - 0.14, 2.38, 0.107, ink)
      for (const s of [-1, 1]) {
        b(s * w * 0.236, 1.16, 0.158, w * 0.46, 2.31, 0.059, '#6e6c67')
        b(s * w * 0.236, 1.06, 0.213, w * 0.399, 0.043, 0.061, silver)
        p(s * w * 0.236, 1.67, 0.194, 0.24, 0.326, lettering('SORTIE', '#912927', cream, 97))
      }
      p(0, 2.52, 0.135, 0.57, 0.24, lettering('SORTIE', '#be1924', milk, 117))
      return
    }
    if (arcade && name === 'Poké Océan') {
      // Wood apron, two grilled openings and the menu lightboxes at the Palace turn.
      for (const x of [-0.445, 0, 0.445]) {
        b(x * w, 1.15, 0.093, w * 0.107, 2.3, 0.108, '#996546')
        for (let j = 0; j < 12; j++)
          b(x * w, 0.105 + 0.19 * j, 0.151, w * 0.107, 0.008, 0.013, '#5f402d')
      }
      for (let i = 0; i < 4; i++) {
        const board = art('poke-menu-' + i, 384, 158, (g) => {
          g.rectFill(i === 3 ? '#264269' : '#121b23')
          if (i === 0) g.drawImage(panels[6].image, 0, 0, 384, 158)
          else {
            g.type(['', 'POKÉ OCÉAN', 'BOLS', 'BOISSONS'][i], 18, 23, 23, milk, 'left', 'bold @ Arial')
            for (let j = 0; j < 5; j++)
              for (let col = 0; col < 2; col++) {
                const x = 18 + col * 183,
                  y = 46 + j * 22
                g.rectFill(j % 2 ? '#ffde96' : '#7dd6c7', x, y, 5, 6)
                g.rectFill('#fffef3', x + 10, y, 72 + ((col + j * 3) % 5) * 11, 4)
                g.rectFill('#dadccb', x + 141, y, 16, 4)
              }
          }
        })
        b(((i - 1.5) * w) / 4, 2.495, 0.159, w / 4, 0.616, 0.095, ink)
        p(((i - 1.5) * w) / 4, 2.495, 0.212, w / 4 - 0.047, 0.567, board)
      }
    }
    if (arcade && (name || index % 3 !== 1)) {
      // Folding gates over the closed concessions.
      const count = Math.round(w / 0.235)
      for (let j = 0; j <= count; j++) {
        const dx = w * (j / count - 0.5)
        b(dx, 1.155, 0.048, 0.023, 2.31, 0.068, '#c3c1ba')
        if (!(j % 2)) b(dx + 0.037, 1.155, 0.084, 0.008, 2.31, 0.031, warm, true)
      }
      for (const y of [0.19, 1.02, 2.18]) b(0, y, 0.09, w, 0.035, 0.042, metal)
    }
    if (arcade && ['Bagel & Café', 'Poké Océan', 'DR. TECH', 'PRINCE DE GALLES'].includes(name)) {
      b(w * 0.3, 2.56, 0.51, 0.061, 0.06, 1.04, ink)
      const r = type === 6 ? '#0b466c' : type === 5 ? '#302636' : type === 7 ? '#4b1514' : '#573120'
      const sign = art('blade' + name, 320, 224, (a) => {
        a.rectFill(r)
        a.type(name, 160, 107, 52, warm, 'center', '600 @ Arial', 292)
        a.rectFill('#f8e5c5', 20, 168, 280, 3)
      })
      const A = pos(w * 0.3, 2.32, 0.71),
        F = pos(w * 0.3, 2.32, 0.72)
      const rot = Math.atan2(F[0] - A[0], F[2] - A[2]) + half
      B(...A, 0.86, 0.57, 0.072, r, rot)
      for (const s of [-1, 1])
        P(...pos(w * 0.3 + s * 0.039, 2.32, 0.71), 0.84, 0.55, sign, rot + (s < 0 ? pi : 0))
    }
    p(0, displayH * 0.51, 0.057, w - 0.12, displayH * 0.975, glass, 'white', 2)
    p(0, displayH * 0.51, 0.058, w - 0.12, displayH * 0.975, reflected, pvm ? '#cfdeee' : '#a8a595', 2)
    wash(l, 0, 0.02, 0.12, w * 0.98, 3.75, arcade ? '#524432' : dark ? '#876839' : '#b58d61')
    if (!arcade && area !== 'shop' && !globo && index % 3 === 1) {
      const board = art('hiver' + type, 240, 356, (a) => {
        a.rectFill(type % 2 ? '#803221' : '#efeee7')
        const c = type % 2 ? '#fff0e0' : '#131415'
        a.type('S O L D E S', 120, 75, 28, c)
        a.type('−30 %', 120, 175, 60, c, 'center', '@ Georgia', 208)
        a.line(23, 277, 217, 277, c)
        a.type('SÉLECTION D’HIVER', 120, 307, 15, c)
      })
      p(-w * 0.308, 1.52, -0.13, 0.652, 0.973, board)
    }
  }
  function wall(w, ry, d, y, height, pvm) {
    const { a, b, e } = w,
      k = e.kind
    const H = height + Math.abs(e.rise)
    const marks = !w.cap && frontage(e, w.side)
    const count = marks
      ? marks.length - 1
      : Math.max(1, Math.round(d / (k === 'eaton' ? 7.85 : k === 'passage' ? 6.4 : 8)))
    const split = (i) => (marks ? (marks[i] - marks[0]) / (marks.at(-1) - marks[0]) : i / count)
    for (let j = 0; j < count; j++) {
      const f = (split(j) + split(j + 1)) * 0.5,
        x = a.x + (b.x - a.x) * f,
        z = a.z + (b.z - a.z) * f,
        u = d * (split(j + 1) - split(j))
      const l = local(x, y, z, ry)
      const h = k === 'eaton' ? 3.58 : H
      if (w.cap || d < 3.05) {
        l.b(0, H * 0.5, -0.065, u + 0.012, H, 0.13, k === 'passage' ? '#75706a' : cream)
        l.b(0, 0.11, 0.027, u, 0.21, 0.06, ink)
        continue
      }
      // The final shop on the right gives way to a service recess before the portal.
      if (k === 'shop' && w.side === 1 && z > 153) {
        const { b, p, pos } = l
        b(0, H / 2, -0.08, u, H, 0.16, '#e3d8ca')
        b(0, 0.082, 0.025, u, 0.17, 0.05, '#3f3833')
        b(0.61, 1.32, 0.024, 2.79, 2.64, 0.089, '#494746')
        for (const v of [-1, 1]) {
          const X = 0.61 + v * 0.652
          b(X, 1.27, 0.078, 1.292, 2.535, 0.064, '#796f64')
          b(0.61 + v * 0.1, 0.992, 0.14, 0.035, 0.434, 0.073, metal)
          b(X, 0.165, 0.124, 1.25, 0.326, 0.03, silver)
          b(X, 2.38, 0.146, 0.345, 0.093, 0.072, steel)
        }
        b(-1.91, 1.24, 0.052, 1.02, 2.49, 0.16, '#162d50')
        p(-1.91, 1.52, 0.14, 0.71, 0.224, lettering('ACCÈS', '#17375c', cream, 125))
        b(-1.91, 1.02, 0.18, 0.69, 0.054, 0.085, silver)
        b(-1.201, 1.85, 0.055, 0.163, 0.225, 0.107, '#b82c1d')
        b(0.65, 2.874, 0.098, 3.27, 0.162, 0.118, ink)
        discLight(...pos(-1.106, 3.175, 0.679), 0.085)
        continue
      }
      if (k === 'passage' && !retail(e)) {
        const N = Math.max(1, Math.round(u / 2.97)),
          span = u / N
        for (let n = 0; n < N; n++) {
          const xx = (n + 0.5) * span - u / 2
          l.p(xx, H * 0.5, 0, span + 0.008, H, granite, z < 183 ? '#b8b8bc' : 'white')
          l.p(xx, H * 0.43, 0.004, span - 0.07, H * 0.84, reflected, '#8b8c84', 2)
          l.b(xx, 0.072, 0.036, span, 0.122, 0.098, ink)
          l.b(xx - span / 2, H / 2, 0.023, 0.125, H, 0.085, '#807c76')
          if (!e.rise) {
            for (let y of [0.82, 1.64, 2.46]) l.b(xx, y, 0.007, span, 0.012, 0.021, '#777272')
            const X = xx - span / 2
            l.b(X, H - 0.86, 0.078, 0.223, 0.71, 0.108, steel)
            l.b(X, H - 0.857, 0.135, 0.148, 0.605, 0.022, '#fffdeb', true)
            for (let i = 0; i < 11; i++) l.b(X, H - 1.144 + i * 0.052, 0.153, 0.145, 0.006, 0.01, cream)
            l.g(X, H - 0.86, 0.165, 0.94, 1.74, '#9e957e')
            l.b(xx, H - 0.192, 0.061, span, 0.36, 0.12, '#fffffb', true)
            l.g(xx, H - 0.32, 0.167, span * 1.91, 0.86, '#bab6ac')
          }
        }
      } else {
        if (k === 'pvm' && e.a.z < 310 && w.side === -1) {
          bank(l, u, h, j)
          continue
        }
        if (k === 'pvm' && pvm(l, u, h, w.side, x, z, j, e)) continue
        shop(l, u, h, k, w.side, z, j, e)
        if (k === 'eaton') {
          l.b(0, (h + H) / 2, -0.056, u, H - h, 0.112, '#dfd9ca', true)
          l.p(0, 5.65, 0.009, u - 0.14, 2.89, panels[(j + 3 + (w.side === 1 ? 1 : 0)) % 8], '#baad9a')
          l.b(0, 7.33, 0.035, u, 0.43, 0.166, ink)
          for (const v of [-0.5, 0]) l.b(v * u, 5.51, 0.074, 0.08, 3.16, 0.11, steel)
          l.p(0, 5.58, 0.098, u - 0.13, 2.9, glass, 'white', 2)
        }
      }
    }
  }

  const arrows = art('tunnel level', 1024, 238, (g) => {
    g.rectFill('#373637')
    g.rectFill('#d4d1c9', 391, 0, 242, 40)
    g.type('niveau  Tunnel', 512, 19, 26, '#242221', 'center', '500 @ Arial')
    g.type('Place Ville Marie', 180, 102, 44, '#fffbf0', 'left', '500 @ Arial')
    // Thin monochrome symbols stay consistent across OS fonts.
    g.strokeStyle = g.fillStyle = '#fcf8ec'
    g.lineWidth = 3.5
    const stroke = (...pts) => {
      g.beginPath()
      for (const [x, y] of pts) g.lineTo(x, y)
      g.stroke()
    }
    stroke([44, 126], [94, 76], [144, 126])
    stroke([94, 76], [94, 177])
    function people(x, y) {
      for (const d of [0, 36]) {
        g.disc(x + d, y, 5.4, '#fcf8ec')
        g.rectFill('#fcf8ec', x + d - 6, y + 8, 12, 19)
        for (const s of [-1, 1]) {
          stroke([x + d + s * 4, y + 23], [x + d + s * 4, y + 45])
          stroke([x + d, y + 10], [x + d + s * 8, y + 10], [x + d + s * 11, y + 25])
        }
        if (d) {
          g.beginPath()
          g.moveTo(x + d, y + 8)
          g.lineTo(x + d - 10, y + 32)
          g.lineTo(x + d + 10, y + 32)
          g.fill()
        }
      }
      g.disc(x + 69, y, 5.7, '#fcf8ec')
      g.beginPath()
      g.arc(x + 67, y + 32, 12, -0.54, 4.62)
      g.stroke()
      stroke([x + 69, y + 9], [x + 72, y + 23], [x + 85, y + 23], [x + 91, y + 38], [x + 96, y + 37])
      stroke([x + 71, y + 15], [x + 81, y + 15])
    }
    people(818, 101)
    stroke([934, 123], [981, 123])
    stroke([960, 104], [981, 123], [960, 142])
    g.save()
    g.translate(184, 146)
    g.scale(0.84, 0.84)
    g.strokeRect(16, 2, 44, 44)
    stroke([9, 7], [9, 41])
    stroke([2, 14], [9, 6], [15, 14])
    stroke([2, 34], [9, 42], [15, 34])
    g.disc(39, 13, 4, '#fcf8ec')
    g.rectFill('#fcf8ec', 34, 19, 10, 17)
    people(85, 1)
    g.restore()
    grain(g, 5)
  })
  const back = lettering('↑   Métro McGill       •       Centre Eaton', '#333233', cream, 69)
  function overhead(l, ht, reverse, scale = 1) {
    const { b, p } = l
    const w = 3.39 * scale,
      h = 0.766 * scale
    b(0, ht, 0, w + 0.025, h + 0.021, 0.1, ink)
    p(0, ht, 0.055, w, h, arrows)
    const [x, y, z] = l.pos(0, ht, -0.055)
    P(x, y, z, w, h, back, reverse)
    for (let s of [-1, 1]) b(s * w * 0.37, ht + 0.61, 0, 0.016, 0.58, 0.016, steel)
  }
  function exitSign(l) {
    l.b(0, 2.78, 0.02, 6.6, 0.47, 0.21, '#211f20')
    l.p(0, 2.78, 0.13, 3.21, 0.445, lettering('Place Ville Marie', '#231f20', warm, 76, '400 @ Arial'))
    for (let v of [-1, 1]) {
      l.b(2.28 * v, 3, 0.17, 0.68, 0.226, 0.15, '#f2e5dd', true)
      l.p(2.28 * v, 3, 0.252, 0.63, 0.197, lettering('SORTIE', '#fbede0', '#d02c20', 127, '800 @ Arial'))
      l.g(2.28 * v, 3, 0.282, 1.2, 0.54, '#922b14')
    }
  }
  function eaton() {
    const x = start.x
    const W = 15.6
    // The low entrance opens onto one long void with stepped, asymmetrical soffits.
    for (const z of [83.52, 107.8, 133.6]) {
      const depth = z < 90 ? 19.18 : z < 120 ? 4.44 : 8.88
      B(x, 3.82, z, W, 0.5, depth, '#e5dacd', 0, 0, 0, true)
      for (const s of [-1, 1]) {
        const l = local(x, 4.09, z + s * depth * 0.5, s === 1 ? 0 : pi)
        l.p(0, 0.57, 0, 10.52, 1.17, glass, 'white', 2)
        l.b(0, 1.158, 0.02, 10.45, 0.045, 0.044, steel)
        l.b(0, 0.025, 0.02, 10.47, 0.073, 0.09, metal)
        for (let a = -4; a <= 4; a++) l.b(a * 1.28, 0.56, 0.014, 0.024, 1.12, 0.035, silver)
      }
      for (let n = -2; n <= 2; n++)
        B(x + n * 1.89, 3.554, z, 0.085, 0.025, depth - 0.58, '#fff0cf', 0, 0, 0, true)
      for (let u = -2; u <= 2; u++)
        for (let n = 0; n < depth - 1; n += 3.17)
          discLight(x + u * 2.37, 3.538, z - depth / 2 + 1.52 + n, 0.098)
    }
    for (let side of [-1, 1]) {
      const width = side === -1 ? 0.79 : 4.62,
        sideX = x + (side * (W - width)) / 2,
        rim = x + side * (W * 0.5 - width)
      B(sideX, 3.829, 106, width, 0.52, 64, '#e4d7c7', 0, 0, 0, true)
      B(rim, 4.117, 106, 0.074, 0.08, 64, silver)
      B(rim, 5.242, 106, 0.061, 0.05, 64, steel)
      P(rim, 4.67, 106, 64, 1.12, glass, half, 'white', 0, 0, 2)
      B(sideX, 7.948, 106, width, 0.33, 64, '#e7dfd4', 0, 0, 0, true)
      B(sideX, 7.725, 106, 0.09, 0.049, 64, '#fff6da', 0, 0, 0, true)
      for (let z = 76; z < 138; z += 2.38) {
        B(rim, 4.68, z, 0.051, 1.08, 0.032, silver)
        if (z > 89 && z < 132) discLight(sideX - side * 0.7, 3.55, z, 0.077)
        B(x + side * 4.5, 8.29, z, 0.11, 0.38, 2.38, cream)
      }
      for (let z of [89, 107, 128]) B(x + side * 6.83, 5.88, z, 0.54, 3.67, 0.57, '#484643')
    }
    // Recessed roof above the bridge levels. The steel trusses end at the circular window.
    const truss = '#374760',
      rimX = x - 1.73
    for (const s of [-1, 1]) {
      const rim = rimX + s * 4.76
      for (const y of [8.11, 12.13]) {
        const side = local(rim, y, 106, -s * half)
        side.b(0, -0.115, 0, 64, 0.286, 0.17, cream, true)
        side.b(0, -0.31, 0, 64, 0.037, 0.25, warm, true)
        side.p(0, 0.542, 0, 64, 1.061, glass, '#bacbda', 2)
        side.b(0, 1.087, 0, 64, 0.042, 0.065, steel)
        for (let z = -30; z <= 31; z += 2.4) side.b(z, 0.533, 0.02, 0.032, 1.07, 0.051, steel)
        const width = s < 0 ? 1.31 : 4.77
        side.b(0, -0.178, -width * 0.5, 64, 0.365, width, cream, true)
        side.b(0, -0.385, -width * 0.55, 64, 0.041, 0.074, warm, true)
        for (let a = -4; a <= 4; a++)
          side.b(7.06 * a, 1.96, -width + 0.25, 0.39, 3.884, 0.352, '#e8e4df', true)
      }
      for (let i = 0; i < 3; i++) {
        B(rim, 12.94 + i * 0.94, 106, 0.15, 0.932, 64, '#e6e4e3', 0, 0, 0, true)
        B(rim, 12.48 + i * 0.94, 106, 0.164, 0.015, 64, '#706d6a')
      }
      B(rimX + s * 2.39, 16.288, 106, 5.35, 0.076, 64, '#c5dcfa', 0, 0, -0.467 * s, true)
      for (let i = 0; i <= 6; i++)
        B(rimX + s * i * 0.8, 17.434 - 0.401 * i, 106, 0.065, 0.086, 64, truss)
    }
    for (let j = 0; j < 15; j++) {
      const z = 76.6 + j * 4.33
      B(rimX, 14.277, z, 9.64, 0.174, 0.156, truss)
      for (let side of [-1, 1]) {
        R([rimX + side * 4.82, 14.98, z], [rimX, 17.406, z], 0.081, truss)
        R([rimX + side * 4.75, 14.28, z], [rimX, 16.56, z], 0.071, truss)
        for (let i = 0; i < 6; i++) {
          const a = side * 0.8 * i
          R(
            [rimX + a, 16.56 - 0.384 * i, z],
            [rimX + a + side * 0.8, 17.32 - 0.401 * (i + 1), z],
            0.041,
            truss,
          )
        }
      }
    }
    for (let z of [89.5, 107.8, 134.6]) {
      const y = z === 107.8 ? 12.12 : 8.11
      B(rimX, y - 0.239, z, 9.61, 0.448, 3.17, '#eee9e0', 0, 0, 0, true)
      for (let v of [-1, 1]) {
        const l = local(rimX, y, z + v * 1.55, v === 1 ? 0 : pi)
        l.b(0, -0.466, 0, 9.52, 0.046, 0.05, warm, true)
        l.p(0, 0.541, 0.02, 9.47, 1.08, glass, '#accbd7', 2)
        l.b(0, 1.105, 0.025, 9.52, 0.054, 0.055, steel)
        for (let j = -3; j <= 3; j++) l.b(j * 1.407, 0.54, 0, 0.034, 1.09, 0.047, metal)
      }
    }
    const window = art('eaton roundel', 512, 512, (g) => {
      g.rectFill('#edeae5')
      g.disc(256, 256, 242, truss)
      g.disc(256, 256, 233, '#a2c0df')
      g.beginPath()
      g.arc(256, 256, 233, 0, Math.PI * 2)
      g.clip()
      for (let j = 0; j < 9; j++) {
        g.line(0, 36 + j * 55, 512, 36 + j * 55, truss, 6)
        g.line(j * 64, 0, j * 64, 512, '#728398', 4)
      }
    })
    P(rimX, 11.866, 137.89, 4.362, 4.362, window, pi)
    for (let z = 76; z < 89; z += 2.62) B(x, 3.524, z, W, 0.061, 0.28, '#d8cfc2')
    overhead(local(x + 0.087, 0, 86.49, pi), 2.85, 0, 1.27)
    overhead(local(x, 0, 130, pi), 2.86, 0)
    // Cross-aisle escalators beside the kiosk. The upper landing meets the bridge.
    const sideBank = local(x - 5.53, 0, 97, pi)
    for (const s of [-0.78, 0.78]) escalator(sideBank, s, 8.7, 4.07, s > 0)
    for (const v of [89.9, 103, 112, 126.5]) {
      for (const side of [-1, 1]) B(x + side * 7.48, 1.78, v, 0.55, 3.55, 0.67, '#e1d9c9')
    }
    const lightBox = art('cosmetics', 560, 236, (g) => {
      g.rectFill('#eee7d4')
      g.type('M O N T R É A L', 280, 52, 21, ink)
      g.type('parfums', 280, 121, 77, '#352b29', 'center', '@ Georgia')
      g.type('EAUX  •  SOINS  •  BEAUTÉ', 280, 202, 16, ink)
    })
    const perfumeCase = art('perfume-case', 640, 288, (g) => {
      const bg = g.createLinearGradient(0, 0, 0, 288)
      bg.addColorStop(0, '#3a302b')
      bg.addColorStop(0.5, '#251e1c')
      bg.addColorStop(1, '#1a1514')
      g.rectFill(bg)
      for (let row = 0; row < 2; row++) {
        const y = 130 + row * 126
        g.rectFill('#ffe9c2', 14, y - 108, 612, 4)
        g.rectFill('#d9c5a5', 14, y, 612, 8)
        g.rectFill('#f6ecd8', 14, y, 612, 2)
        for (let i = 0; i < 11; i++) {
          const x = 36 + i * 54,
            h = 42 + ((i * 19 + row * 13) % 28),
            w = 22 + ((i + row) % 3) * 6
          const juice = ['#d7a960', '#c97e68', '#e8d7a8', '#a85f52', '#e4b878'][(i + row * 2) % 5]
          g.rectFill('#f4efe6', x - w / 2, y - h, w, h)
          g.rectFill(juice, x - w / 2 + 3, y - h + 6, w - 6, h - 10)
          g.rectFill('#fff8eb99', x - w / 2 + 4, y - h + 6, 3, h - 12)
          g.rectFill('#1b1817', x - w * 0.25, y - h + 16, w * 0.5, 11)
          g.rectFill('#c5a368', x - 5, y - h - 10, 10, 10)
          g.rectFill('#292421', x - 7, y - h - 18, 14, 9)
        }
      }
      grain(g, 9)
    })
    for (const [cx, cz] of [
      [kiosk.x, kiosk.z],
      [x - 3.24, 114],
    ]) {
      const y = 0
      S(cx, y, cz, 5.2, 9.31)
      B(cx, 0.433, cz, 2.97, 0.848, 6.81, '#302c2a')
      for (const s of [-1, 1]) {
        const l = local(cx, 0, cz + s * 3.39, s === 1 ? 0 : pi)
        l.b(0, 0.658, 0, 3.04, 0.638, 0.12, cream, true)
        l.p(0, 0.666, 0.072, 2.4, 0.56, lightBox)
        l.b(0, 1.126, 0, 3.08, 0.126, 0.19, '#e6ded3', true)
        const side = local(cx + s * 1.475, 0, cz, s * half)
        side.b(0, 0.673, 0, 6.86, 0.64, 0.096, cream, true)
        for (let j = -2; j <= 2; j++) side.p(j * 1.33, 0.68, 0.06, 1.33, 0.6, perfumeCase)
        side.p(0, 0.68, 0.078, 6.72, 0.6, glass, 'white', 2)
        side.b(0, 0.16, 0.061, 6.81, 0.032, 0.093, '#fff5d6', true)
        side.b(0, 1.16, 0.025, 6.89, 0.054, 0.12, silver)
        for (let i = -3; i <= 3; i++) side.b(i * 0.96, 0.71, 0.085, 0.033, 0.99, 0.045, steel)
        for (let j = -14; j <= 14; j++) {
          const h = 0.11 + 0.065 * Math.abs(Math.sin(j * 2.1))
          const bottle = ['#d8b272', '#c87e6c', '#efe4ce', '#b56e5c', '#5b4c47'][(j + 15) % 5]
          C(...side.pos(j * 0.226, 0.94 + h / 2, -0.29), 0.042, h, bottle, 0.036, 10)
          C(...side.pos(j * 0.226, 0.94 + h + 0.018, -0.29), 0.021, 0.036, j % 2 ? '#c5a368' : ink, 0.021, 8)
        }
        side.b(0, 1.21, -0.18, 6.83, 0.046, 0.65, '#eeeade', true)
        side.p(0, 1.03, 0.07, 6.77, 0.37, glass, 'white', 2)
        side.b(0, 1.76, -0.63, 0.161, 1.22, 0.174, '#acabb2')
        side.p(0, 2.16, -0.472, 1.38, 0.68, lightBox)
        side.b(0, 2.16, -0.55, 1.44, 0.73, 0.137, cream)
      }
      for (const s of [-1, 1]) {
        for (const a of [-1, 1]) B(cx + a * 1.443, 1.024, cz + s * 3.34, 0.04, 0.406, 0.04, silver)
        B(cx, 1.011, cz + s * 3.33, 2.93, 0.053, 0.14, metal)
        B(cx, 0.936, cz + s * 3.19, 2.92, 0.032, 0.49, cream)
        for (let j = -6; j <= 6; j++) {
          const h = 0.068 + 0.09 * Math.abs(Math.sin(j * 19))
          B(cx + 0.212 * j, 0.952 + h / 2, cz + s * 3.11, 0.137, h, 0.122, j % 2 ? '#b5915f' : ink)
        }
      }
      B(cx, 1.33, cz, 1.3, 0.85, 3.95, '#e9e3d6')
      B(cx, 1.89, cz, 1.31, 0.34, 2.47, '#836953')
      P(cx, 1.89, cz - 1.253, 1.28, 0.34, lightBox, pi)
      G(cx, 0.025, cz - 3.33, 5.1, 2.01, '#e7d8ba', 0, -half)
      for (let i = -2; i <= 2; i++)
        B(cx + i * 0.584, 1.19, cz - 3.509, 0.542, 0.031, 0.036, '#ffe7ad', 0, 0, 0, true)
    }
    const vending = local(x - 3.15, 0, 135.9, pi)
    vending.b(0, 1.36, 0, 3.6, 2.72, 1.68, '#acdfcf', true)
    vending.p(0, 1.24, 0.849, 3.21, 2.14, panels[5])
    vending.b(0, 1.31, 0.88, 0.69, 2.54, 0.18, '#a2dece', true)
    vending.b(0, 1.57, 1, 0.488, 0.7, 0.09, ink)
    for (let s of [-1, 1]) {
      const side = local(x - 3.15 + s * 1.8, 0, 135.9, s * half)
      side.p(0, 1.38, 0.012, 1.34, 2.03, panels[5])
      side.p(0, 2.56, 0.014, 1.59, 0.276, lettering('POP TOYS', '#a2dece', milk, 127))
      side.b(0, 0.12, 0.01, 1.68, 0.21, 0.04, steel)
    }
    vending.p(0, 2.516, 0.87, 2.67, 0.321, lettering('POP  TOYS', '#a2dece', milk, 108))
    const dir = local(x + 1.95, 0, 143, pi)
    dir.b(0, 1.17, 0, 1.13, 2.35, 0.39, ink)
    dir.p(0, 1.43, 0.205, 1.06, 1.8, panels[1])
    dir.p(0, 0.418, 0.211, 1.06, 0.34, lettering('EATON', cream, ink, 108))
    for (let z = 139; z < 158; z += 2.64)
      for (let i = -2; i <= 2; i++) discLight(x + 1.575 * i, 3.237, z, 0.087)
    for (let z of [141, 151, 156]) {
      for (const s of [-1, 1]) B(x + s * 3.96, 3.227, z, 0.037, 0.024, 3.7, ink)
      P(x, 3.231, z, 1.56, 0.38, vents, 0, 'white', half)
    }
    exitSign(local(x, 0, 158.94, pi))
    const directory = local(x, 0, 154.73, pi)
    for (let i = 0; i < 7; i++) {
      const id = i - 3
      directory.b(id * 0.53, 2.923, 0, 0.521, 0.4, 0.052, cream, true)
      directory.p(
        id * 0.53,
        2.954,
        0.032,
        0.49,
        0.12,
        lettering(['PVM', 'VIA', 'REM', 'MÉTRO', 'GARE', '1000', 'RÉSO'][i], cream, ink, 118),
      )
      directory.p(id * 0.53, 2.805, 0.032, 0.341, 0.11, lettering('↑', cream, ink, 148))
    }
    finish()
  }

  const motors = [],
    doors = []
  function escalator(l, x, d, rise, up = true, solid = false) {
    const { b, pos } = l,
      angle = Math.atan2(rise, d),
      run = Math.hypot(d, rise)
    const at = pos(x, 0, 0),
      P1 = pos(x, 0, 1),
      yaw = Math.atan2(P1[0] - at[0], P1[2] - at[2])
    b(x, rise * 0.5 - 0.19, -d * 0.5, 1.38, 0.37, run, '#353737', false, angle)
    const n = Math.ceil(rise / 0.192),
      ds = d / n,
      dh = rise / n
    const geo = new T.BoxGeometry(1.037, dh, ds + 0.007)
    const mat = new T.MeshBasicMaterial({ map: ribs, color: '#caccc9' })
    const line = new T.InstancedMesh(geo, mat, n + 2)
    line.position.set(...at)
    line.rotation.y = yaw
    line.frustumCulled = false
    const sample = new T.Matrix4()
    scene.add(line)
    motors.push((t, eye) => {
      line.visible = Math.hypot(at[0] - eye.x, at[2] - eye.z) < 55
      if (!line.visible) return
      const phase = (((((up ? 1 : -1) * t * 0.48) / ds) % 1) + 1) % 1
      for (let j = -1; j <= n; j++) {
        const step = j + phase
        sample.makeTranslation(0, Math.min(rise, Math.max(0, step * dh)) - 0.5 * dh + 0.028, -step * ds)
        line.setMatrixAt(j + 1, sample)
      }
      line.instanceMatrix.needsUpdate = true
    })
    for (const end of [0, 1]) {
      const y = rise * end,
        z = -d * end + (end ? -1 : 1) * 0.674
      b(x, y + 0.013, z, 1.32, 0.023, 1.35, silver)
      b(x, y + 0.032, z + (end ? 1 : -1) * 0.21, 1.054, 0.012, 0.052, '#f0be37', true)
      b(x, y + 0.044, z, 1.04, 0.025, 0.313, '#6e706f')
    }
    for (const side of [-1, 1]) {
      const u = x + side * 0.661
      b(u, 0.5 * rise + 0.156, -d * 0.5, 0.192, 0.415, run + 0.085, '#8b8e8d', false, angle)
      b(u - side * 0.126, 0.5 * rise + 0.028, -d * 0.5, 0.041, 0.035, run + 0.06, '#ffcb47', true, angle)
      if (solid) {
        b(u, rise * 0.5 + 0.592, -d / 2, 0.132, 0.741, run, '#adb2b4', false, angle)
        b(u, rise * 0.5 + 0.876, -d / 2, 0.152, 0.045, run, '#dad5d0', true, angle)
      } else {
        const pane = new T.PlaneGeometry(run, 0.725)
        pane.rotateY(-half)
        pane.rotateX(angle)
        add(pane, ...pos(u, 0.5 * rise + 0.62, -d * 0.5), 0, yaw, 0, '#b1dfde', glass, true, 2)
        for (let j = 0; j < 6; j++) b(u, (j * rise) / 6 + 0.51, (-j * d) / 6, 0.024, 0.811, 0.022, metal)
      }
      const a = pos(u, 0.963, 0),
        c = pos(u, rise + 0.963, -d)
      R(a, c, 0.049, ink)
      R(pos(u, 0.904, 0), pos(u, rise + 0.904, -d), 0.026, silver)
      for (const end of [0, 1]) {
        const z = -d * end,
          y = rise * end,
          v = end ? -1 : 1
        b(u, y + 0.18, z + 0.302 * v, 0.206, 0.377, 0.76, '#989a99')
        b(u, y + 0.035, z + 0.302 * v, 0.234, 0.067, 0.933, ink)
        b(u, y + 0.29, z + 0.68 * v, 0.139, 0.057, 0.034, up === !end ? '#60ef91' : '#f33826', true)
        R(pos(u, y + 0.963, z), pos(u, y + 0.963, z + v * 0.376), 0.048, ink)
        for (let i = 0; i < 12; i++) {
          const arc = (j) =>
            pos(
              u,
              y + 0.635 + 0.328 * Math.cos((pi * j) / 12),
              z + v * (0.376 + 0.328 * Math.sin((pi * j) / 12)),
            )
          R(arc(i), arc(i + 1), 0.048, ink)
        }
      }
    }
  }
  function flight(e) {
    const l = position(e, 0),
      { b, pos } = l,
      d = e.d,
      r = e.rise,
      main = r > 3
    const width = main ? 2.57 : 6.5,
      N = risers(e.kind, r)
    for (let j = 0; j < N; j++) {
      const u = (j + 0.5) / N,
        h = r * u
      b(0, h, -u * d, width, r / N, d / N + 0.009, j % 2 ? '#9b958b' : '#a9a39b')
      b(0, h + (0.5 * r) / N + 0.008, (-j * d) / N - 0.068, width, 0.012, 0.065, '#423f3a')
      b(0, h + (0.5 * r) / N + 0.008, (-j * d) / N - 0.019, width, 0.021, 0.023, metal, true)
    }
    for (let v of [-1, 1]) {
      const side = v * (main ? 1.214 : 1.19)
      const ps = (z, y) => pos(side, y, z)
      R(ps(0.52, 0.975), ps(0, 0.975), 0.031, silver)
      R(ps(0, 0.975), ps(-d, r + 0.975), 0.031, silver)
      R(ps(-d, r + 0.975), ps(-d - 0.52, r + 0.975), 0.031, silver)
      for (let n = 0; n <= (main ? 5 : 1); n++) {
        const u = n / (main ? 5 : 1)
        R(ps(-d * u, r * u), ps(-d * u, r * u + 0.97), 0.024, steel)
      }
      if (main) escalator(l, v * 2, d, r, v === 1)
    }
    const angle = Math.atan2(r, d)
    if (main) {
      for (const v of [-1, 1]) {
        b(v * 3.015, 0.21 + r * 0.5, -d / 2, 0.602, 0.631, e.length, '#3b3938', false, angle)
        b(v * 3.015, 0.539 + r * 0.5, -d / 2, 0.602, 0.044, e.length, steel, false, angle)
        b(v * 1.57, 3.2 + r / 2, -d / 2, 0.42, 0.07, e.length, '#fffcf7', true, angle)
        b(v * 1.87, 3.105 + r / 2, -d / 2, 0.19, 0.27, e.length, cream, true, angle)
      }
      b(0, 3.111 + r / 2, -d / 2, 2.78, 0.13, e.length, '#c8c5c0', true, angle)
    }
  }
  // Hinged doors open in the direction of travel and close again when clear.
  function vestibule(e, p = doorCenter) {
    const station = e.kind === 'hotel',
      trim = station ? silver : ink,
      yaw = direction(e)
    const l = local(p.x, p.y, p.z, yaw)
    for (const side of [-1, 1]) {
      l.b(side * 2.713, 1.338, 0, 1.19, 2.676, 0.081, trim)
      l.p(side * 2.713, 1.416, 0.048, 1.04, 2.2, reflected, 'white', 2)
      l.b(side * 1.161, 1.314, 0, 0.122, 2.63, 0.16, trim)
      for (const i of [1.714]) {
        l.b(i * side, 1.31, 0, 1.006, 2.62, 0.054, trim)
        l.p(i * side, 1.38, 0.031, 0.847, 2.15, station ? glass : granite)
        l.p(i * side, 1.32, 0.037, 0.827, 2.16, reflected, 'white', 2)
        l.b(i * side, 1.067, 0.108, 0.74, 0.065, 0.088, metal)
      }
      const hinge = new T.Group()
      hinge.position.set(...l.pos(side * 1.108, 0, 0))
      function part(x, y, z, w, h, d, c, trans = false) {
        const mat = new T.MeshBasicMaterial({
          color: c,
          transparent: trans,
          opacity: trans ? 0.195 : 1,
          depthWrite: !trans,
        })
        const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), mat)
        mesh.position.set(x * -side, y, z)
        hinge.add(mesh)
        return mesh
      }
      part(0.55, 1.29, 0, 1.1, 2.58, 0.029, '#9eb9bf', true)
      for (let dx of [0.05, 1.047]) part(dx, 1.29, 0, 0.083, 2.58, 0.099, trim)
      part(0.55, 0.136, 0, 1.1, 0.263, 0.09, trim)
      part(0.55, 2.518, 0, 1.1, 0.128, 0.09, trim)
      for (let v of [-1, 1]) {
        if (station) part(0.55, 1.045, 0.13 * v, 0.93, 0.043, 0.056, silver)
        else part(0.946, 1.11, 0.07 * v, 0.123, 0.62, 0.046, silver)
        if (!station) part(0.946, 1.116, 0.124 * v, 0.034, 0.331, 0.067, '#ddd9d3')
        part(0.55, 1.683, 0.03 * v, 0.5, 0.094, 0.022, 'white').material.map = lettering(
          'POUSSEZ  /  PUSH',
          ink,
          milk,
          81,
        )
      }
      scene.add(hinge)
      doors.push({ p, e, side, yaw, hinge, facing: 1, open: 0 })
    }
    if (station) {
      l.b(0, 3.075, 0, 6.35, 1.01, 0.158, ink)
      l.p(0, 2.92, 0.088, 3.8, 0.55, lettering('Gare Centrale     ↑', ink, milk, 84))
      P(p.x, p.y + 2.94, p.z + 0.088, 3.68, 0.54, lettering('nouveau centre   •   PVM', ink, milk, 70))
      l.b(0, 0.01, 0, 6.2, 0.02, 0.2, metal)
      return
    }
    l.b(0, 2.916, 0, 6.6, 0.676, 0.162, ink)
    l.p(0, 2.875, 0.086, 3.48, 0.473, lettering('Place Ville Marie   ↑', ink, milk, 74))
    P(p.x - e.ux * -0.086, p.y + 2.875, p.z - e.uz * -0.086, 3.52, 0.46, back, yaw + pi)
    l.b(0, 0.01, 0, 6.6, 0.024, 0.24, steel)
  }
  function ceiling(e) {
    const k = e.kind,
      h = roof(e),
      l = position(e, 0),
      { b, pos } = l,
      d = e.d,
      W = e.width
    if (k === 'shop' || k === 'eaton') return
    if (e.rise) {
      flight(e)
      return
    }
    if (k === 'pvm') {
      for (let i = 0.72; i < d - 0.25; i += 1.12) {
        if (d > 21 && Math.min(Math.abs(i - 5.68), Math.abs(i - d + 4.32)) < 1.1) continue
        b(0, h - 0.103, -i, 3.16, 0.22, 0.368, '#171517')
      }
      for (let i = 1.02; i < d; i += 2.4)
        for (let sign of [-1, 1]) {
          discLight(...pos(sign * 2.63, h - 0.012, -i), 0.047)
          b(sign * 3.36, h - 0.022, -i, 0.038, 0.025, 2.42, ink)
        }
      if (d > 21) {
        for (const t of [5.68, d - 4.32]) {
          const t1 = position(e, t)
          t1.b(0, h - 0.43, 0, 7.63, 0.47, 0.084, ink)
          for (const x of [-2.7, 2.7]) t1.b(x, h - 0.1, 0, 0.033, 0.25, 0.037, ink)
          t1.p(
            0,
            h - 0.43,
            0.048,
            3.58,
            0.433,
            lettering(
              e.a.z < 310
                ? 'Gare Centrale    •    Bonaventure   →'
                : e.a.z === 310 && e.ux < -0.9
                  ? t > 10
                    ? '←   Gare Centrale    •    Le Cathcart'
                    : '↑   Gare Centrale    •    Le Cathcart'
                  : t > 10
                    ? 'Gare Centrale    •    Bonaventure   →'
                    : '↑   Gare Centrale    •    Bonaventure',
              ink,
              milk,
              60,
            ),
          )
          t1.p(-2.61, h - 0.43, 0.048, 1.62, 0.399, lettering('←  Sortie', ink, cream, 77))
          t1.p(
            2.61,
            h - 0.43,
            0.048,
            1.62,
            0.399,
            lettering(e.a.z < 310 ? 'MAC   →' : '↑   MAC', ink, cream, 104),
          )
          P(...t1.pos(0, h - 0.43, -0.048), 3.48, 0.418, back, direction(e) + pi)
        }
        const seal = art('mac roundel', 256, 256, (g) => {
          g.disc(128, 128, 127, '#171616')
          g.type('↑', 128, 72, 60, milk)
          g.type('MAC', 128, 150, 66, milk, 'center', '700 @ Arial')
          g.type('MONTRÉAL', 128, 198, 14, milk)
        })
        for (let i = 6; i < d - 2; i += 13)
          P(...pos(0.084, 0.017, -i), 0.661, 0.661, seal, direction(e), 'white', -half, 0, 2)
      }
      return
    }
    if (!retail(e)) {
      for (let side of [-1, 1]) {
        b(side * 2.959, h - 0.038, -d / 2, 0.624, 0.068, d + 0.031, '#fffef5', true)
        for (let i = 0.96; i < d; i += 2.95)
          G(...pos(side * 2.94, h - 0.112, -i), 2.55, 5.86, '#99917f', direction(e), half)
      }
      if (e.a.z > 240 && e.a.z < 245) vestibule(e)
      if (e.b.z === 264) {
        b(0, 2.959, -3.81, 6.61, 0.816, 0.18, '#16191a')
        l.p(0, 2.86, -3.712, 3.77, 0.57, lettering('Place Ville Marie', ink, milk, 87))
      }
      if (e.a.z === 271) {
        const q = point(e, 2.44)
        b(0, 2.908, -2.44, W, 0.714, 0.17, ink)
        P(
          q.x,
          q.y + 2.844,
          q.z + 0.098,
          4.65,
          0.594,
          lettering('Centre Eaton de Montréal', ink, milk, 72),
          direction(e) + pi,
        )
        l.p(0, 2.874, -2.343, 2.41, 0.52, lettering('GALERIE  PVM', ink, milk, 102))
      }
      return
    }
    // The 1253 passage has warm perimeter downlights and deeper luminous wells.
    for (let sign of [-1, 1]) {
      b(sign * 2.47, h - 0.106, -d / 2, 1.81, 0.21, d, '#ece7de', true)
      b(sign * 1.68, h - 0.068, -d / 2, 0.213, 0.125, d, '#fff4da', true)
      for (let t = 1; t < d; t += 1.62) {
        discLight(...pos(sign * 2.467, h - 0.246, -t), 0.075)
        G(...pos(sign * 1.71, h - 0.187, -t), 1.94, 4.83, '#bcab8b', direction(e), half)
      }
    }
    for (let t = 1; t < d; t += 6.42) b(0, h - 0.118, -t, W, 0.239, 0.6, '#ebe8df', true)
    if (d > 20) {
      for (let t = 4; t < d - 4; t += 9.31) {
        l.b(2.965, h - 0.237, -t, 0.268, 0.037, 0.07, ink)
        l.b(0.201, h - 0.061, -t, 0.112, 0.072, 0.116, cream)
        l.b(0.201, h - 0.114, -t, 0.046, 0.077, 0.048, ink)
      }
    }
  }
  function build() {
    eaton()
    // Backlit display pillars and low seating outside the north bank frontage.
    for (const { x, z } of pvmSeats) {
      const y = edges.find((e) => e.kind === 'pvm').a.y
      const l = local(x, y, z, pi)
      l.b(0, 1.65, 0, 0.924, 3.31, 0.361, '#272622')
      const poster = art('pvmPoster' + z, 360, 782, (g) => {
        g.rectFill(z < 290 ? '#06719c' : '#932b29')
        g.type('GALERIE', 180, 87, 42, cream, 'center', '500 @ Arial')
        g.type('PVM', 180, 187, 115, warm, 'center', 'bold @ Georgia')
        g.drawImage(panels[z < 290 ? 3 : 7].image, 210, 0, 222, 320, 0, 285, 360, 424)
        g.type('PLACE VILLE MARIE', 180, 746, 22, cream)
      })
      l.p(0, 1.645, 0.188, 0.848, 1.92, poster)
      P(x, y + 1.645, z + 0.188, 0.848, 1.92, poster)
      l.g(0, 1.794, 0.204, 2.7, 3.9, '#4e646a')
      l.b(0, 0.118, 0, 0.995, 0.236, 0.492, silver)
      l.b(0, 0.19, 2.27, 0.55, 0.38, 3.14, '#21242a')
      l.b(0, 0.425, 2.27, 0.684, 0.119, 3.298, '#3e424b')
      for (let i = 0; i < 4; i++) l.b(0, 0.49, 0.996 + i * 0.843, 0.646, 0.042, 0.812, '#303741')
      S(x, y, z - 1.5, 2.18, 6.71, 0.88)
    }
    for (const v of arcadePosts) twoToneColumn(v.x, v.y, v.z, 0.287, 3.36)
    const td = edges.find((e) => e.kind === 'passage' && e.rise > 0 && e.rise < 1.5)
    if (td) {
      const l = position(td, 0)
      l.b(-2.786, 1.48, 1.28, 0.914, 2.96, 0.821, '#efede7')
      l.b(-2.786, 0.441, 1.283, 0.932, 0.88, 0.84, '#dfde31', true)
      l.b(-2.786, 1.927, 1.725, 0.749, 1.243, 0.087, ink)
      l.p(-2.786, 2.074, 1.77, 0.591, 0.542, lettering('TD', '#0e9446', milk, 144))
      l.p(-2.786, 1.525, 1.77, 0.471, 0.129, lettering('GAB', ink, milk, 124))
      const rear = position(td, -1.28)
      rear.b(-2.786, 1.574, -0.422, 0.774, 1.833, 0.058, ink)
      rear.b(-2.786, 1.547, -0.469, 0.515, 0.347, 0.045, '#63948b', true)
      rear.b(-2.786, 1.302, -0.528, 0.557, 0.072, 0.174, steel)
      rear.b(-2.786, 1.044, -0.481, 0.392, 0.061, 0.048, '#2b3434')
      P(
        ...rear.pos(-2.786, 2.122, -0.466),
        0.551,
        0.483,
        lettering('TD', '#0e9446', milk, 144),
        direction(td) + pi,
      )
    }
    finish()
  }

  function animate(t, eye) {
    for (const step of motors) step(t, eye)
    for (const data of doors) {
      const { hinge, p, e, side, yaw } = data
      const ahead = (p.x - eye.x) * e.ux + (p.z - eye.z) * e.uz
      const dist = len(p, eye)
      if (dist > 6.8 || data.open < 0.02) data.facing = ahead < 0 ? -1 : 1
      const v = Math.min(1, Math.max(0, (6.5 - dist) / 3.0))
      data.open = v * v * (3 - 2 * v)
      hinge.rotation.y = yaw - data.facing * side * data.open * 1.52
    }
  }
  return { wall, ceiling, build, animate, flight, vestibule, glass, escalator, doors }
}
