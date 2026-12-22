import { audio } from './sound.js'
import * as T from 'three'
import { stage, basic, half } from './engine.js'
import { paint, texture, metro, sign, stone, prints, grain, arrow } from './art.js'
import { block, cards, gates, height, high, flights, wells, shutterZ } from './route.js'
import { commuter } from './people.js'

const black = '#141d20',
  steel = '#7f8f90',
  cream = '#eee2c7',
  amber = '#ffab39',
  pi = Math.PI
export function world(scene) {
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
  const plaster = stone('#faf5eb', 3, 2, '#c6c2b9', 10),
    limestone = stone('#e2c8aa', 5, 1, '#80746a', 43)
  const blueGlass = stone('#b5dbe0', 5, 2, '#455861', 9)
  const metal = '#aeb6b8',
    milk = '#fffcf3',
    ink = '#171717'
  const posters = prints.map((c) => texture(c))
  const animate = []
  function mesh(mat, x, y, z, w, h, d) {
    const obj = new T.Mesh(new T.BoxGeometry(w, h, d), mat)
    obj.position.set(x, y, z)
    scene.add(obj)
    return obj
  }
  function flat(map, x, y, z, w, h, ry = 0) {
    const obj = new T.Mesh(new T.PlaneGeometry(w, h), basic(0xffffff, map))
    obj.position.set(x, y, z)
    obj.rotation.y = ry
    scene.add(obj)
    return obj
  }
  // Surface coordinates face towards the interior.
  function wall(x, y, z, w, h, ry, map = m.concrete, tint = '#d4d0c9', scale = 3.2) {
    P(x, y + h / 2, z, w, h, map, ry, tint, 0, scale)
    const u = Math.sin(ry),
      v = Math.cos(ry)
    B(x + 0.035 * u, y + 0.105, z + 0.035 * v, w, 0.21, 0.07, '#30383a', ry)
    B(x + 0.045 * u, y + 0.228, z + 0.045 * v, w, 0.02, 0.08, steel, ry)
    B(x + 0.05 * u, y + h - 0.13, z + 0.05 * v, w, 0.26, 0.1, black, ry)
  }
  function label(x, y, z, w, h, map, ry = 0, light = false) {
    const u = Math.sin(ry),
      v = Math.cos(ry)
    B(x, y, z, w + 0.095, h + 0.095, 0.12, black, ry)
    P(x + 0.064 * u, y, z + 0.064 * v, w, h, map, ry)
    if (light) G(x + 0.069 * u, y + h * 0.44, z + 0.069 * v, w * 1.3, h * 1.9, '#7a5631', ry)
  }
  function hanging(x, y, z, w, map, top, ry = 0, back = null) {
    for (const k of [-0.39, 0.39])
      C(x + Math.cos(ry) * k * w, (y + top) / 2, z - Math.sin(ry) * k * w, 0.025, top - y, black)
    label(x, y, z, w, w * 0.21875, map, ry)
    if (back) P(x - 0.064 * Math.sin(ry), y, z - 0.064 * Math.cos(ry), w, w * 0.21875, back, ry + pi)
  }
  function strip(x, y, z, len, ry = 0, c = '#fff6d8', w = 0.13) {
    B(x, y, z, len + 0.12, 0.115, w + 0.09, black, ry)
    B(x, y - 0.069, z, len, 0.06, w, c, ry, 0, 0, true)
    G(x, y - 0.12, z, len * 1.6, w * 7.5, '#bd7b38', ry, half)
    G(x, y - 0.115, z, len * 1.55, 0.64, '#76442a', ry)
  }
  function bench(x, y, z, ry = 0) {
    const a = Math.cos(ry),
      b = Math.sin(ry)
    for (let n = -3; n <= 3; n++)
      B(x + n * 0.082 * b, y + 0.45, z + n * 0.082 * a, 2.7, 0.08, 0.074, '#bf7743', ry)
    for (const f of [-1, 1]) {
      B(x + f * a, y + 0.21, z - f * b, 0.12, 0.42, 0.56, steel, ry)
      B(x + f * a, y + 0.035, z - f * b, 0.32, 0.07, 0.65, black, ry)
    }
    S(x, y, z, 4, 1.7)
    block(x, z, Math.abs(a) * 2.7 + Math.abs(b) * 0.58, Math.abs(b) * 2.7 + Math.abs(a) * 0.58)
  }
  function plant(x, y, z, size = 1) {
    C(x, y + 0.34 * size, z, 0.34 * size, 0.68 * size, '#b2a898', 0.47 * size, 16)
    C(x, y + 0.68 * size, z, 0.42 * size, 0.018, '#322921')
    for (let i = 0; i < 30; i++) {
      const a = i * 2.4,
        r = (0.12 + Math.random() * 0.44) * size,
        h = (0.58 + Math.random() * 0.72) * size
      add(
        new T.OctahedronGeometry(1).scale(size * 0.115, h / 2, size * 0.05),
        x + Math.sin(a) * r,
        y + 0.54 * size + h / 2,
        z + Math.cos(a) * r,
        r * 0.78,
        a,
        0,
        ['#427055', '#788d41', '#2e5840', '#94a751'][i % 4],
      )
    }
    S(x, y, z, 2 * size, 2 * size)
    block(x, z, 0.76 * size, 0.76 * size)
  }
  function flyer(x, y, z, i, ry = 0, w = 1.12) {
    label(x, y, z, w, w * 1.375, posters[i], ry)
    const u = Math.sin(ry),
      v = Math.cos(ry)
    B(x + 0.12 * u, y + w * 0.73, z + 0.12 * v, w + 0.16, 0.09, 0.27, '#383832', ry)
    B(x + 0.17 * u, y + w * 0.68, z + 0.17 * v, w, 0.022, 0.08, cream, ry, 0, 0, true)
    G(x + 0.086 * u, y + w * 0.5, z + 0.086 * v, w * 1.35, w, '#855b37', ry)
  }
  function clock(x, y, z, ry = 0) {
    const map = texture(
      paint(512, 512, (g) => {
        g.disc(256, 256, 255, '#1f2321')
        g.disc(256, 256, 232, '#ffefc9')
        for (let i = 0; i < 60; i++) {
          g.save()
          g.translate(256, 256)
          g.rotate((i * pi) / 30)
          g.rectFill(black, i % 5 ? -2 : -6, -218, i % 5 ? 4 : 12, i % 5 ? 18 : 44)
          g.restore()
        }
        g.disc(256, 256, 12, '#d22a19')
      }),
    )
    add(new T.CylinderGeometry(0.54, 0.54, 0.15, 56), x, y, z, half, ry, 0, black)
    const clock = flat(map, x + 0.076 * Math.sin(ry), y, z + 0.076 * Math.cos(ry), 1.08, 1.08, ry)
    clock.material.alphaTest = 0.3
    const hands = [
      ['#15191b', 0.245, 0.042],
      ['#15191b', 0.39, 0.026],
      ['#c42416', 0.43, 0.012],
    ].map(([col, h, w], i) => {
      const pivot = new T.Group()
      pivot.position.set(
        x + (0.083 + i * 0.007) * Math.sin(ry),
        y,
        z + (0.083 + i * 0.007) * Math.cos(ry),
      )
      pivot.rotation.y = ry
      scene.add(pivot)
      const hand = new T.Mesh(new T.BoxGeometry(w, h, 0.004), basic(col))
      hand.position.y = h / 2
      pivot.add(hand)
      return pivot
    })
    animate.push((t, collected, gameTime) => {
      const seconds = (20 * 60 + 52) * 60 + gameTime * 4
      hands.forEach((p, i) => (p.rotation.z = (-2 * pi * seconds) / [43200, 3600, 60][i]))
    })
  }
  function poststand({ x, z }, i) {
    const y = height(x, z)
    const ry = i === 2 ? -half : half * 0.68
    C(x, y + 0.44, z, 0.13, 0.88, black)
    C(x, y + 0.032, z, 0.33, 0.064, steel)
    B(x, y + 0.89, z, 0.8, 0.08, 0.5, black, ry)
    const obj = flat(posters[i], x, y + 1.32, z, 0.5, 0.687, ry)
    const halo = new T.Sprite(new T.SpriteMaterial({ map: null, transparent: true, depthWrite: false }))
    halo.material.map = texture(
      paint(128, 128, (g) => {
        const f = g.createRadialGradient(64, 64, 1, 64, 64, 64)
        f.addColorStop(0, '#ffcb5c99')
        f.addColorStop(1, '#ffa60000')
        g.rectFill(f)
      }),
    )
    halo.position.set(x, y + 1.3, z)
    halo.scale.setScalar(2.4)
    scene.add(halo)
    const pin = mesh(basic('#ffca54'), x, y + 1.89, z, 0.14, 0.14, 0.14)
    pin.rotation.z = pi / 4
    S(x, y, z, 1.9, 1.9)
    block(x, z, 0.64, 0.62)
    animate.push((t, collected) => {
      const on = !collected.has(i)
      obj.visible = halo.visible = pin.visible = on
      obj.position.y = y + 1.35 + 0.045 * Math.sin(t * 2.3 + i)
      pin.position.y = obj.position.y + 0.52
      pin.rotation.y = t * 1.8
      halo.material.opacity = 0.77 + 0.23 * Math.sin(t * 2)
    })
  }
  const mapArt = texture(
    paint(512, 688, (g) => {
      g.rectFill('#e9ebe2')
      g.rectFill('#17262f', 0, 0, 512, 88)
      metro(g, 43, 44, 26)
      g.type('Plan du réseau', 92, 48, 36, 'white', 'left')
      for (let i = 0; i < 42; i++)
        g.rectFill('#cdcfc0', Math.random() * 470, 110 + Math.random() * 510, 36, 32)
      const lines = [
        [
          [25, 550],
          [330, 245],
          [468, 245],
        ],
        [
          [34, 345],
          [180, 345],
          [310, 475],
          [490, 295],
        ],
        [
          [105, 575],
          [105, 432],
          [405, 132],
        ],
        [
          [50, 125],
          [230, 305],
          [463, 305],
        ],
      ]
      lines.forEach((l, i) => {
        for (let j = 1; j < l.length; j++) {
          const [x, y] = l[j - 1],
            [a, b] = l[j]
          g.line(x, y, a, b, ['#ee7926', '#218c49', '#306fa9', '#eaa219'][i], 13)
          for (let n = 1; n < 6; n++) g.disc(x + ((a - x) * n) / 6, y + ((b - y) * n) / 6, 3, '#fff')
          g.disc(a, b, 11, black)
          g.disc(a, b, 6, 'white')
        }
      })
      g.type('MONTRÉAL', 27, 638, 27, black, 'left')
    }),
  )

  // Position an object relative to a shopfront, sign or length of gallery.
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
  function ceiling(x, y, z, w, d, col = '#ece3d0') {
    B(x, y + 0.1, z, w, 0.2, d, col, 0, 0, 0, true)
    for (let a = x - w / 2 + 1.5; a < x + w / 2; a += 3)
      for (let b = z - d / 2 + 1.45; b < z + d / 2; b += 3) discLight(a, y, b)
  }
  function guide(
    x,
    y,
    z,
    ry,
    dir,
    text = 'Gare Centrale',
    sub = 'Trains   /   Halles de la Gare',
    top = y + 0.6,
    back = 'Centre Eaton',
  ) {
    const panel = (name, subtitle, angle) =>
      art(name + subtitle + angle, 1280, 172, (g) => {
        g.rectFill('#19191b')
        arrow(g, 96, 91, angle, 85, '#fff')
        g.type(name, 206, 68, 67, '#fffcf4', 'left', '500 @ Arial', 840)
        g.type(subtitle, 209, 132, 35, '#e6e6e2', 'left', '500 @ Arial', 840)
        g.line(1034, 30, 1034, 148, '#777', 2)
        g.type('RÉSO', 1154, 87, 44, '#fff')
      })
    const { b, p } = local(x, y, z, ry)
    for (const f of [-1, 1]) b(f * 1.82, (top - y) / 2, 0, 0.027, top - y, 0.026, ink)
    b(0, 0, 0, 4.4, 0.62, 0.165, ink)
    p(0, 0, 0.087, 4.32, 0.57, panel(text, sub, dir))
    local(x, y, z, ry + pi).p(0, 0, 0.087, 4.32, 0.57, panel(back, 'RÉSO   /   Montréal', -half))
  }
  function flight(x, z, up) {
    const top = 3.2,
      y = up < 0 ? top : 0,
      slope = Math.atan2(top * up, 7)
    // Stairs on the left, escalator on the right.
    // One moving belt and its contrasting safety lines, phase-locked to
    // the 0.56 m/s horizontal transport applied to the passenger.
    const count = 22,
      run = 7 / count,
      mat = new T.Matrix4()
    const belt = new T.InstancedMesh(
      new T.BoxGeometry(2.86, 0.18, run + 0.001),
      [
        basic('#404041'),
        basic('#404041'),
        basic('#545355'),
        basic(ink),
        basic('#302e30'),
        basic('#302e30'),
      ],
      count,
    )
    const edges = new T.InstancedMesh(new T.BoxGeometry(2.86, 0.017, 0.029), basic('#e6b02a'), count)
    scene.add(belt, edges)
    belt.frustumCulled = edges.frustumCulled = false
    animate.push((t, found, time, eye) => {
      belt.visible = edges.visible = Math.abs(eye.z - z) < 35
      if (!belt.visible) return
      for (let i = 0; i < count; i++) {
        const offset = ((i + 0.5) * run + t * 0.56) % 7,
          level = y + (up * top * offset) / 7
        belt.setMatrixAt(i, mat.makeTranslation(x + 1.55, level - 0.096, z - offset))
        edges.setMatrixAt(i, mat.makeTranslation(x + 1.55, level - 0.002, z - offset + up * 0.141))
      }
      belt.instanceMatrix.needsUpdate = edges.instanceMatrix.needsUpdate = true
    })
    for (const side of [-1, 1]) {
      const sx = x + side * 1.55
      B(sx, 1.39, z - 3.5, 3, 0.36, 7.8, '#211f20', 0, slope)
      if (side > 0) continue
      for (let i = 0; i < 22; i++) {
        const dz = ((i + 0.5) * 7) / 22,
          level = y + (up * top * (i + 0.5)) / 22
        B(sx, level - 0.088, z - dz, 2.86, 0.17, 0.322, '#aba79b')
        B(sx, level + 0.002, z - dz + up * 0.145, 2.86, 0.019, 0.033, '#c3beb1')
      }
    }
    for (const xx of [x - 3.03, x, x + 3.03]) {
      const rail = xx > x - 1
      if (rail) {
        B(xx, 1.91, z - 3.5, 0.19, 1, 7.73, '#929899', 0, slope)
        B(xx, 2.34, z - 3.5, 0.15, 0.08, 7.78, '#e2e1d8', 0, slope)
        B(xx, 2.49, z - 3.5, 0.15, 0.108, 7.8, '#161416', 0, slope)
        for (const f of [-1, 1])
          B(xx + f * 0.097, 1.77, z - 3.5, 0.012, 0.045, 7.66, '#fffbdb', 0, slope, 0, true)
      } else {
        R([xx, y + 0.88, z], [xx, top - y + 0.88, z - 7], 0.045, metal)
        for (let i = 0; i <= 7; i++) C(xx, y + (up * top * i) / 7 + 0.43, z - i, 0.028, 0.86, metal)
      }
    }
  }
  flights.forEach((a) => flight(...a))
  const y = high

  // McGill, modelled from platform photographs and the MAC indoor access guide.
  const band = art('McGill', 1024, 64, (g) => {
    g.rectFill('#131719')
    g.disc(385, 32, 21, '#008267')
    g.type('M c G I L L', 550, 35, 49, '#f6f5ec', 'center', '500 @ Arial')
  })
  const dots = art('edge', 128, 256, (g) => {
    g.rectFill('#dea821')
    for (let k = 0; k < 5; k++)
      for (let j = 0; j < 10; j++) {
        g.disc(13 + k * 25, 14 + j * 25, 7, '#976d1e')
        g.disc(12 + k * 25, 12 + j * 25, 6, '#edbc35')
        g.disc(11 + k * 25, 10 + j * 25, 3, '#ffdd6f')
      }
    grain(g, 30)
  })
  dots.wrapS = dots.wrapT = T.RepeatWrapping
  const marking = art('quai', 512, 162, (g) => {
    g.rectFill('#edb528')
    for (const i of [0, 1, 2]) arrow(g, 80 + 176 * i, 78, i === 1 ? half : -half, 95, '#212220')
    grain(g, 40)
  })
  function mcWall(x, z, rot, idx) {
    wall(x, 0, z, 5, 5.4, rot, limestone, '#faf4ec', 4)
    const { p, b, g } = local(x, 0, z, rot)
    p(0, 2.24, 0.02, 5, 0.272, band)
    b(0, 4.16, 0.105, 5, 2.32, 0.24, '#323339')
    b(0, 3.94, 0.24, 4.28, 1.87, 0.19, steel)
    p(0, 3.97, 0.341, 4.12, 1.67, blueGlass, '#cde3e1')
    for (const i of [-1, 0, 1]) b(i * 1.03, 3.97, 0.356, 0.027, 1.67, 0.04, steel)
    b(0, 3.22, 0.37, 4.04, 0.07, 0.052, '#f4ffff', true)
    g(0, 3.5, 0.39, 6, 2.75, '#659caa')
    if (idx % 2) {
      for (let j = -1; j <= 1; j++)
        label(
          ...local(x, 0, z, rot).pos(j * 1.19, 1.37, 0.09),
          1.03,
          1.32,
          j === 0 ? posters[0] : mapArt,
          rot,
        )
    } else {
      flyer(x + Math.sin(rot) * 0.11, 1.31, z, Math.abs(idx) % 4, rot, 1)
    }
  }
  // Independent platforms, two pairs of running rails and guide bars.
  B(9, -1.16, 1, 8, 0.18, 50, '#181816')
  for (const a of [7.55, 10.86]) {
    for (const f of [-1, 1]) {
      B(a + 0.72 * f, -0.87, 1, 0.11, 0.21, 50, '#8f8a81')
      B(a + 1.07 * f, -0.76, 1, 0.26, 0.38, 50, '#453a32')
      B(a + 1.37 * f, -0.58, 1, 0.07, 0.42, 50, '#898b8a')
    }
    for (let z = -23; z <= 26; z += 0.82) B(a, -1, z, 2.98, 0.1, 0.19, '#554e45')
  }
  B(16.2, -0.49, 1, 7.6, 0.98, 50, '#98816c')
  B(3.31, -0.5, -17, 5.38, 1, 14, '#826e5c')
  B(9.2, 5.59, 1, 7.1, 0.28, 50, '#16181a')
  for (const z of [-24, 26]) {
    if (z > 0) wall(-1, 0, z, 14, 5.5, pi, m.black)
    B(9.21, 2.2, z, 6.42, 7, 0.19, '#060609')
    wall(16.2, 0, z, 7.6, 5.5, z < 0 ? 0 : pi, m.marble)
    for (const a of [7.5, 10.7]) G(a, 1.25, z + (z > 0 ? -0.11 : 0.11), 0.6, 0.6, '#fb4720')
  }
  B(-1, 5.57, 8, 14, 0.32, 36, '#cbc3ac')
  B(3.32, 2.88, -17, 5.38, 0.4, 14, '#b7b5ad')
  B(16.2, 5.56, 1, 7.6, 0.32, 50, '#e7e2cc')
  for (let j = 0; j < 10; j++) {
    const z = 23.5 - j * 5
    if (z > -10) mcWall(-8, z, half, j)
    mcWall(20, z, -half, j + 1)
    for (const side of [-1, 1]) {
      const edge = side < 0 ? 6 : 12.4,
        x = edge + side * 2.3,
        h = side === -1 && z < -10 ? 2.68 : 5.4
      B(edge + side * 2.34, h - 0.32, z, 4.83, 0.65, 5.01, '#c0b296')
      B(edge + side * 2.25, h - 0.34, z + 2.38, 4.9, 0.8, 0.21, '#ab9d87')
      C(x, (h - 0.58) / 2, z, 0.337, h - 0.58, '#e44424', 0.337, 32)
      C(x, 0.13, z, 0.352, 0.26, '#6b3725', 0.352, 32)
      C(x, h - 0.77, z, 0.374, 0.17, '#8f2e18', 0.374, 24)
      S(x, 0, z, 2.7, 2.5)
      if (side === -1 && z > -10) block(x, z, 0.69, 0.69)
      for (const i of [0.6, 4.19]) {
        strip(edge + side * i, h - 0.785, z, 4.93, half, '#fffff4', 0.21)
        G(edge + side * i, h - 0.92, z, 1, 7, '#7a6648', 0, half)
      }
      if (z > -10 && side < 0) {
        B(-4.45, 5.03, z, 7.14, 0.83, 0.24, '#cfbea2')
        strip(-5.7, 4.66, z, 4.87, half, '#fff7de', 0.18)
      }
      B(edge + side * 0.42, 0.014, z, 0.86, 0.025, 5, '#dec388')
      P(edge + side * 0.286, 0.031, z, 0.48, 5, dots, 0, '#fff', -half, 0.74)
      P(edge + side * 0.829, 0.035, z, 1.5, 0.51, marking, side < 0 ? half : -half, 'white', -half)
    }
  }
  for (const z of [15.45, 4.76, -2.5]) {
    bench(-5.05, 0, z, half)
    bench(18.65, 0, z, -half)
  }
  B(3.32, 1.34, -23.94, 5.38, 2.66, 0.14, '#51473c')
  // Overpass is visible above the cars.
  B(11.5, 3.12, -13.62, 17, 0.44, 5.2, '#72665e')
  B(11.5, 4.46, -13.6, 17, 2.5, 5, '#272523')
  label(
    9,
    4.06,
    -11.02,
    6.45,
    1.01,
    lettering('●    1    Ligne verte    /    Angrignon', '#003f70', '#f2ffff', 74),
  )
  G(9, 4.27, -10.91, 9, 2.5, '#145da0')
  for (const i of [-1, 1]) {
    const x = -2.5 + i * 3.15
    wall(x, 0, -13.5, 7, 6.58, -i * half, limestone)
    if (i < 0) B(-6.825, 2.52, -10.04, 2.35, 5.81, 0.18, '#afa18b')
    else {
      B(3.325, 4.07, -10.04, 5.35, 2.75, 0.18, '#afa18b')
      B(0.73, 1.37, -17, 0.18, 2.74, 14, '#a9987b')
      R([0.97, 0.88, -10.42], [5.16, 0.88, -10.42], 0.038, steel)
      for (let a = 1; a < 5.4; a += 1.37) C(a, 0.44, -10.42, 0.036, 0.88, steel)
    }
    P(i < 0 ? -6.825 : 3.325, i < 0 ? 2.25 : 3.38, -9.94, i < 0 ? 2.35 : 5.35, 0.27, band)
  }
  // Opening for the continued platform to the right of the stairs.
  B(-2.5, 6.71, -13.5, 6.3, 0.24, 7, '#f2e6d4')
  B(-2.5, 5.98, -10.03, 6.38, 1.3, 0.22, '#998d78')
  strip(-2.5, 5.54, -12, 5.87)
  const exitSign = art('sortie', 1536, 110, (g) => {
    g.rectFill('#f9f9ed')
    g.type('Centre Eaton  ↗', 353, 58, 64, '#181818')
    g.rectFill('#222', 672, 0, 7, 110)
    g.type('McGill College  ↗', 937, 57, 57, '#19191b')
    g.rectFill('#c11a16', 1210, 0, 326, 110)
    g.type('SORTIE  ↗', 1373, 58, 48, 'white')
  })
  for (const [x, h, z] of [
    [-2.5, 3.19, -8.69],
    [-0.25, y + 2.72, -22.72],
  ]) {
    for (const f of [-1, 1])
      C(x + 2.9 * f, (h + (z > -10 ? 5.4 : 6.6)) / 2, z, 0.029, (z > -10 ? 5.4 : 6.6) - h, ink)
    label(x, h, z, 6.46, 0.48, exitSign)
    strip(x, h - 0.314, z, 6.45, 0, milk, 0.33)
    local(x, h, z, pi).p(
      0,
      0,
      0.067,
      6.45,
      0.48,
      lettering('●    McGill      /      Direction Angrignon', ink, milk, 73),
    )
  }
  const name = art('platform', 1024, 168, (g) => {
    g.rectFill('#111517')
    g.disc(167, 86, 42, '#00a874')
    g.type('M c G I L L', 580, 94, 103, '#f4f0e6')
  })
  for (const z of [19.7, 1.8]) {
    for (const f of [-1, 1]) C(0.55 + 1.59 * f, 4.17, z, 0.02, 2.41, ink)
    label(0.55, 3.16, z, 3.86, 0.63, name)
    local(0.55, 3.16, z, pi).p(0, 0, 0.064, 3.86, 0.63, name)
  }
  // Mezzanine. Fare gates leave clear lanes either side of the exit.
  ceiling(-1, y + 3.39, -23, 14, 12, '#c2b6a3')
  for (const f of [-1, 1]) {
    wall(-1 + f * 7, y, -23, 12, 3.39, -f * half, limestone)
    wall(f * 4.575 + (f < 0 ? -1 : 0), y, -29, f < 0 ? 4.85 : 2.85, 3.39, 0, plaster)
    wall(f < 0 ? -6.825 : 3.325, y, -17, f < 0 ? 2.35 : 5.35, 3.39, pi, limestone)
    for (const z of [-19, -25.8]) {
      const x = f * 4.64
      B(x, y + 1.69, z, 0.61, 3.4, 0.62, '#dfd1b7')
      B(x, y + 0.11, z, 0.65, 0.22, 0.65, steel)
      block(x, z, 0.65, 0.65)
      S(x, y, z, 2.1, 2.1)
    }
    flyer(f < 0 ? -6.46 : 4.84, y + 1.38, -28.85, f < 0 ? 2 : 1, 0, 1.48)
    strip(f * 2.6, y + 3.25, -23, 11.91, half)
  }
  for (let i = -5; i <= 3; i++) {
    const x = (i + 0.5) * 1.54
    B(x, y + 0.485, -21.45, 0.3, 0.97, 1.55, metal)
    B(x, y + 1, -21.45, 0.31, 0.095, 1.55, '#24272a')
    B(x, y + 0.94, -20.656, 0.23, 0.106, 0.045, i < -2 || i > 1 ? '#fe4022' : '#41fc82', 0, 0, 0, true)
    B(x, y + 1.06, -20.96, 0.19, 0.033, 0.3, '#3486c4')
    block(x, -21.45, 0.3, 1.55)
    if (i < -2 || i > 1) R([x, y + 0.81, -21.52], [x + 0.85, y + 0.82, -21.52], 0.035, metal)
  }

  // Québec-built blue cars. Glazing and the interior sit behind the outer doors.
  const train = new T.Group(),
    car = stage(train)
  scene.add(train)
  const windowArt = art('salon', 768, 512, (g) => {
    const fade = g.createLinearGradient(0, 0, 0, 512)
    for (const [s, c] of [
      [0, '#c8c8b3'],
      [0.08, '#fefff5'],
      [0.13, '#a5b1ae'],
      [0.67, '#747975'],
      [1, '#1a272b'],
    ])
      fade.addColorStop(s, c)
    g.rectFill(fade)
    for (const x of [0, 416]) {
      g.rectFill('#bdbba8', x, 82, 352, 270)
      g.rectFill('#324141', x + 14, 98, 326, 195)
      g.rectFill('#182529', x + 17, 104, 320, 174)
      g.rectFill('#36494a', x + 14, 144, 320, 54)
      g.rectFill('#ea431c77', x + 57, 101, 36, 170)
      g.rectFill('#2784b3', x + 5, 315, 292, 114)
      g.rectFill('#90c3ce', x + 6, 319, 290, 12)
      g.rectFill('#152731', x, 423, 317, 13)
    }
    for (const x of [50, 642]) {
      g.rectFill('#535652', x, 0, 19, 512)
      g.rectFill('#c4cfc7', x + 5, 0, 6, 512)
      g.rectFill('#ffdf6f', x - 5, 209, 28, 165)
    }
    g.disc(465, 253, 54, '#222327')
    g.disc(452, 401, 106, '#27272a')
    g.rectFill('#41656d35')
    for (let i = 0; i < 12; i++) g.line(i * 74, 0, i * 74 - 240, 512, '#e4efee0b', 32)
    grain(g, 21)
  })
  const fleet = art('fleet', 768, 192, (g) => {
    g.rectFill('#1764ab')
    metro(g, 128, 93, 66)
    g.type('stm', 358, 96, 111, 'white', 'center', 'italic bold @ Arial')
    g.type('10-584', 634, 97, 51, 'white')
  })
  for (let j = -3; j <= 3; j++) {
    const z = j * 14.4
    car.box(7.55, 1.04, z, 2.57, 2.69, 14.13, '#0e3757')
    car.box(7.55, 2.42, z, 2.7, 0.37, 14.1, '#288cd6')
    car.box(7.55, 2.18, z, 2.71, 0.15, 14.13, '#e4eef3')
    car.box(7.56, 0.38, z, 2.7, 0.75, 14.1, '#1764a8')
    car.box(7.53, 0.075, z, 2.68, 0.088, 14.07, '#acbfc3')
    car.box(7.55, 1.05, z, 2.25, 2.3, 14.4, '#323338')
    for (let k = -1; k <= 1; k++) {
      const a = z + 4.68 * k
      car.box(6.2, 1.46, a, 0.11, 1.32, 4.67, '#0c1417')
      car.plane(6.139, 1.49, a + 0.89, 2.28, 1.08, windowArt, -half, '#d5e0e4')
      car.plane(6.198, 0.44, a + 0.88, 1.45, 0.36, fleet, -half)
      for (const f of [-1, 1]) {
        const b = a - 1.37 + f * 0.397
        car.box(6.125, 1.083, b, 0.066, 2.11, 0.764, '#dbe2df')
        car.box(6.086, 1.51, b, 0.022, 1.16, 0.633, '#141718')
        car.plane(6.07, 1.52, b, 0.559, 1.079, windowArt, -half, '#a8b5b6')
        car.box(6.08, 0.53, b, 0.02, 0.59, 0.729, '#cdd4d0')
        car.box(6.087, 2.27, b, 0.025, 0.045, 0.532, '#ff9b51', 0, 0, 0, true)
      }
      car.box(6.18, 2.475, a, 0.018, 0.039, 4.67, '#75b7e9', 0, 0, 0, true)
    }
  }
  car.finish()
  let trainTime = 0,
    lastTrainTime = 0
  const moto = (t, home, eye) => {
    trainTime = home ? 0 : trainTime + t - lastTrainTime
    lastTrainTime = t
    const s = trainTime % 51
    train.position.z =
      s < 6 ? 0 : s < 27 ? -Math.min(138, 0.53 * (s - 6) ** 2) : Math.min(138, 0.53 * (51 - s) ** 2)
    train.visible = eye.z > -26 && Math.abs(train.position.z) < 82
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

  // Centre Eaton. The low exit opens onto the top of a down escalator.
  for (const f of [-1, 1]) {
    wall(f * 3.15, 0, -32.5, 7, 6.74, -f * half, plaster, '#fff')
    wall(f * 5.575, 0, -36, 4.85, 8.4, pi, plaster)
    wall(f * 6.25, 0, -60, 3.5, 3.58, 0, plaster)
    wall(f * 4, 0, -68, 1, 3.46, 0, plaster)
  }
  ceiling(0, 6.59, -32.5, 6.32, 7, '#f0ecdf')
  B(0, 7.54, -36, 6.32, 1.9, 0.2, '#e6ded1')
  guide(
    0,
    5.97,
    -27.94,
    0,
    -half,
    'Place Ville Marie',
    'Centre Eaton    /    Niveau Tunnel',
    6.58,
    'Métro McGill',
  )
  guide(
    -1.16,
    2.99,
    -39.83,
    0,
    -half,
    'Place Ville Marie',
    'Niveau Tunnel     •     Ascenseurs  ←',
    3.64,
    'Métro McGill',
  )
  guide(
    -1.7,
    2.85,
    -55.43,
    0,
    -half,
    'Place Ville Marie',
    'Tunnel     /     Gare Centrale',
    3.62,
    'Métro McGill',
  )
  const shopNames = [
    'M A T T   &   N A T',
    'BOUTIQUE   1861',
    'LES  THÉS',
    'ALDO',
    'L U M I È R E',
    'CAFÉ   DÉPÔT',
    'S I M O N S',
    'SPORT   EXPERTS',
  ]
  for (const f of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      if (k === 2 && f === -1) continue
      const j = k + (f === 1 ? 4 : 0)
      shop(f * 8, -39 - 6 * k, -f * half, 6, shopNames[j], [1, 2, 5, 1, 2, 5, 3, 1][j])
    }
    shop(f * 4.5, -64, -f * half, 8, f < 0 ? 'GLOBO' : 'LA  BAIE', f < 0 ? 1 : 2)
  }
  ceiling(0, 3.55, -64, 9, 8)
  ceiling(0, 3.61, -57, 16, 6)
  ceiling(-5.67, 3.61, -45, 4.66, 18)
  ceiling(6.61, 3.61, -45, 2.78, 18)
  B(0, 8.46, -54, 16, 9.72, 0.28, '#f0ebe0')
  const logo = lettering('CENTRE    EATON    DE    MONTRÉAL', '#efede6', '#201f1f', 63)
  label(0.6, 6.19, -53.69, 7.58, 1.28, logo)
  for (const f of [-1, 1]) {
    for (const h of [3.63, 7.72]) {
      const x = f === -1 ? -3.32 : 5.21
      B(x, h + 0.29, -45, 0.29, 0.68, 18, '#f7f5f0', 0, 0, 0, true)
      B(x - f * 0.15, h + 0.12, -45, 0.023, 0.061, 17.97, '#fff9da', 0, 0, 0, true)
      B(x, h + 1.69, -45, 0.094, 0.072, 18, '#262329')
      P(x, h + 1.17, -45, 18, 1.04, glazing, -f * half, 'white', 0, 0, 2)
      for (let i = 0; i < 13; i++) B(x, h + 1.16, -36 - i * 1.5, 0.041, 1.04, 0.045, metal)
      B((x + f * 9) / 2, h + 0.44, -45, 9 - Math.abs(x), 0.45, 18, '#f7f3ec')
      for (let i = 0; i < 3; i++)
        shop(
          f * 9,
          -39 - 6 * i,
          -f * half,
          6,
          ['COURS   MONT-ROYAL', 'M O D E', 'BAR   À   JUS'][i],
          i + 1,
          h + 0.67,
          3.38,
        )
    }
    wall(f * 8.2, 11.8, -45, 18, 2.48, -f * half, blueGlass, '#fff')
  }
  B(0, 14.28, -45, 18, 0.27, 18, '#dce7ee', 0, 0, 0, true)
  for (let z = -37; z > -54; z -= 2) B(0, 13.99, z, 18, 0.4, 0.113, '#cbd5d6')
  // Counter and product cases below the crossing escalators.
  block(3.34, -45.69, 2.84, 5.88)
  B(3.34, 0.57, -45.69, 2.84, 1.14, 5.88, '#403b39')
  B(3.34, 1.159, -45.69, 2.92, 0.12, 5.96, '#fffef5', 0, 0, 0, true)
  S(3.34, 0, -45.69, 6, 9)
  for (let i = 0; i < 3; i++) {
    label(1.89, 0.67, -43.88 - 1.82 * i, 1.68, 0.74, stock(i), -half, true)
    C(3.44, 1.56, -44 - i * 1.59, 0.053, 0.78, metal)
    label(3.44, 1.95, -44 - i * 1.59, 1.04, 0.68, menuBoard, -half)
  }
  for (let k = 0; k < 2; k++) {
    const sx = k === 0 ? 3.71 : 1.18,
      h = (k + 1) * 4.08,
      s = k === 0 ? 1 : -1
    B(sx, h + 2.02, -48.85, 2.29, 0.71, 10.67, '#b0afaa', 0, s * 0.413)
    for (let i = 0; i < 30; i++)
      B(sx, h + 2.41 + s * (i - 14.5) * 0.14, -48.85 - (i - 14.5) * 0.32, 1.89, 0.18, 0.33, '#2b2b2b')
    for (const f of [-1, 1]) {
      B(sx + f * 1.07, h + 2.98, -48.85, 0.057, 0.037, 10.67, '#fff', 0, s * 0.413, 0, true)
      B(sx + f * 1.07, h + 3.34, -48.85, 0.117, 0.102, 10.67, ink, 0, s * 0.413)
      add(
        new T.PlaneGeometry(10.45, 0.99),
        sx + f * 1.07,
        h + 2.82,
        -48.85,
        0,
        half,
        s * 0.413,
        'white',
        glazing,
        true,
        2,
      )
    }
  }

  // The crossing escalators rest on bridges between the two galleries.
  for (const [z, h] of [
    [-42.85, 4.22],
    [-53.21, 8.27],
    [-42.85, 12.33],
  ]) {
    B(0.91, h - 0.31, z, 8.51, 0.61, 2.54, '#f3eee4', 0, 0, 0, true)
    B(0.91, h - 0.36, z + 1.291, 8.55, 0.087, 0.036, '#fffadb', 0, 0, 0, true)
    B(0.91, h + 0.94, z + 1.22, 8.55, 0.085, 0.071, ink)
    P(0.91, h + 0.45, z + 1.22, 8.52, 0.94, glazing, 0, '#fff', 0, 0, 2)
    for (let a = -3.29; a < 5.37; a += 1.43) B(a, h + 0.469, z + 1.22, 0.026, 0.932, 0.036, steel)
  }
  // Coffee stand, a glass pastry case, stacked cups and a brass sign.
  const kiosk = lettering('CAFÉ    MONTRÉAL', '#302119', '#ffdea0', 102, '600 @ Georgia')
  label(3.32, 0.69, -42.677, 2.45, 0.49, kiosk)
  B(2.86, 1.545, -43.41, 1.48, 0.047, 0.821, '#b5c3c0')
  for (const a of [-1, 1]) B(2.86 + a * 0.719, 1.38, -43.41, 0.031, 0.39, 0.813, metal)
  P(2.86, 1.38, -42.986, 1.43, 0.36, glazing, 0, 'white', 0, 0, 2)
  for (let j = 0; j < 8; j++) {
    add(
      new T.TorusGeometry(0.097, 0.042, 7, 14),
      2.393 + 0.304 * (j % 4),
      1.275,
      -43.22 - 0.281 * (j >> 2),
      half,
      0.1,
      0,
      '#c57c39',
    )
  }
  for (let j = 0; j < 3; j++)
    for (let k = 0; k < 6; k++) C(4.22, 1.309 + 0.033 * k, -43.19 - j * 0.27, 0.07, 0.161, milk, 0.095)
  for (let i = 0; i < 2; i++) {
    C(3.41, 2.89, -45.16 - i * 1.7, 0.018, 1.81, ink)
    C(3.41, 2.109, -45.16 - i * 1.7, 0.293, 0.221, '#ba8340', 0.115)
  }
  plant(6.9, 0, -56.77, 1.32)
  plant(-6.71, 0, -56.77, 1.29)
  plant(-6.84, 0, -38.55, 1.03)
  for (const x of [-5.78, 5.78]) {
    B(x, 1.87, -53.58, 0.76, 3.74, 0.73, '#e7ded1')
    B(x, 0.1, -53.58, 0.78, 0.2, 0.75, '#525657')
    S(x, 0, -53.58, 2.2, 2.29)
    block(x, -53.58, 0.76, 0.73)
  }

  const entrance = art('porte', 1536, 130, (g) => {
    g.rectFill('#2d2926')
    g.type('Place Ville Marie', 768, 71, 79, '#fffce9', 'center', '500 @ Arial')
    for (const i of [151, 1385]) g.type('SORTIE', i, 71, 56, '#ff3123')
  })
  label(0, 2.99, -67.84, 7.11, 0.582, entrance)
  B(0, 3.43, -67.86, 7.12, 0.36, 0.22, '#ded1c1')
  local(0, 2.99, -67.84, pi).p(0, 0, 0.13, 7, 0.57, lettering('Centre Eaton'))
  for (const f of [-1, 1]) {
    wall(3.5 * f, 0, -72.5, 9, 3.34, -f * half, m.black, '#8e8782', 6)
    wall(3.5 * f, 0, -80.5, 7, 6.67, -f * half, m.black, '#9d9ea2', 6)
    for (let z = -69; z > -84; z -= 1.72) {
      const h = height(1, z)
      B(f * 3.41, h + 1.4, z, 0.068, 2.8, 0.071, steel)
      G(f * 3.33, h + 2.47, z, 5, 1.95, '#cec5ac', half)
    }
    B(f * 3.161, 2.78, -72.5, 0.75, 0.08, 9, '#e2dfd2', 0, 0, -0.57 * f, true)
    B(f * 3.31, 2.49, -72.5, 0.23, 0.06, 9, '#faf9e8', 0, 0, 0, true)
    B(f * 3.32, 4.1, -80.5, 0.26, 0.096, 7.7, '#fffee6', 0, 0.429, 0, true)
    B(f * 3.31, 1.69, -80.5, 0.33, 3.51, 7, '#28272b')
    wall(f * 3.75, y, -84, 0.5, 3.4, pi, m.black)
  }
  B(0, 3.31, -72.5, 7, 0.18, 9, '#c3c2ba', 0, 0, 0, true)
  for (const i of [-1, 1]) B(i * 1.77, 3.15, -72.5, 0.16, 0.14, 9, ink)
  B(0, 4.94, -80.5, 7, 0.28, 7.88, '#d9d7ce', 0, 0.429, 0, true)
  const shutter = mesh(basic('#d6d2ce', m.grey.clone()), 0, 1.65, shutterZ, 7, 3.3, 0.1)
  shutter.material.map.repeat.set(0.28, 6)
  const closedSign = flat(
    sign('Fermé  /  Closed', 'Retour  •  Ascenseurs', pi, '#9b311d'),
    0,
    1.6,
    shutterZ + 0.07,
    4,
    0.875,
  )
  function setClosed(closed) {
    shutter.visible = closedSign.visible = closed
  }
  setClosed(false)
  for (const z of [-51, -91]) {
    const liftHeight = height(-20, z),
      span = z === -51 ? 15 : 19
    for (const f of [-1, 1]) {
      wall(-23 + span / 2, liftHeight, z + f * 3, span, 3.57, f === 1 ? pi : 0, m.marble)
      for (let k = 0; k < 3; k++)
        flyer(-18.8 + 4 * k, liftHeight + 1.63, z + f * 2.91, (k + 1) % 4, f === 1 ? pi : 0, 1.61)
      B(-22.9, liftHeight + 1.31, z + f * 0.681, 0.144, 2.62, 1.34, metal)
      B(-22.77, liftHeight + 1.34, z + f * 1.4, 0.35, 2.68, 0.11, black)
      B(-22.71, liftHeight + 1.3, z + f * 1.8, 0.06, 0.55, 0.18, metal)
      B(-22.667, liftHeight + 1.3, z + f * 1.8, 0.04, 0.092, 0.092, amber, 0, 0, 0, true)
    }
    ceiling(-23 + span / 2, liftHeight + 3.56, z, span, 6)
    wall(-23, liftHeight, z, 6, 3.56, half, m.black)
    const destination = z === -51 ? 'Place Ville Marie' : 'Centre Eaton'
    label(-22.83, liftHeight + 3.01, z, 3.96, 0.64, lettering('Ascenseurs   /   ' + destination), half)
    guide(
      -22.88 + span,
      liftHeight + 2.96,
      z,
      half,
      -half,
      'Ascenseurs',
      destination,
      liftHeight + 3.5,
      z === -51 ? 'Centre Eaton' : 'Gare Centrale',
    )
  }

  // Galerie PVM. The northern and southern galleries wrap around the food hall.
  function gallery(x, z, ry, w, d) {
    const { b, pos } = local(x, y, z, ry)
    b(0, 3.59, 0, w, 0.22, d, '#ede4d5', true)
    b(0, 3.47, 0, 2.92, 0.045, d, '#171717')
    for (let k = 0.22; k < d; k += 0.26) b(0, 3.39, k - d / 2, 2.84, 0.136, 0.069, '#383534')
    for (let k = 1; k < d; k += 2.8) {
      for (const f of [-1, 1]) discLight(...pos(f * 2.86, 3.47, k - d / 2), 0.086)
      b(0, 3.304, k - d / 2, 2.76, 0.036, 0.046, '#fffdeb', true)
    }
  }
  gallery(14, -91, half, 8, 36)
  gallery(28, -103.5, 0, 8, 17)
  gallery(14, -116, half, 8, 36)
  gallery(0, -128, 0, 8, 16)
  ceiling(0, 6.66, -85.5, 8, 3)
  const boutique = [
    'B I R K S',
    'F A C E S',
    'O G I L V Y',
    'M A C',
    'L I T H O',
    'M A I S O N',
    'C L U B  M O N A C O',
    'ÉDITIONS',
    'CAFÉ  VAN  HOUTTE',
    'D A N I E L',
    'BROWNS',
    'INDIGO',
  ]
  for (let j = 0; j < 6; j++) {
    const x = -1 + j * 6
    shop(x, -95, 0, 6, boutique[j], (j + 2) % 4)
    shop(x, -112, pi, 6, boutique[j + 6], (j + 1) % 6)
  }
  for (let i = 0; i < 4; i++) {
    shop(7.5 + 7 * i, -87, pi, 7, boutique[11 - i], (i + 3) % 4)
    shop(7.5 + 7 * i, -120, 0, 7, boutique[i + 3], (i + 1) % 4)
  }
  for (let j = 0; j < 5; j++) shop(32, -90.3 - 6.6 * j, -half, 6.6, boutique[(j + 3) % 12], j % 4)
  shop(-4, -116, half, 8, 'B A N Q U E   R O Y A L E', 3)
  wall(-4, y, -86, 4, 3.48, half, m.marble)
  wall(-4, y, -94.5, 1, 3.48, half, m.marble)
  wall(4, y, -85.5, 3, 3.48, -half, m.marble)
  wall(24, y, -96.65, 3.3, 3.48, half, m.black)
  wall(24, y, -110.35, 3.3, 3.48, half, m.black)
  for (const f of [-1, 1])
    for (let j = 0; j < 3; j++)
      shop(
        f * 4,
        -122.667 - j * 5.333,
        -f * half,
        5.334,
        ['CAFÉ  DE  LA  GARE', 'BAGELS', 'LES  HALLES', 'PRESSE', 'PAIN  DORÉ', 'CHOCOLATS'][
          j + (f > 0 ? 3 : 0)
        ],
        j === 2 ? 3 : 5,
      )
  const stationSign = (x, z, r, a = -half, back) =>
    guide(
      x,
      y + 2.78,
      z,
      r,
      a,
      'Gare Centrale',
      'Trains    /    RÉSO    /    Bonaventure',
      y + 3.47,
      back,
    )
  stationSign(0, -86.37, 0, 0)
  stationSign(6, -91, -half)
  stationSign(23, -91, -half, pi)
  stationSign(28, -97.1, 0, pi)
  stationSign(28, -111.35, 0, pi)
  stationSign(20.77, -116, half)
  stationSign(5.75, -116, half, 0)
  stationSign(0, -123.7, 0, -half, 'Place Ville Marie')
  stationSign(0, -133.26, 0, 0, 'Place Ville Marie')
  const mac = art('mac', 256, 256, (g) => {
    g.disc(128, 128, 126, '#141417')
    arrow(g, 128, 69, -half, 72, 'white')
    g.type('MAC', 130, 153, 57, 'white')
    g.type('MONTRÉAL', 128, 198, 17, 'white')
  })
  for (const [x, z, a] of [
    [0, -85, 0],
    [0, -91, -half],
    [11, -91, -half],
    [20, -91, -half],
    [28, -91, 0],
    [28, -107, 0],
  ]) {
    P(x, y + 0.024, z, 0.93, 0.93, mac, a, 'white', -half, 0, 2)
  }
  // Le Cathcart opens off the gallery. The skylight exposes a snowy blue evening.
  const sky = art('verrière', 768, 512, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 512)
    grad.addColorStop(0, '#253348')
    grad.addColorStop(1, '#96bdcf')
    g.rectFill(grad)
    for (let i = 0; i < 1500; i++)
      g.disc(Math.random() * 768, Math.random() * 512, Math.random() * 1.54, '#ffffff70')
    grain(g, 14)
  })
  P(16, 11.48, -103.5, 16.3, 17.2, sky, 0, '#fff', half)
  for (const f of [-1, 1]) {
    wall(16, y, -103.5 + f * 5.53, 16, 8.32, f > 0 ? pi : 0, m.brick, '#aca7a2')
    P(16, 9, -103.5 + f * 5.46, 16, 4.66, blueGlass, 0, '#9dadbf', 0, 5.3)
    for (const h of [1, 2.06, 2.99]) B(16, y + h, -103.5 + f * 5.298, 16, 0.054, 0.22, '#4a2e1c')
    B(16, y + 0.57, -103.5 + f * 5.03, 15.81, 1.13, 0.57, '#9d3423')
    B(16, y + 0.32, -103.5 + f * 4.62, 15.81, 0.43, 0.64, '#b64428')
    block(16, -103.5 + f * 6.4, 16, 4.4)
    for (const x of [10, 13.34, 16.67, 20, 23.28]) {
      const z = -103.5 + f * 3.43
      C(x, y + 0.69, z, 0.523, 0.081, '#d1a261', 0.53, 30)
      C(x, y + 0.34, z, 0.065, 0.68, ink)
      C(x, y + 0.047, z, 0.32, 0.08, ink)
      block(x, z, 1.06, 1.04)
      S(x, y, z, 2.1, 2.1)
      for (const a of [-1, 1]) {
        const cx = x + a * 0.725
        C(cx, y + 0.45, z, 0.239, 0.085, '#ac6444')
        for (const j of [-1, 1]) {
          C(cx + a * 0.169, y + 0.46, z + j * 0.16, 0.021, 0.93, ink)
          C(cx - a * 0.17, y + 0.219, z + j * 0.16, 0.021, 0.45, ink)
        }
        B(cx + a * 0.19, y + 0.83, z, 0.048, 0.16, 0.39, '#955234')
        block(cx, z, 0.48, 0.51)
      }
      C(x, y + 5.61, z, 0.015, 5.09, ink)
      add(new T.SphereGeometry(0.24, 16, 10), x, y + 3.03, z, 0, 0, 0, '#fff0c0', null, true)
      G(x, y + 3.03, z, 2.25, 2.25, '#d27e33', half)
    }
    for (const x of [9.45, 15.86, 22.64]) {
      const z = -103.5 + f * 2.2
      B(x, y + 4, z, 0.33, 8, 0.34, '#dd3f25')
      for (let i = 0; i < 15; i++)
        add(
          new T.CylinderGeometry(0.085, 0.085, 0.35, 14),
          x,
          y + 2 + i * 0.39,
          z,
          0,
          0,
          half,
          '#4f251b',
        )
      block(x, z, 0.35, 0.36)
      plant(x + 0.58, y, z, 1.28)
    }
  }
  for (let i = 0; i <= 16; i++) {
    B(8 + i, 11.28, -103.5, 0.084, 0.29, 11.67, steel)
    B(16, 11.165, -109 + i * 0.69, 16, 0.123, 0.077, metal)
  }
  wall(8, y, -103.5, 17, 8.38, half, m.black)
  wall(24, 6.64, -103.5, 17, 4.85, -half, m.black)
  label(8.14, 5.69, -103.5, 6.48, 1.17, lettering('LE   CATHCART', ink, '#ffdf9a', 94), half)
  label(24.06, 6.19, -103.5, 4.62, 0.683, lettering('LE   CATHCART', ink, '#ffdf9a', 99), half)
  block(24, -103.5, 0.32, 4.41) // bar at the entrance, aisles on either side
  B(24, y + 0.59, -103.5, 0.4, 1.18, 4.41, '#552c1d')
  B(24, y + 1.19, -103.5, 0.54, 0.1, 4.48, '#d3ac72')

  // Gare Centrale, from the hall plan presented to OCPM. The east passage
  // enters across the short axis. Seven stair wells divide the two long aisles.
  const roof = y + 10.7
  B(25.5, roof + 0.14, -146.5, 61.4, 0.32, 21.4, '#d6c4a7', 0, 0, 0, true)
  for (let i = 0; i < 13; i++)
    for (let j = 0; j < 5; j++) {
      const x = -1.69 + i * 4.55,
        z = -138.46 - 4 * j
      C(x, roof - 0.071, z, 0.405, 0.14, metal, 0.459, 24)
      discLight(x, roof - 0.138, z, 0.305)
      G(x, roof - 0.21, z, 3.16, 3.16, '#bf9b6c', 0, -half)
    }
  const transom = art('transom', 672, 512, (g) => {
    g.rectFill('#242728')
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 6; j++) {
        const x = i * 96,
          z = j * 85,
          t = g.createLinearGradient(x, z, x + 68, z + 96)
        t.addColorStop(0, '#23323c')
        t.addColorStop(1, j < 3 ? '#4e595c' : '#a28d6e')
        g.rectFill(t, x + 4, z + 3, 88, 78)
        g.rectFill('#eabb6933', x + 14, z + 61, 53, 6)
      }
    grain(g, 14)
  })
  const frieze = art('relief', 960, 512, (g) => {
    g.rectFill('#7a7e72')
    for (let i = 0; i < 8; i++) {
      const x = i * 124
      for (let j = 0; j < 12; j++)
        g.line(x + j * 9, 461, x - 60 + j * 9, 71, j % 2 ? '#74776b' : '#919586', 6)
      for (const o of [-6, 5, 0]) {
        const c = o === 0 ? '#969888' : o > 0 ? '#43483d' : '#c5c3a8',
          a = x + o + 57,
          b = 143 + 28 * Math.sin(i * 1.6) + o
        g.disc(a, b, 27, c)
        g.line(a, b + 36, a - 32, b + 154, c, 59)
        g.line(a - 32, b + 145, a + 55, 426 + o, c, 28)
        g.line(a - 32, b + 145, a - 77, 426 + o, c, 32)
        g.line(a - 2, b + 48, a + 76, b - 42, c, 21)
        g.line(a - 1, b + 48, a - 94, b + 11, c, 21)
      }
    }
    for (let k = 0; k < 4; k++) g.rectFill(k % 2 ? '#484f49' : '#a6a692', 0, 438 + k * 13, 960, 11)
    grain(g, 46)
  })
  const flags = [0, 1].map((i) =>
    art('flag' + i, 480, 270, (g) => {
      g.rectFill(i ? '#173985' : '#ce151d')
      if (!i) {
        g.rectFill('#fff', 120, 0, 240, 270)
        g.fillStyle = '#ce1724'
        g.beginPath()
        for (let k = 0; k < 2; k++) {
          const f = 1 - k * 2
          g.moveTo(240, 227)
          for (const [a, b] of [
            [5, 181],
            [61, 189],
            [53, 167],
            [92, 126],
            [81, 119],
            [84, 94],
            [58, 98],
            [54, 86],
            [37, 108],
            [41, 62],
            [25, 69],
            [0, 34],
            [0, 227],
          ])
            g.lineTo(240 + f * a, b)
        }
        g.fill()
      } else {
        g.rectFill('white', 221, 0, 38, 270)
        g.rectFill('white', 0, 117, 480, 36)
        for (const x of [110, 368]) for (const z of [60, 211]) g.type('⚜', x, z, 85)
      }
      const shade = g.createLinearGradient(0, 0, 480, 180)
      for (let k = 0; k <= 8; k++) shade.addColorStop(k / 8, k % 2 ? '#00000030' : '#ffffff0c')
      g.rectFill(shade)
    }),
  )
  for (const f of [-1, 1]) {
    const z = f < 0 ? -157 : -136,
      rot = f < 0 ? 0 : pi
    const { b, p } = local(25.5, y, z, rot)
    b(0, 7.03, -0.12, 61, 7.68, 0.24, '#e1cfa9', true)
    b(0, 3.84, 0.14, 61, 0.51, 0.59, '#584937')
    b(0, 4.09, 0.27, 61, 0.079, 0.4, '#fff4d2', true)
    b(0, 10.43, 0.12, 61, 0.54, 0.59, '#807458')
    if (f < 0) shop(-0.5, z, rot, 9, 'BILLETTERIE    /    TICKETS', 6)
    else wall(-4.5, y, z, 1, 3.46, pi, m.marble)
    for (let j = 0; j < 8; j++) {
      const x = 7.25 + j * 6.5
      shop(
        x,
        z,
        rot,
        6.5,
        [
          'H U D S O N',
          'MARCHÉ',
          'CAFÉ  EXPRESS',
          'GARE   CENTRALE',
          'D É P Ô T',
          'LA  BOULANGE',
          'VIA   RAIL',
          'BONJOUR',
        ][j],
        [1, 4, 5, 0, 3, 5, 3, 2][j],
      )
    }
    for (let j = 0; j < 10; j++) {
      const x = -1.95 + 6.1 * j
      P(x, y + 7.38, z - f * 0.022, 4.57, 4.88, transom, rot)
      B(x, y + 4.84, z - f * 0.15, 4.66, 0.16, 0.4, '#594f41')
      G(x, y + 4.24, z - f * 0.53, 8.3, 4.62, '#ffd98e', rot)
      B(x - 2.96, y + 7.17, z - f * 0.23, 0.98, 6.92, 0.57, '#808078')
      for (const a of [-1, 1])
        B(x - 2.96 + a * 0.53, y + 7.17, z - f * 0.31, 0.18, 6.91, 0.23, '#a49985', 0.54)
    }
    for (let i = 0; i < 2; i++) {
      const x = 14 + i * 22
      B(x, y + 7.63, z - f * 1.1, 4.36, 0.081, 0.092, '#bfa265')
      P(x, y + 6.48, z - f * 1.1, 4.12, 2.32, flags[i], rot)
      for (const a of [-1, 1])
        R([x + a * 1.86, y + 7.63, z - f * 1.1], [x + a * 1.86, roof, z - f * 1.1], 0.018, ink)
    }
  }
  for (const f of [-1, 1]) {
    const x = f < 0 ? -5 : 56,
      rot = -half * f
    const { b, p } = local(x, y, -146.5, rot)
    b(0, 5.42, -0.17, 21, 10.84, 0.34, '#aea38c', true)
    p(0, 7.24, 0.02, 8.16, 5.35, transom)
    for (const i of [-1, 1]) {
      p(i * 7.24, 7.06, 0.024, 6.05, 4.66, frieze)
      b(7.24 * i, 9.52, 0.063, 6.09, 0.23, 0.21, '#77786d')
      b(4.52 * i, 9.78, 0.069, 1.46, 0.41, 0.24, '#77786d')
      shop(x, -146.5 + i * 6.94, rot, 7.12, i > 0 ? 'LA  PRESSE' : 'CAFÉ   CENTRAL', i > 0 ? 1 : 4)
    }
    b(0, 3.95, 0.056, 21, 0.58, 0.59, '#594e3b')
    b(0, 4.26, 0.23, 21, 0.05, 0.35, '#fff1c7', true)
    p(0, 3.9, 0.371, 7.64, 0.53, lettering('G A R E     C E N T R A L E', ink, milk, 107))
    for (let i = -2; i <= 2; i++) {
      b(i * 1.3, 1.71, 0.04, 1.27, 3.37, 0.38, '#4a5252')
      p(i * 1.3, 1.89, 0.245, 1.19, 2.89, glazing, 'white', 2)
      b(i * 1.3, 1.24, 0.28, 1.27, 0.079, 0.14, metal)
    }
  }
  clock(55.55, y + 7.21, -146.5, -half)
  for (const [i, x] of wells.entries()) {
    const track = 10 + 2 * i
    const plaque = art('voie' + i, 352, 352, (g) => {
      g.rectFill('#fff8e9')
      g.type('VOIE     TRACK', 176, 53, 34, '#141417')
      g.type(String(track), 176, 214, 212, '#121216')
    })
    B(x, y - 1.43, -146, 3.34, 0.08, 5.68, ink)
    B(x, y - 0.66, -148.79, 3.29, 1.46, 0.12, '#4b4941')
    for (let j = 0; j < 17; j++)
      B(x, y - 0.12 - 0.078 * j, -143.35 - j * 0.316, 3.21, 0.134, 0.32, '#64635a')
    for (const f of [-1, 1]) {
      const a = x + f * 1.58
      B(a, y - 0.204, -146, 0.19, 2.32, 5.59, '#514b3e')
      B(a, y + 0.874, -146, 0.22, 0.134, 5.65, '#847254')
      R([a, y + 1.06, -143.19], [a, y + 1.06, -148.89], 0.043, '#dab876')
      R([a - f * 0.14, y + 0.88, -143.22], [a - f * 0.14, y - 0.42, -148.67], 0.038, metal)
      for (let j = 0; j < 4; j++) C(a, y + 1, -143.31 - j * 1.78, 0.025, 0.17, metal)
      B(a, y + 1.137, -143.33, 0.148, 2.274, 0.143, ink)
      B(a, y + 2.33, -143.33, 0.68, 0.71, 0.68, ink)
      for (const r of [0, -half, half, pi])
        local(a, y + 2.33, -143.33, r).p(0, 0, 0.345, 0.63, 0.637, plaque)
    }
    R([x - 1.59, y + 1.06, -148.74], [x + 1.59, y + 1.06, -148.74], 0.046, '#dab876')
    B(x, y + 0.422, -148.74, 3.2, 0.844, 0.11, '#655f51')
    B(x, y + 0.87, -143.39, 3.01, 0.074, 0.056, gates.includes(x) ? '#20466d' : '#771821')
    for (let j = -2; j <= 2; j++) {
      const a = x + 0.586 * j
      B(a, y + 0.412, -149.48, 0.56, 0.127, 0.61, '#e3dac2')
      B(a, y + 0.685, -149.21, 0.56, 0.654, 0.111, '#e7ddc7', 0, 0.156)
      C(a, y + 0.2, -149.48, 0.036, 0.43, steel)
    }
    block(x, -149.48, 3, 0.72)
    S(x, y, -149.45, 5, 2.3)
  }
  const board = texture(paint(1280, 768, () => {}))
  function departures(track) {
    board.image = paint(1280, 768, (g) => {
      g.rectFill('#101216')
      g.type('VIA', 114, 74, 89, '#ffc420', 'center', 'italic 900 @ Arial')
      g.type('DÉPARTS   /   DEPARTURES', 669, 76, 57, milk)
      g.type('VIA', 1169, 76, 89, '#ffc420', 'center', 'italic 900 @ Arial')
      for (const [x, label] of [
        [54, 'HEURE / TIME'],
        [319, 'TRAIN'],
        [526, 'DESTINATION'],
        [1031, 'VOIE / TRACK'],
      ])
        g.type(label, x, 173, 28, '#e7e3cd', 'left')
      for (let j = 0; j < 5; j++) {
        const r = 263 + j * 108,
          k = (track + j + 2) % 3,
          c = j === 1 ? '#ffbf27' : '#fff8e4'
        g.rectFill('#252728', 27, r - 49, 1226, 98)
        for (const [x, text] of [
          [54, ['20:55', '21:00', '21:10', '21:15', '21:28'][j]],
          [319, ['39', '69', '28', '961', '845'][j]],
          [526, ['OTTAWA', 'TORONTO', 'QUÉBEC', 'MONT-SAINT-HILAIRE', 'SAINT-JÉRÔME'][j]],
          [1092, j > 2 ? (j === 3 ? '18' : '20') : String(12 + k * 2)],
        ])
          g.type(text, x, r, 66, c, 'left', '600 @ monospace', 509)
      }
      grain(g, 10)
    })
    board.needsUpdate = true
  }
  departures(1)
  for (const x of [11.55, 39.74]) {
    label(x, y + 5.24, -146, 6.32, 3.81, board, -half)
    local(x, y + 5.24, -146, half).p(0, 0, 0.065, 6.32, 3.81, board)
    for (const f of [-1, 1]) C(x, y + 8.85, -146 + f * 2.48, 0.041, 3.91, ink)
  }

  for (const z of [-139.12, -153.76]) {
    for (const x of [10, 32, 47]) {
      for (const f of [-1, 1]) {
        C(x + f * 0.54, y + 0.479, z, 0.246, 0.947, '#5e6563', 0.246, 20)
        C(x + f * 0.54, y + 0.956, z, 0.247, 0.048, metal, 0.219, 20)
        C(x + f * 0.54, y + 0.986, z, 0.128, 0.012, ink)
      }
      block(x, z, 1.69, 0.58)
      S(x, y, z, 2.98, 1.64)
    }
  }

  cards.forEach(poststand)
  finish()
  const people = [
    [-3.9, 8, -3.32, -8, 0x794135],
    [2.37, -8, 2.36, 19, 0x222b36],
    [0.34, 1.92, 0.64, -9.1, 0x594943],
    [1.53, -4.32, 1.73, -4.45, 0x8d5444],
    [4.47, 13, 4.83, 19, 0x8a6741],
    [-2.72, 7, -2.8, 21, 0x926435],
    [4.86, -2.4, 5.16, -2.4, 0x333842],
    [4.62, 7, 4.94, 7.1, 0x704839],
    [-1.45, -14.3, -1.45, -20, 0x273a3c],
    [-0.78, -20, -0.78, -27, 0x6e6651],
    [14, -17, 14, 19, 0x484355],
    [-2, -57, -3.23, -37, 0x325367],
    [-1, -34, 0.64, -59, 0xa45e34],
    [-5.5, -39, -5.5, -55, 0x994840],
    [0.12, -42, 1, -65, 0x272835],
    [6.6, -41, 6.58, -58, 0x4a4d41],
    [-3.52, -39, -2.68, -47, 0x413733],
    [4.1, -42, 4.67, -37, 0x927657],
    [-1.55, -68, -1.55, -92, 0x242629],
    [1.46, -88.43, 30, -88.8, 0x33465c],
    [10, -92.36, 30, -92.45, 0x7e4432],
    [17, -103.85, 22, -104, 0x34413c],
    [26, -94, 26.66, -118, 0x554940],
    [30, -113.5, -1, -114.1, 0x173333],
    [-1, -117, 27, -117.5, 0x846340],
    [2, -121, 2, -142, 0x436069],
    [-1.5, -123, -1.5, -147, 0x221f20],
    [1, -140.23, 46, -140.17, 0x283438],
    [24, -141, 5, -141.6, 0x6b493c],
    [11, -152, 39, -152, 0x997343],
    [2, -155, 52, -155, 0x322733],
    [4, -142, 31, -141.76, 0x484349],
    [3, -148, 3, -152, 0x805041],
  ].map((a, i) => commuter(scene, S, ...a, i))
  function update(t, collected, gameTime, eye, home) {
    moto(t, home, eye)
    audio.train(trainTime, home ? 0 : Math.min(1, Math.max(0, (eye.z + 25) / 14)))
    for (const f of animate) f(t, collected, gameTime, eye)
    for (const f of people) f(t, eye)
  }
  return { update, departures, setClosed }
}
