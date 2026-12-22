import * as T from 'three'

// Work from the visible depth, after the floor mirror. Opposite samples cancel on
// flat surfaces, including inclined treads. Reject distant occluders so a rail
// doesn't cast a halo across the room on the other side.
export function optics(renderer, camera) {
  const depth = new T.DepthTexture(1, 1, T.UnsignedIntType)
  const view = new T.WebGLRenderTarget(1, 1, {
    colorSpace: T.SRGBColorSpace,
    depthTexture: depth,
    samples: Math.min(4, renderer.capabilities.maxSamples),
  })
  const size = new T.Vector2()
  const grade = new T.Vector3(1, 1, 1)
  const screen = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        pixels: { value: view.texture },
        depths: { value: depth },
        clip: { value: new T.Vector2(camera.near, camera.far) },
        focal: { value: 0.5 / Math.tan((camera.fov * Math.PI) / 360) },
        size: { value: size },
        grade: { value: grade },
      },
      vertexShader: `varying vec2 st;
    void main(){st=uv; gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
    uniform sampler2D pixels,depths;
    uniform vec2 clip,size;
    uniform float focal;
    uniform vec3 grade;
    varying vec2 st;
    float metres(vec2 p) {
      float z=texture2D(depths,p).r;
      return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
    }
    float horizon(vec2 v,float d,float span){
      float h=d-metres(st+v);
      return h*inversesqrt(span*span+h*h)*(1.-smoothstep(.16,.72,abs(h)));
    }
    void main(){
      float d=metres(st);
      vec3 c=texture2D(pixels,st).rgb;
      float rad=clamp(.43*focal*size.y/d,2.,size.y*.085);
      float occ=0.;
      vec3 halo=vec3(0.);
      // Repeatable spiral at two scales. Distances stay in world units on resize.
      vec2 ray=vec2(1.,0.);
      for(int i=0;i<8;i++){
        float u=(float(i)+1.)/8.;
        float r=max(1.,rad*u*u);
        vec2 delta=floor(ray*r+.5);
        float span=max(1.,length(delta))*d/(size.y*focal);
        vec2 v=delta/size;
        occ+=max(0.,horizon(v,d,span)+horizon(-v,d,span)-.095);
        vec3 s=texture2D(pixels,st+ray*(1.+.021*size.y*u*u)/size).rgb;
        halo+=max(vec3(0.),s-.72);
        ray=mat2(-.7374,.6755,-.6755,-.7374)*ray;
      }
      c*=1.-min(.58,.112*occ)*(1.-smoothstep(9.,32.,d));
      c=pow(max(c,vec3(0.)),vec3(1.072))*grade;
      c+=.054*halo*(1.-c);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  screen.frustumCulled = false
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  return {
    resize(buffer) {
      size.copy(buffer)
      view.setSize(size.x, size.y)
    },
    draw(scene) {
      const { x, z } = camera.position
      grade.set(0.99, 0.985, 0.977)
      const fade = (p, a, b) => T.MathUtils.smoothstep(p, a, b)
      const mix = (r, g, b, t) => {
        grade.x += (r - grade.x) * t
        grade.y += (g - grade.y) * t
        grade.z += (b - grade.z) * t
      }
      mix(0.96, 0.929, 0.903, (1 - fade(x, -5, 4)) * (1 - fade(z, 390, 404)))
      mix(1, 0.937, 0.855, (1 - fade(x, -5, 4)) * fade(z, 403, 419) * (1 - fade(z, 484, 496)))
      mix(0.965, 0.929, 0.869, fade(x, 459, 485) * (1 - fade(x, 646, 661)) * fade(z, 643, 656))
      mix(0.993, 0.94, 0.862, fade(x, 577, 590) * (1 - fade(x, 648, 660)) * (1 - fade(z, 298, 316)))
      mix(1, 0.998, 1.02, fade(x, 712, 724) * fade(z, 438, 451) * (1 - fade(z, 550, 561)))
      renderer.setRenderTarget(view)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      renderer.render(screen, flat)
    },
  }
}
