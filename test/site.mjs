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
const files = new Set(['cover.jpg', ...readdirSync('dist/assets').map(file => 'assets/' + file)])
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })

async function visit(url, tracked, { play = false, js = true } = {}) {
  const page = await browser.newPage({
    viewport: { width: js ? 900 : 390, height: 680 },
    javaScriptEnabled: js, serviceWorkers: 'block',
  })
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
      // The isolation checks only need the head, not a second WebGL scene.
      if (!play && name.endsWith('.js')) return route.fulfill({ body: '', contentType: 'text/javascript' })
      return route.fulfill({ path: 'dist/' + name })
    }
    external.push(request)
    return route.abort()
  })
  await page.goto(url, { timeout: 90000 })
  if (play) {
    await page.locator('#loading').waitFor({ state: 'detached', timeout: 90000 })
    await page.click('#info')
    await page.click('#aboutClose')
    await page.click('#introGuided')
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

try {
  await visit(home, true, { play: true })
  await visit(home + '?walk=eaton-chinatown&at=2197', true)
  await visit(home + 'index.html', true)
  await visit(home, false, { js: false })
  await visit('http://localhost:4173/', false)
  await visit('https://games.jasonwillems.com/', false)
  await visit(new URL('/different-project/', home).href, false)
  console.log('PASS hosted GA4, blocked analytics, preview, no-JS fallback and offline isolation')
} finally {
  await browser.close()
}
