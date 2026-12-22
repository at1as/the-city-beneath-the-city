import * as T from 'three'
import { fountain } from './network.js'

// Square stainless lip around a circular pool. The softened corners curl up
// independently of the water surface, as seen in the southbound tour.
export function buildFountain(scene, y) {
  const group = new T.Group()
  group.position.set(fountain.x, y, fountain.z)
  scene.add(group)
  const surface = (geo, h, color, opacity = 1) => {
    const m = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, side: T.DoubleSide }),
    )
    m.position.y = h
    group.add(m)
    return m
  }
  const rim = new T.CylinderGeometry(1, 1, 0.199, 144, 1, true),
    top = new T.RingGeometry(3.715, 4.8, 144, 10)
  top.rotateX(-Math.PI / 2)
  for (const g of [rim, top]) {
    const v = g.attributes.position,
      c = []
    for (let i = 0; i < v.count; i++) {
      let x = v.getX(i),
        z = v.getZ(i),
        a = Math.atan2(z, x) + Math.PI * 0.25,
        cos = Math.abs(Math.cos(a)),
        sin = Math.abs(Math.sin(a))
      const r = 4.52 / (cos ** 10 + sin ** 10) ** 0.1,
        k = g === rim ? 1 : (Math.hypot(x, z) - 3.715) / 1.085
      const d = 3.715 + k * (r - 3.715),
        lift = 0.29 * k * k * (r - 4.34)
      v.setXYZ(i, d * Math.cos(a - Math.PI * 0.25), v.getY(i) + lift, d * Math.sin(a - Math.PI * 0.25))
      const b =
        (0.794 + 0.15 * Math.sin(6 * a) + 0.02 * Math.sin(63 * a)) *
        (g === rim ? 0.37 + 0.92 * (v.getY(i) - lift) : 1)
      c.push(b, b * (0.63 + 0.27 * k), b * (0.59 + 0.32 * k))
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
    surface(g, g === rim ? 0.62 : 0.719, '#ffffff').material.vertexColors = true
  }
  surface(new T.CylinderGeometry(4.301, 3.972, 0.616, 96), 0.317, '#694751')
  surface(new T.CylinderGeometry(4.215, 4.28, 0.08, 96), 0.08, '#bb8393')
  const water = surface(new T.CylinderGeometry(3.744, 3.745, 0.057, 96), 0.698, '#efaca9')
  const ring = surface(new T.TorusGeometry(3.732, 0.034, 7, 118), 0.731, '#e1dcce')
  ring.rotation.x = Math.PI / 2
  const n = 11200,
    mist = 260
  const pos = new T.BufferAttribute(new Float32Array((n + mist) * 3), 3).setUsage(T.DynamicDrawUsage)
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', pos)
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { tone: { value: new T.Color('#ef8092') } },
    vertexShader: `varying float fade;
    void main(){
     vec4 mv=modelViewMatrix*vec4(position,1.);
     bool dust=gl_VertexID>=11200;
     gl_Position=projectionMatrix*mv;
     gl_PointSize=clamp((dust?1130.:36.)/max(1.,-mv.z),dust?8.:1.,dust?217.:8.);
     fade=dust?.015:.82;
    }`,
    fragmentShader: `varying float fade;
    uniform vec3 tone;
    void main(){
     float w=max(0.,1.-length(gl_PointCoord-.5)*2.);
     gl_FragColor=vec4(mix(tone,vec3(1.),fade*.43),fade*w*w);
    }`,
  })
  const spray = new T.Points(geom, material)
  spray.frustumCulled = false
  group.add(spray)
  const purple = new T.Color('#b273fc'),
    rose = new T.Color('#ff929c')
  const seeds = Array.from({ length: n + mist }, (_, i) => {
    const a = ((i % 28) * Math.PI) / 14,
      r = i % 4 === 0 ? 0.67 : 1.743
    return [
      r * Math.cos(a),
      r * Math.sin(a),
      (i * 0.618033) % 1,
      Math.sin(i * 67.51),
      Math.cos(23.36 * i),
    ]
  })
  return (t, eye) => {
    group.visible = eye.z < 311 && eye.x > 551
    if (!group.visible) return
    material.uniforms.tone.value.copy(rose).lerp(purple, 0.5 - 0.5 * Math.cos(0.409 * t))
    water.material.color.copy(material.uniforms.tone.value).lerp(new T.Color('#fffef8'), 0.321)
    for (let i = 0; i < n + mist; i++) {
      const [x, z, k, u, v] = seeds[i]
      if (i >= n) {
        const age = (k + 0.42 * t) % 1
        pos.setXYZ(
          i,
          x * (1.02 + age) + 0.43 * u,
          0.87 + age * 0.943 + 0.23 * v,
          z * (1.02 + age) + 0.436 * v,
        )
        continue
      }
      // Each droplet keeps its launch velocity during its ballistic arc.
      const phase = (k + t * 0.418) % 1,
        age = phase / 0.418
      const speed =
        7.48 +
        2.29 * Math.sin(1.12 * (t - age) + (i % 7) * 0.147) +
        1.26 * Math.sin(0.79 * (t - age) + (i % 4)) +
        0.54 * u
      const height = speed * age - 4.905 * age * age
      const drift = 0.056 * age + 0.059 * age * age
      pos.setXYZ(
        i,
        x * (1 + 0.091 * age) + u * drift,
        height > 0 ? 0.74 + height : -2.31,
        z * (1 + 0.091 * age) + v * drift,
      )
    }
    pos.needsUpdate = true
  }
}
