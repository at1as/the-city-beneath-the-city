import * as T from 'three'
import { finishes } from './finishes.js'

// One static sun depth pass for the outdoor block. Tree cards cut holes in
// the shadow just as they do in the view from the pavement.
export function streetLight(scene, block, leaves) {
  const sun = new T.OrthographicCamera(-77, 77, 70, -70, 1, 229)
  const centre = new T.Vector3(777, 9, 501)
  const direction = new T.Vector3(0.53, 1, 0.394).normalize()
  sun.position.copy(centre).addScaledVector(direction, 119)
  sun.lookAt(centre)
  sun.updateMatrixWorld()
  const lightMatrix = new T.Matrix4().multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse)
  const depth = { value: null }
  scene.userData.sunlight = { sunMatrix: { value: lightMatrix }, sunDepth: depth }
  function daylight(shader) {
    Object.assign(shader.uniforms, finishes)
    shader.uniforms.sunMatrix = { value: lightMatrix }
    shader.uniforms.sunDepth = depth
    shader.uniforms.sunDir = { value: direction }
    shader.vertexShader =
      'varying vec3 worldP,worldN;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
     worldP=position;worldN=normal;`,
      )
    shader.fragmentShader =
      `varying vec3 worldP,worldN;
     uniform mat4 sunMatrix;
     uniform sampler2D sunDepth,surfaceMap,wearMap;
     uniform vec3 sunDir;
     float sunVisibility(vec3 p){
       vec3 uv=(sunMatrix*vec4(p,1.)).xyz*.5+.5;
       if(any(lessThan(uv.xy,vec2(.002)))||any(greaterThan(uv.xy,vec2(.998))))return .55;
       float lit=0.;
       vec2 texel=1./vec2(textureSize(sunDepth,0));
       for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
         float d=texture2D(sunDepth,uv.xy+vec2(float(x),float(y))*texel*.79).r;
         lit+=smoothstep(uv.z-.00078,uv.z-.00012,d);
       }
       return lit/9.;
     }
     ` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
       vec3 N=normalize(worldN)*(gl_FrontFacing?1.:-1.);
       vec3 eye=normalize(cameraPosition-worldP);
       float diffuse=clamp(dot(N,sunDir)*1.11+.04,0.,1.);
       float sunlit=sunVisibility(worldP+N*.068);
       float upLight=smoothstep(-.7,.72,N.y);
       float ao=mix(.66,1.,smoothstep(.0,1.45,worldP.y-6.04));
       if(N.y>.76)ao=1.;
       vec3 bounce=mix(vec3(.44,.445,.472),vec3(.47,.556,.705),upLight);
       vec3 light=bounce*ao+vec3(.924,.848,.779)*sunlit*diffuse;
       vec2 span=vec2(worldP.x-747.,worldP.z-510.4);
       vec2 uv=vec2(dot(span,vec2(.9934,-.11547)),dot(span,vec2(.11547,.9934)));
       if(N.y>.96 && worldP.y<6.09 && uv.x>0. && uv.x<80.){
         light*=mix(.47,1.,smoothstep(.04,1.81,4.22-abs(uv.y)));
       }
       // Ground contact at the arcade, curb and shop bases.
       if(N.y>.96 && worldP.y<6.09){
         if(worldP.x<726.1&&abs(worldP.z-483.4)<3.32)
            light*=.56+.44*smoothstep(720.,726.,worldP.x);
         if(worldP.z>486.9 && worldP.z<507.95)light*=.45+.55*smoothstep(724.04,727.34,worldP.x);
         float joint=abs(abs(uv.y)-2.52);
         if(uv.x>.0&&uv.x<74.&&joint<.16)light*=.77;
         float dustRaw=fract(52.982*fract(dot(floor(worldP.xz*78.),vec2(.07912,.00583715))));
         float dust=mix(.5,dustRaw,1.-smoothstep(.002,.013,max(fwidth(worldP.x),fwidth(worldP.z))));
         vec3 finish=texture2D(surfaceMap,uv*.467).rgb;
         float worn=texture2D(wearMap,uv*.467).g;
         light*=clamp(.926+.068*dust+1.58*(finish.g-.423)+.51*(finish.r-.443)+.23*(worn-.52),.48,1.73);
         light*=.938+.097*smoothstep(.02,.29,abs(uv.y));
         light+=vec3(.047,.053,.065)*pow(1.-max(.0,dot(N,eye)),3.)*(.88-worn);
       }else if(abs(N.y)<.27 && worldP.y>9.2){
         vec2 wall=abs(N.x)>.7?worldP.zy:worldP.xy;
         vec3 patina=texture2D(surfaceMap,wall*.36).rgb;
         light*=clamp(.97+.78*(patina.g-.426)+.38*(patina.r-.44),.65,1.4);
       }
       if(abs(N.y)<.28){
         light*=.69+.31*smoothstep(.0,1.26,worldP.y-6.04);
         if(abs(uv.y)>3.55&&uv.x>0.&&uv.x<80.&&worldP.y<9.2)
            light+=vec3(.116,.076,.031)*smoothstep(.15,1.,worldP.y-6.04);
       }
       float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
       float rim=pow(1.-clamp(abs(dot(eye,N)),0.,1.),4.);
       outgoingLight=outgoingLight*light+rim*.024+grain*(.014+.055*outgoingLight);
       #include <opaque_fragment>`,
      )
  }
  for (const obj of block.children) {
    const m = obj.material
    if (m.transparent) continue
    if (m.map === leaves) m.alphaTest = 0.37
    m.onBeforeCompile = daylight
    m.customProgramCacheKey = () => 'saint-urbain-daylight'
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(192, 36, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 direction;
     void main(){direction=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 direction;
   float h(vec2 p){return fract(sin(dot(p,vec2(71.3,93.11)))*4375.566);}
   float noise(vec2 p){
      vec2 i=floor(p),t=smoothstep(0.,1.,fract(p));
      return mix(mix(h(i),h(i+vec2(1,0)),t.x),mix(h(i+vec2(0,1)),h(i+1.),t.x),t.y);
   }
   void main(){
     vec3 d=normalize(direction);
     vec2 p=d.xz/max(.05,d.y+.04)*vec2(2.1,4.);
     float cloud=noise(p)*.55+noise(p*2.8)*.26+noise(p*7.)*.13+noise(p*15.)*.06;
     vec3 tint=mix(vec3(.885,.921,.987),vec3(.141,.386,.821),smoothstep(-.02,.805,d.y));
     gl_FragColor=vec4(mix(tint,vec3(1.),smoothstep(.50,.81,cloud)*.58),1.);
     #include <colorspace_fragment>
   }`,
    }),
  )
  sky.renderOrder = -1
  scene.add(sky)
  const indoorFog = scene.fog,
    outsideFog = new T.FogExp2(0xb7cce4, 0.0061)
  scene.userData.street = (renderer, camera) => {
    const { x, z } = camera.position
    const nearby = x > 616 && z > 407 && z < 574
    block.visible = nearby
    sky.visible = nearby
    scene.fog = nearby && x > 716 ? outsideFog : indoorFog
    if (!nearby) return
    sky.position.copy(camera.position)
    if (depth.value) return
    const resolution = Math.min(3072, renderer.capabilities.maxTextureSize)
    const target = new T.WebGLRenderTarget(resolution, resolution, {
      depthTexture: new T.DepthTexture(resolution, resolution),
    })
    const casters = new T.Scene()
    const solid = new T.MeshDepthMaterial({ side: T.DoubleSide })
    const foliage = new T.MeshDepthMaterial({ side: T.DoubleSide, map: leaves, alphaTest: 0.37 })
    for (const obj of block.children) {
      if (!obj.material.transparent)
        casters.add(new T.Mesh(obj.geometry, obj.material.map === leaves ? foliage : solid))
    }
    renderer.setRenderTarget(target)
    renderer.render(casters, sun)
    renderer.setRenderTarget(null)
    depth.value = target.depthTexture
    solid.dispose()
    foliage.dispose()
  }
}
