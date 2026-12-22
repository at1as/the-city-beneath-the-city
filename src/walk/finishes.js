import * as T from 'three'
import surfaceUrl from './aggregate.webp?inline'
import roughnessUrl from './wear.webp?inline'

// Channel-packed monochrome maps from the Poly Haven CC0 scans. The channels
// carry terrazzo, exposed aggregate and granite in that order. These are data,
// not sRGB colour. Existing floor patterns determine the colour and scale.
export const finishes = { surfaceMap: { value: null }, wearMap: { value: null } }
export async function loadFinishes() {
  const loader = new T.TextureLoader()
  await Promise.all(
    [
      [surfaceUrl, finishes.surfaceMap],
      [roughnessUrl, finishes.wearMap],
    ].map(async ([url, slot]) => {
      const map = await loader.loadAsync(url)
      map.wrapS = map.wrapT = T.RepeatWrapping
      map.anisotropy = 4
      slot.value = map
    }),
  )
}
