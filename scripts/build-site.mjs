import { readFile, writeFile } from 'node:fs/promises'

// Run after pack.mjs so the portable HTML never contains a tracking tag
// or depends on the production site address.
const address = process.env.PAGES_URL
if (address) {
  const home = new URL(address)
  if (!['http:', 'https:'].includes(home.protocol) || home.username || home.password || home.search || home.hash) {
    throw new Error('PAGES_URL must be the public HTTP(S) directory URL without credentials, query or hash')
  }
  home.pathname = home.pathname.replace(/\/*$/, '/')
  const url = home.href.replaceAll('&', '&amp;')
  const image = new URL('cover.jpg', home)
  const alt = 'The City Beneath the City. Walkers cross the Grande-Place beside the fountain at Complexe Desjardins.'
  const game = {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: 'The City Beneath the City',
    url: home.href,
    image: image.href,
    description: 'Explore Montréal’s Underground City (RÉSO) on foot. Navigate by the signs, take a guided walk or try a timed or no-touch trial.',
    author: { '@type': 'Person', name: 'Jason Willems', url: 'https://www.jasonwillems.com/' },
    inLanguage: ['en-CA', 'fr-CA'],
    alternateName: 'La ville sous la ville',
    gamePlatform: 'Web browser',
    playMode: 'https://schema.org/SinglePlayer',
    isAccessibleForFree: true,
  }

  const tags = [
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${url}cover.jpg" />`,
    '<meta property="og:image:type" content="image/jpeg" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${alt}" />`,
    `<meta name="twitter:image" content="${url}cover.jpg" />`,
    `<meta name="twitter:image:alt" content="${alt}" />`,
    `<script type="application/ld+json">${JSON.stringify(game)}</script>`,
  ]
  // Share the Everything Must Go stream only on Jason's HTTPS domain.
  if (home.protocol === 'https:' && !home.port &&
      (home.hostname === 'jasonwillems.com' || home.hostname.endsWith('.jasonwillems.com'))) {
    const loader = await readFile(new URL('./analytics.js', import.meta.url), 'utf8')
    tags.push(`<script data-site="${url}" data-measurement-id="G-Q5N6H3PVG2">\n${loader}</script>`)
  }

  const html = await readFile('dist/index.html', 'utf8')
  if (!html.includes('</head>') || html.includes('rel="canonical"')) {
    throw new Error('Expected a fresh Vite build with a single head and no canonical link')
  }
  // Keep the direct entry for local builds and the already packed offline game.
  const launcher = await readFile(new URL('./entrance.js', import.meta.url), 'utf8')
  const style = await readFile(new URL('./entrance.css', import.meta.url), 'utf8')
  tags.push(`<style>\n${style}</style>`)
  const entry = /<script type="module"[^>]* src="([^"]+)"><\/script>/
  if (!entry.test(html)) throw new Error('Missing game module')
  const hosted = html.replace(entry, (_, src) =>
    `<script type="module" data-game-module="${src}">\n${launcher}</script>`)
  await writeFile('dist/index.html', hosted.replace('</head>', () => tags.join('\n    ') + '\n  </head>'))
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${url}</loc></url>
</urlset>
`)
}
