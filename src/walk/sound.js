// Procedural spatial soundscape for Montréal's RÉSO and Chinatown.
// Pure Web Audio synthesis (no external audio files) so it works both online and offline.
import { fountain, gare, victoria, armes, door } from './network.js'

const LARGE_HALLS = new Set(['station', 'plaza', 'eaton', 'riopelle', 'guyAtrium', 'skylight'])
const MEDIUM_HALLS = new Set([
  'pvm',
  'galleryB',
  'garden',
  'foyer',
  'tickets',
  'galerie',
  'guy',
  'desGallery',
  'desEntry',
  'courtyard',
  'cdpHall',
  'cdpJunction',
])
const BUSY_RETAIL = new Set([
  'eaton',
  'shop',
  'pvm',
  'market',
  'station',
  'galleryB',
  'riopelle',
  'garden',
  'foyer',
  'tickets',
  'galerie',
  'guy',
  'guyAtrium',
  'desGallery',
  'plaza',
  'street',
])
const METRO_KINDS = new Set(['metro', 'fare', 'stmStair', 'marche', 'sortie', 'seuil'])
const CARPET_KINDS = new Set(['cdpWhite', 'cdpBlue', 'cdpEast', 'rotunda'])
const ESCALATOR_KINDS = new Set([
  'passage',
  'transfer',
  'ascentB',
  'eastHall',
  'oaciLift',
  'stmStair',
  'palLift',
  'viaductLift',
  'guyLift',
  'northBank',
  'desBank',
])

function makePinkNoise(ctx, seconds = 6) {
  const len = Math.floor(ctx.sampleRate * seconds)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const out = buf.getChannelData(0)
  let b0 = 0,
    b1 = 0,
    b2 = 0,
    b3 = 0,
    b4 = 0,
    b5 = 0,
    b6 = 0
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1
    b0 = 0.99886 * b0 + w * 0.0555179
    b1 = 0.99332 * b1 + w * 0.0750759
    b2 = 0.969 * b2 + w * 0.153852
    b3 = 0.8665 * b3 + w * 0.3104856
    b4 = 0.55 * b4 + w * 0.5329522
    b5 = -0.7616 * b5 - w * 0.016898
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11
    b6 = w * 0.115926
  }
  return buf
}

function makeWhiteNoise(ctx, seconds = 2) {
  const len = Math.floor(ctx.sampleRate * seconds)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const out = buf.getChannelData(0)
  for (let i = 0; i < len; i++) out[i] = Math.random() * 2 - 1
  return buf
}

function makeRoomIR(ctx, seconds = 1.75) {
  const rate = ctx.sampleRate
  const len = Math.floor(rate * seconds)
  const ir = ctx.createBuffer(2, len, rate)
  const taps = [
    [0.017, 0.42],
    [0.029, 0.31],
    [0.047, 0.24],
    [0.071, 0.17],
    [0.103, 0.12],
  ]
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch)
    let lp = 0
    for (let i = 0; i < len; i++) {
      const k = 1 - i / len
      const env = k * k * Math.pow(k, 0.85)
      lp = lp * 0.52 + (Math.random() * 2 - 1) * 0.48
      data[i] = lp * env * 0.36
    }
    for (const [sec, amp] of taps) {
      const idx = Math.floor((sec + ch * 0.0045) * rate)
      if (idx < len) data[idx] += (ch ? -1 : 1) * amp * 0.35
    }
  }
  return ir
}

export function createSound(initialContext) {
  let ctx = null
  let master, reverbSend, reverbWet
  let pinkBuf, whiteBuf
  let hvacFilter, hvacGain, humGain
  let murmurFilter, murmurGain
  let railGain
  let waterSprayGain, waterSplashGain, waterBasinGain
  let windFilter, windGain, trafficGain, streetAirGain
  let escGain

  let muted = false
  let unlocked = false
  let lastStepDist = 0
  let lastStepTime = 0
  let footAlt = false
  let lastMixTime = 0
  let nextChimeAt = 12
  let nextBirdAt = 6

  function loopNoise(buf, filterType, freq, q, dest, reverbAmt = 0) {
    const src = ctx.createBufferSource()
    src.buffer = buf
    src.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = filterType
    filter.frequency.value = freq
    if (q) filter.Q.value = q
    const gain = ctx.createGain()
    gain.gain.value = 0
    src.connect(filter).connect(gain).connect(dest)
    if (reverbAmt > 0) {
      const send = ctx.createGain()
      send.gain.value = reverbAmt
      gain.connect(send).connect(reverbSend)
    }
    src.start(0, Math.random() * (buf.duration * 0.8))
    return { filter, gain }
  }

  function init() {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return false
    if (ctx) return true
    try {
      ctx = initialContext ?? new AC()
    } catch {
      return false
    }
    pinkBuf = makePinkNoise(ctx, 6)
    whiteBuf = makeWhiteNoise(ctx, 2)

    master = ctx.createGain()
    master.gain.value = 0
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.knee.value = 18
    comp.ratio.value = 3.2
    comp.attack.value = 0.008
    comp.release.value = 0.16
    master.connect(comp).connect(ctx.destination)

    // Convolver reverb bus for stone halls (Gare Centrale, Desjardins, Eaton, Palais).
    reverbSend = ctx.createGain()
    reverbSend.gain.value = 1
    const convolver = ctx.createConvolver()
    convolver.buffer = makeRoomIR(ctx, 1.75)
    const reverbLP = ctx.createBiquadFilter()
    reverbLP.type = 'lowpass'
    reverbLP.frequency.value = 2400
    reverbWet = ctx.createGain()
    reverbWet.gain.value = 0.18
    reverbSend.connect(convolver).connect(reverbLP).connect(reverbWet).connect(master)

    // 1. Indoor HVAC air-handling bed + subtle 60 Hz building hum.
    ;({ filter: hvacFilter, gain: hvacGain } = loopNoise(pinkBuf, 'lowpass', 220, 0.7, master))
    humGain = ctx.createGain()
    humGain.gain.value = 0
    humGain.connect(master)
    for (const [hz, lvl] of [
      [58.5, 0.68],
      [117.2, 0.24],
    ]) {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = hz
      g.gain.value = lvl
      osc.connect(g).connect(humGain)
      osc.start()
    }

    // 2. Distant mall / concourse human murmur with gentle spectral drift.
    ;({ filter: murmurFilter, gain: murmurGain } = loopNoise(
      pinkBuf,
      'bandpass',
      660,
      1.15,
      master,
      0.42,
    ))
    const murmurLfo = ctx.createOscillator()
    const murmurDepth = ctx.createGain()
    murmurLfo.frequency.value = 0.16
    murmurDepth.gain.value = 115
    murmurLfo.connect(murmurDepth).connect(murmurFilter.frequency)
    murmurLfo.start()

    // 3. Distant rail / métro low rumble.
    ;({ gain: railGain } = loopNoise(pinkBuf, 'lowpass', 128, 0.8, master))

    // 4. Fontaine Boréale layered water rush (spray + splash + basin).
    ;({ gain: waterSprayGain } = loopNoise(pinkBuf, 'bandpass', 2250, 0.8, master, 0.45))
    ;({ gain: waterSplashGain } = loopNoise(pinkBuf, 'bandpass', 780, 0.85, master, 0.35))
    ;({ gain: waterBasinGain } = loopNoise(pinkBuf, 'lowpass', 250, 0.7, master))

    // 5. Outdoor Saint-Urbain & Chinatown breeze, distant traffic, and open street air.
    ;({ filter: windFilter, gain: windGain } = loopNoise(pinkBuf, 'bandpass', 430, 0.75, master))
    const windLfo = ctx.createOscillator()
    const windDepth = ctx.createGain()
    windLfo.frequency.value = 0.11
    windDepth.gain.value = 140
    windLfo.connect(windDepth).connect(windFilter.frequency)
    windLfo.start()
    ;({ gain: trafficGain } = loopNoise(pinkBuf, 'lowpass', 205, 0.7, master))
    ;({ gain: streetAirGain } = loopNoise(pinkBuf, 'bandpass', 1420, 0.65, master))

    // 6. Escalator mechanical belt whisper.
    ;({ gain: escGain } = loopNoise(pinkBuf, 'bandpass', 310, 2.2, master))

    document.addEventListener('visibilitychange', syncMaster)
    return true
  }

  function syncMaster() {
    if (!ctx) return
    const active = unlocked && !muted && !document.hidden
    master.gain.setTargetAtTime(active ? 0.92 : 0, ctx.currentTime, active ? 0.22 : 0.08)
  }

  function unlock() {
    unlocked = true
    if (!init()) return
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    syncMaster()
  }

  function toggle() {
    muted = !muted
    if (!muted) unlock()
    else syncMaster()
    return muted
  }

  function triggerMetroChime() {
    if (!ctx || muted || document.hidden) return
    // Subtle distant Montréal STM 3-note ascending chime (A4, C#5, E5) muffled through hall reverb.
    const t0 = ctx.currentTime + 0.05
    const notes = [440, 554.37, 659.25]
    notes.forEach((hz, i) => {
      const t = t0 + i * 0.21
      const osc = ctx.createOscillator()
      const filt = ctx.createBiquadFilter()
      const amp = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.value = hz
      filt.type = 'lowpass'
      filt.frequency.value = 1050
      amp.gain.setValueAtTime(0.0001, t)
      amp.gain.linearRampToValueAtTime(0.011, t + 0.028)
      amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.56)
      osc.connect(filt).connect(amp).connect(reverbSend)
      osc.start(t)
      osc.stop(t + 0.6)
    })
  }

  function triggerBirdChirp() {
    if (!ctx || muted || document.hidden) return
    const t0 = ctx.currentTime + 0.04
    const count = 2 + Math.floor(Math.random() * 2)
    const base = 3100 + Math.random() * 900
    for (let i = 0; i < count; i++) {
      const t = t0 + i * (0.11 + Math.random() * 0.05)
      const osc = ctx.createOscillator()
      const amp = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(base, t)
      osc.frequency.exponentialRampToValueAtTime(base * (1.18 + Math.random() * 0.14), t + 0.045)
      osc.frequency.exponentialRampToValueAtTime(base * 0.94, t + 0.085)
      amp.gain.setValueAtTime(0.0001, t)
      amp.gain.linearRampToValueAtTime(0.0065, t + 0.015)
      amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.09)
      osc.connect(amp).connect(master)
      osc.start(t)
      osc.stop(t + 0.1)
    }
  }

  function playStep(surface, reverbAmt, stair, speed) {
    if (!ctx || muted || document.hidden || ctx.state !== 'running') return
    const t = ctx.currentTime
    const jitter = (footAlt ? 1.045 : 0.955) * (0.96 + Math.random() * 0.08)
    footAlt = !footAlt
    const scale = speed > 6 ? 0.36 : speed > 2 ? 0.72 : 1

    // Crisp contact transient (filtered noise burst).
    const src = ctx.createBufferSource()
    src.buffer = whiteBuf
    const filt = ctx.createBiquadFilter()
    const amp = ctx.createGain()
    const dur = surface === 'carpet' ? 0.055 : surface === 'paver' ? 0.042 : 0.036

    if (surface === 'paver') {
      filt.type = 'bandpass'
      filt.frequency.value = (stair ? 1620 : 1280) * jitter
      filt.Q.value = 1.4
      amp.gain.setValueAtTime(0.092 * scale, t)
    } else if (surface === 'carpet') {
      filt.type = 'lowpass'
      filt.frequency.value = 460 * jitter
      amp.gain.setValueAtTime(0.078 * scale, t)
    } else {
      // Polished terrazzo / stone concourse heel tap.
      filt.type = 'bandpass'
      filt.frequency.value = (stair ? 2150 : 1780) * jitter
      filt.Q.value = 2.1
      amp.gain.setValueAtTime(0.082 * scale, t)
    }
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.connect(filt).connect(amp).connect(master)
    if (reverbAmt > 0.05 && surface === 'terrazzo') {
      const send = ctx.createGain()
      send.gain.value = reverbAmt * 0.75
      amp.connect(send).connect(reverbSend)
    }
    src.start(t, Math.random() * 1.4, dur + 0.01)

    // Subtle low heel body thud.
    const thud = ctx.createOscillator()
    const thudAmp = ctx.createGain()
    thud.type = 'sine'
    const baseHz = surface === 'carpet' ? 82 : surface === 'paver' ? 112 : stair ? 148 : 126
    thud.frequency.setValueAtTime(baseHz * jitter, t)
    thud.frequency.exponentialRampToValueAtTime(54, t + 0.055)
    thudAmp.gain.setValueAtTime((surface === 'carpet' ? 0.064 : 0.056) * scale, t)
    thudAmp.gain.exponentialRampToValueAtTime(0.0001, t + 0.062)
    thud.connect(thudAmp).connect(master)
    thud.start(t)
    thud.stop(t + 0.07)
  }

  function update(clock, pos, edge, moving, speed, steps) {
    if (!ctx || !unlocked || ctx.state !== 'running') {
      lastStepDist = steps
      return
    }
    const now = ctx.currentTime
    const kind = edge.kind
    const isOutside = kind === 'outside' || kind === 'street'
    const doorDist = Math.hypot(pos.x - door.x, pos.z - door.z)
    const outdoorMix = isOutside
      ? 1
      : kind === 'exit' && doorDist < 14
        ? Math.max(0, 1 - doorDist / 14) * 0.45
        : 0

    // Determine room reverb amount based on architecture volume.
    let roomReverb = 0.16
    if (isOutside) roomReverb = 0.02
    else if (kind === 'station') roomReverb = 0.62
    else if (kind === 'plaza' || kind === 'eaton') roomReverb = 0.54
    else if (LARGE_HALLS.has(kind)) roomReverb = 0.44
    else if (MEDIUM_HALLS.has(kind)) roomReverb = 0.28
    else if (CARPET_KINDS.has(kind)) roomReverb = 0.08

    // Footstep cadence.
    const stride = speed > 6 ? 1.85 : speed > 2 ? 0.95 : 0.72
    const minGap = speed > 6 ? 0.24 : speed > 2 ? 0.21 : 0.34
    if (moving && steps - lastStepDist >= stride && now - lastStepTime >= minGap) {
      lastStepDist = steps
      lastStepTime = now
      const surface = isOutside ? 'paver' : CARPET_KINDS.has(kind) ? 'carpet' : 'terrazzo'
      const stair = Math.abs(edge.rise) > 0.15
      playStep(surface, roomReverb, stair, speed)
    } else if (!moving) {
      lastStepDist = steps
    }

    // Throttle smooth ambient parameter updates (~12 Hz).
    if (now - lastMixTime < 0.08) return
    lastMixTime = now

    const indoorMix = 1 - outdoorMix
    const tightTunnel = !isOutside && !LARGE_HALLS.has(kind) && !MEDIUM_HALLS.has(kind)

    // Reverb bus wetness.
    reverbWet.gain.setTargetAtTime(roomReverb * 0.42, now, 0.45)

    // HVAC air tone & building hum.
    const hvacLevel = indoorMix * (tightTunnel ? 0.095 : LARGE_HALLS.has(kind) ? 0.072 : 0.064)
    const hvacCut = tightTunnel ? 185 : LARGE_HALLS.has(kind) ? 310 : 245
    hvacGain.gain.setTargetAtTime(hvacLevel, now, 0.45)
    hvacFilter.frequency.setTargetAtTime(hvacCut, now, 0.5)
    humGain.gain.setTargetAtTime(indoorMix * (tightTunnel ? 0.011 : 0.0055), now, 0.5)

    // Distant crowd murmur (richer in busy retail halls & Chinatown pedestrian street).
    const busy = BUSY_RETAIL.has(kind)
    const murmurLevel =
      kind === 'station'
        ? 0.088
        : kind === 'plaza' || kind === 'eaton'
          ? 0.075
          : kind === 'street'
            ? 0.052
            : busy
              ? 0.056
              : indoorMix * 0.018
    murmurGain.gain.setTargetAtTime(murmurLevel, now, 0.55)

    // Distant rail / métro rumble.
    const gareDist = Math.hypot(pos.x - gare.x, pos.z - gare.z)
    const vicDist = Math.hypot(pos.x - victoria.x, pos.z - victoria.z)
    const armesDist = Math.hypot(pos.x - armes.x, pos.z - armes.z)
    const nearGare = kind === 'station' ? 1 : Math.max(0, 1 - gareDist / 48) * 0.45
    const nearMetro = METRO_KINDS.has(kind)
      ? 0.85
      : Math.max(0, 1 - Math.min(vicDist, armesDist) / 36) * 0.4
    railGain.gain.setTargetAtTime(indoorMix * Math.max(nearGare * 0.078, nearMetro * 0.072), now, 0.5)

    // Subtle distant STM chime when lingering near métro concourses.
    if (METRO_KINDS.has(kind) && now >= nextChimeAt) {
      triggerMetroChime()
      nextChimeAt = now + 26 + Math.random() * 18
    }

    // Complexe Desjardins Fontaine Boréale water rush (distance-attenuated + jet-wave modulated).
    let waterAmt = 0
    if (pos.z < 334 && pos.x > 555 && !isOutside) {
      const fd = Math.hypot(pos.x - fountain.x, pos.z - fountain.z)
      const pulse = 0.86 + 0.14 * Math.sin(1.12 * clock) * (0.7 + 0.3 * Math.cos(0.409 * clock))
      waterAmt = (1 / (1 + Math.pow(fd / 11.5, 1.65))) * pulse
      if (kind === 'desEntry' || kind === 'desBank') waterAmt *= 0.25
    }
    waterSprayGain.gain.setTargetAtTime(waterAmt * 0.145, now, 0.22)
    waterSplashGain.gain.setTargetAtTime(waterAmt * 0.125, now, 0.22)
    waterBasinGain.gain.setTargetAtTime(waterAmt * 0.11, now, 0.25)

    // Outdoor Saint-Urbain & Chinatown ambiance.
    const onSaintUrbain = Math.max(0, 1 - Math.abs(pos.x - 738) / 38)
    const gust = 0.78 + 0.22 * Math.sin(clock * 0.27) * Math.cos(clock * 0.11)
    windGain.gain.setTargetAtTime(outdoorMix * 0.052 * gust, now, 0.45)
    trafficGain.gain.setTargetAtTime(outdoorMix * (0.048 + 0.068 * onSaintUrbain), now, 0.4)
    streetAirGain.gain.setTargetAtTime(outdoorMix * 0.032, now, 0.45)

    if (kind === 'street' && now >= nextBirdAt) {
      triggerBirdChirp()
      nextBirdAt = now + 8 + Math.random() * 11
    }

    // Escalator mechanical belt hum when ascending/descending mechanical banks.
    const onEscalator = ESCALATOR_KINDS.has(kind) && Math.abs(edge.rise) > 0.35
    escGain.gain.setTargetAtTime(onEscalator ? 0.026 : 0, now, 0.3)
  }

  function chime() {
    if (!ctx || muted || document.hidden) return
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    const t0 = ctx.currentTime + 0.03
    for (const [i, hz] of [523.25, 659.25, 783.99].entries()) {
      const t = t0 + i * 0.14
      const osc = ctx.createOscillator()
      const amp = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = hz
      amp.gain.setValueAtTime(0.0001, t)
      amp.gain.linearRampToValueAtTime(0.055, t + 0.022)
      amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.72)
      osc.connect(amp).connect(master)
      amp.connect(reverbSend)
      osc.start(t)
      osc.stop(t + 0.76)
    }
  }

  function bump() {
    if (!ctx || muted || document.hidden || ctx.state !== 'running') return
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(118, t)
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.09)
    amp.gain.setValueAtTime(0.085, t)
    amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.11)
    osc.connect(amp).connect(master)
    osc.start(t)
    osc.stop(t + 0.12)
  }

  return {
    get muted() {
      return muted
    },
    get unlocked() {
      return unlocked
    },
    unlock,
    toggle,
    chime,
    bump,
    update,
  }
}
