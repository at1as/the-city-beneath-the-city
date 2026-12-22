# The City Beneath the City

**[Play in your browser](https://www.jasonwillems.com/the-city-beneath-the-city/)** · [Run locally](#run-locally) · [Take the long way](docs/walkthrough.md) · [Sources](SOURCES.md)

**Can you get from Centre Eaton to Gare Centrale using only the signs?** Walk Montréal’s underground city (RÉSO) at 1:1 scale, from the shops under Sainte-Catherine to the railway concourse and beyond.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="public/cover.jpg">
  <img src="docs/images/walk.webp" width="100%" alt="A first-person walk through Centre Eaton, past the departures board at Gare Centrale, down a street in Chinatown and into Grande-Place at Complexe Desjardins.">
</picture>

What fascinates me about places like Kowloon Walled City is how people learn their way around. In Montréal, you can step through a pair of glass doors, follow a bend in a shopping arcade and suddenly find yourself in a railway station. I wanted to see how much of that journey you could recognize with the map put away.

## Pick a walk

Press **Start** for the 594 m walk to Gare Centrale. Choose **Guided tour** to follow the arrow hands-free, or **Modes & routes** to go farther.

Both long walks pass through Place Ville Marie, Gare Centrale, Place Bonaventure, Square-Victoria–OACI, Palais des congrès and Place-d’Armes. The paths split at Complexe Guy-Favreau.

| Destination | From Centre Eaton | The last stretch |
| --- | ---: | --- |
| Complexe Desjardins | 2,357 m | Stay underground, cross beneath René-Lévesque and emerge beside the Grande-Place fountain. |
| Chinatown | 2,286 m | Step out onto Saint-Urbain and walk the final 136 m in daylight. |

## Run locally

Use Node.js 20.19 or later and a browser with WebGL 2.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. With the default port, you can jump straight to [Complexe Desjardins](http://127.0.0.1:5173/?walk=eaton-desjardins) or [Chinatown](http://127.0.0.1:5173/?walk=eaton-chinatown) from Centre Eaton. Press **Space** or tap **Walk** to start moving.

## Controls

| Action | Keyboard or mouse | Touch |
| --- | --- | --- |
| Move and look | `WASD` or arrow keys, drag to look | Move the joystick and drag the scene |
| Open the map | `M` or click the minimap | Tap the minimap |
| Choose a mode or route | `G` | Tap the mode name |
| Get a hint | `I` | Tap **Hint** |
| Follow the route or pause | `Space` | Tap **Walk** or **Pause** |
| Cycle 1×, 4× and 12× | `Shift` | Tap the current speed |
| Toggle sound | `U` | Tap the speaker |
| Show or hide controls | `H` | Use the corner icon where available |

**Find your way** leaves the route line off the minimap. If you get lost, request a signpost clue, a ten-second floor arrow or the route on the map. **Guided** adds a compass, a floor arrow and a marked route. Try **Timed trial** to beat a commuter’s pace or **No-touch trial** to weave between people and obstacles without a bump. **Random X → Y** picks two landmarks for you.

## Build and test

```sh
npm test
npm run build
npm run smoke
```

The build produces a web version in `dist/`, a self-contained `dist/The City Beneath the City.html` that opens offline and a `dist/Montreal-RESO.geojson` route export. The web version loads pedestrians in the background. The smoke tests require Google Chrome and walk both routes from the standalone file.

## How the walk was built

One world unit equals one metre. The façades, signs, level changes and crowds draw on municipal Géobase data, STM maps, floor plans, photographs and walking tours. Details such as shop interiors, exact stair heights and crowd behaviour are interpretations. Doors and routes can change in the real city.

- [Survey controls, floor plans and reference footage](SOURCES.md)
- [Rendering, sound and pedestrian improvements](REALISM-AUDIT.md)
- [Third-party licences and credits](public/THIRD-PARTY-NOTICES.txt) for Three.js, fflate, fonts, maps, surface scans and pedestrian assets. Both editions include a copy under **About → Licences**.
- [Earlier timed prototype](JOURNEY.md) in `journey.html`.

## Hosted site and analytics

The hosted opening shows a still from Centre Eaton. Choosing **Start**, **Guided tour** or **Modes & routes** loads the 3D scene and continues with that choice. Links with `?walk=` load the requested route immediately. The standalone file and development server keep the live 3D introduction.

The public build uses the same Google Analytics 4 stream as *Everything Must Go*. It configures one automatic page view per document load on the configured HTTPS path under `jasonwillems.com` or its subdomains. The reported page URL is the canonical game URL. Route offsets, mode switches, checkpoints and saved results have no custom tracking events. The game runs when the tag is blocked.

For a manual deployment, set `PAGES_URL` to the actual public directory. To reproduce the browser checks with the example address, run these commands after `npm ci`.

```sh
PAGES_URL=https://www.jasonwillems.com/the-city-beneath-the-city/ npm run build
npm run test:site
```

The Chrome test serves the built files locally and intercepts every request, including the Google tag. It sends no test visits. The Pages workflow takes the URL from GitHub Pages and only deploys from a public repository’s `main` branch.

Host `index.html`, `assets/`, `cover.jpg`, `THIRD-PARTY-NOTICES.txt` and `sitemap.xml` together from `dist/`. The search metadata, structured game description, link previews and sitemap share one URL across all route links. The 1200 × 630 cover shows Grande-Place in the game. The standalone HTML, development server and builds without `PAGES_URL` omit Analytics.

### After deployment

- Open the live page and a route link on an actual phone. Tap **Start**, walk a few steps and check that **About → Licences** downloads the text file.
- Check the live link preview for the game title and the [Grande-Place cover](public/cover.jpg). The homepage and both routes should share the same card.
- Once [the sitemap](https://www.jasonwillems.com/the-city-beneath-the-city/sitemap.xml) opens at its public URL, [submit it in Google Search Console](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap#addsitemap).
- To verify the existing tag, check the game path in GA4 Realtime after a real visit.
