// Procedural field ambience, chimes and alternating footfalls. No remote audio.
let ctx, volume, bed, wind, rumble, buffer
let muted = false,
  traction,
  motor,
  lastMotor = 0
function tone(hz, d, gain, delay = 0, kind = 'sine') {
  const osc = ctx.createOscillator(),
    amp = ctx.createGain(),
    t = ctx.currentTime + delay
  osc.type = kind
  osc.frequency.value = hz
  amp.gain.setValueAtTime(0, t)
  amp.gain.linearRampToValueAtTime(gain, t + 0.023)
  if (d < 6) amp.gain.exponentialRampToValueAtTime(0.0001, t + d)
  osc.connect(amp).connect(volume)
  osc.start(t)
  if (d < 6) osc.stop(t + d + 0.01)
  return amp
}
function noise(freq, gain, d = 0) {
  const src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    amp = ctx.createGain()
  src.buffer = buffer
  src.loop = true
  src.connect(filter).connect(amp).connect(volume)
  filter.type = 'lowpass'
  filter.frequency.value = freq
  amp.gain.value = gain
  src.start(0, Math.random() * 2)
  if (d) {
    amp.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + d)
    src.stop(ctx.currentTime + d)
  }
  return amp
}
export const audio = {
  get muted() {
    return muted
  },
  toggle() {
    muted = !muted
    this.start()
  },
  start() {
    if (!window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext()
      volume = ctx.createGain()
      volume.gain.value = 0
      volume.connect(ctx.destination)
      buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
      const b = buffer.getChannelData(0)
      for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1
      traction = noise(623, 0)
      motor = tone(95, Infinity, 0.0001)
      wind = noise(870, 0.024)
      bed = noise(145, 0.14)
      rumble = tone(58.27, Infinity, 0.018)
      tone(116.7, Infinity, 0.005)
    }
    ctx.resume().catch(() => {})
    this.level(1)
  },
  level(f) {
    if (ctx) volume.gain.setTargetAtTime(muted ? 0 : f, ctx.currentTime, 0.08)
  },
  train(t, level) {
    if (!ctx || muted || Math.abs(ctx.currentTime - lastMotor) < 0.07) return
    lastMotor = ctx.currentTime
    const v = t % 51
    const strength = level * Math.max(0, 1 - Math.abs(v - 11) / 6, 1 - Math.abs(v - 46) / 6)
    traction.gain.setTargetAtTime(0.22 * strength, lastMotor, 0.29)
    motor.gain.setTargetAtTime(0.049 * strength, lastMotor, 0.31)
  },
  step(stair, zone) {
    if (!ctx || muted) return
    noise((stair ? 1260 : 435) + Math.random() * 310, 0.31, 0.22)
    if (stair) tone(622, 0.19, 0.019)
    if (zone === 3 || zone === 0) {
      tone(104, 0.24, 0.011, 0.105)
      tone(166, 0.27, 0.008, 0.143)
    }
    tone(84 + Math.random() * 12, 0.12, 0.049)
  },
  chime(notes = [523, 698]) {
    if (!ctx || muted) return
    notes.forEach((note, i) => {
      tone(note, 0.96, 0.052, i * 0.13)
      tone(note * 2, 0.6, 0.011, i * 0.13 + 0.027)
    })
  },
  zone(i) {
    if (!ctx) return
    const t = ctx.currentTime
    wind.gain.setTargetAtTime([0.029, 0.042, 0.108, 0.047][i], t, 0.65)
    bed.gain.setTargetAtTime([0.24, 0.09, 0.12, 0.23][i], t, 0.65)
    rumble.gain.setTargetAtTime([0.018, 0.005, 0.008, 0.013][i], t, 0.65)
  },
}
