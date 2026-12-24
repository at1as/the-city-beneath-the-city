import { t as translateLabel, decimal, isFrench } from './locale.js'
import { groundPlan, galleryPillars, unit015, aisleZ } from './eastPlan.js'
import { alignment } from './evidence.js'
import { views, streetRefs, streetTour, alleyTrees, streetPoint } from './streetPlan.js'
import { itinerary, fixtures, arcadePosts } from './navigation.js'
import { registration } from './survey.js'
import {
  stations,
  edges,
  gallery,
  gare,
  bona,
  victoria,
  palais,
  armes,
  atrium,
  pinkTrees,
  vestibuleA,
  rayons,
  plaza,
  chinatown,
  fork,
  door,
  start,
  staircases,
  cells,
  fountain,
} from './network.js'

export const $ = (selector) => document.querySelector(selector)
export const goals = [
  { to: plaza, name: 'Complexe Desjardins' },
  { to: chinatown, name: 'Chinatown' },
  { to: start, name: 'Centre Eaton' },
  { to: gallery, name: 'Place Ville Marie' },
  { to: gare, name: 'Gare Centrale' },
  { to: bona, name: 'Place Bonaventure' },
  { to: victoria, name: 'Square-Victoria–OACI' },
  { to: palais, name: 'Palais des congrès' },
  { to: armes, name: 'Place-d’Armes' },
  { to: atrium, name: 'Guy-Favreau' },
]
const coordinates = (points) => points.map((p) => p.x + ',' + p.z).join(' ')
export function buildMap(jump) {
  const labels = [
    [30, 6, 'Centre Eaton'],
    [33, -1, 'Place Ville Marie'],
    [29, -4, 'Gare Centrale'],
    [-236, 16, 'Place Bonaventure'],
    [0, 41, 'OACI'],
    [-40, 58, 'Square-Victoria–OACI'],
    [-66, 78, 'Palais des congrès'],
    [30, 10, 'Place-d’Armes'],
    [-190, -2, 'Guy-Favreau'],
    [-250, 8, 'Complexe Desjardins'],
    [-178, -5, 'Grande-Place'],
    [11, -28, 'St-Urbain'],
    [-80, 47, 'Chinatown'],
  ]
  let body = ''
  for (const [path, width] of [
    ['M-370 0H1010', 17],
    ['M-370 172H1010', 17],
    ['M-370 250L0 249L1060 221', 10],
    ['M-370 421L0 413L520 359L1030 339', 25],
    ['M-370 527L-3 532L210 573L530 545L1010 482', 10],
    ['M-370 649L0 612L160 592L500 626L1040 607', 15],
    ['M-370 780L-53 803L920 735', 12],
    ['M-249 -40L-249 860', 13],
    ['M-173 -40V250', 13],
    ['M0 -40L-6 614L-53 821', 22],
    ['M77 -40V250', 10],
    ['M290 -40L290 860', 12],
    ['M520 -40L538 850', 15],
    ['M725 -20L742 850', 13],
    ['M825 -40L840 850', 10],
  ]) {
    body += '<path d="' + path + '" fill="none" stroke="#f8f6ee" stroke-width="' + width + '"/>'
  }
  buildMini(body.replaceAll('#f8f6ee', '#445251'))
  for (const [x, z, t, rot] of [
    [39, 177, 'SAINTE-CATHERINE', 0],
    [69, 410, 'RENÉ-LÉVESQUE', -6],
    [222, 618, 'VIGER', 6],
    [-288, 392, 'MANSFIELD', -90],
    [20, 366, 'ROBERT-BOURASSA', -90],
    [712, 248, 'SAINT-URBAIN', -91],
  ]) {
    body +=
      '<text class="road" transform="translate(' +
      x +
      ' ' +
      z +
      ') rotate(' +
      rot +
      ')">' +
      t +
      '</text>'
  }
  for (const { poly } of cells)
    body +=
      '<polygon points="' + coordinates(poly) + '" fill="#b7cec4" stroke="#aec5bc" stroke-width="6"/>'
  for (const s of staircases)
    body +=
      '<rect x="' +
      (s.x - s.rx) +
      '" y="' +
      (s.z - s.rz) +
      '" width="' +
      2 * s.rx +
      '" height="' +
      2 * s.rz +
      '" fill="#779f95"/>'
  body += '<circle cx="' + fountain.x + '" cy="' + fountain.z + '" r="8" fill="#4c999a"/>'
  for (const e of edges) {
    const outside = ['outside', 'street'].includes(e.kind)
    body +=
      '<polyline points="' +
      coordinates([e.a, e.b]) +
      '" stroke="' +
      (outside ? '#ba5728' : e.section.confidence === 'Footage' ? '#4169a1' : '#146c62') +
      '" stroke-width="7" ' +
      (['Plan', 'Footage'].includes(e.section.confidence) ? '' : 'stroke-dasharray="9 5"') +
      '/>'
  }
  for (const [i, n] of stations.entries()) {
    const [dx, dz, t] = labels[i]
    body +=
      '<g data-id="' +
      i +
      '" transform="translate(' +
      n.x +
      ' ' +
      n.z +
      ')"><text x="' +
      dx +
      '" y="' +
      dz +
      '">' +
      t +
      '</text><circle r="16" stroke="#f7f5ed" stroke-width="3" fill="#153a35"/><text class="num" text-anchor="middle" y="5">' +
      (i + 1) +
      '</text></g>'
    const b = document.createElement('button')
    b.dataset.id = i
    b.innerHTML = '<span>' + (i + 1) + '</span>' + n.mark
    $('#stops').append(b)
  }
  $('#drawing').innerHTML =
    '<svg viewBox="-335 -4 1310 860" aria-label="Metric plan of the walking routes">' +
    body +
    '<polyline id="mapRoute" fill="none" stroke="#ff9d2e" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" opacity="0.88" style="display:none"/>' +
    '<g pointer-events="none" id="mapGoal"><circle r="31" fill="#ffbb5238"/><circle r="19" fill="none" stroke="#d97114" stroke-width="5"/><circle r="7" fill="#d97114"/></g>' +
    '<g transform="translate(870 80) rotate(55.4)"><path fill="#153a35" d="M0-30L10 8 0 1-10 8Z"/><text y="-39" text-anchor="middle">N</text></g><path d="M-295 764v9h100v-9" fill="none" stroke="#153a35" stroke-width="4"/><text x="-289" y="805">100 m</text><g pointer-events="none" id="dot"><circle r="25" fill="#f8994380"/><circle r="12" fill="#ff8628" stroke="white" stroke-width="4"/><path fill="#e8630d" d="M0-34L10-16 0-19-10-16Z"/></g></svg>'
  for (const [i, key] of ['eaton-desjardins', 'eaton-chinatown'].entries()) {
    const t = itinerary(start, goals[i].to)
    const { metres } = alignment(t)
    const btn = document.createElement('button')
    btn.dataset.walk = key
    const title = document.createElement('strong')
    const summary = document.createElement('small')
    btn.append(title, summary)
    function localizeRoute() {
      title.textContent = 'Eaton → ' + (i ? translateLabel('Chinatown') : 'Desjardins')
      summary.textContent = decimal(t.length / 1000, 2) + ' km · ' +
        decimal(metres.Reconstructed, 1) + (isFrench() ? ' m par déduction' : ' m inferred')
    }
    localizeRoute()
    window.addEventListener('walklanguage', localizeRoute)
    btn.onclick = () => jump(start, key)
    $('#fullWalks').append(btn)
  }
  buildDetail(jump)
  $('#grid').onclick = (event) => {
    const el = event.target.closest('[data-id]')
    if (el) jump(stations[+el.dataset.id])
  }
  $('#source').innerHTML = Object.keys(registration)
    .map(
      (k, i) =>
        '<a target="_blank" rel="noopener" href="' +
        registration[k].source +
        '">' +
        ['McGill', 'Bonaventure', 'Square-Victoria', 'Place-d’Armes', 'Place-des-Arts'][i] +
        '</a>',
    )
    .join(' ')
}
let lastGoal = null,
  lastShowRoute = true,
  lastTrip = null
export function updateMap(
  position,
  yaw,
  destination,
  palaisTrip = false,
  armesTrip = false,
  guyTrip = false,
  desTrip = false,
  streetTrip = false,
  showRoute = true,
  activeTrip = null,
) {
  lastGoal = destination
  lastShowRoute = showRoute
  lastTrip = activeTrip
  current = { position: { ...position }, yaw }
  const rail =
    destination === gare ||
    (position.z > 314 && position.z <= 520 && position.x < 0) ||
    (position.x < gallery.x - 0.5 && position.z >= 306 && position.z <= 314)
  const bon = destination === bona || (position.z > 520 && position.z < 675 && position.x < -55)
  const vic = destination === victoria || (position.z >= 675 && position.x >= -79 && position.x < 213)
  const est = inArmesArea(position) && (armesTrip || destination === armes || position.x > 481)
  const pal =
    !est && inPalaisArea(position) && (palaisTrip || destination === palais || position.x > 207)
  if (
    onStreet(position) &&
    (streetTrip ||
      (position.x >= 631 && position.z > 478 && position.z < 489) ||
      position.x > 719.5 ||
      destination === chinatown)
  )
    drawDetail(false, false, false, false, false, true)
  else if (inDes(position) && (desTrip || position.z < 416 || destination === plaza))
    drawDetail(false, false, false, false, false, false, 'des')
  else if (onGuy(position) && (guyTrip || position.z < 630 || destination === atrium))
    drawDetail(false, false, false, false, false, false, true)
  else if (est) drawDetail(false, false, false, false, true)
  else drawDetail(rail && !bon && !vic && !pal, bon && !vic && !pal, vic && !pal, pal)
  showDetail(
    inArea(position) &&
      (onGuyPlan ||
        onStreetPlan ||
        destination === gallery ||
        destination === start ||
        destination === victoria ||
        destination === palais ||
        destination === armes ||
        destination === gare ||
        destination === bona),
  )
  updateMarkers(position, yaw)
}
function inPalaisArea(p) {
  return p.x >= 177 && p.x <= 481 && p.z >= 658 && p.z < 736
}
function inArmesArea(p) {
  return p.x >= 438 && p.x <= 667 && p.z >= 630 && p.z <= 698
}
function inArea(p) {
  return onGuyPlan === 'des'
    ? inDes(p)
    : onGuyPlan
      ? onGuy(p)
      : onStreetPlan
        ? onStreet(p)
        : onArmesPlan
          ? inArmesArea(p)
          : onPalaisPlan
            ? inPalaisArea(p)
            : onVictoriaPlan
              ? p.x >= -82.2 && p.x <= 213 && p.z >= 664 && p.z < 755
              : onBonaPlan
                ? p.z >= 493 && p.z < 675 && p.x < -53 && p.x > -231
                : onStationPlan
                  ? p.z >= 306 && p.z <= 520 && p.x <= -53 && p.x >= -211
                  : p.z <= 314 && p.z >= 69 && p.x < -59 && p.x >= -125
}
function updateMarkers(position, yaw) {
  const local = inArea(position)
  const distance = (p) => Math.hypot(position.x - p.x, position.z - p.z)
  const nearest = Math.min(...landmarks.map(({ p }) => distance(p)))
  for (const b of $('#waypoints').children)
    b.classList.toggle('active', distance(landmarks[b.dataset.waypoint].p) === nearest && nearest < 20)
  $('#cursor').setAttribute(
    'transform',
    onVictoriaPlan || onPalaisPlan || onArmesPlan || onStreetPlan
      ? 'translate(' + position.x + ' ' + position.z + ') rotate(' + (-yaw * 180) / Math.PI + ')'
      : 'translate(' +
          position.z +
          ' ' +
          -position.x +
          ') rotate(' +
          (-90 - (yaw * 180) / Math.PI) +
          ')',
  )
  $('#cursor').style.display = local ? '' : 'none'
  $('#detailStatus').textContent = translateLabel(local ? 'Your position' : 'You are outside this leg')
  $('#dot').setAttribute(
    'transform',
    'translate(' + position.x + ' ' + position.z + ') rotate(' + (-yaw * 180) / Math.PI + ')',
  )
  const mapGoal = $('#mapGoal')
  if (mapGoal && lastGoal) {
    mapGoal.setAttribute('transform', 'translate(' + lastGoal.x + ' ' + lastGoal.z + ')')
    mapGoal.style.display = ''
  }
  const mapRoute = $('#mapRoute')
  if (mapRoute) {
    if (lastShowRoute && lastTrip && lastTrip.parts?.length) {
      mapRoute.setAttribute('points', coordinates([position, ...lastTrip.parts.map((v) => v.b)]))
      mapRoute.style.display = ''
    } else {
      mapRoute.style.display = 'none'
    }
  }
  for (const el of $('#stops').children) {
    const n = stations[el.dataset.id]
    el.classList.toggle('active', Math.hypot(n.x - position.x, n.z - position.z) < 10)
  }
}

// Local display and overview share coordinates. Keep the walker's heading up,
// rotate only the plan, and draw the chosen route on top of all available paths.
const miniLabels = [
  [-61, 114, 'Eaton'],
  [-158, 174, 'Ste-Catherine'],
  [-62, 205, '1253'],
  [-136, 249, 'Cathcart'],
  [-132, 287, 'PVM'],
  [-217, 342, 'Cathcart'],
  [-228, 446, 'Les Halles'],
  [-136, 482, 'Gare'],
  [-155, 535, 'REM'],
  [-261, 641, 'Le Passage'],
  [-148, 696, 'Bonaventure'],
  [-32, 740, 'Robert-Bourassa'],
  [90, 720, 'OACI'],
  [171, 772, 'Square-Victoria'],
  [287, 747, 'Rayons'],
  [377, 687, 'CDP Capital'],
  [468, 696, 'Palais'],
  [507, 642, 'Nature légère'],
  [565, 686, 'Billetterie'],
  [672, 615, 'Place-d’Armes'],
  [601, 204, 'Desjardins'],
  [704, 495, 'Guy-Favreau'],
  [733, 463, 'St-Urbain'],
  [775, 529, 'Chinatown'],
  [836, 480, 'Clark'],
]
let lastFrame = '',
  previousTrip
function buildMini(roads) {
  const shape = cells
    .map(
      ({ poly }) =>
        '<polygon fill="#68716a" stroke-width="1" stroke="#68716a" points="' + coordinates(poly) + '"/>',
    )
    .join('')
  const areas =
    '<path fill="#354443" stroke="#58645f" stroke-width="1.3" d="M-151 14h123v144h-123z M-154 187h129v48h-129z M-229 265h206v123h-206z M-227 445h186v81h-186z M-232 549h173v60h-173z M-236 655h180v105h-180z M562 164h136v161h-136z M553 394h155v109h-155z M411 642h285v109h-285z"/>'
  const route = edges.map((e) => 'M' + coordinates([e.a, e.b])).join(' ')
  const pins = stations
    .map(
      (n) =>
        '<circle cx="' +
        n.x +
        '" cy="' +
        n.z +
        '" r="4" fill="#1e3231" stroke="#f9f7e8" stroke-width="2"/>',
    )
    .join('')
  const steps = edges
    .filter((e) => e.rise)
    .map(
      (e) =>
        '<g transform="translate(' +
        (e.a.x + e.b.x) / 2 +
        ' ' +
        (e.a.z + e.b.z) / 2 +
        ') rotate(' +
        (Math.atan2(e.uz, e.ux) * 180) / Math.PI +
        ')"><path stroke="#d4d9c9" stroke-width="1.3" d="M-3 -6V6M0 -6V6M3 -6V6"/></g>',
    )
    .join('')
  $('#mini').innerHTML =
    '<defs><linearGradient id="beam" x1="0%" x2="0%" y1="0%" y2="100%"><stop stop-color="#fff7c1" stop-opacity="0"/><stop offset="1" stop-color="#fff7c1" stop-opacity=".3"/></linearGradient></defs><g id="miniPlane">' +
    areas +
    roads +
    shape +
    '<path d="' +
    route +
    '" stroke-width="5" stroke="#94aeaa"/>' +
    steps +
    '<polyline id="miniLine" stroke="#ffc065" stroke-width="4.4" fill="none"/>' +
    pins +
    '<g id="nearby">' +
    miniLabels
      .map(
        ([x, z, label]) =>
          '<g transform="translate(' +
          x +
          ' ' +
          z +
          ')"><text stroke="#142123" stroke-width="2.8" paint-order="stroke" text-anchor="middle" fill="#eef1e4" font-family="Arial" font-size="11" font-weight="600">' +
          label +
          '</text></g>',
      )
      .join('') +
    '</g>' +
    '<g id="target"><circle r="8.2" fill="#162024" stroke="#ffbd53" stroke-width="2.5"/><circle r="4.2" fill="#ffbd53"/></g></g><path fill="url(#beam)" d="M0 13L-38-43Q0-62 38-43Z"/><circle cy="13" r="14" fill="#0f1d20a9"/><path d="M0 1L8.4 22 0 18-8.4 22Z" fill="#fffef9" stroke="#131e20" stroke-width="1.25"/><g transform="translate(88 -60)"><circle r="15" fill="#132122db"/><path id="north" fill="#ffe3a0" d="M0-13l3.8 5h-7.6Z"/><text fill="white" text-anchor="middle" y="4" font-size="10" font-family="Arial">N</text></g>'
}
export function track(position, yaw, trip, goal, showRoute = true) {
  const miniLine = $('#miniLine')
  if (miniLine) miniLine.style.display = showRoute ? '' : 'none'
  if (trip !== previousTrip) {
    previousTrip = trip
    const path = [position, ...trip.parts.map((v) => v.b)]
    miniLine.setAttribute('points', coordinates(path))
    $('#target').setAttribute('transform', 'translate(' + goal.x + ' ' + goal.z + ')')
  }
  const degrees = ((yaw * 180) / Math.PI).toFixed(2)
  const transform =
    'translate(0 13) rotate(' +
    degrees +
    ') translate(' +
    (-position.x).toFixed(2) +
    ' ' +
    (-position.z).toFixed(2) +
    ')'
  if (transform === lastFrame) return
  $('#miniPlane').setAttribute('transform', transform)
  $('#north').setAttribute('transform', 'rotate(' + (+degrees + 55.4) + ')')
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw)
  const placed = []
  for (const [i, label] of $('#nearby').querySelectorAll('text').entries()) {
    const [x, z, name] = miniLabels[i],
      w = name.length * 2.86 + 4
    const tx = (x - position.x) * cos - (z - position.z) * sin,
      ty = (x - position.x) * sin + (z - position.z) * cos + 13
    const hidden =
      Math.abs(tx) + w > 109 ||
      ty < -70 ||
      ty > 58 ||
      (ty < -35 && tx + w > 66) ||
      (Math.abs(tx) < w + 11 && Math.abs(ty - 13) < 15) ||
      placed.some(([a, b, r]) => Math.abs(tx - a) < r + w && Math.abs(ty - b) < 13)
    label.setAttribute('visibility', hidden ? 'hidden' : 'visible')
    if (!hidden) {
      placed.push([tx, ty, w])
      label.setAttribute('transform', 'rotate(' + -degrees + ')')
    }
  }
  lastFrame = transform
}

// On the expanded Eaton plan, walking south in the Montréal grid reads left to right.
// Waypoint positions sample the same 3D polyline and elevations as the guided walk.
const eatonWalk = itinerary(start, gallery),
  railWalk = itinerary(gallery, gare)
const eatonStops = [
  [0, 'Centre Eaton', 'Eaton', 70, 78],
  [17, 'Atrium', 'Atrium', 104, 131],
  [66, 'GLOBO', 'GLOBO', 137, 79],
  [91, 'Passage du Palace', 'Passage du Palace', 161, 151],
  [122, '1253 McGill College', '1253 McGill College', 208, 70],
  [160, 'Arcade shops', 'Arcade', 210, 142],
  [183, 'Glass doors', 'Glass doors', 226, 48],
  [198, 'PVM escalators', 'Escalators', 266, 127],
  [
    eatonWalk.marks.find((m) => m.node === stations[1]).s,
    'Place Ville Marie',
    'Place Ville Marie',
    292,
    44,
  ],
  [eatonWalk.length, 'Galerie PVM', 'Galerie', 323, 122],
].map(([s, title, label, u, v]) => ({ s, title, label, u, v, p: eatonWalk.sample(s) }))
const railStops = [
  [0, 'Galerie PVM', 'Galerie PVM', 337, 83],
  [44, 'Renaud-Bray', 'Renaud-Bray', 275, 129],
  [84, 'Le Cathcart', 'Le Cathcart', 272, 174],
  [122, 'Pharmaprix', 'Pharmaprix', 314, 221],
  [168, 'Au Pain Doré', 'Au Pain Doré', 375, 158],
  [197, 'Glass doors', 'Glass doors', 365, 233],
  [208, 'Escalators', 'Escalators', 421, 236],
  [241, 'Première Moisson', 'Première Moisson', 443, 162],
  [266, 'SAQ', 'SAQ', 466, 227],
  [285, 'Second Cup', 'Second Cup', 479, 135],
  [railWalk.length, 'Gare Centrale', 'Gare Centrale', 507, 212],
].map(([s, title, label, u, v]) => ({ s, title, label, u, v, p: railWalk.sample(s) }))
const bonWalk = itinerary(gare, bona)
const bonStops = [
  [0, 'Gare Centrale', 'Gare Centrale', 478, 161],
  [22, 'Accès REM', 'Accès REM', 514, 212, 1.12],
  [39, 'Digital displays', 'Displays', 554, 173],
  [74, 'Flower mural', 'Flower mural', 552, 232, -0.94],
  [100, 'Station doors', 'Glass doors', 592, 155],
  [128, 'Brick landing', 'Landing', 585, 241],
  [140, 'Le Passage', 'Le Passage', 634, 251],
  [166, 'Vua · Green', 'Vua / Green', 638, 187, -0.97],
  [196, 'Escalators', 'Escalators', 704, 230],
  [220, 'Niveau 1', 'Niveau 1', 709, 181],
  [253, 'North lobby', 'North lobby', 619, 125, 1.57],
  [292, 'Main gallery', 'Main gallery', 710, 121],
  [bonWalk.length, 'Place Bonaventure', 'Place Bonaventure', 682, 62],
].map(([s, title, label, u, v, turn = 0]) => ({
  s,
  title,
  label,
  u,
  v,
  p: { ...bonWalk.sample(s), turn },
}))
const vicWalk = itinerary(bona, victoria)
const vicStops = [
  [0, 'Place Bonaventure', 'Niveau 1', -89, 637],
  [16, 'East escalators', 'Escalators', -39, 645],
  [29, 'Lower foyer', 'Foyer', -96, 679],
  [81, 'Suite 240 · glass curve', 'Glass curve', -100, 752],
  [100, 'Window stair', 'Windows', -29, 762, 0.45],
  [115, 'Street vestibule', 'Vestibule', -95, 708],
  [130, 'Twin portals', 'Portals', -33, 689],
  [156, 'Robert-Bourassa', 'Passage', -30, 752],
  [215, 'Gallery approach', 'Escalator', 21, 667],
  [244, 'OACI landing', 'OACI', 77, 700],
  [290, 'Courtyard windows', 'Courtyard', 51, 776, -0.48],
  [333, 'Glass roof', 'Glass roof', 113, 715],
  [376, 'Cité internationale', 'Glass doors', 150, 776],
  [393, 'Mosaic corridor', 'Mosaic', 166, 710],
  [vicWalk.length, 'Square-Victoria–OACI', 'Square-Victoria', 201, 682],
].map(([s, title, label, u, v, turn = 0]) => ({
  s,
  title,
  label,
  u,
  v,
  p: { ...vicWalk.sample(s), turn },
}))
const palWalk = itinerary(victoria, palais)
const palStops = [
  [0, 'Square-Victoria–OACI', 'Métro', 168, 698],
  [24.4, 'Sortie A · Saint-Antoine', 'Sortie A', 198, 762],
  [33, 'Centre rail', 'Ramp', 221, 691],
  [51.9, 'Frosted glass', 'Glass doors', 241, 751],
  [81.6, 'Blue gallery', 'Blue glass', 258, 689],
  [103.3, 'Rotunda · Rayons', 'Rotunda', 291, 760, 0.49],
  [133.6, 'East gallery', 'East gallery', 314, 688],
  [159.8, 'Skylight', 'Skylight', 345, 756],
  [187.6, 'Public hall', 'CDP Capital', 378, 685],
  [237.6, 'Cross passage', 'Junction', 398, 757, 0.28],
  [249.6, 'Stone steps', 'Steps', 430, 686],
  [264.6, 'Yellow passage', 'Yellow passage', 442, 770],
  [282.6, 'Escalators', 'Escalators', 484, 739],
  [301.3, 'Level 1', 'Level 1', 493, 687, 0.48],
  [palWalk.length, 'Hall Place Riopelle', 'Hall Riopelle', 449, 626],
].map(([s, title, label, u, v, turn = 0]) => ({
  s,
  title,
  label,
  u,
  v,
  p: { ...palWalk.sample(s), turn },
}))
const armesWalk = itinerary(palais, armes)
const armesStops = [
  [0, 'Hall Place Riopelle', 'Hall Riopelle', 452, 716],
  [20, 'Galeries du Palais', 'Galeries', 452, 635],
  [32.4, 'Café Van Houtte', 'Café', 481, 693, -0.65],
  [47, 'Jardin Nature légère', 'Nature légère', 494, 631, 0.68],
  [70, 'Viger windows', 'Viger', 519, 693, 0.57],
  [93, 'Cross passage', 'Crossing', 540, 636],
  [111, 'Billetterie', 'Tickets', 560, 697, 0.687],
  [130, 'Passage du Palais', 'Passage', 577, 631],
  [149, 'Retail gallery', 'Shops', 597, 691, -0.57],
  [166, 'Pendant lights', 'Lights', 608, 626, 0.61],
  [179, 'Glass doors', 'Doors', 620, 706],
  [196, 'Saint-François-Xavier', 'Turn', 646, 689],
  [209, 'Place-d’Armes · landing', 'Junction', 633, 615, -0.57],
  [218, 'Station stairs', 'Stairs', 662, 603],
  [armesWalk.length, 'Public mezzanine', 'Métro', 685, 666],
].map(([s, title, label, u, v, turn = 0]) => ({
  s,
  title,
  label,
  u,
  v,
  p: { ...armesWalk.sample(s), turn },
}))
const streetWalk = itinerary(atrium, chinatown)
const streetStops = [
  [0, 'Guy-Favreau · atrium', 'Atrium', 655, 430, 0],
  [26, 'Indoor trees and benches', 'Trees', 602, 449, -0.2],
  [itinerary(atrium, fork).length, 'Café · turn east', 'Turn', 602, 489, 0],
  [62, 'Unit 015 · angled storefront', '015', 642, 511, -0.43],
  [88, 'Between the columns', 'Passage', 658, 453, 0],
  [116, 'Saint-Urbain corridor', 'Hall', 682, 509, 0],
  [137, 'Glass vestibule ahead', 'Doors', 692, 456, 0],
  [itinerary(atrium, door).length, '1100 Saint-Urbain', 'Exit', 723, 444, 0],
  [165, 'CIBC · sidewalk', 'CIBC', 691, 522, -0.34],
  [185, 'Crossing', 'Crossing', 719, 540, 0],
  [201, 'Relief wall and benches', 'Plaza', 751, 474, 0.27],
  [214, 'Pâtisserie Harmonie', 'Harmonie', 756, 536, 0.44],
  [229, 'Tea shops', 'Tea', 778, 479, -0.31],
  [245, 'Restaurant Jade', 'Jade', 789, 535, 0.37],
  [263, 'Awning and candy shops', 'Shops', 813, 473, -0.38],
  [streetWalk.length, 'Clark · parc Sun-Yat-Sen', 'Clark', 824, 524, 0],
].map(([s, title, label, u, v, turn]) => ({
  s,
  title,
  label,
  u,
  v,
  p: { ...streetWalk.sample(s), turn },
}))
function onStreet(p) {
  return (
    (p.x > 609 && p.x < 641 && p.z > 415 && p.z <= 487) ||
    (p.x >= 630 && p.x < 726 && p.z > 478 && p.z < 489) ||
    (p.x > 720 && p.x < 837 && p.z > 474 && p.z < 522)
  )
}
const desWalk = itinerary(atrium, plaza)
const inDes = (p) => p.z >= 207 && p.z <= 434 && p.x >= 587 && p.x <= 650
const desStops = [
  [0, 'Guy-Favreau · atrium', 'Atrium', 432, -668, 0],
  [22, 'North gallery · turn left', 'Gallery', 417, -589, 0],
  [41, 'Network map · double back', 'Turn', 391, -577, 0],
  [50, 'Escalators and stair', 'Down', 392, -669, 0],
  [60, 'Lower lettering wall', 'Lobby', 411, -652, 0],
  [72, 'Doors to René-Lévesque', 'Doors', 376, -598, 0],
  [101, 'Illuminated brick passage', 'Tunnel', 353, -663, 0],
  [129, 'Complexe Desjardins · entrance', 'Entrance', 334, -593, 0],
  [140, 'Pass left of the glass lift', 'Lift', 332, -669, 0],
  [153, 'Ascent to fountain level', 'Up', 306, -586, 0],
  [164, 'SAQ · keep right', 'SAQ', 304, -668, 0],
  [183, 'Shops and counters', 'Shops', 277, -600, 0],
  [199, 'Grande-Place · south balcony', 'Balcony', 270, -662, 0],
  [225, 'Fontaine · east rim', 'Fountain', 238, -585, 0],
  [desWalk.length, 'Grande-Place · look back', 'Square', 226, -666, 0],
].map(([s, title, label, u, v, turn]) => ({
  s,
  title,
  label,
  u,
  v,
  turn,
  p: { ...desWalk.sample(s), turn },
}))
const guyWalk = itinerary(armes, atrium)
function onGuy(p) {
  return p.z > 415 && p.z < 646 && p.x >= 609 && p.x <= 668 && (p.z > 494 || p.x < 641)
}
const guyStops = [
  [0, 'Public mezzanine', 'Métro', 645, -682, 0],
  [16.6, 'Place-d’Armes · turn right', 'Junction', 652, -613, 0],
  [28, 'Twin escalators', 'Climb', 613, -612, 0],
  [47.5, 'Passerelle · avenue Viger', 'Viger', 606, -676, -0.49],
  [62.5, 'West doors', 'Doors', 581, -616, 0.53],
  [76, 'Top of the stairs', 'Stairs', 575, -675, 0],
  [94, 'Curved brick landing', 'Turn', 547, -613, 0],
  [119, 'Passage Côté · light wells', 'Skylights', 539, -676, 0],
  [137, 'Orange sign', 'Sign', 509, -678, 0],
  [157, 'Les boutiques · lower lobby', 'Lobby', 479, -663, 0.02],
  [169, 'Escalators and centre stair', 'Ascent', 513, -597, 0],
  [181, 'Telephone wall · Centre dentaire', 'Phones', 484, -576, 0.58],
  [itinerary(armes, fork).length, 'Saint-Urbain junction', 'Junction', 463, -595, 0],
  [224, 'Benches and trees', 'Trees', 438, -657, -0.25],
  [guyWalk.length, 'Atrium · Tour Ouest and Tour Est', 'Atrium', 426, -592, 0],
].map(([s, title, label, u, v, turn]) => ({ s, title, label, u, v, p: { ...guyWalk.sample(s), turn } }))
let onGuyPlan
let onStreetPlan
let onArmesPlan, onPalaisPlan, onVictoriaPlan, onStationPlan, onBonaPlan, landmarks, current
function showDetail(show) {
  $('#mapDialog').classList.toggle('detail', show)
  $('#areaSwitch').textContent = show
    ? 'All routes · 2.3 km'
    : onGuyPlan
      ? onGuyPlan === 'des'
        ? 'Guy-Favreau to Desjardins'
        : 'Place-d’Armes to Guy-Favreau'
      : onStreetPlan
        ? 'Chinatown'
        : onArmesPlan
          ? 'Palais to Place-d’Armes'
          : onPalaisPlan
            ? 'OACI to Palais'
            : onVictoriaPlan
              ? 'Bonaventure to OACI'
              : onBonaPlan
                ? 'Gare to Bonaventure'
                : onStationPlan
                  ? 'PVM to Gare'
                  : 'Eaton to PVM'
  $('#mapDialog h2').textContent = show
    ? onGuyPlan
      ? onGuyPlan === 'des'
        ? 'Guy-Favreau to Desjardins'
        : 'Place-d’Armes to Guy-Favreau'
      : onStreetPlan
        ? 'Guy-Favreau to Chinatown'
        : onArmesPlan
          ? 'Palais des congrès to Place-d’Armes'
          : onPalaisPlan
            ? 'Square-Victoria–OACI to Palais des congrès'
            : onVictoriaPlan
              ? 'Bonaventure to Square-Victoria–OACI'
              : onBonaPlan
                ? 'Gare Centrale to Place Bonaventure'
                : onStationPlan
                  ? 'Place Ville Marie to Gare Centrale'
                  : 'Eaton to Place Ville Marie'
    : 'Walking routes'
  window.walkUI.translate($('#mapDialog .title'))
}
function buildDetail(jump) {
  for (const { label, url } of [
    { label: 'BGIS floor plan · p. 2', url: groundPlan },
    { label: 'Art Souterrain', url: streetRefs.plan },
    { label: 'Photos', url: streetRefs.photo },
    { label: 'Atrium', url: streetRefs.inside },
    { label: 'Sidewalk', url: streetRefs.summer + '202s' },
    { label: 'Shops', url: streetRefs.summer + '454s' },
    { label: 'Clark', url: streetRefs.summer + '529s' },
    { label: 'Return', url: streetTour },
    ...views,
  ]) {
    const link = document.createElement('a')
    link.textContent = label
    link.href = url
    link.target = '_blank'
    link.rel = 'noopener'
    const refs = $('#streetSources .refs')
    if (refs.childElementCount) refs.append(' · ')
    refs.append(link)
  }
  $('#areaSwitch').onclick = () => showDetail(!$('#mapDialog').classList.contains('detail'))
  $('#legSwitch').onchange = ({ target }) => {
    drawDetail(
      target.value === 'rail',
      target.value === 'bona',
      target.value === 'vic',
      target.value === 'pal',
      target.value === 'armes',
      target.value === 'street',
      target.value === 'des' ? 'des' : target.value === 'guy',
    )
    showDetail(true)
    updateMarkers(current.position, current.yaw)
  }
  $('#grid').addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-waypoint]')
    if (el)
      jump(
        landmarks[el.dataset.waypoint].p,
        onGuyPlan === 'des'
          ? 'des'
          : onGuyPlan
            ? 'guy'
            : onStreetPlan
              ? 'street'
              : onArmesPlan
                ? 'armes'
                : onPalaisPlan
                  ? 'pal'
                  : onVictoriaPlan
                    ? 'vic'
                    : onBonaPlan
                      ? 'bona'
                      : onStationPlan
                        ? 'rail'
                        : 'eaton',
      )
  })
  drawDetail(false, false, false, false, true)
  window.addEventListener('walklanguage', () => {
    // Reformat distances and the source legend for the currently selected leg.
    drawDetail(onStationPlan, onBonaPlan, onVictoriaPlan, onPalaisPlan, onArmesPlan, onStreetPlan, onGuyPlan, true)
    if (current) updateMarkers(current.position, current.yaw)
  })
}
function drawDetail(
  rail,
  bon = false,
  vic = false,
  pal = false,
  est = false,
  street = false,
  guy = false,
  force = false,
) {
  if (
    !force &&
    onStationPlan === rail &&
    onBonaPlan === bon &&
    onVictoriaPlan === vic &&
    onPalaisPlan === pal &&
    onGuyPlan === guy &&
    onStreetPlan === street &&
    onArmesPlan === est
  )
    return
  const des = guy === 'des'
  onGuyPlan = guy
  onStreetPlan = street
  onArmesPlan = est
  onPalaisPlan = pal
  onVictoriaPlan = vic
  onBonaPlan = bon
  onStationPlan = rail
  landmarks = des
    ? desStops
    : guy
      ? guyStops
      : street
        ? streetStops
        : est
          ? armesStops
          : pal
            ? palStops
            : vic
              ? vicStops
              : bon
                ? bonStops
                : rail
                  ? railStops
                  : eatonStops
  const detail = $('#detailMap'),
    localTrip = des
      ? desWalk
      : guy
        ? guyWalk
        : street
          ? streetWalk
          : est
            ? armesWalk
            : pal
              ? palWalk
              : vic
                ? vicWalk
                : bon
                  ? bonWalk
                  : rail
                    ? railWalk
                    : eatonWalk
  $('#legSwitch').value = des
    ? 'des'
    : guy
      ? 'guy'
      : street
        ? 'street'
        : est
          ? 'armes'
          : pal
            ? 'pal'
            : vic
              ? 'vic'
              : bon
                ? 'bona'
                : rail
                  ? 'rail'
                  : 'eaton'
  $('#desSources').hidden = !des
  $('#guySources').hidden = !guy || des
  $('#streetSources').hidden = !street
  $('#metres').nextElementSibling.hidden = street
  $('#armesSources').hidden = !est
  $('#palSources').hidden = !pal
  $('#vicSources').hidden = !vic
  $('#bonaSources').hidden = !bon
  $('#metres').textContent = translateLabel('Leg') + ' · ' + Math.round(localTrip.length) + ' m'
  $('#stationSources').hidden = !rail
  $('#eatonSources').hidden = guy || street || rail || bon || vic || pal || est
  $('#waypoints').replaceChildren()
  const here = (e) =>
    des
      ? e.id >= atrium.id && e.id < plaza.id
      : guy
        ? e.id >= armes.id - 3 && e.id < atrium.id
        : street
          ? (e.id >= fork.id && e.id < atrium.id) || ['exit', 'outside', 'street'].includes(e.kind)
          : est
            ? e.id >= palais.id && e.id < armes.id
            : pal
              ? (e.id >= vestibuleA.id && e.id < victoria.id) ||
                (e.id > victoria.id && e.id < palais.id && e.kind !== 'metro')
              : vic
                ? e.id >= bona.id && e.id < victoria.id
                : bon
                  ? e.kind === 'station' || (e.id >= gare.id && e.id < bona.id) || e.kind === 'galleryB'
                  : rail
                    ? e.id >= gallery.id && e.id < gare.id
                    : e.id < gallery.id
  const horizontal = vic || pal || est || street
  const poly = (ps) => (horizontal ? coordinates(ps) : ps.map((p) => p.z + ',' + -p.x).join(' '))
  let svg = des
    ? `<svg viewBox="196 -694 258 142" aria-label="Guy-Favreau to Complexe Desjardins">
<path fill="#c6dbcf" d="M198 -686H336V-563H198Z M383 -686H452V-563H383Z"/>
<path d="M357 -695L364 -550" stroke="#f7f5ed" stroke-width="19"/>
<text class="street" transform="translate(364 -612) rotate(87)">René-Lévesque</text>
<path d="M416 -640H446V-611H416Z" fill="#f9faf2"/>`
    : guy
      ? `<svg viewBox="399 -704 279 147" aria-label="Place-d’Armes to the Guy-Favreau atrium">
    <path fill="#c6dbcf" d="M404 -696H501V-588H404Z M516 -695H601V-598H516Z M619 -692H675V-595H619Z"/>
    <path d="M602 -710L618 -550 M505 -710L521 -550" stroke="#faf8ef" stroke-width="10"/>
    <path d="M483.4 -695L${aisleZ(625)} -625H445" stroke="#f9faf2" stroke-width="6.8" fill="none"/>
    <text class="street" transform="translate(484 -689)">St-Urbain</text>
    <text class="street" transform="translate(616 -588)">Palais</text>
    <text class="street" transform="translate(556 -690)">Rue Côté</text>`
      : street
        ? `<svg viewBox="586 406 282 151" aria-label="Atrium to Chinatown via 1100 Saint-Urbain">
<path fill="#c6dbcf" d="M590 411H730V508L590 524Z M742 411H825L826 497 743 506Z M838 411H865V492L840 495Z M590 535L730 518L731 552H590Z M744 516L827 506V552H745Z M840 504L865 501V552H840Z"/>
<path fill="#b0cbb0" d="M742 484H751V504H742Z M840 474H863V493H840Z"/>
<path fill="#f9faf2" d="M610 416H640V450H610Z"/>
<text class="street" transform="translate(736 444) rotate(89)">Saint-Urbain</text>
<text class="street" transform="translate(790 435) rotate(-6)">De La Gauchetière</text>`
        : est
          ? `<svg viewBox="420 583 286 146" aria-label="Hall Place Riopelle to Place-d’Armes, 231 metres">
<path fill="#c6dbcf" d="M435 652L543 637L706 622V711H435Z"/>
<path stroke="#fbf9f2" fill="none" stroke-width="11" d="M421 647L540 627L712 609"/>
<path fill="#d6d2bf" d="M639 634H652V612H639Z"/>
<text class="street" transform="translate(552 628) rotate(-6)">Viger Ouest</text>`
          : pal
            ? `<svg viewBox="140 601 390 197" aria-label="Square-Victoria–OACI to Hall Place Riopelle, 318 metres">
    <path fill="#c6dbcf" d="M179 682L211 679L218 780L184 782Z M231 680L283 675L286 773L237 779Z M297 672L355 666L357 773L300 775Z M424 652L530 641V757L427 764Z"/>
    <path fill="#b8d3be" d="M370 663L407 659L410 766L373 769Z"/>
    <path fill="none" d="M140 682L529 637 M140 795L530 766" stroke="#faf8ef" stroke-width="12"/>
    <path fill="none" d="M217 671L225 782M290 663L291 784M362 657L365 779M415 648L418 774" stroke="#faf8ef" stroke-width="7.8"/>
    <text class="street" transform="translate(273 668) rotate(-6.55)">Viger</text>
    <text class="street" transform="translate(282 786) rotate(-4.25)">Saint-Antoine</text>
    <path d="M184 708V735 M205 731V747H200" stroke="#faf8ef" stroke-width="5" fill="none"/>
    `
            : vic
              ? '<svg viewBox="-124 603 359 201" aria-label="Place Bonaventure to Square-Victoria–OACI"><path fill="#c6dbcf" d="M-124 622H-51V758H-124Z M-14 648H165V783H-14Z M176 629H215V774H162Z"/><path d="M3 600L-51 806" stroke-width="15" stroke="#f7f5ed"/><text class="street" transform="translate(-4 625) rotate(104.6)">Robert-Bourassa</text>'
              : bon
                ? '<svg viewBox="440 43 310 225" aria-label="Gare Centrale to Place Bonaventure, 340 metres"><path fill="#c6dbcf" d="M451 49H521V213H451Z M535 129H607V223H535Z M611 54H739V247H611Z"/><path d="M527 0V267" stroke="#f7f5ed" stroke-width="10"/><text class="street" transform="translate(529 68) rotate(90)">De La Gauchetière</text>'
                : rail
                  ? '<svg viewBox="239 52 302 196" aria-label="Place Ville Marie to Gare Centrale, approximately 329 metres"><path fill="#c6dbcf" d="M260 64H397V220H260Z M427 64H526V220H427Z"/><path d="M412 0V260" stroke="#f7f5ed" stroke-width="18"/><text class="street" transform="translate(414 72) rotate(90)">René-Lévesque</text>'
                  : '<svg viewBox="41 15 308 170" aria-label="Centre Eaton to the Galerie PVM, approximately 265 metres"><path fill="#c6dbcf" d="M56 62H158V148H56Z M185 51H235V156H185Z M264 23H337V166H264Z"/><path d="M172 0V190 M249 0V190" stroke="#f7f5ed" stroke-width="10"/>'
  if (!rail && !bon && !horizontal && !guy)
    for (const [x, s] of [
      [174, 'Ste-Catherine'],
      [251, 'Cathcart'],
    ])
      svg += '<text class="street" transform="translate(' + x + ' 29) rotate(90)">' + s + '</text>'
  for (const { e, poly: shape } of cells)
    if (here(e) || (vic && e.a === victoria) || (est && e.kind === 'riopelle'))
      svg += '<polygon points="' + poly(shape) + '" fill="#f9faf2" stroke="#f9faf2" stroke-width=".65"/>'
  if (rail || bon)
    for (const q of staircases)
      svg +=
        '<rect x="' +
        (q.z - q.rz) +
        '" y="' +
        (-q.x - q.rx) +
        '" width="' +
        2 * q.rz +
        '" height="' +
        2 * q.rx +
        '" fill="#91ada2"/>'
  if (!rail && !bon && !horizontal && !guy)
    for (const { x, z, rx, rz } of fixtures)
      svg +=
        '<rect x="' +
        (z - rz) +
        '" y="' +
        (-x - rx) +
        '" width="' +
        rz * 2 +
        '" height="' +
        rx * 2 +
        '" fill="#91ada2"/>'
  if (!rail && !bon && !horizontal && !guy)
    for (const p of arcadePosts)
      svg += '<circle cx="' + p.z + '" cy="' + -p.x + '" r=".75" fill="#48685a"/>'
  for (const e of edges)
    if (here(e) && e.rise)
      svg +=
        '<g transform="translate(' +
        (horizontal ? e.a.x + e.b.x : e.a.z + e.b.z) / 2 +
        ' ' +
        (horizontal ? e.a.z + e.b.z : -(e.a.x + e.b.x)) / 2 +
        ') rotate(' +
        ((horizontal ? 90 : 0) + (Math.atan2(-e.ux, e.uz) * 180) / Math.PI) +
        ')"><path d="M-2 -4V4M0 -4V4M2 -4V4" stroke-width="1.3" stroke="#648c7c"/></g>'
  if (pal)
    svg +=
      '<circle cx="' +
      rayons.x +
      '" cy="' +
      rayons.z +
      '" r="1.47" fill="#326bab"/><path d="M438 660V698" stroke="#cb647a" stroke-width="1.6"/>'
  if (est) {
    for (const tree of pinkTrees)
      svg += '<circle cx="' + tree.x + '" cy="' + tree.z + '" r=".75" fill="#de5881"/>'
    svg +=
      '<path d="M438 660V698 M550 653H572 M629 650V656M629 660V665 M667 632V636M667 643V647" stroke="#688679" stroke-width="1.18"/>'
  }
  if (street) {
    svg +=
      '<polygon points="' +
      coordinates(unit015) +
      '" fill="#b78259" stroke="#61472f" stroke-width=".38"/>'
    for (const { x, z } of galleryPillars)
      svg += '<circle cx="' + x + '" cy="' + z + '" r=".65" fill="#4d5750"/>'
    svg +=
      '<path d="M715.57 481V486 M719.7 481V486" stroke="#687e7a" stroke-width=".74"/><circle cx="627" cy="465" r="1.8" fill="#608863"/><circle cx="627" cy="455" r="1.8" fill="#608863"/>'
    for (let [u, v] of alleyTrees) {
      const { x, z } = streetPoint(u, v)
      svg += '<circle fill="#508277" cx="' + x + '" cy="' + z + '" r="1.36"/>'
    }
    svg +=
      '<path stroke="#84948b" stroke-width=".55" d="M731 509V515 M733 509V515 M735 509V515 M737 509V515 M739 509V515 M741 509V515"/>'
  }
  if (des)
    svg +=
      '<rect x="319.66" y="-631.62" width="2.68" height="2.24" fill="#425355"/><circle cx="241.3" cy="-617.6" r="5.71" fill="#609b9f"/><path d="M244 -596L255 -604M226 -632L238 -640M297 -629H287" stroke-width="4.7" stroke="#9dbcb1"/>'
  else if (guy)
    svg +=
      '<path fill="#f9faf2" d="M416 -640H450V-611H416Z"/><circle cx="465" cy="-627" r="1.74" fill="#668761"/><circle cx="455.75" cy="-627" r="1.74" fill="#668761"/>'
  const { metres, runs } = alignment(localTrip)
  const key = $('#alignment')
  key.replaceChildren()
  for (const [src, label] of [
    ['Plan', 'Plan'],
    ['Footage', 'Views'],
    ['Reconstructed', 'Inferred'],
  ]) {
    if (!metres[src]) continue
    const item = document.createElement('span')
    item.dataset.source = src
    item.textContent = translateLabel(label) + ' · ' + decimal(metres[src], 1) + ' m'
    key.append(item)
  }
  // Use the same runs for the legend and the path. Keep a single dash
  // pattern across consecutive edges with the same source.
  for (const { points, source } of runs) {
    svg +=
      '<polyline points="' +
      poly(points) +
      '" fill="none" stroke="' +
      (source === 'Footage' ? '#4169a1' : '#146c62') +
      '" stroke-width="1.9" stroke-linejoin="round" ' +
      (source === 'Reconstructed' ? 'stroke-dasharray="1.6 1.35"' : '') +
      '/>'
  }
  for (const [id, { s, p: position, u, v, label, title }] of landmarks.entries()) {
    const button = document.createElement('button')
    button.dataset.waypoint = id
    button.innerHTML = '<span>' + (id + 1) + '</span>' + title + '<small>' + Math.round(s) + ' m</small>'
    $('#waypoints').append(button)
    const p = horizontal ? { x: -position.z, z: position.x } : position
    const end = v + (v < -p.x ? 4 : -5)
    svg +=
      '<g data-waypoint="' +
      id +
      '"><path d="M' +
      p.z +
      ' ' +
      -p.x +
      'L' +
      u +
      ' ' +
      end +
      '" stroke="#478377" stroke-width=".5"/><circle cx="' +
      p.z +
      '" cy="' +
      -p.x +
      '" r="' +
      (des ? 3.56 : guy ? 3.84 : street ? 3.58 : est && id >= 11 ? 3.45 : 4.1) +
      '" fill="#143f39" stroke="white" stroke-width=".45"/><text class="number" x="' +
      p.z +
      '" y="' +
      (1.45 - p.x) +
      '">' +
      (id + 1) +
      '</text><text class="label" x="' +
      u +
      '" y="' +
      (v + 1) +
      '">' +
      label +
      '</text></g>'
  }
  detail.innerHTML =
    svg +
    '<g id="cursor" pointer-events="none"><circle r="7" fill="#ec7c2a66"/><circle r="3.3" stroke="white" stroke-width=".7" fill="#ee7728"/><path d="M0 -10L3 -5 0 -6-3 -5Z" fill="#da5b13"/></g><g transform="translate(' +
    (guy
      ? des
        ? '209 -672'
        : '418 -681'
      : street
        ? '851 460'
        : est
          ? '685 601'
          : pal
            ? '496 633'
            : horizontal
              ? '197 640'
              : bon
                ? '468 81'
                : rail
                  ? '252 81'
                  : '65 40') +
    ') rotate(' +
    (horizontal ? 55.4 : -34.6) +
    ')"><path fill="#173d31" d="M0 -7L2 2 0 1 -2 2Z"/><text y="-10">N</text></g><path d="M' +
    (guy
      ? des
        ? '416 -572'
        : '629 -574'
      : street
        ? '826 538'
        : est
          ? '662 709'
          : pal
            ? '476 773'
            : horizontal
              ? '169 783'
              : bon
                ? '462 246'
                : rail
                  ? '259 221'
                  : '64 164') +
    'v2h25v-2" fill="none" stroke="#193b31" stroke-width=".8"/><text x="' +
    (guy
      ? des
        ? 428.5
        : 641.5
      : street
        ? 838.5
        : est
          ? 674
          : pal
            ? 488
            : horizontal
              ? 181
              : bon
                ? 474
                : rail
                  ? 271
                  : 76) +
    '" y="' +
    (guy
      ? des
        ? -562
        : -565
      : street
        ? 547
        : est
          ? 720
          : pal
            ? 785
            : horizontal
              ? 793
              : bon
                ? 256
                : rail
                  ? 231
                  : 174) +
    '">25 m</text></svg>'
  window.walkUI.translate(detail)
  window.walkUI.translate($('#waypoints'))
}
