// Build progressively simpler index sets over a shared vertex buffer.
// Source files are the output of bake.py. Uses meshoptimizer 0.22 offline.
import { deflateRawSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'
import { MeshoptSimplifier as simp } from 'meshoptimizer'
await simp.ready
const buf = readFileSync('people.bin')
const meta = JSON.parse(readFileSync('people.json'))
const stream = []
let offset = 0
for (const info of meta) {
  const block = buf.subarray(offset, offset + info.n * 22)
  offset += block.length
  let tris = new Uint16Array(buf.buffer, buf.byteOffset + offset, info.m)
  offset += 2 * info.m
  const xy = new Float32Array(info.n * 3)
  for (let j = 0; j < info.n; j++)
    for (let k = 0; k < 3; k++) xy[j * 3 + k] = block.readInt16LE(j * 22 + k * 2) / 15000
  stream.push(block, Buffer.from(tris.buffer, tris.byteOffset, tris.byteLength))
  info.lods = [tris.length]
  for (const size of [7200, 2000]) {
    const [ind] = simp.simplify(new Uint32Array(tris), xy, 3, size * 3, 0.028)
    stream.push(Buffer.from(new Uint16Array(ind).buffer))
    info.lods.push(ind.length)
    tris = ind
  }
}
const header = Buffer.from(JSON.stringify(meta))
const n = Buffer.alloc(4)
n.writeUInt32LE(header.length)
const out = deflateRawSync(Buffer.concat([n, header, ...stream]), { level: 9 })
writeFileSync('commuters.bin', out)
console.log(
  out.length,
  meta.map((m) => m.lods[2] / 3),
)
