const tau = Math.PI * 2
const smooth = (v) => {
  v = Math.max(0, Math.min(1, v))
  return v * v * (3 - 2 * v)
}

// Constant cruise with symmetric acceleration and braking. Integrate speed
// for the gait clock, so a pause never advances a planted foot.
export function runPhase(s, length, pace, ease) {
  const run = length / pace + ease
  if (s >= run) return { metres: length, speed: 0 }
  if (!ease) return { metres: pace * s, speed: 1 }
  const ramp = Math.max(0, Math.min(s, run - s, ease))
  const metres =
    s < ease
      ? (pace * s * s) / (2 * ease)
      : s > run - ease
        ? length - (pace * (run - s) ** 2) / (2 * ease)
        : pace * (s - ease / 2)
  return { metres, speed: ramp / ease }
}

// Two linked legs in the sagittal plane. The support foot travels backward in
// body coordinates at ground speed. During swing it clears the toe before landing.
export function footfall(phase, cycle, speed) {
  const s = phase - Math.floor(phase)
  const contact = 0.56
  const u = Math.max(0, (s - contact) / (1 - contact))
  const lift = Math.sin(Math.PI * u) ** 2
  const z = cycle * (0.255 - s + smooth(u))
  const toe = smooth((s - 0.385) / 0.18) * (1 - smooth((s - 0.565) / 0.28))
  const heel = s < 0.12 ? 1 - smooth(s / 0.12) : smooth((s - 0.8) / 0.2)
  const roll = 0.47 * toe - 0.16 * heel
  return {
    z: z * speed,
    y:
      (0.086 * lift + 0.159 * Math.max(0, Math.sin(roll)) + 0.047 * Math.max(0, -Math.sin(roll))) *
      speed,
    roll: roll * speed,
  }
}
export function hipHeight(phase, cycle, speed) {
  // Maximum height at mid-stance, minimum during double support.
  const span = cycle * cycle * 0.053
  return -0.003 - speed * (0.012 + span * (0.5 + 0.5 * Math.cos(2 * tau * (phase + 0.014))))
}

export function solveLeg(a, b, down, z) {
  const angle = Math.acos(Math.max(-1, Math.min(1, (down * down + z * z - a * a - b * b) / (2 * a * b))))
  const thigh = Math.atan2(-z, down) - Math.atan2(Math.sin(angle) * b, a + b * Math.cos(angle))
  return [thigh, thigh + angle]
}
