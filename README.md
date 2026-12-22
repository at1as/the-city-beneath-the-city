# The City Beneath the City

A 1:1 first-person reconstruction of Montréal’s underground city (RÉSO), running continuously from Centre Eaton through Place Ville Marie, Gare Centrale, Place Bonaventure, Square-Victoria–OACI, Palais des congrès, Place-d’Armes, and Complexe Guy-Favreau, branching indoors to Complexe Desjardins (2.36 km) or outdoors via Rue Saint-Urbain into Chinatown (2.29 km).

One world unit equals one metre. Floor plans, elevations, storefronts, and pedestrian traffic are built from municipal Géobase nodes, STM neighbourhood maps, building floor plans, photographs, and walking footage. See [SOURCES.md](SOURCES.md) for survey controls and references.

## Modes & Trials

Opening the app starts at **Centre Eaton** with a mode and route picker:

- **Find your way** — No GPS line on the minimap. Read the Montréal overhead signs and check the architectural map (`M`) to reach your destination. Progressive hints (`I`) give a signpost clue, a 10-second floor arrow, or a map route reveal.
- **Guided** — Displays a live directional compass, a 3D floor chevron ahead along the corridor, the route line on both maps, and hands-free auto-walk (`Walk` / `Space`).
- **Timed trial** — Reach the destination before commuter par time runs out.
- **No-touch trial** — Reach the destination without bumping walls, kiosks, planters, or passing commuters.
- **Random X → Y** — Generates a random landmark-to-landmark route across the 10-stop network.

Switch modes or pick a new route anytime from the **Mode** menu in the bottom dock.

## Controls & Audio

- **Move:** `WASD` or arrow keys (touch joystick on mobile); drag to look around.
- **Auto-walk:** `Space` or **Walk** (switches to Guided mode if paused in a manual mode).
- **Speed:** `Shift` or the speed button cycles `1×`, `4×`, and `12×`.
- **Map:** `M` or click the minimap to view the network plan, jump between landmarks, or inspect individual leg floor plans.
- **Hint:** `I` or **Hint** (in manual modes).
- **Sound:** Procedural Web Audio soundscape (surface-aware footsteps, hall reverb in Gare Centrale and Grande-Place, Fontaine Boréale water rush, outdoor street ambiance). Toggle with `U` or the speaker button.
- **Hide UI:** `H` toggles the HUD.

## Direct Links

Deep links open directly in Guided mode at any route or metre offset:

- `/?walk=eaton-desjardins` — Centre Eaton → Complexe Desjardins (2,357 m)
- `/?walk=eaton-chinatown` — Centre Eaton → Chinatown (2,286 m, last 136 m outdoors)
- `/?walk=eaton-desjardins&at=588` — Jump to a specific distance in metres (e.g. Gare Centrale)
- `/?walk=palais` — Palais des congrès → Place-d’Armes (231 m)
- `/?walk=desjardins`, `/?walk=guy-favreau`, `/?walk=chinatown`, `/?walk=saint-urbain`

## Hosted site and analytics

The public build uses the same Google Analytics 4 stream as *Everything Must Go*. It configures one automatic page view per document load on the configured HTTPS path under `jasonwillems.com` or its subdomains. The reported page URL is the canonical game URL. Route offsets, mode switches, checkpoints and saved results have no custom tracking events. The game runs when the tag is blocked.

For a manual deployment, set `PAGES_URL` to the actual public directory. To reproduce the browser checks with the example address, run these commands after `npm ci`.

```sh
PAGES_URL=https://www.jasonwillems.com/the-city-beneath-the-city/ npm run build
npm run test:site
```

The Chrome test serves the built files locally and intercepts every request, including the Google tag. It sends no test visits. The Pages workflow takes the URL from GitHub Pages and only deploys from a public repository’s `main` branch.

Host `index.html`, `assets/`, `cover.jpg` and `sitemap.xml` together from `dist/`. The search metadata, structured game description, link previews and sitemap share one URL across all route links. The 1200 × 630 cover shows Grande-Place in the game. The standalone HTML, development server and builds without `PAGES_URL` omit Analytics.

## Development

Requires Node 20.19+.

```sh
npm ci
npm run dev
npm test
npm run build
npm run smoke
```

`npm run build` produces:
- `dist/index.html` + `dist/assets/` — fast web bundle (~340 KB gzipped JS, external WebP/binary assets, progressive crowd loading).
- `dist/The City Beneath the City.html` — self-contained offline HTML build.
- GeoJSON route and landmark export via `export.mjs`.

The earlier timed prototype is preserved at `journey.html` (documented in [JOURNEY.md](JOURNEY.md)).
