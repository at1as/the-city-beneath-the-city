import * as T from 'three'

// All graphic art is drawn locally and reused on signage and the souvenir prints.
export function paint(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  g.rectFill = (color, x = 0, y = 0, a = w, b = h) => {
    g.fillStyle = color
    g.fillRect(x, y, a, b)
  }
  g.type = (s, x, y, size, color = 'white', align = 'center', face = 'bold Arial', width = w) => {
    g.fillStyle = color
    g.font = face.replace('@', size + 'px') + (face.includes('@') ? '' : '')
    if (!face.includes('@')) g.font = 'bold ' + size + 'px Arial'
    g.textAlign = align
    g.textBaseline = 'middle'
    g.fillText(s, x, y, width)
  }
  g.disc = (x, y, r, color) => {
    g.fillStyle = color
    g.beginPath()
    g.arc(x, y, r, 0, 7)
    g.fill()
  }
  g.line = (a, b, c, d, col, l = 2) => {
    g.strokeStyle = col
    g.lineWidth = l
    g.beginPath()
    g.moveTo(a, b)
    g.lineTo(c, d)
    g.stroke()
  }
  draw(g, w, h)
  return c
}
export function texture(c, repeat = false) {
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
export function grain(g, strength = 12) {
  const { width: w, height: h } = g.canvas
  const px = g.getImageData(0, 0, w, h),
    d = px.data
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * strength
    d[i] += n
    d[i + 1] += n
    d[i + 2] += n
  }
  g.putImageData(px, 0, 0)
}
export function stone(base, nx, ny, grout, noise = 22) {
  return texture(
    paint(512, 512, (g, w, h) => {
      g.rectFill(grout)
      const a = w / nx,
        b = h / ny
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const x = i * a,
            y = j * b
          g.rectFill(base, x + 1.6, y + 1.6, a - 1.6, b - 1.6)
          g.rectFill('rgba(0,0,0,' + Math.random() * 0.14 + ')', x + 1.6, y + 1.6, a - 1.6, b - 1.6)
          g.rectFill('#fff2', x + 2, y + 2, a - 2, 1)
          if (nx <= 4)
            for (let q = 0; q < 120; q++)
              g.rectFill('#311f1608', x + Math.random() * a, y, Math.random() * 1.6, b)
        }
      grain(g, noise)
    }),
    true,
  )
}
export function fade() {
  return texture(
    paint(128, 128, (g) => {
      const d = g.createRadialGradient(64, 64, 0, 64, 64, 64)
      d.addColorStop(0, '#fff')
      d.addColorStop(0.28, '#ffffff80')
      d.addColorStop(0.68, '#ffffff1a')
      d.addColorStop(1, '#ffffff00')
      g.rectFill(d)
    }),
  )
}
export function metro(g, x, y, r, col = '#fff') {
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.lineWidth = r * 0.115
  g.strokeStyle = col
  g.stroke()
  g.rectFill(col, x - 0.16 * r, y - 0.98 * r, r * 0.32, r * 1.29)
  g.beginPath()
  g.moveTo(x - r * 0.78, y - r * 0.22)
  g.lineTo(x + r * 0.78, y - r * 0.22)
  g.lineTo(x, y + r * 0.69)
  g.fill()
}
export function arrow(g, x, y, a, size, col) {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.scale(size, size)
  g.line(-0.48, 0, 0.42, 0, col, 0.14)
  g.beginPath()
  g.moveTo(0.04, -0.42)
  g.lineTo(0.47, 0)
  g.lineTo(0.04, 0.42)
  g.stroke()
  g.restore()
}
export function sign(text, sub, angle = 0, bg = '#141b20', color = '#fdf9e9') {
  return texture(
    paint(1024, 224, (g) => {
      g.rectFill(bg)
      if (angle !== null) arrow(g, 112, 112, angle, 116, '#ffb33f')
      const start = angle === null ? 42 : 225
      g.type(text, start, sub ? 86 : 117, sub ? 95 : 114, color, 'left', 'bold @ Arial', 973 - start)
      if (sub) g.type(sub, start, 169, 43, '#c7d6d4', 'left', '500 @ Arial', 962 - start)
    }),
  )
}
export function mural() {
  return texture(
    paint(2048, 512, (g) => {
      const colors = ['#da3819', '#f16f24', '#f5a832', '#f5d595', '#26918e', '#164751', '#101f2e']
      g.rectFill('#e8cfa9')
      for (let i = 0; i < 3; i++) {
        const dx = i * 1024
        for (let n = 0; n < 7; n++) g.disc(dx + 360, 256, 352 - n * 48, colors[n])
        g.rectFill('#e8cfa9', dx, 256, 1024, 256)
        for (let n = 0; n < 7; n++) g.disc(dx + 728, 256, 352 - n * 48, colors[6 - n])
        g.rectFill('#112637', dx + 718, 0, 310, 256)
        for (let n = 0; n < 7; n++) g.rectFill(colors[n], dx + 8 + 48 * n, 256, 48, 256)
        for (let n = 0; n < 7; n++) g.rectFill(colors[n], dx + 376 + n * 48, 0, 48, 256)
        g.disc(dx + 865, 139, 82, '#ef5227')
      }
      for (let i = 0; i < 2048; i += 16) g.rectFill('#120f0b60', i, 0, 1, 512)
      for (let i = 0; i < 512; i += 16) g.rectFill('#120f0b60', 0, i, 2048, 1)
      grain(g, 35)
    }),
  )
}
const cream = '#fff1d5',
  navy = '#103145',
  red = '#ff572f',
  aqua = '#40bbb2',
  yellow = '#ffb532'
export const prints = ['McGill', 'Centre Eaton', 'Ville Marie', 'Gare Centrale'].map((name, i) =>
  paint(512, 704, (g) => {
    const bg = [navy, '#e3401b', '#18483f', '#1e466d'][i]
    g.rectFill(cream)
    g.rectFill(bg, 16, 16, 480, 672)
    g.save()
    g.beginPath()
    g.rect(16, 16, 480, 490)
    g.clip()
    if (i === 0) {
      for (let j = 0; j < 6; j++) {
        const x = 55 + j * 75
        g.line(x, 0, x, 512, [red, yellow, aqua, cream, red, yellow][j], 53)
        g.disc(x, 150 + j * 40, 32, navy)
        g.disc(x, 150 + j * 40, 17, cream)
      }
      g.disc(256, 258, 151, navy)
      metro(g, 256, 258, 108, cream)
    } else if (i === 1) {
      for (let j = 0; j < 10; j++) {
        g.disc(256, 252, 310 - j * 29, [navy, aqua, cream, red, yellow][j % 5])
      }
      for (let j = 0; j < 5; j++) g.line(-20, 476 + j * 27, 540, 130 + j * 27, j === 2 ? red : navy, 20)
    } else if (i === 2) {
      g.disc(175, 202, 142, yellow)
      for (let j = 0; j < 14; j++) {
        const x = j * 38
        g.rectFill(j % 2 ? navy : aqua, x, 340 + Math.sin(j * 5) * 62, 38, 250)
      }
      g.rectFill(cream, 222, 87, 86, 440)
      g.rectFill(navy, 307, 87, 60, 440)
      for (let j = 0; j < 30; j++) g.rectFill('#276058', 224, 96 + j * 14, 80, 5)
      g.line(268, 87, 468, 0, cream, 6)
    } else {
      for (let j = 0; j < 14; j++) g.line(250, 237, j * 46, 522, j % 2 ? cream : navy, 22)
      g.rectFill(red, 110, 115, 292, 240)
      g.disc(256, 130, 146, red)
      g.rectFill(navy, 128, 116, 256, 104)
      g.line(256, 115, 256, 235, cream, 8)
      for (const x of [170, 342]) g.disc(x, 278, 23, yellow)
    }
    g.restore()
    g.type(name.toUpperCase(), 40, 565, 78, cream, 'left', '@ Anton', 431)
    g.type('M O N T R É A L   /   Q C', 44, 652, 19, cream, 'left', 'bold @ Arial')
    g.type('0' + (i + 1), 460, 650, 30, cream, 'right')
    grain(g, 24)
  }),
)
export function stormSky() {
  return texture(
    paint(1536, 640, (g) => {
      const sky = g.createLinearGradient(0, 0, 0, 640)
      sky.addColorStop(0, '#112639')
      sky.addColorStop(0.78, '#648eaa')
      sky.addColorStop(1, '#cae2e4')
      g.rectFill(sky)
      for (let j = 0; j < 2; j++)
        for (let x = 0; x < 1536; ) {
          const w = 55 + Math.random() * 140,
            y = 35 + Math.random() * 290 + j * 130
          g.rectFill(j ? '#263b50' : '#344f65', x, y, w, 640)
          for (let a = 6; a < w - 9; a += 12)
            for (let b = y + 10; b < 640; b += 17)
              if (Math.random() > 0.55)
                g.rectFill(Math.random() > 0.76 ? '#ffce8e' : '#7a9cb2', x + a, b, 7, 8)
          x += w + 5
        }
      for (let i = 0; i < 2000; i++)
        g.disc(Math.random() * 1536, Math.random() * 640, Math.random() * 1.6, '#effdff9c')
      grain(g, 16)
    }),
  )
}
