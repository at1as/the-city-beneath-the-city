import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../scripts/build-site.mjs', import.meta.url))
const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const tag = /googletagmanager|data-measurement-id|G-Q5N6H3PVG2/

// Exercise the same build step as the Pages job without modifying dist.
function generate(address) {
  const cwd = mkdtempSync(join(tmpdir(), 'reso-site-'))
  const page = join(cwd, 'dist/index.html')
  const sitemap = join(cwd, 'dist/sitemap.xml')
  try {
    mkdirSync(join(cwd, 'dist'))
    writeFileSync(page, template)
    execFileSync(process.execPath, [script], {
      cwd, env: { ...process.env, PAGES_URL: address }, stdio: 'pipe',
    })
    return { html: readFileSync(page, 'utf8'), xml: existsSync(sitemap) && readFileSync(sitemap, 'utf8') }
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

test('local builds have no hosted metadata, sitemap or analytics', () => {
  const { html, xml } = generate('')
  assert.equal(html, template)
  assert.doesNotMatch(html, tag)
  assert.doesNotMatch(html, /rel="canonical"/)
  assert.equal(xml, false)
})

test('one canonical URL for the game, structured data, sitemap and link previews', () => {
  const home = 'https://www.jasonwillems.com/the-city-beneath-the-city/'
  const { html, xml } = generate(home.slice(0, -1))
  assert.equal(html.match(/rel="canonical"/g).length, 1)
  assert.ok(html.includes(`rel="canonical" href="${home}"`))
  assert.ok(html.includes(`property="og:url" content="${home}"`))
  for (const name of ['og:image', 'twitter:image']) {
    assert.ok(html.includes(`"${name}" content="${home}cover.jpg"`))
  }
  assert.deepEqual(xml.match(/<loc>.*?<\/loc>/g), [`<loc>${home}</loc>`])
  const game = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
  assert.equal(game['@type'], 'VideoGame')
  assert.equal(game.url, home)
  assert.equal(game.image, home + 'cover.jpg')
  assert.match(html, /data-measurement-id="G-Q5N6H3PVG2"/)
})

test('only authorized HTTPS hosts get the GA4 loader', () => {
  for (const url of ['https://jasonwillems.com', 'https://games.jasonwillems.com/']) {
    assert.match(generate(url).html, tag)
  }
  for (const url of [
    'http://jasonwillems.com/', 'https://www.jasonwillems.com:8443/',
    'https://otherjasonwillems.com/', 'https://jasonwillems.com.example.org/',
    'https://at1as.github.io/the-city-beneath-the-city/',
  ]) {
    const { html } = generate(url)
    assert.doesNotMatch(html, tag)
    assert.match(html, /rel="canonical"/)
  }
  for (const invalid of ['file:///local', 'https://example.org/?at=10', 'https://test@example.org/']) {
    assert.throws(() => generate(invalid), /PAGES_URL/)
  }
})
