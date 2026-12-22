# The City Beneath the City

A short, first-person game set in a winter interpretation of Montréal’s RÉSO. Start at McGill, cross Centre Eaton and Place Ville Marie, then check the departures board at Gare Centrale for the Toronto train. Each journey randomizes the track.

## Play

Open **The City Beneath the City.html** in a browser with WebGL 2. The standalone file works offline. It includes the 3D world, fonts, sounds and postcard art. Each postcard has an optional external link to a historical source.

- **Start journey** gives you two real minutes. The direct passage closes after 45 seconds at 20:55. Take the lift marked Ascenseurs on the left as you cross the mall if you miss the gate.
- **Free roam** keeps both routes open and removes the deadline. Look for a gold diamond in each district. Postcards and your best time are saved locally when browser storage is available.

| Action | Controls |
| --- | --- |
| Walk | W, A, S, D or up and down arrows |
| Look | Drag on the scene or turn with left and right arrows. Click once to capture the mouse. |
| Run | Hold Shift |
| Interact | E, Space or tap the prompt |
| Map and postcard album | M and C |
| Start a guided walk at McGill or stop it | G in Free roam, or press Guided walk. Take over by walking or turning. |
| Hide or restore the interface | H |
| Pause or return | Escape or P |

On touch screens, walk with the left stick and drag on the right to look. The timer pauses in the map, album, help and pause menus.

## Development

Use Node 20.19 or a compatible newer release. Run `npm ci`, then `npm run dev`. The project uses Three.js, Vite, HTML and Web Audio. Station materials, graphic art, window views and sounds are generated in the browser.

Run `npm test` for route and clock checks. Run `npm run build` to generate the static site in `dist` and a portable single-file copy. After building, `npm run smoke` exercises both modes, including the lift, boarding, timeout and all postcards, in a locally installed Chrome. Screenshots go in `.test`.

## Walking the route

Choose Free roam and press **G** for a roughly two-and-a-half-minute walk. The camera turns with the route. You can drag to look around and let go to return to the path. Press **H** for an unobstructed view. If you take over and start the guide again it returns you to McGill. The regular movement controls let you wander, including inside Le Cathcart. The right-hand escalators carry you when standing still.

With the development server running, `GAME_URL=http://127.0.0.1:5173/ node test/angles.mjs` captures inspection views in `.test`. Substitute the local URL printed by Vite. You can append scene names such as `platform down mall pvm cafe hall`.

## Architecture references

- [Musée d’art contemporain, indoor access from the Green Line, pp. 11–13](https://macm.org/app/uploads/2024/03/Ligne-verte-McGillENG.pdf#page=11) shows the turnstiles and exit signs, the descent inside Eaton, the tunnel and the approach to Place Ville Marie.
- [Rail Fans Canada, McGill photographs](https://www.railfans.ca/metro/content/stations/mcgill) informed the red columns, strips of lighting, stone walls and the trackside view.
- [LemayMichaud, Centre Eaton](https://www.lemaymichaud.com/en/projects/centre-eaton) shows the contrast between the open atrium and lower passageways.
- [Art Souterrain route plans, pp. 3–4](https://sigma.iimas.unam.mx/laura/PastCourses/math363-w16/pdf/363/parcours-souterrain_feb2016.pdf#page=3) informed the sequence of turns around Place Ville Marie. [Le Cathcart interior photography](https://www.index-design.ca/article/le-cathcart-restaurants-et-biergarten) informed the red perforated columns, linear skylight and planting.
- [Gare Centrale floor plan, p. 18 of the OCPM presentation](https://ocpm.qc.ca/sites/default/files/pdf/P76/7a8a.pdf#page=18) informed the east entry, track staircases and two flanking aisles. [Concourse photograph](https://commons.wikimedia.org/wiki/File:Inside_the_Gare_Centrale_du_CN,_CN_Central_Station.jpg) informed the flags, transoms, ceiling, frieze and floor.

This is an original, compressed 3D interpretation. It combines references from different years. Store names and locations, the frieze and maps, the shape of the tunnel, vertical transitions, station fittings and tracks are approximations. The deadline, closing shutter and lift shortcut are game inventions. The scene contains no photographic textures from the reference material.

## Geography and sources

The four real landmarks follow the [McGill to Gare Centrale connection](https://www.voirmontreal.com/en/blog/montreal-underground-city/). The [city’s RÉSO overview](https://montreal.ca/articles/reso-le-reseau-souterrain-de-montreal-13713) describes the larger network. Use the official map for actual travel.

Historical notes draw on [UQAM’s public art archive](https://archive.nt2.uqam.ca/plepuc/en/artwork/la-vie-montr-al-au-xixe-si-cle/index.html), [Chronologie de Montréal](https://chronomontreal.uqam.ca/chronologie/1816-les-terrasses), [NCK](https://nck.ca/realisations/place-ville-marie-1-pvm-tour-principale/) and [Tourisme Montréal](https://www.mtl.org/en/what-to-do/city/central-station). Third-party license notices for Three.js, Anton, DM Sans and IBM Plex Mono are embedded in the portable build.


