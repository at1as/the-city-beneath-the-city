// Run after the hosted build in README.md. Intercept every request so these
// checks cannot register real visits or rely on a live deployment.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { chromium } from 'playwright-core'

const home = 'https://www.jasonwillems.com/the-city-beneath-the-city/'
const id = 'G-Q5N6H3PVG2'
const script = 'https://www.googletagmanager.com/gtag/js?id=' + id
const index = readFileSync('dist/index.html', 'utf8')
assert.ok(index.includes(`data-site="${home}"`), 'Build with PAGES_URL=' + home + ' first')
const offline = readFileSync('dist/The City Beneath the City.html', 'utf8')
assert.doesNotMatch(offline, /googletagmanager|data-measurement-id|G-Q5N6H3PVG2/)
const notices = 'THIRD-PARTY-NOTICES.txt'
const text = readFileSync('public/' + notices, 'utf8')
assert.equal(readFileSync('dist/' + notices, 'utf8'), text)
const embedded = offline.match(/href="data:text\/plain;charset=utf-8;base64,([^"]+)" download="THIRD-PARTY-NOTICES.txt"/)
assert.ok(embedded, 'Missing offline licence download')
assert.equal(Buffer.from(embedded[1], 'base64').toString(), text)
const files = new Set([notices, 'cover.jpg', ...readdirSync('dist/assets').map(file => 'assets/' + file)])
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })

async function visit(url, tracked, { play = false, pick = false, js = true, phone = 0, noGL = false, missing = false, failScript = false } = {}) {
  const page = await browser.newPage({
    viewport: { width: phone || (js ? 900 : 390), height: phone === 390 ? 844 : 680 },
    isMobile: !!phone, hasTouch: !!phone,
    javaScriptEnabled: js, serviceWorkers: 'block',
  })
  if (noGL) {
    await page.addInitScript(() => {
      if (sessionStorage.getItem('retried')) return
      sessionStorage.setItem('retried', '1')
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type === 'webgl2' ? null : get.call(this, type, ...args)
      }
    })
  }
  const assets = []
  let moduleRequests = 0
  const root = new URL('.', url).href
  const external = []
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.route('**/*', route => {
    const request = route.request().url()
    if (route.request().isNavigationRequest()) {
      return route.fulfill({ body: index, contentType: 'text/html; charset=utf-8' })
    }
    const name = request.slice(root.length)
    if (request.startsWith(root) && files.has(name)) {
      if (name.endsWith('.js')) moduleRequests++
      // The isolation checks only need the head, not a second WebGL scene.
      if (failScript && name.endsWith('.js')) {
        failScript = false
        return route.abort()
      }
      if (missing && name.endsWith('.webp')) return route.abort()
      if (!play && !missing && name.endsWith('.js')) return route.fulfill({ body: '', contentType: 'text/javascript' })
      assets.push(name)
      return route.fulfill({ path: 'dist/' + name })
    }
    external.push(request)
    return route.abort()
  })
  const retryScript = failScript
  await page.goto(url, { timeout: 90000 })
  const direct = new URL(url).searchParams.has('walk')
  const ready = () => page.locator('#loading').waitFor({ state: 'detached', timeout: 90000 })
  if (js && !noGL && !direct) {
    await page.waitForSelector('#loading.choosing')
    assert.ok(assets.includes('assets/centre-eaton.jpg'))
    assert.equal(moduleRequests, 0)
    assert.equal(assets.some(name => /\.(bin|webp)$/.test(name)), false)
    assert.deepEqual(await page.locator('h1:visible').allTextContents(), ['The City Beneath the City'])
  }
  if (direct) assert.equal(moduleRequests, 1)
  if (retryScript || missing) await page.click('#introStart')
  if (retryScript) {
    await page.waitForSelector('#launchHelp')
    assert.match(await page.textContent('#launchAdvice'), /download/)
    assert.ok(await page.isVisible('.walkSummary'))
    await Promise.all([page.waitForEvent('load'), page.tap('#retry')])
    assert.equal(page.url(), url)
  }
  if (missing) {
    await page.waitForSelector('#launchHelp')
    assert.match(await page.textContent('#launchAdvice'), /connection/)
    assert.ok(await page.isVisible('#retry'))
  }
  if (noGL) {
    await page.waitForSelector('#launchHelp')
    assert.match(await page.textContent('#launchTitle'), /WebGL 2/)
    assert.equal(await page.isVisible('#openGame'), false)
    assert.equal(moduleRequests, 0)
    assert.equal(assets.some(name => /\.(js|bin|webp)$/.test(name)), false)
    assert.deepEqual(await page.locator('h1:visible').allTextContents(), ['The City Beneath the City'])
    assert.match(await page.innerText('.walkSummary'), /Gare Centrale/)
    assert.ok(await page.isVisible('#launchHelp a[href*="github.com"]'))
    await page.keyboard.press('m')
    assert.equal(await page.isVisible('#mapDialog'), false)
    await Promise.all([page.waitForEvent('load'), page.tap('#retry')])
    assert.equal(page.url(), url)
  }
  if (play) await page.waitForSelector('#loading.choosing')
  if (phone === 375) {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.evaluate(() => document.fonts.ready)
    const controls = await page.locator('#loading .introActions').boundingBox()
    assert.ok(controls.x >= 0 && controls.x + controls.width <= 320)
    assert.ok(controls.y >= 0 && controls.y + controls.height <= 568)
    await page.setViewportSize({ width: 375, height: 680 })
  }
  if (phone) {
    const start = page.locator('#introStart')
    assert.ok(await start.isVisible())
    assert.equal(await page.isVisible('#stick'), false)
    // Hit-test the original overlap rather than triggering a synthetic click.
    const hit = await start.evaluate(button => {
      const rect = button.getBoundingClientRect()
      const x = rect.left + rect.width / 2
      const y = rect.top + rect.height / 2
      return { x, y, id: document.elementFromPoint(x, y)?.id }
    })
    assert.equal(hit.id, 'introStart')
    await page.touchscreen.tap(hit.x, hit.y)
    await ready()
    await page.waitForSelector('#introCard', { state: 'hidden' })
    assert.ok(await page.isVisible('#stick'))
    if (phone === 375) {
      // The joystick used to cover the label even when the row centre worked.
      await page.tap('#dest')
      assert.equal(await page.isVisible('#stick'), false)
      await page.getByRole('button', { name: /Palais des congrès/ }).tap({ position: { x: 52, y: 22 } })
      assert.equal(await page.textContent('#goal'), 'Palais des congrès')
      await page.setViewportSize({ width: 320, height: 568 })
      await page.tap('#hintBtn')
      assert.equal(await page.isVisible('#stick'), false)
      await page.tap('#hintArrowBtn')
      assert.ok(await page.isHidden('#hintCard'))
      assert.ok(await page.isVisible('#stick'))
      for (const [width, height] of [[568, 320], [667, 375], [844, 390]]) {
        await page.setViewportSize({ width, height })
        await page.tap('#modeBtn')
        const menu = page.locator('#modeMenu')
        const bounds = await menu.boundingBox()
        assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= height)
        await menu.locator('button').last().scrollIntoViewIfNeeded()
        await menu.locator('button').first().tap()
        assert.equal(await page.textContent('#modeLabel'), 'Find your way')
      }
    }
  } else if (pick) {
    await page.click('#introPick')
    await ready()
    assert.ok(await page.isVisible('#welcome'))
    assert.ok(await page.isHidden('#introCard'))
    await page.keyboard.press('Escape')
  } else if (play) {
    await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'introStart')
    await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'introGuided')
    await page.keyboard.press('Enter')
    await ready()
    await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'map')
    assert.equal(await page.textContent('#modeLabel'), 'Guided')
    assert.equal(await page.textContent('#play span'), 'Pause')
    await page.click('#play')
    await page.focus('#map')
    await page.keyboard.press('Space')
    assert.ok(await page.isVisible('#mapDialog'))
    assert.equal(await page.textContent('#play span'), 'Walk')
    await page.keyboard.press('Escape')
    await page.waitForSelector('#mapDialog', { state: 'hidden' })
    assert.equal(await page.evaluate(() => document.activeElement.id), 'map')
    await page.focus('#info')
    await page.keyboard.press('Enter')
    await page.keyboard.press('Tab')
    assert.ok(await page.evaluate(() => document.querySelector('#aboutModal').contains(document.activeElement)))
    const link = page.locator('.aboutLinks a[download]')
    assert.equal(await link.getAttribute('href'), './' + notices)
    assert.equal(await link.evaluate(async a => (await fetch(a.href)).text()), text)
    await page.click('#aboutClose')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'info')
    await page.keyboard.press('g')
    await page.locator('#modeMenu button').nth(4).click()
    await page.keyboard.press('w')
    assert.ok(await page.evaluate(() => document.querySelector('#welcome').contains(document.activeElement)))
    await page.keyboard.press('Escape')
    await page.waitForSelector('#welcome', { state: 'hidden' })
    await page.focus('#view')
    await page.keyboard.press('Space')
    assert.equal(await page.textContent('#modeLabel'), 'Guided')
    await page.keyboard.press('Shift')
    await page.keyboard.press('m')
    await page.keyboard.press('m')
    assert.equal(await page.getAttribute('link[rel=canonical]', 'href'), home)
    const dimensions = await page.evaluate(async () => {
      const img = new Image()
      img.src = document.querySelector('meta[property="og:image"]').content
      await img.decode()
      return [img.naturalWidth, img.naturalHeight]
    })
    assert.deepEqual(dimensions, [1200, 630])
  }
  if (play) {
    assert.equal(moduleRequests, retryScript ? 2 : 1)
    assert.ok(assets.some(name => name.endsWith('.bin')))
  }
  if (js) {
    const commands = await page.evaluate(() => (window.dataLayer || []).map(args => [...args]))
    assert.deepEqual(commands.map(c => c[0]), tracked ? ['js', 'config'] : [])
    if (tracked) {
      assert.deepEqual(commands[1], ['config', id, { page_title: await page.title(), page_location: home }])
    }
  } else {
    assert.equal(await page.isVisible('noscript main'), true)
    assert.equal(await page.isVisible('#loading'), false)
  }
  assert.deepEqual(external, tracked ? [script] : [], url)
  assert.deepEqual(errors, [])
  await page.close()
}

// Use a real touch start with held requests. Both language selection and
// connection recovery must work independently of the WebGL module.
async function frenchMobile() {
  const page = await browser.newPage({
    locale: 'fr-CA', isMobile: true, hasTouch: true, viewport: { width: 320, height: 568 },
  })
  const url = 'http://localhost:4173/?campaign=local#montreal'
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  let modules = 0
  let release
  const gate = new Promise(resolve => { release = resolve })
  await page.route('**/*', async route => {
    if (route.request().isNavigationRequest()) {
      return route.fulfill({ body: index, contentType: 'text/html; charset=utf-8' })
    }
    const name = new URL(route.request().url()).pathname.slice(1)
    if (!files.has(name)) return route.abort()
    if (name.endsWith('.js')) {
      if (++modules === 1) return route.abort()
      await gate
    }
    if (name.endsWith('.bin')) return route.abort()
    return route.fulfill({ path: 'dist/' + name })
  })
  await page.goto(url)
  await page.waitForSelector('#loading.choosing')
  const lang = () => page.getAttribute('html', 'lang')
  const opening = '#loading [data-language]'
  assert.equal(await lang(), 'fr-CA')
  assert.equal(await page.textContent('#loading h1'), 'La ville sous la ville')
  assert.equal(await page.textContent('#introGuided'), 'Visite guidée')
  await page.tap(opening)
  assert.equal(await lang(), 'en-CA')
  assert.match(page.url(), /campaign=local&lang=en#montreal/)
  await page.goto(url)
  assert.equal(await lang(), 'en-CA')
  await page.goto(url.replace('#', '&lang=fr#'))
  assert.equal(await lang(), 'fr-CA')
  assert.equal(modules, 0)
  await page.tap('#introStart')
  await page.waitForSelector('#launchHelp')
  assert.match(await page.innerText('#launchAdvice'), /téléchargement/)
  assert.ok(await page.isHidden('.loadMeter'))
  await Promise.all([page.waitForEvent('load'), page.tap('#retry')])
  await page.waitForSelector('#loading.choosing')
  await page.evaluate(() => document.fonts.ready)
  const start = await page.locator('#introStart').boundingBox()
  assert.ok(start.y + start.height <= 568 && start.x + start.width <= 320)
  const top = () => page.locator('#loading h1').evaluate(el => el.getBoundingClientRect().top)
  const before = await top()
  await page.tap('#introStart')
  assert.ok(await page.isVisible('#loadProgress'))
  assert.equal(await page.textContent('#loadStatus'), 'Chargement du jeu…')
  assert.ok(Math.abs(await top() - before) < 2, 'The cover should stay put on tap')
  await page.tap(opening)
  assert.equal(await page.textContent('#loadStatus'), 'Loading the game…')
  await page.tap(opening)
  release()
  await page.locator('#loading').waitFor({ state: 'detached', timeout: 90000 })
  assert.equal(await page.textContent('#modeLabel'), 'Libre')
  assert.match(await page.textContent('#next'), /Niveau Tunnel · .*sud/)
  assert.equal(await page.getAttribute('#map', 'aria-label'), 'Agrandir le plan')
  await page.tap('#speed')
  await page.tap('#hintBtn')
  assert.match(await page.textContent('#hintText'), /Prochain repère/)
  await page.tap('#info')
  await page.tap('#aboutModal [data-language]')
  assert.match(await page.textContent('#hintText'), /Head toward/)
  assert.equal(await page.textContent('#speed'), '4×')
  await page.tap('#aboutModal [data-language]')
  await page.tap('#aboutCloseTop')
  await page.tap('#map')
  for (const value of ['eaton', 'rail', 'bona', 'vic', 'pal', 'armes', 'guy', 'des', 'street']) {
    await page.selectOption('#legSwitch', value)
    assert.match(await page.innerText('#metres'), /Tronçon/i)
    assert.match(await page.textContent('#alignment'), /\d,\d/)
    assert.doesNotMatch(await page.innerText('#mapDialog'), /\b(shops|stairs|walk|left|right|your|glass|outside|chinatown)\b/i)
  }
  assert.match(await page.innerText('#mapDialog h2'), /Quartier chinois/)
  await page.tap('#areaSwitch')
  assert.match(await page.textContent('#fullWalks'), /2,36 km/)
  await page.tap('#close')
  await page.tap('#modeBtn')
  await page.locator('#modeMenu button').nth(4).tap()
  assert.match(await page.textContent('#challengeList'), /Quartier chinois/)
  assert.match(await page.textContent('#modeGrid'), /Sans contact/)
  await page.locator('#modeGrid button').nth(1).tap()
  await page.locator('#challengeList button').last().tap()
  await page.waitForSelector('#compass')
  const compass = await page.locator('#compass').boundingBox()
  const stick = await page.locator('#stick').boundingBox()
  assert.ok(stick.x + stick.width <= compass.x, 'The compass should clear the joystick')
  assert.equal(await page.textContent('#goal'), 'Quartier chinois')
  assert.equal(modules, 2, 'Switching language should never re-download the game')
  assert.deepEqual(errors, [])
  await page.close()
}

try {
  await frenchMobile()
  console.log('PASS Québec French, language changes, delayed mobile start, retry and all nine map legs')
  await visit(home, true, { play: true })
  await visit('http://localhost:4173/', false, { play: true, pick: true })
  await visit('http://localhost:4173/', false, { missing: true })
  await visit('http://localhost:4173/', false, { play: true, phone: 375, failScript: true })
  await visit('http://localhost:4173/', false, { play: true, phone: 390, noGL: true })
  await visit(home + '?walk=eaton-chinatown&at=2197', true)
  await visit(home + 'index.html', true)
  await visit(home, false, { js: false })
  await visit('http://localhost:4173/', false)
  await visit('https://games.jasonwillems.com/', false)
  await visit(new URL('/different-project/', home).href, false)
  console.log('PASS light entrance, direct walk links, guided tour and route picker')
  console.log('PASS entry script recovery, keyboard dialogs, touch menus and landscape scrolling')
  console.log('PASS touch Start at 375 and 390 px, WebGL fallback and retry, hosted and offline licences')
  console.log('PASS hosted GA4, blocked analytics, preview, no-JS fallback and offline isolation')
} finally {
  await browser.close()
}
