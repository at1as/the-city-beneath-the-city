// The rise between landings is estimated. Use one count for the visible nosings
// and the eye path so a short stair doesn't play like a sloping corridor.
export function risers(kind, rise) {
  const h = Math.abs(rise)
  if (!h || kind === 'cdpRamp' || kind === 'palLift') return 0
  switch (kind) {
    case 'passage':
    case 'hotel':
    case 'ascentB':
      return h > 3 ? Math.round(h / 0.171) : 6
    case 'transfer':
      return h > 3 ? Math.round(h / 0.17) : 5
    case 'palSteps':
    case 'marche':
      return 9
    case 'seuil':
      return 3
    case 'coteSteps':
      return 18
    case 'viaductLift':
      return 31
    case 'guyLift':
      return 24
    case 'northBank':
    case 'desBank':
      return Math.round(h / 0.164)
    default:
      return Math.round(h / 0.166)
  }
}

// Round the change in vertical velocity across a landing over a short stride.
// Evaluate symmetrically so the same landing reads identically in reverse.
// Ground coordinates, collision geometry and the odometer remain on the plan.
export function landingOffset(trip, s, y) {
  const r = 0.325
  const low = trip.sample(Math.max(0, s - r)).y
  const high = trip.sample(Math.min(trip.length, s + r)).y
  if (Math.abs(low + high - 2 * y) < 1e-7 || s <= 0 || s >= trip.length) return 0
  const fade = Math.min(1, s / r, (trip.length - s) / r)
  const a = trip.sample(Math.max(0, s - r * 0.5)).y
  const b = trip.sample(Math.min(trip.length, s + r * 0.5)).y
  return (fade * (low + high - 2 * y + 2 * (a + b - 2 * y))) / 8
}

// A smooth approximation to the foot lifting before each nosing. Keep the
// physical route on its original centreline. The camera uses this correction
// in either direction and at either end blends exactly into the flat landing.
export function treadOffset(t, h, n) {
  if (!n || t <= 0 || t >= 1) return 0
  const phase = (h > 0 ? t : 1 - t) * n
  const end = Math.min(1, phase, n - phase)
  return (Math.abs(h) / n) * end * end * (3 - 2 * end) * (0.375 + 0.073 * Math.sin(2 * Math.PI * phase))
}
