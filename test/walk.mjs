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
const page = await browser.newPage({ viewport: { width: 1260, height: 780 }, deviceScaleFactor: 1 })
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
const capture = async (id) => {
  await page.screenshot({ path: '.test/walk-' + id + '.jpg', quality: 88, timeout: 30000 })
  console.log(id, await read('h1'), await read('#distance'))
}
const jump = async (id) => {
  await press('m')
  await click('#stops [data-id="' + id + '"]')
  await tick()
}
try {
  await page.goto(pathToFileURL(process.cwd() + '/dist/The City Beneath the City.html').href + '?walk=palais')
  for (let i = 0; i < 100 && (await page.locator('#loading').count()); i++) {
    if (errors.length) throw errors[0]
    await page.waitForTimeout(100)
  }
  assert.equal(await page.locator('#loading').count(), 0)
  await tick()
  await capture('astart')
  assert.match(await read('#distance'), /231 m/)
  await click('#map')
  assert.equal(await page.locator('#waypoints button').count(), 15)
  await capture('amap')
  await page.setViewportSize({ width: 390, height: 844 })
  await tick()
  await capture('amobile')
  await page.setViewportSize({ width: 1260, height: 780 })
  await press('m')
  await press('Shift')
  await press('Shift')
  await press('Space')
  let aprev = 0
  for (const [frame, label] of [
    [4, 'aenter'],
    [10, 'agarden'],
    [15, 'acafe'],
    [21, 'atrees'],
    [29, 'awindow'],
    [36, 'aend'],
    [43, 'across'],
    [51, 'abillets'],
    [58, 'acounters'],
    [66, 'apassage'],
    [73, 'asalon'],
    [78, 'apendants'],
    [83, 'adoors'],
    [86, 'aportal'],
    [91, 'aturn'],
    [95, 'asteps'],
    [99, 'abridge'],
    [102, 'aland'],
    [104, 'abrick'],
    [106, 'adown'],
    [112, 'ametro'],
  ]) {
    await tick(125, frame - aprev)
    aprev = frame
    await capture(label)
  }
  assert.match(await read('#distance'), /arrived/i)
  assert.equal(await read('h1'), 'Place-d’Armes')
  await press('Space')
  for (const [n, label] of [
    [1, 'areverse'],
    [1, 'aback'],
    [6, 'aexit'],
    [5, 'adoorsback'],
    [44, 'awest'],
    [14, 'ahall'],
  ]) {
    await tick(200, n)
    await capture(label)
  }
  assert.match(await read('#distance'), /arrived/i)
  assert.equal(await read('#goal'), 'Palais des congrès')
  await press('Shift')
  await press('m')
  await click('#waypoints button:nth-child(4)')
  await tick()
  await capture('aforest')
  assert.equal(await read('h1'), 'Palais des congrès')
  await press('m')
  await click('#waypoints button:nth-child(7)')
  await tick()
  await capture('atickets')
  await press('m')
  await click('#waypoints button:nth-child(13)')
  await tick()
  await capture('ajunction')
  await press('m')
  await selectLeg('pal')
  await click('#waypoints button:first-child')
  await tick()
  await capture('pstart')
  assert.match(await read('#distance'), /318 m/)
  await click('#map')
  assert.equal(await page.locator('#waypoints button').count(), 15)
  await capture('palmap')
  await page.setViewportSize({ width: 390, height: 844 })
  await tick()
  await capture('palmobile')
  await page.setViewportSize({ width: 1260, height: 780 })
  await press('m')
  await press('Shift')
  await press('Shift')
  await press('Space')
  let lp = 0
  for (const [frame, label] of [
    [5, 'pstairs'],
    [11, 'pdoors'],
    [15, 'pramp'],
    [21, 'pbend'],
    [28, 'pwhite'],
    [41, 'pblue'],
    [48, 'pcurve'],
    [51, 'prayons'],
    [54, 'pcore'],
    [60, 'peast'],
    [75, 'psky'],
    [81, 'ptwin'],
    [88, 'phall'],
    [106, 'pdisplay'],
    [115, 'pcross'],
    [121, 'psteps'],
    [126, 'pyellow'],
    [133, 'pturn'],
    [137, 'plift'],
    [141, 'pup'],
    [146, 'pentry'],
    [149, 'priopelle'],
    [154, 'pfacade'],
  ]) {
    await tick(125, frame - lp)
    lp = frame
    await capture(label)
  }
  assert.match(await read('#distance'), /arrived/i)
  assert.equal(await read('h1'), 'Palais des congrès')
  await press('Space')
  for (const [n, name] of [
    [5, 'pbackhall'],
    [3, 'pbacklift'],
    [9, 'pbackcitron'],
    [16, 'pbackcdp'],
    [27, 'pbackblue'],
    [24, 'pbackglass'],
    [10, 'pbackstm'],
    [2, 'pbackend'],
  ]) {
    await tick(200, n)
    await capture(name)
  }
  assert.equal(await read('#goal'), 'Square-Victoria–OACI')
  assert.match(await read('#distance'), /arrived/i)
  await press('Shift')
  await press('m')
  assert.equal(await page.locator('#legSwitch').inputValue(), 'pal')
  await click('#waypoints button:nth-child(6)')
  await tick()
  assert.equal(await read('h1'), 'Édifice Jacques-Parizeau')
  await capture('protunda')
  await press('m')
  await click('#waypoints button:nth-child(15)')
  await tick()
  assert.equal(await read('h1'), 'Palais des congrès')
  await press('m')
  await selectLeg('vic')
  await click('#waypoints button:first-child')
  await tick()
  await capture('east-start')
  assert.match(await read('#distance'), /457 m/)
  await click('#map')
  assert.equal(await page.locator('#waypoints button').count(), 15)
  await capture('vicmap')
  await page.setViewportSize({ width: 390, height: 844 })
  await tick()
  await capture('vicmobile')
  await page.setViewportSize({ width: 1260, height: 780 })
  await press('m')
  await press('Shift')
  await press('Shift')
  await press('Space')
  let vprev = 0
  for (const [frame, label] of [
    [6, 'east-turn'],
    [9, 'east-pair'],
    [13, 'east-foyer'],
    [31, 'east-low'],
    [42, 'east-bend'],
    [49, 'window'],
    [54, 'street-door'],
    [59, 'stair-down'],
    [61, 'threshold'],
    [63, 'portal'],
    [72, 'passage'],
    [87, 'kink'],
    [102, 'climb'],
    [113, 'landing'],
    [127, 'oaci'],
    [138, 'court'],
    [146, 'court-end'],
    [157, 'truss'],
    [161, 'roof'],
    [170, 'gallery-end'],
    [177, 'indigo'],
    [181, 'gates'],
    [186, 'tiles'],
    [195, 'stm'],
    [200, 'stm-turn'],
    [203, 'stm-down'],
    [214, 'junction'],
    // At 12× allow a frame after arrival for the 160 ms distance display refresh.
    [219, 'victoria'],
  ]) {
    await tick(125, frame - vprev)
    vprev = frame
    await capture(label)
  }
  assert.match(await read('#distance'), /arrived/i)
  assert.equal(await read('h1'), 'Square-Victoria–OACI')
  await press('Space')
  await tick(200, 1)
  await capture('stairs-up')
  await tick(200, 2)
  await capture('stm-up')
  await tick(200, 8)
  await capture('mosaic-back')
  await tick(200, 5)
  await capture('doors-back')
  await tick(200, 12)
  await capture('roof-back')
  await tick(200, 111)
  assert.equal(await read('#goal'), 'Place Bonaventure')
  assert.match(await read('#distance'), /arrived/i)
  await press('Shift')
  await press('m')
  await selectLeg('vic')
  await click('#waypoints button:nth-child(12)')
  await tick()
  assert.equal(await read('h1'), 'Maison de l’OACI')
  await press('m')
  await selectLeg('vic')
  await click('#waypoints button:nth-child(11)')
  await tick()
  await capture('windows-look')
  await press('m')
  await selectLeg('bona')
  await click('#waypoints button:first-child')
  await tick()
  await capture('west-exit')
  assert.match(await read('#distance'), /340 m/)
  await press('m')
  assert.equal(await page.locator('#waypoints button').count(), 13)
  await capture('bonamap')
  await page.setViewportSize({ width: 390, height: 844 })
  await tick()
  await capture('mobilebona')
  await page.setViewportSize({ width: 1260, height: 780 })
  await tick()
  await press('m')
  await press('Shift')
  await press('Shift')
  await press('Space')
  let prior = 0
  for (const [frame, label] of [
    [5, 'stationdoor'],
    [8, 'bentley'],
    [12, 'rem'],
    [17, 'screens'],
    [21, 'bendb'],
    [28, 'posters'],
    [36, 'flowers'],
    [44, 'muralb'],
    [50, 'doorb'],
    [54, 'descendb'],
    [57, 'escalatorb'],
    [61, 'brick'],
    [65, 'passage-door'],
    [69, 'glass'],
    [74, 'vua'],
    [80, 'green'],
    [88, 'block'],
    [93, 'ascent'],
    [97, 'ascentmid'],
    [105, 'gallerywest'],
    [110, 'portail'],
    [117, 'west-lobby'],
    [120, 'lobby'],
    [129, 'maple'],
    [140, 'garden'],
    [157, 'east'],
    [163, 'bonaventure'],
  ]) {
    await tick(125, frame - prior)
    prior = frame
    await capture(label)
  }
  assert.match(await read('#distance'), /arrived/i)
  assert.equal(await read('h1'), 'Place Bonaventure')
  await press('Space')
  await tick(200, 105)
  assert.equal(await read('#goal'), 'Gare Centrale')
  assert.match(await read('#distance'), /arrived/i)
  await click('#speed')
  await press('m')
  await selectLeg('bona')
  await click('#waypoints button:nth-child(7)')
  await tick()
  assert.equal(await read('h1'), 'Le Passage')
  await press('m')
  await click('#waypoints button:nth-child(11)')
  await tick()
  await capture('lobby-view')
  for (const [number, name] of [
    [2, 'rem-view'],
    [4, 'art-view'],
    [8, 'arcade-view'],
  ]) {
    await press('m')
    await click('#waypoints button:nth-child(' + number + ')')
    await tick()
    await capture(name)
  }
  await press('m')
  await selectLeg('rail')
  await click('#waypoints button:first-child')
  await tick()
  await capture('galerie')
  assert.match(await read('#distance'), /329 m/)
  await press('m')
  assert.equal(await page.locator('#waypoints button').count(), 11)
  await capture('railmap')
  await press('m')
  await click('#speed')
  await click('#speed')
  await press('Space')
  let previous = 0
  for (const [k, name] of [
    [33, 'renaud'],
    [44, 'cathcart'],
    [51, 'pharmaprix'],
    [68, 'pharmacy'],
    [80, 'coffee'],
    [85, 'bend'],
    [91, 'nouveau'],
    [95, 'hotel'],
    [98, 'top'],
    [101, 'descend'],
    [105, 'mural'],
    [110, 'halles'],
    [115, 'moisson'],
    [119, 'turn'],
    [124, 'saq'],
    [132, 'secondcup'],
    [138, 'market'],
    [146, 'entry'],
    [151, 'hall'],
    [154, 'viasouth'],
    [158, 'gare'],
  ]) {
    await tick(125, k - previous)
    previous = k
    await capture(name)
  }
  assert.match(await read('#distance'), /arrived/i)
  assert.equal(await read('h1'), 'Gare Centrale')
  await press('Space')
  await tick(200, 99)
  assert.equal(await read('#goal'), 'Place Ville Marie')
  assert.match(await read('#distance'), /arrived/i)
  await click('#speed')
  await press('m')
  await selectLeg('eaton')
  await click('#waypoints button:first-child')
  await tick()
  await capture('eaton')
  assert.match(await read('#distance'), /265 m/i)
  const frame = () => page.locator('#miniPlane').getAttribute('transform')
  const startFrame = await frame()
  await page.locator('#map').click()
  assert.ok(await page.locator('#mapDialog').isVisible())
  assert.ok(await page.locator('#detailMap').isVisible())
  await capture('shortmap')
  await click('#areaSwitch')
  assert.ok(await page.locator('#drawing').isVisible())
  await press('m')
  await click('#speed')
  await click('#speed')
  await page.focus('#view')
  await press('Space')
  let at = 0
  for (const [step, name] of [
    [7, 'atrium'],
    [27, 'centre'],
    [34, 'tunnel'],
    [40, 'globo'],
    [46, 'climb'],
    [52, 'mcgill'],
    [61, 'arcade'],
    [73, 'shops'],
    [81, 'td'],
    [87, 'vestibule'],
    [95, 'bank'],
    [104, 'inside'],
    [107, 'mac'],
    [128, 'pvm'],
  ]) {
    await tick(125, step - at)
    at = step
    await capture(name)
  }
  assert.notEqual(await frame(), startFrame)
  assert.match(await read('#distance'), /arrived/i)
  await press('m')
  await press('m')
  await click('#play')
  await tick(200, 81)
  assert.match(await read('#distance'), /arrived/i)
  assert.equal(await read('#goal'), 'Centre Eaton')
  await press('m')
  await click('#waypoints button:nth-child(5)')
  await tick()
  assert.match(await read('h1'), /1253 McGill College/)
  await press('m')
  await click('#waypoints button:first-child')
  await tick()
  await click('#speed')
  await click('#dest')
  await click('#options button:nth-child(2)')
  assert.equal(await read('#goal'), 'Chinatown')
  assert.match(await read('#distance'), /2\.29 km/i)
  await click('#dest')
  await click('#options button:nth-child(1)')
  await press('m')
  await capture('map')
  await press('m')
  await click('#speed')
  await click('#speed')
  await press('Space')
  await tick(200, 4)
  await capture('moving')
  await press('Space')
  for (const id of [1, 2, 4, 6, 8, 10, 11, 12]) {
    await jump(id)
    await capture('stop' + id)
    if (id === 6) {
      await press('Space')
      await tick(200, 23)
      await capture('palais')
      await tick(200, 6)
      await capture('gallery')
      await press('Space')
    }
    if (id === 11) {
      await click('#map')
      await capture('smap')
      assert.equal(await page.locator('#legSwitch').inputValue(), 'street')
      for (const [index, shot] of [
        [11, 'ssquare'],
        [14, 'sjade'],
        [8, 'sdoor'],
      ]) {
        await click('#waypoints button:nth-child(' + index + ')')
        await tick()
        await capture(shot)
        if (index !== 8) await press('m')
      }
      assert.match(await read('#distance'), /136 m/)
      await press('Space')
      for (const [count, shot] of [
        [13, 'crossing'],
        [7, 'harmonie'],
        [12, 'jade'],
        [11, 'clark'],
      ]) {
        await tick(200, count)
        await capture(shot)
      }
      assert.match(await read('#distance'), /arrived/i)
    }
  }
  await jump(8)
  await click('#dest')
  await click('#options button:first-child')
  await press('Space')
  await tick(200, 96)
  assert.match(await read('#distance'), /arrived/i)
  await capture('fountain')
  await click('#dest')
  await click('#options button:nth-child(2)')
  await press('Space')
  await tick(200, 96)
  assert.match(await read('h1'), /Guy-Favreau|Saint-Urbain/)
  await tick(200, 70)
  assert.match(await read('#distance'), /arrived/i)
  assert.match(await read('h1'), /Quartier chinois/)
  await click('#play')
  await tick(200, 6)
  assert.equal(await read('#goal'), 'Centre Eaton')
  await page.keyboard.down('w')
  await tick(70, 4)
  await page.keyboard.up('w')
  await tick(200)
  assert.equal(await read('#play span'), 'Walk')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(300)
  await tick()
  await capture('mobile')
  await press('m')
  assert.equal(await page.locator('#legSwitch').inputValue(), 'street')
  assert.equal(await page.locator('#waypoints button').count(), 16)
  assert.equal(await page.locator('#streetSources a').count(), 18)
  assert.doesNotMatch(await read('#alignment'), /Inferred/)
  assert.match(await read('#alignment'), /Plan · 146\.1 m/)
  assert.match(
    await page.locator('#streetSources a').first().getAttribute('href'),
    /bgis\.com.*pdf#page=2/,
  )
  assert.match(await read('#waypoints'), /015/)
  await capture('mobileStreet')
  await click('#areaSwitch')
  assert.ok(await page.locator('#stops').isVisible())
  await capture('mobilemap')
  await click('#areaSwitch')
  await selectLeg('eaton')
  await capture('mobiledetail')
  assert.ok(!(await page.locator('#stops').isVisible()))
  assert.ok(await page.locator('#waypoints').isVisible())
  await click('#waypoints button:first-child')
  await tick()
  await capture('mobileeaton')
  await press('m')
  await selectLeg('guy')
  await capture('gmobtest')
  assert.equal(await page.locator('#waypoints button').count(), 15)
  assert.equal(await page.locator('#guySources a').count(), 8)
  await click('#waypoints button:first-child')
  await tick()
  assert.match(await read('#distance'), /254 m/)
  await page.setViewportSize({ width: 1260, height: 780 })
  await page.waitForTimeout(200)
  await tick()
  await press('m')
  assert.equal(await page.locator('#legSwitch').inputValue(), 'guy')
  await press('m')
  await press('Space')
  await tick(200, 78)
  assert.match(await read('#distance'), /arrived/i)
  assert.equal(await read('#goal'), 'Guy-Favreau')
  await press('Space')
  await tick(200, 78)
  assert.match(await read('#distance'), /arrived/i)
  assert.equal(await read('#goal'), 'Place-d’Armes')
  await press('m')
  await selectLeg('des')
  assert.equal(await page.locator('#waypoints button').count(), 15)
  assert.equal(await page.locator('#desSources a').count(), 9)
  assert.equal(await page.locator('#desSources a[href*="1340158376"]').count(), 1)
  assert.doesNotMatch(await read('#alignment'), /Inferred/)
  await click('#waypoints button:first-child')
  await tick()
  assert.match(await read('#distance'), /247 m/)
  await press('m')
  assert.equal(await page.locator('#legSwitch').inputValue(), 'des')
  await capture('desMap')
  await press('m')
  await press('Space')
  await tick(200, 45)
  await capture('desLift')
  await tick(200, 32)
  assert.match(await read('#distance'), /arrived/i)
  assert.equal(await read('#goal'), 'Complexe Desjardins')
  await press('Space')
  await tick(200, 78)
  assert.match(await read('#distance'), /arrived/i)
  assert.equal(await read('#goal'), 'Guy-Favreau')
  await press('m')
  await selectLeg('street')
  await click('#waypoints button:first-child')
  await tick()
  assert.match(await read('#distance'), /286 m/)
  assert.equal(await read('#goal'), 'Chinatown')
  await press('m')
  assert.equal(await page.locator('#legSwitch').inputValue(), 'street')
  await press('m')
  await press('Space')
  await tick(200, 24)
  await capture('eastGallery')
  await tick(200, 18)
  await capture('eastGlass')
  await tick(200, 46)
  assert.match(await read('#distance'), /arrived/i)
  assert.equal(await read('#goal'), 'Chinatown')
  await press('Space')
  await tick(200, 38)
  await capture('eastReturn')
  await tick(200, 50)
  assert.match(await read('#distance'), /arrived/i)
  assert.equal(await read('#goal'), 'Guy-Favreau')
  await press('Space')
  assert.equal(await read('#goal'), 'Chinatown')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
