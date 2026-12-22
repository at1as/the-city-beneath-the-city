import { areas, cards, clock, zones, gates, gateClosed } from './route.js'
import { prints } from './art.js'

const paths = {
  metro:
    '<circle cx="12" cy="12" r="10.6"/><path d="M10.6 2v8H5l7 8 7-8h-5.6V2" stroke="none" fill="currentColor"/>',
  snow: '<path d="M12 1v22M2.5 6.5l19 11M2.5 17.5l19-11M9 3l3 3 3-3m-6 18 3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6"/>',
  full: '<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',
  small: '<path d="M9 3v6H3M21 9h-6V3M15 21v-6h6M3 15h6v6"/>',
  map: '<path d="m2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2ZM8 3v15m8-12v15"/>',
  card: '<rect x="2" y="4" width="20" height="16" rx="1.5"/><circle cx="8" cy="10" r="2"/><path d="m3 18 6-5 4 3 3-4 6 5"/>',
  arrow: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m16.6 7.4-3 6.2-6.2 3 3-6.2Z"/>',
  key: '<rect x="1" y="5" width="22" height="14" rx="2"/><path d="M5 9h.1M9 9h.1M13 9h.1M17 9h1M5 12h.1M9 12h.1M13 12h.1M17 12h1M8 15h8"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  train:
    '<rect x="5" y="2" width="14" height="17" rx="3"/><path d="M5 6h14M5 12h14m-7-6v6M6 22l3-3m9 3-3-3M8 15h1m6 0h1"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  play: '<path d="M6 4v16l14-8Z" fill="currentColor" stroke="none"/>',
}
const svg = (name) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  paths[name] +
  '</svg>'
const btn = (id, text, cls = '', title = '') =>
  '<button data-action="' +
  id +
  '" class="' +
  cls +
  '" ' +
  (title ? 'aria-label="' + title + '" title="' + title + '"' : '') +
  '>' +
  text +
  '</button>'
const icon = (id, name, title) => btn(id, svg(name), 'icon', title)
const $ = (id) => document.getElementById(id)
const num = (n) => String(n).padStart(2, '0')
const stamp = () => '<div class="mark">' + svg('metro') + '<span>MONTRÉAL</span><i></i>RÉSO</div>'
function direction(s, i, closed) {
  const { x, z } = s.p
  if (i === 0)
    return z > -17
      ? 'Take the stairs or escalator to Centre Eaton'
      : 'Walk through the gates toward Centre Eaton'
  if (i === 1) {
    if (z > -36) return 'Go down to the tunnel level'
    if (z < -68) return 'Go up to Place Ville Marie'
    if (closed)
      return z < -54
        ? 'Return to the mall and follow Ascenseurs'
        : 'Follow Ascenseurs to the lift on your left'
    return 'Continue past the kiosk to Place Ville Marie'
  }
  if (i === 2) {
    if (z > -95)
      return x < -4
        ? 'Continue into the shopping gallery'
        : x < 4
          ? 'Turn right at the shops toward Gare Centrale'
          : 'Turn left at the end of the gallery'
    if (z > -112)
      return x < 24
        ? 'Le Cathcart  ·  Return to the gallery for trains'
        : 'Pass Le Cathcart and turn left'
    if (z > -120)
      return x > 5 ? 'Take the next right toward Gare Centrale' : 'Follow the passage to Gare Centrale'
    return 'Turn right when you reach the train hall'
  }
  return s.free ? 'Explore the hall and the boarding stairs' : 'Check the board for Toronto, then board'
}
function menu() {
  return `<section class="title">
    <h1>THE CITY<br><em>BENEATH</em><br>THE CITY</h1>
    <p>A blizzard hits Montréal. Take the underground passages to Gare Centrale and catch the <b>21:00</b> train to Toronto.</p>
    <div class="choices">${btn('start', 'Start journey' + svg('arrow'), 'primary')}${btn('free', svg('compass') + 'Free roam', 'secondary')}</div>
  </section>
  <footer>
    ${btn('help', svg('key') + 'Controls', 'text')}
    ${btn('map', svg('map') + 'Route map', 'text')}
    <span class="place">${svg('pin')} McGill <span>·</span> 20:52</span>
  </footer>`
}
function status(s) {
  return `<aside class="status">
    <div class="location">${svg('metro')}<span id="station"></span></div>
    <div id="mission"></div>
    ${s.free ? btn('tour', svg(s.tour === null ? 'play' : 'pause') + '<span id="tour-label"></span><kbd>G</kbd>', 'tour') : ''}
  </aside>
  <div id="cross"></div>
  <div id="context"></div>
  <div id="toast" role="status"></div>
  <div class="guide" id="guide"><span><kbd>W A S D</kbd> Walk</span><span><kbd>↔</kbd> Turn</span><span>Drag to look</span><span><kbd>Shift</kbd> Run</span><span><kbd>E</kbd> Interact</span><span><kbd>H</kbd> Hide HUD</span></div>
  <div class="hudfoot">${btn('map', svg('map') + 'Map <kbd>M</kbd>', 'hudbtn')}${btn('album', svg('card') + '<span id="count"></span>', 'hudbtn', 'Postcards')}</div>
  <div id="stick"><div></div></div>
  <span id="swipe">Drag to look</span>`
}
function header(s, muted) {
  return `<header>${s.mode === 'home' ? stamp() : ''}
    <div class="tools">
    ${s.mode === 'home' ? '<span class="weather">' + svg('snow') + '−18°C</span>' : '<div id="time"></div>'}
    ${icon('sound', muted ? 'mute' : 'sound', muted ? 'Turn sound on' : 'Mute sound')}
    ${document.fullscreenEnabled ? icon('full', document.fullscreenElement ? 'small' : 'full', 'Toggle fullscreen') : ''}
    ${s.mode === 'play' ? icon('pause', 'pause', 'Pause') : ''}
    </div></header>`
}
function map(s) {
  const px = (x) => 232 + x * 2.35,
    pz = (z) => 26 + (z + 157) * 2.35
  const rects = areas
    .map(
      ([x, r, z, b]) =>
        `<rect x="${px(x)}" y="${pz(z)}" width="${(r - x) * 2.35}" height="${(b - z) * 2.35}"/>`,
    )
    .join('')
  const closed = gateClosed(s.time, s.free)
  const labels = [
    ['Gare Centrale', 205, 55, 'end'],
    ['Place Ville Marie', 160, 179, 'end'],
    ['Centre Eaton', 162, 289, 'end'],
    ['McGill', 199, 420, 'end'],
  ]
  const x = px(s.p.x),
    z = pz(s.p.z)
  return `<div class="mapwrap">
  <svg class="atlas" viewBox="0 0 485 485" aria-label="Map from McGill at the bottom to Gare Centrale at top right, with two paths through the mall.">
    <defs><pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#203430" stroke-width=".08"/></pattern></defs>
    <rect width="485" height="485" fill="url(#grid)"/>
    <g fill="#a6beb3" stroke="#526b60" stroke-width="2.6">${rects}</g>
    <g fill="#a6beb3">${rects}</g>
    <g fill="none" stroke="#246f5a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      <path d="M226 416V343H235V275H232M232 182H298V122H232V62H310"/>
      <path d="M232 275V182" stroke="${closed ? '#c84622' : '#246f5a'}" stroke-dasharray="${closed ? '3 6' : 'none'}"/>
      <path d="M232 275H181V181H232" stroke="#216092" stroke-dasharray="3 6"/>
    </g>
    <g fill="#233330">
    ${labels.map(([name, x, y, a]) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="18" font-weight="700">${name}</text>`).join('')}
    <text x="139" y="234" font-weight="700" fill="#216092" font-size="16">Lift</text>
    <text x="286" y="233" fill="${closed ? '#c84622' : '#246f5a'}" font-weight="700" font-size="15">${closed ? 'Passage closed' : s.free ? 'Direct passage' : 'Closes 20:55'}</text>
    <path d="M241 228H276" stroke="#555a57"/>
    <text x="325" y="157" font-weight="600" font-size="15">Le Cathcart</text>
    <path d="M276 152L318 152" stroke="#555a57"/>
    <text x="450" y="450" font-size="13" text-anchor="end" fill="#536560">Schematic route</text></g>
    ${gates.map((g, i) => `<rect x="${px(g) - 5}" y="42" width="10" height="12" fill="#233330"/><text x="${px(g)}" y="38" font-size="10" font-weight="700" text-anchor="middle">${12 + 2 * i}</text>`).join('')}
    ${cards.map(({ x, z }, i) => `<path transform="translate(${px(x)},${pz(z)})" d="M0-6 6 0 0 6-6 0Z" stroke="#fff6df" stroke-width="1.7" fill="${s.found.has(i) ? '#396951' : '#c58b10'}"/>`).join('')}
    <g transform="translate(${x},${z}) rotate(${(-s.p.yaw * 180) / Math.PI})"><circle r="12" fill="#fff7e4"/><path d="M0-12 8 8 0 4-8 8Z" fill="#ef5219" stroke="#a3370e" stroke-width="1"/></g>
  </svg></div><div class="legend"><span>▲ You</span><span><b style="color:#ba850b">◆</b> Postcard</span><span>┄ Lift</span></div>`
}
const history = [
  [
    'At the real McGill station, five stained-glass panels tell the story of 19th-century Montréal in more than 1,200 pieces of glass.',
    'https://archive.nt2.uqam.ca/plepuc/en/artwork/la-vie-montr-al-au-xixe-si-cle/index.html',
    'UQAM',
  ],
  [
    'Les Terrasses opened on Sainte-Catherine Street in 1976. The mall became part of Centre Eaton in 1990.',
    'https://chronomontreal.uqam.ca/chronologie/1816-les-terrasses',
    'Chronologie de Montréal',
  ],
  [
    'Place Ville Marie rises over the railway tracks leading to Gare Centrale. Its cross-shaped tower opened in 1962.',
    'https://nck.ca/realisations/place-ville-marie-1-pvm-tour-principale/',
    'NCK',
  ],
  [
    'Gare Centrale opened in 1943. Look up in the real concourse and you’ll find a frieze of Canadians at work and at play.',
    'https://www.mtl.org/en/what-to-do/city/central-station',
    'Tourisme Montréal',
  ],
]
function modal(s) {
  const close = icon('back', 'close', 'Close')
  const shell = (name, inside, cls = '', dismiss = true) =>
    `<div class="veil"><article role="dialog" aria-label="${name}" class="${cls}">${dismiss ? close : ''}<h2>${name}</h2>${inside}</article></div>`
  if (s.screen === 'map') return shell('Route map', map(s), 'paper')
  if (s.screen === 'help')
    return shell(
      'Controls',
      `
    <div class="keys">${[
      ['Walk', 'W A S D  /  ↑ ↓'],
      ['Look around', 'Drag or ← →'],
      ['Capture mouse', 'Click scene'],
      ['Run', 'Hold Shift'],
      ['Interact', 'E  /  Space'],
      ['Route map', 'M'],
      ['Postcards', 'C'],
      ['Guided walk in Free roam', 'G'],
      ['Hide or show HUD', 'H'],
      ['Pause', 'Esc  /  P'],
    ]
      .map(([a, b]) => '<div>' + a + '<strong>' + b + '</strong></div>')
      .join('')}</div>
    <p>On a touch screen, use the left stick to walk, drag on the right to look and tap prompts to interact.</p>
    <p>You have two minutes to catch the Toronto train. Follow the French signs. The direct passage closes at 20:55. Maps and postcards pause the clock.</p>`,
    )
  if (s.screen === 'album')
    return shell(
      'Postcards',
      `<p>Find a gold diamond in each district. Your collection stays on this device.</p><div class="shelf">${zones.map((name, i) => btn('card' + i, (s.found.has(i) ? '<img alt="" src="' + prints[i].toDataURL() + '">' : '<div class="missing">' + num(i + 1) + '</div>') + name, 'print')).join('')}</div>`,
    )
  if (s.screen === 'card')
    return shell(
      cards[s.card].name,
      `<div class="printview"><img alt="${zones[s.card]}" src="${prints[s.card].toDataURL()}"></div><div class="caption">${zones[s.card]} &nbsp; / &nbsp; ${num(s.card + 1)} OF 04</div><p class="fact">${history[s.card][0]} <a href="${history[s.card][1]}" target="_blank" rel="noopener noreferrer">${history[s.card][2]} ↗</a></p>`,
      'paper',
    )
  if (s.screen === 'pause')
    return shell(
      'Paused',
      `<div class="stack">${btn('back', 'Resume' + svg('play'), 'primary')}${btn('map', 'Route map' + svg('map'), 'secondary')}${btn('help', 'Controls' + svg('key'), 'secondary')}${btn('album', 'Postcards' + svg('card'), 'secondary')}${btn('home', 'Title screen', 'text')}</div>`,
    )
  if (s.screen === 'finish') {
    const summary = s.won
      ? 'You boarded the Toronto train at ' + clock(s.time) + '.'
      : 'The Toronto train left Gare Centrale at 21:00.'
    return shell(
      s.won ? 'All aboard' : 'Train missed',
      `<p>${summary}</p>
    <div class="keys"><div>Journey<strong>${num(Math.floor(s.time / 60))}:${num(Math.floor(s.time) % 60)}</strong></div><div>Distance<strong>${Math.round(s.distance)} m</strong></div><div>Collection<strong>${s.found.size} / 4</strong></div>${s.best ? '<div>Best time<strong>' + s.best.toFixed(1) + ' s</strong></div>' : ''}</div>
    <div class="stack">${btn('start', s.won ? 'Play again' : 'Try again', 'primary')}${btn('free', 'Free roam', 'secondary')}${btn('home', 'Title screen', 'text')}</div>`,
      '',
      false,
    )
  }
  return ''
}
export function ui(s, muted) {
  const home = s.mode === 'home'
  document.body.dataset.mode = s.mode
  document.body.dataset.screen = s.screen || 'none'
  $('interface').innerHTML =
    '<div class="under" ' +
    (s.screen ? 'inert' : '') +
    '>' +
    header(s, muted) +
    (home ? menu() : status(s)) +
    '</div>' +
    modal(s)
  if (s.screen) {
    for (const el of document.querySelectorAll('.print:has(.missing)')) el.disabled = true
    document.querySelector('article button:not(:disabled)')?.focus({ preventScroll: true })
  }
}
export function updateUI(s, area, near, toast) {
  if (!$('station')) return
  const set = (id, text) => {
    if ($(id).textContent !== text) $(id).textContent = text
  }
  set('station', zones[area])
  const closed = gateClosed(s.time, s.free)
  set('mission', direction(s, area, closed))
  if (s.free) {
    const label = s.tour === null ? (s.distance > 4 ? 'Tour from McGill' : 'Guided walk') : 'Stop walk'
    const button = $('tour-label').parentElement
    if ($('tour-label').textContent !== label) {
      button.querySelector('svg').outerHTML = svg(s.tour === null ? 'play' : 'pause')
      set('tour-label', label)
    }
  }
  set('time', s.free ? 'FREE ROAM' : clock(s.time) + ' / 21:00')
  $('time').classList.toggle('late', !s.free && s.time > 90)
  set('count', s.found.size + ' / 4')
  const message = near?.text || ''
  if ($('context').dataset.hint !== message) {
    $('context').dataset.hint = message
    $('context').innerHTML = message
      ? near.type === 'closed'
        ? '<span>' + message + '</span>'
        : btn('action', '<kbd>E</kbd>' + message, 'prompt')
      : ''
  }
  $('guide').hidden = s.tour !== null || s.distance > 12 || !!near
  $('swipe').hidden = s.distance > 6 || !!near
  set('toast', toast)
}
