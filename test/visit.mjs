import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const url = process.env.GAME_URL || pathToFileURL('dist/The City Beneath the City.html').href
const page = await browser.newPage({ viewport: { width: 1320, height: 800 } })
const errors = []
page.on('pageerror', (e) => {
  console.error(e)
  errors.push(e)
})
page.on('console', (msg) => {
  if (msg.type() === 'error') {
    console.error(msg.text().slice(0, 300))
    errors.push(msg.text())
  }
})
page.on('requestfailed', (r) => errors.push(r.url().slice(0, 80)))
const snap = async (name) => {
  await page.waitForTimeout(310)
  await page.screenshot({ path: '.test/' + name + '.jpg', quality: 92 })
}
const click = (action) =>
  page
    .locator('[data-action="' + action + '"]')
    .last()
    .click()
const key = (code) => page.keyboard.press(code)
const check = async (sel, expected) =>
  assert.match((await page.locator(sel).textContent({ timeout: 3000 })) || '', expected)
try {
  await mkdir('.test', { recursive: true })
  await page.goto(url)
  await page.waitForSelector('h1', { timeout: 12000 })
  await page.waitForTimeout(900)
  await snap('menu')
  await click('map')
  await snap('map')
  await key('Escape')
  await click('start')
  await check('#station', /McGill/)
  await snap('play')
  await key('p')
  await check('h2', /Paused/)
  await click('help')
  await check('h2', /Controls/)
  await key('Escape')
  await click('home')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(600)
  await snap('phone')
  await click('free')
  await check('#time', /FREE ROAM/)
  await snap('touch')
  await key('m')
  await snap('smallmap')
  await key('m')
  await key('c')
  await check('h2', /Postcards/)
  assert.deepEqual(errors, [])
  console.log('Desktop and mobile menu, map, controls, journey, pause, free roam, album OK')
} finally {
  await browser.close()
}
