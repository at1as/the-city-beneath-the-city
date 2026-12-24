import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
import { stage, half as q } from './engine.js'
import { texture, paint, grain } from '../art.js'
import { door } from './network.js'
import {
  bearing as a,
  streetPoint,
  plazaTrees,
  alleyTrees,
  cornerBins,
  westSeats,
  lamps,
  boards,
  benches,
  rails,
  racks,
  flowerTubs,
} from './streetPlan.js'
import { streetLight } from './streetLight.js'

const pi = Math.PI,
  black = '#25242b',
  cream = '#eee8dc',
  metal = '#919491',
  brick = '#a26048',
  red = '#a73234',
  gold = '#fbd18b'
const base = door.y
const frontages = [
  // u0, u1, storefront, fascia, ink, masonry, floors, detail
  [-0.4, 5.8, 'GALERIE DE CHINE', '#efe9d9', '#344a75', '#c99169', 2, 'blade'],
  [5.8, 11.9, 'SUMO    •    RAMEN', '#202128', '#fff2d6', '#924f3b', 3, 'canopy'],
  [11.9, 17.3, 'Yi Fang    一芳  THÉ AUX FRUITS', '#222533', '#fff9e5', '#a6604e', 3, 'tea'],
  [17.3, 23.4, '中華食品     •    ÉPICERIE', '#983630', '#ffdd71', '#898989', 2, 'blade'],
  [23.4, 28.6, 'La Boîte au Thé', '#242424', '#ece2bd', '#60574d', 2, 'tea'],
  [28.6, 35.5, 'Miss KiKo', '#f4f1e9', '#b3834a', '#b06c55', 3, 'bakery'],
  [35.5, 43.8, 'Restaurant   Ethan      海 鮮 酒 家', '#fffcf4', '#a1292c', '#bd6146', 2, 'bay'],
  [43.8, 45.34, '', black, cream, '#65605d', 1, 'alley'],
  [45.34, 52.9, 'VIETNAM    越 南 館', '#fbf3e2', '#943b28', '#b98065', 3, 'blade'],
  [52.9, 59.51, 'BOUTIQUE   •   CADEAUX', '#a52c39', cream, '#a77356', 3, 'canopy'],
  [59.51, 65.94, '＃ TEASHOP', black, cream, '#c28973', 2, 'tea'],
  [65.94, 72.66, 'Bonbons à la Barbe de Dragon', '#613731', cream, '#c28973', 2, 'canopy'],
  [72.66, 80.32, '小肥羊    Fondue Chinoise', '#fff6da', '#963a25', '#dfdacf', 3, 'blade'],
]
const north = [
  [6.91, 17.2, 'Pâtisserie Harmonie    麵包西餅', '#48403d', cream, '#aa694e', 4, 'bakery'],
  [17.2, 24.7, 'BOULANGERIE', '#862a38', cream, '#914f35', 3, 'canopy'],
  [24.7, 29.85, '101', '#efe4d4', '#852f23', '#814830', 4, 'bay'],
  [29.85, 35.82, 'L2    •    THÉ AUX PERLES', '#ba2f49', cream, '#b57962', 2, 'tea'],
  [35.82, 39.28, 'MARCHÉ', '#b9372a', cream, '#b46d51', 2, 'produce'],
  [
    39.28,
    63.3,
    'RESTAURANT   JADE    •    BUFFET     玉 滿 堂',
    '#df802c',
    '#fff1d5',
    '#bc6466',
    2,
    'jade',
  ],
  [63.3, 70.1, '書亦   SHUYI    •    THÉ AUX PERLES', '#f0e7dc', '#4b3937', '#b68663', 2, 'tea'],
  [70.1, 76.9, 'Chez Chili     四川菜', '#552d20', '#ff8e60', '#a0785e', 2, 'blade'],
  [76.9, 80.46, 'Dumplings', black, '#f5cc65', '#9c7358', 2, 'canopy'],
]
export async function street(scene, art, stock, glazing, pause) {
  const block = new T.Group()
  scene.add(block)
  const { box: B, pole: C, plane: P, rod: R, shade: S, add, finish } = stage(block)
  let seed = 15209
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  function frame(x, z, ry) {
    const s = Math.sin(ry),
      c = Math.cos(ry)
    const pos = (u, y, v) => [x + u * c + v * s, base + y, z - u * s + v * c]
    const b = (u, y, v, w, h, d, color, rx = 0) => B(...pos(u, y, v), w, h, d, color, ry, rx, 0, true)
    const p = (u, y, v, w, h, map, color = 'white', repeat = 0, angle = 0, mode = 0) =>
      P(...pos(u, y, v), w, h, map, ry, color, angle, repeat, mode)
    const rail = (u, y, v, U, Y, V, r, color) => R(pos(u, y, v), pos(U, Y, V), r, color)
    return { pos, b, p, rail, ry }
  }
  const lane = (u, v = 0, angle = 0) => {
    const { x, z } = streetPoint(u, v)
    return frame(x, z, a + angle)
  }
  function pattern(nx, ny, amount, offset = false) {
    return texture(
      paint(768, 768, (g) => {
        g.rectFill(offset ? '#cabca8' : '#807e7b')
        const w = 768 / nx,
          h = 768 / ny
        for (let j = 0; j < ny; j++)
          for (let i = -1; i < nx; i++) {
            const t = (i + (offset && j % 2 ? 0.5 : 0)) * w,
              l = j * h
            const k = Math.round(248 - rnd() * amount)
            g.rectFill(
              'rgb(' + k + ',' + (k - 4) + ',' + (k - 7) + ')',
              t + 0.76,
              l + 0.96,
              w - 1.43,
              h - 1.8,
            )
            g.rectFill('#ffffff52', t + 1, l + 1, w - 2, 1.42)
            if (offset)
              for (let n = 0; n < 6; n++)
                g.rectFill('#653d282a', t + w * rnd(), l + h * rnd(), 1 + rnd() * 5, 1.2)
          }
        grain(g, offset ? 37 : 47)
      }),
      true,
    )
  }
  const wall = pattern(12, 32, 50, true),
    pavers = pattern(12, 8, 22),
    tiles = pattern(12, 19, 29, true)
  const cibcBrick = texture(
    paint(512, 512, (g) => {
      g.rectFill('#786a5e')
      const rows = 24,
        cols = 8,
        rh = 512 / rows,
        cw = 512 / cols
      const tones = ['#9d5c45', '#a96851', '#8e513c', '#b17258', '#965843', '#854c39']
      for (let r = 0; r < rows; r++) {
        const shift = (r % 2) * cw * 0.5
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + shift,
            y = r * rh
          const col = tones[(r * 7 + c * 11 + 64) % tones.length]
          g.rectFill(col, x + 2, y + 2, cw - 4, rh - 3.6)
          g.rectFill('#ffffff22', x + 2, y + 2, cw - 4, 2)
          g.rectFill('#29150d2a', x + 2, y + rh - 3.2, cw - 4, 2)
        }
      }
      const weather = g.createLinearGradient(0, 0, 0, 512)
      weather.addColorStop(0, '#1e161224')
      weather.addColorStop(0.15, '#00000000')
      weather.addColorStop(0.84, '#00000000')
      weather.addColorStop(1, '#221a153a')
      g.rectFill(weather)
      grain(g, 24)
    }),
    true,
  )
  const concrete = pattern(4, 4, 17)
  const asphalt = texture(
    paint(512, 512, (g) => {
      g.rectFill('#676569')
      grain(g, 58)
    }),
    true,
  )
  const pane = art('city reflections', 384, 512, (g) => {
    const grad = g.createLinearGradient(0, 0, 60, 512)
    grad.addColorStop(0, '#243139')
    grad.addColorStop(0.54, '#61737c')
    grad.addColorStop(0.55, '#39414a')
    grad.addColorStop(1, '#494344')
    g.rectFill(grad)
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 5; i++) {
        g.rectFill('#27212154', i * 79, 298 + 114 * j, 53, 74)
        g.rectFill('#ffffff2a', i * 79 + 4, 303 + 114 * j, 24, 66)
      }
    g.rectFill('#e3cbb726', 6, 0, 96, 512)
    g.rectFill('#d3d3ce39', 234, 0, 76, 512)
    grain(g, 11)
  })
  function sign(word, bg, ink = cream, style = '600 @ Arial', size = 70) {
    return art('rue' + word + bg + ink + size, 768, 120, (g) => {
      g.rectFill(bg)
      g.type(word, 384, 63, size, ink, 'center', style, 728)
      grain(g, 6)
    })
  }
  function menuCard(variant = 0) {
    const v = variant % 4
    return art('menu board ' + v, 300, 490, (g) => {
      if (v === 1) {
        // Bubble tea / fruit tea dark slate board
        g.rectFill('#1f2329')
        g.rectFill('#c48f48', 6, 6, 288, 52)
        g.type('茶 飲  •  THÉ', 150, 33, 25, '#1b1815')
        const drinks = ['Taro', 'Matcha', 'Mangue', 'Perles', 'Litchi', 'Oolong']
        const cols = ['#a885b8', '#7c9f62', '#eba944', '#c99762', '#e49ea6', '#b87643']
        for (let i = 0; i < 6; i++) {
          const x = 77 + (i % 2) * 145,
            y = 122 + 136 * Math.floor(i / 2)
          g.rectFill('#f6efe2', x - 31, y - 42, 62, 82)
          g.rectFill(cols[i], x - 28, y - 34, 56, 70)
          g.rectFill('#3a2722', x - 4, y - 62, 8, 50)
          for (let k = 0; k < 10; k++) g.disc(x - 18 + (k % 5) * 9, y + 20 + Math.floor(k / 5) * 9, 4, '#2c1e1a')
          g.type(drinks[i], x, y + 58, 16, cream)
        }
      } else if (v === 2) {
        // Ramen / Sichuan red-and-gold specialty board
        g.rectFill('#261b1a')
        g.rectFill('#a62a24', 6, 6, 288, 56)
        g.type('招 牌  •  SPÉCIAUX', 150, 35, 24, '#ffe9b8')
        const dishes = ['Tonkotsu', 'Dan Dan', 'Bœuf épicé', 'Phở Bò', 'Mapo Tofu', 'Gyoza']
        for (let i = 0; i < 6; i++) {
          const y = 84 + i * 64
          g.rectFill(i % 2 ? '#362623' : '#2d201e', 12, y, 276, 56)
          g.disc(46, y + 28, 20, '#d8c9b0')
          g.disc(46, y + 28, 16, i % 2 ? '#c45828' : '#d69c4e')
          g.type(dishes[i], 82, y + 28, 18, cream, 'left')
          g.type((13 + (i % 4)) + '.95', 274, y + 28, 16, '#ffd27d', 'right')
        }
      } else if (v === 3) {
        // Bakery / Dim Sum warm kraft menu
        g.rectFill('#efe2cb')
        g.rectFill('#5a392b', 6, 6, 288, 54)
        g.type('點 心  •  FRAIS DU JOUR', 150, 34, 21, '#fff3db')
        const bakes = ['Brioche coco', 'Tarte œuf', 'Porc BBQ', 'Har Gow', 'Siu Mai', 'Gâteau taro']
        for (let i = 0; i < 6; i++) {
          const x = 77 + (i % 2) * 145,
            y = 122 + 136 * Math.floor(i / 2)
          g.rectFill('#fff8ec', x - 54, y - 48, 108, 96)
          g.disc(x, y - 4, 34, ['#e6a44c', '#f3c95b', '#c67c3e', '#f2e8d5', '#e4b358', '#bfa0c8'][i])
          g.type(bakes[i], x, y + 60, 15, '#3b2922')
        }
      } else {
        g.rectFill('#f3e3c9')
        g.rectFill('#8f2e20', 6, 6, 288, 53)
        g.type('餐 牌    MENU', 150, 34, 27)
        for (let i = 0; i < 6; i++) {
          const x = 77 + (i % 2) * 145,
            y = 121 + 139 * Math.floor(i / 2)
          g.disc(x, y, 51, '#46352b')
          g.disc(x, y, 47, 'white')
          g.disc(x, y, 41, '#d4a05c')
          for (let j = 0; j < 70; j++) {
            const r = 32 * Math.sqrt(rnd()),
              t = rnd() * 6.28
            g.disc(
              x + Math.sin(t) * r,
              y + Math.cos(t) * r,
              2 + 6 * rnd(),
              ['#9c371d', '#d2a858', '#537130', '#f0d694', '#7f3e1d'][j % 5],
            )
          }
          g.type(['Raviolis', 'Ramen', 'Riz frit', 'Nouilles', 'Poulet', 'Dim sum'][i], x, y + 62, 16, black)
        }
      }
      grain(g, 11)
    })
  }
  const menu = menuCard(0)
  function windows(l, u, y, w, h, trim = cream) {
    l.b(u, y, -0.027, w + 0.183, h + 0.156, 0.133, '#372e29')
    l.p(u, y, 0.049, w, h, pane, rnd() > 0.5 ? '#e6e2da' : '#bbbbb8')
    l.b(u, y - h * 0.5 - 0.05, 0.084, w + 0.29, 0.138, 0.351, trim)
    l.b(u, y + h * 0.295, 0.094, w, 0.068, 0.083, trim)
    for (let s of [-1, 1]) l.b(u + w * 0.48 * s, y, 0.084, 0.057, h, 0.094, trim)
    if (w > 1.51) l.b(u - 0.128, y, 0.085, 0.061, h, 0.081, trim)
  }
  function blockFace(l, w, h, d, color, finish = wall) {
    l.b(0, h / 2, -d / 2 - 0.148, w, h, d, color)
    l.p(0, h / 2, -0.139, w, h, finish, color, finish === wall ? 2.87 : 5.2)
    l.b(0, h - 0.092, 0.018, w + 0.06, 0.219, 0.464, '#494445')
    l.b(0, h - 0.36, -0.03, w, 0.109, 0.298, color)
  }
  function blade(l, u, name, bg, col) {
    // The tall projecting sign in the 2022 crossing panorama is a bookstore.
    if (name.startsWith('GALERIE')) {
      const bookstore = art('books 82', 272, 920, (g) => {
        g.rectFill('#18243f')
        g.rectFill('#f8f5e9', 8, 8, 256, 904)
        g.rectFill('#204481', 14, 114, 244, 679)
        g.type('GALERIE', 136, 40, 38, '#131622', 'center', 'bold @ Arial', 231)
        g.type('DE CHINE', 136, 86, 39, '#131622', 'center', 'bold @ Arial', 231)
        Array.from('中國書店').forEach((v, i) => g.type(v, 136, 209 + i * 161, 144, cream))
        g.type('82', 136, 852, 71, black)
        grain(g, 14)
      })
      for (const h of [3.77, 6.89]) l.rail(u, h, -0.1, u, h, 1.38, 0.029, black)
      l.b(u, 5.346, 0.892, 0.193, 3.372, 1.058, black)
      for (const d of [-1, 1])
        P(...l.pos(u + 0.098 * d, 5.346, 0.892), 1.01, 3.322, bookstore, l.ry + q * d)
      return
    }
    for (let y of [4.18, 5.93]) l.rail(u, y, -0.13, u, y, 1.161, 0.028, black)
    l.b(u, 5.04, 0.766, 0.214, 2.029, 1.006, black)
    const map = art('blade ' + name, 228, 512, (g) => {
      g.rectFill(bg)
      g.type(name.slice(0, 13), 114, 49, 33, col, 'center', 'bold @ Arial', 207)
      const vertical = name.includes('VIET') ? '越南館' : name.includes('Chili') ? '四川菜' : '美食坊'
      for (let j = 0; j < vertical.length; j++) g.type(vertical[j], 114, 126 + 92 * j, 79, col)
      grain(g, 9)
    })
    for (let i of [-1, 1]) P(...l.pos(u + i * 0.115, 5.04, 0.766), 0.945, 1.975, map, l.ry + i * q)
  }
  // Window backdrops sit behind the modeled glass, counters, lights and door frames.
  function display(kind, variant) {
    return art('shop window ' + kind + variant, 320, 512, (g) => {
      const sky = g.createLinearGradient(0, 0, 0, 512)
      sky.addColorStop(0, '#312526')
      sky.addColorStop(0.52, kind === 'bakery' ? '#a87248' : '#71402a')
      sky.addColorStop(1, '#39241b')
      g.rectFill(sky)
      for (let i = 0; i < 4; i++) {
        const x = 29 + i * 81
        g.rectFill('#221d1c83', x, 52, 55, 284)
        g.rectFill('#ffc67864', x + 3, 66, 4, 262)
        g.disc(x + 23, 93 + variant * 10, 12, '#f8bf6e33')
        g.disc(x + 23, 93 + variant * 10, 5, '#fff2ad')
      }
      if (kind === 'bakery') {
        for (let row = 0; row < 3; row++) {
          const y = 310 + row * 58
          g.rectFill('#ffe9b7', 0, y - 47, 320, 5)
          g.rectFill('#fbc78957', 0, y - 42, 320, 39)
          g.rectFill('#66402b', 0, y, 320, 10)
          for (let j = 0; j < 6; j++) {
            const x = 26 + 54 * j
            for (let t = 0; t < 2; t++) {
              const cy = y - 21 + t * 8
              g.disc(x + t * 4, cy, 18, '#9f4c20')
              g.disc(
                x + t * 4 - 2,
                cy - 3,
                16,
                ['#e59539', '#fac674', '#b57641', '#e6af6d'][(variant + row + Math.floor(j / 3)) % 4],
              )
              for (let k = 0; k < 6; k++)
                g.disc(x + 17 * rnd() - 7, cy - 15 + rnd() * 12, 1.7, '#fff5ba')
            }
            g.rectFill('#fffad6', x - 13, y - 4, 27, 11)
            g.rectFill('#694935', x - 9, y, 16, 2)
          }
        }
      } else if (kind === 'tea') {
        g.rectFill('#f1dca9', 18, 136, 284, 215)
        g.type('茶   •   THÉ', 160, 172, 27, '#503733')
        for (let j = 0; j < 3; j++) {
          const x = 71 + j * 87
          g.rectFill('#453434', x - 4, 199, 9, 87)
          g.rectFill('#fff7e9', x - 33, 222, 66, 97)
          g.rectFill(['#bb8042', '#edbc61', '#83a865'][(j + variant) % 3], x - 30, 229, 60, 86)
          for (let k = 0; k < 17; k++) g.disc(x - 23 + 46 * rnd(), 292 + 18 * rnd(), 4.5, '#4a3228')
          g.rectFill('#fff1cc', x - 36, 218, 72, 7)
          g.type('茶', x, 260, 26, '#fcfaec')
        }
      } else if (kind === 'roast') {
        // Warm Cantonese BBQ window: hanging glazed roast ducks & pork strips over steel counter.
        g.rectFill('#5a3322', 0, 80, 320, 260)
        g.rectFill('#fff1c7', 0, 96, 320, 6)
        g.rectFill('#8d8d8a', 0, 112, 320, 7)
        for (let j = 0; j < 5; j++) {
          const x = 34 + j * 62
          g.line(x, 118, x, 148, '#c6c6c2', 3)
          g.disc(x, 198, 22, j % 2 ? '#9f3d1c' : '#b84f22')
          g.disc(x, 232, 24, j % 2 ? '#8f3116' : '#a8441e')
          g.disc(x - 6, 212, 6, '#f6b86855')
        }
        g.rectFill('#b9bbb8', 0, 328, 320, 14)
        g.rectFill('#633b2a', 0, 342, 320, 170)
      } else if (kind === 'candy') {
        // Dragon-beard candy counter & pastel gift boxes.
        g.rectFill('#f2e6d0', 14, 108, 292, 230)
        g.rectFill('#8e362e', 14, 108, 292, 42)
        g.type('龍 鬚 糖  •  CONFISERIE', 160, 130, 19, '#ffe9bd')
        for (let row = 0; row < 3; row++) {
          const y = 176 + row * 54
          g.rectFill('#a27751', 18, y + 36, 284, 7)
          for (let j = 0; j < 5; j++) {
            const x = 32 + j * 56
            g.rectFill(['#d65b4c', '#e6b85c', '#5b8a7d', '#c77a8a', '#f7f1e3'][(j + row) % 5], x, y, 42, 34)
            g.rectFill('#fff6dc', x + 8, y + 10, 26, 12)
          }
        }
      } else if (kind === 'gifts') {
        // Chinatown bookstore / souvenir shop with red lanterns and porcelain shelves.
        g.rectFill('#382422')
        for (let j = 0; j < 4; j++) {
          const x = 44 + j * 78
          g.line(x, 20, x, 82, '#1e1918', 2)
          g.disc(x, 106, 24, '#c9342c')
          g.rectFill('#efc05c', x - 12, 82, 24, 6)
          g.rectFill('#efc05c', x - 12, 126, 24, 6)
        }
        for (let row = 0; row < 3; row++) {
          const y = 210 + row * 72
          g.rectFill('#6a4833', 12, y + 48, 296, 8)
          for (let j = 0; j < 6; j++) {
            const x = 24 + j * 46
            g.rectFill(['#e7d8be', '#2e557d', '#b83c32', '#d7a84f', '#f4f0e6', '#3d695a'][(j + row) % 6], x, y + 8, 32, 40)
          }
        }
      } else {
        g.rectFill('#3d2522', 0, 293, 320, 125)
        for (let j = 0; j < 4; j++) {
          const x = 32 + 86 * j
          g.rectFill(variant % 2 ? '#1e3a52' : '#9c2823', x - 22, 146, 44, 110)
          g.type(variant % 2 ? '麵' : '福', x, 198, 29, '#fbd581')
          g.disc(x, 309, 29, '#271e1e')
          g.rectFill('#291d1c', x - 29, 307, 58, 88)
        }
        g.rectFill('#d6b087', 0, 365, 320, 22)
        for (let j = 0; j < 4; j++) {
          g.disc(42 + j * 79, 359, 14, '#e6d4bd')
        }
        g.rectFill('#804131', 0, 369, 320, 14)
      }
      grain(g, 15)
    })
  }
  function storefront(side, [start, end, name, shade, ink, color, levels, detail]) {
    const w = end - start,
      h = 4.12 + 3.13 * (levels - 1),
      northSide = side < 0
    const jade = detail === 'jade',
      harmonie = name.startsWith('Pâtisserie'),
      bakery = detail === 'bakery',
      canopy = detail === 'canopy' || jade
    const l = lane((end + start) / 2, side * (4.67 + (jade ? 0.19 : 0)), northSide ? 0 : pi)
    const { p, b, pos } = l
    if (detail === 'alley') {
      b(0, 3, -5, w, 7, 1, black)
      return
    }
    blockFace(l, w, h, 9.6, color)
    b(0, 3.902, 0.06, w, 0.142, 0.424, color)
    const panes = Math.max(1, Math.round(w / 2.93))
    for (let i = 0; i < levels - 1; i++) {
      for (let j = 0; j < panes; j++) {
        const u = ((j + 0.5) * w) / panes - w / 2,
          y = 5.375 + 3.126 * i,
          W = (w / panes) * 0.58
        if (detail === 'bay' || (name.startsWith('Pâtisserie') && j % 2 === 0)) {
          b(u, y, 0.184, W + 0.54, 2.372, 0.633, '#463f38')
          p(u, y, 0.515, W + 0.328, 2.11, pane)
          for (let k of [-0.29, 0, 0.29]) b(u + k * W, y, 0.538, 0.075, 2.226, 0.143, black)
          b(u, y + 1.117, 0.216, W + 0.747, 0.235, 0.957, black)
        } else windows(l, u, y, W, jade ? 2.294 : 1.78, i % 3 ? cream : '#514a43')
      }
    }
    // Recessed entrance between deep window bays. Screens and shelves sit behind the glass.
    b(0, 1.664, -0.049, w - 0.073, 3.359, 0.178, '#28252a')
    const n = Math.max(2, Math.round(w / 1.42))
    const width = (w - 0.39) / n
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5 - n / 2) * width
      const isDoor = j === (northSide ? 1 : n - 1) || (jade && j % 7 === 4)
      if (!harmonie) b(u, 1.502, 0.219, width, 0.099, 0.36, black)
      b(u, 2.833, 0.24, width, 0.23, 0.43, '#241e1d')
      const depth = isDoor ? 0.117 : 0.452
      if (!isDoor) {
        const winKind = bakery
          ? 'bakery'
          : detail === 'tea'
            ? 'tea'
            : name.includes('Ethan')
              ? 'roast'
              : name.includes('Dragon')
                ? 'candy'
                : name.startsWith('GALERIE') || name.includes('CADEAUX')
                  ? 'gifts'
                  : 'restaurant'
        p(
          u,
          1.431,
          0.057,
          width - 0.035,
          2.32,
          detail === 'produce' || name.includes('ÉPICERIE')
            ? stock(j % 5)
            : display(winKind, (j + Math.round(start)) % 3),
          bakery ? '#fff2de' : jade ? '#cea886' : '#dbbdaa',
        )
        if (bakery) {
          b(u, 0.409, 0.235, width - 0.12, 0.245, 0.407, '#93572d')
          for (const y of harmonie ? [0.632, 0.947, 1.262] : [0.62, 0.88, 1.14, 1.4]) {
            if (harmonie) {
              for (let k = 0; k < 5; k++) {
                const X = u + width * (k - 2) * 0.172
                const crust = ['#ca823a', '#f4b965', '#b0612b', '#e8a94c'][
                  (k + j + Math.round(y * 7)) % 4
                ]
                const bun = new T.SphereGeometry(0.104, 9, 6).scale(1.045, 0.742, 1.115)
                add(bun, ...pos(X, y + 0.076, 0.253), 0, a, 0, crust, null, true)
                for (let i = -1; i <= 1; i++)
                  b(
                    X + i * 0.035,
                    y + 0.152 - 0.012 * Math.abs(i),
                    0.244,
                    0.008,
                    0.006,
                    0.081,
                    '#f8cf80',
                  )
                b(X, y + 0.036, 0.391, 0.118, 0.071, 0.013, cream, -0.31)
                b(X, y + 0.044, 0.401, 0.081, 0.007, 0.008, black)
              }
            }
            b(u, y, 0.238, width - 0.1, 0.021, 0.35, '#a59b85')
            b(u, y - 0.014, 0.399, width - 0.13, 0.011, 0.025, '#ffe8b4')
          }
        } else b(u, 0.625, 0.236, width - 0.12, 0.523, 0.41, '#41342e')
        if (!bakery && detail !== 'tea' && (j % 4 === 0 || (jade && j % 2 === 1)))
          p(u, 1.256, 0.441, width * 0.84, 1.372, menuCard(Math.round(start) + j))
        if ((j % 3 === 1 || bakery) && !jade) {
          l.rail(u, 2.85, 0.248, u, 2.322, 0.248, 0.009, black)
          add(new T.SphereGeometry(0.093, 8, 7), ...pos(u, 2.267, 0.248), 0, 0, 0, '#ffe8ad', null, true)
        }
      }
      if (!harmonie || j <= 2) b(u - width / 2, 1.521, 0.244, 0.074, 2.77, 0.495, black)
      else b(u - width / 2, 1.523, 0.464, 0.016, 2.457, 0.019, '#827d77')
      if (harmonie && !isDoor) {
        b(u, 0.258, 0.421, width + 0.006, 0.499, 0.142, '#b2a18c')
        b(u, 0.542, 0.491, width + 0.006, 0.061, 0.21, '#d1bdab')
      }
      p(u, 1.445, depth + 0.017, width - 0.076, 2.466, glazing, '#c9def6', 0, 0, 2)
      if (isDoor) {
        p(u, 1.399, 0.049, width - 0.087, 2.544, pane, '#85838a')
        b(u, 1.079, 0.191, width, 0.067, 0.157, metal)
        b(u + 0.33, 1.282, 0.209, 0.038, 0.671, 0.063, cream)
        b(u, 0.103, 0.334, width, 0.206, 0.77, '#9e8b7a')
        p(u, 1.722, 0.194, 0.371, 0.383, menu)
      }
    }
    for (let v of [-1, 1])
      b(v * (w / 2 - 0.102), 1.76, 0.163, 0.202, 3.549, 0.628, bakery ? '#e1d4bf' : color)
    b(0, 0.157, 0.201, w, 0.337, 0.538, '#675d53')
    if (canopy || bakery || detail === 'tea' || name.includes('CADEAUX') || name.startsWith('GALERIE')) {
      const reach = jade ? 1.673 : canopy ? 1.105 : 0.815
      b(0, 3.403, reach / 2, w - 0.08, 0.07, reach + 0.24, shade, 0.423)
      b(0, 3.266 - reach * 0.219, reach, w - 0.068, 0.329, 0.078, shade)
      if (canopy && !jade)
        for (let k = 0; k < w - 0.2; k += 0.352)
          b(k - w / 2 + 0.173, 2.914, reach, 0.111, 0.11, 0.053, cream)
    }
    const height = jade ? 0.712 : detail === 'blade' ? 0.664 : 0.585
    const y = jade ? 3.122 : canopy ? 3.084 : 3.293
    const z = jade
      ? 1.765
      : canopy
        ? 1.244
        : bakery || detail === 'tea' || name.startsWith('GALERIE')
          ? 0.955
          : 0.53
    b(0, y, z - 0.09, w - 0.097, height + 0.094, 0.16, shade)
    if (jade) {
      // Raised restaurant threshold, wood terrace and menu light boxes.
      b(0, 0.091, 0.916, w - 0.092, 0.184, 1.396, '#79543d')
      for (let i = 0; i < 9; i++)
        b(0, 0.188, 0.427 + i * 0.139, w - 0.116, 0.022, 0.122, i % 2 ? '#966e51' : '#906446')
      for (let j = -5; j <= 5; j++) {
        const X = j * 2.059
        b(X, 2.804, 0.796, 0.156, 0.121, 0.238, black)
        b(X, 2.739, 0.804, 0.116, 0.034, 0.184, '#ffe5ae')
        if (j % 3 === 0) continue
        b(X, 0.514, 0.924, 0.082, 0.646, 0.082, black)
        b(X, 0.858, 0.924, 0.85, 0.077, 0.674, '#96664a')
        for (let s of [-1, 1]) {
          const a = X + s * 0.627
          b(a, 0.583, 0.863, 0.419, 0.07, 0.483, '#492726')
          b(a, 0.814, 0.667, 0.41, 0.482, 0.041, '#593328')
          for (let v of [-1, 1]) b(a + 0.165 * v, 0.397, 0.866, 0.034, 0.401, 0.344, black)
        }
      }
      const led = art('Jade buffet window', 292, 175, (g) => {
        g.rectFill('#211718')
        g.type('BUFFET', 146, 49, 46, '#ff7b52', 'center', 'bold @ Arial')
        g.type('À VOLONTÉ', 146, 121, 42, '#ffc583', 'center', 'bold @ Arial')
        for (let i = 0; i < 292; i += 4) g.rectFill('#0009', i, 0, 1, 175)
        for (let j = 0; j < 175; j += 4) g.rectFill('#000a', 0, j, 292, 1)
      })
      for (let u of [-w / 2 + 0.812, w / 2 - 0.82]) {
        b(u, 1.506, 0.491, 1.329, 2.617, 0.161, '#552d1f')
        p(u, 2.214, 0.582, 1.248, 0.828, led)
        p(u, 1.003, 0.582, 1.248, 1.495, menu)
      }
      for (const [u, label] of [
        [-7.9, 'RESTAURANT JADE'],
        [0, 'BUFFET MONDIAL'],
        [8, 'BREUVAGES EXOTIQUES'],
      ])
        p(u, y, z, 7.762, height, sign(label, shade, ink, '500 @ Arial', 83))
      for (let u = -11.32; u < 11.6; u += 1.876) {
        b(u, 0.549, 1.63, 0.052, 1.08, 0.052, '#bc8a51')
        for (let j = 1; j < 10; j++) b(u + j * 0.187, 0.532, 1.63, 0.019, 0.913, 0.021, '#be8c51')
        b(u, 1.912, 1.54, 0.052, 2.76, 0.057, cream)
      }
      b(0, 1.044, 1.63, 23.74, 0.068, 0.078, '#c99e61')
    } else
      p(
        0,
        y,
        z,
        w - 0.116,
        height,
        sign(name, shade, ink, bakery ? 'italic 600 @ Georgia' : '600 @ Arial', 78),
      )
    if (detail === 'blade' || detail === 'bay' || name.includes('Yi Fang'))
      blade(
        l,
        name.startsWith('GALERIE') ? w * 0.393 : w * 0.273,
        name,
        name.startsWith('GALERIE') ? '#254578' : shade,
        name.startsWith('GALERIE') ? cream : ink,
      )
    if (detail === 'produce') {
      const crateTex = art('produce-crate', 256, 256, (g) => {
        g.rectFill('#5e432c')
        for (let r = 0; r < 6; r++) {
          g.rectFill(r % 2 ? '#a87d52' : '#9b7048', 4, r * 42 + 3, 248, 34)
          g.rectFill('#cfa57644', 4, r * 42 + 3, 248, 4)
        }
        for (const x of [0, 236]) g.rectFill('#7c5938', x, 0, 20, 256)
        grain(g, 18)
      })
      const prices = ['$2.99/lb', '$3.49/lb', '$1.99/lb']
      const fruits = [
        ['#e39527', '#f0a938', '#d67e1c'],
        ['#89ad42', '#a5c256', '#6b8e32'],
        ['#c4442d', '#d85a3a', '#a93424'],
      ]
      for (let i = 0; i < 3; i++) {
        const dx = (i - 1) * 0.94
        b(dx, 0.51, 0.85, 0.84, 0.96, 0.8, '#6e4e34')
        p(dx, 0.51, 1.26, 0.84, 0.96, crateTex)
        for (const s of [-1, 1]) {
          b(dx + s * 0.41, 0.52, 1.25, 0.045, 0.98, 0.045, '#7e5c3d')
          b(dx + s * 0.41, 0.52, 0.46, 0.045, 0.98, 0.045, '#7e5c3d')
        }
        b(dx, 1.01, 0.85, 0.87, 0.06, 0.84, '#8b6543')
        const tag = art('price-' + i, 128, 84, (g) => {
          g.rectFill('#fff8e6')
          g.rectFill('#b9372a', 0, 0, 128, 24)
          g.type('FRAIS', 64, 13, 14, cream)
          g.type(prices[i], 64, 56, 26, '#231c18', 'center', 'bold @ Arial')
        })
        p(dx, 0.9, 1.275, 0.28, 0.18, tag)
        for (let j = 0; j < 28; j++) {
          const row = Math.floor(j / 7),
            col = j % 7
          add(
            new T.SphereGeometry(0.068 + (j % 3) * 0.008, 10, 8),
            ...pos(
              dx + (col - 3) * 0.108 + (rnd() - 0.5) * 0.03,
              1.055 + (row === 1 || row === 2 ? 0.045 : 0) + rnd() * 0.035,
              0.58 + row * 0.18 + (rnd() - 0.5) * 0.04,
            ),
            0,
            0,
            0,
            fruits[i][j % 3],
          )
        }
      }
    }
  }
  for (const shop of frontages) storefront(1, shop)
  for (const shop of north) storefront(-1, shop)
  finish()
  await pause()

  // Saint-Urbain has a broad pale pedestrian crossing flush with the paving,
  // bounded by dark kerbs, with the stop line further up the asphalt.
  const ground = frame(736.26, 511.57, 0.026)
  // End the road bed under the western sidewalk. Extending it under Guy-Favreau cuts across both stairwells.
  ground.p(24, -0.148, 0, 150, 284, asphalt, 'white', 6, -q)
  for (const side of [-1, 1]) {
    ground.p(side * 27.47, -0.012, 0, 43.79, 268, pavers, '#d2cfc7', 3.94, -q)
    ground.b(side * 5.664, -0.066, 0, 0.285, 0.137, 229, '#615e60')
    for (let j = -14; j < 14; j++)
      if (j < -1 || j > 0) ground.b(side * 1.883, -0.138, j * 6.12, 0.114, 0.013, 3.425, cream)
  }
  ground.b(0, -0.132, -6.43, 11.18, 0.019, 0.387, cream)
  const strip = lane(9)
  strip.p(0, -0.004, 0, 208, 9.81, pavers, '#c0bcb9', 3.93, -q)
  strip.p(-19.75, 0.006, 0, 11.41, 9.789, tiles, '#e0dcd4', 2.46, -q)
  for (const s of [-1, 1]) {
    strip.b(-19.78, 0.009, s * 4.75, 11.43, 0.013, 0.241, '#797a7a')
    strip.b(35.67, 0.005, s * 2.476, 72.92, 0.015, 0.284, '#646267')
  }
  // Recessed metal covers and the dark paving returns at the two kerbs.
  // Positions relative to the trees and traffic lights are visual estimates.
  for (const x of [-25.32, -14.23]) strip.b(x, 0.011, 0, 0.264, 0.012, 9.62, '#646469')
  function cover(u, v, r) {
    const l = lane(u, v)
    for (const [height, scale, tint] of [
      [0.007, 1, '#414040'],
      [0.012, 0.932, '#8a8277'],
      [0.015, 0.864, '#514e49'],
    ])
      C(...l.pos(0, height, 0), r * scale, 0.008, tint, r * scale, 32)
    for (let j = -5; j <= 5; j++)
      for (let k = -5; k <= 5; k++) {
        if (j * j + k * k > 28) continue
        l.b(j * 0.145 * r, 0.021, k * 0.145 * r, 0.094 * r, 0.006, 0.052 * r, '#716d66')
      }
  }
  cover(1.95, 0.52, 0.339)
  cover(8.87, -0.74, 0.2)
  cover(16.61, 0.04, 0.138)
  for (const [u, v] of alleyTrees) {
    if (u > 80) break
    const grate = lane(u, v)
    grate.b(0, 0.004, 0, 1.259, 0.016, 1.205, '#493f35')
    for (const side of [-1, 1]) {
      grate.b(0.623 * side, 0.015, 0, 0.042, 0.021, 1.243, black)
      grate.b(0, 0.015, 0.613 * side, 1.285, 0.021, 0.042, black)
    }
    for (let i = -10; i <= 10; i++)
      for (const d of [-1, 1]) {
        let cut = Math.sqrt(Math.max(0, 0.322 ** 2 - (i * 0.057) ** 2))
        grate.b(i * 0.057, 0.018, (d * (0.594 + cut)) / 2, 0.036, 0.014, 0.594 - cut, '#665d55')
      }
  }
  strip.p(77.44, 0.002, 0, 11.706, 65, tiles, '#c8bdb0', 3.4, -q)
  // The door bank is recessed behind a shadowed brick passage. Three lanes of
  // returned steel rails separate the sidewalk from the covered approach.
  const access = frame(722.84, 483.4, 0)
  access.p(0, 0.001, 0, 6.34, 6.812, concrete, '#c4b9a9', 4.27, -q)
  access.b(0, 3.627, 0, 6.37, 0.807, 7.12, '#695644')
  for (let j = 0; j < 51; j++) access.b(-3.11 + j * 0.124, 3.199, 0, 0.11, 0.075, 6.63, '#817871')
  for (let s of [-1, 1]) {
    access.b(0, 1.65, s * 3.384, 6.47, 3.334, 0.26, '#73452e')
    access.p(0, 1.638, s * 3.244, 6.4, 3.305, wall, '#98624d', 2.61)
    access.b(0, 0.139, s * 3.218, 6.426, 0.288, 0.119, '#846e5c')
    access.b(2.984, 1.66, s * 3.369, 0.37, 3.35, 0.43, '#865640')
  }
  for (let off of rails) {
    const v = off + 0.01
    access.rail(-1.221, 0.976, v, 2.552, 1.036, v, 0.031, '#cccabe')
    for (let [u, h, side] of [
      [-1.221, 0.976, -1],
      [2.552, 1.036, 1],
    ]) {
      access.rail(u, h, v, u + side * 0.115, h - 0.08, v, 0.031, metal)
      access.rail(u + side * 0.115, h - 0.08, v, u + side * 0.115, 0.017, v, 0.031, metal)
      access.rail(u + side * 0.115, 0.037, v, u + side * 0.115, 0.008, v, 0.098, metal)
    }
    access.rail(0.519, 0.017, v, 0.519, 1.008, v, 0.032, metal)
  }
  for (let j of [-1, 1]) access.b(1.83, 0.042, j * 1.028, 2.773, 0.11, 0.176, '#c7b9a4')
  for (let j of [-2, 0, 2]) access.b(j, 3.14, 0, 0.334, 0.046, 0.943, cream)
  const portal = frame(726.01, 483.4, q)
  portal.b(0, 3.876, 0, 7.24, 1.531, 0.35, '#795444')
  portal.p(0, 3.878, 0.18, 7.24, 1.54, wall, '#895943', 2.57)
  portal.b(0, 3.824, 0.194, 6.391, 1.331, 0.126, '#c1c2bc')
  portal.p(
    0,
    3.824,
    0.263,
    6.257,
    1.183,
    art('1100 federal band', 1344, 256, (g) => {
      g.rectFill('#edece3')
      g.rectFill('#242529', 0, 74, 1344, 182)
      for (let x of [24, 82]) g.rectFill('#bd3931', x, 17, 17, 42)
      g.type('✦', 61, 40, 31, '#bd3931')
      for (let [x, f, a, b] of [
        [130, 'Gouvernement du Canada', 'Complexe Guy-Favreau', 'Mail commercial'],
        [700, 'Government of Canada', 'Guy-Favreau Complex', 'Commercial Mall'],
      ]) {
        g.type(f, x, 42, 29, '#262428', 'left', '500 @ Arial')
        g.type(a, x - 47, 124, 40, cream, 'left', '500 @ Arial')
        g.type(b, x - 47, 199, 40, cream, 'left', '500 @ Arial')
      }
      g.type('↓', 591, 189, 76, cream)
      g.type('1100  →', 1193, 199, 41, cream)
      grain(g, 8)
    }),
  )
  portal.b(-3.735, 4.19, 0.318, 0.429, 2.128, 0.344, '#1b314d')
  for (let j = 0; j < 4; j++)
    portal.p(
      -3.735,
      4.933 - j * 0.466,
      0.5,
      0.399,
      0.44,
      sign('RÉSO'[j], '#223954', cream, 'bold @ Arial', 108),
    )
  const bank = frame(725.47, 497.398, q)
  // Open the corner below the apartments. A continuous box would seal the
  // colonnade and hide the light from De La Gauchetière at its south end.
  const face = '#a16b55',
    clad = '#817977'
  const pier = (l, u, w, h, v = 0) => {
    l.b(u, h / 2, v - 0.351, w, h, 0.697, face)
    l.p(u, h / 2, v + 0.004, w, h, cibcBrick, '#ffffff', 1.85)
    for (const s of [-1, 1]) {
      const [sx, sy, sz] = l.pos(u + s * (w / 2 + 0.005), h / 2, v - 0.351)
      P(sx, sy, sz, 0.697, h, cibcBrick, l.ry + s * q, '#f2e8df', 0, 1.85)
    }
    l.b(u, 0.172, v - 0.317, w + 0.044, 0.34, 0.782, '#aa9786')
  }
  const top = (l, w, centres) => {
    l.b(0, 7.001, -3.18, w, 6.185, 6.09, face)
    l.p(0, 7.001, -0.119, w, 6.212, cibcBrick, '#ffffff', 1.85)
    l.b(0, 10.181, -0.1, w + 0.11, 0.171, 0.64, '#5a4f48')
    l.b(0, 10.317, -0.1, w + 0.13, 0.081, 0.79, '#352c29')
    l.b(0, 11.665, -0.547, w, 2.876, 0.168, clad, -0.395)
    l.b(0, 12.938, -2.82, w, 0.154, 3.872, '#605954')
    for (let i = -w / 2 + 0.16; i < w / 2; i += 0.46)
      l.b(i, 11.676, -0.431, 0.047, 2.882, 0.061, '#493e3b', -0.395)
    for (let u of centres) {
      for (let i = 0; i < 2; i++) windows(l, u, 5.423 + i * 3.012, 2.24, 1.741, '#beb3a1')
      l.b(u, 11.611, -0.789, 2.19, 2.186, 1.697, '#615754')
      l.p(u, 11.501, 0.066, 1.952, 1.77, pane)
      for (let k of [-1, 0, 1]) l.b(u + k * 0.98, 11.495, 0.086, 0.054, 1.857, 0.08, metal)
      l.b(u, 12.697, -0.763, 2.358, 0.124, 1.967, '#685853')
    }
  }
  top(bank, 21.341, [-8.68, -5.245, 5.245, 8.68])
  for (let k of [0, 1]) {
    const h = 4.199 + k * 3.01
    bank.b(0, h + 1.247, 0.002, 6.502, 2.581, 0.301, '#4a4038')
    bank.p(0, h + 1.296, 0.167, 5.735, 2.44, pane)
    bank.b(0, h + 2.524, 0.429, 6.337, 0.216, 1.109, cream)
    bank.b(0, h + 0.11, 0.544, 6.442, 0.25, 1.153, '#ae9d83')
    bank.p(0, h + 0.647, 1.017, 6.341, 0.828, glazing, '#b9c2c9', 0, 0, 2)
    for (let i of [-3, -1, 1, 3]) bank.b(i, h + 0.661, 1.009, 0.049, 0.891, 0.041, metal)
    bank.b(0, h + 1.11, 1.01, 6.24, 0.04, 0.071, metal)
  }
  bank.b(0, 1.897, -3.397, 20.982, 3.907, 0.446, face)
  bank.p(0, 1.897, -3.17, 20.982, 3.907, cibcBrick, '#e6dbd2', 1.85)
  bank.b(0, 3.904, -1.476, 21.06, 0.294, 3.207, '#b8a087')
  // Red fascia in four sections, deep reveals, blinds and granite seats.
  for (let i = 0; i < 4; i++) {
    const u = (i - 1.5) * 5.13
    pier(bank, u + 2.565, 0.694, 4.012)
    bank.b(u, 3.493, 0.012, 4.571, 0.788, 0.269, '#ad1a39')
    bank.b(u, 3.071, -0.031, 4.594, 0.062, 0.258, '#625252')
    if (i === 0)
      bank.p(u + 0.77, 3.493, 0.151, 2.962, 0.722, sign('CIBC  ◇', '#ad1a39', cream, 'bold @ Arial', 90))
    if (i === 3)
      bank.p(
        u,
        3.493,
        0.151,
        4.51,
        0.722,
        sign('Centre bancaire   銀行中心', '#ad1a39', cream, '400 @ Arial', 66),
      )
    const front = i < 2 ? -3.133 : -0.971
    bank.p(u, 1.618, front, 4.48, 3.079, pane, '#928d83')
    for (let j = -1; j <= 1; j++)
      bank.b(u + 1.368 * j, 1.615, front + 0.042, 0.044, 3.094, 0.084, '#463f37')
    if (i > 1) {
      bank.b(u, 0.296, -0.365, 4.421, 0.577, 1.296, '#b2a292')
      for (let j = 0; j < 18; j++)
        bank.b(u - 1.506 + j * 0.043, 1.77, front + 0.096, 0.026, 2.391, 0.081, '#5e665d')
      for (let s of [-1, 1]) {
        bank.b(u + s * 2.198, 1.564, -0.46, 0.145, 3.149, 1.145, face)
        P(
          ...bank.pos(u + s * 2.12, 1.564, -0.46),
          1.145,
          3.149,
          cibcBrick,
          bank.ry - s * q,
          '#e6dbd2',
          0,
          1.85,
        )
        bank.b(u + s * 2.198, 0.292, -0.354, 0.24, 0.552, 1.268, '#ac9989')
      }
    }
  }
  pier(bank, -10.26, 0.751, 4.001)
  const arcade = frame(713.263, 508.23, 0)
  top(arcade, 24.38, [-10.211, -6.731, 2.35, 6.076, 9.622])
  for (let i = 0; i < 6; i++) {
    const u = -10.138 + 4.017 * i
    pier(arcade, u - 1.957, 0.666, 3.989)
    arcade.b(u, 3.89, -1.615, 4.126, 0.248, 3.48, '#9a8e85')
    arcade.b(u, 3.441, 0.037, 3.432, 0.757, 0.139, i === 5 ? '#a41d38' : '#958d82')
    if (i === 5) continue
    arcade.b(u, 1.768, -2.926, 4.131, 3.711, 0.291, '#483c32')
    arcade.p(u, 1.542, -2.761, 3.832, 2.945, pane)
  }
  arcade.p(9.96, 3.456, 0.118, 3.381, 0.724, sign('CIBC  ◇    Banque CIBC', '#a41d38'))
  // Low planted garden coping next to the stairs and a standing directory.
  portal.b(6.626, 0.449, -0.408, 5.87, 0.899, 1.706, '#b39f8c')
  portal.b(6.626, 0.919, -0.412, 5.984, 0.136, 1.848, '#d1c1ad')
  portal.b(6.626, 0.88, -0.408, 5.56, 0.08, 1.44, '#3e3329')
  const st = frame(726.371, 486.502, q)
  st.b(0, 1.28, 0, 0.913, 2.56, 0.195, black)
  st.b(0, 0.299, 0, 1.004, 0.589, 0.364, '#998d80')
  st.p(
    0,
    1.551,
    0.104,
    0.83,
    1.805,
    art('1100 directory', 256, 512, (g) => {
      g.rectFill('#dddcd5')
      g.rectFill('#282f3d', 0, 0, 256, 101)
      g.type('RÉSO', 128, 52, 52, cream)
      for (let [i, k] of ['Guy-Favreau', 'Place-d’Armes', 'Desjardins'].entries()) {
        g.type('← ' + k, 18, 153 + i * 82, 25, black, 'left', '500 @ Arial', 221)
        g.rectFill('#78736a', 18, 191 + i * 82, 219, 2)
      }
    }),
  )
  finish()
  await pause()
  function building(l, w, h, clr, n = 5, depth = 13) {
    blockFace(l, w, h, depth, clr)
    for (let i = 0; i < n; i++)
      for (let k = 2.046; k < h - 1; k += 3.363) {
        const u = ((i + 0.5) / n - 0.5) * w,
          W = (w / n) * 0.64
        l.p(u, k, -0.102, W, 1.765, pane)
        l.b(u, k - 0.896, 0, W + 0.162, 0.139, 0.461, '#93836f')
      }
  }
  building(frame(725.48, 465.971, q), 27.95, 28.3, '#995e47', 8, 18)
  building(frame(707.51, 469.4, q), 20, 46, '#936e5e', 5)
  building(frame(724.983, 530.45, q), 25.03, 12, '#8b5641', 6, 13)
  for (let i = 0; i < 5; i++) {
    const l = frame(748.19, 522.37 + 4.53 * i, -q)
    l.b(0, 1.725, 0, 4.41, 3.489, 0.412, i % 2 ? '#a3704f' : '#676160')
    l.p(0, 1.593, 0.224, 4.162, 2.937, pane)
    for (let k = -2; k <= 2; k++) l.b(k * 0.927, 1.554, 0.314, 0.048, 2.857, 0.083, metal)
    l.b(0, 3.345, 0.48, 4.524, 0.278, 1.091, i % 2 ? '#534535' : '#914231', 0.238)
  }
  const bay = frame(716.92, 517.822, pi)
  building(bay, 16.09, 11.86, '#884e39')
  for (let j of [-1, 1]) {
    bay.b(j * 4.76, 7.414, 0.32, 2.95, 6.76, 1.46, '#523c2b')
    for (let k = 0; k < 2; k++) bay.p(j * 4.76, 5.779 + k * 3.143, 1.071, 2.624, 2.638, pane)
  }
  building(frame(747.413, 459.87, -q), 10.731, 23.7, '#aaa38e', 3)
  for (let i = 0; i < 7; i++) B(747.59, base + 4.21 + 3.078 * i, 459.86, 1.942, 0.613, 10.709, '#b9ad98')
  const back = frame(751.202, 478.975, -q)
  building(back, 14.219, 16.19, '#c1bdaf', 4, 10)
  // Kim Fung and the parking ramp are the view straight out of the doors.
  const kim = frame(747.413, 475.116, -q)
  const concreteWhite = '#c5c1b4'
  kim.b(-0.678, 8.65, -5.256, 18.347, 10.818, 10.01, concreteWhite)
  kim.p(-0.678, 8.73, -0.217, 18.331, 10.713, concrete, concreteWhite, 5.34)
  for (let j of [-1, 0, 1]) {
    for (let k = 0; k < 4; k++)
      windows(kim, j * 5.53 - 0.439, k * 2.566 + 5.139, 4.862, 1.922, '#acaaa0')
  }
  kim.b(-0.336, 3.239, 0.099, 19.656, 0.837, 1.12, '#95928d')
  kim.b(-0.39, 1.41, -3.831, 19.41, 3.221, 0.273, '#252529')
  for (let j of [-7, -4.1, -1.44, 1.36, 6.55, 8.301])
    kim.b(j, 1.458, -0.324, 0.481, 2.912, 1.073, '#aaa69e')
  for (let i = 0; i < 4; i++) {
    kim.b(i - 6.457, 1.245, -1.957, 0.988, 2.53, 0.203, '#292933')
    kim.p(i - 6.457, 1.245, -1.838, 0.903, 2.48, pane)
  }
  kim.b(-4.971, 3.465, 0.856, 6.937, 1.051, 2.365, '#473238')
  kim.p(
    -4.971,
    3.478,
    2.052,
    6.765,
    0.906,
    sign('Place du Quartier', '#682735', cream, 'italic 600 @ Georgia', 80),
  )
  kim.b(4.025, 4.993, 0.191, 5.682, 0.687, 0.491, '#282127')
  kim.p(
    4.025,
    4.992,
    0.454,
    5.653,
    0.666,
    sign('LA MAISON  KIM FUNG', '#282127', '#ff8d64', '600 @ Arial', 76),
  )
  kim.b(3.971, 2.77, 0.368, 4.782, 0.288, 0.808, '#754541')
  kim.p(
    3.971,
    2.763,
    0.778,
    4.744,
    0.281,
    sign('HAUTEUR LIBRE     •     STATIONNEMENT', '#572f2c', cream, 'bold @ Arial', 59),
  )
  for (let j of [-1, 1]) {
    kim.b(4.014 + j * 2.451, 0.534, 0.417, 0.211, 1.068, 3.926, '#bcbab1')
    kim.b(4.014 + j * 2.451, 1.097, 0.417, 0.299, 0.105, 3.946, '#e2e2df')
    kim.b(4.014 + j * 2.334, 1.746, 1.883, 0.081, 1.622, 0.136, '#383c40')
    kim.b(4.014 + j * 2.334, 2.206, 1.89, 0.748, 0.959, 0.113, '#19548a')
    kim.p(4.014 + j * 2.334, 2.214, 1.961, 0.708, 0.914, sign('P', '#19548a', cream, '700 @ Arial', 107))
  }
  kim.b(3.996, 0.853, -2.749, 0.148, 1.717, 0.142, '#cfc9bb')
  kim.b(2.863, 1.455, -2.741, 2.345, 0.088, 0.158, '#e4aa85')
  for (let j = 0; j < 5; j++) kim.b(2.113 + j * 0.35, 1.455, -2.634, 0.156, 0.085, 0.061, red)
  for (let j = 0; j < 7; j++) kim.b(3.932, 2.577, -0.337 - 0.435 * j, 0.848, 0.06, 0.181, '#fff5cd')
  kim.b(-0.625, 0.396, 1.839, 3.933, 0.868, 0.401, '#e1ded4')
  for (let j = 0; j < 28; j++) kim.b(-2.41 + j * 0.13, 1.193, 1.821, 0.017, 0.785, 0.063, black)
  kim.b(-0.642, 1.588, 1.819, 3.801, 0.074, 0.086, black)
  kim.b(7.641, 2.635, 1.517, 0.068, 4.991, 0.168, black)
  kim.b(7.686, 2.166, 1.5, 1.318, 2.104, 0.191, black)
  kim.p(
    7.686,
    2.166,
    1.61,
    1.247,
    2.015,
    art('Bixi panel', 384, 512, (g) => {
      g.rectFill('#fff6e6')
      g.rectFill('#db662c', 0, 0, 384, 91)
      g.type('BIXI', 84, 48, 56, cream)
      g.type('Montréal', 192, 159, 49, black)
      g.type('à vélo', 192, 219, 47, black)
      g.lineWidth = 9
      g.strokeStyle = '#253644'
      for (let x of [98, 283]) {
        g.beginPath()
        g.arc(x, 393, 72, 0, 2 * pi)
        g.stroke()
      }
      g.line(98, 393, 165, 309, black, 14)
      g.line(165, 309, 192, 398, black, 11)
      g.line(192, 398, 283, 393, black, 12)
      g.line(283, 394, 227, 266, black, 12)
      g.line(164, 309, 237, 312, black, 12)
    }),
  )

  building(frame(749.55, 538.27, -q), 26.1, 21.7, '#ceb99c', 6)
  // The gallery end wall is ribbed masonry. The other corner opens into
  // a small square with benches in front of the carved retaining wall.
  const gallery = frame(746.149, 520.814, -q)
  blockFace(gallery, 11.278, 11.08, 6, '#c7ad86', concrete)
  for (let j = 0; j < 95; j++) gallery.b((j - 47) * 0.116, 5.473, -0.072, 0.074, 10.96, 0.099, '#bb9975')
  for (let j = 0; j < 4; j++) gallery.b(0, j * 3.318 + 0.45, -0.027, 11.278, 0.341, 0.117, '#d6c099')
  // Deep ribs break the flat panel on the gallery end wall.
  for (let j = 0; j < 87; j++)
    gallery.b((j - 43) * 0.121, 5.693, 0.027, 0.064, 10.767, 0.134, j % 3 ? '#b59d81' : '#c5ae8e')
  for (let j = 0; j < 4; j++) gallery.b(0, j * 3.243 + 0.64, 0.084, 11.205, 0.37, 0.128, '#cab797')
  const end = frame(751.32, 494.0, -q)
  blockFace(end, 18.44, 13.43, 10, '#a46148')
  end.b(0, 1.41, 0.048, 19.681, 2.822, 0.661, '#ad8970')
  const relief = art('retaining relief', 1024, 256, (g) => {
    g.rectFill('#ad846b')
    for (let j = 0; j < 97; j++) {
      const x = rnd() * 1024,
        y = rnd() * 256
      for (let i of [0, 1]) {
        g.lineWidth = 4
        g.strokeStyle = i ? '#e8b89c77' : '#603f347d'
        g.beginPath()
        g.arc(x, y - i * 4, 17 + (j % 62), j, j + 1.9)
        g.stroke()
      }
    }
    grain(g, 26)
  })
  end.p(0, 1.436, 0.388, 19.551, 2.61, relief)
  const reliefEdge = frame(757.12, 503.22, 0.002)
  reliefEdge.p(0, 6.66, 0.031, 10.625, 13.227, wall, '#ba7754', 2.74)
  // The return and the west print face the square.
  const mural = art('wall print', 480, 576, (g) => {
    g.rectFill('#d4b8a0')
    for (let i = 0; i < 47; i++) {
      const u = rnd() * 480,
        v = rnd() * 560
      g.disc(u, v, 22 + rnd() * 86, ['#e6b58a', '#9f5955', '#4e6670', '#ebddc4', '#3d3a3b'][i % 5])
      g.disc(u + 14, v - 12, 14 + rnd() * 59, '#f2c9a5')
    }
    grain(g, 32)
  })
  end.p(4.04, 8.339, 0.224, 9.725, 9.534, mural)
  end.b(4.04, 3.367, 0.245, 9.936, 0.807, 0.164, black)
  end.p(
    4.04,
    3.372,
    0.344,
    9.693,
    0.719,
    sign('Rue Saint-Urbain     •     Montréal', black, cream, 'italic @ Georgia'),
  )
  // Clark is an intersection, not a continuation of the shop walls.
  const clark = lane(93.41, 11.46, -q)
  blockFace(clark, 13.66, 8.379, 9.824, '#c48b6c')
  for (const i of [-1, 0, 1]) {
    const k = -1.51 + i * 2.12
    const l = lane(93.15, 11.46 + k, -q + 0.282)
    l.b(0, 5.564, 0.021, 2.187, 4.24, 0.569, '#94a4a6')
    l.p(0, 5.56, 0.323, 2.031, 4.071, pane)
    l.b(0, 5.5, 0.336, 2.03, 0.085, 0.068, metal)
    l.b(1.031, 5.548, 0.363, 0.129, 4.18, 0.117, cream)
  }
  // West-facing return of the shops across Clark, behind the pavilion.
  const parkBack = lane(102.67, -17.83)
  blockFace(parkBack, 23.48, 13, 9.33, '#9e6752')
  for (let j = -3; j <= 3; j++) {
    const x = j * 3.02
    parkBack.b(x, 2.018, 0.27, 0.411, 4.036, 0.654, '#61352f')
    parkBack.p(x + 1.5, 1.962, 0.012, 2.491, 3.531, pane)
    for (let k = 0; k < 2; k++) windows(parkBack, x, 5.81 + 3.111 * k, 2.398, 1.856, '#836553')
  }
  parkBack.b(0, 4.053, 0.39, 23.64, 0.395, 1.07, '#7b4535')
  for (let i of [-1, 1]) {
    const side = lane(87.12 + i * 6.54, -26.86, -i * q)
    building(side, 14.7, 16.182, '#af8166', 5, 8.521)
    side.b(0, 3.211, 0.282, 14.683, 0.356, 1.14, '#685544')
    for (let j = -2; j <= 2; j++) side.p(j * 2.94, 1.532, 0.042, 2.7, 2.914, pane)
  }
  const farEnd = lane(86.3, -40.12)
  building(farEnd, 24.72, 18.23, '#bc8d74', 8)
  const park = lane(97.46, -6.714)
  park.p(0, 0.212, 0.004, 19.675, 13.381, tiles, '#b5a593', 4.147, -q)
  park.b(0, 0.098, 0, 19.68, 0.221, 13.387, '#afa891')
  for (let i of [-1, 1]) {
    for (let j of [-1, 1]) {
      C(...park.pos(2.579 * i, 1.65, j * 2.148), 0.129, 3.279, '#ab4429')
      C(...park.pos(2.579 * i, 0.34, j * 2.148), 0.207, 0.48, '#6f6757')
    }
    for (let j = -25; j <= 25; j++) {
      const u = j * 0.153,
        h = 3.599 + 0.426 * Math.pow(j / 25, 6)
      park.b(u, h, 1.619 * i, 0.151, 0.169, 3.734, j % 2 ? '#87532d' : '#b1804a', 0.406 * i)
      park.b(u, h - 0.7, 3.262 * i, 0.153, 0.152, 0.181, '#493526')
    }
    park.b(0, 2.795, 2.15 * i, 6.47, 0.277, 0.29, '#79432a')
    park.b(0, 0.751, 2.15 * i, 4.96, 0.14, 0.18, '#953d27')
  }
  // Layer the roof edges, timber brackets and lanterns of the pavilion beyond Clark.
  for (let side of [-1, 1]) {
    const e = side * 3.129
    park.b(0, 2.859, e, 7.912, 0.211, 0.251, '#643d2b')
    park.b(0, 2.711, e, 7.756, 0.061, 0.213, '#c88531')
    for (let j = -16; j <= 16; j++)
      park.b(j * 0.236, 2.865, e + 0.128 * side, 0.092, 0.152, 0.056, '#a05638')
    for (let j of [-1, 1]) {
      for (let k = 0; k < 4; k++)
        park.b(
          j * 2.589,
          2.571 + k * 0.143,
          2.155 * side,
          0.444 + k * 0.364,
          0.149,
          0.463 + k * 0.383,
          k % 2 ? '#a44427' : '#405e4b',
        )
      C(...park.pos(j * 2.603, 1.709, 2.157 * side), 0.145, 2.63, '#ae3823', 0.138, 16)
      C(...park.pos(j * 2.603, 2.406, 2.157 * side), 0.177, 0.096, '#c4954f')
    }
    park.b(side * 2.516, 1.082, 0, 0.129, 0.162, 4.3, '#aa352a')
    for (let k = -8; k <= 8; k++) park.b(side * 2.523, 0.676, k * 0.237, 0.069, 0.759, 0.074, '#983523')
    for (let k = -2; k < 3; k++) {
      const u = k * 1.274
      park.rail(u, 2.253, e, u, 2.638, e, 0.012, black)
      add(
        new T.SphereGeometry(0.151, 10, 7).scale(1, 1.36, 1),
        ...park.pos(u, 2.307, e),
        0,
        0,
        0,
        '#d83c27',
      )
      park.b(u, 2.031, e, 0.038, 0.218, 0.043, gold)
    }
  }
  park.b(0, 4.336, 0, 8.376, 0.18, 0.271, '#b68344')
  for (let k = -26; k < 27; k++) park.b(k * 0.155, 4.454, 0, 0.124, 0.092, 0.236, '#d1974f')
  const endBay = lane(93.187, 6.368, -q)
  endBay.b(0, 2.665, 0.74, 0.124, 5.314, 0.07, black)
  endBay.b(0, 3.996, 0.821, 1.01, 1.757, 0.176, '#754636')
  endBay.p(
    0,
    3.996,
    0.919,
    0.938,
    1.683,
    art('Clark cup', 256, 448, (g) => {
      g.rectFill('#f5edd6')
      g.type('THÉ', 128, 60, 55, black)
      for (let t = 0; t < 2; t++) {
        g.rectFill(t ? '#724539' : '#c8a16a', 29 + 105 * t, 163, 87, 196)
        g.rectFill('#fff5e6', 19 + 105 * t, 149, 106, 21)
        g.rectFill('#332022', 49 + 105 * t, 110, 9, 41)
      }
      for (let j = 0; j < 27; j++)
        g.disc(39 + 105 * (j % 2) + ((j * 31) % 63), 349 - ((j * 11) % 39), 7, black)
    }),
  )
  for (let j = 0; j < 2; j++) {
    const l = lane(94.677 + j * 2.304, 3.668)
    l.b(0, 1.397, 0, 1.875, 0.047, 0.065, metal)
    for (let k of [-1, 1]) l.b(k * 0.917, 0.694, 0, 0.051, 1.406, 0.079, black)
    for (let i = 0; i < 12; i++)
      l.b(
        (i - 5.5) * 0.131,
        0.96,
        0,
        0.111,
        0.755,
        0.437,
        ['#65615f', '#b9956d', '#48768b', '#e7be5f', '#c74432'][i % 5],
      )
  }

  // Glazed shops, directional signs and trees beyond the modelled walk.
  for (let j = 0; j < 6; j++) {
    const off = lane(109 + 8.2 * j, 5.019, pi)
    building(off, 8.2, 9 + (j % 3) * 3, j % 2 ? '#b97459' : '#8f7462', 3)
    off.p(0, 1.59, 0.132, 7.934, 2.912, pane)
    off.p(0, 3.12, 0.246, 7.766, 0.52, sign(j % 2 ? 'THÉ  •  茶' : 'DUMPLINGS', j % 2 ? black : red))
    if (j >= 1) building(lane(109 + j * 8.2, -5.33), 8.195, 10 + (j % 3) * 2.32, '#a6715d', 3)
  }
  for (let j = 0; j < 4; j++) {
    clark.p(j * 3.32 - 4.81, 1.482, 0.035, 3.043, 2.974, pane)
    clark.b(j * 3.32 - 4.81, 2.887, 0.317, 3.102, 0.35, 0.912, j % 2 ? '#8d4632' : '#dec9b1', 0.234)
  }
  for (let side of [-1, 1]) {
    const l = lane(80.34, side * 10.43, q)
    blockFace(l, 11.49, side > 0 ? 10.22 : 7.179, 6, '#976953')
    for (let j = -1; j < 2; j++) windows(l, j * 3.439, 5.36, 2.312, 1.936)
    const corner = lane(81.696, side * 5.22)
    corner.b(0, 2.19, 0, 0.108, 4.38, 0.108, '#575358')
    corner.p(0, 3.63, 0.076, 1.49, 0.288, sign('Clark', cream, black))
    corner.p(0, 3.69, -0.076, 1.486, 0.281, sign('Clark', cream, black))
    P(...corner.pos(-0.09, 3.66, 0), 1.489, 0.268, sign('Clark', cream, black), a - q)
    const curb = lane(86.592, side * 14)
    curb.p(0, -0.044, 0, 11.73, 19.499, asphalt, 'white', 6, -q)
  }
  strip.p(108.48, -0.009, 0, 79.2, 38, pavers, '#bfb9ae', 4.283, -q)
  // Close long views into the surrounding blocks without extending the route.
  for (let i = 0; i < 6; i++) {
    const width = 8.33,
      u = -36.42 - i * width
    for (let v of [-1, 1]) {
      const l = lane(u, v * 5.59, v === 1 ? pi : 0)
      building(l, width, 13.09 + 2.01 * (i % 3), v < 0 ? '#ad7860' : '#9e7152', 3, 7.86)
      l.p(0, 1.504, 0.178, width - 0.25, 2.647, pane)
      l.b(0, 2.969, 0.325, width, 0.236, 0.988, i % 2 ? '#35524e' : '#a77b40', 0.309)
    }
  }
  const ends = [
    [166, 0, -q],
    [-90, 0, q],
  ]
  for (const [u, v, yaw] of ends) {
    const l = lane(u, v, yaw)
    // The west skyline is visible down De La Gauchetière. Its northern
    // return must stop short of the Guy-Favreau gallery and its benches.
    building(l, u < 0 ? 46 : 66, 31.36, '#a19687', u < 0 ? 13 : 18, u < 0 ? 6 : 13)
    l.p(0, 3.062, 0.095, 29, 6.2, pane)
  }
  // Scene at the reverse turn, around the bay-windowed corner.
  const west = frame(725.28, 530.548, q)
  for (let j = 0; j < 6; j++) {
    west.p(8.886 - 3.52 * j, 1.55, 0.056, 3.176, 2.934, pane)
    west.b(8.886 - 3.52 * j, 3.134, 0.236, 3.231, 0.386, 0.892, '#2a3633', 0.21)
  }
  for (let s of [-1, 1]) {
    const corner = frame(716.92 - 4.76 * s, 517.822, pi)
    for (let h of [4.544, 7.664, 10.91]) {
      corner.b(0, h, 1.096, 2.975, 0.105, 0.163, '#563b2d')
      for (let k of [-1, 1])
        corner.rail(k * 0.161, h + 0.094, 1.131, k * 1.112, h + 0.668, 1.131, 0.054, '#654837')
    }
  }
  bay.p(0, 1.531, 0.204, 15.851, 2.88, pane)
  bay.p(0, 3.168, 0.283, 7.152, 0.519, sign('CAFÉ     •     BOULANGERIE', black))
  for (const v of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const x = v * (3.68 + 0.755 * i)
      bay.b(x, 7.361, 1.097, 0.091, 6.539, 0.115, cream)
    }
  const horizon = art('distant windows', 512, 512, (g) => {
    const bg = g.createLinearGradient(0, 0, 0, 512)
    bg.addColorStop(0, '#969da4')
    bg.addColorStop(0.5, '#a9a49c')
    bg.addColorStop(1, '#8d8780')
    g.rectFill(bg)
    for (let j = 0; j < 14; j++) {
      const y = j * 36.57
      g.rectFill('#6f7479', 0, y, 512, 5)
      for (let i = 0; i < 11; i++) {
        const x = i * 46.55 + 4
        const gl = g.createLinearGradient(x, y + 6, x, y + 32)
        const lit = rnd() > 0.22
        gl.addColorStop(0, lit ? '#5f778b' : '#7b8790')
        gl.addColorStop(0.55, lit ? '#475c6e' : '#64717a')
        gl.addColorStop(1, lit ? '#708496' : '#858e93')
        g.rectFill(gl, x, y + 6, 37, 25)
        g.rectFill('#ffffff1f', x + 2, y + 7, 33, 5)
      }
    }
    grain(g, 14)
  })
  for (const [x, z, w, h, tint] of [
    [768, 481, 18, 20, '#9b9387'],
    [781, 470, 34, 36, '#a59e96'],
    [718, 553, 28, 38, '#979da2'],
    [712, 442, 27, 45, '#9f988f'],
    [844, 459, 16, 20, '#a29688'],
    [861, 531, 18, 24, '#9299a0'],
    [815, 561, 26, 35, '#9c968d'],
    // Richer downtown / CHUM-direction east skyline visible beyond Rue Clark.
    [878, 490, 22, 34, '#949fa8'],
    [896, 518, 24, 46, '#a99f93'],
    [912, 474, 26, 54, '#8896a3'],
    [926, 504, 20, 39, '#b1a394'],
  ]) {
    const l = frame(x, z, x > 760 ? -q : q)
    l.b(0, h / 2, -7, w, h, 14, tint)
    l.p(0, h / 2, 0.018, w, h, horizon, tint === '#8896a3' ? '#c8d6e2' : '#f2eee8')
    // Subtle rooftop cornice and mechanical penthouse silhouette.
    l.b(0, h + 0.35, -7, w + 0.5, 0.7, 14.4, '#6d6b68')
    l.b(w * 0.12, h + 2.2, -7.2, w * 0.42, 3.2, 6.4, '#7d7b77')
    for (let v of [-1, 1]) P(...l.pos(v * (w / 2 + 0.02), h / 2, -7), 14, h, horizon, l.ry + v * q)
  }
  for (let i = -5; i <= 5; i++) {
    const x = 736 + i * 15.5
    for (const s of [-1, 1]) {
      const h = 24 + 38 * rnd()
      const l = frame(x, 511 + s * (i === 0 ? 113 : 92 + 9 * rnd()), s > 0 ? pi : 0)
      l.b(0, h / 2, -7, 16, h, 14, '#8d8982')
      l.p(0, h / 2, 0.014, 15.661, h, horizon)
    }
  }
  for (let s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const z = 540 + 17 * i
      building(frame(737 + s * 11.6, z, s > 0 ? -q : q), 16.93, 11 + 3 * i, '#b49673', 4, 10)
      building(
        frame(733 + s * 11.6, 448 - i * 14.57, s > 0 ? -q : q),
        14.546,
        14 + 2 * i,
        '#96705f',
        4,
        10,
      )
    }
  finish()
  await pause()

  const leaves = art('honey locust', 512, 512, (g) => {
    // Build an irregular branching silhouette with a lush leafy interior so canopies
    // never show a hollow twig-wheel hole while still casting dappled street shadows.
    const palette = ['#477639', '#75993c', '#385227', '#739749', '#88a944', '#46682b']
    function cluster(cx, cy, count, spread) {
      for (let j = 0; j < count; j++) {
        const r = Math.sqrt(rnd()) * spread,
          t = rnd() * 6.28
        g.save()
        g.translate(cx + r * Math.cos(t), cy + r * Math.sin(t))
        g.rotate(t)
        g.fillStyle = palette[Math.floor(rnd() * palette.length)]
        g.beginPath()
        g.ellipse(0, 0, 2.8 + rnd() * 3.1, 5.8 + rnd() * 4.6, 0, 0, pi * 2)
        g.fill()
        g.restore()
      }
    }
    function sprig(x, y, len, angle, d) {
      const X = x + len * Math.sin(angle),
        Y = y - len * Math.cos(angle)
      g.line(x, y, X, Y, '#4f492c', 0.46 + d * 0.85)
      if (d <= 3) cluster(X, Y, d <= 2 ? 22 : 14, d <= 2 ? 27 : 22)
      if (d > 0)
        for (let i of [-1, 1])
          sprig(X, Y, len * (0.61 + 0.19 * rnd()), angle + i * (0.264 + rnd() * 0.72), d - 1)
    }
    for (let i = 0; i < 7; i++) sprig(256, 277, 52 + rnd() * 20, i * 0.897 + 0.15, 4)
    cluster(256, 277, 68, 72)
  })
  // Replace faceted planter shrubs outside 1100 Saint-Urbain with layered foliage cards.
  for (let i = 0; i < 24; i++) {
    const u = 4.18 + i * 0.214,
      v = -0.22 - ((i % 3) - 1) * 0.32
    const sz = 0.78 + 0.26 * rnd()
    for (let k = 0; k < 2; k++) {
      P(
        ...portal.pos(u + (rnd() - 0.5) * 0.18, 1.18 + rnd() * 0.34, v),
        sz,
        sz * 0.92,
        leaves,
        i * 1.1 + k * q,
        ['#4f6e3d', '#638348', '#3f5a31', '#749450'][(i + k) % 4],
        (k ? 0.32 : -0.26) + (rnd() - 0.5) * 0.24,
      )
    }
  }
  function tree(x, z, r) {
    const H = 2.176 + r * 0.2
    const { b, p } = frame(x, z, 0)
    b(0, 0.008, 0, 1.34, 0.019, 1.34, '#53473e')
    for (let j = -6; j <= 6; j++) b(0.096 * j, 0.024, 0, 0.046, 0.023, 1.285, '#383a34')
    C(x, base + H / 2, z, 0.198, H, '#554537', 0.132, 9)
    for (let j = 0; j < 11; j++) {
      const theta = j * 2.399 + 0.46 * rnd(),
        vx = Math.cos(theta),
        vz = Math.sin(theta)
      const len = r * (0.36 + rnd() * 0.581),
        y = base + H + 1.184 + rnd() * r * 0.95
      const A = [x + vx * len * 0.41, y - 0.881, z + vz * len * 0.41],
        D = [x + vx * len, y, z + vz * len]
      R([x, base + H - 0.737 * rnd(), z], A, 0.079, '#44392d')
      R(A, D, 0.037, '#493a2c')
      for (let k = 0; k < 4; k++) {
        const size = r * (0.731 + rnd() * 0.46)
        P(
          D[0] + rnd() * 0.71 - 0.34,
          y + rnd() * 1.578 - 0.6,
          D[2] + rnd() * 0.782 - 0.371,
          size,
          size,
          leaves,
          theta + 1.853 * k,
          ['#c0d799', '#96bb86', '#f5edb1', '#e0fbb2'][k],
          rnd() * 1.15 - 0.58,
        )
      }
    }
    S(x, base, z, 4.31, 3.41, 0.59)
  }
  for (const [u, v, r] of [
    [92.27, -7.76, 4.63],
    [93.49, -13.15, 4.595],
    [101.2, -14.81, 4.24],
    [91.99, -21, 4.7],
    [104.75, -8.91, 4.45],
    [111, -4.7, 4.4],
    [-35, 2.64, 3.45],
    [-45, -3.165, 4.451],
    [-56, 2.971, 3.752],
    [-62, 2.885, 3.417],
  ]) {
    const { x, z } = streetPoint(u, v)
    tree(x, z, r)
  }
  for (const args of plazaTrees) tree(...args)
  for (const [u, v, r] of alleyTrees) {
    const p = streetPoint(u, v)
    tree(p.x, p.z, r)
  }
  function seat({ b, pos, ry }, stone = false) {
    if (stone) {
      b(0, 0.185, 0, 2.29, 0.359, 0.613, '#564f4e')
      b(0, 0.377, 0, 2.3, 0.042, 0.62, '#393538')
    } else
      for (const s of [-1, 1]) {
        b(s * 0.864, 0.23, 0, 0.109, 0.426, 0.49, black)
        b(s * 0.864, 0.047, 0, 0.194, 0.078, 0.643, black)
      }
    const wood = ['#895237', '#965636', '#77452e', '#9b6340']
    for (let j = 0; j < 8; j++) b(0, 0.437, (j - 3.5) * 0.079, 2.32, 0.069, 0.072, wood[j % 4])
    for (let j = 0; j < 5; j++)
      b(0, 0.532 + j * 0.079, -0.249 - 0.012 * j, 2.32, 0.072, 0.05, wood[(j + 1) % 4], -0.157)
    for (let s of [-1, 1]) {
      b(s * 0.882, 0.642, -0.306, 0.033, 0.526, 0.047, black, -0.16)
      for (let i = 0; i < 5; i++)
        C(...pos(s * 0.882, 0.47, 0.115 - 0.079 * i), 0.008, 0.008, metal, 0.008, 6)
      const [x, y, z] = pos(s * 0.75, 0, 0)
      const shadow = S(x, y, z, 2.613, 1.373, 0.71)
      shadow.rotation.order = 'YXZ'
      shadow.rotation.y = ry
    }
  }
  for (const [u, v] of benches) seat(lane(u, v), true)
  for (const z of westSeats) seat(frame(750.31, z, -q))
  for (const [x, z] of lamps) {
    C(x, base + 2.154, z, 0.079, 4.308, black, 0.055)
    C(x, base + 0.253, z, 0.133, 0.501, black)
    for (let s of [-1, 1]) {
      add(
        new T.SphereGeometry(0.244, 14, 10),
        x,
        base + 4.349,
        z + s * 0.373,
        0,
        0,
        0,
        '#f4e5b9',
        null,
        true,
      )
      C(x, base + 4.141, z + s * 0.373, 0.178, 0.088, black)
    }
    B(x, base + 4.058, z, 0.149, 0.091, 1.045, black)
    for (const side of [-1, 1])
      R([x, base + 3.936, z + side * 0.181], [x, base + 4.076, z + side * 0.278], 0.017, black)
    for (const v of [-1, 1])
      add(new T.TorusGeometry(0.172, 0.027, 5, 12), x, base + 3.611, z + v * 0.164, 0, q, 0, '#388678')
  }
  for (const [x, z, s] of [
    [730.55, 506.9, 1],
    [731.23, 519.11, 1],
    [742.36, 505.82, -1],
    [742.79, 515.77, -1],
  ]) {
    C(x, base + 2.55, z, 0.084, 5.1, black)
    C(x, base + 0.216, z, 0.154, 0.432, black)
    const l = frame(x, z, s * q)
    for (let i = 0; i < 3; i++) {
      l.b(0, 3.74 + 0.31 * i, 0.116, 0.321, 0.316, 0.311, black)
      C(...l.pos(0, 3.74 + 0.31 * i, 0.243), 0.12, 0.15, black)
      add(
        new T.CylinderGeometry(0.115, 0.115, 0.088, 16),
        ...l.pos(0, 3.74 + 0.31 * i, 0.321),
        q,
        s * q,
        0,
        i === 2 ? '#fb3515' : '#241d1c',
        null,
        true,
      )
      l.b(0, 3.869 + 0.31 * i, 0.351, 0.313, 0.035, 0.272, black)
    }
    // Square countdown housing below the walking figure, plus the
    // perpendicular signal facing traffic on rue Saint-Urbain.
    const atCorner = frame(x, z, 0.026)
    atCorner.b(0.308, 4.044, 0, 0.308, 0.969, 0.314, black)
    atCorner.rail(0.01, 3.712, 0, 0.329, 3.712, 0, 0.053, black)
    for (let i = 0; i < 3; i++) {
      add(
        new T.CylinderGeometry(0.106, 0.106, 0.085, 20),
        ...atCorner.pos(0.308, 3.74 + i * 0.31, -0.191),
        q,
        0,
        0,
        i === 2 ? '#db311c' : '#2c2927',
        null,
        true,
      )
      atCorner.b(0.308, 3.858 + i * 0.31, -0.226, 0.293, 0.038, 0.197, black)
    }
    l.b(0, 2.584, 0.194, 0.454, 0.368, 0.317, black)
    const led = art('countdown', 140, 104, (g) => {
      g.rectFill('#181719')
      for (const x of [38, 98]) for (const y of [13, 47, 81]) g.rectFill('#ee9d46', x - 17, y, 34, 7)
      for (const x of [52, 81, 111]) g.rectFill('#ff9633', x, 19, 7, 29)
      for (const x of [23, 81, 111]) g.rectFill('#ff9633', x, 51, 7, 31)
    })
    l.p(0, 2.585, 0.359, 0.402, 0.317, led)
    l.b(0, 3.054, 0.195, 0.454, 0.648, 0.31, black)
    const walk = art('pedestrian', 128, 170, (g) => {
      g.rectFill('#141316')
      g.disc(64, 25, 12, 'white')
      for (const [x, y, X, Y] of [
        [62, 44, 68, 87],
        [56, 48, 31, 87],
        [63, 47, 97, 76],
        [65, 84, 38, 127],
        [66, 84, 94, 128],
      ])
        g.line(x, y, X, Y, 'white', 11)
    })
    l.p(0, 3.073, 0.355, 0.425, 0.58, walk)
    if (s < 0) {
      // Mount street blade cleanly above the signal head on a double-sided backing.
      l.b(-0.79, 4.96, 0, 1.44, 0.27, 0.036, black)
      l.rail(-0.08, 4.96, 0, 0, 4.96, 0, 0.02, black)
      l.p(-0.79, 4.96, 0.022, 1.396, 0.237, sign('Saint-Urbain', cream, black))
      P(...l.pos(-0.79, 4.96, -0.022), 1.396, 0.237, sign('Saint-Urbain', cream, black), l.ry + pi)
    }
  }
  const ad = frame(744.22, 505.48, -q)
  C(744.22, base + 1.526, 505.48, 0.538, 3.052, '#565355')
  for (const h of [0.74, 2.776, 3.04]) C(744.22, base + h, 505.48, 0.584, 0.078, metal)
  ad.p(
    0,
    1.775,
    0.55,
    0.742,
    1.873,
    art('place poster', 320, 720, (g) => {
      g.rectFill('#313271')
      g.type('MONTRÉAL', 160, 81, 39)
      for (let i = 0; i < 9; i++)
        g.disc(143 + Math.cos(i) * 68, 289 + i * 36, 61, ['#d35b55', '#6baeae', '#fac869'][i % 3])
    }),
  )
  for (const [x, z] of cornerBins) {
    C(x, base + 0.446, z, 0.286, 0.887, black)
    for (let j = 0; j < 15; j++)
      B(
        x + Math.cos(j * 0.419) * 0.289,
        base + 0.436,
        z + Math.sin(j * 0.419) * 0.289,
        0.086,
        0.784,
        0.077,
        '#834c30',
        -j * 0.419,
      )
    const recycle = x === 744.13
    C(x, base + 0.862, z, 0.311, 0.065, recycle ? '#87ac38' : '#878889')
    C(x, base + 0.929, z, 0.244, 0.084, recycle ? '#8cac37' : metal, 0.195)
    C(x, base + 0.974, z, 0.152, 0.011, black)
    S(x, base, z, 1.3, 1.268, 0.7)
  }
  for (const [bi, [u, v]] of boards.entries()) {
    const l = lane(u, v, -q - 0.17 * Math.sign(v))
    const boardTex = menuCard(bi + (v < 0 ? 1 : 0))
    l.b(0, 0.61, 0, 0.69, 1.224, 0.083, black, -0.152)
    l.p(0, 0.619, 0.061, 0.642, 1.127, boardTex, 'white', 0, -0.152)
    l.p(0, 0.619, -0.064, 0.642, 1.127, boardTex, 'white', 0, -0.152)
    for (const side of [-1, 1]) l.rail(side * 0.326, 1.18, -0.074, side * 0.326, 0, -0.39, 0.022, metal)
  }
  // Slender lighting standards and two lengthwise strings of small lanterns under the canopy.
  for (let u = 8; u < 78; u += 16.2) {
    const l = lane(u, 3.841)
    l.b(0, 3.61, 0, 0.132, 7.221, 0.132, metal)
    l.b(0, 6.857, -1.776, 0.094, 0.054, 3.581, metal)
    l.b(0, 6.806, -3.197, 0.261, 0.059, 0.758, cream)
    for (let j = 0; j < 4; j++)
      add(
        new T.TorusGeometry(0.111, 0.013, 5, 11),
        ...l.pos(0, 6.594 - j * 0.173, -2.98),
        0,
        q + a,
        0,
        metal,
      )
  }
  // Transverse anchor wires between building facades and light standards at each span peak.
  for (const u of [8, 24.2, 40.4, 56.6, 72.8]) {
    const span = lane(u, 0)
    span.rail(0, 5.917, -4.55, 0, 5.917, 4.55, 0.012, black)
  }
  for (let side of [-1, 1]) {
    const l = lane(0, side * 1.129)
    const spanStart = 8,
      spanEnd = 72.8
    const h = (t) => 5.917 - 0.52 * Math.sin((((t - spanStart) % 16.2) * pi) / 16.2)
    for (let u = spanStart; u < spanEnd - 0.01; u += 2.7) {
      const next = Math.min(spanEnd, u + 2.7)
      l.rail(u, h(u), 0, next, h(next), 0, 0.014, black)
      for (let b = -1; b <= 1; b++) {
        const t = u + b * 0.9
        if (t < spanStart + 0.25 || t > spanEnd - 0.25) continue
        add(
          new T.SphereGeometry(0.027, 5, 4),
          ...l.pos(t, h(t) - 0.053, 0),
          0,
          0,
          0,
          '#fff3bd',
          null,
          true,
        )
        l.b(t, h(t) - 0.023, 0, 0.021, 0.088, 0.026, black)
      }
      if (u < 25 || u > 73 || side === 1) continue
      let [x, y, z] = l.pos(u, h(u) - 0.391, 0)
      C(x, y + 0.147, z, 0.018, 0.589, black)
      add(
        new T.SphereGeometry(0.159, 12, 10).scale(1, 1.595, 1),
        x,
        y,
        z,
        0,
        0,
        0,
        '#ed4430',
        null,
        true,
      )
      for (let s of [-1, 1]) C(x, y + 0.221 * s, z, 0.098, 0.053, '#f3b651')
      for (let j = 0; j < 11; j++) {
        const h = (j - 5) * 0.036
        add(
          new T.TorusGeometry(0.16 * Math.sqrt(1 - (h * h) / 0.064), 0.0031, 4, 12),
          x,
          y + h,
          z,
          q,
          0,
          0,
          '#b73629',
        )
      }
      C(x, y - 0.321, z, 0.023, 0.206, '#d46928')
    }
  }
  // Summer walk, 3:17–3:32. Docked bikes run north along the curb.
  for (let i = 0; i < 21; i++) {
    const z = 485.02 - 0.747 * i,
      x = 731.34 + (z - 485) * 0.023
    const dock = frame(x, z, 0)
    dock.b(-0.283, 0.401, 0.006, 0.376, 1.031, 0.207, '#5a6467')
    dock.b(-0.314, 0.428, 0.007, 0.392, 0.915, 0.225, '#b95526')
    dock.b(-0.338, 0.897, 0, 0.427, 0.119, 0.241, '#959891')
    dock.b(0.2, -0.082, 0, 2.31, 0.095, 0.734, '#46474b')
    if (i % 4 === 1 || i === 0) continue
    const tint = i % 3 ? '#37445b' : '#59758c'
    for (let u of [-0.252, 0.805]) {
      add(new T.TorusGeometry(0.315, 0.032, 6, 24), ...dock.pos(u, 0.238, 0), 0, 0, 0, black)
      add(new T.TorusGeometry(0.292, 0.012, 4, 24), ...dock.pos(u, 0.238, 0), 0, 0, 0, metal)
      for (let k = 0; k < 6; k++) {
        const dx = 0.289 * Math.cos(k * 0.524),
          dy = 0.289 * Math.sin(k * 0.524)
        dock.rail(u - dx, 0.238 - dy, 0, u + dx, 0.238 + dy, 0, 0.0039, metal)
      }
    }
    dock.rail(-0.252, 0.238, 0, -0.068, 0.902, 0, 0.029, metal)
    dock.rail(-0.122, 0.661, 0, 0.285, 0.197, 0, 0.048, tint)
    dock.rail(0.285, 0.197, 0, 0.805, 0.238, 0, 0.03, tint)
    dock.rail(0.805, 0.238, 0, 0.422, 0.592, 0, 0.026, tint)
    dock.rail(0.281, 0.182, 0, 0.495, 0.797, 0, 0.028, metal)
    dock.b(0.492, 0.8, 0, 0.237, 0.069, 0.165, black)
    dock.b(-0.061, 0.913, 0, 0.053, 0.036, 0.456, black)
    dock.b(-0.304, 0.696, 0, 0.264, 0.211, 0.33, black)
    dock.b(0.672, 0.483, 0, 0.329, 0.137, 0.068, tint)
  }
  // Planters, paired streetlights and stone paving at the mouth of the square.
  for (let [X, Z] of flowerTubs) {
    C(X, base + 0.304, Z, 0.433, 0.608, '#a59379', 0.558, 18)
    C(X, base + 0.615, Z, 0.581, 0.087, '#cab69a', 0.579, 18)
    C(X, base + 0.663, Z, 0.523, 0.016, '#4a3b31', 0.523, 18)
    for (let j = 0; j < 47; j++) {
      const t = 2.39 * j,
        r = Math.sqrt(j / 47) * 0.523,
        x = X + Math.cos(t) * r,
        z = Z + Math.sin(t) * r,
        h = base + 0.75 + (1 - r) * rnd() * 0.54
      R([X + (x - X) * 0.66, base + 0.656, Z + (z - Z) * 0.66], [x, h, z], 0.012, '#6d8133')
      add(
        new T.IcosahedronGeometry(0.088, 0).scale(0.64, 1.71, 1),
        x,
        h - 0.11,
        z,
        0.6,
        t,
        0.65,
        j % 3 ? '#69762e' : '#919d46',
      )
      if (j % 3 === 0)
        add(new T.IcosahedronGeometry(0.059, 0), x, h, z, 0, t, 0, j % 2 ? '#eb882d' : '#d6b5e2')
    }
  }
  finish()
  await pause()
  // Street signs face both directions, with service brackets and lit shop windows.
  function projecting(u, side, h, w, H, text, bg, color) {
    const l = lane(u, side * 3.843)
    for (let dy of [-0.33, 0.33])
      l.rail(0, h + H * dy, side * w * 0.39, 0, h + H * dy, side * 1.04, 0.025, black)
    l.b(0, h, 0, 0.146, H + 0.081, w + 0.062, black)
    const lettering = art('blade-' + text, 384, 512, (g) => {
      g.rectFill(bg)
      g.rectFill('#eee6d4', 11, 10, 362, 492)
      g.rectFill(bg, 16, 16, 352, 480)
      let words = text.split('|')
      words.forEach((s, i) =>
        g.type(
          s,
          192,
          260 + (i - (words.length - 1) * 0.5) * 104,
          words.length > 2 ? 76 : 84,
          color,
          'center',
          '700 @ Arial',
          318,
        ),
      )
      grain(g, 12)
    })
    for (let d of [-1, 1]) P(...l.pos(d * 0.079, h, 0), w, H, lettering, a + d * q)
  }
  projecting(47.87, 1, 4.34, 0.833, 1.263, 'PHỞ|VIỆT NAM', '#42745a', cream)
  projecting(61.11, 1, 4.313, 0.78, 1.146, 'TEASHOP|＃|茶', '#ecb849', '#302721')
  projecting(55.316, 1, 3.91, 0.747, 1.38, 'SOUVENIRS|MONTRÉAL', '#514239', cream)
  projecting(70.37, -1, 4.145, 0.94, 1.355, 'Chez Chili|川菜', '#603d39', '#ffe3c7')
  projecting(26.02, 1, 4.174, 0.767, 1.267, 'THÉ|茶', '#264642', cream)
  projecting(16.52, -1, 4.28, 0.721, 1.16, 'Harmonie|西餅', '#4a3831', cream)
  // Stone storefront with a sloping fabric valance at the first bakery.
  const bakery = lane(12.055, -4.671)
  for (let u of [-5, 4.944, -2.867]) {
    bakery.b(u, 1.864, 0.339, 0.355, 3.718, 0.615, '#cdbba8')
    for (let j = 1; j < 11; j++) bakery.b(u, 0.353 * j, 0.651, 0.363, 0.012, 0.017, '#9c8771')
    bakery.b(u, 2.321, 0.672, 0.168, 0.264, 0.117, black)
    bakery.b(u, 2.32, 0.734, 0.123, 0.22, 0.041, '#ffe9b7')
  }
  for (let k = 0; k < 21; k++)
    bakery.b(-4.85 + 0.486 * k, 3.672, 0.489, 0.474, 0.051, 1.019, '#635249', 0.451)
  // July 2025. Numbered stone reveal, twin fire department connections,
  // globe lights in the bakery and the deep blue tea shop opposite.
  bakery.b(-4.849, 1.494, 0.658, 0.464, 2.974, 0.095, '#d9cbb8')
  bakery.p(
    -4.849,
    1.672,
    0.712,
    0.271,
    0.168,
    art('address 83', 224, 148, (g) => {
      g.rectFill('#d9cbb8')
      g.type('83', 112, 76, 97, '#483c32', 'center', 'bold @ Arial')
    }),
  )
  bakery.p(
    4.937,
    1.538,
    0.675,
    0.205,
    0.282,
    art('standpipe', 96, 132, (g) => {
      g.rectFill('#be3735')
      g.type('F', 48, 64, 73, cream)
    }),
  )
  for (const j of [-1, 1]) {
    const X = 4.938 + j * 0.081
    bakery.rail(X, 0.079, 0.724, X, 0.846, 0.724, 0.038, metal)
    bakery.rail(X, 0.842, 0.717, X, 0.842, 0.855, 0.054, metal)
    bakery.b(X, 0.838, 0.862, 0.108, 0.108, 0.051, '#a44736')
    bakery.rail(X - 0.084, 0.773, 0.764, X + 0.084, 0.773, 0.764, 0.015, black)
  }
  for (let i = 0; i < 9; i++) {
    const x = -2.31 + i * 0.762,
      y = 2.385 + 0.137 * Math.cos(i * 3.402)
    bakery.rail(x, 2.88, 0.318, x, y, 0.318, 0.008, '#393332')
    add(new T.SphereGeometry(0.105, 12, 8), ...bakery.pos(x, y, 0.318), 0, 0, 0, '#ffdc97', null, true)
  }
  const tea = lane(14.6, 4.67, pi)
  tea.p(
    0,
    3.293,
    0.959,
    5.26,
    0.571,
    art('tea fascia', 1280, 170, (g) => {
      g.rectFill('#202436')
      g.strokeStyle = '#e7d8c0'
      g.lineWidth = 2
      g.strokeRect(16, 12, 1248, 146)
      g.type('Yi FANG', 254, 89, 74, cream, 'center', '@ Georgia')
      g.type('一 芳', 535, 84, 43, '#ffcf7f')
      g.type('THÉ AUX FRUITS', 924, 61, 54, cream, 'center', 'bold @ Georgia')
      g.type('T A I W A N    F R U I T    T E A', 924, 118, 24, cream)
    }),
  )
  tea.p(0.17, 2.184, 0.498, 0.617, 0.257, sign('OUVERT', '#361d22', '#ff503f', 'bold @ Arial', 91))
  const ethan = lane(39.65, 4.67, pi)
  ethan.p(
    1.56,
    2.12,
    0.522,
    1.115,
    0.456,
    art('Ethan window', 480, 192, (g) => {
      g.rectFill('#463732')
      g.type('RÔTI', 240, 49, 58, cream)
      g.type('À EMPORTER', 240, 101, 34, cream)
      g.type('B.B.Q. Take-out', 240, 153, 36, cream)
    }),
  )
  const noEntry = art('delivery sign', 256, 384, (g) => {
    g.rectFill('#f6f2ef')
    g.disc(128, 124, 113, '#b52630')
    g.rectFill('white', 50, 102, 156, 39)
    for (let [i, s] of ['EXCEPTÉ', 'LIVRAISON', 'LOCALE'].entries())
      g.type(s, 128, 267 + i * 40, 34, black, 'center', 'bold @ Arial')
  })
  for (let d of [1, -1]) {
    const l = lane(d === 1 ? 5.025 : 79.659, d * 3.513, d === 1 ? -q : q)
    l.b(0, 1.527, 0, 0.061, 3.064, 0.068, metal)
    l.b(0, 2.656, 0, 0.482, 0.718, 0.045, '#aeadab')
    l.p(0, 2.656, 0.027, 0.467, 0.696, noEntry)
  }
  const jade = lane(51.29, -4.86)
  for (let i = -7; i <= 7; i++) {
    const u = i * 1.524
    for (let k of [-1, 1]) jade.rail(u, 1.854, 1.504, u + k * 0.418, 2.821, 1.545, 0.018, '#eeead5')
    jade.b(u, 2.761, 1.526, 0.269, 0.053, 0.121, black)
    for (let k of [-0.48, 0, 0.48])
      add(
        new T.SphereGeometry(0.043, 6, 4),
        ...jade.pos(u + k, 2.694, 1.546),
        0,
        0,
        0,
        '#ffedab',
        null,
        true,
      )
  }
  const pennant = lane(60.05, -3.171, -q)
  pennant.b(0, 4.491, 0, 0.703, 2.019, 0.055, '#d0762d')
  const flag = art('Jade flag', 144, 450, (g) => {
    g.rectFill('#d0762d')
    g.translate(72, 225)
    g.rotate(-q)
    g.type('BUFFET MONDIAL', 0, 0, 39, cream, 'center', '500 @ Arial', 405)
  })
  for (let side of [-1, 1])
    P(...pennant.pos(0, 4.49, 0.044 * side), 0.694, 1.99, flag, pennant.ry + (side < 0 ? pi : 0))
  // Goods spill into the edge of the street. Keep an open centre between the racks.
  for (let [u, v] of racks) {
    const l = lane(u, v)
    for (let x of [-0.687, 0.687]) {
      l.rail(x, 0.102, 0, x, 1.529, 0, 0.021, metal)
      l.b(x, 0.074, 0, 0.046, 0.048, 0.564, metal)
      for (let s of [-1, 1]) l.b(x, 0.031, s * 0.263, 0.072, 0.062, 0.049, black)
    }
    l.rail(-0.776, 1.532, 0, 0.776, 1.532, 0, 0.022, metal)
    for (let j = 0; j < 16; j++) {
      const x = -0.60 + j * 0.08,
        h = 0.56 + 0.18 * rnd(),
        tint = ['#b83730', '#dfc060', '#e7e4d8', '#2f3f54', '#265270', '#5f8780', '#383035', '#d99878'][
          Math.floor(rnd() * 8)
        ]
      l.rail(x, 1.522, 0, x, 1.425, 0, 0.008, metal)
      for (let s of [-1, 1]) l.rail(x, 1.425, 0, x, 1.365, s * 0.19, 0.011, '#8c6945')
      add(
        new RoundedBoxGeometry(0.052, h, 0.42, 2, 0.02),
        ...l.pos(x, 1.375 - h / 2, 0),
        0,
        l.ry,
        0,
        tint,
      )
      for (let s of [-1, 1]) {
        add(
          new RoundedBoxGeometry(0.05, 0.24, 0.13, 1, 0.016),
          ...l.pos(x, 1.245, s * 0.215),
          s * 0.22,
          l.ry,
          0,
          tint,
        )
      }
    }
  }
  for (let [u, v] of [
    [60.87, -2.981],
    [96.441, 2.768],
  ]) {
    const l = lane(u, v)
    C(...l.pos(0, 1.268, 0), 0.029, 2.531, metal)
    C(...l.pos(0, 2.454, 0), 1.194, 0.495, '#c43b39', 0.016, 8)
    C(...l.pos(0, 2.192, 0), 1.194, 0.108, '#a52429', 1.194, 8)
    l.b(0, 0.717, 0, 1.24, 0.093, 0.693, '#eee4d4')
    for (let x of [-0.481, 0.481]) l.b(x, 0.347, 0, 0.069, 0.694, 0.571, black)
    for (let k = -5; k < 6; k++)
      l.b(k * 0.104, 0.822, 0, 0.096, 0.114 + rnd() * 0.068, 0.206, k % 2 ? '#df9555' : '#f2e4bc')
  }
  for (let x of [4.72, 26.7, 75.5]) {
    const l = lane(x, 0.728)
    C(...l.pos(0, 0.009, 0), 0.344, 0.017, '#827e76', 0.344, 24)
    for (let k = -5; k <= 5; k++)
      l.b(0.052 * k, 0.021, 0, 0.019, 0.006, 0.538 * Math.sqrt(1 - (k / 6) ** 2), '#504f4e')
  }
  for (let u of [95, 99.38, 104.72, 109.55]) {
    const l = lane(u, -1.418)
    l.b(0, 0.786, 0, 2.117, 0.079, 0.826, '#d3b6a5')
    for (let x of [-0.765, 0.765])
      for (let z of [-0.344, 0.344]) l.b(x, 0.377, z, 0.07, 0.788, 0.07, metal)
    for (let j = -8; j < 9; j++)
      l.b(
        j * 0.117,
        0.922,
        0,
        0.091,
        0.112 + rnd() * 0.282,
        0.236,
        j % 3 === 0 ? '#53232c' : j % 3 === 1 ? '#cda875' : cream,
      )
  }
  for (let i = -1; i < 2; i++) {
    const l = lane(97.04 + i * 2.467, 4.615, pi)
    l.b(0, 1.561, 0.061, 2.476, 3.147, 0.297, black)
    l.p(0, 1.419, 0.227, 2.357, 2.723, stock(i + 3))
    l.b(0, 3.108, 0.369, 2.501, 0.274, 0.937, '#f9f5ed', 0.213)
    for (let j = -6; j < 7; j++) l.b(j * 0.193, 2.911, 0.838, 0.131, 0.144, 0.054, '#f6e5d7')
  }
  const cornerPost = lane(82.052, -3.295, -q)
  cornerPost.b(0, 2.91, 0, 0.102, 5.802, 0.11, metal)
  cornerPost.b(0, 4.1, 0, 1.64, 0.287, 0.09, metal)
  cornerPost.p(0, 4.1, 0.057, 1.601, 0.255, sign('rue Clark', cream, black, '500 @ Arial', 76))
  cornerPost.b(0, 3.701, 0, 1.336, 0.265, 0.103, black)
  cornerPost.p(0, 3.701, 0.061, 1.251, 0.251, sign('⟵', black, cream, '600 @ Arial', 119))
  finish()
  await pause()

  function parked(x, z, color, rot) {
    const l = frame(x, z, rot)
    const wagon = z % 3 === 0
    const rounded = (u, y, v, w, h, d, r, col) => {
      const shape = new RoundedBoxGeometry(w, h, d, 2, r)
      add(shape, ...l.pos(u, y, v), 0, rot, 0, col)
    }
    rounded(0, 0.521, 0, 1.828, 0.661, 4.581, 0.178, color)
    rounded(0, 0.777, -0.023, 1.797, 0.231, 4.364, 0.113, color)
    // Narrow the top of the cabin and rake the front and rear glass.
    const roof = wagon ? 1.583 : 1.446
    const y0 = 0.84,
      rise = roof - y0,
      rear = wagon ? -2.089 : -1.86,
      backRun = wagon ? 0.15 : 0.633
    const screen = new RoundedBoxGeometry(1.713, rise, 1.243 - rear, 2, 0.086)
    const v = screen.attributes.position
    for (let j = 0; j < v.count; j++) {
      const t = v.getY(j) / rise + 0.5
      v.setXYZ(
        j,
        v.getX(j) * (1 - t * 0.167),
        v.getY(j),
        v.getZ(j) + t * (v.getZ(j) > 0 ? -0.712 : backRun),
      )
    }
    screen.computeVertexNormals()
    add(screen, ...l.pos(0, y0 + rise / 2, (1.243 + rear) / 2), 0, rot, 0, '#344b60')
    const back = rear + backRun
    rounded(0, roof, (back + 0.54) / 2, 1.515, 0.104, 0.614 - back, 0.052, color)
    for (const side of [-1, 1]) {
      for (const [low, high] of [
        [1.196, 0.506],
        [rear + 0.083, back + 0.088],
        [-0.383, -0.361],
      ]) {
        l.rail(0.852 * side, 0.858, low, 0.714 * side, roof, high, 0.046, low === -0.383 ? black : color)
      }
      l.b(0.862 * side, 0.879, -0.373, 0.029, 0.033, 3.041, metal)
      l.b(0.918 * side, 0.536, -0.34, 0.009, 0.426, 0.012, black)
      for (const handle of [-1.169, -0.147])
        rounded(0.917 * side, 0.708, handle, 0.043, 0.046, 0.214, 0.018, metal)
      rounded(0.646 * side, 0.67, 2.245, 0.388, 0.146, 0.115, 0.055, cream)
      rounded(0.678 * side, 0.673, -2.262, 0.406, 0.153, 0.118, 0.047, '#af1520')
      rounded(0.941 * side, 1.001, 0.793, 0.254, 0.122, 0.175, 0.06, color)
      for (const k of [-1, 1]) {
        const wheel = new T.CylinderGeometry(0.338, 0.338, 0.272, 16)
        add(wheel, ...l.pos(side * 0.819, 0.319, 1.396 * k), 0, rot, q, '#1c2022')
        add(
          new T.CylinderGeometry(0.203, 0.203, 0.283, 12),
          ...l.pos(side * 0.819, 0.319, 1.396 * k),
          0,
          rot,
          q,
          metal,
        )
      }
    }
    l.b(0, 0.571, 2.295, 1.007, 0.283, 0.066, black)
    l.b(0, 0.368, 2.311, 1.686, 0.08, 0.071, '#505056')
    for (let i = 0; i < 3; i++) l.b(0, 0.525 + i * 0.063, 2.33, 0.915, 0.017, 0.028, metal)
    l.b(0, 0.46, -2.295, 0.556, 0.234, 0.019, black)
    l.b(0, 0.64, -2.297, 0.193, 0.043, 0.021, metal)
    l.b(0, 0.465, -2.309, 0.451, 0.199, 0.029, cream)
    S(x, base - 0.15, z, 3.81, 7.29, 0.997)
  }
  for (let [z, col] of [
    [451, '#5a6e75'],
    [470, '#989eab'],
    [460.51, '#dddcd6'],
    [497.22, '#d7d1c8'],
    [503.12, '#3a4752'],
    [526, '#31343a'],
    [544, '#9a3836'],
  ])
    parked(732.332 + 0.026 * (z - 511), z, col, 0.026)
  parked(740.112, 529.611, '#813440', 0.025)
  parked(740.137, 535.73, '#383d40', 0.025)
  parked(740.167, 546, '#dededd', 0.025)
  // Deliveries on Clark frame the pedestrian crossing, with a gap between them.
  for (const v of [-1, 1]) {
    const l = lane(v === 1 ? 87.39 : 85.14, 9.314 * v, v === 1 ? 0 : pi)
    l.b(0, 2.073, 0.67, 2.451, 2.542, 4.852, '#eeeeea')
    l.b(0, 1.472, -2.563, 2.285, 2.251, 1.729, '#dbdfdf')
    for (let s of [-1, 1]) {
      l.b(s * 1.155, 1.942, -2.584, 0.028, 0.762, 1.326, '#4b5561')
      l.b(s * 1.155, 1.366, -2.393, 0.041, 0.099, 0.266, black)
      l.b(s * 1.155, 0.621, -2.638, 0.158, 0.082, 1.316, metal)
      l.b(s * 1.231, 1.203, 0.593, 0.041, 0.039, 4.409, '#af4541')
      l.b(s * 1.231, 3.197, 0.593, 0.04, 0.048, 4.411, '#8d9189')
    }
    l.b(0, 1.915, -2.603, 2.302, 0.839, 1.366, '#3d4a50')
    l.b(0, 1.925, -3.439, 2.138, 0.924, 0.039, '#3b505d', -0.119)
    l.b(0, 1.928, -3.47, 0.046, 0.92, 0.053, black, -0.119)
    l.b(0, 0.716, -3.787, 2.301, 0.18, 0.169, metal)
    l.b(0, 0.715, -3.888, 0.428, 0.154, 0.038, cream)
    for (const k of [-1, 1]) {
      l.b(0.842 * k, 1.13, -3.828, 0.397, 0.213, 0.064, '#f4edca')
      l.b(k * 1.302, 1.909, -3.16, 0.206, 0.395, 0.122, black)
      l.b(k * 1.174, 1.78, -3.158, 0.317, 0.041, 0.081, black)
    }
    l.b(0, 0.706, 0, 2.231, 0.269, 6.51, black)
    l.b(0, 1.029, -3.536, 2.208, 0.561, 0.528, '#cecfd2')
    l.b(0, 1.149, -3.823, 1.167, 0.328, 0.056, black)
    for (let k of [-1, 1]) {
      P(
        ...l.pos(k * 1.247, 2.12, 0.538),
        3.868,
        0.623,
        sign('LIVRAISON   •   MONTRÉAL', cream, '#293c55'),
        l.ry + k * q,
      )
      for (let j of [2.08, -2.582]) {
        add(
          new T.CylinderGeometry(0.466, 0.466, 0.335, 14),
          ...l.pos(k * 1.061, 0.423, j),
          0,
          l.ry,
          q,
          black,
        )
        add(
          new T.CylinderGeometry(0.248, 0.248, 0.349, 12),
          ...l.pos(k * 1.061, 0.423, j),
          0,
          l.ry,
          q,
          metal,
        )
      }
    }
    S(...l.pos(0, 0, 0), 5, 8.516, 0.94)
  }
  finish()
  await pause()
  streetLight(scene, block, leaves)
}
