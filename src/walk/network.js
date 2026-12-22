import { aisleZ, groundCuts, mouthNorth, mouthSouth } from './eastPlan.js'
import { anchor } from './survey.js'
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const len = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const ax = (k) => anchor(k)[0],
  az = (k) => anchor(k)[1]
const nodes = [],
  edges = []
let h = 0,
  previous = null
function vertex(x, z, y = h) {
  const n = { id: nodes.length, x, z, y, edges: [] }
  nodes.push(n)
  return n
}
const start = (previous = vertex(ax('eaton'), 77))
let section
function zone(name, notes, confidence = 'Plan') {
  section = { name, notes, confidence }
}
function leg(kind, width, ...via) {
  for (const [x, z, elevation = h, mark] of via) {
    const a = previous,
      b = vertex(x, z, elevation)
    const d = len(a, b),
      rise = b.y - a.y
    if (d < 0.2) throw Error('Coincident controls')
    const edge = {
      a,
      b,
      kind,
      width,
      d,
      length: Math.hypot(d, rise),
      rise,
      ux: (x - a.x) / d,
      uz: (z - a.z) / d,
      section,
      id: edges.length,
    }
    a.edges.push(edge)
    b.edges.push(edge)
    edges.push(edge)
    if (mark) b.mark = mark
    previous = b
    h = elevation
  }
  return previous
}
start.mark = 'Centre Eaton'
const e = ax('eaton'),
  pw = ax('westGallery'),
  z0 = 310,
  z1 = az('south')
zone('Centre Eaton', 'Niveau Tunnel · the south end of the shopping centre')
// The climb under Sainte-Catherine, intermediate retail level and the
// short steps before the PVM bank were located from the reverse walk.
// Each added point splits an existing horizontal centreline, preserving the fit.
const between = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const e0 = [e, 164],
  e1 = anchor('mouth'),
  e2 = anchor('palace'),
  e3 = anchor('bend'),
  e4 = anchor('cathcart')
leg('eaton', 15.6, [e, 138])
leg('shop', 9, [e, az('eaton')])
zone('Passage du Palace', 'Sainte-Catherine · granite vestibule and escalators')
leg('passage', 6.6, e0, between(e0, e1, 0.51), [...between(e0, e1, 0.87), 3.45], e1)
// McGill sheet shows the turn at Palace and the diagonal back toward Cathcart.
// The reverse film passes TD, the row of columns and Poké before turning at the counter.
zone('1253 McGill College', 'Poké Océan · arcade at the Palace junction', 'Footage')
leg('passage', 6.6, e2)
zone('1253 McGill College', 'Steel columns · TD and the short climb to Cathcart', 'Footage')
leg('passage', 6.6, e3, between(e3, e4, 0.39))
zone('Passage du Palace', 'Cathcart · glass doors and the Place Ville Marie approach')
leg('passage', 6.6, [...between(e3, e4, 0.6), 4.42], e4, [ax('north'), 260])
leg('passage', 6.6, [ax('north'), 264], [ax('north'), 271, 7.65], [ax('north'), 274])
zone('Place Ville Marie', 'Entrance 2 · turn right at the end of RBC')
const pvm = previous
pvm.mark = 'Place Ville Marie'
// The McGill sheet and PVM leasing plan both show a straight approach.
// From the north entrance, follow the west aisle past the Cathcart food hall.
leg('pvm', 7.6, [ax('north'), z0], [ax('north') - 12.7, z0])
export const gallery = previous
zone('Place Ville Marie', 'Galerie PVM · Renaud-Bray and the turn at Pharmaprix')
leg('pvm', 7.6, [pw, z0])
zone('Place Ville Marie', 'Le Cathcart · follow the west aisle to exit 1')
leg('pvm', 7.6, [pw, z1])
zone('Place Ville Marie', 'Exit 1 · passage toward the Queen Elizabeth')
leg('pvm', 7.6, [ax('queen'), z1], [ax('queen'), 394])
// Follow the west aisle in Cominar's station directory. The two bends match
// the Queen Elizabeth and Fairmont controls on the STM Bonaventure sheet.
zone('Passage René-Lévesque', 'Glass doors and stairs down to Les Halles', 'Footage')
leg('hotel', 6.2, [ax('queen'), 406], [ax('queen'), 414, 3.9], [ax('queen'), 419])
zone('Les Halles de la Gare', 'Fleuriste Centre-Ville · Première Moisson · SAQ')
leg('market', 6.2, [ax('queen'), 449.2], [ax('fairmont'), 449.2])
zone('Les Halles de la Gare', 'Second Cup · tile runner toward the station', 'Footage')
leg('market', 6.2, [ax('fairmont'), 493])
zone('Gare Centrale', 'Salle des pas perdus · VIA Rail')
const gx = ax('stationWest'),
  bx = ax('bonaventure'),
  be = ax('eastHall')
// Cominar's opposed portals and the MAC photo guide show a through crossing.
// Keep the viewpoint in the middle of the aisle. Look east without walking
// into the seating area, then continue toward the Banque Nationale / Bentley door.
const acrossHall = (z) => between([ax('fairmont'), 493], [gx, 520], (z - 493) / 27)
const gare = leg('station', 7, acrossHall(501), acrossHall(506.5))
gare.mark = 'Gare Centrale'
zone('Gare Centrale', 'West passage · Accès REM on the left')
leg('station', 7, acrossHall(512), [gx, 520])
zone('Passage Bonaventure', 'Bentley · Accès REM · follow the signs for Place Bonaventure')
leg('stationLink', 5.8, anchor('stationTurn'), anchor('stationSouth'), anchor('bridge'))
// The intermediate stair and the separate escalator are visible at 11:47
// and 12:07 in the daytime walk. Exact rise and landing lengths are estimates.
const bz = az('bridge')
zone('Passage Bonaventure', 'Escalators down to the brick landing')
leg('transfer', 5.8, [-204.3, bz], [-213.6, bz, -0.7], [-218.65, bz], [-220.75, bz, -1.55], [bx, bz])
zone('Le Passage', 'Glass vestibule · Métro Bonaventure junction')
leg('passageB', 5.8, [bx, 632])
zone('Le Passage', 'Vua · Green · H&R Block')
leg('passageB', 5.8, [bx, 668])
// Level 1 is reached by climbing east at the end of Le Passage. Register
// all intermediate controls on the straight aisle between the two STM anchors.
const level1 = (x, y) => [x, 668 + ((az('eastHall') - 668) * (x - bx)) / (be - bx), y]
zone('Place Bonaventure', 'Escalators up to the main gallery · niveau 1')
leg('ascentB', 5.8, level1(-219.5), level1(-208.4, 3.9), level1(-203.5))
zone('Place Bonaventure', 'Niveau 1 · Portail Nord-Ouest')
leg('galleryB', 8.3, level1(-171))
zone('Place Bonaventure', 'Main gallery · toward Portail Nord-Est')
const bona = leg('galleryB', 8.3, level1(-78))
bona.mark = 'Place Bonaventure'
leg('galleryB', 8.3, level1(be))
// Bonaventure. The two intermediate levels run in opposite directions.
// Use the clockwise return seen coming UP at 20:15–20:36 in reverse.
// Spacing is fitted inside STM's envelope. See SOURCES.md for the levels.
zone('Place Bonaventure', 'East escalators · toward Square-Victoria–OACI', 'Footage')
leg('eastHall', 8.3, [be, 674], [be, 680.8, 0.6], [be, 685.4])
zone('Place Bonaventure', 'Lower foyer · follow the windows, past the side stairs', 'Footage')
leg('eastHall', 5.4, [-68, 706], [-68, 720.5], [-68, 731.4, -2.4])
zone('Place Bonaventure', 'Suite 240 · follow the frosted glass', 'Footage')
// A rounded U around the stair core, not an eastbound corridor.
leg('eastBend', 5.4, [-68, 734.25], [-68, 737.65])
const radius = 4.25
for (let i = 1; i <= 6; i++) {
  const a = (Math.PI * i) / 6
  leg('eastBend', 5.4, [-68 + radius * (1 - Math.cos(a)), 737.65 + radius * Math.sin(a)])
}
zone('Place Bonaventure', 'Window stair · Robert-Bourassa', 'Footage')
leg('windowStair', 5.4, [-59.5, 733], [-59.5, 723.2, -5.5], [-59.5, az('oaci')])
zone('Place Bonaventure', 'Street vestibule · lower stairs', 'Footage')
leg('lowerStair', 5.1, [-56.1, az('oaci')], [-47.8, az('oaci'), -9.35])
// The eastbound descent meets the tunnel head-on. The narrow divider is
// aligned with the guard between the steps and the adjacent escalator.
zone('Place Bonaventure', 'Twin portals · Place de la Cité internationale', 'Footage')
const oaci = leg('lowerTurn', 4.6, anchor('oaci'))
oaci.mark = 'OACI'
// Sample rises along the measured horizontal lines instead of rotating
// an escalator across a bend. Rises are visual estimates from the reverse walk.
const along = (a, b, t, y) => {
  const [x, z] = anchor(a),
    [X, Z] = anchor(b)
  return [x + t * (X - x), z + t * (Z - z), y]
}
zone('Maison de l’OACI', 'Passage under boulevard Robert-Bourassa')
leg('crossing', 4.6, anchor('viaduct'), anchor('gallery'), anchor('galleryDoor'))
zone('Maison de l’OACI', 'Escalator to the gallery approach')
leg(
  'oaciLift',
  4.6,
  along('galleryDoor', 'house', 0.47),
  along('galleryDoor', 'house', 0.74, -5.75),
  anchor('house'),
)
zone('Maison de l’OACI', 'Place de la Cité internationale · upper landing')
leg(
  'oaciLift',
  4.6,
  along('house', 'corner', 0.43),
  along('house', 'corner', 0.68, -2.5),
  anchor('corner'),
)
leg('oaciTurn', 4.6, anchor('landing'), anchor('junction'), anchor('link'))
const hallAt = (t, y) => along('link', 'gate', t, y)
zone('Maison de l’OACI', 'Courtyard windows · Place de la Cité internationale')
leg('courtyard', 7.4, hallAt(0.421))
zone('Maison de l’OACI', 'Glass roof · central gallery')
leg('skylight', 7.4, hallAt(0.756))
zone('Maison de l’OACI', 'Stairs by the lift · parking entrance')
leg('atriumStair', 5.4, hallAt(0.823, -5.56), hallAt(0.924))
zone('Maison de l’OACI', 'Glass doors into the STM passage')
leg('citeDoors', 5.4, anchor('gate'))
zone('Square-Victoria–OACI', 'Tiled passage to the métro')
// The stair rises east from the métro. The CDP doors face its head.
// The Saint-Antoine exit and the OACI passage meet the upper landing from the south.
const sx = ax('metroIn'),
  sz = 730.05,
  vx = ax('metroWest'),
  top = az('square')
leg('mosaic', 5.4, [sx - 4.65, top])
zone('Square-Victoria–OACI', 'Sortie A · Saint-Antoine')
export const vestibuleA = leg('stmStair', 5.4, [sx, top], [sx, sz])
zone('Square-Victoria–OACI', 'Stairs and escalators · Sortie A')
leg('stmStair', 5.4, [sx - 4.36, sz], [vx + 3.82, sz, -12.36])
zone('Square-Victoria–OACI', 'Public concourse · Métro and sortie A')
const victoria = leg('metro', 5.4, [vx, sz])
victoria.mark = 'Square-Victoria–OACI'
zone('Square-Victoria–OACI', 'Métro · direction Viger')
const metroNorth = leg('metro', 4.8, [vx - 0.87, sz - 22.8])
previous = victoria
zone('Square-Victoria–OACI', 'Toward Centre de commerce mondial')
const metroSouth = leg('metro', 4.8, [vx + 0.18, 734.72])
previous = vestibuleA
h = previous.y
// Both door banks and the mats are visible along one axis from the
// gallery. Keep it straight through both thresholds. The STM conflict
// at the short neck is quantified separately in the plan comparison.
zone('Édifice Jacques-Parizeau', 'Métro · divided ramp and twin mats', 'Footage')
const rampAxis = (x, y) => [x, sz - (x - sx) * 0.1, y]
export const cdpStart = leg('cdpRamp', 5.4, rampAxis(211.6))
leg('cdpRamp', 5.4, rampAxis(225.6, -4.96))
zone('Édifice Jacques-Parizeau', 'Glass doors · illuminated gallery', 'Footage')
leg('cdpWhite', 5.4, rampAxis(232.1), rampAxis(239.6))
zone('Édifice Jacques-Parizeau', 'Frosted glass · passage under the office building')
leg('cdpWhite', 5.4, [260, 725.1])
zone('Édifice Jacques-Parizeau', 'Blue glass · approach to the rotunda')
leg('cdpBlue', 5.4, [280, 725.1])
// Separate the circular room from the walking line around its central artwork.
export const rayons = { x: 290, z: 721.85, r: 1.16 }
export const curve = (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t, 0, 1))
zone('Édifice Jacques-Parizeau', 'Rotunda · Rayons')
for (let i = 1; i <= 24; i++) {
  const t = i / 24
  leg('rotunda', 5.4, [280 + t * 20, 725.1 - 6.5 * curve(t) + 2.16 * Math.sin(Math.PI * t) ** 2])
}
zone('Édifice Jacques-Parizeau', 'Illuminated glass · east gallery')
leg('cdpEast', 5.4, [337, 717.96])
zone('Édifice Jacques-Parizeau', 'Skylight · doors to the lower hall')
leg('cdpDay', 5.4, [353.6, 717.75])
zone('Édifice Jacques-Parizeau', 'Centre CDP Capital · public hall')
leg('cdpHall', 6.7, [389.3, 717.61], [413.5, 717.55])
zone('Édifice Jacques-Parizeau', 'Centre de commerce mondial · cross passage')
leg('cdpJunction', 7.8, anchor('palais'))
zone('Palais des congrès', 'Steps to the yellow passage')
leg('palSteps', 6.2, [431.7, 717.65], [434.96, 717.76, -3.43])
zone('Palais des congrès', 'Passage under place Jean-Paul-Riopelle')
leg('citron', 6.2, anchor('vanHoutte'), [458.137, 713.38])
zone('Palais des congrès', 'Escalators · Hall Place Riopelle')
leg('palLift', 4.54, [461.87, 701.7, 2.04])
leg('palTop', 4.54, [462.52, 699.8], [462.52, 698])
zone('Palais des congrès', 'Hall Place Riopelle · coloured glass façade')
export const riopelleHall = { x0: 438.2, x1: 481, z0: 660, z1: 698 }
const palais = leg('riopelle', 6.2, [462.52, 690], [458.3, 681.6])
palais.mark = 'Palais des congrès'
zone('Palais des congrès', 'Hall Place Riopelle · turn toward the pink trees')
leg('riopelle', 6.2, [463.2, 668.4], anchor('palaisWest'), [481, 665.85])
zone('Palais des congrès', 'Le jardin Nature légère · avenue Viger')
leg('garden', 13.2, [495, 665.7], [515, 665], [533.4, 664.25])
zone('Palais des congrès', 'Cross passage · Saint-Antoine')
leg('foyer', 14, [541.85, 664.05], [550.55, 663.45])
zone('Palais des congrès', 'Passage du Palais · Billetterie')
leg('tickets', 13, [566, 663.05], [583, 662.12])
zone('Palais des congrès', 'Galeries du Palais · shops and hanging lights')
leg('galerie', 13, [600, 661.25], [615, 660.05], [623, 658.3])
zone('Palais des congrès', 'Glazed doors beside the revolving entrance', 'Footage')
leg('portal', 10, [634, 658.3])
zone('Palais des congrès', 'Passage Saint-François-Xavier · Métro')
leg('portal', 10, [644.5, 656.4], [645.85, 653], [645.85, 649.6])
zone('Place-d’Armes', 'Three steps · right for the métro', 'Footage')
leg('seuil', 7.2, [645.85, 648.52, palais.y + 0.48])
zone('Place-d’Armes', 'Junction · métro on the right, Guy-Favreau straight ahead')
export const placeLanding = leg('palier', 10, [645.85, 639.6])
zone('Place-d’Armes', 'Brick portals · station entrance')
leg('sortie', 8.4, [651.2, 639.6])
zone('Place-d’Armes', 'Down to the station mezzanine', 'Footage')
leg('marche', 8.4, [654.08, 639.6, palais.y - 0.96])
zone('Place-d’Armes', 'Public mezzanine · Orange line', 'Footage')
const armes = leg('fare', 12, [663, 639.6])
armes.mark = 'Place-d’Armes'
// The crossing to Guy-Favreau branches BEFORE the métro doors and rises over Viger.
previous = placeLanding
h = previous.y
zone('Place-d’Armes', 'Stairs and escalators · toward Guy-Favreau')
leg('palier', 7.6, [645.85, 634])
leg('viaductLift', 7.6, [645.85, 622.25, palais.y + 5.93])
zone('Passerelle Viger', 'Glazed bridge over avenue Viger', 'Footage')
leg('viaduct', 5.86, [645.85, 618.2], [648.75, 609.15], [648.75, 597.6])
zone('Passerelle Viger', 'West doors · passage above rue Côté', 'Footage')
leg('viaduct', 4.56, [647.95, 589.5], [647.95, 582.1])
// Two flights, a landing and a rightward jog around the round brick jamb.
zone('Passage Côté', 'Terrazzo stairs · two flights', 'Footage')
leg('coteSteps', 3.34, [647.95, 576.91, palais.y + 2.965], [647.95, 575.19], [647.95, 570, palais.y])
zone('Passage Côté', 'Turn around the curved brick wall', 'Footage')
leg('coteTurn', 3.34, [647.95, 565.4], [650.32, 562.35], [650.32, 561.1])
zone('Passage Côté', 'Skylights under the plaza', 'Footage')
leg('cote', 4.62, [647.64, 520.24])
zone('Passage Côté', 'Orange sign · doors to Guy-Favreau', 'Footage')
leg('coteDoor', 4.62, [646.7, 505.55])
zone('Complexe Guy-Favreau', 'Les boutiques · lower landing', 'Plan')
leg('guyBase', 6.24, [646.7, 500.8], [641.16, 500.8])
zone('Complexe Guy-Favreau', 'Escalators and stairs up to the shops', 'Footage')
leg('guyLift', 5.62, [632.72, 500.8, palais.y + 4])
zone('Complexe Guy-Favreau', 'Telephones · Centre dentaire', 'Plan')
leg('guyTop', 6.24, [625, 500.8], [625, 492.4])
zone('Complexe Guy-Favreau', 'Information · branches for Saint-Urbain and Jeanne-Mance')
leg('guy', 10.8, [625, mouthSouth])
export const fork = leg('guy', 10.8, [625, aisleZ(625)])
fork.mark = 'Guy-Favreau'
zone('Complexe Guy-Favreau', 'Café · benches and indoor trees')
leg('guy', 10.8, [625, 480], [625, 450])
zone('Complexe Guy-Favreau', 'Atrium · Tour Ouest and Tour Est')
export const atrium = leg('guyAtrium', 10.8, [625, 430])
leg('guyAtrium', 10.8, [625, 416])
// The north gallery runs across the top of the escalators. Descend east,
// then turn north at the lower lettering wall. The two flights are in
// separate buildings and have independent rises.
zone('Complexe Guy-Favreau', 'North gallery · turn left at the white panels', 'Footage')
leg(
  'northGallery',
  6.6,
  [626.2, 411.6],
  [626.2, 402.7],
  [613.48, 402.7],
  [613.48, 398.7],
  [616.8, 398.7],
)
zone('Complexe Guy-Favreau', 'Down beside the escalators · René-Lévesque', 'Footage')
leg('northBank', 5.62, [625.6, 398.7, palais.y])
zone('Complexe Guy-Favreau', 'Left at the brick wall · passage to Desjardins', 'Footage')
leg('northLobby', 6.4, [629.3, 398.7], [629.3, 387.5])
zone('Passage René-Lévesque', 'Ochre brickwork and light panels under the boulevard', 'Plan')
leg('link', 6.16, [...anchor('southDoor')])
const des = previous
des.mark = 'Complexe Desjardins'
zone('Complexe Desjardins', 'Lower doors · illuminated displays', 'Footage')
leg('desEntry', 9, [630.5, 326.65])
// Photograph IMG_8736. Keep the lift on the right and face the left
// bank, then join the fixed stair beyond the lift, clear of the rail.
zone('Complexe Desjardins', 'Pass left of the glass lift · level −2', 'Footage')
leg(
  'desEntry',
  9,
  [629.36, 324.84],
  [628.49, 323.18],
  [628.49, 318.47],
  [629.45, 316.84],
  [630.5, 315.95],
)
zone('Complexe Desjardins', 'Climb to the fountain level · SAQ', 'Footage')
leg('desEntry', 9, [630.5, 313.5])
leg('desBank', 5.62, [630.5, 303.9, atrium.y + 0.32])
zone('Complexe Desjardins', 'SAQ · keep right of the stairs', 'Footage')
leg('desGallery', 12, [630.5, 300.18], [634.74, 296.26], [634.74, 285.3])
zone('Complexe Desjardins', 'Arcade · Claire de Lune and Stokes', 'Footage')
leg('desGallery', 12, [634.74, 275.6])
zone('Complexe Desjardins', 'Grande-Place · east of the fountain')
export const plaza = leg(
  'plaza',
  11,
  [632.42, 267.16],
  [626.3, 258.04],
  [626.3, az('fountain')],
  [626.3, 219],
)
plaza.mark = 'Grande-Place'
const f = anchor('fountain')
export const fountain = { x: f[0], z: f[1] }
previous = fork
h = fork.y
// Walk parallel to the shopfront, between the two column rows on BGIS p. 2.
zone('Complexe Guy-Favreau', 'Turn east · rue Saint-Urbain')
for (const { x, n, s } of groundCuts.slice(1)) {
  if (x === groundCuts[1].x) zone('Complexe Guy-Favreau', 'East gallery · unit 015 on the right')
  if (x === groundCuts[3].x) zone('Complexe Guy-Favreau', 'Between the columns · rue Saint-Urbain')
  leg('exit', 6.0, [x, x === 667 ? (n + s) / 2 : aisleZ(x)])
}
zone('Complexe Guy-Favreau', 'Narrow passage · rue Saint-Urbain')
leg('exit', 5.0, [681, 483.7], [710, 482.69], [715.4, 483.4])
zone('Sortie Saint-Urbain', '1100 · glass doors to the covered passage', 'Footage')
const door = leg('exit', 5.0, [ax('eastDoor'), 483.4])
door.mark = 'Rue Saint-Urbain'
zone('Rue Saint-Urbain', 'Outside · walk down the west sidewalk to De La Gauchetière', 'Footage')
leg('outside', 6.8, [728, door.z], [729, 512.4])
zone('Rue Saint-Urbain', 'Crossing · Galerie de Chine', 'Footage')
leg('outside', 6.8, [736.3, 511.6], [747, 510.4])
zone('Quartier chinois', 'De La Gauchetière Ouest · pedestrian street toward Clark', 'Footage')
export const chinatown = leg('street', 9, [757, 509.2], [788, 505.6], [827, 501.1])
chinatown.mark = 'Quartier chinois'
export { edges, nodes, start, gare, des, door, pvm, palais, bona, victoria, oaci, armes }
export const stations = nodes.filter((n) => n.mark)
export const ends = [plaza, chinatown, start, metroSouth, metroNorth, armes]
// Canadian Rail, July–August 1993, pp.137–138, and Nov–Dec 2018, p.286.
// The central volume has a 350 ft run. Cominar's plan includes the end bays.
// Keep the mapped west portals and register the first well to the west recess.
const ft = 0.3048
export const concourse = {
  length: 350 * ft,
  span: 104 * ft,
  pier: 27 * ft,
  crest: 33 * ft,
  pitch: 50 * ft,
}
const planLength = concourse.pitch / 0.12
export const hall = { x0: gx - 11, x1: gx - 11 + planLength, z0: 493, z1: 520 }
export function hallCeiling(z) {
  const t = clamp((Math.abs(z - (hall.z0 + hall.z1) / 2) * 2) / concourse.span, 0, 1)
  return concourse.crest + (concourse.pier - concourse.crest) * t
}
export const court = { x0: 588, x1: 649, z0: 207, z1: 275.6 }
export const onDesjardins = (e) => e.id > atrium.id && e.id < plaza.id
// Align the seven stair blocks with the long axis of the concourse.
// The first centre is ~15.1% across the plan. Six intervals follow.
export const staircases = Array.from({ length: 7 }, (_, i) => ({
  x: hall.x0 + 0.151 * planLength + i * concourse.pitch,
  z: (hall.z0 + hall.z1) / 2,
  rx: 3.57,
  rz: 2.35,
  tracks: [19 - 2 * i, 20 - 2 * i],
}))
// Inward-facing wall normals are generated by the renderer from these same contours.
export function point(e, s, offset = 0) {
  const t = clamp(s / e.d, 0, 1)
  return {
    x: e.a.x + e.ux * s - e.uz * offset,
    z: e.a.z + e.uz * s + e.ux * offset,
    y: e.a.y + e.rise * t,
  }
}
function end(e, n, side) {
  const other = n.edges.find((v) => v !== e)
  const w = e.width / 2
  let along = 0
  if (e.kind === 'exit') {
    const cut = n === fork ? groundCuts[0] : groundCuts.find((c) => c.x === n.x)
    if (cut) {
      const south = side > 0
      const next = south ? cut.nextS : cut.nextN
      return { x: cut.x, y: n.y, z: n === e.a && next !== undefined ? next : south ? cut.s : cut.n }
    }
  }
  if (n === vestibuleA) {
    if (e.b === n) return { x: sx + side * w, z: sz - 2.7, y: n.y }
    const dir = Math.sign(e.ux)
    return { x: sx + dir * 2.7, z: sz + side * dir * w, y: n.y }
  }
  if (n === victoria) {
    if (e.b === n) return { x: vx - 2.4, z: sz - side * w, y: n.y }
    const dir = Math.sign(e.uz)
    return { x: vx - side * dir * w, z: sz + dir * 2.7, y: n.y }
  }
  if (n.edges.some((q) => q.kind === 'rotunda')) {
    const t = (n.x - 280) / 20
    return {
      x: n.x,
      y: n.y,
      z: side > 0 ? 727.8 - 6.5 * curve((t - 0.42) / 0.58) : 722.4 - 6.5 * curve(t / 0.58),
    }
  }
  if (other && other.kind !== 'riopelle' && n !== fork && !['station', 'plaza'].includes(other.kind)) {
    const cos = e.ux * other.ux + e.uz * other.uz
    if (cos > 0.999999999) along = 0
    else if (cos > -0.94) {
      const cross = e.ux * other.uz - e.uz * other.ux
      // Both ends lie on the angle bisector. A wider aperture leaves a vertical reveal.
      along = (side * (cos - 1) * w) / cross
      // Large offsets cannot be used at shallow turns where a portal changes width.
      if (Math.abs(along) > w * 1.5) along = 0
    }
  }
  if (n === metroNorth) along = 1.85
  if (n === metroSouth) along = 0.62
  if (e.kind === 'garden' && e.a === n && other?.kind === 'riopelle')
    return { x: n.x, z: n.z + side * w, y: n.y }
  if (n === start) along = -3
  if (n === chinatown) along = 6
  const p = point(e, (n === e.a ? 0 : e.d) + along, side * w)
  if (n.edges.some((q) => q.kind === 'citeDoors')) {
    // The guide uses the right-hand opening. Centre the vestibule over both bays.
    const gate = n.edges.find((q) => q.kind === 'citeDoors')
    p.x += gate.uz * 1.17
    p.z -= gate.ux * 1.17
  }
  return { x: p.x, z: p.z, y: n.y }
}
export const cells = [],
  walls = []
function wall(a, b, e, props = {}) {
  if (len(a, b) > 0.001) walls.push({ a, b, e, ...props })
}
for (const e of edges) {
  e.left = [end(e, e.a, 1), end(e, e.b, 1)]
  e.right = [end(e, e.a, -1), end(e, e.b, -1)]
  if (onDesjardins(e)) continue
  if (['station', 'plaza', 'riopelle', 'guyAtrium'].includes(e.kind) || inGaleries(e)) continue
  cells.push({ poly: [e.left[0], e.left[1], e.right[1], e.right[0]], e })
  if (e.b === victoria || e.b === vestibuleA) {
    for (const [line, side] of [
      [e.left, 1],
      [e.right, -1],
    ]) {
      const end = e.b === victoria ? { ...line[1], x: vx + 2.4 } : { ...line[1], z: sz + 2.7 }
      wall(line[0], end, e, { side })
    }
    wall(e.left[1], e.right[1], e, { cap: true })
    continue
  }
  if (e.b === metroSouth || e.b === metroNorth) wall(e.left[1], e.right[1], e, { cap: true })
  if (e.kind === 'guy' && e.b.z < mouthSouth && e.a.z > mouthNorth) {
    // Leave the full shop-level opening clear, including the bay behind the seats.
    if (e.b.z < mouthNorth) wall({ ...e.left[0], z: mouthNorth }, e.left[1], e, { side: 1 })
  } else wall(...e.left, e, { side: 1 })
  wall(...e.right, e, { side: -1 })
  if (e.a === start) wall(e.right[0], e.left[0], e, { cap: true })
  if (e.b === chinatown) wall(e.left[1], e.right[1], e, { cap: true })
  if (e.b !== fork && e.b.edges.length === 2) {
    const next = e.b.edges[1]
    if (
      next.kind === 'guyAtrium' ||
      next.kind === 'station' ||
      next.kind === 'plaza' ||
      next.kind === 'riopelle' ||
      e.kind === 'riopelle'
    )
      continue
    for (const name of ['left', 'right'])
      wall(e[name][1], end(next, e.b, name === 'left' ? 1 : -1), e, { cap: true })
  }
}
function room(rect, first, opening, exit) {
  const { x0, x1, z0, z1 } = rect,
    y = first.a.y
  const p = (x, z) => ({ x, z, y })
  const poly = [p(x0, z0), p(x0, z1), p(x1, z1), p(x1, z0)]
  cells.push({ poly, e: first })
  wall(poly[0], poly[1], first, { side: 1 })
  wall(poly[2], poly[3], first, { side: 1 })
  for (const [z, r] of [
    [z0, opening],
    [z1, exit],
  ]) {
    if (r == null) wall(p(x0, z), p(x1, z), first, { side: z === z0 ? -1 : 1 })
    else {
      const x = r.x,
        w = r.w
      wall(p(x0, z), p(x - w, z), first, { cap: true })
      wall(p(x + w, z), p(x1, z), first, { cap: true })
    }
  }
}
const hallPath = edges.filter((e) => e.kind === 'station'),
  plazaPath = edges.filter((e) => e.kind === 'plaza')
room(hall, hallPath[0], { x: ax('fairmont'), w: 3.1 }, { x: gx, w: 2.9 })
export const guyHall = { x0: 610.5, x1: 640.5, z0: 416, z1: 450 }
room(
  guyHall,
  edges.find((e) => e.kind === 'guyAtrium'),
  { x: 625, w: 3.6 },
  { x: 625, w: 5.4 },
)
// Level floors meet each stair at a square joint. The cross-gallery
// beside the first flight shares a wall with it but stays on the upper level.
function desFloor(kind, x0, x1, z0, z1, across = false) {
  const e = edges.find((v) => v.kind === kind)
  const y = (x, z) =>
    across
      ? e.a.y + ((e.b.y - e.a.y) * (x - x0)) / (x1 - x0)
      : e.b.y + ((e.a.y - e.b.y) * (z - z0)) / (z1 - z0)
  const p = (x, z) => ({ x, y: y(x, z), z })
  cells.push({ e, poly: [p(x0, z0), p(x0, z1), p(x1, z1), p(x1, z0)] })
}
desFloor('northGallery', 610.4, 633.3, 401.85, 416)
desFloor('northGallery', 610.4, 616.8, 395.55, 401.85)
desFloor('northBank', 616.8, 625.6, 395.55, 401.85, true)
desFloor('northLobby', 625.6, 635.72, 387.5, 401.85)
const tunnel = edges.find((e) => e.kind === 'link')
cells.push({
  e: tunnel,
  poly: [
    { ...tunnel.b, x: 627.42 },
    { ...tunnel.a, x: 626.22 },
    { ...tunnel.a, x: 632.38 },
    { ...tunnel.b, x: 633.58 },
  ],
})
desFloor('desEntry', 624.48, 636.52, 313.5, 329.2)
desFloor('desBank', 627.69, 633.31, 303.9, 313.5)
desFloor('desGallery', 619, 641.5, 275.6, 303.9)
room(court, plazaPath[0], null, { x: 630.25, w: 11.25 })

{
  const e = edges.find((q) => q.kind === 'riopelle')
  const { x0, x1, z0, z1 } = riopelleHall
  const p = (x, z) => ({ x, y: e.a.y, z })
  const poly = [p(x0, z0), p(x0, z1), p(x1, z1), p(x1, z0)]
  cells.push({ e, poly })
  const northExit = edges.find((q) => q.kind === 'garden')
  const southEntry = e.a.edges[0]
  for (const [a, b] of [
    [poly[0], poly[1]],
    [poly[0], p(466, z0)],
    [poly[1], southEntry.right[1]],
    [southEntry.left[1], poly[2]],

    [northExit.left[0], poly[2]],
  ])
    wall(a, b, e, { cap: true })
}

// Pink centres from the level-one PDF in plan coordinates (2520 px wide,
// relative to 120,721). Keep the same centres for meshes, collisions and map.
export const pinkTrees = [
  [214.1, 180.6],
  [222.7, 193.1],
  [225.9, 178.1],
  [238.8, 180.6],
  [248.7, 174.1],
  [251.9, 193.4],
  [257.9, 174.5],
  [273.7, 193.3],
  [274.2, 180.9],
  [277.6, 169.4],
  [287.3, 190.6],
  [291.5, 174.9],
  [300.3, 180.6],
  [306.8, 190.7],
  [311.4, 173.5],
  [331, 180.4],
  [332.4, 193.6],
  [332.8, 168.1],
  [347.1, 180.9],
  [350.4, 168.2],
  [358.6, 191],
  [361.7, 165.7],
  [368.9, 180.2],
  [374.2, 162],
  [375.8, 193.6],
  [386.1, 169.3],
  [392.7, 156.1],
  [395.7, 180.3],
  [402.2, 191.8],
  [403.8, 160.9],
  [416.8, 175.7],
  [423.3, 168.4],
  [427, 154.9],
  [428.5, 178.5],
  [430.1, 190.5],
  [439.4, 167],
  [441.1, 179.7],
  [450.2, 191.3],
  [452.7, 151.6],
  [452.9, 171.4],
  [463.9, 191.1],
  [477.6, 179.7],
  [493.8, 177],
  [497, 191],
  [507.2, 178.4],
  [519.8, 190.4],
  [534, 190.7],
  [540.1, 175],
  [546.3, 163.7],
  [552.1, 177.4],
  [557.7, 188.7],
  [583.7, 187.6],
].map(([u, v], i) => ({
  x: 431 + 0.174 * u,
  z: 627.6 + 0.174 * v - 0.007 * u,
  r: 0.276 + 0.068 * (0.5 + 0.5 * Math.sin(52.6 * i)),
}))
export const guideBoards = [
  [490.8, 663.9],
  [539.7, 666.1],
  [563.1, 660.62],
  [612, 662.2],
  [643.39, 642.5],
]
export const portalAxis = { x: 629.3, z: 658.3 }
export function inGaleries(e) {
  return e.id > palais.id && e.id <= armes.id && e.kind !== 'riopelle'
}
export const northGarden = (x) => 654.78 - 0.107 * (x - 466)
export const shopLine = (x) => 672.45 - 0.052 * (x - 481)
{
  // Rooms follow the irregular envelope, independent of the chosen walking line.
  const base = palais.y,
    high = placeLanding.y,
    low = armes.y
  const e = (k) => edges.find((a) => a.kind === k)
  function slab(k, l, r, a, b, c = a, d = b, yl = base, yr = yl) {
    const poly = [
      { x: l, z: a, y: yl },
      { x: l, z: b, y: yl },
      { x: r, z: d, y: yr },
      { x: r, z: c, y: yr },
    ]
    cells.push({ e: e(k), poly })
  }
  function cut(k, x1, z1, x2, z2) {
    wall({ x: x1, y: base, z: z1 }, { x: x2, y: base, z: z2 }, e(k), { cap: true })
  }
  const g = 'garden',
    p = 'portal',
    m = 'palier',
    a = 'fare'
  slab(g, 466, 481, northGarden(466), 660, northGarden(481), 660)
  slab(g, 481, 519, northGarden(481), shopLine(481), northGarden(519), shopLine(519))
  slab(g, 519, 535, 651.4, shopLine(519), 651.4, shopLine(535))
  slab('foyer', 535, 550, 651.3, shopLine(535), 651.3, shopLine(550))
  slab('tickets', 550, 582, 652, shopLine(550), 652, shopLine(582))
  slab('galerie', 582, 616, 652, shopLine(582), 652, shopLine(616))
  slab(p, 616, 642.25, 649.6, shopLine(616), 649.6, shopLine(642.25))
  slab(p, 642.25, 652.7, 649.6, shopLine(642.25), 649.6, shopLine(652.7))
  cut(g, 466, 660, 466, northGarden(466))
  cut(g, 466, northGarden(466), 519, northGarden(519))
  cut(g, 519, northGarden(519), 519, 651.4)
  cut(g, 519, 651.4, 535, 651.4)
  cut(g, 535, 651.4, 535, 651.3)
  cut(g, 535, 651.3, 550, 651.3)
  cut(g, 550, 651.3, 550, 652)
  cut(g, 550, 652, 616, 652)
  cut(g, 616, 652, 616, 649.6)
  cut(g, 616, 649.6, 642.25, 649.6)
  cut(g, 481, 672.45, 652.7, shopLine(652.7))
  cut(p, 652.7, shopLine(652.7), 652.7, 649.6)
  cut(p, 652.7, 649.6, 649.45, 649.6)
  const landing = e('seuil')
  cells.push({
    e: landing,
    poly: [
      { x: 642.25, z: 648.52, y: high },
      { x: 642.25, z: 649.6, y: base },
      { x: 649.45, z: 649.6, y: base },
      { x: 649.45, z: 648.52, y: high },
    ],
  })
  for (let x of [642.25, 649.45]) cut(m, x, 648.52, x, 649.6)
  slab(m, 642.05, 650.12, 634, 648.52, 634, 648.52, high)
  cut(m, 642.05, 634, 642.05, 648.52)
  cut(m, 649.65, 634, 650.12, 634)
  cut(m, 649.45, 648.52, 650.12, 648.52)
  cut(m, 650.12, 643.8, 650.12, 648.52)
  cut(m, 650.12, 634, 650.12, 635.4)
  slab('sortie', 650.12, 651.2, 635.4, 643.8, 635.4, 643.8, high)
  slab('marche', 651.2, 654.08, 635.4, 643.8, 635.4, 643.8, high, low)
  for (let z of [635.4, 643.8]) cut(m, 650.12, z, 654.08, z)
  slab(a, 654.08, 667, 630.8, 647.5, 630.8, 647.5, low)
  cut(a, 654.08, 630.8, 654.08, 635.4)
  cut(a, 654.08, 643.8, 654.08, 647.5)
  for (let z of [630.8, 647.5]) cut(a, 654.08, z, 667, z)
  cut(a, 667, 630.8, 667, 647.5)
}
