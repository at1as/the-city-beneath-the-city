// Inlined only on the hosted site, after the HTML is parsed. Three.js reuses
// this canvas context. Keep the options in sync with engine.js.
const loading = document.getElementById('loading')
const canvas = document.getElementById('view')
const entry = document.querySelector('script[data-game-module]').dataset.gameModule
let context
try {
  context = canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' })
} catch { /* Graphics may be disabled entirely. */ }

function loadGame() {
  window.walkUI.progress(1, 'Loading the game…')
  const game = document.createElement('script')
  game.type = 'module'
  game.src = entry
  document.head.append(game)
}

if (!context) {
  window.showLaunchHelp('Playing requires WebGL 2',
    'To walk in 3D, enable graphics acceleration or try another browser. You can still explore the routes below.')
} else if (new URLSearchParams(location.search).get('walk') || document.documentElement.dataset.walk) {
  loadGame()
} else {
  // Use the actual in-game controls. Return them to their card before the
  // game sets up its own handlers, then run the selected action at first frame.
  const actions = document.querySelector('#introCard .introActions')
  const card = actions.parentElement
  const inputs = new AbortController()
  const opts = { signal: inputs.signal }
  loading.querySelector('.walkSummary').after(actions)
  loading.classList.add('choosing')
  function choose(id) {
    inputs.abort()
    loading.dataset.choice = id
    loading.classList.remove('choosing')
    card.append(actions)
    // Audio on touch devices may only start inside the original gesture.
    const Audio = window.AudioContext || window.webkitAudioContext
    if (Audio && id !== 'introPick') {
      try {
        loading.audioContext = new Audio()
        loading.audioContext.resume().catch(() => {})
      } catch { /* Sound is optional. */ }
    }
    loadGame()
  }
  actions.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (button) choose(button.id)
  }, opts)
  document.addEventListener('keydown', event => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey ||
        event.target.closest('button, a')) return
    const key = event.key.toLowerCase()
    if (['enter', ' ', 'w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'm', 'g'].includes(key)) {
      event.preventDefault()
      choose(key === 'g' ? 'introPick' : key === 'm' ? 'map' : 'introStart')
    }
  }, opts)
}
