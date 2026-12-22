import * as T from 'three'
import { inflateSync } from 'three/addons/libs/fflate.module.js'
import packed from './commuters.bin?url&inline'
import atlas from './crowd.webp?inline'

// All meshes share one clothing/skin atlas. A person changes index buffers
// with distance, retaining UV seams, joint weights and facial detail up close.
export async function loadCrowd() {
  const map = await new T.TextureLoader().loadAsync(atlas)
  map.flipY = false
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  let raw
  if (packed.startsWith('data:')) {
    const b64 = packed.slice(packed.indexOf(',') + 1)
    if (Uint8Array.fromBase64) raw = Uint8Array.fromBase64(b64)
    else {
      const data = atob(b64)
      raw = new Uint8Array(data.length)
      for (let i = 0; i < data.length; i++) raw[i] = data.charCodeAt(i)
    }
  } else raw = new Uint8Array(await (await fetch(packed)).arrayBuffer())
  return unpack(inflateSync(raw), map)
}
function unpack(bytes, map) {
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let o = 4 + data.getUint32(0, true)
  const models = JSON.parse(new TextDecoder().decode(bytes.subarray(4, o)))
  for (const model of models) {
    const n = model.n
    const g = new T.BufferGeometry()
    const xyz = new Float32Array(n * 3),
      uv = new Uint16Array(n * 2),
      normal = new Int8Array(n * 3)
    const ids = new Uint8Array(n * 3),
      influence = new Uint8Array(n * 2),
      material = new Uint8Array(n * 2),
      expression = new Int8Array(n * 2)
    for (let i = 0; i < n; i++, o += 22) {
      for (let j = 0; j < 3; j++) {
        xyz[3 * i + j] = data.getInt16(o + 2 * j, true) / 15000
        normal[3 * i + j] = data.getInt8(o + 10 + j)
        ids[3 * i + j] = bytes[o + 15 + j]
      }
      for (let j = 0; j < 2; j++) {
        uv[2 * i + j] = data.getUint16(o + 6 + 2 * j, true)
        material[2 * i + j] = bytes[o + 13 + j]
        influence[2 * i + j] = bytes[o + 18 + j]
        expression[2 * i + j] = data.getInt8(o + 20 + j)
      }
    }
    function field(key, arr, size, norm = false) {
      g.setAttribute(key, new T.BufferAttribute(arr, size, norm))
    }
    field('position', xyz, 3)
    field('uv', uv, 2, true)
    field('normal', normal, 3, true)
    field('joints', ids, 3)
    field('influence', influence, 2, true)
    field('surface', material, 2)
    field('morph', expression, 2, true)
    model.levels = model.lods.map((m) => {
      const level = new T.BufferGeometry()
      level.attributes = g.attributes
      level.setIndex(
        new T.BufferAttribute(
          new Uint16Array(bytes.buffer.slice(bytes.byteOffset + o, bytes.byteOffset + o + 2 * m)),
          1,
        ),
      )
      level.boundingSphere = new T.Sphere(new T.Vector3(0, 0.95, 0), 1.35)
      o += 2 * m
      return level
    })
    model.bones = model.bones.map((p) => new T.Vector3(...p))
    model.map = map
  }
  if (o !== bytes.length) throw Error('Incomplete commuter geometry')
  return models
}

const vertexShader = `
  attribute vec3 joints;
  attribute vec2 influence,surface,morph;
  uniform vec3 eye;
  uniform vec4 features,expression,detail;
  uniform vec3 leftWrist,rightWrist;
  varying vec3 localP;
  uniform mat4 pose[15];
  varying vec2 st,mat;
  varying vec3 worldP,worldN;
  void main(){
    mat4 m=pose[int(joints.x)]*influence.x+pose[int(joints.y)]*influence.y+pose[int(joints.z)]*(1.-influence.x-influence.y);
    // Morph the fitted head in bind space. Keep spectacles, pupils and the
    // hairline tied to the original eye sockets while varying the lower face.
    vec3 p=position;
    localP=p;
    if(surface.y==6.){
      vec3 f=p-eye*vec3(0.,1.,1.);
      float face=smoothstep(-.077,.00,f.z);
      float chin=1.-smoothstep(-.112,-.035,f.y);
      float cheek=1.-smoothstep(.0,.052,abs(f.y+.038));
      float nose=(1.-smoothstep(.008,.026,abs(f.x)))*(1.-smoothstep(.009,.044,abs(f.y+.032)));
      p.x+=face*p.x*(features.x*chin+features.y*cheek);
      p.z+=face*(features.z*nose+features.w*chin);
      p.y+=morph.x*.0114*expression.x+morph.y*.0056*expression.y;
      p.z+=abs(morph.x)*.0028*expression.x;
      p.y-=.0048*expression.z*face*(1.-smoothstep(-.093,-.067,f.y));
    }
    if(surface.y==5.){
      vec3 centre=vec3(sign(p.x)*eye.x,eye.yz);
      vec3 r=p-centre;
      vec2 c=cos(detail.xy),s=sin(detail.xy);
      r.xz=mat2(c.x,-s.x,s.x,c.x)*r.xz;
      r.yz=mat2(c.y,-s.y,s.y,c.y)*r.yz;
      p=centre+r;
      p.z-=.006*expression.x;
    }
    if(surface.y==0.&&(joints.x==8.||joints.x==14.)){
      // Curl the distal fingers around a handle. Open the hand on the
      // accented beat of a gesture. The heel of the palm stays on the rig.
      bool left=joints.x==8.;
      vec3 offset=p-(left?leftWrist:rightWrist);
      float curl=(left?detail.z:detail.w)*smoothstep(.083,.174,-offset.y);
      p.x-=(left?1.:-1.)*.035*curl;
      p.y+=.020*curl;
    }
    if(surface.y==7.)p.y+=.0018*expression.z+.0015*expression.y;
    if(surface.y==1.)p.z+=.002*expression.w*smoothstep(1.,1.24,p.y);
    vec4 w=modelMatrix*m*vec4(p,1.);
    worldP=w.xyz;
    worldN=mat3(modelMatrix*m)*normal;
    st=uv;
    // The head and body share neck triangles. Keep the head marker for
    // the vertex morph, but interpolate only the common skin material.
    // Otherwise those triangles shade as cloth, shoes, hair and eyes.
    mat=vec2(surface.x,surface.y==6.?0.:surface.y);
    #ifdef CAST
      w.xz-=vec2(.53,.394)*(w.y-6.04);
      w.y=6.055;
    #endif
    gl_Position=projectionMatrix*viewMatrix*w;
  }`
const fragmentShader = `
  uniform sampler2D atlas;
  uniform vec3 shirt,denim,hair,eye,accent;
  uniform vec4 finish;
  varying vec3 localP;
  uniform float ground,style;
  varying vec2 st,mat;
  varying vec3 worldP,worldN;
  #ifdef DAY
    uniform mat4 sunMatrix;
    uniform sampler2D sunDepth;
    float visibility(){
      vec3 p=(sunMatrix*vec4(worldP,1.)).xyz*.5+.5;
      vec2 stepUV=1./vec2(textureSize(sunDepth,0));
      vec4 d=vec4(texture2D(sunDepth,p.xy+stepUV*vec2(-.5,.5)).r,texture2D(sunDepth,p.xy+stepUV*.5).r,
                  texture2D(sunDepth,p.xy-stepUV*.5).r,texture2D(sunDepth,p.xy+stepUV*vec2(.5,-.5)).r);
      return dot(smoothstep(p.z-.00073,p.z-.00015,d),vec4(.25));
    }
  #endif
  void main(){
    vec4 sampleColor=texture2D(atlas,st);
    if(sampleColor.a<.37)discard;
    #ifdef CAST
      float sun=visibility();
      if(sun<.03)discard;
      gl_FragDepth=floor(gl_FragCoord.z*4194304.)/4194304.;
      gl_FragColor=vec4(.034,.038,.053,.32*sun);
    #else
      vec3 c=sampleColor.rgb;
      vec3 v=normalize(cameraPosition-worldP);
      vec3 N=normalize(worldN)*(gl_FrontFacing?1.:-1.);
      float layer=mat.y;
      float h=worldP.y-ground;
      float skin=layer<.5?1.:0.;
      bool face=skin>.5&&localP.y>eye.y-.135;
      float lum=dot(c,vec3(.29,.59,.12));
      if(layer>.5&&layer<2.5) {
        if(layer<1.5){
          // Object-space weave and prints move with the cloth. Suppress
          // high frequencies as the garment becomes small on screen.
          vec3 cloth=shirt;
          float close=1.-smoothstep(4.,13.,distance(cameraPosition,worldP));
          float y=localP.y;
          if(finish.x>.5){
            float bar=smoothstep(.46,.65,cos(93.*y));
            float warp=smoothstep(.49,.66,cos(95.*localP.x));
            float stripe=smoothstep(.55,.85,cos(213.*y));
            float motif=finish.x<1.5?bar*.56:
              finish.x<2.5?(.27*bar+.34*warp+.24*bar*warp):
              finish.x<3.5?stripe*.44:smoothstep(1.18,1.19,y)*(1.-smoothstep(1.33,1.34,y))*.77;
            cloth=mix(cloth,accent,motif*close);
          }
          float dye=(style==3.||style==5.||style==7.||style==8.||style==9.)?.97:style==4.?.27:.75;
          float factor=style==3.?(.072+1.3*lum):(.112+2.75*lum);
          c=mix(c,cloth*factor,dye);
          c*=1.+close*.045*sin(715.*y)*sin(732.*(localP.x+localP.z));
        }else c=mix(c,denim*(.11+3.42*lum),.81);
      }
      if(layer>2.5&&layer<3.5)c*=.67+.42*accent;
      if((layer>3.5&&layer<4.5)||layer>6.5){
        float fibre=sqrt(max(0.,lum));
        c=mix(c,hair*(.08+2.7*fibre),finish.w>.5?.94:.82);
        if(layer>6.5)c*=.43;
      }
      if(skin>.5)c*=vec3(finish.y,finish.y*.994,finish.y*.98);
      if(face&&finish.z>0.){
        vec3 a=localP-vec3(0.,eye.y,eye.z);
        float edge=.054+.027*exp(-abs(a.x)*44.)-.38*abs(a.x);
        float jaw=smoothstep(edge-.005,edge+.021,-a.y)*smoothstep(-.104,-.024,a.z);
        float moustache=(1.-smoothstep(.024,.04,abs(a.x)))*(1.-smoothstep(.004,.009,abs(a.y+.056)));
        float lips=(1.-smoothstep(.023,.034,abs(a.x)))*(1.-smoothstep(.007,.016,abs(a.y+.072)));
        float stubble=fract(sin(dot(floor(a*vec3(708.,597.,788.)),vec3(54.7,23.1,36.8)))*428.13);
        float density=max(jaw,moustache)*smoothstep(-.132,-.11,a.y)*(1.-lips)*finish.z;
        c=mix(c, hair*(.15+.72*stubble)*(.35+lum),density*(.54+.41*stubble));
      }
      vec3 light;
      vec3 direction;
      #ifdef DAY
        direction=normalize(vec3(.53,1.,.394));
        float sun=visibility();
        light=mix(vec3(.36,.34,.32),vec3(.60,.7,.86),N.y*.5+.5)+sun*max(0.,dot(N,direction))*vec3(1.05,.941,.79);
      #else
        vec2 lamp=sin(worldP.xz*vec2(1.848,1.770));
        direction=normalize(vec3(-lamp.x+.47,1.59,-lamp.y+.35));
        float ceiling=.52+.51*max(0.,dot(N,direction))+.29*N.y;
        vec3 windowLight=vec3(.0);
        if(worldP.x<0.&&worldP.z>493.&&worldP.z<520.)windowLight+=vec3(.41,.47,.54)*abs(N.z);
        if(worldP.x>590.&&worldP.z<276.)windowLight+=vec3(.35,.36,.4)*max(0.,N.y-.45*N.x);
        float pool=.5+.25*cos(1.848*worldP.x)+.25*cos(1.770*worldP.z);
        light=vec3(1.,.95,.874)*(ceiling+.26*pool)+windowLight+vec3(.12,.105,.09)*max(-N.y,0.);
      #endif
      float spec=pow(max(0.,dot(normalize(direction+v),N)),layer==5.?62.:22.);
      float edge=pow(1.-abs(clamp(dot(N,v),-1.,1.)),4.);
      float ao=mat.x/255.*(.55+.45*smoothstep(.0,.33,h));
      vec3 reflected=c*light+(.014+.039*skin+(layer==5.?.38:0.))*spec+vec3(.028,.027,.026)*edge;
      vec3 lit=reflected*ao;
      lit+=skin*c*vec3(.12,.056,.044)*(1.-max(0.,N.y));
      float range=distance(cameraPosition,worldP);
      gl_FragColor=vec4(mix(lit,vec3(.134,.131,.128),1.-exp(-range*range*.000134)),1.);
      #include <colorspace_fragment>
    #endif
  }`

export function figure(scene, model, style, day) {
  const pose = Array.from({ length: 15 }, () => new T.Matrix4())
  const uniforms = {
    pose: { value: pose },
    atlas: { value: model.map },
    ground: { value: 0 },
    shirt: { value: new T.Color(style.top) },
    denim: { value: new T.Color(style.pants) },
    hair: { value: new T.Color(style.hair) },
    eye: { value: new T.Vector3(...model.eye) },
    leftWrist: { value: model.bones[8] },
    rightWrist: { value: model.bones[14] },
    detail: { value: new T.Vector4() },
    accent: { value: new T.Color(style.accent) },
    finish: { value: new T.Vector4(style.print, style.complexion, style.beard, +style.grey) },
    features: { value: new T.Vector4(...style.face) },
    expression: { value: new T.Vector4(0, 0, 0, 0) },
    style: { value: model.look },
    ...scene.userData.sunlight,
  }
  const mesh = new T.Mesh(
    model.levels[0],
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      defines: day ? { DAY: 1 } : {},
      side: T.DoubleSide,
    }),
  )
  if (day) {
    const cast = new T.Mesh(
      model.levels[2],
      new T.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms,
        defines: { DAY: 1, CAST: 1 },
        side: T.DoubleSide,
        transparent: true,
        depthWrite: true,
        depthFunc: T.LessDepth,
        forceSinglePass: true,
      }),
    )
    // A separate flat silhouette, visible only on the pavement.
    mesh.add(cast)
  }
  scene.add(mesh)
  return {
    mesh,
    pose,
    ground: uniforms.ground,
    expression: uniforms.expression.value,
    detail: uniforms.detail.value,
  }
}
