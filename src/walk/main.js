import './walk.css'
import { french } from './fr-CA.js'
import { t, isFrench, distance, collisions } from './locale.js'
import { landingOffset } from './elevations.js'
import { loadFinishes } from './finishes.js'
import { loadCrowd, crowdInlined } from './avatar.js'
import { createSound } from './sound.js'
import {
  MODES,
  CHALLENGES,
  LANDMARKS,
  randomChallenge,
  parSeconds,
  formatClock,
  turnPhrase,
  wayfinderBearing,
  buildSignpostHint,
  createFloorArrow,
  challengeLength,
  recordForWalk,
} from './game.js'
import stationUrl from './concourse.webp'
import merchUrl from './displays.webp'
import { createRenderer, setupRenderer } from './engine.js'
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

Object.assign(window.walkUI.messages, french)
const { translate } = window.walkUI
const canvas = $('#view'),
  dialog = $('#mapDialog'),
  aboutModal = $('#aboutModal'),
  welcome = $('#welcome'),
  options = $('#options'),
  modeMenu = $('#modeMenu')
const pos = { x: start.x, y: start.y, z: start.z },
  keys = new Set()
let railTrip = false,
  bonaTrip = false,
  vicTrip = false,
  palTrip = false,
  guyTrip = false,
  desTrip = false,
  streetTrip = false,
  armesTrip = false,
  yaw = Math.PI,
  pitch = 0.01,
  playing = false,
  goal = goals[4],
  trip,
  s = 0,
  speed = 1,
  drag = null,
  steps = 0
let mode = 'explore',
  activeChallengeIdx = 0,
  hintPulseLeft = 0,
  hintsUsed = 0,
  runTime = 0,
  runPar = 0,
  runBumps = 0,
  bumpCooldown = 0,
  bumpToastLeft = 0,
  runWalked = 0,
  runBestDist = Infinity,
  runOptimalDist = 0,
  runStuckTime = 0,
  runFromName = 'Centre Eaton',
  runDone = false,
  toastDismissed = false,
  mapRouteReveal = false,
  recordRouteId = null,
  lastLandmarkZone = '',
  landmarkToastLeft = 0
const isManualMode = () => mode !== 'guided'
const modeMeta = (id = mode) => MODES.find((m) => m.id === id) ?? MODES[0]
function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem('resoProgress') || '{}')
  } catch {
    return {}
  }
}
const progress = loadProgress()
function saveCompletion(routeId, sec, clean) {
  if (!routeId) return
  const prev = progress[routeId]
  progress[routeId] = {
    best: prev?.best ? Math.min(prev.best, Math.round(sec)) : Math.round(sec),
    clean: Boolean(prev?.clean || clean),
  }
  try {
    localStorage.setItem('resoProgress', JSON.stringify(progress))
  } catch {
    // Storage may be blocked in sandboxed iframes.
  }
  renderChallengeList()
}
let joyX = 0,
  joyY = 0,
  dirty = false
function timeLeft(seconds) {
  return isFrench() ? 'Reste ' + formatClock(seconds) : formatClock(seconds) + ' left'
}
function hintCount(n) {
  if (isFrench()) return n + (n > 1 ? ' indices' : ' indice')
  return n + (n === 1 ? ' hint' : ' hints')
}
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
  $('#here h1').textContent = t(section.name)
  const direction =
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
                                        : stop && (mode === 'guided' || hintPulseLeft > 0)
                                          ? t(stop.node.mark) + '  ·  ' + distance(stop.s - s)
                                          : section.notes
  $('#next').textContent = t(direction)
  const destination = t(goal.name)
  $('#goal').textContent = destination
  $('#hint').style.visibility = playing ? 'hidden' : 'visible'
  $('#distance').textContent =
    remaining < 0.05
      ? t('Arrived at')
      : isManualMode() && hintPulseLeft <= 0
        ? mode === 'timed'
          ? (runPar - runTime >= 0 ? timeLeft(runPar - runTime) : t('Overtime'))
          : mode === 'notouch'
            ? collisions(runBumps)
            : t('To')
        : distance(remaining) + '  ·  ' + Math.max(1, Math.round(remaining / 1.4 / 60 / speed)) + (isFrench() ? ' min' : ' min to')
  $('#play span').textContent = t(playing ? 'Pause' : remaining < 0.05 ? 'Return' : 'Walk')
  $('#play path').setAttribute('d', playing ? 'M5 4H10V20H5Z M14 4H19V20H14Z' : 'M5 3L21 12L5 21Z')
  $('#speed').textContent = speed + '×'
  const modeBtn = $('#modeBtn')
  $('#modeLabel').textContent = t(modeMeta().label)
  modeBtn.classList.toggle('guided', mode === 'guided')
  $('#hintBtn').hidden = !isManualMode()
  const badge = $('#missionBadge')
  if (isManualMode() && !runDone) {
    badge.hidden = false
    if (mode === 'timed') {
      const left = runPar - runTime
      badge.classList.toggle('warn', left < 30)
      badge.textContent =
        (left >= 0 ? timeLeft(left) : t('Overtime') + ' +' + formatClock(-left)) +
        ' · ' +
        destination
    } else if (mode === 'notouch') {
      badge.classList.toggle('warn', runBumps > 0)
      badge.textContent =
        collisions(runBumps) +
        ' · ' +
        destination +
        ' · ' +
        formatClock(runTime)
    } else {
      badge.classList.remove('warn')
      badge.textContent =
        destination +
        ' · ' +
        formatClock(runTime) +
        (hintsUsed ? ' · ' + hintCount(hintsUsed) : '')
    }
  } else {
    badge.hidden = true
    badge.classList.remove('warn')
  }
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
  resetRun(nearest(pos).edge.section.name)
  refresh()
}
function resetRun(fromName) {
  runFromName = fromName || nearest(pos).edge.section.name
  recordRouteId = recordForWalk(pos, goal.to)
  runOptimalDist = Math.max(0, trip.length - s)
  runPar = parSeconds(runOptimalDist)
  runBestDist = runOptimalDist
  runWalked = 0
  runTime = 0
  runBumps = 0
  bumpCooldown = 0
  bumpToastLeft = 0
  runStuckTime = 0
  hintsUsed = 0
  hintPulseLeft = 0
  runDone = false
  toastDismissed = false
  mapRouteReveal = false
  lastLandmarkZone = nearest(pos).edge.section.name
  landmarkToastLeft = 0
  $('#landmarkToast').hidden = true
  $('#bumpToast').hidden = true
  $('#hintToast').hidden = true
  $('#hintCard').hidden = true
  $('#arrival').hidden = true
}
function closeMenus() {
  options.hidden = true
  modeMenu.hidden = true
  $('#modeBtn').setAttribute('aria-expanded', 'false')
}
function syncModeGrid() {
  for (const el of $('#modeGrid').children) el.classList.toggle('active', el.dataset.mode === mode)
}
function setMode(next) {
  const restart = next !== 'guided' && (mode === 'guided' || next === 'timed' || next === 'notouch')
  mode = next
  closeMenus()
  if (mode === 'guided') {
    hintPulseLeft = 0
    $('#hintToast').hidden = true
    $('#hintCard').hidden = true
    $('#bumpToast').hidden = true
  } else {
    playing = false
    if (restart) {
      route()
      resetRun(nearest(pos).edge.section.name)
    }
  }
  syncModeGrid()
  refresh()
}
function dismissWelcome() {
  if (welcome.open) welcome.close()
  if (!$('#introCard').hidden) $('#introCard').hidden = true
}
function launchRoute(c, chosenMode = mode) {
  mode = chosenMode
  dismissWelcome()
  closeMenus()
  jump(c.from, c.detail)
  goal = goals[c.goalIndex]
  route()
  ;[yaw, pitch] = lookAhead()
  resetRun(c.from.mark || nearest(pos).edge.section.name)
  setMode(chosenMode)
}
function startChallenge(idx, chosenMode = mode) {
  activeChallengeIdx = ((idx % CHALLENGES.length) + CHALLENGES.length) % CHALLENGES.length
  launchRoute(CHALLENGES[activeChallengeIdx], chosenMode)
}
function startRandom(chosenMode = isManualMode() ? mode : 'explore') {
  const c = randomChallenge(nearest(pos).edge.a, goal.to)
  launchRoute(c, chosenMode)
}
function recordBump(kind) {
  if (mode !== 'notouch' || bumpCooldown > 0 || runDone) return
  runBumps++
  bumpCooldown = 1.15
  bumpToastLeft = 2.4
  sound.bump()
  const el = $('#bumpToast')
  el.textContent =
    t(kind === 'person' ? 'Bumped a commuter' : 'Bumped a wall') + ' · ' + collisions(runBumps)
  el.hidden = false
  refresh()
}
function openHintCard() {
  clearInput()
  dismissWelcome()
  closeMenus()
  if (dirty) route()
  const { edge } = nearest(pos)
  $('#hintText').textContent = buildSignpostHint(pos, trip, s, edge, goal.name)
  $('#hintCard').hidden = false
  $('#hintToast').hidden = true
  hintsUsed++
  refresh()
}
function showArrival() {
  if (runDone) return
  runDone = true
  clearInput()
  closeMenus()
  playing = false
  sound.chime()
  if (isManualMode()) saveCompletion(recordRouteId, runTime, mode === 'notouch' && runBumps === 0)
  renderArrival()
}
function renderArrival() {
  let rank = 'Reached'
  if (mode === 'guided') rank = 'Guided'
  else if (mode === 'notouch') rank = runBumps === 0 ? 'Clean run' : collisions(runBumps)
  else if (mode === 'timed') rank = runTime <= runPar ? 'Under par' : 'Over time'
  else if (hintsUsed === 0) rank = 'No hints'
  $('#arrivalRank').textContent = t(rank)
  $('#arrivalTitle').textContent = t(goal.name)
  $('#arrivalRoute').textContent =
    t(runFromName) + ' → ' + t(goal.name) + ' · ' +
    (isFrench() ? 'Trajet optimal de ' + distance(runOptimalDist) : distance(runOptimalDist) + ' optimal')
  $('#stat1Label').textContent = t('Time')
  $('#statTime').textContent = formatClock(runTime)
  $('#stat2Label').textContent = t('Walked')
  $('#statDist').textContent = distance(Math.max(runWalked, runOptimalDist))
  if (mode === 'notouch') {
    $('#stat3Label').textContent = t('Bumps')
    $('#statHints').textContent = String(runBumps)
  } else if (mode === 'timed') {
    $('#stat3Label').textContent = t('Par')
    $('#statHints').textContent = formatClock(runPar)
  } else {
    $('#stat3Label').textContent = t('Hints')
    $('#statHints').textContent = String(hintsUsed)
  }
  // Populate starting-location selector for exploring from here or any landmark.
  const sel = $('#exploreFrom')
  sel.replaceChildren()
  const stay = document.createElement('option')
  stay.value = 'here'
  stay.textContent = t('Stay here') + ' (' + t(goal.name) + ')'
  sel.append(stay)
  LANDMARKS.forEach((lm, idx) => {
    const opt = document.createElement('option')
    opt.value = String(idx)
    opt.textContent = t(lm.name)
    sel.append(opt)
  })
  $('#hintCard').hidden = true
  $('#hintToast').hidden = true
  $('#bumpToast').hidden = true
  $('#arrival').hidden = false
  refresh()
}
function toggle() {
  dismissWelcome()
  $('#arrival').hidden = true
  closeMenus()
  if (dirty) route()
  if (isManualMode() && !playing) setMode('guided')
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
  if (dialog.open) {
    dialog.close()
    canvas.focus()
  }
  dismissWelcome()
  if (detail === 'eaton-desjardins' || detail === 'eaton-chinatown' || detail === 'rail') {
    setMode('guided')
  }
  resetRun(n.mark || nearest(pos).edge.section.name)
  refresh()
}
function openMap(revealRoute = false) {
  dismissWelcome()
  closeMenus()
  if (dialog.open) {
    dialog.close()
    return
  }
  clearInput()
  const showPath = mode === 'guided' || revealRoute || mapRouteReveal || hintPulseLeft > 0
  if (dirty) route()
  updateMap(pos, yaw, goal.to, palTrip, armesTrip, guyTrip, desTrip, streetTrip, showPath, trip)
  dialog.showModal()
}
buildMap(jump)
// Populate modes and curated routes in the setup card.
function renderChallengeList() {
  const list = $('#challengeList')
  list.replaceChildren()
  CHALLENGES.forEach((c, i) => {
    const b = document.createElement('button')
    if (i === activeChallengeIdx) b.className = 'selected'
    const done = progress[c.id]
    const pill = done
      ? '✓ ' + formatClock(done.best) + (done.clean ? (isFrench() ? ' · Sans collision' : ' · Clean') : '')
      : distance(challengeLength(c))
    b.innerHTML =
      '<strong>' +
      t(c.title) +
      '</strong><span>' +
      t(c.blurb) +
      '</span><small>' +
      pill +
      '</small>'
    b.onclick = () => {
      activeChallengeIdx = i
      for (const [j, el] of [...list.children].entries()) el.classList.toggle('selected', j === i)
      startChallenge(i, mode)
    }
    list.append(b)
  })
}
{
  const grid = $('#modeGrid')
  for (const m of MODES) {
    const b = document.createElement('button')
    b.dataset.mode = m.id
    if (m.id === mode) b.className = 'active'
    b.innerHTML = '<strong>' + m.label + '</strong><span>' + m.short + '</span>'
    b.onclick = () => setMode(m.id)
    grid.append(b)
  }
  renderChallengeList()
}
function openModeMenu() {
  clearInput()
  options.hidden = true
  if (!modeMenu.hidden) {
    closeMenus()
    return
  }
  modeMenu.replaceChildren()
  const head1 = document.createElement('div')
  head1.className = 'menuHead'
  head1.textContent = 'Mode'
  modeMenu.append(head1)
  for (const m of MODES) {
    const b = document.createElement('button')
    b.role = 'menuitemradio'
    if (m.id === mode) b.className = 'active'
    b.innerHTML = '<strong>' + m.label + '</strong><span>' + m.short + '</span>'
    b.onclick = () => setMode(m.id)
    modeMenu.append(b)
  }
  const hr = document.createElement('hr')
  modeMenu.append(hr)
  const head2 = document.createElement('div')
  head2.className = 'menuHead'
  head2.textContent = t('Routes')
  modeMenu.append(head2)
  const pickBtn = document.createElement('button')
  pickBtn.innerHTML = '<strong>Choose a route…</strong><span>Curated X → Y runs and trials</span>'
  pickBtn.onclick = () => {
    closeMenus()
    syncModeGrid()
    openWelcome()
  }
  const randBtn = document.createElement('button')
  randBtn.innerHTML = '<strong>Random X → Y</strong><span>Drop into a random landmark pair</span>'
  randBtn.onclick = () => startRandom(mode)
  modeMenu.append(pickBtn, randBtn)
  translate(modeMenu)
  modeMenu.hidden = false
  $('#modeBtn').setAttribute('aria-expanded', 'true')
}
$('#shuffleBtn').onclick = () => startRandom(mode)
$('#startRun').onclick = () => startChallenge(activeChallengeIdx, mode)
$('#welcomeClose').onclick = dismissWelcome
$('#introStart').onclick = () => {
  dismissWelcome()
  wakeAudio()
}
$('#introGuided').onclick = () => {
  dismissWelcome()
  wakeAudio()
  setMode('guided')
  playing = true
  refresh()
}
$('#introPick').onclick = () => {
  $('#introCard').hidden = true
  syncModeGrid()
  renderChallengeList()
  openWelcome()
}
$('#introClose').onclick = dismissWelcome
function openWelcome() {
  closeMenus()
  clearInput()
  welcome.showModal()
}
function toggleAbout(open = !aboutModal.open) {
  closeMenus()
  if (open) {
    clearInput()
    aboutModal.showModal()
  } else {
    aboutModal.close()
  }
}
$('#info').onclick = () => toggleAbout(true)
$('#aboutClose').onclick = () => toggleAbout(false)
$('#aboutCloseTop').onclick = () => toggleAbout(false)
aboutModal.onclick = (e) => {
  if (e.target === aboutModal) toggleAbout(false)
}
welcome.onclick = (e) => {
  if (e.target === welcome) dismissWelcome()
}
$('#modeBtn').onclick = openModeMenu
$('#hintBtn').onclick = openHintCard
$('#toastHint').onclick = openHintCard
$('#toastGuide').onclick = () => setMode('guided')
$('#toastClose').onclick = () => {
  toastDismissed = true
  $('#hintToast').hidden = true
}
$('#hintClose').onclick = () => ($('#hintCard').hidden = true)
$('#hintArrowBtn').onclick = () => {
  hintPulseLeft = 10
  $('#hintCard').hidden = true
  refresh()
}
$('#hintMapBtn').onclick = () => {
  mapRouteReveal = true
  $('#hintCard').hidden = true
  openMap(true)
}
$('#hintGuideBtn').onclick = () => setMode('guided')
$('#nextChallenge').onclick = () => startChallenge(activeChallengeIdx + 1, isManualMode() ? mode : 'explore')
$('#randomArrival').onclick = () => startRandom(isManualMode() ? mode : 'explore')
$('#pickAnother').onclick = () => {
  $('#arrival').hidden = true
  syncModeGrid()
  openWelcome()
}
$('#arrivalClose').onclick = () => ($('#arrival').hidden = true)
$('#exploreGo').onclick = () => {
  const val = $('#exploreFrom').value
  $('#arrival').hidden = true
  if (val === 'here') return
  const lm = LANDMARKS[Number(val)]
  if (!lm) return
  jump(lm.node, lm.detail)
  if (goal.to === lm.node) {
    goal = lm.node === start ? goals[0] : goals[2]
    route()
    ;[yaw, pitch] = lookAhead()
    resetRun(lm.name)
  }
  setMode('explore')
}
$('#map').onclick = () => openMap(false)
$('#close').onclick = () => dialog.close()
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close()
}
$('#dest').onclick = () => {
  clearInput()
  modeMenu.hidden = true
  $('#modeBtn').setAttribute('aria-expanded', 'false')
  if (!options.hidden) {
    options.hidden = true
    return
  }
  options.replaceChildren()
  for (const g of goals) {
    const b = document.createElement('button')
    b.textContent = t(g.name)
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
const sound = createSound($('#loading')?.audioContext)
const soundBtn = $('#sound')
function syncSoundBtn() {
  const m = sound.muted
  soundBtn.classList.toggle('muted', m)
  soundBtn.setAttribute('aria-pressed', String(!m))
  soundBtn.title = t(m ? 'Unmute sound (U)' : 'Mute sound (U)')
}
soundBtn.onclick = () => {
  sound.toggle()
  syncSoundBtn()
}
function wakeAudio() {
  if (!sound.muted && !sound.unlocked) sound.unlock()
}
document.addEventListener('keydown', (e) => {
  if ($('#loading')) return
  const key = e.key.toLowerCase()
  if (e.metaKey || e.ctrlKey || e.altKey) return
  wakeAudio()
  // Native dialogs handle Escape, Tab, activation and restoring the opener.
  if (welcome.open) return
  if (dialog.open) {
    if (key === 'm' && !e.repeat) {
      e.preventDefault()
      dialog.close()
    }
    return
  }
  if (key === '?' && !e.repeat) {
    toggleAbout()
    return
  }
  if (aboutModal.open || e.target.matches('select, input, textarea, [contenteditable]')) return
  if (key === ' ' && e.target.closest('button, a[href]')) return
  if (key === 'u' && !e.repeat) {
    sound.toggle()
    syncSoundBtn()
    return
  }
  if (key === 'g' && !e.repeat) {
    dismissWelcome()
    openModeMenu()
    return
  }
  if (key === 'i' && !e.repeat && isManualMode()) {
    openHintCard()
    return
  }
  if (key === 'm' && !e.repeat) {
    e.preventDefault()
    openMap(false)
    return
  }
  if (key === 'shift') {
    if (!e.repeat) cycleSpeed()
    return
  }
  if (key === 'escape') {
    closeMenus()
    $('#hintCard').hidden = true
    dismissWelcome()
    $('#arrival').hidden = true
    document.body.classList.remove('hidden')
    return
  }
  if (key === 'h' && !e.repeat) hide()
  if (key === ' ') {
    e.preventDefault()
    if (!e.repeat) toggle()
  }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) e.preventDefault()
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
    dismissWelcome()
    $('#arrival').hidden = true
  }
  keys.add(key)
})
document.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()))
function clearInput() {
  keys.clear()
  drag = null
  if (stickPointer !== null && stick.hasPointerCapture(stickPointer)) {
    stick.releasePointerCapture(stickPointer)
  }
  resetStick()
}
window.addEventListener('blur', clearInput)
canvas.onpointerdown = (e) => {
  window.focus()
  closeMenus()
  dismissWelcome()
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
let stickPointer = null
stick.onpointerdown = (e) => {
  if (stickPointer !== null) return
  stickPointer = e.pointerId
  stick.setPointerCapture(e.pointerId)
  stick.onpointermove(e)
}
stick.onpointermove = (e) => {
  if (e.pointerId !== stickPointer || !stick.hasPointerCapture(e.pointerId)) return
  const rect = stick.getBoundingClientRect(),
    x = e.clientX - rect.left - rect.width / 2,
    y = e.clientY - rect.top - rect.height / 2
  const f = 1 / Math.max(34, Math.hypot(x, y))
  joyX = x * f
  joyY = -y * f
  stick.firstChild.style.transform = 'translate(' + joyX * 30 + 'px,' + -joyY * 30 + 'px)'
}
function resetStick() {
  stickPointer = null
  joyX = joyY = 0
  stick.firstChild.style.transform = 'none'
}
stick.onlostpointercapture = (e) => {
  if (e.pointerId === stickPointer) resetStick()
}
const held = (...names) => Number(names.some((k) => keys.has(k)))

// Keep the same walk, camera, timer, audio and progress on a language change.
translate()
window.addEventListener('walklanguage', () => {
  syncSoundBtn()
  renderChallengeList()
  if (!trip) return
  if (!$('#hintCard').hidden) {
    $('#hintText').textContent = buildSignpostHint(pos, trip, s, nearest(pos).edge, goal.name)
  }
  if (!$('#arrival').hidden) {
    const selected = $('#exploreFrom').value
    renderArrival()
    $('#exploreFrom').value = selected
  }
  $('#landmarkToast').hidden = $('#bumpToast').hidden = true
  refresh()
})

export async function boot() {
  // Check the actual game canvas before downloading textures and the crowd.
  let renderer
  try {
    renderer = createRenderer(canvas)
  } catch (error) {
    console.error(error)
    window.showLaunchHelp(
      'This walk needs WebGL 2',
      'Your browser couldn’t start 3D graphics. Enable hardware acceleration or try a different browser or device.',
    )
    return
  }
  const { progress: loadStep } = window.walkUI
  loadStep(2, 'Loading textures…')
  const atlas = new Image(),
    stationAtlas = new Image()
  stationAtlas.src = stationUrl
  atlas.src = merchUrl
  const coreReady = Promise.all([
    loadFinishes(),
    document.fonts.ready,
    atlas.decode(),
    stationAtlas.decode(),
  ])
  // Give the small, essential textures the connection first. The hosted
  // pedestrian models can download while we assemble the walk.
  let crowd = null, crowdPromise
  if (crowdInlined) {
    ;[crowd] = await Promise.all([loadCrowd(), coreReady])
  } else {
    await coreReady
    crowdPromise = loadCrowd(true).catch((error) => {
      console.error('Crowd load failed:', error)
      return null
    })
  }
  loadStep(3, 'Building the passages…')
  const { scene, camera, draw, resize } = setupRenderer(renderer)
  const animate = await world(scene, atlas, stationAtlas, crowd, loadStep)
  const floorArrow = createFloorArrow(scene)
  if (crowdPromise) {
    crowdPromise
      .then((loaded) => loaded && animate.attachCrowd(loaded))
      .catch((err) => console.error('Could not add pedestrians:', err))
  }
  let last = performance.now(),
    clock = 0,
    refreshTime = 0,
    interval = 0,
    frames = 0
  route()
  const params = new URLSearchParams(location.search)
  const entry = params.get('walk') ?? document.documentElement.dataset.walk
  if (entry) {
    mode = 'guided'
    if (entry === 'palais') jump(palais, 'armes')
    else if (
      entry === 'eaton-desjardins' ||
      entry === 'eaton-chinatown' ||
      entry === 'saint-urbain-atrium'
    ) {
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
    } else if (entry === 'saint-urbain') jump(door)
    else if (entry === 'chinatown') jump(atrium, 'street')
    else if (entry === 'desjardins') jump(atrium, 'des')
    else if (entry === 'guy-favreau') jump(armes, 'guy')
    setMode('guided')
  } else {
    // Default launch at Centre Eaton with unobstructed intro card over live 3D concourse.
    const c = CHALLENGES[0]
    jump(c.from, c.detail)
    goal = goals[c.goalIndex]
    route()
    ;[yaw, pitch] = lookAhead()
    resetRun(c.from.mark)
    setMode('explore')
    $('#introCard').hidden = false
  }
  refresh()
  let cameraOffset = 0,
    passOffset = 0
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  function frame(now) {
    const dt = clamp((now - last) / 1000, 0, 0.2)
    last = now
    if (!dialog.open && !aboutModal.open && !welcome.open) {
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
        const dx = step * (rt * Math.cos(yaw) - fw * Math.sin(yaw)),
          dz = step * (-fw * Math.cos(yaw) - rt * Math.sin(yaw))
        const intended = Math.hypot(dx, dz)
        move(pos, dx, dz)
        const moved = Math.hypot(pos.x - x, pos.z - z)
        if (intended > 0.01 && moved < intended * 0.68) recordBump('wall')
        steps += moved
        runWalked += moved
        moving = moved > 0.0005
        dirty = true
      } else if (playing) {
        const inc = Math.min(trip.length - s, dt * 1.4 * speed)
        s += inc
        steps += inc
        runWalked += inc
        runTime += dt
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
          if (runWalked > 25) showArrival()
          else refresh()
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
      if (hintPulseLeft > 0) hintPulseLeft = Math.max(0, hintPulseLeft - dt)
      if (bumpCooldown > 0) bumpCooldown = Math.max(0, bumpCooldown - dt)
      if (bumpToastLeft > 0) {
        bumpToastLeft = Math.max(0, bumpToastLeft - dt)
        if (bumpToastLeft === 0) $('#bumpToast').hidden = true
      }
      if (landmarkToastLeft > 0) {
        landmarkToastLeft = Math.max(0, landmarkToastLeft - dt)
        if (landmarkToastLeft === 0) $('#landmarkToast').hidden = true
      }
      const activePlay = $('#introCard').hidden && $('#arrival').hidden
      if (activePlay && !runDone) {
        if (isManualMode()) {
          runTime += dt
          const zoneName = nearest(pos).edge.section.name
          if (zoneName && zoneName !== lastLandmarkZone) {
            lastLandmarkZone = zoneName
            if (runWalked > 18 && zoneName !== goal.name) {
              const lt = $('#landmarkToast')
              lt.textContent = (isFrench() ? 'Vous entrez dans le secteur ' : 'Entered ') + t(zoneName)
              lt.hidden = false
              landmarkToastLeft = 3.2
            }
          }
          const rem = Math.max(0, trip.length - s)
          if (rem < runBestDist - 3) {
            runBestDist = rem
            runStuckTime = 0
            toastDismissed = false
            $('#hintToast').hidden = true
          } else if (moving) {
            runStuckTime += dt
          }
          const offTrack = rem > runBestDist + 22
          if (!toastDismissed && $('#hintCard').hidden && (offTrack || runStuckTime > 22)) {
            $('#hintToastMsg').textContent = t(offTrack ? 'Going the wrong way?' : 'Need a hint?')
            $('#hintToast').hidden = false
          }
          if (rem < 7.5 && runWalked > 25) showArrival()
        } else if (!playing && Math.max(0, trip.length - s) < 7.5 && runWalked > 25) {
          showArrival()
        }
      }
      const showGuide = (mode === 'guided' || hintPulseLeft > 0) && activePlay && trip.length - s > 2
      const compass = $('#compass')
      compass.hidden = !showGuide
      if (showGuide) {
        const delta = wayfinderBearing(pos, yaw, trip, s)
        $('#compassArrow').style.transform = 'rotate(' + ((-delta * 180) / Math.PI).toFixed(1) + 'deg)'
        $('#compassDir').textContent = t(turnPhrase(delta))
        const nextMark = trip.marks.find((m) => m.s > s + 6)
        $('#compassSub').textContent =
          t(nextMark?.node.mark || goal.name) + ' · ' + distance(Math.max(1, (nextMark?.s ?? trip.length) - s))
        const pulseEl = $('#compassPulse')
        if (isManualMode() && hintPulseLeft > 0) {
          pulseEl.hidden = false
          pulseEl.textContent = Math.ceil(hintPulseLeft) + (isFrench() ? ' s' : 's')
        } else {
          pulseEl.hidden = true
        }
      }
      floorArrow.update(showGuide, clock, trip, s)
      track(pos, yaw, trip, goal.to, mode === 'guided' || hintPulseLeft > 0)
      const passing = animate(clock, pos)
      if (mode === 'notouch' && activePlay && moving && animate.nearestPerson < 0.64)
        recordBump('person')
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
  const choice = $('#loading').dataset.choice
  $('#loading').remove()
  if (choice) {
    // Carry the hosted entrance selection through the existing controls.
    if (choice === 'map') dismissWelcome()
    document.getElementById(choice).click()
    if (!welcome.open && !dialog.open) canvas.focus({ preventScroll: true })
  }
  window.addEventListener('pointerdown', wakeAudio, { passive: true })
}
boot().catch((err) => {
  window.showLaunchHelp(
    'The walk couldn’t load',
    location.protocol === 'file:'
      ? 'Try reopening the downloaded file. If this keeps happening, download a fresh copy.'
      : 'Check your connection and try again. If this keeps happening, reload the page in another browser.',
  )
  console.error(err)
})
