// Stable per-person traits. The walking plan controls destinations and pace.
// Style and attachment choices stay fixed when the camera changes direction.
export function noise(i) {
  const z = Math.sin(937.17 * i + 9.78) * 17103.111
  return z - Math.floor(z)
}
const shirts = [
  0x25425b, 0x895044, 0xb38967, 0x527069, 0x30313c, 0x7688a0, 0x742e32, 0xb89e7c, 0xcac3af, 0x2b323b,
  0x785167, 0x43699a, 0x605d50, 0x9b5041, 0x263e3a, 0x343335, 0xb88544, 0x42645b, 0x385569, 0x773d55,
  0xd8d4c8, 0x684633, 0x394254, 0x6c7862,
]
const denim = [
  0x343f53, 0x2c2b30, 0x7c7367, 0x1b2333, 0x423c38, 0x273745, 0x55667e, 0x373b43, 0x6a6652, 0x9e8c73,
]
const locks = [0x362c27, 0x624031, 0x844329, 0x282427, 0x52362a, 0xc6946c, 0x654536, 0x34302d, 0xa87a55]
const greys = [0xb7b1a9, 0x655d55, 0x998b78, 0x615143, 0x918983, 0x514c4c]
const pick = (list, r) => list[Math.floor(r * list.length)]
const centre = (p, axis) => (axis ? (p.top + p.bottom) * 0.5 : (p.left + p.right) * 0.5)

// Avoid repeating a face, outfit or haircut in one party or along intersecting
// itineraries. Reuse across distant rooms costs no additional geometry.
export function castCrowd(plans, models) {
  const assigned = []
  for (const p of plans) {
    const nearby = []
    for (const q of assigned) {
      if (p.zone !== q.zone) continue
      const d = Math.hypot(centre(p, 0) - centre(q, 0), centre(p, 1) - centre(q, 1))
      const same = p.party === q.party
      nearby.push([q.variant, same ? 100 : 1 / (1 + d * 0.11)])
    }
    let best = -Infinity,
      variant = 0
    for (const [i, m] of models.entries()) {
      // The fitted pencil skirt has no seated drape at the knee.
      if (p.seated && m.look === 6) continue
      const formal = m.look === 4 || m.look === 6
      const warm = m.look === 2 || m.look === 0
      let score = noise((p.id + 1) * 33.135 + i * 4.81)
      if (p.outdoors) score += warm ? -0.52 : formal ? -0.38 : m.look === 3 || m.look === 7 ? 0.31 : 0
      if (p.zone === 'PVM' || p.zone === 'Gare') score += formal ? 0.18 : 0
      if (m.look === 10 && p.zone !== 'Gare') score -= 0.35
      if (m.age === 'old' && p.seated) score += 0.18
      for (const [k, cost] of nearby) {
        const q = models[k]
        score -=
          cost *
          (k === i
            ? 2.9
            : q.skin === m.skin
              ? 1.17
              : q.cut === m.cut
                ? 0.24
                : q.look === m.look
                  ? 0.18
                  : 0)
      }
      if (score > best) {
        variant = i
        best = score
      }
    }
    assigned.push({ ...p, variant })
  }
  return assigned
}

// Expressive differences are independent of body and face. Pace is shared
// by companions, but step length, foot clearance and arm timing are personal.
const walks = [
  // stride, toe lift, hip swing, roll, lean, arm swing, elbow flexion
  [1.31, 1, 0.95, 1, 0.033, 0.254, 0.25],
  [1.18, 0.88, 0.84, 0.84, 0.064, 0.184, 0.46],
  [1.41, 1.1, 1.13, 0.94, 0.041, 0.323, 0.32],
  [1.23, 0.91, 1.12, 1.13, 0.016, 0.204, 0.19],
  [1.34, 0.95, 0.81, 0.76, 0.048, 0.255, 0.54],
  [1.26, 1.09, 0.88, 1.06, 0.012, 0.302, 0.31],
]
export function traits(plan, model) {
  const { id, action, pace, seated, partner } = plan
  const r = (n) => noise(id * 1.427 + n * 23.16 + 7)
  const senior = model.age === 'old'
  const adult = model.age === 'middleage'
  const grey = senior ? r(33) < 0.81 : adult && r(33) < 0.24
  const complexion = 0.83 + 0.3 * r(1)
  const scale = 0.931 + 0.139 * r(2)
  const width = 0.94 + 0.143 * r(3)
  const depth = 0.947 + 0.146 * r(4)
  const formal = [4, 6].includes(model.look)
  const warm = [0, 2].includes(model.look)
  const glasses =
    model.cut !== 5 && r(9) < (senior ? 0.58 : adult ? 0.36 : 0.21) ? 1 + Math.floor(r(20) * 3) : 0
  const knitCap = !plan.outdoors && !formal && model.cut < 4 && model.cut !== 2 && r(8) < 0.32
  const headphones = !knitCap && model.cut !== 4 && model.cut !== 5 && model.cut !== 6 && r(12) < 0.15
  const scarf =
    !plan.outdoors &&
    model.cut !== 8 &&
    (warm || formal || model.look === 1) &&
    r(17) < (warm ? 0.37 : 0.15)
  const item =
    action === 'phone'
      ? 'phone'
      : seated
        ? null
        : r(15) < 0.16
          ? 'pack'
          : r(15) < 0.3 && !formal
            ? 'shopping'
            : r(15) < 0.42
              ? 'coffee'
              : null
  const tempo = pace > 1.39 && r(6) < 0.52 ? 2 : Math.floor(r(7) * walks.length)
  const [stride, lift, hips, roll, lean, swing, flex] = walks[tempo]
  const leg = (model.bones[3].y - model.bones[5].y) / 0.858
  const step = scale * leg * (stride + 0.07 * (r(18) - 0.5) + 0.13 * (pace - 1.25))
  const print = formal || warm || model.look === 10 ? 0 : r(28) < 0.46 ? 0 : 1 + Math.floor(r(29) * 4)
  return {
    scale,
    width,
    depth,
    item,
    scarf,
    glasses,
    headphones,
    knitCap,
    tempo,
    top: pick(shirts, r(21)),
    pants: pick(denim, r(22)),
    accent: pick(shirts, r(25)),
    hair: pick(grey ? greys : locks, r(23)),
    grey,
    complexion,
    print,
    beard: model.sex === 'male' && r(26) < 0.46 ? 0.26 + 0.7 * r(31) : 0,
    face: [(r(32) - 0.5) * 0.19, (r(34) - 0.5) * 0.17, (r(35) - 0.5) * 0.014, (r(36) - 0.5) * 0.012],
    seed: r(37) * 27,
    step,
    lift,
    hips,
    roll,
    lean,
    swing,
    flex,
    strideBias: (r(5) - 0.5) * 0.14,
    toeOut: 0.025 + 0.113 * r(13),
    lag: (r(19) - 0.5) * 0.32,
    footStance: 0.01 + 0.063 * r(24),
    habit: Math.floor(4 * r(27)),
    leftHand: item ? false : r(41) < 0.47,
    still: r(42),
    rhythm: r(43),
    talker: !!partner && plan.member === 0,
  }
}

const smooth = (x) => {
  x = Math.max(0, Math.min(1, x))
  return x * x * (3 - 2 * x)
}
// Give short gestures an attack, a dwell and a release. Different periods
// for the eyes, hands and posture avoid a shared, repetitive idle cycle.
function pulse(t, period, start, duration, ramp) {
  const phase = (((t - start) % period) + period) % period
  return smooth(phase / ramp) * smooth((duration - phase) / ramp)
}
export function gestures(p, t) {
  const { s, traits: v } = p
  const local = t + v.seed
  const idle = 1 - s.speed
  const shopping = s.action === 'browse' ? s.focus : 0
  const board = s.action === 'board' ? s.focus : 0
  const phone = v.item === 'phone'
  const read = phone ? 1 - pulse(local, 11 + v.still * 6, 3, 4.7, 1.05) : 0
  const sip = v.item === 'coffee' ? pulse(local, 17 + v.rhythm * 11, 8, 3.35, 0.98) : 0
  const beat = t + p.party * 1.37
  const speaking = p.partner
    ? pulse(beat, 11.83, v.talker ? 0.33 : 6.42, 3.19 + 0.95 * v.rhythm, 0.75)
    : 0
  const listening = p.partner ? pulse(beat, 11.83, v.talker ? 6.87 : 0.76, 2.89, 0.85) : 0
  const glance = (speaking * 0.76 + listening) * (1 - 0.6 * shopping)
  const toward = p.partner ? Math.tanh(4 * Math.sin(Math.atan2(...p.partner) - s.heading)) : 0
  const nod = listening * Math.sin(local * 6.7) * 0.072
  const point = shopping * pulse(local, 8.61, 1.75, 2.95, 0.72)
  const scan = shopping * Math.sin(local * 0.97) * 0.28
  const look = board * (0.9 + 0.085 * Math.sin(local * 2.4)) * (1 - glance)
  const accent = Math.sin(local * 4.47)
  const beatHand = speaking * (0.68 + 0.22 * accent + 0.1 * Math.cos(local * 6.7))
  const rest = idle * pulse(local, 12 + v.rhythm * 8, 3, 6.5, 1.17) * (1 - read) * (1 - sip)
  // Briefly check the time between other activities, leaving both the
  // opening and closing phases free of conflicting arm gestures.
  const glanceWrist =
    v.habit === 0 && !v.item
      ? idle *
        pulse(local, 16 + v.rhythm * 8, 3, 3.26, 0.8) *
        (1 - speaking) *
        (1 - board) *
        (1 - shopping)
      : 0
  const blink = Math.max(
    pulse(local, 3.93 + v.rhythm * 2.38, 1.74, 0.17, 0.079),
    pulse(local, 9.6 + v.still * 5, 4.51, 0.18, 0.08),
  )
  return {
    read,
    sip,
    blink,
    glanceWrist,
    // Small shifts of fixation between head turns.
    eyesX:
      0.14 * glance * toward +
      scan * 0.4 +
      0.076 * Math.tanh(4 * Math.sin(local * 1.63)) * (1 - read) * (1 - sip),
    eyesY:
      0.135 * look - 0.135 * read - 0.175 * glanceWrist + 0.035 * Math.tanh(3 * Math.sin(local * 1.27)),
    yaw:
      0.68 * glance * toward +
      scan +
      (s.lookAhead || 0) * 0.68 +
      0.11 * Math.sin(0.73 * local) * Math.sin(0.47 * local),
    pitch:
      nod +
      read * (p.seated ? 0.32 : 0.58) -
      look * 0.49 +
      shopping * (0.08 + 0.13 * Math.sin(local * 0.68)) +
      0.4 * glanceWrist -
      0.11 * sip,
    smile: 0.08 + 0.16 * v.still + 0.46 * listening + 0.31 * speaking,
    speech: speaking * (0.49 + 0.26 * Math.sin(local * 16) + 0.21 * Math.sin(local * 23)),
    hand: Math.max(beatHand, point * 0.83),
    point,
    rest,
    settle: idle * Math.tanh(2.25 * Math.sin(local * (0.28 + 0.2 * v.rhythm))),
    breath: Math.sin(local * (1.38 + 0.5 * v.rhythm)),
  }
}
