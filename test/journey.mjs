// Drive the standalone game using real controls and a deterministic frame clock.
// A tiny drawing buffer keeps rendering affordable on machines without GPU access.
import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 800, height: 500 }, deviceScaleFactor: 0.2 })
const errors = []
page.on('pageerror', (e) => {
  console.error(e)
  errors.push(e)
})
await page.addInitScript(() => {
  let queue = [],
    now = 1000
  performance.now = () => now
  window.requestAnimationFrame = (fn) => queue.push(fn)
  window.advance = (dt, count) => {
    for (let i = 0; i < count; i++) {
      now += dt
      const pending = queue
      queue = []
      pending.forEach((fn) => fn(now))
    }
  }
})
const tick = (ms = 10, n = 1) => page.evaluate(([dt, count]) => window.advance(dt, count), [ms, n])
const press = (k) => page.keyboard.press(k)
async function walk(k, meters) {
  const n = Math.ceil(meters / 0.68)
  await page.keyboard.down('Shift')
  await page.keyboard.down(k)
  await tick((1000 * meters) / 5.25 / n, n)
  await page.keyboard.up(k)
  await page.keyboard.up('Shift')
}
const action = async (a) =>
  page.evaluate((a) => document.querySelector('[data-action="' + a + '"]').click(), a)
const check = async (selector, expr) => {
  const val = await page.evaluate((s) => document.querySelector(s)?.textContent || '', selector)
  assert.match(val, expr)
  console.log('OK', val)
}
async function position() {
  await press('m')
  const a = await page.evaluate(() =>
    document.querySelector('.atlas g[transform]')?.getAttribute('transform'),
  )
  await press('m')
  if (!a) throw Error('Map failed')
  const [, x, z] = a.match(/translate\(([\d.]+),([\d.]+)\)/)
  return [(Number(x) - 232) / 2.35, (Number(z) - 26) / 2.35 - 157]
}
async function goZ(n) {
  const [, z] = await position()
  await walk(z > n ? 'w' : 's', Math.abs(z - n))
}
async function goX(n) {
  const [x] = await position()
  await walk(x > n ? 'a' : 'd', Math.abs(x - n))
}
try {
  await page.goto(pathToFileURL('dist/The City Beneath the City.html').href)
  await page.waitForFunction(() => document.querySelector('h1'), null, { polling: 100, timeout: 12000 })
  await tick()
  await action('start')
  await tick()
  async function reachMall() {
    await goZ(-24)
    await goX(1.25)
    await goZ(-43)
    await check('#station', /Centre Eaton/)
  }
  await reachMall()
  await goZ(-91)
  await check('#station', /Place Ville Marie/)
  await goX(28)
  await goZ(-116)
  await goX(1)
  await goZ(-141.44)
  await check('#station', /Gare Centrale/)
  await goX(21)
  await check('#context', /track 14/)
  await press('e')
  await tick()
  if (!(await page.locator('article').count())) {
    const message = await page.locator('#toast').textContent()
    const match = message.match(/track (\d+)/)
    assert.ok(match, message)
    await goX(match[1] === '12' ? 13.5 : 28.5)
    await press('e')
  }
  await check('h2', /All aboard/)
  await action('start')
  await tick()
  await tick(46000)
  await reachMall()
  await goZ(-70)
  await check('#context', /closed/)
  await goZ(-51)
  await goX(-22)
  await check('#context', /lift to Place Ville Marie/)
  await press('e')
  await tick(1200)
  await check('#station', /Place Ville Marie/)
  await tick(91000)
  await check('h2', /Train missed/)
  await action('free')
  await tick()
  await goZ(-4.62)
  await goX(-5.8)
  await check('#context', /Pick up postcard/)
  await press('e')
  await check('h2', /The green line/)
  await press('Escape')
  await tick(125000)
  await check('#count', /1 \/ 4/)
  await check('#time', /FREE ROAM/)
  const collect = async (n) => {
    console.log('Collecting', n, await position())
    await check('#context', /Pick up postcard/)
    await press('e')
    await check('.fact', /.{50,}/)
    await press('Escape')
    await tick()
    await check('#count', new RegExp(n + ' / 4'))
  }
  await goX(-1.25)
  await reachMall()
  await goZ(-44)
  await goX(-5.6)
  await collect(2)
  await goX(1.25)
  await goZ(-91)
  await goX(28.3)
  await goZ(-102)
  await collect(3)
  await goZ(-116)
  await goX(1)
  await goZ(-147)
  await goX(-2.1)
  await collect(4)
  await press('c')
  await check('h2', /Postcards/)
  assert.equal(await page.locator('.shelf img').count(), 4)
  await press('Escape')
  await press('g')
  await tick(100, 5)
  await check('#tour-label', /Stop walk/)
  await check('#station', /McGill/)
  await press('h')
  assert.equal(await page.locator('.status').isVisible(), false)
  // Reach the platform even at the slower escalator speed.
  await tick(130, 1200)
  await press('h')
  await check('#station', /Gare Centrale/)
  await check('#context', /Inspect track 14/)
  await press('g')
  await tick(100, 3)
  await walk('w', 1)
  await check('#tour-label', /Guided walk/)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
