import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Geometry is authored in metres relative to a bone, cached by style,
// and shared across the cast. One draw per visible wearable.
const cache = new Map()
const material = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
const dark = 0x252529,
  edge = 0x48494c,
  metal = 0xb3a28e
function build(kind, style) {
  const parts = []
  function add(geometry, color) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    const c = new T.Color(color),
      n = g.attributes.normal
    const rgb = new Float32Array(n.count * 3)
    for (let i = 0; i < n.count; i++) {
      const light = 0.68 + 0.35 * n.getY(i) + 0.103 * n.getX(i) - 0.12 * n.getZ(i)
      rgb.set([c.r * light, c.g * light, c.b * light], 3 * i)
    }
    g.setAttribute('color', new T.BufferAttribute(rgb, 3))
    parts.push(g)
  }
  function oval(x, y, z, w, h, d, c) {
    add(new T.SphereGeometry(1, 24, 12).scale(w, h, d).translate(x, y, z), c)
  }
  function curve(points, r, c, closed = false, n = 16) {
    const line = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
      closed,
    )
    add(new T.TubeGeometry(line, n, r, 6, closed), c)
  }
  if (kind === 'glasses') {
    const frame = [0, 0x282428, 0x88633f, 0x703635][style]
    const width = style === 2 ? 0.023 : 0.026
    const h = style === 1 ? 0.016 : 0.02
    const r = style === 2 ? 0.0012 : 0.0022
    for (const s of [-1, 1]) {
      const rim = []
      for (let i = 0; i < 28; i++) {
        const a = (Math.PI * 2 * i) / 28
        const rounded = (x) => Math.sign(x) * Math.pow(Math.abs(x), style === 1 ? 0.59 : 0.95)
        const x = rounded(Math.cos(a)),
          y = rounded(Math.sin(a))
        rim.push([s * (0.033 + width * x), h * y - 0.003, 0.036 - 0.004 * x])
      }
      curve(rim, r, frame, true, 32)
      curve(
        [
          [s * 0.056, 0.003, 0.032],
          [s * 0.068, 0.004, 0.019],
          [s * 0.074, 0.004, -0.021],
          [s * 0.078, 0, -0.063],
          [s * 0.079, -0.014, -0.079],
        ],
        r,
        frame,
      )
      oval(s * 0.058, 0.003, 0.034, 0.0024, 0.0011, 0.001, metal)
    }
    curve(
      [
        [-0.009, 0.002, 0.039],
        [0, 0.005, 0.041],
        [0.009, 0.002, 0.039],
      ],
      r,
      frame,
    )
  } else if (kind === 'phones') {
    const c = style ? 0xc7c1b5 : 0x242332
    const line = []
    for (let i = 0; i <= 20; i++) {
      const a = (Math.PI * i) / 20
      line.push([0.105 * Math.cos(a), 0.141 * Math.sin(a), -0.06])
    }
    curve(line, 0.008, c, false, 28)
    for (const s of [-1, 1]) {
      oval(s * 0.084, -0.017, -0.063, 0.017, 0.052, 0.041, dark)
      oval(s * 0.101, -0.017, -0.063, 0.016, 0.049, 0.037, c)
      oval(s * 0.115, -0.017, -0.063, 0.003, 0.028, 0.021, style ? metal : edge)
      oval(s * 0.118, -0.017, -0.063, 0.001, 0.024, 0.017, c)
    }
  } else if (kind === 'knit') {
    const c = [0x29354b, 0x954331, 0x434940, 0x7a6759][style]
    oval(0, 0.064, -0.069, 0.101, 0.085, 0.12, c)
    add(new T.CylinderGeometry(0.104, 0.101, 0.046, 48).scale(1, 1, 1.17).translate(0, 0.052, -0.069), c)
    for (let i = 0; i < 64; i++) {
      const theta = (i * 2 * Math.PI) / 64
      const x = Math.sin(theta),
        z = Math.cos(theta)
      add(
        new T.CylinderGeometry(0.0014, 0.0014, 0.045, 4).translate(0.102 * x, 0.052, -0.069 + 0.119 * z),
        c,
      )
    }
    add(new T.BoxGeometry(0.024, 0.017, 0.004).rotateY(0.48).translate(0.046, 0.046, 0.038), 0xb18c6a)
  } else if (kind === 'scarf') {
    const c = [0x803243, 0x2a434a, 0xb8a38e, 0x3d405d][style]
    for (let j = 0; j < 3; j++) {
      add(
        new T.TorusGeometry(0.086, 0.028 - j * 0.003, 8, 36)
          .rotateX(Math.PI / 2)
          .scale(1.1, 1, 1.15)
          .rotateZ(0.13 * (j - 1))
          .translate(0, -0.055 + 0.025 * j, 0),
        c,
      )
    }
    for (const s of [-1, 1]) {
      const fold = new T.BoxGeometry(0.073, 0.277, 0.019, 8, 16, 1),
        xyz = fold.attributes.position
      for (let i = 0; i < xyz.count; i++) {
        const x = xyz.getX(i),
          y = xyz.getY(i),
          z = xyz.getZ(i)
        xyz.setXYZ(
          i,
          x + s * (0.042 - y * 0.185),
          y - 0.182,
          0.165 - 0.063 * Math.exp((y - 0.14) * 15) + z + 0.006 * Math.sin(x * 165),
        )
      }
      fold.computeVertexNormals()
      add(fold, c)
    }
  } else if (kind === 'watch') {
    add(new T.TorusGeometry(0.032, 0.007, 6, 18).rotateX(Math.PI * 0.5), 0x443426)
    add(
      new T.CylinderGeometry(0.018, 0.018, 0.008, 20).rotateZ(Math.PI / 2).translate(0.033, 0, 0),
      metal,
    )
    add(
      new T.CylinderGeometry(0.015, 0.015, 0.009, 20).rotateZ(Math.PI / 2).translate(0.034, 0, 0),
      dark,
    )
  }
  return mergeGeometries(parts)
}
export function dress(mesh, model, traits, id) {
  const pieces = []
  function attach(kind, style, joint, anchor, scale) {
    const key = kind + style
    if (!cache.has(key)) cache.set(key, build(kind, style))
    const item = new T.Mesh(cache.get(key), material)
    item.matrixAutoUpdate = false
    mesh.add(item)
    const bind = new T.Matrix4().makeScale(...scale).setPosition(...anchor)
    pieces.push({ item, joint, bind })
  }
  const [x, y, z] = model.eye
  const skull = 0.57 + (0.43 * x) / 0.03
  const size = model.height / 1.76
  if (traits.glasses) attach('glasses', traits.glasses, 2, [0, y, z], [skull, skull, skull])
  if (traits.headphones) attach('phones', id % 2, 2, [0, y, z], [skull, skull, skull])
  if (traits.knitCap) attach('knit', id % 4, 2, [0, y, z], [skull, skull, skull])
  if (traits.scarf) {
    const neck = model.bones[2]
    attach(
      'scarf',
      id % 4,
      1,
      [0, neck.y - 0.061, neck.z],
      [size, size, size * (1 + model.build * 0.17)],
    )
  }
  if (traits.habit === 0 && !traits.item) {
    const b = model.bones[8]
    attach('watch', 0, 7, [b.x, b.y + 0.025, b.z - 0.005], [size, size, size])
  }
  if (!pieces.length) return null
  return (pose, d) => {
    for (const { item, joint, bind } of pieces) {
      item.visible = d < 23
      if (!item.visible) continue
      item.matrix.multiplyMatrices(pose[joint], bind)
      item.matrixWorldNeedsUpdate = true
    }
  }
}
