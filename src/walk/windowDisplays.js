import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// A shallow layer between the printed back wall and glass. Keep furniture behind
// the lease line so it has parallax from the aisle without taking walking space.
export function windowDisplays({ add, C, R, art }) {
  const pale = '#e5d8c5',
    dark = '#312722',
    silver = '#b9b8af',
    brass = '#b69663'
  const finish = ['#542c23', '#8c5040', '#293134', '#cfb99a', '#a47e54', '#353644', '#423329']
  function bag(l, x, y, z, k) {
    const w = k % 2 ? 0.29 : 0.348
    l.b(x, y + 0.107, z, w, 0.21, 0.127, finish[k % 7])
    l.b(x, y + 0.161, z + 0.061, w * 0.99, 0.09, 0.021, finish[(k + 2) % 7])
    l.b(x, y + 0.124, z + 0.079, 0.04, 0.028, 0.016, brass, true)
    for (let s of [-1, 1])
      R(l.pos(x + s * 0.094, y + 0.201, z), l.pos(x + s * 0.06, y + 0.3, z), 0.008, dark)
    l.b(x, y + 0.302, z, 0.136, 0.014, 0.017, dark)
  }
  function shoe(l, x, y, z, k) {
    const tone = finish[k % 7],
      dir = k % 2 ? 1 : -1
    const [a, , b] = l.pos(1, 0, 0),
      [u, , v] = l.pos(0, 0, 0)
    const angle = Math.atan2(v - b, a - u) + dir * 0.32
    const form = (w, h, d, dx, dy, r, c) =>
      add(new RoundedBoxGeometry(w, h, d, 1, r), ...l.pos(x + dx * dir, y + dy, z), 0, angle, 0, c)
    form(0.318, 0.038, 0.125, 0, 0.02, 0.018, k % 3 ? pale : dark)
    form(0.302, 0.081, 0.124, 0, 0.068, 0.037, tone)
    form(0.151, 0.084, 0.119, -0.058, 0.111, 0.024, tone)
    l.b(x - 0.055 * dir, y + 0.153, z, 0.081, 0.006, 0.066, '#282521')
    for (let j = 0; j < 3; j++)
      l.b(x + 0.022 * dir * j, y + 0.133 - j * 0.009, z, 0.011, 0.009, 0.106, k % 3 ? '#eee3cf' : brass)
  }
  function form(l, x, y, z, i) {
    const coat = finish[(i + 2) % 7]
    const trim = finish[(i + 5) % 7]
    const [a, , b] = l.pos(1, 0, 0),
      [u, , v] = l.pos(0, 0, 0)
    const turn = i % 2 ? -0.22 : 0.18
    const angle = Math.atan2(v - b, a - u) + turn
    const cs = Math.cos(turn),
      sn = Math.sin(turn)
    const pt = (dx, dy, dz) => l.pos(x + dx * cs + dz * sn, y + dy, z - dx * sn + dz * cs)
    // Tailored boutique dressmaker torso form — all parts share the same yaw frame.
    C(...l.pos(x, y + 0.02, z), 0.175, 0.036, dark, 0.165, 20)
    C(...l.pos(x, y + 0.38, z), 0.017, 0.72, brass, 0.017, 12)
    add(new RoundedBoxGeometry(0.28, 0.28, 0.19, 2, 0.075), ...pt(0, 0.72, 0), 0, angle, 0, coat)
    add(new RoundedBoxGeometry(0.36, 0.34, 0.215, 2, 0.095), ...pt(0, 1.01, 0.008), 0, angle, 0, coat)
    // Soft collar & center placket rotated in exact lockstep with the torso.
    add(new RoundedBoxGeometry(0.055, 0.34, 0.035, 1, 0.012), ...pt(0, 0.99, 0.105), 0, angle, 0, trim)
    add(new RoundedBoxGeometry(0.19, 0.068, 0.17, 2, 0.025), ...pt(0, 1.195, 0.012), 0, angle, 0, trim)
    C(...pt(0, 1.255, 0.004), 0.058, 0.095, pale, 0.052, 16)
    C(...pt(0, 1.318, 0.004), 0.062, 0.024, brass, 0.044, 16)
  }
  return function fit(l, w, d, type, seed, name) {
    if (w < 3.42 || (type > 3 && type !== 7) || name === 'TD') return
    for (let s of [-1, 1]) {
      const x = s * w * 0.329,
        size = Math.min(w * 0.248, 2.58),
        k = seed * 2 + (s > 0 ? 1 : 0)
      const y = 0.225 + (k % 3) * 0.062
      l.b(x, (y + 0.054) / 2, -d * 0.464, size, y - 0.054, d * 0.61, k % 2 ? '#a59681' : pale)
      l.b(x, y, -d * 0.464, size + 0.015, 0.039, d * 0.62, pale, true)
      l.b(x, 0.207, -d * 0.162, size, 0.014, 0.024, '#ffe7a8', true)
      if (type === 1 || type === 7) {
        form(l, x, y + 0.022, -0.448, k)
        if (size > 1.64) bag(l, x + 0.475 * s, y + 0.019, -0.29, k)
        continue
      }
      if (type === 3) {
        l.b(x, y + 0.29, -0.45, size - 0.066, 0.574, 0.46, dark)
        l.b(x, y + 0.584, -0.45, size, 0.028, 0.467, brass)
        for (let i = -2; i <= 2; i++) {
          const a = x + i * size * 0.182
          C(...l.pos(a, y + 0.659, -0.401), 0.089, 0.123, k % 2 ? dark : pale, 0.049)
          l.b(a, y + 0.741, -0.39, 0.069, 0.051, 0.03, brass, true)
        }
        continue
      }
      const num = Math.floor(size / 0.438)
      for (let j = 0; j < 3; j++) {
        const b = y + j * 0.448
        if (j > 0) {
          l.b(x, b, -0.462, size, 0.028, 0.382, j === 1 ? brass : dark)
          l.b(x, b - 0.022, -0.369, size - 0.046, 0.014, 0.043, '#ffeac1', true)
        }
        for (let i = 0; i < num; i++) {
          const a = x + size * ((i + 0.5) / num - 0.5)
          if (type === 2) shoe(l, a, b + 0.02, -0.435, k + j * 3 + i)
          else bag(l, a, b + 0.02, -0.451, k + j * 2 + i)
          l.b(a + 0.116, b + 0.052, -0.292, 0.068, 0.046, 0.012, pale, true, -0.2)
        }
      }
      for (let v of [-1, 1])
        l.b(x + v * (size * 0.5 - 0.012), y + 0.48, -0.581, 0.023, 0.966, 0.021, brass)
    }
    if (name === 'GLOBO' && seed === 1) {
      const banner = art('globo sale', 440, 602, (g) => {
        g.rectFill('#ae2855')
        g.type('JUSQU’À', 220, 121, 48, 'white')
        g.type('50 %', 220, 289, 172, 'white', 'center', 'bold @ Arial', 408)
        g.type('DE RABAIS', 220, 403, 48, 'white')
        g.rectFill('#e78da4', 46, 494, 348, 3)
      })
      l.p(w * 0.265, 1.46, -0.082, 1.261, 1.858, banner)
    }
  }
}
