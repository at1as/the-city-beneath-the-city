// Page 1 rendered at 1480px square. Crop origins are measured from the top left.
// Each pair is [Géobase node, crop u, crop v, local east m, local south m].
// Local origin is node 20900, (299205.360, 5040463.198) in the city's grid.
// Grid north is rotated to align with the downtown blocks (34.6° east of north for local east).
// Montréal Géobase – noeuds, CC BY 4.0. See SOURCES.md for transformation and limits.
export const registration = {
  mcgill: {
    source:
      'https://www.stm.info/getContentAsset/08d75041-7371-4235-849e-6012b80cf6d6/dfc3d011-8f63-43f6-9ed8-4b444333a1d0/mcgill-plan-quartier',
    crop: [210, 654],
    fit: [
      [0.654369, 0.000318, -283.98042],
      [-0.001798, 0.603292, -88.937652],
    ],
    pairs: [
      [20900, 432, 150, 0, 0],
      [17119, 552, 143, 77.33, -4.24],
      [17008, 180, 431, -168.21, 171.57],
      [17009, 163, 431, -178.11, 171.58],
      [22874, 430, 432, -2.26, 172.22],
      [17118, 556, 432, 78.41, 172.38],
      [17007, 166, 564, -172.92, 250],
      [15488, 428, 564, -3.66, 248.99],
      [22836, 429, 500, -2.27, 211.27],
    ],
  },
  bona: {
    source:
      'https://www.stm.info/getContentAsset/fd6a3fd0-db1a-47d8-a3d7-e22a587b8315/dfc3d011-8f63-43f6-9ed8-4b444333a1d0/2S52-BONAVENTUREPQSW.pdf?language=fr',
    crop: [670, 180],
    fit: [
      [0.621635, -0.001054, -326.459137],
      [-0.001046, 0.608128, 272.772409],
    ],
    pairs: [
      [23986, 124, 225, -249.5, 407.97],
      [23983, 124, 243, -249.5, 420.73],
      [15535, 124, 425, -249.28, 527.97],
      [15534, 479, 421, -29.15, 530.72],
      [23964, 523, 421, -3.11, 531.61],
      [16767, 126, 595, -248.91, 637.99],
      [23973, 478, 567, -29.2, 615.75],
      [23972, 515, 565, -6.73, 612.42],
      [20920, 127, 836, -249.26, 782.08],
      [20919, 441, 874, -52.58, 802.52],
    ],
  },
  square: {
    source:
      'https://www.stm.info/getContentAsset/c2c2d1d1-7f9d-4308-9127-db6bfd0078b4/dfc3d011-8f63-43f6-9ed8-4b444333a1d0/square-victoria-oaci-plan-quartier',
    crop: [72, 636],
    fit: [
      [0.58899, 0.010111, -147.659444],
      [-0.003917, 0.600458, 588.654497],
    ],
    pairs: [
      [23973, 211, 48, -29.2, 615.75],
      [17043, 514, 13, 159.16, 591.72],
      [25982, 190, 180, -33.02, 691.97],
      [6651, 223, 180, -17.12, 694.09],
      [6650, 546, 143, 179.44, 677.39],
      [29153, 611, 136, 217.38, 674.48],
      [22864, 736, 129, 290.07, 664.17],
      [21446, 964, 109, 415.47, 648.76],
      [20919, 154, 352, -52.58, 802.52],
      [19439, 740, 335, 290.92, 783.34],
      [21505, 957, 318, 418.11, 774.8],
    ],
  },
  armes: {
    source:
      'https://www.stm.info/getContentAsset/c1d7cf93-c527-4eb3-a6ad-04292ace94af/dfc3d011-8f63-43f6-9ed8-4b444333a1d0/PLACE-D-ARMES-plan-de-quartier.pdf?language=fr',
    crop: [287, 190],
    fit: [
      [0.61483, 0.016157, 428.705508],
      [-0.010134, 0.614277, 268.486325],
    ],
    pairs: [
      [11816, 492, 409, 736.26, 511.57],
      [17735, 355, 417, 652.76, 517.77],
      [21673, 163, 457, 533.9, 544.78],
      [17811, 492, 566, 739.22, 612.52],
      [17826, 352, 566, 656.64, 614.35],
      [21447, 161, 582, 538.49, 626.67],
      [21448, 646, 566, 835.6, 612.27],
      [17704, 647, 393, 833.12, 500.4],
      [24067, 646, 125, 828.64, 339.88],
      [24082, 490, 125, 732.53, 343.86],
      [11817, 490, 160, 731.6, 359.77],
      [24069, 158, 162, 529.58, 367.84],
    ],
  },
  arts: {
    source:
      'https://www.stm.info/getContentAsset/21a53b5d-d156-49c2-a885-11768938510f/dfc3d011-8f63-43f6-9ed8-4b444333a1d0/PLACE-DES-ARTS-plan-de-quartier',
    crop: [610, 786],
    fit: [
      [0.614992, 0.017463, 461.31945],
      [-0.009172, 0.628634, -1.001948],
    ],
    pairs: [
      [15336, 91, 247, 521.14, 153.31],
      [21467, 424, 234, 726.62, 142.29],
      [24082, 424, 554, 732.53, 343.86],
      [15335, 91, 563, 526.16, 352.16],
      [24069, 92, 588, 529.58, 367.84],
      [11817, 425, 581, 731.6, 359.77],
    ],
  },
}
export function project(sheet, u, v) {
  return registration[sheet].fit.map(([a, b, c]) => a * u + b * v + c)
}
export function residuals(sheet) {
  return registration[sheet].pairs.map(([, u, v, x, z]) => {
    const [east, south] = project(sheet, u, v)
    return Math.hypot(east - x, south - z)
  })
}
// Floor-plan control points. Only the measured axis is retained where
// a corridor was straightened across two adjoining sheets.
export const anchors = {
  eaton: ['mcgill', 271, 412],
  mouth: ['mcgill', 255.5, 449],
  cathcart: ['mcgill', 297, 549],
  palace: ['mcgill', 255, 499],
  bend: ['mcgill', 295, 531],
  north: ['mcgill', 309, 658],
  westGallery: ['bona', 211, 62],
  queen: ['bona', 193, 225],
  fairmont: ['bona', 224, 301],
  south: ['bona', 289, 183],
  hall: ['bona', 422, 188],
  stationWest: ['bona', 225, 406],
  stationTurn: ['bona', 225, 439],
  stationSouth: ['bona', 205, 460],
  bridge: ['bona', 205, 559],
  bonaventure: ['bona', 165.5, 643],
  eastHall: ['bona', 423, 653],
  oaci: ['square', 175.2, 213.6],
  viaduct: ['square', 213, 219],
  gallery: ['square', 254, 210],
  galleryDoor: ['square', 290, 207],
  house: ['square', 340, 200],
  corner: ['square', 344, 253],
  landing: ['square', 350, 257],
  junction: ['square', 362, 257],
  link: ['square', 363, 267],
  gate: ['square', 536, 254],
  // Follow the blue passage past the overlapping station footprint to entrance A.
  square: ['square', 595, 255.6],
  metroIn: ['square', 594.5, 236.2],
  metroWest: ['square', 555.5, 242.5],
  metroOut: ['square', 606, 238],
  cdp: ['square', 621, 238],
  rise: ['square', 621, 228],
  artStart: ['square', 635, 232.5],
  colonnade: ['square', 730, 232],
  riopelle: ['square', 749, 222],
  palais: ['square', 972, 221],
  vanHoutte: ['armes', 26, 733],
  palaisWest: ['armes', 53, 647],
  place: ['armes', 341, 641],
  viger: ['armes', 344, 571],
  cote: ['armes', 345, 482],
  lobby: ['armes', 344, 378],
  favreau: ['armes', 310, 378],
  eastDoor: ['armes', 464, 356],
  northDoor: ['armes', 320, 199],
  southDoor: ['arts', 260, 529],
  fountain: ['arts', 243, 389],
}
export function anchor(id) {
  return project(...anchors[id]).map((n) => Math.round(n * 10) / 10)
}
// Linear fit against Géobase WGS84 pairs around the district. For visual overlays.
export function lonLat({ x, z }) {
  return [
    -73.5715933593 + 7.25811467e-6 * x + 1.05393017e-5 * z,
    45.5040678238 + 7.41101757e-6 * x - 5.10371282e-6 * z,
  ].map((n) => +n.toFixed(7))
}
export function planFor(e) {
  if (['outside', 'street'].includes(e.kind)) return null
  if (['eaton', 'shop', 'passage'].includes(e.kind)) return 'mcgill'
  if (e.kind === 'pvm' && e.a.z < 310) return 'mcgill'
  if (e.a.x < -51) return 'bona'
  if (e.a.x < 439) return 'square'
  if (['desEntry', 'desBank', 'desGallery', 'plaza'].includes(e.kind)) return 'arts'
  return 'armes'
}
export function toSheet(key, { x, z }) {
  const [[a, b, c], [d, e, f]] = registration[key].fit
  const det = a * e - b * d
  return [(e * (x - c) - b * (z - f)) / det, (a * (z - f) - d * (x - c)) / det]
}
