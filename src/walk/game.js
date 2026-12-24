import * as T from 'three'
import { t, isFrench } from './locale.js'
import {
  start,
  gare,
  palais,
  armes,
  gallery,
  bona,
  victoria,
  atrium,
  plaza,
  chinatown,
} from './network.js'
import { itinerary, height } from './navigation.js'

export const MODES = [
  {
    id: 'explore',
    label: 'Find your way',
    short: 'Signs & map only',
    blurb: 'No route line. Read the signs and map to reach your destination.',
  },
  {
    id: 'guided',
    label: 'Guided',
    short: 'Arrow & auto-walk',
    blurb: 'Shows the floor arrow, map route, and hands-free auto-walk.',
  },
  {
    id: 'timed',
    label: 'Timed trial',
    short: 'Beat commuter pace',
    blurb: 'No route line. Reach the destination before the clock runs out.',
  },
  {
    id: 'notouch',
    label: 'No-touch trial',
    short: 'Zero bumps',
    blurb: 'Walk cleanly without clipping walls, fixtures, or passing people.',
  },
]

export const CHALLENGES = [
  {
    id: 'eaton-gare',
    title: 'Centre Eaton → Gare Centrale',
    from: start,
    to: gare,
    goalIndex: 4,
    detail: 'eaton',
    blurb: 'Past Place Ville Marie and Les Halles to VIA Rail.',
  },
  {
    id: 'palais-armes',
    title: 'Palais des congrès → Place-d’Armes',
    from: palais,
    to: armes,
    goalIndex: 8,
    detail: 'armes',
    blurb: 'Through Nature légère to the Orange Line mezzanine.',
  },
  {
    id: 'pvm-bona',
    title: 'Place Ville Marie → Place Bonaventure',
    from: gallery,
    to: bona,
    goalIndex: 5,
    detail: 'rail',
    blurb: 'Across Gare Centrale and down through Le Passage.',
  },
  {
    id: 'eaton-desjardins',
    title: 'Centre Eaton → Complexe Desjardins',
    from: start,
    to: plaza,
    goalIndex: 0,
    detail: 'eaton-desjardins',
    blurb: 'Eight buildings underground to the fountain at Grande-Place.',
  },
  {
    id: 'eaton-chinatown',
    title: 'Centre Eaton → Chinatown',
    from: start,
    to: chinatown,
    goalIndex: 1,
    detail: 'eaton-chinatown',
    blurb: 'Underground to Saint-Urbain, then outside onto De La Gauchetière.',
  },
]

export const LANDMARKS = [
  { node: start, name: 'Centre Eaton', goalIndex: 2, detail: 'eaton' },
  { node: gallery, name: 'Place Ville Marie', goalIndex: 3, detail: 'rail' },
  { node: gare, name: 'Gare Centrale', goalIndex: 4, detail: 'bona' },
  { node: bona, name: 'Place Bonaventure', goalIndex: 5, detail: 'vic' },
  { node: victoria, name: 'Square-Victoria–OACI', goalIndex: 6, detail: 'pal' },
  { node: palais, name: 'Palais des congrès', goalIndex: 7, detail: 'armes' },
  { node: armes, name: 'Place-d’Armes', goalIndex: 8, detail: 'guy' },
  { node: atrium, name: 'Guy-Favreau', goalIndex: 9, detail: 'des' },
  { node: plaza, name: 'Complexe Desjardins', goalIndex: 0, detail: 'des' },
  { node: chinatown, name: 'Chinatown', goalIndex: 1, detail: 'street' },
]

export function randomChallenge(excludeFrom = null, excludeTo = null) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const a = LANDMARKS[Math.floor(Math.random() * LANDMARKS.length)]
    const b = LANDMARKS[Math.floor(Math.random() * LANDMARKS.length)]
    if (a === b) continue
    if (a.node === excludeFrom && b.node === excludeTo) continue
    const len = itinerary(a.node, b.node).length
    if (len < 200) continue
    return {
      id: 'random-' + a.goalIndex + '-' + b.goalIndex,
      title: a.name + ' → ' + b.name,
      from: a.node,
      to: b.node,
      goalIndex: b.goalIndex,
      detail: a.detail,
      blurb: 'Random route across the network.',
    }
  }
  return CHALLENGES[0]
}

// Target par time for Timed trial: brisk walking pace (1.6 m/s) + 20 s to read signs.
export function parSeconds(metres) {
  return Math.max(45, Math.round(metres / 1.6 + 20))
}

export function formatClock(sec) {
  const neg = sec < 0
  const s = Math.floor(Math.abs(sec))
  const m = Math.floor(s / 60)
  return (neg ? '-' : '') + String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')
}

export function turnPhrase(deltaRad) {
  const deg = (deltaRad * 180) / Math.PI
  const abs = Math.abs(deg)
  if (abs < 20) return 'Straight'
  if (abs < 55) return deg > 0 ? 'Bear left' : 'Bear right'
  if (abs < 125) return deg > 0 ? 'Turn left' : 'Turn right'
  return 'Turn around'
}

// Relative bearing from camera yaw to the next point along `trip`.
// Positive delta = left (CCW in Three.js Y-up), negative = right.
export function wayfinderBearing(pos, yaw, trip, s) {
  const lookDist = Math.min(trip.length, s + 7.5)
  const target = trip.sample(lookDist)
  const dx = target.x - pos.x
  const dz = target.z - pos.z
  if (Math.hypot(dx, dz) < 0.25) return 0
  const targetYaw = Math.atan2(-dx, -dz)
  return Math.atan2(Math.sin(targetYaw - yaw), Math.cos(targetYaw - yaw))
}

export function buildSignpostHint(pos, trip, s, edge, goalName) {
  const nextStop = trip.marks.find((m) => m.s > s + 12)
  const remaining = Math.max(1, Math.round(trip.length - s))
  const ahead = trip.sample(Math.min(trip.length, s + 14))
  const dy = ahead.y - pos.y
  if (isFrench()) {
    const up = ' Montez par l’escalier ou l’escalier mécanique.'
    const down = ' Descendez par le prochain escalier ou escalier mécanique.'
    const change = dy > 1.2 ? up : dy < -1.2 ? down : ''
    const notes = edge.section.notes ? ' ' + t(edge.section.notes) + '.' : ''
    if (nextStop?.node.mark && nextStop.node.mark !== edge.section.name) {
      const metres = Math.max(10, Math.round(nextStop.s - s))
      return `Prochain repère à environ ${metres} m — ${t(nextStop.node.mark)}.${change}${notes}`
    }
    return `Il vous reste environ ${remaining} m avant d’arriver à destination (${t(goalName)}).${change}${notes}`
  }
  const levelCue =
    dy > 1.2
      ? ' Take the stairs or escalators up.'
      : dy < -1.2
        ? ' Head down the next stairs or escalators.'
        : ''
  if (nextStop && nextStop.node.mark && nextStop.node.mark !== edge.section.name) {
    const distToStop = Math.max(10, Math.round(nextStop.s - s))
    return (
      'Head toward ' +
      nextStop.node.mark +
      ' (~' +
      distToStop +
      ' m).' +
      levelCue +
      (edge.section.notes ? ' Look for: ' + edge.section.notes + '.' : '')
    )
  }
  return (
    'About ' +
    remaining +
    ' m left to ' +
    goalName +
    '.' +
    levelCue +
    (edge.section.notes ? ' Nearby: ' + edge.section.notes + '.' : '')
  )
}

export function createFloorArrow(scene) {
  const shape = new T.Shape()
  shape.moveTo(0, 0.56)
  shape.lineTo(0.42, -0.22)
  shape.lineTo(0.18, -0.22)
  shape.lineTo(0, 0.14)
  shape.lineTo(-0.18, -0.22)
  shape.lineTo(-0.42, -0.22)
  shape.closePath()
  const geo = new T.ShapeGeometry(shape)
  geo.rotateX(-Math.PI / 2)
  const mat = new T.MeshBasicMaterial({
    color: '#ffbe55',
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const outer = new T.Mesh(geo, mat)
  const innerMat = new T.MeshBasicMaterial({
    color: '#fff6d8',
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const inner = new T.Mesh(geo, innerMat)
  inner.scale.set(0.56, 1, 0.56)
  inner.position.y = 0.008
  const group = new T.Group()
  group.add(outer, inner)
  group.visible = false
  scene.add(group)

  return {
    update(visible, clock, trip, s) {
      if (!visible || !trip || trip.length - s < 2.2) {
        group.visible = false
        return
      }
      group.visible = true
      const probe = Math.min(trip.length - 0.5, s + 4.0)
      const p = trip.sample(probe)
      const q = trip.sample(Math.min(trip.length, probe + 1.4))
      const groundY = height(p.x, p.z)
      const bob = 0.08 + 0.025 * Math.sin(clock * 3.8)
      group.position.set(p.x, Math.max(p.y, groundY) + bob, p.z)
      group.rotation.y = Math.atan2(-(q.x - p.x), -(q.z - p.z))
      const pulse = 0.62 + 0.24 * Math.sin(clock * 3.8)
      mat.opacity = pulse
      innerMat.opacity = pulse + 0.16
    },
  }
}

// A map jump, changed destination or mode restart can create a partial walk.
// Derive eligibility from the endpoints each time, independent of the picker.
export function recordForWalk(position, destination) {
  return CHALLENGES.find(
    ({ from, to }) =>
      to === destination && from.x === position.x && from.y === position.y && from.z === position.z,
  )?.id
}

export function challengeLength(c) {
  return itinerary(c.from, c.to).length
}
