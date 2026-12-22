import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { height } from './route.js'

// Each walker is assembled once. Rigid accessories are merged with the bone
// they travel with, leaving only the legs, arms and torso to animate.
const cloth = new T.MeshBasicMaterial({ vertexColors: true })
export function commuter(scene, shade, x, z, tx, tz, color, i) {
  const person = new T.Group()
  scene.add(person)
  const shadow = shade(x, height(x, z), z, 1.49, 1.18, 0.92)
  const parts = []
  function piece(w, h, d, x, y, z, col, taper = 0, angle = 0, lean = 0) {
    const geo = taper
      ? new T.CylinderGeometry(taper / 2, 0.5, 1, 12).scale(w, h, d)
      : new T.SphereGeometry(0.5, 10, 7).scale(w, h, d)
    geo.rotateX(angle).rotateZ(lean).translate(x, y, z)
    const colors = [],
      c = new T.Color(col),
      n = geo.attributes.normal
    for (let j = 0; j < n.count; j++) {
      const light = 0.59 + 0.46 * n.getY(j) - 0.26 * n.getX(j) + 0.09 * n.getZ(j)
      const k = Math.max(0.17, light) + 0.09 * Math.pow(1 - Math.abs(n.getZ(j)), 3)
      colors.push(c.r * k, c.g * k, c.b * k)
    }
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    parts.push(geo)
  }
  function attach(y, parent = person) {
    const m = new T.Mesh(mergeGeometries(parts.splice(0)), cloth)
    m.position.y = y
    parent.add(m)
    return m
  }
  const skin = [0xc98a65, 0xe8b394, 0xae7353, 0x80523a, 0xe2a98b][i % 5]
  const hair = [0x221e1d, 0x513b2b, 0x312725, 0x191819, 0x80593a, 0x575052][i % 6]
  const hat = [0x26333a, 0xcc833b, 0x8b4638, 0x343034][i % 4]
  const scarf = [0x282534, 0x796555, 0x7a3434, 0x233241, 0xb48d51][i % 5]
  const pants = [0x28272b, 0x344256, 0x1b202d, 0x39383c][i % 4],
    boot = 0x211c1c
  const length = i % 3 === 1 ? 0.15 : 0
  piece(0.411, 0.61, 0.303, 0, 1.096, 0, color, 1.085)
  piece(0.465, 0.34, 0.323, 0, 1.277, 0.012, color)
  piece(0.46, 0.24 + length, 0.333, 0, 0.868 - length * 0.5, 0, color, 0.881)
  piece(0.351, 0.16, 0.337, 0, 1.372, -0.06, color)
  if (i % 3 === 0)
    for (let j = 0; j < 6; j++) piece(0.442, 0.164, 0.33, 0, 0.842 + j * 0.094, 0.002, color)
  for (let k = 0; k < 5; k++) piece(0.021, 0.022, 0.019, 0.03, 1.271 - k * 0.108, 0.163, 0x514b42)
  piece(0.012, 0.56, 0.023, 0, 1.09, 0.158, 0x222021, 1)
  // Face and hair
  piece(0.146, 0.182, 0.142, 0, 1.471, 0.027, skin, 1)
  piece(0.195, 0.257, 0.222, 0, 1.604, 0.049, skin)
  piece(0.151, 0.142, 0.152, 0, 1.541, 0.081, skin)
  piece(0.046, 0.065, 0.049, 0, 1.585, 0.153, skin, 0, 0.19)
  piece(0.054, 0.007, 0.012, 0, 1.533, 0.158, 0x874837)
  for (const a of [-1, 1]) {
    piece(0.034, 0.063, 0.037, 0.093 * a, 1.594, 0.031, skin)
    piece(0.026, 0.011, 0.011, 0.038 * a, 1.605, 0.151, 0x2c251e)
    piece(0.043, 0.009, 0.016, 0.041 * a, 1.628, 0.143, hair)
  }
  piece(0.221, 0.224, 0.22, 0, 1.648, 0.014, hair)
  piece(0.178, 0.171, 0.096, 0, 1.591, -0.035, hair)
  if (i % 3 !== 1) {
    piece(0.238, 0.197, 0.244, 0, 1.704, 0.035, hat)
    piece(0.241, 0.058, 0.252, 0, 1.67, 0.041, hat, 1, -0.087)
    if (i % 2) piece(0.07, 0.074, 0.07, 0, 1.807, 0.025, hat)
  } else {
    piece(0.206, 0.322, 0.147, 0, 1.556, -0.051, hair)
    piece(0.21, 0.074, 0.165, 0, 1.689, 0.071, hair, 0, 0.046, 0.097)
  }
  piece(0.32, 0.16, 0.33, 0, 1.442, 0.021, scarf)
  piece(0.307, 0.114, 0.323, 0, 1.465, 0.028, scarf, 0, -0.16, -0.09)
  if (i % 2 === 0) {
    piece(0.116, 0.417, 0.047, -0.071, 1.246, 0.182, scarf, 0.99, 0.01, -0.1)
    piece(0.315, 0.453, 0.201, 0, 1.13, -0.192, 0x29292b, 0.816)
    piece(0.284, 0.151, 0.199, 0, 1.347, -0.195, 0x29292b)
    piece(0.274, 0.194, 0.143, 0, 1.072, -0.258, 0x363439)
    piece(0.081, 0.051, 0.014, 0, 1.103, -0.332, 0xa57c53, 1)
    for (const a of [-1, 1]) piece(0.049, 0.442, 0.08, 0.134 * a, 1.254, 0.115, 0x252528, 1, 0.051)
  }
  const trunk = attach(0),
    limbs = []
  for (const a of [-1, 1]) {
    const u = a * 0.097
    piece(0.153, 0.404, 0.182, u, -0.183, 0.002, pants, 1.21)
    piece(0.158, 0.196, 0.179, u, -0.375, 0, pants)
    const thigh = attach(0.84)
    piece(0.131, 0.347, 0.154, u, -0.168, -0.009, pants, 1.15)
    piece(0.14, 0.16, 0.162, u, -0.319, -0.012, boot, 0.91)
    piece(0.153, 0.113, 0.282, u, -0.388, 0.045, boot)
    piece(0.151, 0.032, 0.265, u, -0.421, 0.047, 0x151515, 1)
    const knee = attach(-0.396, thigh)
    const sx = 0.239 * a
    piece(0.161, 0.201, 0.19, sx, -0.028, 0, color)
    piece(0.143, 0.272, 0.172, sx, -0.153, -0.014, color, 1.13, 0.115)
    piece(0.143, 0.177, 0.164, sx, -0.267, -0.013, color)
    piece(0.117, 0.247, 0.141, sx, -0.382, 0.015, color, 1.19, -0.24)
    piece(0.104, 0.12, 0.112, sx, -0.51, 0.056, 0x242327, 0.91, -0.21)
    piece(0.094, 0.125, 0.117, sx, -0.571, 0.071, 0x242327)
    if (i % 4 === 1 && a === 1) {
      piece(0.147, 0.321, 0.321, sx + 0.024, -0.845, 0.065, 0xb59365, 1)
      for (const s of [-1, 1])
        piece(0.018, 0.151, 0.018, sx + 0.025, -0.631, 0.065 + s * 0.077, 0x614731, 1, s * 0.33)
    }
    limbs.push({ a, thigh, knee, arm: attach(1.356) })
  }
  person.scale.setScalar(0.975 + 0.054 * Math.sin(i * 5))
  const distance = Math.hypot(tx - x, tz - z)
  return (t, eye) => {
    const speed = 0.97 + (i % 3) * 0.124
    const phase = ((t * speed) / distance + 0.22 + i * 0.427) % 2
    const progress = phase > 1 ? 2 - phase : phase
    const px = x + (tx - x) * progress,
      pz = z + (tz - z) * progress
    const d = Math.hypot(eye.x - px, eye.z - pz)
    person.visible = shadow.visible = d < 38 && d > 0.65
    if (!person.visible) return
    const h = height(px, pz),
      angle = t * speed * 4.76 + i,
      walking = distance > 0.5,
      walk = walking ? Math.sin(angle) : 0
    person.position.set(px, h + 0.017 * Math.cos(angle * 2), pz)
    person.rotation.y = Math.atan2(tx - x, tz - z) + (phase > 1 && walking ? Math.PI : 0)
    shadow.position.set(px, h + 0.021, pz)
    for (const { a, thigh, knee, arm } of limbs) {
      const bend = walking ? Math.max(0, -a * Math.cos(angle)) : 0
      thigh.rotation.x = a * walk * 0.384 - bend * 0.216
      knee.rotation.x = 0.062 + bend * 0.624
      arm.rotation.x = -a * walk * (i % 4 === 1 ? 0.13 : 0.272)
    }
    trunk.rotation.y = walk * 0.061
    trunk.rotation.z = 0.018 * Math.sin(angle)
  }
}
