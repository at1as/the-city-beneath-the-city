import { chromium } from 'playwright-core'
import { mkdir, writeFile } from 'node:fs/promises'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const width = Number(process.env.WIDTH) || 880
  const page = await browser.newPage({ viewport: { width, height: Math.round(width * 0.61) } })
  page.on('console', (e) => {
    if (e.type() === 'error') console.log(e.text().slice(0, 1150))
  })
  page.on('pageerror', console.error)
  await mkdir('.test', { recursive: true })
  await page.route('**/src/main.js*', (route) =>
    route.fulfill({ body: '', contentType: 'text/javascript' }),
  )
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:5188/')
  await page.evaluate(async () => {
    const { setupRenderer } = await import('/src/engine.js')
    const { world } = await import('/src/world.js')
    const { height } = await import('/src/route.js')
    const view = document.getElementById('view'),
      r = setupRenderer(view),
      w = world(r.scene)
    window.look = ([x, z, yaw = 0, pitch = 0, t = 2]) => {
      const c = r.camera
      c.position.set(x, height(x, z) + 1.6, z)
      c.rotation.set(pitch, yaw, 0)
      c.fov = 61
      c.updateProjectionMatrix()
      w.update(t, new Set(), 0, c.position, false)
      r.draw(height(x, z))
      const url = view.toDataURL('image/jpeg', 0.96)
      return [url.split(',')[1], r.renderer.info.render.calls, r.renderer.info.render.triangles]
    }
  })
  const points = {
    platform: [-1.25, 9, -0.11, -0.034],
    quai: [1.5, 4, -1.17, 0.05, 22],
    metro: [2.1, 16, 0.16, 0, 3],
    upper: [-1.3, -17.7, -0.21],
    down: [1.4, -28.7, -0.12, -0.26],
    mall: [-0.23, -36.8, -0.17, 0.145],
    stores: [-1, -43.6, 0.24],
    tunnel: [0.6, -60.5],
    stairs: [0.4, -70.7],
    turn: [1.2, -85, -0.75],
    pvm: [0.15, -91.35, -1.58],
    cafe: [29, -99, 1.15, 0.09],
    way: [1.6, -116, 0.045],
    hall: [0.3, -143, -1.64, 0.12],
    gate: [16, -139.8, -0.84, 0.14],
    via: [1, -150.6, -1.44, 0.105],
  }
  const list = process.argv.slice(2)
  for (const [name, point] of Object.entries(points)) {
    if (list.length && !list.includes(name)) continue
    const [data, calls, triangles] = await page.evaluate((p) => window.look(p), point)
    console.log(name, calls, triangles)
    await writeFile('.test/' + name + '.jpg', Buffer.from(data, 'base64'))
  }
} finally {
  await browser.close()
}
