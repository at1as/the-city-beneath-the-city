// Only map and export itineraries between fixed stops use this. A freely
// walking player can rejoin an aisle along an arbitrary, unverified path.
import { nearest } from './navigation.js'
import { len } from './network.js'
export function alignment(trip) {
  const metres = { Plan: 0, Footage: 0, Reconstructed: 0 }
  const runs = []
  for (const { a, b, s, d } of trip.parts) {
    // The first point is a copy of the starting position without a node id.
    const edge =
      b.edges?.find((e) => len(e.a === b ? e.b : e.a, a) < 0.00001) ??
      nearest(trip.sample(s + d / 2)).edge
    const source = edge.section.confidence
    const outside = ['outside', 'street'].includes(edge.kind)
    metres[source] += d
    const last = runs.at(-1)
    if (last?.source === source && last.outside === outside) {
      last.points.push(b)
      last.to = s + d
    } else runs.push({ from: s, to: s + d, source, outside, points: [a, b], name: edge.section.name })
  }
  return { metres, runs }
}
