// Drive the standalone walk using real controls and a deterministic frame clock.
// Use a deterministic clock and capture major transitions.
import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 640, height: 420 }, deviceScaleFactor: 0.19 })
const errors = []
page.on('pageerror', (e) => {
  console.error(e)
  errors.push(e)
})
await page.addInitScript(() => {
  // Skip most GPU submissions during fast-forward. Simulation and route controls run each frame.
  const render = WebGL2RenderingContext.prototype
  let frame = 0
  for (const name of ['drawElements', 'drawArrays']) {
    const orig = render[name]
    render[name] = function (...args) {
      if (frame % 80 === 0) return orig.apply(this, args)
    }
  }
  let queue = [],
    now = 1000
  performance.now = () => now
  window.requestAnimationFrame = (fn) => queue.push(fn)
  window.advance = (dt, count) => {
    for (let i = 0; i < count; i++) {
      frame++
      now += dt
      const pending = queue
      queue = []
      pending.forEach((fn) => fn(now))
      if (window.zoneLog) window.zoneLog.add(document.querySelector('h1').textContent)
    }
  }
})
const tick = (ms = 10, n = 1) => page.evaluate(([dt, count]) => window.advance(dt, count), [ms, n])

const press = (k) => page.keyboard.press(k)
page.on('console', (m) => {
  if (m.type() === 'error') {
    console.error(m.text())
    errors.push(m.text())
  }
})
const click = async (sel) => page.evaluate((sel) => document.querySelector(sel).click(), sel)
const selectLeg = (leg) =>
  page.evaluate((leg) => {
    const menu = document.querySelector('#legSwitch')
    menu.value = leg
    menu.dispatchEvent(new Event('change'))
  }, leg)
const read = (sel) => page.locator(sel).textContent()
const jump = async (id) => {
  await press('m')
  await click('#stops [data-id="' + id + '"]')
  await tick()
}
try {
  await page.goto(pathToFileURL(process.cwd() + '/dist/The City Beneath the City.html').href)
  for (let i = 0; i < 100 && (await page.locator('#loading').count()); i++) {
    if (errors.length) throw errors[0]
    await page.waitForTimeout(100)
  }
  assert.equal(await page.locator('#loading').count(), 0)
  await tick()

  await press('m')
  await selectLeg('rail')
  await click('#waypoints button:first-child')
  await tick()
  // Holding Shift must neither auto-repeat nor add a separate sprint multiplier.
  assert.equal(await read('#speed'), '1×')
  await page.keyboard.down('w')
  await page.keyboard.down('Shift')
  await page.keyboard.down('Shift')
  await tick(200, 5)
  assert.equal(await read('#speed'), '4×')
  assert.match(await read('#distance'), /^323 m/)
  await page.keyboard.up('Shift')
  await page.keyboard.up('w')
  await press('Space')
  await press('Shift')
  assert.equal(await read('#speed'), '12×')
  await tick(200, 5)
  assert.match(await read('#distance'), /^307 m/)
  await press('Shift')
  assert.equal(await read('#speed'), '1×')
  assert.equal(await read('#play span'), 'Pause')
  await press('Space')
  await click('#speed')
  assert.equal(await read('#speed'), '4×')
  await press('Shift')
  assert.equal(await read('#speed'), '12×')
  for (const [goal, last] of [
    [1, 'Complexe Desjardins'],
    [2, 'Quartier chinois'],
  ]) {
    await press('m')
    if (!(await page.locator('#fullWalks').isVisible())) await click('#areaSwitch')
    assert.equal((await read('#fullWalks')).match(/0\.0 m inferred/g)?.length, 2)
    await click('#fullWalks button:nth-child(' + goal + ')')
    assert.equal(await read('h1'), 'Centre Eaton')
    assert.equal(await read('#goal'), goal === 1 ? 'Complexe Desjardins' : 'Chinatown')
    await press('Space')
    await page.evaluate(() => {
      window.zoneLog = new Set()
    })
    for (let k = 0; k < 90; k++) {
      await tick(200, 9)

      if ((await read('#distance')).includes('Arrived')) break
    }
    const zones = new Set(await page.evaluate(() => [...window.zoneLog]))
    console.log([...zones])
    for (const name of [
      'Gare Centrale',
      'Passage Bonaventure',
      'Le Passage',
      'Place Bonaventure',
      'Maison de l’OACI',
      'Square-Victoria–OACI',
      'Édifice Jacques-Parizeau',
      'Palais des congrès',
      'Place-d’Armes',
      'Passerelle Viger',
      'Complexe Guy-Favreau',
      last,
    ])
      assert.ok(zones.has(name), name)
    assert.match(await read('#distance'), /Arrived/)
    assert.equal(await read('h1'), last)
  }
  const sample = pathToFileURL(process.cwd() + '/dist/The City Beneath the City.html')
  sample.search = '?walk=eaton-chinatown&at=2197'
  await page.goto(sample.href)
  await page.locator('#loading').waitFor({ state: 'detached', timeout: 60000 })
  await tick()
  assert.equal(await read('#goal'), 'Chinatown')
  assert.match(await read('#distance'), /^89 m/)
  await press('Shift')
  await press('Shift')
  await press('Space')
  await tick(200, 29)
  assert.match(await read('#distance'), /Arrived/)
  sample.search = '?walk=saint-urbain-atrium&at=71'
  await page.goto(sample.href)
  await page.locator('#loading').waitFor({ state: 'detached', timeout: 60000 })
  await tick()
  assert.equal(await read('#goal'), 'Guy-Favreau')
  assert.match(await read('#distance'), /^79 m/)
  await press('Shift')
  await press('Shift')
  await press('Space')
  await tick(200, 26)
  assert.match(await read('#distance'), /Arrived/)
  // A partial walk must never write a record for an unrelated full route.
  const progress = () => page.evaluate(() => localStorage.getItem('resoProgress'))
  const previous = await progress()
  sample.search = '?walk=eaton-chinatown&at=2252'
  await page.goto(sample.href)
  await page.locator('#loading').waitFor({ state: 'detached', timeout: 60000 })
  await press('g')
  await click('#modeMenu button')
  await press('Shift')
  await press('Shift')
  await page.keyboard.down('ArrowRight')
  await tick(194)
  await page.keyboard.up('ArrowRight')
  await page.keyboard.down('w')
  await tick(180, 10)
  await page.keyboard.up('w')
  assert.ok(await page.isVisible('#arrival'))
  assert.equal(await read('#arrivalTitle'), 'Chinatown')
  assert.equal(await read('#statDist'), '34 m')
  assert.equal(await progress(), previous)

  sample.search = '?walk=palais'
  await page.goto(sample.href)
  await page.locator('#loading').waitFor({ state: 'detached', timeout: 60000 })
  await press('Shift')
  await press('Shift')
  await press('Space')
  await tick(200, 72)
  assert.ok(await page.isVisible('#arrival'))
  assert.equal(await read('#arrivalTitle'), 'Place-d’Armes')
  await click('#pickAnother')
  await click('#challengeList button')
  await press('Space')
  await tick(200, 167)
  assert.match(await read('#distance'), /^33 m/)
  await press('g')
  await click('#modeMenu button')
  await page.keyboard.down('w')
  await tick(200, 9)
  await page.keyboard.up('w')
  assert.ok(await page.isVisible('#arrival'))
  assert.equal(await read('#arrivalTitle'), 'Gare Centrale')
  assert.equal(await read('#statDist'), '33 m')
  assert.equal(await progress(), previous)
  console.log('PASS partial walks, guided restarts and subsequent arrivals after a Palais deep link')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
