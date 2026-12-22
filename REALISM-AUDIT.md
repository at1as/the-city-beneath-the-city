# The City Beneath the City — Realism & Polish Audit

Independent review of the continuous 1:1 Montréal RÉSO walkthrough (`src/walk/`), covering both full routes (`?walk=eaton-desjardins` and `?walk=eaton-chinatown`), reverse views, off-path exploration, and Astra Games web readiness.

> **Baseline verdict:** Macro architecture already passes the Montréal recognition test (Gare Centrale, Complexe Desjardins Grande-Place, Les Halles, Place Bonaventure gallery, Palais des congrès, De La Gauchetière Ouest). What breaks the illusion is at eye level within 5 m: an 8-tap point-sampled bloom shader that ghosts every dark sign, pedestrian anatomy/skinning/wardrobe defects, photoreal 2D backdrops fighting primitive 3D props, a handful of corridor/street geometry clips, complete silence, and a 31 MB / ~15 s cold start.

---

## Priority 1 — Eliminate Sign Ghosting (`optics.js`) & Grande-Place Floor Moiré (`engine.js`)
**Category:** Functional rendering regressions · **Impact:** Route-wide visual cleanup across all 2.3 km

- [x] **Replace 8-tap unblurred halo in [`src/walk/optics.js`](src/walk/optics.js#L51-L65)**
  - **Observed:** Every bright white-on-dark sign and departure board (`at=4` *Place Ville Marie*, `at=588` *VIA Départs*, `at=1055` *Place de la Cité internationale*, `at=1786` *Billetterie* / *Aujourd’hui au Palais*, `at=2242` Desjardins poster) has sharp ghost echoes shifted vertically above/below its lettering.
  - **Cause:** `halo` takes 8 discrete full-res point taps up to `0.021 * size.y` px away instead of sampling a blurred buffer.
  - **Fix:** Replaced with a quarter-res 4-tap soft-knee downsample + 2-pass separable 9-tap Gaussian blur (`bloomA` → `bloomB`) composited cleanly in `screen`.
  - **Verified:** Confirmed crisp, ghost-free lettering at `at=4`, `at=588`, `at=1055`, and `at=2306`.
- [x] **Fix Grande-Place terrazzo aliasing/moiré in [`src/walk/engine.js`](src/walk/engine.js#L373-L374)**
  - **Observed:** Severe concentric moiré ripples across the foreground floor when walking north into Grande-Place (`?walk=eaton-desjardins&at=2306`).
  - **Cause:** `floor(pos.xz * 87.)` only fades using `fwidth(x)`, ignoring `fwidth(z)` when looking along Z.
  - **Fix:** Switched to `max(fwidth(x), fwidth(z))` with a Nyquist-safe fade (`smoothstep(.001, .011, ...)`) and damped `floor(worldP.xz * 78.)` dust shimmer in [`src/walk/streetLight.js`](src/walk/streetLight.js#L69-L70).
  - **Verified:** Confirmed ripple-free polished terrazzo across Grande-Place at `at=2306`.

---

## Priority 2 — Pedestrian Anatomy, Attachments, Skinning & Seasonal Coherence
**Category:** Rigging/skinning bugs + human believability · **Impact:** Biggest improvement at 1× close passes (<4 m)

- [x] **Relax empty hands & fix backward-angled idle arms** ([`src/walk/people.js`](src/walk/people.js#L126-L138), [`L206-L234`](src/walk/people.js#L206-L234), [`src/walk/avatar.js`](src/walk/avatar.js#L183-L192))
  - Raised resting finger curl from `0.13` to `0.58` with inward/forward finger gathering, fixed idle shoulder pitch from `+0.105` (tilted backward) to `0.015 - 0.03 * idle`, tuned standing abduction to `0.048`, and softened standing elbows/wrists. Verified clean at `at=4`, `at=588`, `at=1786`, and `eaton-chinatown&at=2227`.
- [x] **Fix floating shopping bag gap** ([`src/walk/luggage.js`](src/walk/luggage.js#L152-L159))
  - Fixed `pivot.x` sign (`+= 0.021` → `-= 0.018 * stature`), raised handle height (`-0.123` → `-0.102 * stature`), and reduced outward roll so cord loops sit snugly inside the curled left palm. Verified clean at `eaton-chinatown&at=2265`.
- [x] **Fix skin polygons tearing/Z-fighting through t-shirt sleeves & skirts** ([`src/walk/avatar.js`](src/walk/avatar.js#L28-L131))
  - Added a fast typed-array spatial-grid pass in `unpack()` with a strict same-limb bone guard that insets covered body skin vertices by `12 mm + max(0, -proj)` and locks their bone weights to the covering garment. Verified zero sleeve skin tearing at `at=1786` and `eaton-chinatown&at=2227` (and zero cross-limb stretching at `at=588` and `at=2227`).
- [x] **Resolve indoor-winter vs. outdoor-July seasonal contradiction & clipping headwear** ([`src/walk/personality.js`](src/walk/personality.js#L93-L98), [`src/walk/wardrobe.js`](src/walk/wardrobe.js#L72-L85))
  - Unified wardrobe to late summer / mild autumn matching leafy Chinatown (disabled indoor winter knit toques, reduced indoor scarves to `4%`), cut headphones to `4.5%` on short-hair models only (`cut < 4`), and made headphone geometry sleeker and darker. Verified clean at `at=4` and `eaton-chinatown&at=2227`.
- [x] **Prevent crossing-stream overlaps & strengthen foot grounding** ([`src/walk/crowdMotion.js`](src/walk/crowdMotion.js#L175-L236), [`src/walk/people.js`](src/walk/people.js#L236-L246), [`L272-L273`](src/walk/people.js#L272-L273))
  - Increased stranger avoidance (`0.94 m`) and stranger separation (`0.78 m`, 4 passes) while preserving companion spacing, extended foot contact shadows to `22 m`, and strengthened ground contact decals. Verified clean at `at=4` and `at=2306`.

---

## Priority 3 — Eliminate "2D Photo vs. Primitive 3D Prop" Clash & Storefront/Foliage Cloning
**Category:** Geometry bugs + environmental variety · **Impact:** Removes prototype/procedural feel in shops & planters

- [x] **Fix broken PVM mannequin geometry** ([`src/walk/windowDisplays.js`](src/walk/windowDisplays.js#L35-L53))
  - Replaced rotated box + unrotated arms/lapel V-rods with a tailored boutique dressmaker torso form where every piece shares the same yaw frame. Verified clean at `?walk=eaton-desjardins&at=268`.
- [x] **Fix hollow spiderweb donut-hole in Chinatown street trees** ([`src/walk/street.js`](src/walk/street.js#L1217-L1246), [`L1274`](src/walk/street.js#L1274))
  - Painted honey-locust foliage clusters across `d <= 3` plus a central crown fill and tightened card pitch (`±0.58 rad`). Verified lush, hole-free canopies at `?walk=eaton-chinatown&at=2227`.
- [x] **Upgrade faceted icosahedron indoor trees, flower stalls, and Bonaventure 2D lollipop trees**
  - Added alpha-tested cutout foliage support (`overlay = 3`) in [`src/walk/engine.js`](src/walk/engine.js#L143-L162) and upgraded indoor ficus trees in [`src/walk/world.js`](src/walk/world.js#L733-L793), [`src/walk/favreauLeg.js`](src/walk/favreauLeg.js#L769-L824), and [`src/walk/desjardinsLeg.js`](src/walk/desjardinsLeg.js#L150-L176); upgraded floral bouquets in [`src/walk/stationLeg.js`](src/walk/stationLeg.js#L346-L395) (Les Halles) and [`src/walk/armesLeg.js`](src/walk/armesLeg.js#L587-L645) (Fleuriste Sky); upgraded Bonaventure’s Robert-Bourassa window streetscape in [`src/walk/victoriaLeg.js`](src/walk/victoriaLeg.js#L142-L189). Verified clean at `at=490`, `at=1055`, `at=1786`, and `at=2053`.
- [x] **Reduce storefront cloning & upgrade Chinatown street props**
  - Built a dedicated backlit perfume-flacon vitrine for Centre Eaton’s `MONTRÉAL parfums` kiosk and diversified PVM storefront backdrops ([`src/walk/firstLeg.js`](src/walk/firstLeg.js#L276-L300), [`L851-L904`](src/walk/firstLeg.js#L851-L904)).
  - Added 4 distinct Chinatown `MENU` A-frame styles, Cantonese BBQ roast (`Ethan`), dragon-beard candy (`Bonbons à la Barbe de Dragon`), and lantern/gift (`GALERIE DE CHINE`) window displays, slatted wooden `MARCHÉ` crates with `FRAIS` price tags & dense fruit, and rounded shirts on wooden hangers for outdoor clothing racks ([`src/walk/street.js`](src/walk/street.js#L148-L216), [`L325-L398`](src/walk/street.js#L325-L398), [`L568-L624`](src/walk/street.js#L568-L624), [`L1774-L1801`](src/walk/street.js#L1774-L1801)). Verified clean at `at=4`, `at=268`, `eaton-chinatown&at=2227`, and `at=2265`.

---

## Priority 4 — Fix Corridor/Street Geometry & Reverse-Walk Signage Bugs
**Category:** Objective geometry & wayfinding bugs · **Impact:** Restores spatial trust in both directions & outdoors

- [x] **Fix mirrored/backwards overhead signs in Guy-Favreau / Passerelle Viger** ([`src/walk/favreauLeg.js`](src/walk/favreauLeg.js#L332-L343), [`L951-L952`](src/walk/favreauLeg.js#L951-L952), [`L1026-L1044`](src/walk/favreauLeg.js#L1026-L1044))
  - Added a double-sided housing + ceiling hangers with reverse wayfinding (`↑ Métro Place-d’Armes • Palais des congrès`) on Passerelle Viger, backed the Jeanne-Mance sign, and added reverse legends to the Guy-Favreau gallery overhead boards. Verified clean in reverse walk from `at=1920`.
- [x] **Fix sloped Chinatown awnings slicing storefront lettering** ([`src/walk/street.js`](src/walk/street.js#L401-L408), [`L199-L202`](src/walk/street.js#L199-L202))
  - Pushed fascia signs proud of the sloped awning roof (`0.872` → `0.955`, `jade` `1.735` → `1.765`) and raised the `GALERIE DE CHINE` vertical blade by `+0.20 m` to clear the fascia. Verified clean at `at=2197` and `at=2227`.
- [x] **Fix floating string-light wire & detached mid-air bulb over Saint-Urbain** ([`src/walk/street.js`](src/walk/street.js#L1387-L1410))
  - Anchored both longitudinal string-light cables cleanly between `u = 8` and `u = 72.8` with transverse support cables at each lighting standard (`8, 24.2, 40.4, 56.6, 72.8`) and clamped bulbs within span bounds. Verified clean at `at=2197`.
- [x] **Fix `Saint-Urbain` street blade clipping the traffic signal housing** ([`src/walk/street.js`](src/walk/street.js#L1263), [`L1321-L1326`](src/walk/street.js#L1321-L1326))
  - Raised the crossing poles to `5.10 m` and mounted a double-sided black-backed `Saint-Urbain` blade cleanly above the red signal head at `y = 4.96`. Verified clean at `at=2197`.
- [x] **Clean up Bonaventure lower-tunnel portal sign & threshold clearance** ([`src/walk/victoriaLeg.js`](src/walk/victoriaLeg.js#L887))
  - Tuned `↑ Place de la Cité internationale` lintel lettering size (`99` → `78`) and frame width (`3.22 m × 0.31 m`) so it sits cleanly inside the lintel and viewport while preserving the real twin-portal pier. Verified clean at `at=1055`.

---

## Priority 5 — Spatial Soundscape & Cold-Start / Bundle Optimization
**Category:** Atmosphere & Astra Games web deployment readiness · **Impact:** Major immersion & retention multiplier

- [x] **Add zone-reactive Web Audio soundscape to `src/walk/`**
  - Built pure Web Audio spatial soundscape in [`src/walk/sound.js`](src/walk/sound.js) (zero external audio files, works online & offline) wired into [`src/walk/main.js`](src/walk/main.js#L544-L570), [`index.html`](index.html#L33-L39), and [`src/walk/walk.css`](src/walk/walk.css#L121-L125): surface-aware footsteps (terrazzo with hall reverb, carpet, outdoor pavers, stairs), HVAC room tone & corridor hum, synthetic 1.75 s convolver hall reverb (Gare Centrale, Complexe Desjardins, Centre Eaton, Palais), distant rail/métro rumble + subtle Montréal STM 3-note chime near métro concourses, distance-attenuated Fontaine Boréale layered water rush synced to the jet wave, escalator belt hum, outdoor Saint-Urbain traffic + Chinatown summer breeze/sparrows, and `#sound` HUD toggle (`U` shortcut). Verified cleanly with zero errors.
- [x] **Cut 31 MB monolithic payload & ~15 s cold start** ([`src/walk/main.js`](src/walk/main.js#L6-L8), [`L625-L654`](src/walk/main.js#L625-L654), [`src/walk/avatar.js`](src/walk/avatar.js#L3-L52), [`src/walk/world.js`](src/walk/world.js#L860-L878), [`src/walk/finishes.js`](src/walk/finishes.js#L1-L3), [`pack.mjs`](pack.mjs#L5-L21))
  - Converted `concourse.png` (3.2 MB) → `concourse.webp` (484 KB, 41.5 dB PSNR) and `displays.png` (2.7 MB) → `displays.webp` (370 KB, 42.5 dB PSNR).
  - Externalized binary/WebP assets in the Vite web build (`dist/assets/index-*.js` dropped from **32.7 MB / 24.1 MB gzip** → **958 KB / 336 KB gzip**, **~1.8 MB** core payload before Frame 1), while `pack.mjs` inlines `new URL(..., import.meta.url).href` assets cleanly for the offline standalone HTML (`dist/The City Beneath the City.html` dropped from **31.7 MB → 25 MB**).
  - Added progressive non-blocking crowd loading with off-thread native `DecompressionStream('deflate-raw')` and chunked `unpack()` on web builds (cold-start time to `#loading` removal dropped from **15.14 s → 6.94 s** in headless Chrome, `2.18×` faster) while preserving deterministic Frame-1 crowd loading in the standalone offline build. Verified `52/52` unit tests + `node test/walk-through.mjs` (19 Desjardins + 21 Chinatown zones) pass with 0 errors.

---

## Secondary Polish (HUD, Doors, Atmosphere)

- [x] **Increase hidden-controls `#show` contrast** ([`src/walk/walk.css`](src/walk/walk.css#L278-L289))
  - Bumped resting opacity from `0.16` → `0.58` with subtle border, backdrop blur, and shadow. Verified legible at `at=4` with `H` pressed.
- [x] **Trigger hinged glass doors slightly earlier** ([`src/walk/firstLeg.js`](src/walk/firstLeg.js#L1308-L1310), [`src/walk/favreauLeg.js`](src/walk/favreauLeg.js#L1252), [`src/walk/eastGallery.js`](src/walk/eastGallery.js#L346))
  - Widened door opening thresholds (`6.5 m → 3.5 m` hinged doors, `6.4 m → 3.4 m` Guy-Favreau swinging doors, `6.8 m → 3.6 m` Saint-Urbain sliding doors) so `4×`/`12×` approaches open cleanly ahead of the viewer.
- [x] **Clarify expanded-map legend & bare `/` landing route** ([`src/walk/map.js`](src/walk/map.js#L276), [`L640-L642`](src/walk/map.js#L640-L642), [`L827`](src/walk/map.js#L827), [`index.html`](index.html#L80-L88))
  - Clarified detail-view legend (`Leg · 231 m` instead of `Walk · 231 m`, `You are outside this leg` when outside the displayed segment) and surfaced full routes via `All routes · 2.3 km` while preserving bare `/` Palais start compatibility with Playwright suites (`test/walk.mjs`).
- [x] **Add subtle corridor wear/fixtures & improve Chinatown east vista / CIBC masonry** ([`src/walk/palaisLeg.js`](src/walk/palaisLeg.js#L450-L486), [`src/walk/victoriaLeg.js`](src/walk/victoriaLeg.js#L451-L484), [`src/walk/street.js`](src/walk/street.js#L117-L143), [`L781-L793`](src/walk/street.js#L781-L793), [`L1244-L1336`](src/walk/street.js#L1244-L1336))
  - Added ribbed charcoal traction mats with brushed aluminum edge trim and centre foot-traffic wear on the Édifice Jacques-Parizeau divided ramp (`at=1382`).
  - Added concrete panel seams, stainless luggage rub-rails, recessed fire-extinguisher cabinets, green illuminated `SORTIE` signs, and a `RÉSO · OACI ↔ BONAVENTURE` plaque along the Bonaventure/OACI lower tunnel (`at=1075`).
  - Built a dedicated running-bond terracotta `cibcBrick` texture applied across front and side faces of the 1100 Saint-Urbain / CIBC colonnade piers & facade, replaced the remaining 18 faceted planter shrubs outside 1100 Saint-Urbain with layered foliage cards, and upgraded the Chinatown east skyline vista past Rue Clark with shaded glass/limestone towers and rooftop penthouses (`at=2168`, `at=2245`).
