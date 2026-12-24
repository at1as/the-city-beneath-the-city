import { risers } from './elevations.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { grain } from '../art.js'
import {
  palais,
  armes,
  placeLanding,
  pinkTrees,
  guideBoards,
  northGarden,
  shopLine,
  portalAxis,
  edges,
} from './network.js'

const pi = Math.PI,
  q = pi / 2,
  cream = '#eeeade',
  black = '#242122',
  metal = '#b5b6b2',
  lead = '#515454',
  warm = '#fff4cd',
  oak = '#c4955d'
const red = '#bf3537',
  blue = '#215089',
  base = palais.y,
  high = placeLanding.y,
  low = armes.y
export const armesCeilings = {
  garden: 3.63,
  foyer: 3.63,
  tickets: 3.63,
  galerie: 3.63,
  portal: 3.63,
  seuil: 3.72,
  palier: 3.3,
  sortie: 3.3,
  marche: 4.8,
  fare: 5.92,
  viaductLift: 4.25,
  viaduct: 3.28,
}
export const onArmes = (e) => Object.hasOwn(armesCeilings, e.kind)

// Bark, branch junctions and highlights on the pink lacquer. Each tree has an
// independent silhouette. Branches finish at the underside of the metal soffit.
function forest(scene, C, S) {
  const meshes = []
  function limb(x, z, h0, h1, r0, r1, dx, dz, seed, branch) {
    const g = new T.CylinderGeometry(r1, r0, h1 - h0, 20, 22)
    const v = g.attributes.position
    for (let i = 0; i < v.count; i++) {
      const f = 0.5 + v.getY(i) / (h1 - h0),
        px = v.getX(i),
        pz = v.getZ(i)
      const a = Math.atan2(px, pz),
        b = seed * 1.48 + f * 4
      const k =
        1 +
        0.037 * Math.sin(5 * a + f + seed) +
        0.034 * Math.cos(3 * a - f * 4) +
        0.014 * Math.sin(14 * a + b)
      const m = branch ? Math.sin(f * 1.19) * 1.072 : f * f
      v.setXYZ(
        i,
        px * k + x + dx * m + 0.037 * Math.cos(b),
        base + h0 + (h1 - h0) * f,
        pz * k + z + dz * m + 0.042 * Math.sin(b),
      )
    }
    g.computeVertexNormals()
    meshes.push(g)
  }
  for (const [i, { x, z, r }] of pinkTrees.entries()) {
    const t = i * 2.392,
      dx = 0.167 * Math.sin(t),
      dz = 0.135 * Math.cos(t)
    limb(x, z, 0.11, 3.565, r, r * (i % 4 ? 0.724 : 0.92), dx, dz, i, false)
    if (i % 4 !== 1) {
      const fork = 1.29 + 0.69 * Math.abs(Math.sin(t * 7))
      limb(
        x,
        z,
        fork,
        3.58,
        r * 0.74,
        r * 0.555,
        0.756 * Math.sin(t + 0.84),
        0.624 * Math.cos(t + 0.84),
        i + 2,
        true,
      )
      if (i % 7 === 0) limb(x, z, 1.94, 3.58, r * 0.64, r * 0.464, -0.48, 0.52, i + 5, true)
    }
    C(x, base + 0.082, z, r * 0.637, 0.164, black, r * 0.61, 16)
    C(x + dx, base + 3.578, z, 0.166, 0.108, black)
    S(x, base, z, 1.73, 1.73, 0.79)
  }
  const mat = new T.ShaderMaterial({
    vertexShader: `varying vec3 p; varying vec3 n;
 void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec3 p; varying vec3 n;
 void main(){
 vec3 N=normalize(n),V=normalize(cameraPosition-p),L=normalize(vec3(.5,.48,-.88));
 float grain=fract(sin(dot(floor(p.xz*172.+p.y*74.),vec2(12.9898,78.233)))*43758.5453);
 vec3 paint=vec3(.922,.059,.145)*(.64+.22*dot(N,L)+.29*max(0.,-N.z)+.041*grain);
 vec3 R=reflect(-V,N);
 float gloss=pow(abs(R.z),26.)*.26+pow(max(0.,R.y),12.)*.21;
 gloss+=pow(max(0.,dot(R,L)),30.)*.5;
 vec3 color=(paint+gloss*vec3(.98,.891,.77)+.15*pow(1.-abs(dot(N,V)),3.))*mix(.48,1.,smoothstep(.05,.52,min(p.y-2.04,5.69-p.y)));
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`,
  })
  scene.add(new T.Mesh(mergeGeometries(meshes), mat))
}

export async function buildArmes({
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
}) {
  const tex = (name, draw, w = 512, h = 512) => art('Viger ' + name, w, h, draw)
  const surface = (name, a, b, noise) =>
    tex(name, (g) => {
      let s = g.createLinearGradient(0, 0, 511, 80)
      for (let [k, c] of [
        [0, b],
        [0.25, a],
        [0.35, b],
        [0.76, a],
        [1, b],
      ])
        s.addColorStop(k, c)
      g.rectFill(s)
      grain(g, noise)
    })
  const inox = surface('steel', '#e2e4e1', '#707477', 10),
    stone = surface('cement', '#bdb3a1', '#a8a297', 37)
  const sky = tex(
    'Viger view',
    (g) => {
      g.rectFill('#d6e8f3')
      for (let i = 0; i < 10; i++) {
        let y = 70 + 98 * Math.cos(i * 14)
        g.rectFill(i % 2 ? '#93837d' : '#c9bcad', i * 115, y, 113, 540)
        for (let j = 0; j < 7; j++)
          for (let k = 0; k < 4; k++) {
            g.rectFill('#655f5d', i * 115 + 6 + k * 27, y + 9 + j * 57, 21, 42)
            g.rectFill('#8599a3', i * 115 + 8 + k * 27, y + 14 + j * 57, 17, 34)
          }
      }
      g.rectFill('#a9b0b4', 0, 381, 1024, 140)
      for (let x = 39; x < 1024; x += 188) {
        g.rectFill('#48423d', x, 207, 5, 180)
        for (let i = 0; i < 86; i++)
          g.disc(
            x + Math.sin(i * 79) * Math.cos(i * 4) * 69,
            174 + Math.cos(i * 28) * 54,
            7 + 6 * Math.sin(i),
            i % 2 ? '#95a879' : '#687e56',
          )
        g.rectFill('#ece9da', x, 427, 85, 4)
      }
      grain(g, 16)
    },
    1024,
    512,
  )
  const terrazzo = tex('concrete tiles', (g) => {
    g.rectFill('#534c46')
    for (let i = 0; i < 18; i++)
      for (let j = -1; j < 6; j++) {
        const t = Math.sin(i * 188 + j * 47)
        g.rectFill(
          ['#696662', '#78746f', '#827d78', '#423f3e', '#595553'][Math.floor((t + 1) * 2.48)],
          i * 28.45,
          j * 112 + (i % 3) * 37,
          27.7,
          111,
        )
      }
    grain(g, 24)
  })
  const brick = tex('brick', (g) => {
    g.rectFill('#b39c81')
    for (let i = 0; i < 16; i++)
      for (let j = -1; j < 7; j++) {
        const k = (j + 1 + i * 7) % 5
        g.rectFill(
          ['#805a43', '#825e41', '#855f48', '#71513b', '#775339'][k],
          86 * j + 43 * (i % 2),
          32 * i,
          83,
          29,
        )
      }
    grain(g, 32)
  })
  const maps = tex('directory', (g) => {
    g.rectFill('#edeae3')
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 9; i++)
        g.rectFill(
          ['#bcc6c8', '#b5b7b1', '#bbccd0', '#bdb586', '#b2cbb3'][(i + j * 4) % 5],
          20 + i * 53,
          65 + j * 70,
          46,
          61,
        )
    g.rectFill('#1d3136', 0, 0, 512, 51)
    g.type('RÉSO     •     MONTRÉAL', 19, 26, 27, cream, 'left', '600 @ Arial')
    for (let i = 0; i < 5; i++) g.rectFill('#128198', i * 91 + 28, 289 - 32 * i, 95, 7)
    g.disc(274, 211, 9, '#d64327')
    grain(g, 8)
  })
  const info = tex(
    'guide',
    (g) => {
      g.rectFill('#252429')
      g.type('Les Galeries', 24, 55, 46, 'white', 'left', '600 @ Arial')
      g.type('du Palais', 24, 103, 46, 'white', 'left', '600 @ Arial')
      for (const [i, t] of [
        'NIVEAU 1',
        'Hall Place Riopelle',
        'Jardin Nature légère',
        'Billetterie',
        'Passage du Palais',
        'Métro Place-d’Armes',
        'RESTAURATION',
        'Café Van Houtte',
        'SERVICES',
        'Fleuriste',
        'Coiffure Zhang',
        'Couche-Tard',
        'ACCÈS',
        'Avenue Viger',
        'Rue Saint-Antoine',
        'Saint-François-Xavier',
        'Complexe Guy-Favreau',
      ].entries()) {
        if (t === t.toUpperCase()) g.rectFill('#838386', 22, 146 + i * 41, 275, 1.6)
        g.type(
          t,
          22,
          166 + i * 41,
          19,
          t === t.toUpperCase() ? '#e7b274' : '#ffffff',
          'left',
          '500 @ Arial',
        )
      }
      g.rectFill('#636269', 21, 865, 270, 5)
    },
    324,
    896,
  )
  const media = tex(
    'events',
    (g) => {
      g.rectFill('#102d52')
      for (let i = 0; i < 15; i++)
        g.disc(
          723 + 238 * Math.cos(i * 7),
          132 + 67 * Math.sin(i * 19),
          110 - i * 3,
          ['#14a5ac', '#3678bc', '#d4496c', '#f4bc4f'][i % 4],
        )
      g.type('Aujourd’hui', 44, 104, 88, 'white', 'left', '600 @ Arial')
      g.type('au Palais', 44, 192, 78, '#b3e9ec', 'left', '500 @ Arial')
    },
    1024,
    256,
  )
  const storeArt = tex(
    'palais',
    (g) => {
      g.rectFill('#e7e6dd')
      for (let i = 0; i < 8; i++) {
        g.save()
        g.translate(i * 147, 157 + 260 * Math.sin(i * 5))
        g.rotate(0.78)
        g.rectFill(['#d2504d', '#713054', '#ebbe32', '#54a4ad', '#da7863'][i % 5], 0, 0, 105, 218)
        g.restore()
      }
      g.type('MONTRÉAL', 540, 237, 71, '#302f42', 'center', '700 @ Arial')
      g.type('PALAIS DES CONGRÈS', 540, 292, 32, '#302f42', 'center', '500 @ Arial')
    },
    1024,
    512,
  )
  const luminous = tex(
    'luminous panel',
    (g) => {
      let f = g.createLinearGradient(0, 0, 0, 256)
      for (let [v, c] of [
        [0, '#b1afa0'],
        [0.13, '#f7f2da'],
        [0.4, '#fffcec'],
        [0.69, '#fffefd'],
        [0.97, '#ded8c8'],
        [1, '#a19e96'],
      ])
        f.addColorStop(v, c)
      g.rectFill(f)
      grain(g, 4)
    },
    512,
    256,
  )
  const sign = (x, y, z, w, h, words, angle = 0, bg = black, col = cream, size = 86) =>
    P(x, y, z, w, h, lettering(words, bg, col, size), angle)
  function display(x, z, words, reverse, screen = false) {
    const y = base + 2.887,
      w = screen ? 3.32 : 3.71,
      h = screen ? 0.678 : 0.435
    B(x, y, z, 0.183, h + 0.043, w + 0.046, black)
    for (const v of [-1, 1]) {
      B(x, y + 0.438, z + v * w * 0.36, 0.027, 0.76, 0.032, black)
      if (screen) P(x + v * 0.099, y, z, w, h, media, v * q)
      else sign(x + v * 0.099, y, z, w, h, v < 0 ? words : reverse, v * q)
    }
  }
  function northWindows() {
    // Three rows of pink trees against the angled Viger curtain wall.
    forest(scene, C, S)
    // The dark red underside of the winter garden ends at the first row of light panels.
    const lacquer = surface('garden soffit', '#923042', '#542135', 7)
    for (let i = 0; i < 52; i++) {
      const x = 466.637 + (i + 0.5) * 1.288
      const end = x < 519 ? northGarden(x) - 0.08 : 651.3
      const d = 660.341 - end
      P(x, base + 3.602, end + d / 2, 1.282, d, lacquer, 0, 'white', q)
      B(x - 0.644, base + 3.599, end + d / 2, 0.01, 0.015, d, lead)
      for (let z = 658.21; z > end; z -= 2.161) B(x, base + 3.597, z, 1.291, 0.019, 0.016, lead)
      if (i % 2 === 0) discLight(x, base + 3.58, 657.63, 0.066)
    }
    for (const { x, z, r } of pinkTrees) {
      G(x, base + 3.574, z, r * 7.9, r * 7.9, '#ba4351', 0, q)
    }
    for (let j = 0; j < 24; j++) {
      const x = 466 + ((j + 0.5) * 53) / 24,
        z = northGarden(x),
        w = (53 / 24) * 1.006
      const { p, b } = local(x, base, z, 0.1066)
      p(0, 1.81, -0.114, w + 0.03, 3.66, glazing, '#c6d6e8', 2)
      b(-w / 2, 1.81, 0, 0.063, 3.68, 0.108, lead)
      for (let y of [0.16, 1.095, 3.1]) b(0, y, 0, w, 0.038, 0.071, lead)
      if (j % 4 === 0) p(w * 1.5, 2.28, -2.3, 4 * w + 0.3, 5.63, sky, '#eff6ff')
    }
    B(493, base - 0.106, 648.004, 57, 0.21, 14, '#c6c5bb', 0, 0, 0, true)
    B(493, base + 3.694, 648, 56, 0.14, 14, cream, 0, 0, 0, true)
    B(466, base + 1.8, 657.39, 0.12, 3.63, 5.43, '#938f84')
    B(519, base + 1.8, 649.97, 0.14, 3.63, 3.12, metal)
    for (let [x, z] of [
      [486.9, 653.44],
      [510.4, 651.89],
    ]) {
      B(x, base + 1.76, z, 0.84, 4.61, 0.726, '#b5afa0', 0, 0, 0.692)
      S(x + 1.44, base, z, 2.47, 1.79, 0.56)
    }
    for (let i = 0; i < 27; i++) {
      const x = 467.5 + 2.51 * i
      discLight(x, base + 3.584, 660.32, 0.092)
      if (x < 517) discLight(x, base + 3.57, northGarden(x) + 0.733, 0.081)
    }
    // Glazed street vestibule and recessed intersecting passage.
    for (let x = 519; x < 535; x += 2) {
      B(x + 1, base + 1.825, 651.29, 2, 3.665, 0.117, metal)
      P(x + 1, base + 1.78, 651.37, 1.932, 3.411, sky, 0, '#b4c6cf')
      B(x + 1, base + 1.079, 651.46, 2, 0.083, 0.136, metal)
    }
    for (let v of [-1, 1]) {
      B(542 + v * 3.1, base + 1.824, 649.64, 7.7, 3.669, 3.22, '#b7b0a1')
      B(542 + v * 2.77, base + 1.41, 651.318, 5.433, 2.82, 0.15, metal)
      for (let i = 0; i < 4; i++) {
        const x = 542 + v * (0.79 + i * 1.334)
        P(x, base + 1.457, 651.41, 1.25, 2.56, sky)
        B(x, base + 1.083, 651.49, 1.31, 0.087, 0.074, metal)
      }
    }
    B(549.27, base + 1.833, 651.38, 1.621, 3.675, 1.34, stoneColor)
    sign(542, base + 2.996, 651.37, 4.5, 0.45, 'SORTIE    •    Avenue Viger Ouest')
    finish()
  }
  const stoneColor = '#b3ada3'
  const diffuser = tex(
    'recessed fluorescent',
    (g) => {
      g.rectFill('#b3ac9b')
      const glow = g.createLinearGradient(0, 0, 0, 192)
      for (const [at, c] of [
        [0, '#c1baae'],
        [0.25, '#ded4bb'],
        [0.39, '#fff2ce'],
        [0.5, '#fffff3'],
        [0.61, '#fff6da'],
        [0.77, '#e8dfcf'],
        [1, '#b5afa6'],
      ])
        glow.addColorStop(at, c)
      g.rectFill(glow, 4, 2, 632, 188)
      for (let s of [-1, 1]) {
        const a = s === 1 ? 0 : 640,
          f = g.createLinearGradient(a, 0, a + s * 99, 0)
        f.addColorStop(0, '#635a4ea3')
        f.addColorStop(1, '#93857500')
        g.rectFill(f, Math.min(a, a + s * 99), 0, 99, 192)
      }
      grain(g, 6)
    },
    640,
    192,
  )
  function lighting() {
    // Recessed luminous rectangles along the low, uninterrupted public gallery.
    const x0 = 467
    B(473.54, base + 3.712, 666, 15.22, 0.22, 12.28, metal)
    for (let j = 0; j < 76; j++) {
      const x = x0 + 1.209 + j * 2.429,
        z = shopLine(x)
      if (x > 652.72) break
      const lip = x < 535 ? 660.38 : x < 580 ? 656.77 : 655.21
      B(x, base + 3.567, (z + lip) / 2, 2.433, 0.077, z - lip, '#ada89e', 0, 0, 0, true)
      B(x, base + 3.547, lip, 0.1, 0.084, 0.112, metal)
      const n = Math.max(2, Math.round((z - lip) / 3.55))
      for (let i = 0; i < n; i++) {
        let l = (z - lip) / n,
          zz = lip + l * (i + 0.5)
        // Long rounded glare down the middle of the lens, dark seams between leaves.
        P(x, base + 3.518, zz, l - 0.025, 1.248, diffuser, q, 'white', -q)
        if (i === 1) G(x, base + 3.482, zz, 4.776, l * 2.52, '#766744', 0, -q)
      }
      if (j % 3 === 0 && x < 643) B(x, base + 3.569, lip, 7.297, 0.048, 0.029, lead)
    }
    display(479.78, 665.17, '', '', true)
    display(508, 665.1, '↑   Métro    •    Place-d’Armes', '↑    Hall Place Riopelle')
    display(542.12, 662.93, '', '', true)
    display(559.32, 660.09, '←   Billetterie', 'Billetterie   →')
    display(608, 659.5, '', '', true)
    for (let [i, [x, z]] of guideBoards.entries()) {
      const stm = i === 4,
        y = stm ? high : base
      B(x, y + 1.16, z, 0.162, 2.3, 1.114, stm ? blue : lead)
      B(x, y + 0.036, z, 0.489, 0.072, 1.197, black)
      for (let side of [-1, 1]) {
        P(x + side * 0.085, y + 1.183, z, 1.071, 2.242, info, side * q)
        if (stm) P(x, y + 1.422, z + 0.559, 0.837, 0.782, maps)
      }
      S(x, y, z, 1.554, 2.114, 0.66)
    }
    finish()
  }

  function commerce() {
    // The café turns the corner from the coloured hall into the gallery.
    const cafe = local(486.23, base, shopLine(486.23), pi + 0.052)
    cafe.b(0, 1.8, -3.53, 10.68, 3.69, 0.139, '#453b32')
    cafe.p(0, 1.655, -3.428, 10.5, 3.216, stock(5))
    cafe.b(0, 0.02, -1.716, 10.7, 0.045, 3.55, '#c9bbaa')
    cafe.b(0, 3.147, -1.696, 10.68, 0.764, 3.565, '#eeeae1', true)
    cafe.b(0, 3.17, 0.113, 10.713, 0.591, 0.021, '#fffdf8', true)
    cafe.p(
      0,
      3.142,
      0.159,
      4.736,
      0.699,
      lettering('CAFÉ   VAN HOUTTE', black, 'white', 95, '700 @ Arial'),
    )
    cafe.b(-1.59, 0.532, -1.08, 6.648, 1.053, 0.634, '#927055')
    cafe.b(-1.59, 1.1, -1.08, 6.785, 0.126, 0.711, cream)
    for (let j = 0; j < 7; j++) {
      const u = 1.093 - j * 0.916
      cafe.b(u, 0.745, -0.231, 0.431, 0.074, 0.411, '#ac835d')
      for (let v of [-1, 1]) cafe.b(u + v * 0.169, 0.372, -0.231, 0.036, 0.747, 0.332, lead)
      discLight(...cafe.pos(u, 2.765, -1.45), 0.069)
    }
    cafe.b(2.45, 0.673, -1.057, 1.489, 1.35, 0.886, metal)
    cafe.p(2.45, 0.77, -0.586, 1.373, 0.984, stock(4))
    for (let x of [-2.7, -1.25, 0.2]) cafe.p(x, 2.191, -3.28, 1.393, 0.787, media)
    // Gold mullions, frosted glass, graphic panels and individual retail bays.
    for (let [start, end, kind] of [
      [491.55, 513, 0],
      [513, 535, 1],
      [535, 551, 2],
      [551, 577, 1],
      [577, 590, 3],
      [590, 604, 4],
      [604, 624, 1],
      [624, 638, 5],
      [638, 652.7, 6],
    ]) {
      const x = (start + end) / 2,
        w = end - start,
        { b, p, pos } = local(x, base, shopLine(x), pi + 0.052)
      b(0, 1.83, -2.77, w + 0.06, 3.76, 0.113, lead)
      b(0, 0.015, -1.347, w, 0.072, 2.72, '#aca690')
      b(0, 3.474, -1.29, w, 0.3, 2.677, cream, true)
      for (let v of [-1, 1]) b((v * w) / 2, 1.8, -1.36, 0.087, 3.72, 2.76, cream)
      const n = Math.ceil(w / 3.08),
        u = w / n
      for (let j = 0; j < n; j++) {
        const xx = -w / 2 + (j + 0.5) * u
        const light = kind === 4 || kind === 3
        b(xx - u * 0.5, 1.815, 0.025, 0.133, 3.645, 0.147, oak, true)
        b(xx - u * 0.5 + 0.032, 1.8, 0.113, 0.044, 3.624, 0.019, '#dbc69f', true)
        b(xx, 0.061, 0, u, 0.121, 0.092, metal)
        if (kind === 1) {
          p(
            xx,
            1.63,
            -0.087,
            u + 0.003,
            3.228,
            j % 3 === 1 ? storeArt : stone,
            j % 3 === 1 ? 'white' : '#ecdfd4',
          )
          b(xx, 3.4, -0.025, u, 0.48, 0.143, cream)
        } else if (kind === 2) {
          p(xx, 1.555, -2.68, u, 3.111, storeArt)
          b(xx, 3.244, -0.022, u + 0.048, 0.712, 0.195, cream)
        } else {
          p(xx, 1.788, -2.672, u, 3.481, light ? luminous : stock(kind === 6 ? 5 : 0))
          b(xx, 3.295, -1.343, u * 0.742, 0.045, 0.18, warm, true)
          if (kind === 4 || kind === 3) {
            const salon = kind === 4
            b(xx, 1.458, -2.59, u, 2.87, 0.147, salon ? '#f3f2ed' : '#a6987a', true)
            for (let side of [-1, 1]) {
              discLight(...pos(xx + side * u * 0.29, 3.291, -0.7), 0.059)
              b(xx + side * u * 0.479, 1.224, -0.08, 0.02, 2.33, 0.022, metal)
            }
            if (!salon) {
              // Black pots and gift boxes on the cubbies behind the cut flowers.
              b(xx, 1.077, -2.405, u, 2.04, 0.152, '#4c4036')
              for (let row = 0; row < 4; row++) {
                const y = 0.141 + 0.474 * row
                b(xx, y, -2.253, u, 0.054, 0.361, cream)
                for (let i = 0; i < 5; i++) {
                  const a = xx + (i - 2) * u * 0.195
                  b(a - u * 0.094, y + 0.228, -2.263, 0.034, 0.465, 0.379, cream)
                  C(
                    ...pos(a, y + 0.169, -2.192),
                    0.112,
                    0.277,
                    [black, cream, '#887953', '#bc7763'][(i + j + row) % 4],
                    0.148,
                    10,
                  )
                  C(...pos(a, y + 0.301, -2.192), 0.16, 0.036, lead)
                }
              }
            }
          }
          if (kind === 4) {
            // Salon, chrome mirrors and red upholstered chairs.
            b(xx, 1.553, -2.357, 1.063, 1.625, 0.127, '#5c5c5e')
            p(xx, 1.579, -2.286, 0.988, 1.512, inox)
            C(...pos(xx, 0.065, -1.246), 0.285, 0.045, metal, 0.245, 20)
            C(...pos(xx, 0.314, -1.246), 0.085, 0.625, metal)
            b(xx, 0.933, -2.043, 1.27, 0.059, 0.411, cream, true)
            for (let n = 0; n < 4; n++) {
              const a = xx + 0.21 + 0.082 * n
              C(...pos(a, 1.065, -2.046), 0.035, 0.201, [cream, lead, black, oak][n])
              C(...pos(a, 1.178, -2.046), 0.022, 0.04, metal)
            }
            for (let t of [-1, 1]) b(xx + t * 0.522, 1.608, -2.27, 0.039, 1.491, 0.044, '#fffde9', true)
            R(pos(xx, 0.27, -1.07), pos(xx, 0.206, -0.768), 0.022, metal)
            b(xx, 0.215, -0.764, 0.494, 0.042, 0.137, black)
            b(xx, 0.58, -1.246, 0.727, 0.188, 0.759, red)
            b(xx, 0.86, -1.592, 0.748, 0.609, 0.132, red)
            for (let v of [-1, 1]) b(xx + v * 0.336, 0.797, -1.295, 0.112, 0.319, 0.69, red)
          }
          if (kind === 3) {
            const floral = (variant) =>
              art('sky-floral-' + variant, 256, 256, (g) => {
                let s = 3371 + variant * 211
                const r = () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296
                const palettes = [
                  ['#f08ea0', '#c94c71', '#f9dce3'],
                  ['#f5cc7d', '#e59a4a', '#fff4d4'],
                  ['#b67ac4', '#7a3f8f', '#eadcf2'],
                  ['#f3ede0', '#dce4c8', '#eed7a4'],
                  ['#68995a', '#4a7542', '#95b978'],
                ][variant % 5]
                const greens = ['#2f5234', '#466e40', '#5d844b', '#3b613b']
                for (let m = 0; m < 22; m++) {
                  const x = 128 + (r() - 0.5) * 145,
                    y = 88 + (r() - 0.5) * 116
                  g.line(128, 252, x, y, '#3f5f39', 3 + r() * 2)
                  g.save()
                  g.translate(x + (r() - 0.5) * 16, y + 18 + r() * 34)
                  g.rotate((r() - 0.5) * 1.5)
                  g.fillStyle = greens[m % 4]
                  g.beginPath()
                  g.ellipse(0, 0, 7 + r() * 7, 19 + r() * 14, 0, 0, pi * 2)
                  g.fill()
                  g.restore()
                }
                for (let m = 0; m < 18; m++) {
                  const x = 128 + (r() - 0.5) * 134,
                    y = 78 + (r() - 0.5) * 96,
                    rad = 9 + r() * 11
                  for (let p = 0; p < 5; p++) {
                    const a = p * 1.257 + r()
                    g.disc(x + Math.cos(a) * rad * 0.45, y + Math.sin(a) * rad * 0.45, rad * 0.55, palettes[m % 3])
                  }
                  g.disc(x, y, rad * 0.3, '#f2ca66')
                }
              })
            for (let k = 0; k < 4; k++) {
              const a = xx + u * (k - 1.5) * 0.239 + ((k + j) % 2 ? 0.04 : -0.04)
              const zPot = -0.72 - ((k + j) % 3) * 0.16
              const potH = 0.42 + ((k * 3 + j) % 3) * 0.12
              const pot = [cream, lead, '#927464', black, '#b79e82'][(k + j * 2) % 5]
              C(...pos(a, potH / 2, zPot), 0.135, potH, pot, 0.205, 16)
              C(...pos(a, potH + 0.018, zPot), 0.215, 0.042, pot, 0.215, 16)
              C(...pos(a, potH + 0.042, zPot), 0.19, 0.012, '#46322a')
              const size = 0.68 + ((k + j) % 3) * 0.14
              const tex = floral((k + j * 3) % 5)
              for (let c = 0; c < 2; c++)
                P(
                  ...pos(a, potH + size * 0.44, zPot),
                  size,
                  size,
                  tex,
                  pi + 0.052 + k * 0.55 + c * (pi / 2),
                  'white',
                  0,
                  0,
                  3,
                )
            }
          }
          if (kind === 5 || kind === 6) {
            b(xx, 0.59, -0.44, u, 1.175, 0.712, kind === 5 ? '#673a27' : '#382920')
            b(xx, 1.194, -0.44, u, 0.083, 0.736, metal)
            p(xx, 2.03, -1.58, u * 0.815, 0.677, media)
            if (kind === 6)
              p(
                xx,
                0.682,
                -0.074,
                u - 0.068,
                0.349,
                lettering('CAFÉ    •    PIZZA', '#553b31', cream, 74),
              )
          }
          if (kind === 0 && j % 4 !== 0) b(xx, 0.938, -0.092, u, 1.815, 0.051, '#99aaa5', true)
          p(xx, 1.788, 0.022, u - 0.06, 3.549, glazing, '#e4f6ff', 2)
        }
      }
      const title = { 3: 'FLEURISTE   SKY', 4: 'COIFFURE   ZHANG', 5: 'COUCHE-TARD' }[kind]
      if (title) {
        if (kind === 3 || kind === 4) {
          const neon = tex(
            'neon ' + title,
            (g) => {
              // A smoked transom keeps the lit lettering readable across the bright salon.
              const tint = g.createLinearGradient(0, 0, 0, 152)
              tint.addColorStop(0, '#343a40cd')
              tint.addColorStop(0.7, '#414344b8')
              tint.addColorStop(1, '#252832a8')
              g.fillStyle = tint
              g.fillRect(0, 0, 1152, 152)
              g.font = '500 100px Arial'
              g.textAlign = 'center'
              g.textBaseline = 'middle'
              g.shadowBlur = 7
              g.shadowColor = '#202526'
              g.strokeStyle = '#1f2a31'
              g.lineWidth = 7
              g.strokeText(title, 576, 80, 1112)
              g.shadowColor = '#d7eeff'
              g.shadowBlur = 5
              g.fillStyle = kind === 3 ? '#d9eafa' : 'white'
              g.fillText(title, 576, 80, 1112)
            },
            1152,
            152,
          )
          p(0, 2.945, 0.139, Math.min(w - 1.75, 9.7), 0.89, neon, 'white', 2)
        } else p(0, 2.947, 0.121, Math.min(w - 0.32, 9), 0.79, lettering(title, '#6b3028', 'white', 118))
        b(w / 2 - 0.214, 2.933, 0.551, 0.094, 0.821, 1.027, black)
        P(
          ...pos(w / 2 - 0.152, 2.934, 0.551),
          0.943,
          0.786,
          lettering(kind === 4 ? '✂' : kind === 5 ? '24 h' : '✿', black, 'white', 113),
          -q,
        )
      }
      if (kind === 2) sign(x, base + 3.14, shopLine(x) - 0.155, 4, 0.427, 'Saint-Antoine    →', pi)
      finish()
    }
  }
  function boxOffice() {
    // Ticket shutters run in descending order when travelling east.
    B(565.8, base + 1.827, 648.879, 31.7, 3.686, 0.164, black)
    B(565.8, base + 0.002, 650.421, 31.63, 0.06, 3.275, '#827d74')
    B(565.8, base + 3.572, 652.6, 31.76, 0.179, 7.96, lead)
    for (let v of [-1, 1]) B(565.81 + v * 15.769, base + 1.829, 650.445, 0.167, 3.67, 3.269, lead)
    for (let j = 0; j < 12; j++) {
      const x = 551.37 + j * 1.74
      B(x, base + 1.224, 650.953, 1.7, 2.469, 0.23, lead)
      P(x, base + 1.355, 651.078, 1.643, 2.071, inox, 0, '#a29688')
      for (let k = 0; k < 16; k++) B(x, base + 0.819 + 0.087 * k, 651.094, 1.666, 0.011, 0.018, lead)
      B(x, base + 0.879, 651.245, 1.684, 0.068, 0.354, black)
      B(x - 0.852, base + 1.219, 651.176, 0.057, 2.44, 0.126, metal)
      sign(x - 0.091, base + 2.256, 651.19, 0.437, 0.327, String(12 - j), 0, black, 'white', 119)
      B(x, base + 2.58, 651.23, 1.723, 0.282, 0.561, '#383436')
      S(x, base, 651.934, 2.09, 1.06, 0.54)
    }
    B(560.881, base + 2.983, 651.377, 6.29, 0.665, 0.226, black)
    sign(560.88, base + 2.974, 651.5, 5.53, 0.546, 'BILLETTERIE', 0, black, 'white', 103)
    P(569.341, base + 2.963, 651.66, 3.24, 0.847, media)
    for (let x of [576.91, 584.65]) {
      B(x, base + 1.812, 651.86, 7.758, 3.674, 0.256, lead)
      P(x, base + 1.814, 652.001, 7.778, 3.658, terrazzo, 0, 'white', 0, 3.61)
      for (let k of [-1, 0, 1]) {
        discLight(x + k * 2.38, base + 3.566, 652.312, 0.083)
        G(x + k * 2.38, base + 2.981, 652.035, 1.738, 2.724, '#a39b86')
      }
    }
    B(602.33, base + 1.806, 651.841, 27.87, 3.639, 0.217, cream)
    for (let x of [592.56, 601.18, 609.68]) P(x, base + 1.75, 651.98, 7.69, 2.72, storeArt)
    B(609.34, base + 1.536, 652.116, 6.53, 2.28, 0.303, cream)
    P(609.34, base + 1.646, 652.28, 5.74, 1.535, media)
    finish()
  }

  function doors() {
    const { x, z } = portalAxis
    // Lit volume on the public side of the glazed separator.
    B(616.1, base + 1.844, 650.78, 0.213, 3.71, 2.53, cream)
    B(629.17, base + 1.839, 649.49, 26.266, 3.7, 0.179, metal)
    for (let i = 0; i < 11; i++)
      P(
        617.23 + 2.326 * i,
        base + 1.869,
        649.602,
        2.268,
        3.551,
        i < 7 ? inox : stone,
        0,
        i < 7 ? '#bcb2a3' : cream,
      )
    P(620.09, base + 1.657, 649.638, 5.43, 2.24, media)
    for (let j = 0; j < 23; j++) {
      const xx = 587.45 + j * 1.79
      for (let i = 0; i < 3; i++) {
        const zz = 652.578 + i * 1.283
        B(xx, base + 3.28, zz, 0.024, 0.71, 0.026, metal)
        B(xx, base + 2.949, zz, 0.093, 0.829, 0.1, warm, 0, 0, 0, true)
        G(xx, base + 2.937, zz, 1.078, 2.024, '#cc984d', -q)
      }
    }
    for (let [z1, z2] of [
      [649.57, z - 1.1],
      [z + 1.1, 660.64],
      [663.46, shopLine(x)],
    ]) {
      const n = Math.ceil((z2 - z1) / 1.41)
      for (let i = 0; i < n; i++) {
        const t = z1 + ((i + 0.5) * (z2 - z1)) / n
        B(x, base + 1.838, t - (z2 - z1) / (2 * n), 0.094, 3.671, 0.062, metal)
        P(x, base + 1.804, t, (z2 - z1) / n, 3.575, opening.glass, -q, '#e2e5e7', 0, 0, 2)
        for (let h of [0.112, 1.091, 2.442]) B(x, base + h, t, 0.093, 0.06, (z2 - z1) / n, metal)
      }
    }
    for (let v of [-1, 1]) {
      B(x, base + 1.825, z + v * 1.095, 0.144, 3.667, 0.127, metal)
      const hinge = new T.Group()
      hinge.position.set(x, base, z + v * 1.034)
      const part = (u, h, w, l, c, d = 0.057, a = 1) => {
        const mesh = new T.Mesh(
          new T.BoxGeometry(w, l, d),
          new T.MeshBasicMaterial({ color: c, opacity: a, transparent: a < 1, depthWrite: a === 1 }),
        )
        mesh.position.set(-v * u, h, 0)
        hinge.add(mesh)
      }
      part(0.517, 1.2, 1.023, 2.39, '#b1bec0', 0.019, 0.215)
      for (let u of [0.043, 0.994]) part(u, 1.199, 0.078, 2.4, metal)
      for (let h of [0.074, 1.039, 2.33]) part(0.517, h, 1.032, 0.096, metal, 0.105)
      part(0.52, 1.42, 0.934, 0.064, '#fcfbed', 0.037)
      part(0.926, 1.151, 0.049, 0.71, lead, 0.171)
      opening.doors.push({
        e: edges.find((e) => e.kind === 'portal'),
        p: { x, y: base, z },
        hinge,
        yaw: -q,
        side: v,
        facing: 1,
        open: 0,
      })
      scene.add(hinge)
    }
    B(x, base + 2.479, z, 0.159, 0.156, 2.213, metal)
    B(x, base + 2.781, z, 0.14, 0.438, 3.751, black)
    sign(x - 0.09, base + 2.784, z, 3.69, 0.41, '↑   Métro    Place-d’Armes', -q)
    sign(x + 0.09, base + 2.784, z, 3.69, 0.41, 'Palais des congrès    •    RÉSO', q)
    P(x, base + 3.255, z, 2.161, 0.671, opening.glass, -q, 'white', 0, 0, 2)
    // Glazed revolving door alongside the accessible swing leaves.
    C(630, base + 2.487, 662.21, 1.465, 0.222, metal, 1.465, 30)
    C(630, base + 0.019, 662.21, 1.464, 0.025, lead, 1.464, 30)
    C(630, base + 1.247, 662.21, 0.076, 2.482, metal)
    for (let i = 0; i < 4; i++) {
      const t = i * q + 0.479,
        x = 630 + Math.cos(t) * 0.693,
        z = 662.21 - Math.sin(t) * 0.693
      P(x, base + 1.185, z, 1.361, 2.37, opening.glass, t, 'white', 0, 0, 2)
      B(x, base + 1.039, z, 1.36, 0.061, 0.076, metal, t)
      B(2 * x - 630, base + 1.185, 2 * z - 662.21, 0.069, 2.375, 0.059, metal, t)
    }
    finish()
  }
  // Each stair surface sits on the continuous camera slope. Keep handrails
  // aligned with the three masonry openings for both travel directions.
  function flight(frame, n, d, rise, width, rails, finishColor) {
    const { b, pos } = frame,
      step = d / n
    for (let j = 0; j < n; j++) {
      const y = ((j + 1) * rise) / n
      b(0, y - rise / n / 2, -(j + 0.5) * step, width, rise / n, step + 0.018, finishColor)
      b(0, y + 0.005, -(j + 0.045) * step, width, 0.013, 0.029, black)
      if (j === 0 || j === n - 1)
        b(0, y + 0.012, -(j + 0.152) * step, width, 0.011, 0.041, '#f0bf3c', true)
    }
    for (let x of rails) {
      R(pos(x, 0.932, 0.361), pos(x, 0.932, 0), 0.033, metal)
      R(pos(x, 0.932, 0), pos(x, rise + 0.932, -d), 0.033, metal)
      R(pos(x, rise + 0.932, -d), pos(x, rise + 0.932, -d - 0.348), 0.033, metal)
      for (let i = 0; i <= Math.ceil(d / 1.6); i++) {
        const f = i / Math.ceil(d / 1.6)
        b(x, f * rise + 0.439, -d * f, 0.049, 0.987, 0.051, metal)
      }
    }
  }
  function landing() {
    flight(
      local(645.85, base, 649.6),
      risers('seuil', 0.48),
      1.08,
      0.48,
      7.2,
      [-3.5, -1.24, 1.24, 3.5],
      '#aba499',
    )
    B(652.82, base + 1.868, 656.8, 0.211, 3.757, 14.57, '#b3b1a6')
    // Depth beyond the junction, with a screen of glazing.
    P(652.699, base + 1.807, 657.383, 13.733, 3.485, storeArt, -q)
    for (let z = 650; z < 664; z += 1.591) B(652.668, base + 1.793, z, 0.07, 3.619, 0.059, metal)
    sign(652.61, base + 2.68, 656.93, 3.98, 0.442, '←    Métro   Place-d’Armes', -q)
    B(651.08, base + 1.855, 649.512, 3.268, 3.721, 0.174, stoneColor)
    B(645.85, base + 3.645, 649.621, 7.24, 0.467, 0.19, stoneColor)
    B(645.85, high + 3.336, 641.21, 8.337, 0.193, 14.669, '#918f83', 0, 0, 0, true)
    for (let v of [-1, 1]) B(645.85 + v * 3.624, base + 1.967, 649.032, 0.113, 3.96, 1.209, stoneColor)
    B(642.21, high + 1.621, 648.492, 0.378, 3.293, 0.149, metal)
    // The glazed wall looks back to the pendant lights in the Palais.
    B(642.004, high - 0.428, 641.217, 0.17, 1.03, 14.663, lead)
    for (let i = 0; i < 10; i++) {
      const z = 634.7 + 1.454 * i
      B(642.04, high + 1.658, z - 0.714, 0.108, 3.345, 0.079, metal)
      P(642.07, high + 1.64, z, 1.42, 3.301, opening.glass, q, '#94b2bc', 0, 0, 2)
      B(642.05, high + 2.552, z, 0.083, 0.065, 1.466, metal)
    }
    B(641.31, high + 1.621, 633.916, 1.561, 3.287, 0.237, metal)
    B(629.78, base + 1.53, 646.97, 24.39, 3.32, 5.101, stoneColor)
    B(632.23, high - 0.055, 639.17, 19.71, 0.156, 11.174, stoneColor)
    B(632.28, high + 3.299, 639.17, 19.731, 0.166, 11.174, metal)
    B(622.37, high + 1.639, 639.17, 0.154, 3.397, 11.174, lead)
    B(632.28, high + 1.636, 633.777, 19.731, 3.377, 0.144, cream)
    sign(
      642.127,
      high + 2.17,
      641.36,
      10.886,
      0.681,
      'Palais des congrès de Montréal',
      q,
      '#787974',
      'white',
      110,
    )
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 3; j++) {
        const x = 640.86 - j * 1.438,
          z = 634.54 + i * 1.153
        B(x, high + 2.931, z, 0.069, 0.812, 0.069, warm, 0, 0, 0, true)
        G(x, high + 2.832, z, 0.75, 1.41, '#c78139', q)
      }
    for (let z = 635.05; z < 649; z += 2.266) {
      for (let x of [643.7, 648.23]) discLight(x, high + 3.222, z, 0.105)
      for (let x of [645.9, 649.875]) {
        B(x, high + 3.224, z, 0.48, 0.028, 0.672, black)
        for (let k = 0; k < 7; k++) B(x, high + 3.197, z - 0.31 + 0.1 * k, 0.48, 0.02, 0.018, metal)
      }
    }
    B(649.55, high + 3.219, 641.04, 0.578, 0.052, 13.973, '#292b2a')
    for (let i = 0; i < 26; i++) B(649.55, high + 3.182, 634.354 + i * 0.534, 0.574, 0.028, 0.023, lead)
    const face = local(650.069, high, 639.6, -q)
    face.b(0, 2.775, 0, 14.7, 1.071, 0.253, stoneColor)
    face.p(0, 2.817, 0.14, 14.7, 1.131, stone, 'white')
    face.b(0, 2.623, 0.147, 8.776, 0.248, 0.041, black)
    face.p(0, 2.623, 0.171, 1.895, 0.239, lettering('PLACE-D’ARMES', black, 'white', 108))
    for (const v of [-1, 1]) {
      face.b(1.057 * v, 2.635, 0.181, 0.093, 0.086, 0.025, '#f28537', true)
    }
    for (let [u, w] of [
      [-4.875, 1.392],
      [6.6, 4.866],
      [-1.416, 0.457],
      [1.416, 0.457],
    ]) {
      face.b(u, 1.167, -0.534, w, 2.37, 1.164, '#885c43')
      P(...face.pos(u, 1.169, 0.063), w, 2.345, brick, -q, '#af9482', 0, 1.14)
      for (let side of [-1, 1])
        P(
          ...face.pos(u + side * (w / 2 + 0.009), 1.139, -0.54),
          1.048,
          2.267,
          inox,
          side === 1 ? 0 : pi,
          '#a8aba8',
        )
      // Carry the brick reveal through to the stair side.
      P(...face.pos(u, 1.171, -1.126), w, 2.346, brick, q, 'white', 0, 1.42)
      for (const side of [-1, 1]) {
        const edge = u + side * (w / 2 - 0.038)
        face.b(edge, 1.161, 0.076, 0.063, 2.32, 0.038, metal)
        face.b(edge, 1.161, -1.127, 0.066, 2.32, 0.045, metal)
      }
    }
    for (let i = 0; i < 4; i++) {
      const z = 634.838 + i * 0.226
      C(649.424, high + 0.052, z, 0.133, 0.104, lead)
      C(649.424, high + 0.491, z, 0.029, 0.91, metal)
      C(649.424, high + 0.927, z, 0.046, 0.108, black)
    }
    face.p(-5.001, 1.504, 0.096, 1.24, 0.891, maps)
    B(650.73, high + 2.366, 639.6, 1.33, 0.214, 8.44, metal)
    for (let i = 0; i < 3; i++)
      B(650.69, high + 2.251, 636.79 + i * 2.821, 1.131, 0.019, 2.622, '#dfdfcd', 0, 0, 0, true)
    finish()
  }
  function mezzanine() {
    // The flight is drawn from the bottom, looking back towards the Palais.
    flight(
      local(654.08, low, 639.6, q),
      risers('marche', 1.44),
      2.88,
      1.44,
      8.397,
      [-4.032, -1.416, 1.416, 4.032],
      '#adaba2',
    )
    for (let v of [-1, 1]) {
      B(652.81, low + 1.93, 639.6 + v * 4.29, 3.45, 4.12, 0.174, lead)
      B(654.02, low + 2.979, 639.6 + v * 6.98, 0.317, 5.986, 5.628, stoneColor)
    }
    B(652.14, low + 4.894, 639.6, 4.056, 2.091, 8.687, stoneColor)
    sign(654.182, low + 4.623, 639.6, 5.84, 0.868, 'Palais des congrès    ↖     OASIS', q)
    for (let [z, w, t] of [
      [636.26, 1.87, 'Complexe Desjardins'],
      [638.11, 1.81, 'Guy-Favreau'],
      [639.96, 1.818, 'Quartier chinois'],
      [641.51, 1.229, 'SORTIE  ↗'],
      [643, 1.682, 'Palais des Congrès'],
    ])
      sign(
        654.192,
        low + 3.973,
        z,
        w,
        0.227,
        t,
        q,
        t.startsWith('SORTIE') ? red : cream,
        t.startsWith('SORTIE') ? cream : black,
        94,
      )
    for (const v of [-1, 1]) {
      const z = 639.6 + v * 1.416
      // Paired stainless rails and return posts.
      const x = 654.08
      const Z = z + v * 0.184
      R([x + 0.33, low + 0.926, Z], [x, low + 0.926, Z], 0.025, metal)
      R([x, low + 0.926, Z], [651.2, high + 0.926, Z], 0.025, metal)
      R([x + 0.29, low + 0.926, Z], [x + 0.29, low, Z], 0.025, metal)
      R([x + 0.29, low + 0.926, Z], [x + 0.29, low + 0.926, z], 0.025, metal)
      R([651.2, high + 0.926, Z], [651.2, high + 0.926, z], 0.025, metal)
      R([651.2, high + 0.926, Z], [651.2, high, Z], 0.025, metal)
    }
    // At Place-d’Armes the centre aisle stays open. The two banks of
    // turnstiles serve different platforms on either side of the skylight.
    B(676.22, low + 6.07, 639.6, 44.453, 0.366, 19.77, '#574f42')
    B(676.14, low + 2.928, 630.667, 44.439, 5.981, 0.234, '#716758')
    B(676.14, low + 2.93, 648.11, 44.437, 5.984, 0.194, '#6f6354')
    const truss = '#64605b'
    for (let i = 0; i < 16; i++) {
      const x = 655.332 + i * 2.77
      B(x, low + 5.39, 641.22, 0.332, 1.079, 13.57, '#776a58')
      for (const v of [-1, 1])
        P(x + v * 0.17, low + 5.397, 641.22, 13.59, 1.082, stone, v * q, '#ad9d8a', 0, 2.13)
      B(x + 1.387, low + 5.848, 641.24, 2.439, 0.097, 13.41, '#776d5c')
      B(x, low + 5.487, 634.53, 2.768, 0.73, 0.19, '#a94029', 0, 0, 0, true)
      if (i === 0 || i === 6 || i === 12) {
        for (let j = 0; j < 17; j++) {
          const z = 635.06 + j * 0.767
          B(x + 1.386, low + 5.014, z, 2.414, 0.311, 0.737, '#c0522e', 0, 0, 0, true)
          for (let u of [0.869, 1.829]) C(x + u, low + 4.847, z, 0.108, 0.034, black)
        }
      }
      // Pairs of suspended bell lights between the beams.
      for (const z of [637.81, 643.27]) {
        B(x + 1.38, low + 5.041, z, 0.021, 1.44, 0.021, lead)
        C(x + 1.38, low + 4.388, z, 0.177, 0.214, '#dbbc8f', 0.057, 16)
        C(x + 1.38, low + 4.297, z, 0.188, 0.043, lead, 0.186, 16)
        C(x + 1.38, low + 4.235, z, 0.139, 0.082, cream, 0.156, 16)
        G(x + 1.38, low + 4.235, z, 0.959, 0.836, '#ffc373', -q)
        G(x + 1.38, low + 4.235, z, 0.652, 0.678, '#fff5bf', q)
      }
      P(x, low + 2.232, 647.998, 2.753, 4.469, stone, pi, '#867c6e', 0, 2.413)
      B(x, low + 0.257, 647.91, 2.768, 0.503, 0.173, lead)
      B(x, low + 4.256, 647.49, 2.772, 0.724, 1.104, '#857d70')
      // Vertical windows set back behind the lower beam. Above them is a
      // separate inclined strip of glazing with triangular steel bracing.
      P(x, low + 1.844, 630.825, 2.746, 1.987, sky, 0, '#e8eff4')
      B(x, low + 1.844, 630.91, 0.072, 2.058, 0.105, lead)
      B(x, low + 1.876, 630.926, 2.768, 0.053, 0.106, lead)
      B(x, low + 3.117, 632.271, 2.776, 0.239, 3.11, '#766d5b')
      B(x, low + 3.232, 633.527, 2.779, 0.815, 0.678, '#766d5b')
      P(x, low + 3.259, 633.874, 2.755, 0.849, stone, 0, '#948977', 0, 2.38)
      if (i % 3 === 1) {
        B(x, low + 1.52, 633.176, 0.897, 3.179, 0.967, '#82775f')
        P(x, low + 1.441, 633.685, 0.722, 1.045, maps)
      }
      const pitch = -0.906
      for (const dx of [-0.693, 0.693]) {
        B(x + dx, low + 4.288, 634.33, 1.359, 0.046, 1.963, '#d4e3ff', 0, pitch, 0, true)
        const X = x + dx - 0.693
        R([X, low + 3.561, 633.668], [X, low + 4.995, 634.821], 0.036, truss)
        R([X, low + 3.561, 633.668], [X, low + 4.833, 635.328], 0.03, truss)
        R([X, low + 4.833, 635.328], [X, low + 4.995, 634.821], 0.029, truss)
        R([X, low + 4.285, 634.218], [X, low + 4.539, 634.944], 0.027, truss)
      }
      B(x, low + 4.251, 634.397, 2.772, 0.052, 0.056, truss)
    }
    const subwayTile = tex('mezzanine joints', (g) => {
      g.rectFill('#867e72')
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++)
          g.rectFill(
            ['#aba193', '#a59d93', '#a89f92', '#a89e91'][(i * i + 11 * j + 7 * i * j) % 4],
            64 * i,
            64 * j,
            63,
            63,
          )
      grain(g, 23)
    })
    P(682.461, low - 0.004, 639.47, 31, 17.674, subwayTile, 0, 'white', -q, 3.5)
    for (const z of [633.726, 645.58]) S(668.32, low, z, 3.428, 6.984, 0.61)
    S(669.58, low, 637.673, 1.538, 2.185, 0.73)
    B(676.141, low - 0.071, 647.835, 44.22, 0.134, 0.828, stoneColor)
    B(698.05, low + 2.915, 639.4, 0.189, 5.984, 17.86, lead)
    for (let z of [633.72, 636.76, 639.8, 642.84, 645.88]) {
      P(697.931, low + 1.734, z, 2.85, 3.351, sky, -q)
      B(697.8, low + 1.119, z, 0.163, 0.087, 3.039, metal)
    }
    sign(697.655, low + 3.714, 639.6, 8.936, 0.566, 'SORTIE    →    Saint-Urbain', -q, red)
    for (const side of [-1, 1]) {
      const z0 = side < 0 ? 631.939 : 643.62
      for (let j = 0; j < 4; j++) {
        const z = z0 + j * 1.146,
          x = 668.3
        B(x, low + 0.508, z, 1.548, 1.016, 0.32, '#bab6ad')
        P(x - 0.783, low + 0.508, z, 0.303, 0.967, inox, -q, cream)
        B(x, low + 1.024, z, 1.567, 0.059, 0.334, metal)
        B(x - 0.43, low + 1.076, z, 0.442, 0.087, 0.289, lead, 0, 0, 0.218)
        B(x - 0.515, low + 1.104, z, 0.213, 0.018, 0.243, blue, 0, 0, 0.218, true)
        sign(
          x - 0.797,
          low + 0.745,
          z,
          0.196,
          0.189,
          j % 3 ? '↓' : '−',
          -q,
          j % 3 ? '#207b45' : red,
          'white',
          124,
        )
        if (j < 3) {
          B(x, low + 0.807, z + 0.177, 0.407, 0.357, 0.105, lead)
          for (const a of [0, 2.094, -2.094]) {
            R(
              [x, low + 0.81, z + 0.222],
              [x + 0.365 * Math.sin(a), low + 0.646 + 0.312 * Math.cos(a), z + 0.936],
              0.023,
              metal,
            )
          }
        } else if (side === -1) {
          B(x, low + 0.536, z + 0.486, 0.084, 1.071, 0.62, metal)
        }
      }
      const z = side < 0 ? 635.825 : 643.109
      B(674.425, low + 0.443, z, 10.714, 0.881, 0.199, '#a4a093')
      B(674.425, low + 0.063, z, 10.718, 0.125, 0.22, black)
      R([669.07, low + 0.981, z], [679.78, low + 0.981, z], 0.047, metal)
      // Lit rectangular wayfinding boxes suspended on thin rods.
      const X = 668.47,
        Z = side < 0 ? 634.472 : 645.144
      for (const v of [-1, 1]) B(X, low + 4.209, Z + v * 1.445, 0.021, 2.613, 0.021, black)
      B(X, low + 2.934, Z, 0.493, 0.326, 3.611, black)
      B(X, low + 2.761, Z, 0.447, 0.034, 3.557, warm, 0, 0, 0, true)
      sign(
        X - 0.258,
        low + 2.935,
        Z,
        3.513,
        0.272,
        side < 0 ? '●    Côte-Vertu    ↖' : '●    Montmorency   ↗',
        -q,
        '#aa4320',
      )
      P(
        666.876,
        low + 0.011,
        Z,
        3.649,
        0.376,
        lettering(side < 0 ? '●   Côte-Vertu' : '●   Montmorency', lead, cream, 89),
        -q,
        'white',
        -q,
      )
    }
    B(666.876, low + 0.006, 639.12, 0.391, 0.009, 16.64, lead)
    // Stainless sorting bins, a pair of freestanding signs and the open aisle.
    for (let i = 0; i < 3; i++) {
      const z = 637.206 + i * 0.467
      B(669.58, low + 0.508, z, 0.457, 1.016, 0.442, lead)
      P(669.341, low + 0.523, z, 0.431, 0.898, inox, -q)
      B(669.535, low + 0.998, z, 0.466, 0.086, 0.456, metal)
      B(669.526, low + 1.044, z, 0.232, 0.012, 0.292, black)
      sign(669.321, low + 0.59, z, 0.223, 0.248, i ? '♻' : '●', -q, i ? blue : lead)
    }
    for (const side of [-1, 1]) {
      const z = side < 0 ? 636.522 : 642.572
      B(667.646, low + 0.083, z, 0.578, 0.076, 0.863, lead)
      B(667.646, low + 1.029, z, 0.108, 1.916, 0.795, metal)
      sign(667.581, low + 1.737, z, 0.758, 0.267, side < 0 ? 'Côte-Vertu' : 'Montmorency', -q, '#be562d')
      const arrow = tex(
        'direction ' + side,
        (g) => {
          g.rectFill(cream)
          g.rectFill('#1c1c22', 33, 86, 190, 192)
          g.type(side < 0 ? '←' : '→', 128, 182, 155, 'white', 'center', '600 @ Arial')
          g.rectFill('#aaa59b', 0, 450, 256, 40)
        },
        256,
        490,
      )
      P(667.581, low + 0.837, z, 0.756, 1.458, arrow, -q)
      S(667.646, low, z, 1.27, 1.88, 0.82)
    }
    for (const u of [-1, 1]) B(671.46, low + 4.079, 639.56 + u * 1.646, 0.023, 2.221, 0.023, black)
    B(671.46, low + 2.985, 639.56, 0.393, 0.319, 4.515, black)
    B(671.46, low + 2.822, 639.56, 0.373, 0.031, 4.435, warm, 0, 0, 0, true)
    sign(
      671.253,
      low + 2.985,
      639.56,
      4.437,
      0.276,
      '↑    Palais de justice       Église Notre-Dame',
      -q,
    )
    const booth = (x, z) => {
      S(x, low, z, 4.36, 4.36, 0.89)
      C(x, low + 0.646, z, 1.213, 1.292, lead, 1.213, 32)
      C(x, low + 1.671, z, 1.19, 1.252, '#3e4949', 1.193, 32)
      for (let i = 0; i < 22; i++) {
        const a = (i * 2 * pi) / 22
        const X = x + 1.186 * Math.sin(a),
          Z = z + 1.186 * Math.cos(a)
        B(X, low + 1.649, Z, 0.037, 1.312, 0.07, metal, a)
        P(X, low + 1.629, Z, 0.339, 1.231, glazing, a, '#b4d2ee', 0, 0, 2)
        P(x + 1.224 * Math.sin(a), low + 0.531, z + 1.224 * Math.cos(a), 0.348, 1.05, inox, a)
      }
      C(x, low + 1.081, z, 1.252, 0.106, red, 1.252, 32)
      C(x, low + 2.33, z, 1.291, 0.343, black, 1.291, 32)
      sign(x - 1.317, low + 2.334, z, 1.771, 0.219, '●  PLACE-D’ARMES', -q)
    }
    booth(674.81, 641.917)
    booth(685.4, 636.89)
    for (let [x, z] of [
      [657.11, 632.264],
      [661.161, 646.77],
      [678.03, 636.4],
      [682.31, 642.4],
    ]) {
      for (let v of [-1, 1]) B(x + v * 1.226, low + 0.26, z, 0.077, 0.524, 0.563, lead)
      S(x, low, z, 4.56, 1.531, 0.73)
      B(x, low + 0.477, z, 3.13, 0.102, 0.68, blue)
      B(x, low + 0.781, z + 0.308, 3.12, 0.43, 0.086, blue)
    }
    finish()
  }

  function bridge() {
    const e = edges.find((e) => e.kind === 'viaductLift'),
      l = local(e.a.x, high, e.a.z)
    opening.escalator(l, 0, e.d, e.rise, true, true)
    opening.escalator(l, -1.42, e.d, e.rise, false, true)
    for (let [offset, w] of [
      [-2.965, 1.634],
      [2.25, 3.047],
    ])
      flight(
        local(e.a.x + offset, high, e.a.z),
        risers(e.kind, e.rise),
        e.d,
        e.rise,
        w,
        [-w / 2 + 0.063, w / 2 - 0.063],
        '#a5a195',
      )
  }
  northWindows()
  await pause()
  lighting()
  await pause()
  commerce()
  await pause()
  boxOffice()
  await pause()
  doors()
  await pause()
  landing()
  await pause()
  mezzanine()
  await pause()
  bridge()
  finish()
}
