import {weather} from './fx.js?v=f2e68338';
// Picture quality. «eco» and «std» draw straight to the screen; «ultra» is a small film camera of its own:
// HDR colour, ambient occlusion and contact shadows from depth, live 4096 shadows, bloom, sun shafts, haze towards the sun,
// real reflections of the street in glass and paint, an eye that gets used to the light, film curve, grain and sharpening.
import * as THREE from 'three';
export const LEVELS=['eco','std','ultra'],KEY='varosh-gfx';
export function savedLevel(touch,params){const p=params.get('gfx');if(LEVELS.includes(p))return p;if(params.has('hq'))return 'ultra';try{const s=localStorage.getItem(KEY);if(LEVELS.includes(s))return s;}catch{}return touch?'eco':'std';}
const VERT='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const VIEW=`uniform highp sampler2D tD;uniform mat4 iP,mP;uniform float uN,uF;
  float dep(vec2 q){return texture2D(tD,q).r;}
  float lin(float d){return uN*uF/(uF-d*(uF-uN));}
  vec3 at(vec2 q,float d){vec4 c=iP*vec4(q*2.-1.,d*2.-1.,1.);return c.xyz/c.w;}
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
export function createGfx({renderer,scene,camera,sunDir,economy,touch,tiny}){
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;
  const pass=(uniforms,fragmentShader,o={})=>new THREE.ShaderMaterial({uniforms,vertexShader:VERT,fragmentShader,depthTest:false,depthWrite:false,toneMapped:false,...o});
  const draw=(m,rt,clear=false)=>{quad.material=m;renderer.setRenderTarget(rt);if(clear)renderer.clear();renderer.render(quad,cam);};
  const V=(...a)=>new THREE.Vector2(...a),view={tD:{value:null},iP:{value:new THREE.Matrix4()},mP:{value:new THREE.Matrix4()},uN:{value:.25},uF:{value:9000}};
  const uSunV={value:new THREE.Vector3()},uSize={value:V()},uFrame={value:0},uRoom={value:0};
  // r: ambient occlusion, g: thin shadows the shadow map is too coarse for, b: distance
  const ao=pass({...view,uSunV,uSize,uRoom,uFrame},`varying vec2 u;uniform vec2 uSize;uniform vec3 uSunV;uniform float uRoom;${VIEW}
    void main(){float d=dep(u);if(d>=.99999){gl_FragColor=vec4(1.,1.,9000.,1.);return;}
      vec3 p=at(u,d);vec2 e=1./uSize;vec3 r=at(u+vec2(e.x,0.),dep(u+vec2(e.x,0.))),l=at(u-vec2(e.x,0.),dep(u-vec2(e.x,0.))),t=at(u+vec2(0.,e.y),dep(u+vec2(0.,e.y))),b=at(u-vec2(0.,e.y),dep(u-vec2(0.,e.y)));
      vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(p.z-b.z)?t-p:p-b,n=normalize(cross(dx,dy));float z=-p.z,j=ign(gl_FragCoord.xy),occ=0.,wide=0.;
      for(int k=0;k<2;k++){float R=k==0?.45:2.2,s=min(R*mP[1][1]*.5/z,.22);if(k==0&&s*uSize.y<2.)continue;float o=0.;
        for(int i=0;i<8;i++){float a=(float(i)+j)*2.399963+float(k)*1.3,q=sqrt((float(i)+.5+j*.5)/8.5)*s;vec2 w=u+vec2(cos(a)*uSize.y/uSize.x,sin(a))*q;float dd=dep(w);if(dd>=.99999)continue;
          vec3 v=at(w,dd)-p;float L=length(v);o+=max(0.,dot(v,n)/(L+.001)-.12-.0015*z)*(1.-smoothstep(R*.3,R*1.6,L));}
        if(k==0)occ=o/8.;else wide=o/8.;}
      float A=clamp(1.-1.7*occ-2.1*wide,0.,1.);A=mix(A,1.,smoothstep(140.,320.,z));
      float C=0.;float len=min(.55,.05+z*.035);float nl=dot(n,uSunV);
      if(z<60.&&nl>.05&&uRoom<.5){vec3 o=p+n*(.012+z*.0012);for(int i=0;i<12;i++){vec3 q=o+uSunV*len*(float(i)+j)/12.;vec4 c=mP*vec4(q,1.);vec2 w=c.xy/c.w*.5+.5;if(w.x<0.||w.x>1.||w.y<0.||w.y>1.)break;float g=-q.z-lin(dep(w));if(g>.006+z*.0012&&g<.10+len*.35){C=1.-float(i)/16.;break;}}C*=(1.-smoothstep(35.,60.,z));}
      gl_FragColor=vec4(A,1.-C,z,1.);}`);
  const blur=pass({t:{value:null},uSize},`varying vec2 u;uniform sampler2D t;uniform vec2 uSize;void main(){vec4 c=texture2D(t,u);vec2 s=vec2(0.);float w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec4 q=texture2D(t,u+(vec2(i,j)+.5)/uSize);float k=exp(-abs(q.b-c.b)/(.04+c.b*.02));s+=q.rg*k;w+=k;}gl_FragColor=vec4(w>.01?s/w:c.rg,c.b,1.);}`);
  const down=pass({t:{value:null},px:{value:V()},first:{value:0}},`varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float first;vec3 g(vec2 o){vec3 c=min(texture2D(t,u+o*px).rgb,vec3(24.));return first>.5?c/(1.+max(c.r,max(c.g,c.b))*.25):c;}
    void main(){vec3 c=g(vec2(0.))*.25+(g(vec2(1.,1.))+g(vec2(-1.,1.))+g(vec2(1.,-1.))+g(vec2(-1.,-1.)))*.125+(g(vec2(2.,0.))+g(vec2(-2.,0.))+g(vec2(0.,2.))+g(vec2(0.,-2.)))*.0625;gl_FragColor=vec4(max(c,0.),1.);}`);
  const up=pass({t:{value:null},px:{value:V()},k:{value:.7}},`varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(t,u+vec2(i,j)*px).rgb*float((2-abs(i))*(2-abs(j)));gl_FragColor=vec4(c/16.*k,1.);}`,{transparent:true,blending:THREE.AdditiveBlending});
  const uSunS={value:new THREE.Vector3()};
  const shafts=pass({...view,uSunS,uAsp:{value:1}},`varying vec2 u;uniform vec3 uSunS;uniform float uAsp;${VIEW}
    void main(){vec2 d=(uSunS.xy-u)/22.;float j=ign(gl_FragCoord.xy),s=0.,w=1.;vec2 q=u+d*j;for(int i=0;i<22;i++){if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec2 a=(q-uSunS.xy)*vec2(uAsp,1.);s+=step(.99999,dep(q))*exp(-dot(a,a)*9.)*w;}w*=.965;q+=d;}gl_FragColor=vec4(vec3(s/14.*uSunS.z),1.);}`);
  const eye=pass({t:{value:null},k:{value:1}},`varying vec2 u;uniform sampler2D t;uniform float k;void main(){float s=0.;for(int i=0;i<5;i++)for(int j=0;j<4;j++){vec3 c=texture2D(t,vec2((float(i)+.5)/5.,(float(j)+.35)/4.4)).rgb;s+=log(max(dot(c,vec3(.25,.65,.1)),.002));}gl_FragColor=vec4(vec3(exp(s/20.)),k);}`,{transparent:true});
  const film=pass({...view,wetness:weather.wet,storm:weather.rain,upDirection:{value:new THREE.Vector3()},t:{value:null},tA:{value:null},tB:{value:null},tS:{value:null},tE:{value:null},uSize,uFull:{value:V()},uSunV,uRoom,uFrame,toneMappingExposure:{value:1},uExp:{value:.84},uFade:{value:1}},`varying vec2 u;uniform sampler2D t,tA,tB,tS,tE;uniform vec2 uSize,uFull;uniform vec3 uSunV;uniform float uRoom,uFrame,uExp;${VIEW}
    #include <tonemapping_pars_fragment>
    uniform float wetness,storm;
    uniform vec3 upDirection;
    vec3 raw(vec2 q){return texture2D(t,q).rgb;}
    // Trace only tagged wet pavement. The street probe remains visible when the ray leaves the frame.
    vec3 streetReflection(vec3 original,float depth,float amount){
      vec3 origin=at(u,depth);
      if(-origin.z>48.||-origin.z<.34)return original;
      vec3 ray=normalize(origin);
      float incidence=clamp(-dot(ray,upDirection),0.,1.);
      if(incidence<.025||incidence>.87)return original;
      vec3 reflected=reflect(ray,upDirection);
      float travel=.18,prev=.04;
      for(int i=0;i<17;i++){
        vec3 point=origin+upDirection*.075+reflected*travel;
        vec4 clipPos=mP*vec4(point,1.);
        if(clipPos.w<.14)break;
        vec2 st=clipPos.xy/clipPos.w*.5+.5;
        if(any(lessThan(st,vec2(.002)))||any(greaterThan(st,vec2(.998))))break;
        float delta=-point.z-lin(dep(st));
        if(delta>0.){
          if(delta>1.8+travel*.29)break;
          for(int b=0;b<4;b++){
            float mid=(prev+travel)*.5;
            vec3 q=origin+upDirection*.075+reflected*mid;
            vec4 r=mP*vec4(q,1.);
            vec2 uv=r.xy/r.w*.5+.5;
            if(-q.z>lin(dep(uv))){travel=mid;st=uv;}else prev=mid;
          }
          vec2 border=min(st,1.-st);
          float fade=smoothstep(.0,.085,min(border.x,border.y))*(1.-smoothstep(20.,48.,-origin.z));
          float gloss=.14+.46*pow(1.-incidence,4.);
          vec2 dx=vec2(0.,1.5+storm*2.)/uFull;
          vec3 reflectedColor=raw(st)*.5+.25*(raw(st+dx)+raw(st-dx));
          return mix(original,min(reflectedColor,vec3(3.2)),fade*amount*gloss);
        }
        prev=travel;travel=travel*1.31+.14;
      }
      return original;
    }
    void main(){vec2 e=1./uFull;float d=dep(u);bool sky=d>=.99999;vec3 c=raw(u);
      { // sharpen by comparing with the four neighbours, in a compressed space so that bright edges do not ring
        vec3 a=raw(u+vec2(e.x,0.)),b=raw(u-vec2(e.x,0.)),f=raw(u+vec2(0.,e.y)),g=raw(u-vec2(0.,e.y));vec3 k=c/(1.+c),m=(a/(1.+a)+b/(1.+b)+f/(1.+f)+g/(1.+g))*.25,lo=min(min(a,b),min(f,g)),hi=max(max(a,b),max(f,g));k+=(k-m)*.55;k=clamp(k,0.,.985);c=clamp(k/(1.-k),min(lo,c)*.92,max(hi,c)*1.08);}
      vec3 vd=normalize(at(u,.5));float mu=max(0.,dot(vd,uSunV));
      if(!sky){vec4 A=texture2D(tA,u);float z=lin(d),L=dot(c,vec3(.3,.6,.1));float o=A.r;vec3 tint=pow(vec3(o),vec3(1.)+.35*(1.-c/(max(c.r,max(c.g,c.b))+.001))); // corners keep a little of their own colour
        c*=mix(vec3(1.),tint,mix(.95,.6,smoothstep(.25,1.4,L)));c*=mix(vec3(.38,.42,.52),vec3(1.),mix(1.,A.g,smoothstep(.12,.45,L)));
        float h=1.-exp(-z*.00055);c+=(1.-uRoom)*h*(pow(mu,6.)*.30+.012)*vec3(1.,.80,.56);}
      if(!sky&&uRoom<.5&&wetness>.35){
        float road=clamp((1.-texture2D(t,u).a)*2.,0.,1.);
        if(road>.1)c=streetReflection(c,d,road);
      }
      vec3 B=texture2D(tB,u).rgb;c=mix(c,B,uRoom>.5?.09:.05);c+=max(B-1.1,0.)*.10;
      c+=texture2D(tS,u).r*vec3(1.,.82,.58)*.34*(1.-storm);
      float ev=texture2D(tE,vec2(.5)).r;c*=uExp*clamp(pow(.34/max(ev,.02),.38),.62,uRoom>.5?1.6:1.9);
      vec2 v=u-.5;c*=1.-dot(v,v)*.42;
      c=AgXToneMapping(c);float l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),l+(c-l)*1.28);c=pow(c,vec3(1.25))*1.16; // film stock: deeper blacks, honest colours
      c=mix(c*vec3(.965,1.,1.05),c*vec3(1.03,1.,.965),smoothstep(.05,.6,l));c=min(c,1.);
      c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(.41666))-.055,step(.0031308,c));
      float n=fract(sin(dot(gl_FragCoord.xy+uFrame*7.13,vec2(12.9898,78.233)))*43758.5453)-.5;c+=n*(.022*(1.-l)+.004);gl_FragColor=vec4(c,1.);}`);
  let R=null,w=0,h=0;const S=V();
  function targets(){
    renderer.getDrawingBufferSize(S);if(R&&S.x===w&&S.y===h)return;free();w=S.x;h=S.y;const H=THREE.HalfFloatType,T=(a,b,o={})=>new THREE.WebGLRenderTarget(Math.max(1,a|0),Math.max(1,b|0),{type:H,depthBuffer:false,...o});
    const depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);R={main:T(w,h,{samples:tiny?0:touch?2:economy?0:Math.min(4,renderer.capabilities.maxSamples),depthBuffer:true,depthTexture}),ao:T(w/2,h/2),ao2:T(w/2,h/2),sh:T(w/4,h/4),mips:Array.from({length:6},(_,i)=>T(w>>i+1,h>>i+1)),eye:T(1,1)};R.fresh=true;
  }
  function free(){if(!R)return;for(const q of [R.main,R.ao,R.ao2,R.sh,R.eye,...R.mips])q.dispose();R.main.depthTexture.dispose();R=null;}
  const sv=new THREE.Vector3(),pv=new THREE.Vector3();let lastT=0;
  function render(room){
    targets();const now=performance.now(),dt=Math.min(.1,(now-lastT)/1000);lastT=now;const auto=renderer.autoClear;
    renderer.setRenderTarget(R.main);renderer.autoClear=true;renderer.render(scene,camera);api.calls=renderer.info.render.calls;api.tris=renderer.info.render.triangles;renderer.autoClear=false;
    view.tD.value=R.main.depthTexture;view.iP.value.copy(camera.projectionMatrixInverse);view.mP.value.copy(camera.projectionMatrix);view.uN.value=camera.near;view.uF.value=camera.far;uRoom.value=room?1:0;uFrame.value=(uFrame.value+1)%64;
    uSunV.value.copy(sunDir).transformDirection(camera.matrixWorldInverse);uSize.value.set(R.ao.width,R.ao.height);
    draw(ao,R.ao);blur.uniforms.t.value=R.ao.texture;draw(blur,R.ao2);
    let src=R.main;R.mips.forEach((m,i)=>{down.uniforms.t.value=src.texture;down.uniforms.px.value.set(1/src.width,1/src.height);down.uniforms.first.value=i?0:1;draw(down,m);src=m;});
    eye.uniforms.t.value=R.mips[4].texture;eye.uniforms.k.value=R.fresh?1:1-Math.exp(-dt*1.6);draw(eye,R.eye);R.fresh=false;
    for(let i=R.mips.length-1;i>0;i--){up.uniforms.t.value=R.mips[i].texture;up.uniforms.px.value.set(1/R.mips[i].width,1/R.mips[i].height);draw(up,R.mips[i-1]);}
    pv.copy(camera.position).addScaledVector(sunDir,1000).project(camera);const front=uSunV.value.z<-.15&&!room?Math.min(1,(-uSunV.value.z-.15)*2.5)*Math.max(0,1-Math.max(0,Math.max(Math.abs(pv.x),Math.abs(pv.y))-1)*1.4):0;uSunS.value.set(pv.x*.5+.5,pv.y*.5+.5,front);shafts.uniforms.uAsp.value=w/h;
    if(front>0||R.lit||R.lit===undefined){draw(shafts,R.sh);R.lit=front>0;}
    const f=film.uniforms;f.upDirection.value.set(0,1,0).transformDirection(camera.matrixWorldInverse);f.t.value=R.main.texture;f.tA.value=R.ao2.texture;f.tB.value=R.mips[0].texture;f.tS.value=R.sh.texture;f.tE.value=R.eye.texture;f.uFull.value.set(w,h);draw(film,null);renderer.autoClear=auto;
  }
  // The street seen from where the player stands, one side per frame, for windows and car paint.
  let cube=null,cc=null,step=-1,probe=null;const at=new THREE.Vector3(1e9,0,0),pm=new THREE.PMREMGenerator(renderer);
  function reflect(body,room,use){
    if(room)return;if(!cube){cube=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType,generateMipmaps:false});cc=new THREE.CubeCamera(.4,3000,cube);cc.coordinateSystem=renderer.coordinateSystem;cc.updateCoordinateSystem();scene.add(cc);}
    if(step<0){if(body.distanceTo(at)<14)return;at.copy(body);step=0;cc.position.copy(body);cc.position.y+=2.2;cc.updateMatrixWorld(true);}
    if(step<6){renderer.setRenderTarget(cube,step);renderer.clear();renderer.render(scene,cc.children[step]);renderer.setRenderTarget(null);step++;return;}
    const next=pm.fromCubemap(cube.texture,probe);if(next!==probe){probe=next;use(probe.texture);}step=-1;
  }
  const api={render,reflect,free,film,shiftProbe(){at.x=1e9;},drop(){free();},get R(){return R;}};return api;
}
