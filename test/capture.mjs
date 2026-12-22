import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await mkdir('.test', { recursive: true })
  await page.goto(pathToFileURL('dist/The City Beneath the City.html').href)
  await page.waitForSelector('h1')
  await page.waitForTimeout(950)
  await page.screenshot({ path: '.test/cover.jpg', quality: 94 })
} finally {
  await browser.close()
}
