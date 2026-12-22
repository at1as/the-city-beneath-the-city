import * as T from 'three'
import { carry } from './luggage.js'
import { dress } from './wardrobe.js'
import { noise, traits, gestures } from './personality.js'
import { height } from './navigation.js'
import { figure } from './avatar.js'
import { placeCrowd, passRider } from './crowdMotion.js'
import { footfall, hipHeight, solveLeg } from './gait.js'

const tau = 2 * Math.PI
const smooth = T.MathUtils.smoothstep
// Solve the carrying arm in torso space. The cup rises toward the actual
// mouth position, including head turns. The elbow swings out naturally.
const grip = new T.Vector3(),
  rest = new T.Vector3(),
  target = new T.Vector3()
const ray = new T.Vector3(),
  outer = new T.Vector3(),
  jointPos = new T.Vector3()
const from = new T.Vector3(),
  to = new T.Vector3(),
  rotation = new T.Quaternion(),
  inverse = new T.Matrix4(),
  initial = new T.Quaternion(),
  twist = new T.Quaternion()
function carryArm(p, g, support = 0) {
  const { model, pose, traits: v } = p
  const upper = support ? 12 : 6
  const shoulder = model.bones[upper],
    elbow = model.bones[upper + 1],
    wrist = model.bones[upper + 2]
  const [x, y, z] = model.eye
  const size = model.height / 1.785
  const coffee = v.item === 'coffee'
  const watch = g.glanceWrist
  const mix = support || watch || 1
  grip.copy(wrist)
  grip.y -= 0.118 * size
  grip.x -= coffee ? 0.039 : 0.025
  grip.z += coffee ? 0.014 : 0.017
  if (support) {
    // The second hand reaches the opposite edge of the phone. Solve
    // against the first hand's actual position as it lifts the device.
    grip.x = wrist.x + 0.019
    target.copy(model.bones[8])
    target.y -= 0.118 * size
    target.x -= 0.025
    target.z += 0.017
    target.applyMatrix4(pose[8]).applyMatrix4(inverse.copy(pose[1]).invert())
    target.x -= 0.045
    target.y -= 0.024 + 0.006 * Math.sin(p.seed + g.breath * 7)
    target.z -= 0.017
  } else if (watch) {
    grip.copy(wrist)
    target.set(0.028, shoulder.y - 0.152 * size, 0.342 * size)
    inverse.copy(pose[1]).invert()
  } else if (coffee) {
    rest.set(shoulder.x * 0.82, shoulder.y - 0.31 * size, 0.349 * size)
    target.set(0.01, y - 0.137 * size, z + 0.113 * size).applyMatrix4(pose[2])
    target.applyMatrix4(inverse.copy(pose[1]).invert())
    target.lerpVectors(rest, target, g.sip)
  } else {
    rest.set(
      shoulder.x * 0.74,
      shoulder.y - (p.seated ? 0.299 : 0.5) * size,
      (p.seated ? 0.375 : 0.241) * size,
    )
    target.set(x * 0.87, shoulder.y - 0.09 * size, 0.38 * size)
    target.lerpVectors(rest, target, g.read)
  }
  const a = shoulder.distanceTo(elbow),
    b = elbow.distanceTo(grip)
  ray.subVectors(target, shoulder)
  const length = T.MathUtils.clamp(ray.length(), Math.abs(a - b) + 0.001, a + b - 0.001)
  ray.normalize()
  const along = (a * a + length * length - b * b) / (2 * length)
  outer.set(support ? -0.48 : watch ? 0.68 : 0.37, -1, -0.32)
  outer.addScaledVector(ray, -ray.dot(outer)).normalize()
  jointPos
    .copy(shoulder)
    .addScaledVector(ray, along)
    .addScaledVector(outer, Math.sqrt(Math.max(0, a * a - along * along)))
  function aim(i, origin, end, wanted, start) {
    from.subVectors(end, origin).normalize()
    to.subVectors(wanted, start).normalize()
    rotation.setFromUnitVectors(from, to)
    if (watch || support) {
      // Pronate the forearm, bringing the watch face into view.
      if (i === 7) rotation.premultiply(twist.setFromAxisAngle(to, 1.49))
      joint.multiplyMatrices(inverse, pose[i])
      initial.setFromRotationMatrix(joint)
      rotation.slerp(initial, 1 - mix)
    }
    joint.makeRotationFromQuaternion(rotation)
    pivot.copy(origin).applyMatrix4(joint).negate().add(start)
    pose[i].multiplyMatrices(pose[1], joint.setPosition(pivot))
  }
  aim(upper, shoulder, elbow, jointPos, shoulder)
  aim(upper + 1, elbow, grip, target, jointPos)
  if (watch || support) {
    // Pivot the interpolated forearm about the moving elbow.
    pivot.copy(elbow).applyMatrix4(pose[upper])
    pose[upper + 1].setPosition(0, 0, 0)
    pivot.sub(from.copy(elbow).applyMatrix4(pose[upper + 1]))
    pose[upper + 1].setPosition(pivot)
  }
  pose[upper + 2].copy(pose[upper + 1])
}
const euler = new T.Euler(),
  pivot = new T.Vector3(),
  joint = new T.Matrix4()
export function poseWalker(p, t, d) {
  const { model, pose, seated, seed, step, pace, s, feet, scale, mesh, ground } = p
  const h = height(p.px, p.pz) + (s.riding ? 0.028 : 0)
  ground.value = h
  mesh.position.set(p.px, h, p.pz)
  mesh.rotation.y = s.heading + p.steer
  mesh.geometry = model.levels[d < 8 ? 0 : d < 20 ? 1 : 2]
  const b = model.bones
  const speed = s.speed
  const v = p.traits,
    g = gestures(p, t)
  const cycle = step / (scale * v.depth)
  p.expression.set(g.blink, g.smile, g.speech, g.breath)
  const occupied = v.item && v.item !== 'pack'
  p.detail.set(
    g.eyesX,
    g.eyesY,
    occupied
      ? v.item === 'phone'
        ? 0.52
        : v.item === 'shopping'
          ? 0.98
          : 0.94
      : Math.max(0.18, 0.58 - (v.leftHand ? g.hand * 0.36 : 0)),
    Math.max(0.18, 0.58 - (v.leftHand ? 0 : g.hand * 0.36)),
  )
  const phase = s.travel / step + seed
  const wave = Math.cos(tau * phase) * speed
  const armWave = Math.cos(tau * phase + v.lag) * speed
  const sway = Math.sin(tau * phase) * speed
  const idle = 1 - speed
  const breath = g.breath
  const reading = g.read
  const raised = v.item === 'phone' ? 0.52 + 0.48 * reading : 0
  const attention = T.MathUtils.clamp(g.yaw, -0.95, 0.95) * (1 - 0.81 * g.sip)
  const weight = seated ? 0 : g.settle
  const lift = seated ? 0.596 / scale - b[0].y : hipHeight(phase, cycle, speed) - 0.0035 * idle
  // Each matrix takes the fitted neutral mesh into the current pose. Rotating
  // about a bind-space pivot keeps joined layers and their skin weights together.
  function bend(i, parent, x, y = 0, z = 0) {
    joint.makeRotationFromEuler(euler.set(x, y, z, 'YXZ'))
    pivot.copy(b[i]).applyMatrix4(joint).negate().add(b[i])
    joint.setPosition(pivot)
    if (parent < 0) pose[i].copy(joint)
    else pose[i].multiplyMatrices(pose[parent], joint)
  }
  bend(0, -1, 0, -0.079 * wave * v.hips, 0.027 * sway * v.roll)
  pose[0].elements[12] += 0.024 * sway * v.hips + 0.024 * weight
  pose[0].elements[13] += lift
  pose[0].elements[14] += seated ? -0.059 : 0
  bend(
    1,
    0,
    (seated ? 0.065 + 0.145 * noise(seed) : v.lean + 0.02 * pace * speed) +
      0.008 * breath +
      0.061 * reading,
    0.177 * wave * v.hips + 0.23 * attention,
    -0.061 * sway * v.roll + 0.012 * idle * breath - 0.028 * weight,
  )
  bend(
    2,
    1,
    (seated ? 0.09 + 0.194 * noise(seed + 1) : 0.014) -
      0.035 * speed +
      0.032 * Math.sin(0.89 * t + seed) +
      g.pitch,
    -0.094 * wave * v.hips + 0.77 * attention,
    0.016 * sway * v.roll + g.smile * 0.038,
  )
  for (const a of [1, -1]) {
    const k = a > 0 ? 3 : 9
    const A = b[k],
      B = b[k + 1],
      C = b[k + 2]
    const foot = footfall(phase + (a > 0 ? 0 : 0.5), cycle, speed)
    const y = foot.y * v.lift,
      z = foot.z + a * idle * (v.still - 0.5) * 0.12,
      roll = foot.roll
    const support = (0.024 * weight) / Math.max(0.65, A.y)
    const [upper, lower] = solveLeg(A.y - B.y, B.y - C.y, A.y + lift - C.y - y, z)
    const thigh = seated ? -1.458 + 0.124 * noise(seed) : upper + 0.035
    const shin = seated ? -0.24 + 0.44 * noise(seed + a) : lower - 0.035
    bend(k, 0, thigh, 0, a * (seated ? 0.08 : v.footStance * idle - 0.035 * speed) - support)
    bend(k + 1, k, shin - thigh)
    bend(k + 2, k + 1, roll - shin, a * v.toeOut, support)
    if (a === 1 && (v.item === 'phone' || v.item === 'coffee')) {
      carryArm(p, g)
    } else {
      const watch = a > 0 ? g.glanceWrist : 0
      const talk = (v.leftHand ? a > 0 : a < 0) ? g.hand * (1 - watch) : 0
      const hold = a > 0 && v.item === 'shopping'
      const relaxed = v.habit === 1 && !v.item ? g.rest : 0
      const arm = a * armWave * v.swing * (hold ? 0.3 : 1) * (1 + a * v.strideBias)
      const elbow = seated
        ? -0.908 - 0.119 * noise(seed + a)
        : -0.2 + (0.2 - v.flex) * speed + 0.18 * arm
      bend(
        k + 3,
        1,
        (seated ? -0.33 + 0.15 * noise(seed + a) : 0.015 - 0.03 * idle + arm + 0.017 * breath) -
          0.38 * talk -
          0.13 * relaxed,
        -a * (0.04 + 0.08 * relaxed),
        a * ((seated ? 0.01 : 0.048 + 0.014 * sway) + 0.098 * talk - 0.042 * relaxed),
      )
      bend(
        k + 4,
        k + 3,
        elbow - 1.05 * talk - 0.29 * relaxed,
        -a * ((seated ? 0.455 : 0.085) + 0.28 * talk + 0.21 * relaxed),
        -a * (0.036 + 0.115 * talk),
      )
      bend(
        k + 5,
        k + 4,
        0.028 * breath + 0.26 * talk * Math.sin(4 * t + seed),
        -a * (0.14 + 0.54 * talk),
        a * (0.05 + 0.13 * talk),
      )
      if (watch) carryArm(p, g)
      if (a < 0 && v.item === 'phone' && g.read && (seated || v.habit === 2)) carryArm(p, g, g.read)
    }
    if (!seated && d < 22) {
      pivot.copy(C).applyMatrix4(pose[k + 2])
      pivot.z += 0.047
      pivot.multiply(mesh.scale).applyQuaternion(mesh.quaternion)
      const shade = feet[a > 0 ? 0 : 1]
      shade.position.set(p.px + pivot.x, h + 0.018, p.pz + pivot.z)
      shade.rotation.z = mesh.rotation.y
      shade.material.opacity = 0.94 * (1 - smooth(y, 0, 0.13))
    }
  }
  p.item?.(pose, armWave, d < 23, raised, g.sip)
  p.wear?.(pose, d)
  p.shade.position.set(p.px, h + 0.016, p.pz)
}

export function commuter(scene, shade, plan) {
  const { id, seated, outdoors, variant } = plan
  const model = scene.userData.crowd[variant]
  const style = traits(plan, model)
  const { scale, seed, step, width, depth } = style
  const person = figure(scene, model, style, outdoors)
  person.mesh.scale.set(scale * width, scale, scale * depth)
  const item = style.item ? carry(person.mesh, model, id, style.item) : null
  const wear = dress(person.mesh, model, style, id)
  const footprint = (w, l, a) => shade(0, 0, 0, w, l, a)
  return {
    ...plan,
    ...person,
    item,
    wear,
    model,
    seed,
    scale,
    step,
    traits: style,
    steer: 0,
    shade: footprint(1.16, 1.02, seated ? 0.42 : 0.68),
    feet: seated ? [] : [footprint(0.35, 0.46, 0.94), footprint(0.35, 0.46, 0.94)],
  }
}

export function updateCrowd(people, t, eye) {
  for (const p of people) {
    if (!p.mesh.visible) continue
    p.mesh.visible = p.shade.visible = false
    for (const shade of p.feet) shade.visible = false
  }
  const active = placeCrowd(people, t, eye)
  const shift = passRider(active, eye)
  let nearest = Infinity
  for (const p of active) {
    const d = Math.hypot(p.px - eye.x, p.pz - eye.z)
    if (d < nearest) nearest = d
    p.mesh.visible = p.shade.visible = true
    for (const shade of p.feet) shade.visible = d < 22
    poseWalker(p, t, d)
  }
  people.nearest = nearest
  return shift
}
