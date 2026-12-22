import { itinerary } from './crowdMotion.js'
import { waiting } from './navigation.js'
import { streetPoint, bearing, benches } from './streetPlan.js'

// Locations come from the same floor plans as the scenery. Direction is
// degrees from +z toward +x. See SOURCES.md for the tour samples and limits.
const rad = Math.PI / 180
const point = (x, z, seconds, angle, action = 'browse') => ({
  x,
  z,
  wait: seconds,
  face: angle == null ? undefined : angle * rad,
  action: seconds > 1 ? action : undefined,
})
function lane(u, v, seconds, angle, action) {
  const { x, z } = streetPoint(u, v)
  return point(x, z, seconds, angle == null ? undefined : angle + bearing / rad, action)
}
export function crowdPlan() {
  const people = []
  let zone,
    party = 0,
    outdoors = false
  function add(p) {
    const id = people.length
    const points = p.route ? p.route.legs.flatMap((l) => l.path.points) : [p]
    const xs = points.map((v) => v.x + p.dx),
      zs = points.map((v) => v.z + p.dz)
    people.push({
      ...p,
      id,
      zone,
      party,
      outdoors,
      left: Math.min(...xs),
      right: Math.max(...xs),
      top: Math.min(...zs),
      bottom: Math.max(...zs),
    })
  }
  function wait(p, action = 'watch', seated = false) {
    party++
    add({ ...p, action, seated, dx: 0, dz: 0, pace: 0, shift: 0 })
  }
  // Two friends exchange glances and take turns speaking while waiting.
  function conversation(a, b, action) {
    party++
    for (const [member, p, q] of [
      [0, a, b],
      [1, b, a],
    ]) {
      add({ ...p, action, dx: 0, dz: 0, pace: 0, shift: 0, partner: [q.x - p.x, q.z - p.z], member })
    }
  }
  function walk(nodes, count = 1, { pace, phase, spacing, loop = false } = {}) {
    party++
    pace ??= count === 1 ? 1.2 + ((party * 0.179) % 0.38) : 0.99 + ((party * 0.157) % 0.29)
    const route = itinerary(nodes, pace, 1.2 + ((party * 0.473) % 1.1), loop)
    const a = nodes[0],
      b = nodes.at(-1)
    const angle = Math.atan2(b.x - a.x, b.z - a.z)
    const [sx, sz] = spacing ?? [0.86 * Math.cos(angle), -0.86 * Math.sin(angle)]
    const shift = (phase ?? (party * 0.618033989) % 1) * route.period
    for (let member = 0; member < count; member++) {
      const side = member - (count - 1) / 2
      const delay = member === 0 ? 0 : member === 1 ? 0.12 + (party % 5) * 0.07 : 0.6
      add({
        route,
        pace,
        shift: shift + route.period - delay,
        dx: sx * side,
        dz: sz * side,
        partner: count === 1 ? null : [sx * (side < 0 ? 1 : -1), sz * (side < 0 ? 1 : -1)],
        member,
      })
    }
  }
  const path = (a, b, n, options) => walk([point(...a), point(...b)], n, options)
  // Two opposite belts with a short walk across each landing.
  function escalators(up, down, z0, z1, phase) {
    const a = point(up, z0, 0.16),
      b = point(up, z1, 0.18),
      c = point(down, z1, 0.16),
      d = point(down, z0, 0.18)
    a.platform = b.platform = 'up'
    c.platform = d.platform = 'down'
    walk(
      [
        a,
        b,
        point(up, z1 - 1.69),
        point(down, z1 - 1.69),
        c,
        d,
        point(down, z0 + 1.64),
        point(up, z0 + 1.64),
      ],
      1,
      { loop: true, phase, pace: 1.06 },
    )
  }

  zone = 'Eaton'
  // Shop-side pair, single commuters beside the kiosks, browsing at the glass.
  path([-105.08, 134], [-105.47, 79], 2, { phase: 0.397, pace: 1.14 })
  path([-107.39, 80], [-107.28, 132], 1, { phase: 0.14, pace: 1.36 })
  path([-103.26, 81], [-103.64, 132], 2, { phase: 0.29 })
  walk(
    [
      point(-102.95, 79),
      point(-101.57, 87),
      point(-100.17, 92.6, 10, 87),
      point(-102.2, 100),
      point(-101.83, 122.8),
      point(-100.09, 128, 7.2, 81),
    ],
    1,
    { phase: 0.046, pace: 1.04 },
  )
  walk(
    [
      point(-105.8, 82),
      point(-106, 101),
      point(-106.84, 108),
      point(-107.5, 113.4, 7.3, -92),
      point(-106.7, 120),
      point(-106, 135),
    ],
    1,
    { phase: 0.252 },
  )
  wait(point(-107.42, 90.71, 0, -91), 'browse')
  wait(point(-111.78, 124, 0, -41), 'phone')
  path([-107.73, 140], [-107.48, 162])
  zone = 'McGill'
  path([-117.58, 184], [-117.9, 209.5])
  zone = 'PVM'
  path([-82.69, 276], [-82.68, 306.4], 2)
  path([-80.57, 305], [-80.72, 278])
  walk(
    [
      point(-85, 308.8),
      point(-103, 308.8),
      point(-109.8, 307.44, 8.9, 178),
      point(-117.5, 308.63),
      point(-153, 308.95),
    ],
    2,
    { spacing: [0.45, 0.87] },
  )
  path([-192, 311.28], [-87, 311.15], 2)
  path([-138, 309.88], [-191, 309.64])
  path([-196.65, 316], [-196.5, 378], 2)
  walk([
    point(-194.25, 378),
    point(-194.14, 352),
    point(-192.96, 346.2, 6.8, 88),
    point(-194.1, 340),
    point(-194.48, 314),
  ])
  zone = 'Halles'
  path([-205.71, 421], [-205.83, 447])
  path([-188.6, 489], [-188.57, 452])
  zone = 'Gare'
  // Occupied seats are asymmetric and leave space for the cases in stationLeg.
  for (const [i, seats] of [
    [0, [-3, -1, 2]],
    [1, [-2, 2]],
    [2, [1]],
    [3, [-2, 1]],
    [4, [-1]],
    [6, [-2, 2]],
    [7, [1]],
    [9, [-2]],
    [10, [2, -1]],
    [12, [-2]],
    [13, [2]],
  ]) {
    const { x, z, facing } = waiting[i]
    for (const j of seats)
      wait(point(x + j * 0.616, z, 0, facing === 1 ? 0 : 180), (j + i) % 3 ? 'phone' : 'watch', true)
  }
  wait(point(-181.62, 503.16, 0, -133), 'phone')
  conversation(point(-183.98, 507.06, 0, 112), point(-184.8, 506.36, 0, 63), 'board')
  wait(point(-171.46, 505.6, 0, -77), 'board')
  wait(point(-138.3, 504.6, 0, 72), 'board')
  wait(point(-109.45, 507.06, 0, 92), 'phone')
  // Approach the departure display from the food arcade, check it and leave.
  walk(
    [
      point(-188.59, 491),
      point(-188.16, 497),
      point(-184.34, 501.3),
      point(-184.06, 504.98, 16, 75, 'board'),
    ],
    1,
    { phase: 0.37 },
  )
  path([-193, 498.8], [-143, 498.1], 2)
  path([-111, 500.45], [-183, 501.1])
  path([-173.3, 502.24], [-93, 501.91])
  path([-177, 496.7], [-117, 496.6])
  path([-82, 498.54], [-126, 498.51], 2)
  path([-189, 515.48], [-123, 514.13])
  path([-111, 512.53], [-181, 512.22], 2)
  path([-146, 516.2], [-88, 516.91])
  path([-188.55, 514.8], [-188.1, 495.92])
  zone = 'Bonaventure'
  path([-200.38, 556], [-200.16, 602])
  path([-223.31, 663], [-223.48, 630])
  path([-197.9, 669.18], [-70, 670.29])
  zone = 'Victoria'
  walk([point(-38, 717.46), point(-20, 720.02), point(4.1, 714.65), point(31, 711.68)])
  // In the skylight and mosaic footage entire fields of view are empty.
  path([73, 746.32], [109, 743.2])
  zone = 'CDP'
  path([357.42, 718.72], [411.7, 718.53])
  zone = 'Palais'
  path([445.85, 689.84], [446.28, 668.62], 2)
  path([476.62, 668.22], [475.86, 691])
  path([485, 667.72], [531, 666.28], 2)
  path([500, 663.49], [554, 661.84])
  path([533, 664.66], [599, 661.53], 2)
  path([594, 658.22], [553, 659])
  walk([
    point(576, 664.23),
    point(593, 663.12),
    point(600, 664.65, 9.6, 4),
    point(607, 663.61),
    point(620, 663.38),
  ])
  path([622, 655.72], [592, 658.4])
  zone = 'Armes'
  path([658.4, 644.1], [658.3, 636.63])
  escalators(645.85, 644.43, 634, 622.25, 0.49)
  walk(
    [point(645.37, 618), point(648, 608.6), point(648, 598), point(647.34, 589.6), point(647.34, 583.6)],
    2,
    { spacing: [0.94, 0.07] },
  )
  path([649.61, 559], [646.91, 523])
  zone = 'Guy-Favreau'
  wait(point(629.22, 477.3, 0, -90), 'phone', true)
  wait(point(627.38, 466.595, 0, 0), 'watch', true)
  wait(point(621.08, 482.3, 0, -86), 'browse')
  walk(
    [
      point(624.16, 495),
      point(623.97, 488),
      point(621.16, 483.53, 13.5, -84),
      point(623.11, 483.17),
      point(623.14, 476),
      point(623.26, 453),
    ],
    1,
    { phase: 0.22 },
  )
  path([624.53, 450], [624.31, 492], 2)
  path([626.52, 479], [626.58, 469])
  path([628.53, 428.35], [620.07, 439.06], 2)
  path([626.91, 419.39], [626.78, 450])
  wait(point(632.28, 432.38, 0, -86), 'phone')
  zone = 'René-Lévesque'
  path([628.43, 384], [629.4, 334], 2)
  path([631.54, 335], [630.69, 382])
  path([631.25, 368], [631.87, 334])
  zone = 'Desjardins'
  escalators(632.49, 628.51, 313.5, 303.9, 0.346)
  escalators(632.49, 628.51, 313.5, 303.9, 0.79)
  path([635.29, 297], [635.1, 272], 2)
  walk([
    point(633.44, 299),
    point(633.57, 287),
    point(632.06, 280.53, 12, -94),
    point(634.18, 275),
    point(635.05, 269),
  ])
  wait(point(632.15, 278.28, 0, -83), 'browse')
  wait(point(632.22, 277.21, 0, -105), 'phone')
  path([637.97, 271.6], [638.72, 299.8])
  path([628.44, 261.74], [628.35, 221.36], 3, { phase: 0.17 })
  path([625.32, 219.87], [625.4, 260], 2)
  path([627.71, 254.8], [627.67, 222.1])
  walk([
    point(622.7, 259.07),
    point(624.86, 251.6),
    point(624.98, 244.3, 14, -111, 'watch'),
    point(625.12, 231),
    point(623.41, 221),
  ])
  conversation(point(624.93, 239.49, 0, -121), point(624.66, 238.46, 0, -49), 'watch')
  wait(point(614.28, 248.09, 0, 145), 'phone')
  wait(point(619.42, 234.19, 0, -18), 'watch')
  wait(point(622.71, 263.04, 0, 12), 'browse')
  path([631.83, 261.26], [600.14, 260.7], 3)
  path([612.01, 258.2], [637.23, 257.99], 2)
  path([608.87, 254.27], [609.14, 222.72], 2)
  path([614.47, 251.01], [615.76, 260.52])
  path([598.44, 222.3], [629.26, 222.84], 2)
  path([628.88, 227.17], [601.91, 227.58])
  path([636.5, 253.6], [640, 243.7], 2)
  wait(point(635.48, 221.22, 0, 169), 'browse')
  wait(point(636.68, 221.47, 0, 190), 'browse')
  path([645.64, 258.97], [645.62, 225.12])
  zone = 'Saint-Urbain'
  path([633.16, 486.36], [662, 485.16])
  path([674, 482.9], [707.63, 481.85])
  outdoors = true
  path([727.45, 487.83], [727.94, 509.35], 2)
  path([729.04, 509.36], [728.97, 487.03])
  wait(point(728.1, 509.77, 0, 89), 'watch')
  zone = 'Chinatown'
  // Through traffic and counterflow share the street. Keep the north row of
  // planters and the restaurant boards clear. Leave gaps between parties.
  const march = (a, b, v, n, phase) => walk([lane(a, v), lane(b, v)], n, { phase, spacing: [0.1, 0.84] })
  march(-14, 80, -0.62, 2, 0.048)
  march(79, -14, 1.37, 2, 0.16)
  march(2, 80, 0.21, 1, 0.188)
  march(81, -9, -0.95, 1, 0.331)
  march(-10, 82, 1.31, 2, 0.427)
  march(79, 1, -0.31, 3, 0.36)
  march(2, 78, 1.65, 1, 0.31)
  march(81, 2, 0.64, 2, 0.094)
  march(78, -8, -0.83, 1, 0.198)
  march(3, 81, 0.07, 2, 0.294)
  march(79, 19, 1.95, 1, 0.23)
  march(45, 79, -0.69, 2, 0.307)
  march(80, 35, 0.21, 1, 0.22)
  // Groups linger within the shop frontage, others look and keep moving.
  for (const [i, offset] of [
    [0, 0.48],
    [1, -0.36],
    [2, -0.18],
    [3, 0.32],
  ]) {
    const [u, v] = benches[i]
    wait(lane(u + offset, v, 0, 0), i % 2 ? 'phone' : 'watch', true)
  }
  wait(lane(11.07, -3.14, 0, 172), 'browse')
  wait(lane(10.2, -3.16, 0, 141), 'browse')
  wait(lane(22.87, -2.79, 0, 171), 'phone')
  wait(lane(33.37, 2.88, 0, -14), 'browse')
  wait(lane(43.35, -2.42, 0, 165), 'browse')
  wait(lane(44.29, -2.49, 0, -162), 'browse')
  conversation(lane(50.82, 2.86, 0, 33), lane(51.88, 3, 0, -45), 'browse')
  wait(lane(52.75, 2.58, 0, -71), 'phone')
  conversation(lane(66.4, -2.87, 0, -129), lane(65.42, -2.51, 0, 119), 'browse')
  wait(lane(74.83, 2.53, 0, -28), 'phone')
  walk([lane(3, 1.54), lane(6, 2), lane(11.54, 2.97, 9, 12), lane(17, 1.7), lane(33, 1.26)])
  walk([lane(10, -0.71), lane(18, -0.85), lane(20.38, -2.99, 11, 177), lane(26, -0.75), lane(42, -0.84)])
  walk(
    [lane(24, 1.54), lane(36, 1.55), lane(41.81, 2.87, 8, -9), lane(47.76, 1.74), lane(58, 1.84)],
    2,
    { spacing: [0.89, 0.19] },
  )
  walk([lane(36, -1.04), lane(48, -1.05), lane(52, -2.32, 12.8, 177), lane(55, -0.73), lane(68, -0.74)])
  walk([lane(48, 1.19), lane(60, 1.25), lane(61.1, 2.84, 7.9, -4), lane(66, 1.62), lane(77, 1.4)])
  march(85, 113, -0.79, 2, 0.18)
  march(111, 85, 1.49, 2, 0.24)
  march(87, 117, 0.57, 1, 0.36)
  march(43, 97, 1.14, 2, 0.384)
  march(103, 60, -0.52, 2, 0.239)
  march(34, -10, 0.2, 2, 0.42)
  march(2, 31, 1.58, 1, 0.124)
  conversation(lane(71.77, 2.86, 0, 74), lane(72.86, 2.51, 0, -39), 'watch')
  // The footage has sustained two-way traffic along the length of
  // the Jade terrace, with groups continuing through the square at Clark.
  march(10, 102, 0.03, 2, 0.047)
  march(82, 26, 1.76, 1, 0.886)
  march(97, 23, -0.73, 2, 0.489)
  march(69, 104, 1.27, 2, 0.192)
  march(105, 58, -0.76, 1, 0.659)
  // Another party heads toward the glass lift on the gallery side of the plaza.
  zone = 'Desjardins'
  outdoors = false
  walk([point(634.18, 295), point(634.33, 285), point(634.91, 271), point(631.29, 267.3)], 2, {
    phase: 0.73,
  })
  return people
}
