import { french } from './fr-CA.js'

export const isFrench = () => globalThis.document?.documentElement.lang === 'fr-CA'
export const t = text => isFrench() ? french[text] ?? globalThis.walkUI?.messages[text] ?? text : text

export function decimal(value, digits) {
  const fixed = value.toFixed(digits)
  return isFrench() ? fixed.replace('.', ',') : fixed
}

export function distance(metres) {
  const space = isFrench() ? ' ' : ' '
  return metres > 1000
    ? decimal(metres / 1000, 2) + space + 'km'
    : Math.max(1, Math.round(metres)) + space + 'm'
}

export function collisions(n) {
  if (isFrench()) return n + (n > 1 ? ' collisions' : ' collision')
  return n + (n === 1 ? ' bump' : ' bumps')
}
