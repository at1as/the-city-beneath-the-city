import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { stone, fade, texture, paint, grain } from './art.js'
import { height, areas } from './route.js'

const V = T.Vector3,
  white = new T.Color('white')
const unit = new T.BoxGeometry(),
  square = new T.PlaneGeometry()
const up = new V(0, 1, 0)
export const half = Math.PI / 2
const matCache = new Map()
export function basic(color, map) {
  const key = color + '-' + (map?.uuid || '')
  if (!matCache.has(key)) matCache.set(key, new T.MeshBasicMaterial({ color, map: map || null }))
  return matCache.get(key)
}
// Baked vertex colours handle the large forms. Shade the surface between vertices
// with the pools of light from each room's fixtures, grain and grazing highlights.
function interior(shader) {
  shader.vertexShader =
    'varying vec3 worldP; varying vec3 worldN;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
   #include <begin_vertex>
   worldP=position;
   worldN=normal;`,
    )
  shader.fragmentShader =
    'varying vec3 worldP; varying vec3 worldN;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    vec3 p=worldP;
    vec3 eye=normalize(cameraPosition-p);
    vec3 n=normalize(worldN);

    vec2 grid=vec2(4.);
    if(p.z > -17.) { grid=vec2(4.8,5.); }
    else if(p.z < -136.) {grid=vec2(4.5,4.); }
    else if(p.z < -84.) {grid=vec2(3.3,3.3);}
    else {grid=vec2(3.,3.);}
    vec2 offset=(fract((p.xz+grid*.5)/grid)-.5)*grid;
    vec3 l=normalize(vec3(-offset.x,1.35,-offset.y));
    float diffuse=dot(n,l);
    float spec=max(0.,dot(reflect(-eye,n),l));
    float lightPool=exp(-.58*dot(offset,offset));
    float bright=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
    float fres=pow(1.-abs(dot(n,eye)),4.);
    float ambient=.67+.41*lightPool+.31*max(0.,diffuse);
    float level=p.z<-84. ? 3.2 : p.z>-10. || p.z< -36. ? 0. : 3.2;
    ambient*=.61+.39*smoothstep(-.02,.63,abs(p.y-level));
    if(p.z<-84. && p.z>-136.)ambient*=.88;
    vec3 base=outgoingLight*ambient;
    float highlight=(pow(spec,24.)*.18+fres*.115)*smoothstep(.003,.13,bright);
    base+=highlight*vec3(1.,.96,.90);
    outgoingLight=mix(base,outgoingLight,smoothstep(.72,1.,bright));
    outgoingLight+=grain*(.005+.059*bright);
    #include <opaque_fragment>`,
    )
}
export function stage(scene) {
  const groups = new Map(),
    shared = new Map()
  const spot = fade()
  const materials = {
    concrete: stone('#a69c90', 3, 2, '#584f42', 39),
    orange: stone('#f26120', 14, 9, '#97350d', 22),
    grey: stone('#526365', 12, 8, '#263539', 22),
    marble: stone('#c8ba9c', 4, 4, '#817767', 33),
    black: stone('#484740', 5, 5, '#151d1b', 22),
    brick: stone('#bd6c46', 12, 18, '#53281b', 29),
  }
  // Combine static architecture by texture, blend mode and section for culling.
  function add(geo, x, y, z, rx, ry, rz, col, map = null, lit = false, overlay = 0) {
    const id = (map?.uuid || 'flat') + '/' + overlay
    if (!shared.has(id))
      shared.set(
        id,
        new T.MeshBasicMaterial({
          map,
          vertexColors: true,
          transparent: !!overlay,
          depthWrite: !overlay,
          blending: overlay === 1 ? T.AdditiveBlending : T.NormalBlending,
          side: T.DoubleSide,
          forceSinglePass: true,
        }),
      )
    if (!overlay) shared.get(id).onBeforeCompile = interior
    const key = id + ':' + Math.floor((z + 1) / 15)
    if (!groups.has(key)) groups.set(key, { mat: shared.get(id), geos: [] })
    geo.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')))
    geo.translate(x, y, z)
    const n = geo.attributes.normal,
      v = geo.attributes.position
    const color = new T.Color(col),
      colors = []
    for (let i = 0; i < n.count; i++) {
      const top = n.getY(i)
      let factor = lit
        ? 1
        : top > 0.85
          ? 1.04
          : top < -0.85
            ? 0.41
            : 0.67 + 0.1 * n.getZ(i) - 0.1 * n.getX(i)
      if (!lit && !overlay) {
        const h = v.getY(i) - height(v.getX(i), v.getZ(i))
        factor *= T.MathUtils.lerp(0.43, 1, Math.min(1, Math.max(0, h / 0.85)))
      }
      colors.push(color.r * factor, color.g * factor, color.b * factor)
    }
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    if (!geo.index) geo.setIndex(Array.from({ length: v.count }, (_, i) => i))
    groups.get(key).geos.push(geo)
  }
  function box(x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0, lit = false) {
    add(unit.clone().scale(w, h, d), x, y, z, rx, ry, rz, c, null, lit)
  }
  function plane(x, y, z, w, h, map, ry = 0, c = white, rx = 0, repeat = 0, blend = 0) {
    const g = square.clone().scale(w, h, 1)
    if (repeat) {
      const uv = g.attributes.uv
      for (let i = 0; i < 4; i++) uv.setXY(i, (uv.getX(i) * w) / repeat, (uv.getY(i) * h) / repeat)
    }
    add(g, x, y, z, rx, ry, 0, c, map, true, blend)
  }
  function glow(x, y, z, w, h, c, ry = 0, rx = 0) {
    plane(x, y, z, w, h, spot, ry, c, rx, 0, 1)
  }
  function shade(x, y, z, w, h, strength = 0.85) {
    const mat = new T.MeshBasicMaterial({
      map: spot,
      transparent: true,
      depthWrite: false,
      color: 0,
      opacity: strength,
    })
    const mesh = new T.Mesh(square, mat)
    mesh.rotation.x = -half
    mesh.scale.set(w, h, 1)
    mesh.position.set(x, y + 0.019, z)
    mesh.renderOrder = 1
    scene.add(mesh)
    return mesh
  }
  function pole(x, y, z, r, h, c, rt = r, n = 12) {
    add(new T.CylinderGeometry(rt, r, h, n), x, y, z, 0, 0, 0, c)
  }
  function rod(a, b, r, c) {
    const start = new V(...a),
      end = new V(...b),
      dif = end.clone().sub(start)
    const mid = start.addScaledVector(dif, 0.5)
    const g = new T.CylinderGeometry(r, r, dif.length(), 8)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, dif.normalize()))
    add(g, mid.x, mid.y, mid.z, 0, 0, 0, c)
  }
  function finish() {
    for (const { geos, mat } of groups.values()) {
      const m = new T.Mesh(mergeGeometries(geos), mat)
      if (mat.transparent) m.renderOrder = 2
      m.userData.zoneCenter = geos[0].attributes.position.getZ(0)
      scene.add(m)
      for (const g of geos) g.dispose()
    }
    groups.clear()
  }
  return { box, plane, glow, shade, pole, rod, add, finish, materials }
}

// Low-resolution mirrored pass, with a rough terrazzo surface to break up the reflection.
export function setupRenderer(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(68, 1, 0.035, 100)
  camera.rotation.order = 'YXZ'
  scene.background = new T.Color('#22303a')
  scene.fog = new T.FogExp2(0x4c4943, 0.016)
  const mirror = new T.PerspectiveCamera()
  const rt = new T.WebGLRenderTarget(512, 320, {
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true,
  })
  rt.texture.colorSpace = T.SRGBColorSpace
  const noise = texture(
    paint(512, 512, (g) => {
      g.rectFill('#898989')
      grain(g, 114)
    }),
    true,
  )
  const uniforms = {
    refl: { value: rt.texture },
    noise: { value: noise },
    size: { value: new T.Vector2() },
    base: { value: 0 },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec3 pos;
      varying vec2 sz;
      void main(){
        pos=position;sz=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 pos;
      varying vec2 sz;
      uniform sampler2D refl,noise;
      uniform vec2 size;
      uniform float base;
      void main(){
        vec2 coord=gl_FragCoord.xy/size;
        vec2 n=vec2(texture2D(noise,pos.xz*.14).r,texture2D(noise,pos.zx*.085).r);
        float t=texture2D(noise,pos.xz*.48).r;
        float eye=abs(normalize(cameraPosition-pos).y);
        float z=pos.z,x=pos.x;
        vec2 tile=pos.xz*1.55;
        float gloss=.29, rough=.51;
        vec3 color=vec3(.12,.115,.11);
        if(z> -10.){
          tile=pos.xz*vec2(2.85,4.);
          tile.y+=.5*mod(floor(tile.x),2.);
          float k=fract(52.982*fract(dot(floor(tile),vec2(.06711056,.00583715))));
          color=mix(vec3(.092,.055,.045),vec3(.427,.326,.21),k*k);
          if(k<.2)color=vec3(.14,.132,.11);
          gloss=.185;rough=.86;
        } else if(z> -26.){tile=pos.xz*2.46;color=vec3(.093,.086,.075);}
        else if(z> -68.){
          tile=pos.xz*2.05;
          color=vec3(.518,.438,.334);
          if(x>1.85 && z> -60. && z< -36.)color=vec3(.46,.27,.126);
          if(z< -60. && abs(abs(x)-2.4)<.16)color=vec3(.064,.046,.033);
          gloss=.25;
        } else if(z> -84.){color=vec3(.14,.134,.125);}
        else if(z> -136.) {
          float axis=z<-120.|| (z<-95. && z> -112.)? z:x;
          tile=pos.xz*1.25;
          color=mod(axis,3.2)<.79?vec3(.49,.413,.332):vec3(.23,.19,.165);
          if(x>8. && x<24. && z<-95. && z> -112.)color=vec3(.22,.12,.067);
          gloss=.36;
        } else {
          vec2 panel=abs(fract((pos.xz+vec2(1.5,2.))/3.)-.5);
          if(abs(z+146.)<2.78 && abs(x-6.-7.5*clamp(floor((x-6.)/7.5+.5),0.,6.))<1.63) discard;
          color=max(panel.x,panel.y)<.105 ? vec3(.62,.425,.318): vec3(.25,.104,.069);
          tile=(pos.xz+vec2(1.5,2.))/1.5;
          gloss=.415;rough=.36;
        }
        float c=texture2D(noise,floor(tile)/180.).r;
        vec2 f=abs(fract(tile)-.5);
        float seam=(1.-smoothstep(.0,.006+fwidth(tile.x)*.43,.5-max(f.x,f.y)))/(1.+fwidth(tile.x)*8.);
        vec2 uv=vec2(coord.x,1.-coord.y)+(n-.26)*vec2(.013,.039)*rough;
        vec3 reflection=texture2D(refl,uv,rough*2.8).rgb;
        float edge=smoothstep(.0,1.33,min(sz.x,sz.y));
        float strength=(gloss*(1.-.79*eye))*float(abs(base-pos.y)<.02);
        float light=.41+.40*edge+.096*cos(z*1.57)+.069*cos(x*2.07);
        color=color*(.79+c*.31+t*.52)*light*(1.-.43*seam)+reflection*strength*(1.-seam*.6);
        color=mix(color,vec3(.075,.073,.064),1.-exp(-.00032*dot(cameraPosition-pos,cameraPosition-pos)));
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  })
  const tiles = []
  for (const [l, r, a, b] of areas) {
    const x = (l + r) * 0.5
    const g = new T.PlaneGeometry(r - l, b - a, 2, 2).rotateX(-half).translate(x, 0, (a + b) * 0.5)
    const v = g.attributes.position
    for (let i = 0; i < v.count; i++) {
      v.setY(i, height(x, v.getZ(i)))
      g.attributes.uv.setXY(
        i,
        Math.min(v.getX(i) - l, r - v.getX(i)),
        Math.min(v.getZ(i) - a, b - v.getZ(i)),
      )
    }
    tiles.push(g)
  }
  const floors = new T.Mesh(mergeGeometries(tiles), material)
  scene.add(floors)
  let ratio = 1
  function resize(quality = 1) {
    ratio = quality
    const w = innerWidth,
      h = innerHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, Math.sqrt(2450000 / (w * h)), 1.65) * ratio)
    renderer.setSize(w, h, false)
    renderer.getDrawingBufferSize(uniforms.size.value)
    rt.setSize(Math.round(Math.min(w, 850) * ratio), Math.round(Math.min(h, 500) * ratio))
  }
  resize()
  window.addEventListener('resize', () => resize(ratio))
  function draw(y, reflect = true) {
    for (const obj of scene.children)
      if (obj.userData.zoneCenter != null)
        obj.visible = Math.abs(camera.position.z - obj.userData.zoneCenter) < 53

    if (reflect) {
      uniforms.base.value = y
      mirror.copy(camera)
      mirror.position.y = y * 2 - camera.position.y
      mirror.rotation.x = -camera.rotation.x
      mirror.rotation.z = -camera.rotation.z
      floors.visible = false
      renderer.setRenderTarget(rt)
      renderer.render(scene, mirror)
      renderer.setRenderTarget(null)
      floors.visible = true
    }
    renderer.render(scene, camera)
  }
  return { scene, camera, draw, resize, renderer }
}
