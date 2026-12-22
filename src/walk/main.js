import './walk.css'
import { landingOffset } from './elevations.js'
import { loadFinishes } from './finishes.js'
import { loadCrowd, crowdInlined } from './avatar.js'
import { createSound } from './sound.js'
import stationUrl from './concourse.webp'
import merchUrl from './displays.webp'
import { setupRenderer } from './engine.js'
import { world } from './world.js'
import { itinerary, nearest, move, stepHeight } from './navigation.js'
import {
  start,
  plaza,
  chinatown,
  clamp,
  fork,
  door,
  fountain,
  gare,
  bona,
  palais,
  armes,
  atrium,
  victoria,
  pvm,
  gallery,
} from './network.js'
import { $, goals, buildMap, updateMap, track } from './map.js'

const canvas = $('#view'),
  dialog = $('dialog'),
  options = $('#options')
const pos = { x: palais.x, y: palais.y, z: palais.z },
  keys = new Set()
let railTrip = false,
  bonaTrip = false,
  vicTrip = false,
  palTrip = false,
  guyTrip = false,
  desTrip = false,
  streetTrip = false,
  armesTrip = true,
  yaw = -0.746,
  pitch = 0.017,
  playing = false,
  goal = goals[8],
  trip,
  s = 0,
  speed = 1,
  drag = null,
  steps = 0
let joyX = 0,
  joyY = 0,
  dirty = false
const distance = (n) => (n > 1000 ? (n / 1000).toFixed(2) + ' km' : Math.max(1, Math.round(n)) + ' m')
function route() {
  trip = itinerary(pos, goal.to)
  s = 0
  dirty = false
}
function refresh() {
  const { edge, at } = nearest(pos)
  const section =
    at >= edge.d - 0.02 && edge.b.edges.length === 2 ? edge.b.edges[1].section : edge.section
  const remaining = Math.max(0, trip.length - s)
  const stop = trip.marks.find((m) => m.s > s + 1)
  const outside = edge.kind === 'outside' || edge.kind === 'street'
  const nearFork = Math.hypot(pos.x - fork.x, pos.z - fork.z) < 12
  $('h1').textContent = section.name
  $('#next').textContent =
    remaining < 0.05 && goal.to === atrium
      ? 'Atrium · Tour Ouest and Tour Est'
      : remaining > 0.05 && streetTrip && goal.to === atrium
        ? pos.x > 748
          ? 'Return · rue Saint-Urbain'
          : pos.x > 725
            ? 'Return · 1100 Saint-Urbain'
            : pos.x > 635
              ? pos.x < 652
                ? 'Unit 015 on the left · turn right at the café'
                : 'Return · mail commercial'
              : 'Return · Guy-Favreau atrium'
        : remaining > 0.05 && streetTrip && pos.x < 630
          ? 'Turn left at the café for Saint-Urbain'
          : remaining > 0.05 && pos.x > 631 && pos.x < 719 && edge.kind === 'exit'
            ? section.notes
            : remaining > 0.05 && pos.z <= 430 && pos.x > 585 && desTrip
              ? goal.to === atrium
                ? 'Retour · Guy-Favreau'
                : section.notes
              : remaining > 0.05 && guyTrip && pos.z <= 646 && pos.z >= 416
                ? goal.to === armes
                  ? 'Retour · Place-d’Armes'
                  : section.notes
                : remaining < 0.05
                  ? goal.to === armes
                    ? 'Mezzanine · Ligne orange'
                    : goal.to === palais
                      ? 'Hall Place Riopelle · Niveau 1'
                      : goal.to === victoria
                        ? 'Public concourse · Métro'
                        : goal.to === bona
                          ? 'Main gallery · Niveau 1'
                          : goal.to === gare
                            ? 'Salle des pas perdus · VIA Rail'
                            : goal.to === plaza
                              ? 'Grande-Place · Fontaine Boréale'
                              : goal.to === gallery
                                ? 'Galerie · Place Ville Marie'
                                : goal.to === chinatown
                                  ? 'De La Gauchetière · Clark'
                                  : 'Niveau Tunnel'
                  : outside && goal.to === chinatown
                    ? pos.x < 726
                      ? 'Saint-Urbain · turn right outside'
                      : pos.x < 731
                        ? 'CIBC · left at De La Gauchetière'
                        : pos.x < 748
                          ? 'Crossing · De La Gauchetière Ouest'
                          : pos.x < 783
                            ? 'Pâtisserie Harmonie · tea shops'
                            : pos.x < 811
                              ? 'Restaurant Jade · pedestrian street'
                              : 'Rue Clark · Quartier chinois'
                    : goal.to === palais && armesTrip && pos.x >= 438 && pos.z >= 634 && pos.z <= 698
                      ? pos.x >= 651.2
                        ? 'Up the stairs to the Palais'
                        : pos.x >= 649.8 && pos.z < 644
                          ? 'Turn left toward the Palais'
                          : pos.z < 650 && pos.x > 642
                            ? 'Down three steps · turn right for the galleries'
                            : pos.x > 629
                              ? 'Glass doors · Galeries du Palais'
                              : pos.x > 481
                                ? section.notes
                                : 'Hall Place Riopelle · coloured glass façade'
                      : goal.to === armes && edge.id >= palais.id - 1
                        ? section.notes
                        : goal.to === palais && edge.id >= victoria.id - 3
                          ? pos.x < 204.92
                            ? '↑   Sortie A · Édifice Jacques-Parizeau'
                            : section.notes
                          : palTrip && goal.to === victoria
                            ? 'Square-Victoria–OACI · Métro'
                            : goal.to === victoria && edge.id >= bona.id - 1
                              ? edge.kind === 'galleryB'
                                ? 'Portail Nord-Est · turn right'
                                : section.notes
                              : vicTrip && goal.to === bona
                                ? 'Place Bonaventure · Niveau 1'
                                : goal.to === bona && edge.id >= gare.id - 1
                                  ? pos.z <= 506
                                    ? 'West passage · toward the REM'
                                    : section.notes
                                  : goal.to === gare && edge.id >= gallery.id
                                    ? edge.kind === 'pvm'
                                      ? pos.z < 314
                                        ? 'Galerie PVM · Le Cathcart'
                                        : 'Galerie PVM · Gare Centrale'
                                      : section.notes
                                    : goal.to === gallery
                                      ? edge.kind === 'pvm'
                                        ? 'Galerie PVM · ' + distance(remaining)
                                        : edge.kind === 'eaton' || edge.kind === 'shop'
                                          ? 'Niveau Tunnel · Place Ville Marie ↑'
                                          : section.notes
                                      : nearFork
                                        ? 'Desjardins · indoors   /   Chinatown · Saint-Urbain exit'
                                        : stop
                                          ? stop.node.mark + '  ·  ' + distance(stop.s - s)
                                          : section.notes
  $('#goal').textContent = goal.name
  $('#hint').style.visibility = playing ? 'hidden' : 'visible'
  $('#distance').textContent =
    remaining < 0.05
      ? 'Arrived at'
      : distance(remaining) + '  ·  ' + Math.max(1, Math.round(remaining / 1.4 / 60 / speed)) + ' min to'
  $('#play span').textContent = playing ? 'Pause' : remaining < 0.05 ? 'Return' : 'Walk'
  $('#play path').setAttribute('d', playing ? 'M5 4H10V20H5Z M14 4H19V20H14Z' : 'M5 3L21 12L5 21Z')
  $('#speed').textContent = speed + '×'
}
function setGoal(g) {
  streetTrip =
    (g.to === chinatown &&
      ((pos.x >= 612 && pos.x <= 642 && pos.z >= 416 && pos.z < 486) || streetTrip)) ||
    (g.to === atrium && (streetTrip || (pos.x > 631 && pos.z > 479 && pos.z < 521)))
  desTrip =
    !streetTrip &&
    ((g.to === plaza && ((pos.z <= 431 && pos.x > 585) || goal.to === atrium)) ||
      (g.to === atrium && ((pos.x > 585 && pos.z < 429) || goal.to === plaza)))
  guyTrip =
    (!desTrip && !streetTrip && g.to === atrium) ||
    (g.to === armes && (goal.to === atrium || (pos.x > 608 && pos.z < 634)))
  armesTrip =
    (!guyTrip && g.to === armes) ||
    (g.to === palais && (pos.x > 481 || (goal.to === armes && pos.x >= 438)))
  palTrip =
    !armesTrip &&
    (g.to === palais ||
      (g.to === victoria && (pos.x > 207 || (goal.to === palais && pos.x >= victoria.x - 1))))
  vicTrip = g.to === victoria || (g.to === bona && (goal.to === victoria || pos.z > 675))
  bonaTrip = g.to === bona || (g.to === gare && (pos.z > 520 || goal.to === bona))
  if (g.to === gare) railTrip = true
  else if (g.to === gallery) railTrip = pos.z > 315 || pos.x < gallery.x - 1
  else railTrip = false
  goal = g
  options.hidden = true
  route()
  refresh()
}
function toggle() {
  if (dirty) route()
  if (trip.length - s < 0.05)
    setGoal(
      streetTrip
        ? goals[goal.to === chinatown ? 9 : 1]
        : desTrip && goal.to === plaza
          ? goals[9]
          : desTrip && goal.to === atrium
            ? goals[0]
            : goal.to === atrium
              ? goals[8]
              : guyTrip && goal.to === armes
                ? goals[9]
                : goal.to === armes
                  ? goals[7]
                  : armesTrip && goal.to === palais
                    ? goals[8]
                    : goal.to === palais
                      ? goals[6]
                      : palTrip && goal.to === victoria
                        ? goals[7]
                        : goal.to === victoria
                          ? goals[5]
                          : goal.to === bona && vicTrip
                            ? goals[6]
                            : goal.to === bona
                              ? goals[4]
                              : bonaTrip && goal.to === gare
                                ? goals[5]
                                : goal.to === gare
                                  ? goals[3]
                                  : railTrip && goal.to === gallery
                                    ? goals[4]
                                    : goal.to === start
                                      ? goals[0]
                                      : goals[2],
    )
  playing = !playing
  options.hidden = true
  refresh()
}
function lookAhead() {
  const a = trip.sample(Math.max(0, s - 1.05)),
    b = trip.sample(s + 2.36)
  if (goal.to === palais && trip.length - s < 10.6 && (armesTrip || a.z > palais.z - 1)) {
    const f = clamp(1 - (trip.length - s) / 10.6, 0, 1),
      t = f * f * (3 - 2 * f)
    const angle = Math.atan2(a.x - b.x, a.z - b.z)
    return [angle + Math.atan2(Math.sin(1.52 - angle), Math.cos(1.52 - angle)) * t, 0.234 * t]
  }
  if (goal.to === victoria && trip.length - s < 3.85 && a.x > victoria.x) {
    const t = clamp((3.85 - trip.length + s) / 3.78, 0, 1)
    const angle = Math.atan2(a.x - b.x, a.z - b.z)
    return [angle + (0.038 - angle) * t * t * (3 - 2 * t), clamp(0.18 * (b.y - a.y), -0.225, 0.02)]
  }
  // Turn the view down the hall, keeping the feet on the line between the doors.
  if (
    goal.to !== gare &&
    a.z > 493 &&
    a.z < 520 &&
    Math.abs(a.x - gare.x) < 2 &&
    Math.abs(b.z - a.z) > 0.1
  ) {
    const weight = Math.sin((Math.PI * (a.z - 493)) / 27) ** 2
    const angle = Math.atan2(a.x - b.x, a.z - b.z)
    const diff = -Math.PI / 2 - angle
    return [angle + Math.atan2(Math.sin(diff), Math.cos(diff)) * weight * 0.92, 0.182 * weight]
  }
  if (goal.to === gare && trip.length - s < 6.4 && a.z > 498) {
    const t = clamp((6.4 - trip.length + s) / 5.8, 0, 1)
    const angle = Math.atan2(a.x - b.x, a.z - b.z),
      diff = -Math.PI / 2 - 0.128 - angle
    return [angle + Math.atan2(Math.sin(diff), Math.cos(diff)) * t, 0.172 * t]
  }
  if (goal.to === gallery && !railTrip && trip.length - s < 5 && a.z > 303 && a.x > gallery.x - 0.5) {
    const angle = Math.atan2(a.x - b.x, a.z - b.z)
    const diff = Math.PI / 2 - angle
    return [
      angle + Math.atan2(Math.sin(diff), Math.cos(diff)) * clamp((5 - (trip.length - s)) / 4, 0, 1),
      0.012,
    ]
  }
  if (
    a.x > 611 &&
    a.x < 719 &&
    a.z >= 416 &&
    a.z < 489 &&
    (streetTrip || (goal.to === chinatown && a.x > 627.4) || (a.x > 634 && a.z > 478))
  ) {
    const turn = (d, w) => Math.exp(-((d / w) ** 2)),
      heading = Math.atan2(a.x - b.x, a.z - b.z)
    const east = goal.to === chinatown ? 1 : -1
    if (a.x > 627.4)
      return [
        heading +
          east *
            (-0.255 * turn(a.x - 632, 4.65) + 0.12 * turn(a.x - 649, 4.2) + 0.085 * turn(a.x - 689, 7)),
        0.023 - 0.056 * turn(a.x - 715, 4),
      ]
    return [
      heading + east * (0.27 * turn(a.z - 439, 6) + 0.36 * turn(a.z - 480, 3.25)),
      0.336 * turn(a.z - 430, 8),
    ]
  }
  if (a.z <= 431 && a.z >= 207 && a.x > 585 && (a.z < 416 || desTrip || goal.to === plaza)) {
    const angle = Math.atan2(a.x - b.x, a.z - b.z),
      ease = (d, w) => Math.exp(-((d / w) ** 2))
    if (goal.to === atrium && a.z > 416 && b.z >= a.z)
      return [angle, 0.27 * clamp((a.z - 416) / 12, 0, 1)]
    if (goal.to !== plaza || trip.length - s >= 47) {
      const dir = Math.sign(a.z - b.z)
      if (a.z > 401.96 && a.z < 412.45 && a.x > 624 && a.x < 627 && b.z <= a.z && goal.to === plaza) {
        const early = clamp((409.3 - a.z) / 5.63, 0, 1)
        return [Math.max(angle, early * 1.558), 0.011]
      }
      if (a.z > 300.7 && a.z < 303.91 && goal.to === plaza && b.z < a.z)
        return [angle + 0.79 * ease(a.z - 302, 1.61), 0.013]
      const glance =
        dir * (0.23 * ease(a.z - 356, 6) + 0.33 * ease(a.z - 300, 4) - 0.25 * ease(a.z - 281, 3))
      return [
        angle + glance,
        0.23 * ease(a.z - 430, 6.42) +
          clamp(0.24 * (b.y - a.y), -0.327, 0.31) +
          0.15 * ease(a.z - 271, 7) +
          0.09 * ease(a.z - 359, 8),
      ]
    }
  }
  if (goal.to === plaza && trip.length - s < 47 && a.z > 218) {
    const angle = Math.atan2(a.x - b.x, a.z - b.z),
      delta = Math.atan2(a.x - fountain.x, a.z - fountain.z) - angle
    const k = clamp((47 - (trip.length - s)) / 17, 0, 1)
    return [
      angle + Math.atan2(Math.sin(delta), Math.cos(delta)) * k,
      k * (0.08 + 0.18 * Math.exp(-(((a.z - 231) / 7) ** 2))),
    ]
  }
  if (armesTrip && a.x > 465 && a.x < 620 && a.z > 652 && a.z < 672) {
    // Briefly look toward the exhibits while keeping the way ahead visible.
    const glance = (x, width) => Math.exp(-(((a.x - x) / width) ** 2))
    const offset =
      0.54 * glance(491, 12) +
      0.216 * glance(514, 11) +
      0.54 * glance(558, 8) -
      0.285 * glance(588, 7) +
      0.26 * glance(609, 10)
    return [Math.atan2(a.x - b.x, a.z - b.z) + Math.sign(b.x - a.x) * offset, 0.007]
  }
  if (a.x >= 719 && a.z > 474 && a.z < 522) {
    const east = goal.to === chinatown,
      dir = east ? 1 : -1
    const turn = (x, w) => Math.exp(-(((a.x - x) / w) ** 2))
    const glance =
      a.x < 731
        ? a.z > 488 && a.z < 508
          ? -0.29 * dir * turn(728.5, 2.5)
          : 0
        : dir *
          (0.21 * turn(741, 6) +
            0.364 * turn(755, 6) -
            0.171 * turn(770, 6) +
            0.365 * turn(792, 7) -
            0.18 * turn(812, 5) +
            0.297 * turn(827, 6))
    if (east && a.x < 730.2 && a.z > 504) {
      const p = clamp((a.z - 502.87) / 8.936, 0, 1)
      return [-Math.PI + 1.686 * p * p * (3 - 2 * p), 0.043]
    }
    if (!east && a.x > 725.8 && a.x < 730.3 && a.z > 483.3 && a.z < 490) {
      const p = clamp((492 - a.z) / 8.6, 0, 1)
      return [0.035 + 1.536 * p * p * (3 - 2 * p), 0.041 + 0.149 * p]
    }
    const curb = Math.exp(-(((a.z - 506) / 3.7) ** 2))
    return [
      Math.atan2(a.x - b.x, a.z - b.z) + glance + (a.x < 731 ? dir * 0.39 * curb : 0),
      0.036 + 0.079 * turn(751, 4) + 0.101 * turn(793, 8) - 0.064 * turn(826, 5),
    ]
  }
  if (a.x > 609 && a.x < 668 && a.z > 416 && a.z < 635) {
    const yaw = Math.atan2(a.x - b.x, a.z - b.z)
    const ease = (d, r) => Math.exp(-((d / r) ** 2))
    const dir = Math.sign(a.z - b.z)
    if (a.z < 450 && goal.to === atrium) {
      const t = clamp((450 - a.z) / 16, 0, 1)
      return [yaw - 0.226 * t, 0.48 * t]
    }
    const pitch = clamp((b.y - a.y) * 0.255, -0.354, 0.316)
    if (a.z > 584 && a.z < 620) return [yaw - 0.61 * dir * ease(a.z - 609, 5.6), 0.013]
    if (a.z < 504 && a.z > 497 && a.x < 647) return [yaw - 0.21 * ease(a.x - 644, 2.43), pitch]
    if (a.z > 510 && a.z < 558) return [yaw, 0.108 * ease(a.z - 540, 12)]
    return [yaw, pitch]
  }
  if (goal.to === armes && trip.length - s < 7)
    return [-Math.PI / 2 + 0.183 * (1 - (trip.length - s) / 7), 0.061]
  return [Math.atan2(a.x - b.x, a.z - b.z), clamp((b.y - a.y) * 0.22, -0.26, 0.23)]
}
function jump(n, detail = false) {
  playing = false
  Object.assign(pos, { x: n.x, y: n.y, z: n.z })
  streetTrip = detail === 'street' || detail === 'street-return'
  if (detail) {
    desTrip = detail === 'des'
    guyTrip = detail === 'guy'
    railTrip = detail === 'rail'
    armesTrip = detail === 'armes'
    palTrip = detail === 'pal'
    vicTrip = detail === 'vic'
    bonaTrip = detail === 'bona'
    goal =
      goals[
        detail === 'eaton-desjardins'
          ? 0
          : detail === 'eaton-chinatown'
            ? 1
            : desTrip
              ? 0
              : guyTrip
                ? 9
                : detail === 'street'
                  ? 1
                  : armesTrip
                    ? 8
                    : palTrip
                      ? 7
                      : vicTrip
                        ? 6
                        : bonaTrip
                          ? 5
                          : railTrip
                            ? 4
                            : 3
      ]
  } else if (goal.to === gallery && n !== start && n !== pvm) goal = goals[0]
  if (detail === 'street-return') goal = goals[9]
  else if (n === chinatown || n === door) goal = goals[1]
  if (n === plaza || n.mark === 'Complexe Desjardins' || (n === start && goal.to === start))
    goal = goals[0]
  if (!detail) desTrip = false
  if (goal.to !== atrium && goal.to !== armes) guyTrip = false
  route()
  ;[yaw, pitch] = lookAhead()
  if (
    detail === 'guy' ||
    detail === 'street' ||
    detail === 'bona' ||
    detail === 'vic' ||
    detail === 'pal' ||
    detail === 'armes'
  )
    yaw += n.turn ?? 0
  if (goal.to === atrium && trip.length < 0.05) {
    yaw = -0.226
    pitch = 0.48
  }
  if (goal.to === armes && trip.length < 0.05) {
    yaw = -1.388
    pitch = 0.06
  }
  if (goal.to === victoria && trip.length < 0.05) {
    yaw = 0.038
    pitch = 0
  }
  if (goal.to === palais && trip.length < 0.05) {
    yaw = 1.52
    pitch = 0.234
  }
  if (goal.to === plaza && trip.length < 0.05) {
    yaw = 2.77
    pitch = 0.13
  }
  if (n === chinatown || (detail === 'street' && trip.length < 0.05)) {
    yaw = -1.38
    pitch = 0.06
  }
  if (goal.to === bona && trip.length < 0.05) {
    yaw = -Math.PI / 2
    pitch = 0
  }
  if (
    (n === gare && goal.to !== start && goal.to !== bona) ||
    (goal.to === gare && trip.length < 0.05)
  ) {
    yaw = -Math.PI / 2 - 0.128
    pitch = 0.172
  }
  if (n === fork && goal.to !== start) yaw = goal.to === chinatown ? -1.12 : -0.54
  if (n === pvm && goal.to !== start) yaw = Math.PI
  dialog.close()
  refresh()
}
function openMap() {
  if (dialog.open) {
    dialog.close()
    return
  }
  options.hidden = true
  keys.clear()
  updateMap(pos, yaw, goal.to, palTrip, armesTrip, guyTrip, desTrip, streetTrip)
  dialog.showModal()
}
buildMap(jump)
$('#map').onclick = openMap
$('#close').onclick = () => dialog.close()
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close()
}
$('#dest').onclick = () => {
  if (!options.hidden) {
    options.hidden = true
    return
  }
  options.replaceChildren()
  for (const g of goals) {
    const b = document.createElement('button')
    b.textContent = g.name
    if (g === goal) b.className = 'active'
    const d = document.createElement('small')
    d.textContent = distance(itinerary(pos, g.to).length)
    b.append(d)
    b.onclick = () => setGoal(g)
    options.append(b)
  }
  options.hidden = false
}
function cycleSpeed() {
  speed = speed === 1 ? 4 : speed === 4 ? 12 : 1
  refresh()
}
$('#speed').onclick = cycleSpeed
$('#play').onclick = toggle
const hide = () => document.body.classList.toggle('hidden')
$('#hide').onclick = hide
$('#show').onclick = hide
const sound = createSound()
const soundBtn = $('#sound')
function syncSoundBtn() {
  const m = sound.muted
  soundBtn.classList.toggle('muted', m)
  soundBtn.setAttribute('aria-pressed', String(!m))
  soundBtn.title = m ? 'Unmute sound (U)' : 'Mute sound (U)'
}
soundBtn.onclick = () => {
  sound.toggle()
  syncSoundBtn()
}
function wakeAudio() {
  if (!sound.muted && !sound.unlocked) sound.unlock()
}
window.addEventListener('pointerdown', wakeAudio, { passive: true })
document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase()
  if (e.metaKey || e.ctrlKey || e.altKey) return
  wakeAudio()
  if (key === 'u' && !e.repeat) {
    sound.toggle()
    syncSoundBtn()
    return
  }
  if (key === 'm' && !e.repeat) {
    e.preventDefault()
    openMap()
    return
  }
  if (dialog.open) return
  if (key === 'shift') {
    if (!e.repeat) cycleSpeed()
    return
  }
  if (key === 'escape') {
    options.hidden = true
    document.body.classList.remove('hidden')
    return
  }
  if (key === 'h' && !e.repeat) hide()
  if (key === ' ') {
    e.preventDefault()
    if (!e.repeat) toggle()
  }
  keys.add(key)
})
document.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()))
window.addEventListener('blur', () => {
  keys.clear()
  drag = null
  joyX = joyY = 0
})
canvas.onpointerdown = (e) => {
  options.hidden = true
  drag = { x: e.clientX, y: e.clientY }
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove = (e) => {
  if (!drag) return
  yaw += (drag.x - e.clientX) * 0.0043
  pitch = clamp(pitch + (drag.y - e.clientY) * 0.0043, -1.32, 1.32)
  drag = { x: e.clientX, y: e.clientY }
}
canvas.onlostpointercapture = () => (drag = null)
const stick = $('#stick')
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId)
  stick.onpointermove(e)
}
stick.onpointermove = (e) => {
  if (!stick.hasPointerCapture(e.pointerId)) return
  const rect = stick.getBoundingClientRect(),
    x = e.clientX - rect.left - rect.width / 2,
    y = e.clientY - rect.top - rect.height / 2
  const f = 1 / Math.max(34, Math.hypot(x, y))
  joyX = x * f
  joyY = -y * f
  stick.firstChild.style.transform = 'translate(' + joyX * 30 + 'px,' + -joyY * 30 + 'px)'
}
stick.onlostpointercapture = () => {
  joyX = joyY = 0
  stick.firstChild.style.transform = 'none'
}
const held = (...names) => Number(names.some((k) => keys.has(k)))
export async function boot() {
  const status = $('#loading span')
  const atlas = new Image(),
    stationAtlas = new Image()
  stationAtlas.src = stationUrl
  atlas.src = merchUrl
  const crowdPromise = loadCrowd(!crowdInlined)
  const coreReady = Promise.all([
    loadFinishes(),
    document.fonts.ready,
    atlas.decode(),
    stationAtlas.decode(),
  ])
  let crowd = null
  if (crowdInlined) {
    ;[crowd] = await Promise.all([crowdPromise, coreReady])
  } else {
    await coreReady
  }
  if (status) status.textContent = 'Building the walk…'
  const { scene, camera, draw, resize } = setupRenderer(canvas),
    animate = world(scene, atlas, stationAtlas, crowd)
  if (!crowdInlined) {
    crowdPromise
      .then((loaded) => animate.attachCrowd(loaded))
      .catch((err) => console.error('Crowd load failed:', err))
  }
  let last = performance.now(),
    clock = 0,
    refreshTime = 0,
    interval = 0,
    frames = 0
  route()
  const params = new URLSearchParams(location.search)
  const entry = params.get('walk') ?? document.documentElement.dataset.walk
  if (entry === 'eaton-desjardins' || entry === 'eaton-chinatown' || entry === 'saint-urbain-atrium') {
    const reverse = entry === 'saint-urbain-atrium'
    const detail = reverse ? 'street-return' : entry
    jump(reverse ? door : start, detail)
    // The review guide links to metres along the actual through itinerary.
    // Re-route here so the mini-map doesn't draw a line back to Eaton.
    const metres = Number(params.get('at'))
    if (metres > 0 && metres < trip.length) {
      const locationOnWalk = trip.sample(metres)
      jump(locationOnWalk, detail)
      // Match the crowd one would see after walking here from the start.
      clock = metres / 1.4
    }
  }
  if (entry === 'saint-urbain') jump(door)
  if (entry === 'chinatown') jump(atrium, 'street')
  if (entry === 'desjardins') jump(atrium, 'des')
  if (entry === 'guy-favreau') jump(armes, 'guy')
  refresh()
  let cameraOffset = 0,
    passOffset = 0
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  function frame(now) {
    const dt = clamp((now - last) / 1000, 0, 0.2)
    last = now
    if (!dialog.open) {
      clock += dt * (playing ? speed : 1)
      const fw = held('w', 'arrowup') - held('s', 'arrowdown') + joyY,
        rt = held('d') - held('a') + joyX
      const turn = held('arrowleft') - held('arrowright')
      yaw += turn * dt * 1.83
      let moving = false
      if (fw || rt) {
        playing = false
        const step = (1.4 * dt * speed) / Math.max(1, Math.hypot(fw, rt))
        const x = pos.x,
          z = pos.z
        move(
          pos,
          step * (rt * Math.cos(yaw) - fw * Math.sin(yaw)),
          step * (-fw * Math.cos(yaw) - rt * Math.sin(yaw)),
        )
        const moved = Math.hypot(pos.x - x, pos.z - z)
        steps += moved
        moving = moved > 0.0005
        dirty = true
      } else if (playing) {
        const inc = Math.min(trip.length - s, dt * 1.4 * speed)
        s += inc
        steps += inc
        Object.assign(pos, trip.sample(s))
        if (!drag && !turn) {
          const [heading, elevation] = lookAhead(),
            a = heading - yaw,
            k = 1 - Math.exp(-dt * Math.min(16, 5 * Math.sqrt(speed)))
          yaw += Math.atan2(Math.sin(a), Math.cos(a)) * k
          pitch += (elevation - pitch) * k
        }
        moving = true
        if (s >= trip.length - 0.00001) {
          playing = false
          refresh()
        }
      }
      if (now >= refreshTime || (dirty && !moving)) {
        if (dirty) route()
        refresh()
        refreshTime = now + 160
      }
      const normalPace = speed === 1 && !reducedMotion.matches
      const lift = normalPace ? stepHeight(pos) + (playing ? landingOffset(trip, s, pos.y) : 0) : 0
      const sway = moving && normalPace && !lift ? Math.sin(steps * 8.83) * 0.016 : 0
      cameraOffset += (lift + sway - cameraOffset) * (1 - Math.exp(-23 * dt))
      camera.position.set(pos.x, pos.y + 1.64 + cameraOffset, pos.z)
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      track(pos, yaw, trip, goal.to)
      const passing = animate(clock, pos)
      passOffset = passing || passOffset * Math.exp(-10 * dt)
      camera.position.x += passOffset
      sound.update(clock, pos, nearest(pos).edge, moving, speed, steps)
      if (frames < 35 && dt > 0) {
        if (frames > 6) interval += dt
        if (++frames === 35 && interval > 1.22) resize(0.8)
      }
      draw(pos.y)
    }
    requestAnimationFrame(frame)
  }
  frame(last)
  $('#loading').remove()
}
boot().catch((err) => {
  $('#loading span').textContent = 'Unable to start the walk. ' + err.message
  console.error(err)
})
