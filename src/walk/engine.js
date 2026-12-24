import { optics } from './optics.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { stone, fade, texture, paint, grain } from '../art.js'
import { finishes } from './finishes.js'
import { staircases, concourse, cells } from './network.js'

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
  Object.assign(shader.uniforms, finishes)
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
    'uniform sampler2D surfaceMap, wearMap; varying vec3 worldP; varying vec3 worldN;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    vec3 p=worldP;
    vec3 eye=normalize(cameraPosition-p);
    vec3 n=normalize(worldN);

    vec2 grid=vec2(3.4,3.55);
    vec2 offset=(fract((p.xz+grid*.5)/grid)-.5)*grid;
    vec3 l=normalize(vec3(-offset.x,1.35,-offset.y));
    float diffuse=dot(n,l);
    float spec=max(0.,dot(reflect(-eye,n),l));
    float lightPool=exp(-.58*dot(offset,offset));
    float bright=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
    float fres=pow(max(0.,1.-abs(dot(n,eye))),4.);
    float ambient=.67+.41*lightPool+.31*max(0.,diffuse);
    // The Palais gallery has transverse fluorescent bands rather than a grid of spots.
    if(p.x>467. && p.x<653. && p.z>649. && p.z<674.){
      float strip=.5+.5*cos((p.x-468.209)*2.58674);
      float high=smoothstep(2.04,5.57,p.y);
      ambient=(.55+.27*strip+.29*high)*(.53+.47*smoothstep(2.04,2.64,p.y));
      ambient+=.15*max(n.y,0.);
    }
    if(p.x<0.&&p.z>493.&&p.z<557.){
      float high=smoothstep(3.9,12.,p.y);
      ambient=(.53+.27*lightPool+.42*high)*(.57+.43*smoothstep(3.9,4.56,p.y));
    }
    if (p.x<0. && p.z>=414. && p.z<493.){
      ambient*=.72+.28*smoothstep(3.9,5.,p.y);
    }
    if (p.x<0. && p.z<392.){
      // More subdued side lighting along the old polished stone and joinery.
      float v=abs(n.y);
      ambient=0.57+.42*lightPool+.21*max(diffuse,0.)+.05*v;
      float floorY=p.z<172.?0.:p.z<236.?3.45:p.z<265.?4.42:7.65;
      ambient*=mix(.56,1.,smoothstep(0.,.37,abs(p.y-floorY)));
      fres*=.24;
    }
    if (p.x>609.&&p.x<656.&&p.z>416.&&p.z<634.){
      float h=p.z<494.?6.04:p.z<506.?mix(6.04,2.04,smoothstep(632.72,641.16,p.x)):p.z<571.?2.04:7.97;
      float edge=mix(.53,1.,smoothstep(0.,.67,abs(p.y-h)));
      if(p.z>=505.6&&p.z<562.&&abs(n.y)<.87){
        float well=smoothstep(-.26,1.,cos((p.z-526.)*.7854));
        float u=p.z<521.? .59+lightPool*.44 : .43+well*.71;
        ambient=u*(.72+smoothstep(.04,2.75,p.y-2.04)*.57)*edge;
      }else if(p.z<450.&&abs(n.y)<.5){
        float band=1.-smoothstep(.426,.49,abs(fract((p.z+p.y*.68)/3.83)-.5));
        float reach=smoothstep(7.,21.,p.y);
        ambient=edge*(.59+.104*lightPool+(.56*band+.33)*reach);
      }else ambient*=edge;
    }
    if(p.x>585.&&p.x<654.&&p.z>199.&&p.z<416.){
      if(p.z>329.2&&p.z<387.5){
        float bay=.5+.5*cos(6.283*(p.z-329.2)/3.239);
        ambient=(.47+.34*bay+.46*smoothstep(2.04,5.,p.y))*(.55+.45*smoothstep(2.04,2.46,p.y));
      }else if(p.z<276.){
        float above=smoothstep(9.,22.,p.y);
        ambient=(.61+.42*lightPool+.29*above+.18*abs(n.y))*(.68+.32*smoothstep(6.35,6.87,p.y));
      }
    }
    if(p.x>630.4&&p.x<719.7&&p.z>(p.x<639.?467.:479.8)&&p.z<491.4&&p.y>6.02){
     float edge=smoothstep(6.04,6.67,p.y);
     float day=smoothstep(706.,723.,p.x);
     ambient=(.68+.17*lightPool+.25*max(0.,diffuse)+day*.37)*(.59+.41*edge);
     if(p.x>667.)ambient*=.85+.21*cos((p.x-668.6)*1.94);
    }
    // Keep detail fixed to the wall or tread as the viewer moves.
    vec2 wallUV=abs(n.y)>.72?p.xz:(abs(n.z)>abs(n.x)?p.xy:p.zy);
    vec3 chip=texture2D(surfaceMap,wallUV*.43).rgb-vec3(.443,.426,.308);
    float castStone=1.-smoothstep(.04,.19,max(outgoingLight.r,outgoingLight.b)-outgoingLight.g);
    float mottling=mix(chip.r,chip.g,castStone)*(.95-.53*abs(n.y));
    float neutral=clamp(.14+.85*castStone,0.,1.);
    #ifdef USE_MAP
      neutral*=.28;
    #endif
    ambient*=1.+neutral*(.84*mottling+chip.b*.38);
    // Diffuse top light from glazing and spill down side piers.
    if(p.x<0. && p.z>493. && p.z<520.){
      float side=abs(p.z-506.5);
      float clerestory=smoothstep(8.,13.5,side)*smoothstep(5.9,11.,p.y);
      ambient+=.35*clerestory+.13*max(n.y,0.);
    }
    if(p.x<0.&&p.z>83.&&p.z<135.){
      ambient+=.27*smoothstep(83.,100.,p.z)*(1.-smoothstep(122.,135.,p.z))*smoothstep(1.5,6.,p.y);
    }
    vec3 base=outgoingLight*ambient;
    float highlight=(pow(spec,42.)*.115+fres*.095)*smoothstep(.003,.13,bright);
    float rough=texture2D(wearMap,wallUV*.43).g;
    base+=highlight*vec3(1.,.96,.90)*clamp(.81+2.2*(.53-rough),.37,1.28);
    outgoingLight=mix(base,outgoingLight,smoothstep(.84,1.,bright));
    outgoingLight+=grain*(.005+.059*bright);
    #include <opaque_fragment>`,
    )
}
export function stage(scene) {
  const groups = new Map(),
    shared = new Map()
  const spot = fade()
  const transform = new T.Matrix4(), rotation = new T.Euler(), tint = new T.Color()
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
    const cutout = overlay === 3
    const alphaBlend = overlay === 1 || overlay === 2
    const id = (map?.uuid || 'flat') + '/' + overlay
    if (!shared.has(id))
      shared.set(
        id,
        new T.MeshBasicMaterial({
          map,
          vertexColors: true,
          transparent: alphaBlend,
          alphaTest: cutout ? 0.37 : 0,
          depthWrite: !alphaBlend,
          blending: overlay === 1 ? T.AdditiveBlending : T.NormalBlending,
          side: T.DoubleSide,
          forceSinglePass: true,
        }),
      )
    if (!alphaBlend) shared.get(id).onBeforeCompile = interior
    const key = id + ':' + Math.floor(z / 32) + ':' + Math.floor(x / 32)
    if (!groups.has(key)) groups.set(key, { mat: shared.get(id), geos: [] })
    // Apply rotation and placement in one pass over the vertices.
    transform.makeRotationFromEuler(rotation.set(rx, ry, rz, 'YXZ')).setPosition(x, y, z)
    geo.applyMatrix4(transform)
    const n = geo.attributes.normal,
      v = geo.attributes.position
    const color = tint.set(col)
    const colors = new T.BufferAttribute(new Float32Array(n.count * 3), 3)
    for (let i = 0; i < n.count; i++) {
      const top = n.getY(i)
      let factor = lit
        ? 1
        : top > 0.85
          ? 1.04
          : top < -0.85
            ? 0.41
            : 0.67 + 0.1 * n.getZ(i) - 0.1 * n.getX(i)
      colors.setXYZ(i, color.r * factor, color.g * factor, color.b * factor)
    }
    geo.setAttribute('color', colors)
    if (!geo.index) geo.setIndex(Array.from({ length: v.count }, (_, i) => i))
    groups.get(key).geos.push(geo)
  }
  function box(x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0, lit = false) {
    if (!Number.isFinite(x + y + z + w + h + d + ry + rx + rz))
      throw new Error('Invalid box dimensions or rotation at ' + [x, y, z].join(', '))
    // Cloning BoxGeometry/PlaneGeometry rebuilds the primitive from scratch
    // before copying it. We only need the buffers for the merged mesh.
    add(new T.BufferGeometry().copy(unit).scale(w, h, d), x, y, z, rx, ry, rz, c, null, lit)
  }
  function plane(x, y, z, w, h, map, ry = 0, c = white, rx = 0, repeat = 0, blend = 0) {
    const g = new T.BufferGeometry().copy(square).scale(w, h, 1)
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
      m.geometry.computeBoundingSphere()
      scene.add(m)
      for (const g of geos) g.dispose()
    }
    groups.clear()
  }
  return { box, plane, glow, shade, pole, rod, add, finish, materials }
}

export function createRenderer(canvas) {
  return new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
}

// Low-resolution mirrored pass, with a rough terrazzo surface to break up the reflection.
export function setupRenderer(renderer) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(68, 1, 0.035, 230)
  camera.rotation.order = 'YXZ'
  scene.background = new T.Color('#c5ddea')
  scene.fog = new T.FogExp2(0x666363, 0.012)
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
    ...finishes,
    trainGrid: { value: new T.Vector2(staircases[0].x, concourse.pitch) },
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
      uniform sampler2D refl,noise,surfaceMap,wearMap;
      uniform vec2 trainGrid;
      uniform vec2 size;
      uniform float base;
      void main(){
        vec2 coord=gl_FragCoord.xy/size;
        vec2 n=vec2(texture2D(noise,pos.xz*.14).r,texture2D(noise,pos.zx*.085).r);
        float t=texture2D(noise,pos.xz*.48).r;
        float eye=abs(normalize(cameraPosition-pos).y);
        float grainFine=texture2D(noise,pos.xz*.53).r-.255;
        float z=pos.z,x=pos.x;
        vec2 tile=pos.xz*1.55;
        float gloss=.29, rough=.51;
        vec3 color=vec3(.12,.115,.11);
        color=vec3(.37,.335,.302);
        if(sz.x<.5) {
          tile=pos.xz*vec2(2.45,2.4);
          float u=abs(x+106.5);
          color=vec3(.55,.435,.316);
          if(z<138.){
            if(x< -108.4)color=vec3(.45,.236,.082);
            if(abs(x+108.4)<.115)color=mix(vec3(.115,.081,.047),vec3(.58,.48,.36),t*2.);
            if(abs(u-5.94)<.17)color=vec3(.072,.060,.055);
            if(abs(z-119.)<.16||abs(z-135.)<.15)color=vec3(.12,.11,.096);
          } else {
            color=vec3(.477,.407,.32)*(1.+grainFine*.66);
            if((u>2.33&&u<2.76)||(u<=2.76&&min(abs(z-143.),abs(z-156.))<.21)) color=vec3(.062,.053,.045);
          }
          gloss=.27;rough=.64;
        } else if(sz.x<1.5){
          tile=pos.xz*3.15;
          float lateral=abs(sz.y);
          color=vec3(.328,.305,.287);
          if(z>179.&&z<235.)color*=vec3(1.19,1.155,1.08);
          if(abs(lateral-1.93)<.18)color=vec3(.053,.044,.042);
          if(lateral<2.1 && (abs(z-161.)<.18 || abs(z-207.)<.18 || abs(z-230.)<.18 || abs(z-258.)<.17))color=vec3(.063,.056,.051);
          gloss=.34;rough=.47;
        } else if(sz.x<2.5){
          tile=pos.xz*1.22;
          float axis=abs(z-310.)<4.||abs(z-384.)<4.||abs(z-279.5)<3.?x:z;
          color=mod(axis,3.28)<.82?vec3(.57,.48,.383):vec3(.238,.189,.162)*(1.+.89*grainFine);
          gloss=.337;rough=.59;
        } else if(sz.x<3.5){
          vec2 panel=abs(fract((pos.xz+vec2(1.5,2.))/3.)-.5);
          color=max(panel.x,panel.y)<.112 ? vec3(.42,.32,.248): vec3(.176,.094,.067)*(1.+grainFine*.5);
          if(abs(z-506.5)<3.73 && x>trainGrid.x-4. && x<trainGrid.x+6.*trainGrid.y+4. && abs(mod(x-trainGrid.x+.5*trainGrid.y,trainGrid.y)-.5*trainGrid.y)<3.88)color=vec3(.062,.059,.054)+.055*grainFine;
          tile=(pos.xz+vec2(1.5,2.))/1.5;
          gloss=.233;rough=.63;
        } else if(sz.x<4.5) {
          color=x>175.&&x<214.&&z>700.?vec3(.515,.493,.464):vec3(.167,.145,.122);
          tile=pos.xz*2.7;
          tile.x+=.5*mod(floor(tile.y),2.);
          gloss=.14;
        } else if(sz.x<5.5){
          tile=pos.xz*vec2(2.85,4.);
          tile.y+=.5*mod(floor(tile.x),2.);
          float k=fract(52.982*fract(dot(floor(tile),vec2(.06711056,.00583715))));
          color=mix(vec3(.127,.106,.096),vec3(.251,.205,.162),k);if(x<746.){tile=pos.xz*.92;color=vec3(.41,.404,.398);} if(x>729.8&&x<742.4){color=vec3(.071,.08,.092);tile=pos.xz*.01;if(abs(mod(z+.115*(x-736.),1.2)-.6)<.136)color=vec3(.56);}
          gloss=.04;rough=.86;
        } else if(sz.x<6.5){
          tile=pos.xz*.7;gloss=.42;
          color=vec3(.295,.28,.27);
        } else if(sz.x>28.5){
          if(sz.x>31.5){
           vec2 p=vec2(x,z-483.4);
           tile=vec2(p.x/.455,p.y/.216);
           tile.x+=.5*mod(floor(tile.y),2.);
           color=vec3(.521,.469,.369)+vec3(.069*grainFine);
           gloss=.216;rough=.512;
           if(x>667.){
            tile=vec2(x,z)*2.22;
            color=vec3(.362,.326,.273)+vec3(.207*grainFine);
            gloss=.157;rough=.557;
           }
           if(x>714.5&&x<719.66&&abs(p.y)<1.68){
             color=vec3(.067,.064,.061)*(.9+.12*cos(p.y*187.));gloss=.019;
           }
          }else if(sz.x<29.5){
            tile=pos.xz*1.41;color=vec3(.42,.354,.269)+.21*grainFine;
            gloss=.32;rough=.4;
          }else if(sz.x<30.5){
            float across=x-630.5+(z-329.2)*.02058;
            tile=vec2(across/.89,z/1.22);
            color=(vec3(.32,.296,.26)+.33*grainFine)*(.7+.26*cos((z-329.2)*1.94))*(.45+.55*smoothstep(0.,1.36,3.1-abs(across)));
            gloss=.23;rough=.42;
          }else{
            vec2 p=vec2(x+z,z-x);
            tile=pos.xz*.72;
            float speck=fract(52.982*fract(dot(floor(pos.xz*87.),vec2(.06711056,.00583715))));
            float chip=(step(.82,speck)*.35-step(speck,.17)*.16)*(1.-smoothstep(.001,.011,max(fwidth(x),fwidth(z))));
            color=(z<275.6&&max(abs(p.x-858.9),abs(p.y+376.3))<27.?vec3(.372,.324,.251):vec3(.179,.135,.105))+vec3(chip+grainFine*.53);
            float d=length(pos.xz-vec2(617.6,241.3));
            color+=vec3(.29,.045,.09)*(1.-smoothstep(3.,8.6,d));
            if(z<275.)tile=p*.31;
            gloss=.285;rough=.432;
          }
        } else if(sz.x>25.5){
          if(sz.x<26.5){
            // Steel-grey aggregate and sunlight falling across the passage.
            tile=pos.xz*.336;
            color=vec3(.328,.311,.278)+.24*vec3(grainFine);
            float shade=smoothstep(.64,.83,abs(sin(2.29*z+.42*x)));
            if(z>582. && z<620.)color+=vec3(.156,.162,.168)*(1.-shade);
            gloss=.4;rough=.42;
          }else if(sz.x<27.5){
            vec2 p=vec2(x-.065*(z-510.),z+.065*(x-647.));
            tile=p*vec2(4.76,9.52);tile.x+=.5*mod(floor(tile.y),2.);
            float g=fract(52.982*fract(dot(floor(tile),vec2(.06711056,.00583715))));
            color=mix(vec3(.173,.101,.073),vec3(.252,.152,.095),g);
            color*=.54+.96*smoothstep(-.42,1.,cos((z-526.)*.7854));
            color+=vec3(.17,.164,.16)*exp(-2.4*pow(abs(x-649.-(z-531.)*.065),2.))*smoothstep(.8,1.,cos((z-526.)*.7854));
            if(z<521.)color*=.85;
            gloss=.098;rough=.75;
          }else{
            tile=pos.xz*(z>449.9?1.64:1.11);
            color=vec3(.562,.493,.395)+vec3(grainFine*.125);
            if(z<450.) {
              vec2 frame=abs(fract(vec2(x+.5*z,z-.25*x)/vec2(3.8,5.2))-.5);
              float sun=(1.-smoothstep(.455,.487,max(frame.x,frame.y)))*smoothstep(416.,432.,z);
              color*=.71+sun*1.31;
            }
            if(z>492.&&x>631.)color=vec3(.332,.302,.27);
            gloss=.244;rough=.53;
            if(z<492.&&z>449.)color*=.89;
          }
        } else if(sz.x>22.5){
          if(sz.x<23.5){
            tile=vec2(x/.873,z/.182);
            tile.x+=mod(floor(tile.y),5.)*.313;
            float g=fract(52.982*fract(dot(floor(tile),vec2(.06711056,.00583715))));
            float redTile=mod(floor(tile.y),5.)==0.&&g<.15?1.:0.;
            color=mix(vec3(.124,.102,.077),vec3(.264,.232,.187),g);
            color=mix(color,vec3(.162,.045,.031),redTile);
            color+=vec3(.24,.275,.29)*(1.-smoothstep(650.,662.,z))*float(x<519.);
            color*=.78+.22*smoothstep(0.,1.64,abs(z-672.45+.052*(x-481.)));
            gloss=.31;rough=.535;
          }else{
            tile=pos.xz*(sz.x<24.5?.686:2.286);
            color=(sz.x<24.5?vec3(.174,.204,.174):vec3(.411,.383,.349))*(.84+grainFine*.46);
            if(sz.x<24.5 && x>642. && z>634. && z<645.){
              color+=vec3(.05,.117,.214)*exp(-.57*pow(abs(x-649.),2.)-.56*pow(abs(z-639.6),2.));
            }
            gloss=.215;rough=.61;
          }
        } else if(sz.x>18.5){
          if(sz.x<19.5){
            tile=pos.xz*vec2(1.25,2.);
            tile.x+=.5*mod(floor(tile.y),2.);
            color=vec3(.68,.637,.558)*(1.+.163*grainFine);
            if(x>249. && x<339.)color*=vec3(.938,.999,1.029);
            gloss=.46;rough=.32;
          }else if(sz.x<20.5){
            tile=pos.xz*1.25;gloss=.33;rough=.49;
            color=vec3(.135,.14,.134);
          }else{
            float along=sz.x<21.5?x:z;
            float across=sz.x<21.5?z:x;
            tile=vec2(along*.99,across*4.7);
            tile.x+=.28*mod(floor(tile.y),4.);
            float g=fract(52.982*fract(dot(floor(tile),vec2(.06711056,.00583715))));
            color=mix(vec3(.102,.094,.084),vec3(.324,.313,.279),g);
            if(sz.x>21.5){
               float beam=mod(698.-z-.28*(x-438.2),12.66);
               vec3 tint=beam<2.11?vec3(.12,.464,.594):beam<4.22?vec3(.584,.13,.182):beam<6.33?vec3(.514,.38,.033):beam<8.44?vec3(.077,.464,.211):beam<10.55?vec3(.24,.185,.511):vec3(.561,.185,.322);
               float lightStrip=smoothstep(.07,.22,mod(beam,2.11))*(1.-smoothstep(1.93,2.11,mod(beam,2.11)));
               float shadow=1.-smoothstep(448.,469.,x);
               float reveal=1.-smoothstep(696.,698.,z);
               color=color*.78+tint*shadow*reveal*lightStrip*1.1;
               color*=.63+.37*smoothstep(.0,2.5,min(abs(z-660.),abs(x-438.2)));
            }
            gloss=.315;rough=.52;
          }
        } else if(sz.x>12.5){
          tile=pos.xz/.61;
          float swatch=mod(floor(tile.x)+floor(tile.y),2.);
          if(sz.x<13.5||abs(sz.x-16.)<.3){
            float warp=sin((swatch>.5?x:z)*691.);
            color=(sz.x<13.5?vec3(.096,.092,.09):vec3(.196,.195,.195))*(.885+.115*swatch+.77*grainFine+.042*warp);
            if(sz.x>15.5){
              float shadow=mod(x+.43*(z-747.6),6.821);
              color*=1.14+.52*smoothstep(.13,.35,shadow)*smoothstep(.32,.57,6.821-shadow);
              if(x<111.66)color+=vec3(.105,.136,.167)*smoothstep(744.,751.,z);
            }
            gloss=.024;rough=.95;
          }else if(sz.x>17.5){
            color=x>200.&&z>736.8?vec3(.081,.075,.074):mix(vec3(.56,.545,.518),vec3(.505,.494,.485),swatch);
            tile=pos.xz*vec2(2.92,3.62);tile.x+=.5*mod(floor(tile.y),2.);
            gloss=.218;rough=.56;
          }else{
            color=sz.x<14.5?vec3(.278,.254,.221):sz.x>16.5?vec3(.1,.103,.108):vec3(.397,.384,.365);
            color*=1.+grainFine*.82;
            gloss=.269;rough=.52;
          }
        } else if(sz.x>8.5 && z>609. && x<(z<663.?-221.26:-218.8)){
          tile=pos.xz*vec2(1.65,3.3);
          tile.x+=.5*mod(floor(tile.y),2.);
          color=vec3(.4,.367,.327);gloss=.189;rough=.55;
          if(z>618.7 && z<625.28){
            color=vec3(.082,.075,.069)+grainFine*.24;
            tile=pos.xz*vec2(.68,14.);gloss=.077;rough=.79;
          }
        } else if(sz.x>8.5 && z>=601. && z<=616. && x> -204.55){
          tile=pos.xz*vec2(1.,14.);
          color=vec3(.069,.062,.061)+vec3(grainFine*.22);gloss=.075;rough=.72;
        } else if(sz.x>11.5){
          tile=vec2(x,z-.00874*x)*1.13;
          color=vec3(.575,.54,.482);
          if(z>678.){tile=pos.xz*.83;color=vec3(.112,.112,.115);gloss=.076;}
          else{
           tile.x*=.81;tile.y*=1.62; tile.x+=.5*mod(floor(tile.y),2.);
           gloss=.26;rough=.46;
           if(x> -167.7 && x< -162.9){
             tile=pos.xz*vec2(18.,.67);
             color=vec3(.043,.042,.048)+vec3(grainFine*.16);
             gloss=.03;
           }
          }
        } else if(sz.x>9.5){
          tile=pos.xz*.25;
          color=vec3(.15,.144,.142)+vec3(grainFine*.26);
          gloss=.124;rough=.7;
        } else if(sz.x>8.5){
          vec2 localCoords=vec2(x+199.57,z);
          if(z<552.3) localCoords=z<539.5?vec2(x+187.,z):vec2(.718*(x+187.1)+.696*(z-539.5),.718*(z-539.5)-.696*(x+187.1));
          tile=localCoords*vec2(2.22,3.33);
          tile.x+=mod(floor(tile.y),2.)*.5;
          bool band=abs(localCoords.x)>2.48 || abs(mod(localCoords.y,6.66)-3.33)<.098;
          color=band?vec3(.178,.137,.11):vec3(.459,.351,.258);
          if(z>601.)color=vec3(.066,.061,.06);
          gloss=z>601.?.086:.231;rough=.54;
        } else if(sz.x>7.5){
          // Market tiles follow the dogleg. Four terrazzo roundels sit directly below light wells.
          vec2 p=pos.xz+vec2(206.7,-449.2);
          vec2 offset=vec2(p.x<9.6?p.x:p.x-19.2,p.y);
          float crossDist=abs(offset.x);
          if(p.x>0.&&p.x<19.2) crossDist=min(crossDist,abs(p.y));
          bool east=(abs(p.y)<abs(offset.x));
          float along=east?p.x:p.y;
          vec3 gold=vec3(.485,.354,.213), slate=vec3(.072,.079,.083), milk=vec3(.71,.616,.413);
          tile=pos.xz*2.35;
          color=crossDist<1.56?gold:slate;
          float diamond=abs(mod(along+.01,5.7)-2.85)+crossDist;
          if(diamond<.52)color=diamond<.23?slate:milk;
          float radius=min(length(offset),min(length(p+vec2(0.,30.2)),length(p-vec2(19.2,20.1))));
          if(radius<2.79){
            color=radius<2.43?mix(gold*1.16,slate,mod(floor(tile.x)+floor(tile.y),2.)):slate;
            if(abs(radius-2.65)<.044) color=milk;
          }
          if(abs(radius-2.48)<.116||(radius>2.79&&(abs(crossDist-1.58)<.106||abs(diamond-.43)<.089))){
            tile=vec2(x+z,z-x)*7.;
            float piece=fract(52.982*fract(dot(floor(tile),vec2(.06711056,.00583715))));
            color=piece<.39?slate:(piece<.67?milk:gold);
          }
          gloss=.272;rough=.48;
        }
        // Coarse joint layout, individual tile finish and grazing highlights.
        // Sample stone with derivatives of the continuous floor to avoid bright
        // seams at the transition between adjacent randomised tiles.
        bool station=sz.x>2.5&&sz.x<3.5;
        bool stone=sz.x<2.5||sz.x>28.5||(sz.x>18.5&&sz.x<22.5);
        bool matt=rough>.67;
        vec2 face=floor(tile),f=abs(fract(tile)-.5);
        float c=texture2D(noise,face/180.).r;
        vec2 freq=max(fwidth(tile),vec2(.0001));
        vec2 line=1.-smoothstep(vec2(0.),vec2(.005)+freq*.56,.5-f);
        float seam=max(line.x/(1.+freq.x*6.),line.y/(1.+freq.y*6.));
        vec2 uvMat=pos.xz*(station?.32:.52);
        vec3 sampleMat=texture2D(surfaceMap,uvMat).rgb-vec3(.443,.426,.308);
        vec3 abrasion=texture2D(wearMap,uvMat).rgb-vec3(.283,.526,.544);
        float speckle=station?sampleMat.r:(matt?sampleMat.g:sampleMat.b*1.53+.43*sampleMat.r);
        float wear=station?abrasion.r*2.1:stone?abrasion.b:abrasion.g;
        float pores=clamp(1.+speckle*(station?1.87:matt?1.12:.92)+.39*sampleMat.g,.47,1.85);
        color*=pores;
        float streak=texture2D(surfaceMap,pos.xz*vec2(.48,.097)).g-.426;
        rough=clamp(rough+wear*.79+streak*.28+(station?.014:.067),.29,.96);
        vec2 bump=vec2(sampleMat.g,sampleMat.r)*.008;
        vec2 uv=vec2(coord.x,1.-coord.y)+(bump+(n-.26)*vec2(.008,.017))*rough;
        float lod=rough*(3.4-1.39*eye);
        vec3 reflection=textureLod(refl,uv,lod).rgb;
        float edge=sz.x<2.5?1.-.58*smoothstep(1.8,3.69,abs(sz.y)):1.;
        if(sz.x>8.5){
          float wall=sz.x>21.5?3.:sz.x>18.5?2.7-abs(sz.y):sz.x>12.5?(sz.x==16.?3.7:2.5)-abs(sz.y):(z>661. && x> -206. && z<675.)?4.15-abs(z-.00874*x-669.96):
            (x< -221.3 && z>616.)?2.90-abs(x+224.3):
            (z<540.&&z>520.)?2.90-abs(x+187.):
            (z>554.&&z<609.)?2.90-abs(x+199.6):3.;
          edge=.28+.72*smoothstep(.01,1.37,abs(wall));
        }
        if(sz.x>25.5&&sz.x<27.5)edge=.28+.72*smoothstep(.02,1.15,2.33-abs(sz.y));
        float strength=gloss*(.16+.89*pow(1.-eye,1.77))*clamp(1.-wear*2.85-streak,.34,1.21);
        strength*=1.-smoothstep(.01,.09,abs(base-pos.y));
        float light=.41+.40*edge+.096*cos(z*1.57)+.069*cos(x*2.07);
        if(sz.x<.5){
          float open=smoothstep(92.,96.,z)*(1.-smoothstep(127.,131.,z));
          float well=1.-smoothstep(2.,5.2,abs(x+108.23));
          float shadow=1.-smoothstep(.03,.13,abs(fract((z-76.6+.21*x)/4.33)-.5));
          light*=.87+open*well*(.45-.202*shadow);
        }
        if(station){
          float bay=fract((x-trainGrid.x)*3./trainGrid.y)-.5;
          float border=smoothstep(9.4,13.5,abs(z-506.5));
          light*=.82+.19*exp(-13.*bay*bay)+.16*border;
        }
        if(sz.x>22.5&&sz.x<23.5)light*=.84+.105*cos((x-468.209)*2.58674);
        if(sz.x>30.5){
           if(sz.x>31.5){
             float margin=(x>667.?2.5:3.4)-abs(sz.y);
             light=(.83+.135*cos((x-668.6)*1.94)+.38*smoothstep(708.,721.,x))*(.55+.45*smoothstep(.01,1.07,margin));
           }else{
           light=.82+.061*cos(2.21*x)*cos(2.88*z);
           if(z>275.6)light*=.65+.35*smoothstep(0.,2.,min(abs(x-619.),abs(x-641.5)));
           seam*=.43;
           }
        }
        float polish=(1.-rough)*(.6+.4*eye);
        vec3 rakedLight=vec3(.96,.9,.78)*seam*polish*.082;
        color=color*(.785+c*.29+t*.46)*light*(1.-.55*seam)+reflection*strength*(1.-seam*.71)+rakedLight;
        color=mix(color,vec3(.075,.073,.064),1.-exp(-.00015*dot(cameraPosition-pos,cameraPosition-pos)));
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  })
  const codes = {
    eaton: 0,
    shop: 0,
    passage: 1,
    pvm: 2,
    station: 3,
    market: 8,
    hotel: 1,
    metro: 4,
    eastHall: 13,
    eastBend: 13,
    windowStair: 14,
    lowerStair: 14,
    lowerTurn: 15,
    crossing: 15,
    oaciLift: 15,
    oaciTurn: 15,
    courtyard: 16,
    skylight: 16,
    atriumStair: 17,
    citeDoors: 15,
    mosaic: 18,
    stmStair: 18,
    cdpRamp: 19,
    cdpBend: 19,
    cdpWhite: 19,
    cdpBlue: 19,
    rotunda: 19,
    cdpEast: 19,
    cdpDay: 19,
    cdpHall: 20,
    cdpJunction: 20,
    palSteps: 21,
    citron: 21,
    palLift: 21,
    palTop: 22,
    riopelle: 22,
    garden: 23,
    foyer: 23,
    tickets: 23,
    galerie: 23,
    portal: 23,
    seuil: 24,
    palier: 24,
    sortie: 24,
    marche: 25,
    fare: 25,
    viaductLift: 24,
    viaduct: 26,
    coteSteps: 26,
    coteTurn: 27,
    cote: 27,
    coteDoor: 27,
    guyBase: 28,
    guyLift: 28,
    guyTop: 28,
    guy: 28,
    guyAtrium: 28,
    exit: 32,
    northGallery: 29,
    northBank: 29,
    northLobby: 29,
    link: 30,
    desBank: 31,
    desEntry: 31,
    desGallery: 31,
    plaza: 31,
    stationLink: 9,
    transfer: 10,
    ascentB: 10,
    passageB: 11,
    galleryB: 12,
    street: 5,
    outside: 5,
    palais: 6,
    art: 6,
  }
  material.side = T.DoubleSide
  const tiles = cells
    .filter(({ e }) => !['outside', 'street'].includes(e.kind))
    .map(({ e, poly }) => {
      const g = quad(poly, 0, e.kind === 'hotel' && e.a.z === 414 ? 8 : (codes[e.kind] ?? 7))
      if (codes[e.kind] > 12 || ['passage', 'eaton', 'shop', 'pvm'].includes(e.kind))
        for (let i = 0; i < 4; i++) g.attributes.uv.setY(i, ((i < 2 ? 1 : -1) * e.width) / 2)
      return g
    })
  // Back the two diagonal floor joins at Les Halles. A near-plane clip
  // at either outside corner can leave a triangular gap on the return.
  for (const { e } of cells) {
    if (e.kind !== 'market' || e.ux < 0.9) continue
    const w = e.width / 2
    for (const { x, y, z } of [e.a, e.b]) {
      tiles.push(
        quad(
          [
            { x: x - w, y, z: z - w },
            { x: x - w, y, z: z + w },
            { x: x + w, y, z: z + w },
            { x: x + w, y, z: z - w },
          ],
          -0.008,
          codes.market,
        ),
      )
    }
  }
  // Tile the recesses between the mitred navigation strips and the splayed
  // walls at the Côté landing and shop doors. Keep the walkable area unchanged.
  for (const [kind, x0, x1, z0, z1] of [
    ['coteTurn', 646.15, 653.06, 559.43, 569.99],
    ['guyBase', 642.39, 649.95, 502.16, 505.58],
  ]) {
    const y = cells.find((c) => c.e.kind === kind).e.a.y
    tiles.push(
      quad(
        [
          { x: x0, y, z: z0 },
          { x: x0, y, z: z1 },
          { x: x1, y, z: z1 },
          { x: x1, y, z: z0 },
        ],
        -0.006,
        codes[kind],
      ),
    )
  }
  const floors = new T.Mesh(mergeGeometries(tiles), material)
  scene.add(floors)
  const lens = optics(renderer, camera)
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
    lens.resize(uniforms.size.value)
    rt.setSize(Math.round(Math.min(w, 850) * ratio), Math.round(Math.min(h, 500) * ratio))
  }
  resize()
  window.addEventListener('resize', () => resize(ratio))
  function draw(y, reflect = true) {
    scene.userData.street?.(renderer, camera)
    if (reflect && !(camera.position.x >= 719.7 && camera.position.z > 440 && camera.position.z < 553)) {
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
    lens.draw(scene)
  }
  return { scene, camera, draw, resize, renderer }
}

export function quad(poly, h = 0, code = 1) {
  const g = new T.BufferGeometry()
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      poly.flatMap((p) => [p.x, p.y + h, p.z]),
      3,
    ),
  )
  g.setAttribute(
    'uv',
    new T.Float32BufferAttribute(
      poly.flatMap(() => [code, 0]),
      2,
    ),
  )
  g.setIndex([0, 1, 2, 0, 2, 3])
  g.computeVertexNormals()
  return g
}
