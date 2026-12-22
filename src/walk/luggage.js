import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// One rigid object per accessory, carried by the upper back or a wrist.
// The side gussets, folded edges, cord loops and pulls keep their depth at eye level.
const cloth = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
const cache = new Map()
function makeBag(kind, index) {
  const pieces = []
  function part(g, c) {
    const colors = [],
      tint = new T.Color(c),
      n = g.attributes.normal
    for (let i = 0; i < n.count; i++) {
      const f = 0.65 + 0.32 * n.getY(i) - 0.114 * n.getZ(i) + 0.145 * n.getX(i)
      colors.push(f * tint.r, f * tint.g, f * tint.b)
    }
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    pieces.push(g.index ? g.toNonIndexed() : g)
  }
  function box(x, y, z, w, h, d, r, c) {
    part(new RoundedBoxGeometry(w, h, d, 2, r).translate(x, y, z), c)
  }
  function cord(points, r, c) {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    part(new T.TubeGeometry(curve, 18, r, 6), c)
  }
  const dark = 0x24242a,
    trim = 0x454247,
    chrome = 0xc3bcbc
  if (kind === 'coffee') {
    const paper = [0xb27548, 0x843829, 0xebe0c5, 0x305953][index]
    part(new T.CylinderGeometry(0.044, 0.032, 0.135, 22), 0xf3e9d8)
    part(new T.CylinderGeometry(0.0425, 0.036, 0.076, 22), paper)
    for (const [y, r, h, c] of [
      [0.066, 0.046, 0.008, trim],
      [0.073, 0.044, 0.01, dark],
      [0.079, 0.04, 0.004, trim],
      [-0.066, 0.033, 0.003, 0xeae2d3],
    ]) {
      part(new T.CylinderGeometry(r, r, h, 22).translate(0, y, 0), c)
    }
    box(0.014, 0.082, 0.03, 0.014, 0.003, 0.006, 0.001, 0x0d0e12)
  } else if (kind === 'phone') {
    box(0, 0, 0, 0.077, 0.152, 0.012, 0.005, 0x252831)
    box(0, 0, -0.006, 0.069, 0.139, 0.002, 0.001, 0x8fa7b5)
    box(0.02, 0.052, 0.007, 0.027, 0.034, 0.004, 0.002, 0x14151b)
    for (const y of [0.059, 0.046]) box(0.02, y, 0.01, 0.009, 0.009, 0.003, 0.001, 0x5b5d66)
  } else if (kind === 'pack') {
    const canvas = [0x313643, 0x793e2d, 0x273a39, 0x4c3c33][index]
    box(0, 0, 0, 0.327, 0.452, 0.194, 0.074, canvas)
    box(0, -0.075, -0.082, 0.294, 0.237, 0.107, 0.034, canvas)
    box(0, -0.013, -0.135, 0.24, 0.01, 0.01, 0.002, dark)
    box(0.082, -0.027, -0.143, 0.009, 0.032, 0.007, 0.003, chrome)
    box(0, 0.13, -0.097, 0.055, 0.047, 0.007, 0.003, 0xb88757)
    for (const v of [-1, 1]) {
      cord(
        [
          [0.145 * v, -0.165, -0.07],
          [0.151 * v, 0.094, -0.064],
          [0.105 * v, 0.19, -0.063],
          [0, 0.208, -0.05],
        ],
        0.006,
        dark,
      )
      cord(
        [
          [0.126 * v, 0.119, 0.005],
          [0.138 * v, 0.216, 0.112],
          [0.124 * v, 0.207, 0.247],
          [0.15 * v, 0.066, 0.302],
          [0.149 * v, -0.104, 0.22],
          [0.102 * v, -0.166, 0.06],
        ],
        0.021,
        dark,
      )
      box(0.149 * v, 0.068, 0.32, 0.042, 0.026, 0.009, 0.004, trim)
      box(0.149 * v, -0.105, -0.014, 0.036, 0.147, 0.127, 0.017, trim)
      box(0.152 * v, 0.021, -0.069, 0.009, 0.04, 0.01, 0.002, chrome)
    }
    cord(
      [
        [-0.036, 0.21, 0],
        [0, 0.255, 0.027],
        [0.036, 0.21, 0],
      ],
      0.009,
      dark,
    )
  } else {
    const paper = [0xcfad83, 0x6f2f29, 0x344c5e, 0xded7c7][index]
    box(0, -0.24, 0, 0.128, 0.295, 0.313, 0.006, paper)
    box(0, -0.092, 0, 0.12, 0.002, 0.306, 0.001, 0x503d31)
    for (const s of [-1, 1]) {
      cord(
        [
          [s * 0.059, -0.118, 0.08],
          [s * 0.05, -0.044, 0.056],
          [0.002, 0, 0],
          [s * 0.05, -0.044, -0.056],
          [s * 0.059, -0.118, -0.08],
        ],
        0.003,
        trim,
      )
      box(s * 0.064, -0.121, 0, 0.001, 0.003, 0.31, 0.001, dark)
      box(s * 0.065, -0.232, 0, 0.002, 0.025, 0.082, 0.001, 0xebe1c9)
      for (const z of [-1, 1]) box(s * 0.059, -0.11, 0.08 * z, 0.017, 0.013, 0.013, 0.005, trim)
    }
  }
  return mergeGeometries(pieces)
}

export function carry(mesh, model, seed, kind) {
  const index = seed % 4
  const key = kind + index
  if (!cache.has(key)) cache.set(key, makeBag(kind, index))
  const item = new T.Mesh(cache.get(key), cloth)
  mesh.add(item)
  const pivot = new T.Vector3()
  const stature = model.height / 1.785
  const mat = new T.Matrix4()
  item.scale.setScalar(stature)
  return (pose, wave, near, raised, sip) => {
    item.visible = near
    if (!near) return
    if (kind === 'coffee') {
      pivot.copy(model.bones[8])
      pivot.y -= 0.118 * stature
      pivot.x -= 0.039
      pivot.z += 0.014
      item.position.copy(pivot.applyMatrix4(pose[8]))
      item.rotation.set(-0.045 - 0.43 * sip, 0.04, 0.02)
    } else if (kind === 'phone') {
      pivot.copy(model.bones[8])
      pivot.y -= 0.118 * stature
      pivot.x -= 0.025
      pivot.z += 0.017
      item.position.copy(pivot.applyMatrix4(pose[8]))
      item.rotation.set(0.13 - 0.67 * raised, 0.36, -0.09)
    } else if (kind === 'pack') {
      mat.extractRotation(pose[1])
      item.quaternion.setFromRotationMatrix(mat)
      pivot.copy(model.bones[6])
      pivot.x = 0
      pivot.y -= 0.14 * stature
      pivot.z -= (0.209 + 0.044 * model.build) * stature
      item.position.copy(pivot.applyMatrix4(pose[1]))
    } else {
      pivot.copy(model.bones[8])
      pivot.y -= 0.102 * stature
      pivot.z += 0.012 * stature
      pivot.x -= 0.018 * stature
      item.position.copy(pivot.applyMatrix4(pose[8]))
      item.rotation.set(-0.054 * wave, 0.038 * wave, 0.038)
    }
  }
}
