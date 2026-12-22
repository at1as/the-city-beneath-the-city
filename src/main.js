import { guideWalk } from './tour.js'
import './style.css'
import { setupRenderer } from './engine.js'
import { world } from './world.js'
import {
  height,
  move,
  area,
  gateClosed,
  duration,
  nearby,
  spawn,
  liftEnds,
  zones,
  escalator,
  shutterZ,
} from './route.js'
import { ui, updateUI } from './interface.js'
import { audio } from './sound.js'

const canvas = document.getElementById('view')
function read(key, otherwise) {
  try {
    return JSON.parse(localStorage.getItem('reso.' + key)) ?? otherwise
  } catch {
    return otherwise
  }
}
function save(key, data) {
  try {
    localStorage.setItem('reso.' + key, JSON.stringify(data))
  } catch {}
}
const game = {
  mode: 'home',
  screen: '',
  free: false,
  found: new Set(read('postcards', [])),
  best: read('best', null),
  time: 0,
  p: { ...spawn },
  distance: 0,
  card: 0,
  track: 1,
  tour: null,
}
const held = new Set(),
  stack = []
const clamp = (n, l, h) => Math.min(h, Math.max(l, n))
let r,
  w,
  last = performance.now(),
  t = 0,
  step = 0,
  liftEnd = 0,
  liftTarget = 0,
  notice = '',
  expiry = 0,
  region = 0,
  view = null,
  stick = null,
  moveX = 0,
  moveY = 0,
  quality = 1,
  samples = 0,
  total = 0,
  lookUntil = 0,
  noticeZone = -1
const playing = () => game.mode === 'play' && !game.screen
const closed = () => gateClosed(game.time, game.free)
const proximity = () => {
  const item = nearby(game.p, game.found, closed())
  if (item?.type === 'gate' && game.free) item.text = 'Inspect track ' + (12 + item.index * 2)
  return item
}
function note(str, seconds = 3) {
  notice = str
  expiry = t + seconds
}
function reset() {
  held.clear()
  view = stick = null
  moveX = moveY = 0
  const dot = document.querySelector('#stick div')
  if (dot) dot.style.transform = ''
}
function renderUI() {
  ui(game, audio.muted)
  if (game.mode === 'play') updateUI(game, region, proximity(), t < expiry ? notice : '')
  if (game.screen && document.pointerLockElement) document.exitPointerLock()
  audio.level(game.screen ? 0.36 : game.mode === 'home' ? 0.23 : 1)
  reset()
}
function open(name) {
  stack.push(game.screen)
  game.screen = name
  renderUI()
}
function back() {
  if (game.screen === 'lift' || game.screen === 'finish') return
  game.screen = stack.pop() || ''
  renderUI()
}
function begin(mode) {
  const free = mode === 'free'
  Object.assign(game, {
    mode: mode === 'home' ? 'home' : 'play',
    screen: '',
    p: { ...spawn },
    time: 0,
    distance: 0,
    free,
    won: false,
    tour: null,
    track: Math.floor(Math.random() * 3),
  })
  region = 0
  document.body.classList.remove('immersive')
  step = expiry = 0
  noticeZone = -1
  stack.length = 0
  w.departures(game.track)
  w.setClosed(false)
  audio.start()
  audio.zone(0)
  if (mode !== 'home') audio.chime([392, 523, 659])
  last = performance.now()
  renderUI()
}
function toggleTour() {
  if (!game.free || !playing()) return
  if (game.tour === null) {
    Object.assign(game.p, spawn)
    game.tour = 0
    region = 0
    lookUntil = 0
    step = 0
    game.distance = 0
    note('Drag to look around. Move to take over.', 3)
  } else game.tour = null
  renderUI()
}
function finish(won) {
  game.won = won
  if (won && (!game.best || game.best > game.time)) {
    game.best = game.time
    save('best', game.best)
  }
  audio.chime(won ? [392, 523, 659, 784, 1046] : [440, 349, 261])
  open('finish')
}
function use() {
  if (!playing()) return
  const what = proximity()
  if (!what) {
    note('Move closer to a postcard, lift or boarding gate.', 2.4)
    return
  }
  const i = what.index
  if (what.type === 'lift') game.tour = null
  if (what.type === 'card') {
    game.found.add(i)
    save('postcards', [...game.found])
    game.card = i
    audio.chime([690, 930, 1380])
    open('card')
  } else if (what.type === 'lift') {
    audio.chime([392, 587])
    liftEnd = t + 1.05
    liftTarget = 1 - i
    game.screen = 'lift'
    renderUI()
  } else if (what.type === 'gate') {
    if (game.free) {
      note(['Toronto', 'Québec', 'Ottawa'][(i - game.track + 3) % 3] + ' · Track ' + (12 + i * 2))
      return
    }
    if (i === game.track) finish(true)
    else {
      audio.chime([277, 220])
      note('Wrong train. Toronto departs from track ' + (12 + 2 * game.track) + '.')
    }
  }
}
document.addEventListener('click', (event) => {
  const button = event.target.closest('button')
  if (!button) {
    if (event.target.classList.contains('veil')) back()
    return
  }
  const a = button.dataset.action
  if (a === 'start' || a === 'free' || a === 'home') begin(a)
  else if (a === 'tour') toggleTour()
  else if (a === 'sound') {
    audio.toggle()
    renderUI()
  } else if (a === 'full') {
    const next = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    next.catch(() => note('Fullscreen unavailable'))
  } else if (a === 'back') back()
  else if (a === 'action') use()
  else if (a.startsWith('card')) {
    game.card = Number(a.slice(4))
    open('card')
  } else open(a)
})
document.addEventListener('fullscreenchange', renderUI)
document.addEventListener('keydown', (e) => {
  const k = e.code
  if (e.metaKey || e.ctrlKey || e.altKey || !w || game.screen === 'lift') return
  if (k === 'Enter' && e.target.tagName === 'BUTTON') return
  if (k === 'Space' && e.target.tagName === 'BUTTON' && !playing()) return
  if (k === 'Space' || k.startsWith('Arrow')) e.preventDefault()
  if (e.repeat) return
  if (k === 'Escape' || k === 'KeyP') {
    if (game.screen) back()
    else if (playing()) open('pause')
  } else if (k === 'KeyM' || k === 'KeyC') {
    const name = k === 'KeyM' ? 'map' : 'album'
    if (game.screen === name) back()
    else if (!game.screen || game.screen === 'pause') open(name)
  } else if (playing()) {
    if (k === 'KeyG') toggleTour()
    else if (k === 'KeyH') document.body.classList.toggle('immersive')
    else if (['KeyE', 'Space', 'Enter'].includes(k)) use()
    else held.add(k)
  } else if (game.screen === 'card' && (k === 'KeyE' || k === 'Space')) back()
  else if (game.mode === 'home' && !game.screen && k === 'Enter') begin('start')
})
document.addEventListener('keyup', (e) => held.delete(e.code))
const pause = () => {
  reset()
  if (playing()) open('pause')
}
window.addEventListener('blur', pause)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pause()
    audio.level(0)
  } else {
    last = performance.now()
    audio.level(game.screen ? 0.36 : 1)
  }
})
function look(dx, dy, touch = false) {
  if (dx || dy) lookUntil = t + 2.15
  game.p.yaw -= dx * (touch ? 0.005 : 0.0031)
  game.p.pitch = clamp(game.p.pitch - dy * (touch ? 0.004 : 0.003), -1.24, 1.24)
}
document.addEventListener('pointerdown', (e) => {
  if (!playing() || e.button !== 0) return
  if (e.target.id === 'stick') {
    const rect = e.target.getBoundingClientRect()
    stick = { id: e.pointerId, x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
    e.target.setPointerCapture(e.pointerId)
    stickMove(e)
  } else if (e.target === canvas && !document.pointerLockElement) {
    view = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0, touch: e.pointerType === 'touch' }
    canvas.setPointerCapture(e.pointerId)
  }
})
function stickMove(e) {
  const x = e.clientX - stick.x,
    y = e.clientY - stick.y
  const length = Math.max(42, Math.hypot(x, y))
  moveX = x / length
  moveY = -y / length
  document.querySelector('#stick div').style.transform =
    'translate(' + moveX * 37 + 'px,' + -moveY * 37 + 'px)'
}
document.addEventListener('pointermove', (e) => {
  if (!playing()) return
  if (stick?.id === e.pointerId) stickMove(e)
  if (view?.id === e.pointerId) {
    const dx = e.clientX - view.x,
      dy = e.clientY - view.y
    view.x = e.clientX
    view.y = e.clientY
    view.d += Math.hypot(dx, dy)
    look(dx, dy, view.touch)
  }
})
function release(e) {
  if (e.pointerId === stick?.id) {
    stick = null
    moveX = moveY = 0
    document.querySelector('#stick div').style.transform = ''
  }
  if (e.pointerId === view?.id) {
    if (view.d < 4 && !view.touch && e.type === 'pointerup' && canvas.requestPointerLock) {
      try {
        canvas.requestPointerLock()?.catch(() => note('Drag to look around'))
      } catch {}
    }
    view = null
  }
}
document.addEventListener('pointerup', release)
document.addEventListener('pointercancel', release)
document.addEventListener('mousemove', (e) => {
  if (document.pointerLockElement === canvas && playing()) look(e.movementX, e.movementY)
})
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement && playing()) open('pause')
  else if (document.pointerLockElement) note('Mouse captured  ·  Esc to pause', 2)
})
const key = (k) => Number(held.has(k))
function tick(dt, elapsed) {
  const p = game.p
  const wasClosed = closed()
  if (!game.free) game.time = Math.min(duration, game.time + elapsed)
  if (!wasClosed && closed()) {
    if (Math.abs(p.z - shutterZ) < 0.45) p.z = shutterZ + (p.z <= shutterZ ? -0.5 : 0.5)
    w.setClosed(true)
    if (region < 2 && p.z > shutterZ) {
      audio.chime()
      note('The direct passage has closed. Follow Ascenseurs for the lift.', 5)
    }
  }
  if (game.time >= duration) {
    finish(false)
    return
  }
  p.yaw += (key('ArrowLeft') - key('ArrowRight')) * dt * 2
  const f = key('KeyW') + key('ArrowUp') - key('KeyS') - key('ArrowDown') + moveY
  const h = key('KeyD') - key('KeyA') + moveX
  const speed =
    ((held.has('ShiftLeft') || held.has('ShiftRight') ? 5.25 : game.free ? 1.62 : 2.36) * dt) /
    Math.max(1, Math.hypot(f, h))
  const ox = p.x,
    oz = p.z
  const stair = escalator(p.x, p.z)
  if (game.tour !== null && (f || h || key('ArrowLeft') || key('ArrowRight'))) {
    game.tour = null
  }
  if (game.tour !== null) {
    game.tour = guideWalk(p, game.tour, dt, t > lookUntil)
    if (game.tour === null) {
      note('Gare Centrale  ·  End of guided walk')
    }
  } else
    move(
      p,
      (h * Math.cos(p.yaw) - f * Math.sin(p.yaw)) * speed,
      (-f * Math.cos(p.yaw) - h * Math.sin(p.yaw)) * speed - (stair ? dt * 0.56 : 0),
      closed(),
    )
  const dist = Math.hypot(p.x - ox, p.z - oz)
  if (dist > 0) {
    game.distance += dist
    step += stair && !f && !h ? 0 : dist
    if (step > (game.free && dist < dt * 3 ? 0.78 : 1.12)) {
      step = 0
      audio.step(stair, region)
    }
  }
  region = area(p.x, p.z)
  if (region !== noticeZone) {
    audio.zone(region)
    noticeZone = region
  }
  updateUI(game, region, proximity(), t < expiry ? notice : '')
}
function frame(now) {
  const elapsed = Math.max(0, (now - last) * 0.001)
  last = now
  requestAnimationFrame(frame)
  if (document.hidden) return
  const dt = Math.min(0.135, elapsed)
  const home = game.mode === 'home'
  if (!game.screen || game.screen === 'lift') t += elapsed
  if (game.screen === 'lift' && t > liftEnd) {
    Object.assign(game.p, { x: -19.76, z: liftEnds[liftTarget], yaw: -Math.PI / 2, pitch: 0 })
    game.screen = ''
    renderUI()
    audio.chime([740, 554])
    note('Arrived at ' + zones[liftTarget + 1], 2)
  }
  if (playing()) tick(dt, elapsed)
  if (!game.screen && elapsed < 0.55) {
    samples++
    total += elapsed
    if (samples === 46) {
      if (total > 1.56 && quality > 0.63) {
        quality -= 0.2
        r.resize(quality)
      }
      samples = total = 0
    }
  }
  const c = r.camera
  if (home) {
    const narrow = c.aspect < 1
    c.position.set(narrow ? 0.6 : 1.54, 1.56, 10.9)
    c.rotation.set(narrow ? -0.04 : 0.006, narrow ? -0.25 : 0.182 + Math.sin(t * 0.13) * 0.017, 0)
    c.fov = narrow ? 74 : 63
  } else {
    const p = game.p
    c.position.set(p.x, height(p.x, p.z) + 1.61 + 0.014 * Math.sin(game.distance * 8.12), p.z)
    c.rotation.set(p.pitch, p.yaw, 0)
    c.fov = c.aspect < 1 ? 78 : 61
  }
  c.updateProjectionMatrix()
  w.update(t, game.found, game.mode === 'play' && !game.free ? game.time : t / 4, c.position, home)
  r.draw(home ? 0 : height(game.p.x, game.p.z))
}
async function init() {
  await Promise.all(
    ['400 80px Anton', '600 16px "IBM Plex Mono"', '700 18px "DM Sans"'].map((f) =>
      document.fonts.load(f),
    ),
  )
  r = setupRenderer(canvas)
  w = world(r.scene)
  renderUI()
  requestAnimationFrame(frame)
}
init().catch((e) => {
  console.error(e)
  document.getElementById('loading').textContent =
    'Unable to start the 3D view. Please enable WebGL 2 and reload.'
})
