import { readFile, writeFile } from 'node:fs/promises'

const load = (f) => readFile('dist/' + f, 'utf8')
let html = await load('index.html')
const resource = async (name, mime) =>
  'data:' + mime + ';base64,' + (await readFile('dist/' + name)).toString('base64')
const js = await load(html.match(/src="\.\/(assets\/[^"]+\.js)"/)[1])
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
const licenses = await Promise.all(
  ['three', '@fontsource/anton', '@fontsource/dm-sans', '@fontsource/ibm-plex-mono'].map(
    async (pkg) => pkg + '\n' + (await readFile('node_modules/' + pkg + '/LICENSE', 'utf8')),
  ),
)
html += '\n<!--\n' + licenses.join('\n').replaceAll('--', '–') + '\n-->\n'
await writeFile('dist/The City Beneath the City.html', html)
console.log('Standalone game built.')
