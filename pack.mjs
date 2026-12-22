import { readFile, writeFile } from 'node:fs/promises'

const load = (f) => readFile('dist/' + f, 'utf8')
let html = await load('index.html')
const mimes = {
  bin: 'application/octet-stream',
  webp: 'image/webp',
  png: 'image/png',
  svg: 'image/svg+xml',
}
const resource = async (name, mime) =>
  'data:' + mime + ';base64,' + (await readFile('dist/' + name)).toString('base64')
let js = await load(html.match(/src="\.\/(assets\/[^"]+\.js)"/)[1])
for (const [expr, name] of js.matchAll(
  /new URL\("([^"]+\.(?:bin|webp|png|svg))",import\.meta\.url\)\.href/g,
)) {
  const ext = name.split('.').pop()
  const dataUri = await resource('assets/' + name, mimes[ext] ?? 'application/octet-stream')
  js = js.replace(expr, () => JSON.stringify(dataUri))
}
let css = await load(html.match(/href="\.\/(assets\/[^"]+\.css)"/)[1])
for (const [url, name] of css.matchAll(/url\(\.\/([^)]*?\.woff2?)\)/g)) {
  css = css.replace(
    url,
    'url(' + (await resource('assets/' + name, 'font/' + name.split('.').pop())) + ')',
  )
}
const logo = html.match(/href="\.\/(assets\/[^"]+\.svg)"/)[1]
html = html
  .replace('./' + logo, await resource(logo, 'image/svg+xml'))
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
  .replace(
    /<script type="module".*?<\/script>/,
    () => '<script type="module">' + js.replaceAll('</script', '<\\/script') + '</script>',
  )
// Keep the full notices accessible from About even on a disconnected machine.
const notices = 'THIRD-PARTY-NOTICES.txt'
const download = await resource(notices, 'text/plain;charset=utf-8')
const link = `href="./${notices}" download`
if (!html.includes(link)) throw new Error('Missing licence link in the game')
html = html.replace(link, `href="${download}" download="${notices}"`)
await writeFile('dist/The City Beneath the City.html', html)
console.log('Standalone game built.')
