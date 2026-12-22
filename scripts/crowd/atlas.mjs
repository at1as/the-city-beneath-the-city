// Build a single material atlas so a clothed, rigged person can be drawn in one call.
// Run from the unpacked CC0 asset folder described in SOURCES.md.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const skins = [
  'young_caucasian_male',
  'young_african_female',
  'middleage_asian_male',
  'young_caucasian_female',
  'middleage_african_male',
  'young_asian_female',
  'old_caucasian_male',
  'middleage_caucasian_female',
  'young_african_male',
  'young_asian_male',
  'middleage_asian_female',
  'middleage_caucasian_male',
  'middleage_african_female',
  'old_asian_female',
  'old_asian_male',
  'old_african_male',
  'old_african_female',
  'old_caucasian_female',
  'young_caucasian_male2',
  'young_caucasian_female2',
]
const suits = [
  'male_casualsuit01',
  'male_casualsuit03',
  'male_casualsuit05',
  'male_casualsuit06',
  'male_elegantsuit01',
  'female_casualsuit01',
  'female_elegantsuit01',
  'female_casualsuit02',
  'male_casualsuit02',
  'male_casualsuit04',
  'male_worksuit01',
]
const hair = [
  'short01',
  'short02',
  'short03',
  'short04',
  'afro01',
  'bob01',
  'bob02',
  'braid01',
  'long01',
  'ponytail01',
]
const tiles = {},
  composite = ['-size', '4096x4096', 'xc:none']
const add = (group, name, x, y, size, head = false) => {
  const path = 'sys/' + group + '/' + name + '/'
  const filename =
    name === 'low-poly'
      ? 'sys/eyes/materials/brown_eye.png'
      : path + readFileSync(path + name + '.mhmat', 'utf8').match(/diffuseTexture\s+(\S+)/i)[1]
  const args = [filename]
  // Each head occupies its own UV island. Give it roughly twice the linear
  // resolution, with an inset for filtering at the scalp and jaw.
  if (head) args.push('-resize', '2048x2048!', '-crop', '768x1476+1280+327', '+repage')
  args.push('-resize', size + 'x' + (head ? 768 : size) + '!')
  // Use plain cloth sampled from the same garment for the chest panels.
  // This leaves room for the per-walker knits and printed patterns.
  const patch = {
    male_casualsuit02: [80, 80, 318, 68, 318, 156],
    male_casualsuit04: [80, 80, 318, 68, 318, 151],
    male_casualsuit06: [110, 50, 287, 77, 287, 132],
    female_casualsuit01: [104, 104, 453, 96, 349, 96],
    female_casualsuit02: [104, 104, 453, 96, 349, 96],
  }[name]
  if (patch) {
    const [w, h, dx, dy, x, y] = patch
    args.push(
      '(',
      '+clone',
      '-crop',
      w + 'x' + h + '+' + x + '+' + y,
      '+repage',
      ')',
      '(',
      '-size',
      w + 'x' + h,
      'xc:black',
      '-fill',
      'white',
      '-draw',
      'roundrectangle 2,2 ' + (w - 3) + ',' + (h - 3) + ' 9,9',
      '-blur',
      '0x2',
      ')',
      '-geometry',
      '+' + dx + '+' + dy,
      '-composite',
      '+repage',
      '-geometry',
      '+0+0',
    )
  }
  const ao = path + name + '_ao.png'
  if (existsSync(ao) && name.includes('suit'))
    args.push(
      '(',
      ao,
      '-resize',
      size + 'x' + size + '!',
      '-level',
      '-40%,100%',
      ')',
      '-compose',
      'Multiply',
      '-composite',
    )
  if (group !== 'hair' && group !== 'eyebrows') args.push('-alpha', 'off')
  const tile = 'mat-' + name + (head ? '-head' : '') + '.png'
  execFileSync('magick', [...args, '-depth', '8', '-strip', tile])
  composite.push(tile, '-geometry', '+' + x + '+' + y, '-composite')
  tiles[name + (head ? '-head' : '')] = [x / 4096, y / 4096, size / 4096]
}
skins.forEach((name, i) => {
  add('skins', name, (i % 10) * 400, Math.floor(i / 10) * 768, 400, true)
  add('skins', name, (i % 10) * 320, 1536 + Math.floor(i / 10) * 320, 320)
})
suits.forEach((v, i) => add('clothes', v, (i % 6) * 640, 2176 + Math.floor(i / 6) * 640, 640))
hair.forEach((v, i) => add('hair', v, i * 400, 3456, 400))
for (let i = 0; i < 6; i++)
  add('clothes', 'shoes0' + (i + 1), 3200 + (i % 3) * 288, 1536 + Math.floor(i / 3) * 288, 288)
add('eyes', 'low-poly', 3200, 2816, 320)
for (const [i, brow] of ['001', '003', '005', '007', '009', '011'].entries()) {
  add('eyebrows', 'eyebrow' + brow, 3200 + (i % 3) * 272, 3136 + Math.floor(i / 3) * 744, 208)
}
execFileSync('magick', [...composite, '-strip', '-quality', '91', 'crowd.webp'])
writeFileSync('tiles.json', JSON.stringify({ tiles, skins, suits, hair }))
