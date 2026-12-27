import * as T from 'three'

// A small depth-aware finishing pass. A quarter-size light buffer collects
// highlights. Eight nearby depths shade the joints between modelled solids.
// The direct path is used on small screens and machines without float targets.
export function makeLens(renderer,camera,small){
  if(small||!renderer.extensions.has('EXT_color_buffer_float'))return null
  const plate=new T.WebGLRenderTarget(1,1,{
    type:T.HalfFloatType,samples:Math.min(2,renderer.capabilities.maxSamples),
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
  })
  const lights=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
  const stage=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const pixel={value:new T.Vector2()},aperture={value:new T.Vector2()}
  const shared={picture:{value:plate.texture},pixel,aperture}
  const vertexShader=`varying vec2 uv0;
    void main(){ uv0=uv; gl_Position=vec4(position.xy,0.,1.); }`
  const extract=new T.ShaderMaterial({
    vertexShader,depthTest:false,depthWrite:false,toneMapped:false,uniforms:shared,
    fragmentShader:`varying vec2 uv0; uniform sampler2D picture;uniform vec2 pixel;
    void main(){
      vec3 bright=vec3(0.);
      for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){
        vec3 c=texture2D(picture,uv0+vec2(float(x),float(y))*pixel*1.42).rgb;
        float value=dot(c,vec3(.255,.638,.107));
        bright+=max(c-.814,vec3(0.))*smoothstep(.72,1.641,value);
      }
      gl_FragColor=vec4(min(bright/9.,vec3(2.6)),1.);
    }`
  })
  const merge=new T.ShaderMaterial({
    vertexShader,depthTest:false,depthWrite:false,uniforms:{...shared,lightMap:{value:lights.texture},depthMap:{value:plate.depthTexture},nearFar:{value:new T.Vector2(camera.near,camera.far)}},
    fragmentShader:`varying vec2 uv0;
    uniform sampler2D picture,lightMap,depthMap;
    uniform vec2 pixel,nearFar,aperture;
    vec3 positionAt(vec2 uv){
      float z=texture2D(depthMap,uv).r;
      float depth=(nearFar.x*nearFar.y)/(nearFar.y+z*(nearFar.x-nearFar.y));
      return vec3(aperture*(uv*2.-1.),-1.)*depth;
    }
    float rnd(vec2 v){return fract(52.982*.99989*fract(dot(v,vec2(.06711056,.00583715))));}
    void main(){
      vec3 p=positionAt(uv0);
      vec3 normal=normalize(cross(dFdx(p),dFdy(p)));
      vec3 base=texture2D(picture,uv0).rgb;
      vec3 bloom=vec3(0.);
      float occlusion=0.;
      float noise=rnd(gl_FragCoord.xy);
      vec2 unit=vec2(cos(noise*6.2831853),sin(noise*6.2831853));
      mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
      vec2 rad=min(pixel*29.,vec2(.163)/(aperture*max(1.,-p.z)));
      vec2 small=vec2(.49,-.87);
      for(int i=0;i<8;i++){
        float r=.175+.109*float(i);
        vec3 d=positionAt(uv0+rad*r*unit)-p;
        float dist=length(d)+.00001;
        float ao=max(dot(normal,d)/dist-.122,0.);
        occlusion+=ao*(1.-smoothstep(.068,.498,dist));
        unit=turn*unit;
        bloom+=texture2D(lightMap,uv0+pixel*small*(3.64+float(i)*1.33)).rgb;
        small=turn*small;
      }
      vec3 warm=vec3(.977,.942,.912);
      base*=1.-warm*clamp(occlusion*.171,0.,.46)*(1.-smoothstep(21.,38.,-p.z));
      vec3 col=base+.022*bloom+.094*texture2D(lightMap,uv0).rgb;
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(noise-.5)*.009;
    }`
  })
  const screen=new T.Mesh(new T.PlaneGeometry(2,2),extract)
  screen.frustumCulled=false;stage.add(screen)
  const size=new T.Vector2()
  return {
    resize(){
      renderer.getDrawingBufferSize(size)
      plate.setSize(size.x,size.y)
      lights.setSize(Math.max(1,size.x>>2),Math.max(1,size.y>>2))
      pixel.value.set(1/size.x,1/size.y)
      const fov=Math.tan(camera.fov*Math.PI/360)
      aperture.value.set(fov*camera.aspect,fov)
    },
    render(scene){
      renderer.setRenderTarget(plate)
      renderer.render(scene,camera)
      const {calls,triangles}=renderer.info.render
      renderer.setRenderTarget(lights)
      screen.material=extract
      renderer.render(stage,cam)
      renderer.setRenderTarget(null)
      screen.material=merge
      renderer.render(stage,cam)
      return {draws:calls+2,triangles}
    }
  }
}
