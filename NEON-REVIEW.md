# The City Beneath the City
## Independent review for Neon

Review the current working files and the running experience. Leave the project unchanged and return findings first. Use the initial commit as the baseline and review the entire project, including files with no pending changes.

### What Jason is trying to make

The fascination behind this project is the same one that draws Jason to Kowloon Walled City. How does a place this intricate fit together, and what does it feel like to find your way through it on foot? The subject here is Montréal’s RÉSO. The reward is recognizing a real place and discovering how one familiar building connects to the next.

The aim is a continuous first-person reconstruction at one world unit per metre. The best test is whether someone who knows the route could put the map away, recognize where they are and anticipate the next turn. Preserve the quiet stretches, awkward bends, changes of level, bilingual wayfinding where it exists, and the differences between buildings. Leave game mechanics out of scope.

### Start with the walk

Read `README.md` and use `SOURCES.md` as the evidence index. The active entry point is `index.html` → `src/walk/main.js`. The older timed experience in `journey.html` and `src/main.js` is separate.

Use the existing dev server if available. On a fresh copy, use Node 20.19.0 from `.nvmrc`, run `npm ci`, then `npm run dev -- --port 5188`. Open both links in a WebGL 2 browser. The bare homepage starts partway through the network.

- [Eaton to Complexe Desjardins](http://127.0.0.1:5188/?walk=eaton-desjardins) leads to the Grande-Place fountain over 2,357 modelled metres.
- [Eaton to Chinatown](http://127.0.0.1:5188/?walk=eaton-chinatown) leads to Clark over 2,286 modelled metres, including about 136 m outdoors.

Both follow Centre Eaton → Place Ville Marie → Gare Centrale → Place Bonaventure → Square-Victoria–OACI → Palais des congrès → Place-d’Armes → Complexe Guy-Favreau. From there one crosses under René-Lévesque to Desjardins. The other exits onto Saint-Urbain and follows De La Gauchetière Ouest.

Press **Space** to walk or pause. **Shift** cycles 1×, 4× and 12×. Drag to look, use **WASD** to explore, **M** to expand the minimap and **H** to hide the controls. Try both routes end to end. Use faster speeds for coverage, then return to 1× for close inspection. Walk back through a few transitions and step off the guided path. Watch people pass while standing still. Crowd timing changes with your arrival.

### Where to look

| Starting point | What to inspect at 1× |
| --- | --- |
| [Eaton, 4 m](http://127.0.0.1:5188/?walk=eaton-desjardins&at=4) and [PVM, 268 m](http://127.0.0.1:5188/?walk=eaton-desjardins&at=268) | Can you tell the malls apart without the overlay? Watch companions pass, shoppers approach the glass, and reflections change as you turn. |
| [Gare Centrale, 588 m](http://127.0.0.1:5188/?walk=eaton-desjardins&at=588) | Compare the scale of the hall, the board, tracks 19 and 20, sightlines, waiting postures, hands, phones and the way people occupy seats. |
| [Bonaventure, 1,055 m](http://127.0.0.1:5188/?walk=eaton-desjardins&at=1055) and [CDP ramp, 1,373 m](http://127.0.0.1:5188/?walk=eaton-desjardins&at=1373) | Check the stairs, ramps, headroom and door alignment. The CDP ramp already has a documented disagreement of up to 1.81 m with the STM outline. |
| [Palais, 1,786 m](http://127.0.0.1:5188/?walk=eaton-desjardins&at=1786) to [Guy-Favreau, 2,053 m](http://127.0.0.1:5188/?walk=eaton-desjardins&at=2053) | Follow the signs through Place-d’Armes. Does the route make sense in reverse? Check the café, benches and the fork by the east gallery. |
| [René-Lévesque, 2,185 m](http://127.0.0.1:5188/?walk=eaton-desjardins&at=2185) and [Grande-Place, 2,306 m](http://127.0.0.1:5188/?walk=eaton-desjardins&at=2306) | Watch a pair conversing, then compare crowd paths, the change in ceiling height, light and the fountain reveal. |
| [Saint-Urbain, 2,150 m](http://127.0.0.1:5188/?walk=eaton-chinatown&at=2150) and [Chinatown, 2,227 m](http://127.0.0.1:5188/?walk=eaton-chinatown&at=2227) | Check the daylight transition, crossing, façades, tree shadows, restaurant signs, pedestrian density and close passes in both directions. |

### How to judge it

1. **Identify the first moment that breaks the illusion.** Give the route, metre mark, walking direction and what you expected to see. Explain which details genuinely sell the location, too.
2. **Check real-world fidelity.** Compare important findings to the cited floor plans, actual photographs, dated Street View panoramas and timestamped YouTube walks. Prefer matching viewpoints. Distinguish a confirmed error from a plausible estimate, a change over time or a subjective impression. “0 m inferred” refers to evidence for the horizontal route. Heights, finishes, furniture and crowd behaviour still involve estimates. State which sources you could actually inspect.
3. **Give pedestrians particular attention.** The latest pass uses 206 fictional adults, 32 fitted models and six walking styles. Look for repeated faces or outfits, rigid eyes, synchronized motion, foot sliding, floating hands, clipping, unnatural turns, stalled groups or people ignoring each other. Ask whether people appear to have a reason to be there. A station, a quiet connector and a pedestrian street should feel different.
4. **Trace visible issues to code.** Start with `src/walk/`. Check `navigation.js`, `elevations.js`, the individual leg files, `street.js`, `finishes.js` and `optics.js`. For people, check `crowdPlan.js`, `crowdMotion.js`, `personality.js`, `people.js`, `gait.js`, `avatar.js`, `wardrobe.js` and `luggage.js`. Also check loading, frame pacing, detail changes with distance, mobile controls and offline behaviour. Report measurements with the device and browser used.
5. **Verify what you can.** Run `npm test`, then `npm run build`. With Chrome installed, run `mkdir -p .test` and `npm run smoke`. The walk-through test skips many rendered frames. Visual inspection still matters. The optional PDF checks require separate local references. The bundled pedestrian meshes and textures are ready to use.

### Return a concise review

Lead with a candid verdict and the five changes that would most improve the feeling of walking through Montréal. For each finding give impact, a reproducible route link with `&at=` in metres, observed behaviour, supporting evidence or a screenshot, likely file and line if known, the smallest useful fix, and how to verify it. Separate functional regressions from artistic judgments. Close with what to preserve, test results and anything you could not inspect. Avoid generic suggestions that could apply to any 3D game.
