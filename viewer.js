import {atmosphere,weather} from './fx.js?v=f2e68338';
// «Се мій варош» — engine: sky, light, materials, streamed town, collision. The game itself is game.js.
// Axes: x east, y up, z south, in metres from the survey origin.
import * as THREE from 'three';
import {Sky} from 'three/addons/objects/Sky.js';
import {createGame} from './game.js?v=f2e68338';
import {createForest} from './forest.js?v=f2e68338';
import {createGfx,savedLevel,KEY,LEVELS} from './gfx.js?v=f2e68338';
import {slim,forget,letGo} from './lean.js?v=f2e68338';
import {makeFeet} from './feet.js?v=f2e68338';
import {REG,ALL,inside,owner,owns,away,townAt,byTown} from './world.js?v=f2e68338';
import {setTown} from './towns.js?v=f2e68338';
import * as realm from './realm.js?v=f2e68338';
import {inflate} from './inflate.js?v=f2e68338';

const params=new URLSearchParams(location.search);
// One world of several maps (world.js). `home` is the map whose axes everything is counted in now: the town whose people and shops are alive.
// When the player drives over to the next town the whole world is shifted once, so that numbers stay small and exact.
let home=byTown(window.__town);const at=(r,f)=>r.dir?`/${r.dir}${f}`:f; // deploy.mjs writes the addresses out
const off=r=>[r.at[0]-home.at[0],r.at[1]-home.at[1],r.at[2]-home.at[2]];
const touch=!!window.__touch;if(touch&&!params.has('hq'))params.set('lite','1'); // phones: shorter views, smaller shadows
const lite=params.has('lite'),later=realm.later;
const economy=lite||(!params.has('hq')&&(navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4));
// If the last game on this phone ended without saying goodbye, the browser has closed it (too little memory): start in the smallest size.
const TINY='varosh-tiny',RUN='varosh-run',mark=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k);}catch{}},marked=k=>{try{return localStorage.getItem(k);}catch{return null;}};
const fell=touch&&!!marked(RUN);if(fell){mark(TINY,'1');mark('varosh-gfx','eco');if(marked('varosh-move'))mark('varosh-hop','1');}mark('varosh-move','');const tiny=touch&&(params.has('tiny')||!!marked(TINY));window.__tiny=tiny;
if(touch){mark(RUN,'1');addEventListener('pagehide',()=>mark(RUN));addEventListener('pageshow',()=>mark(RUN,'1'));document.addEventListener('visibilitychange',()=>mark(RUN,document.hidden?'':'1'));}
let level=savedLevel(touch,params);const ultra=()=>level==='ultra';
// Sharpness: what the picture may reach (basePR), where it starts and what it never falls below. It climbs while the device has breath to spare.
let basePR=1,startPR=1,floorPR=.7,ceilPR=9,ceilT=0,goodT=0;const pickPR=()=>{const d=devicePixelRatio||1,L=ultra()?2:level==='std'?1:0,[lo,go,hi]=touch?(tiny&&!L?[.9,1.2,1.4]:[[1,1.3,1.6],[1.15,1.6,2],[1.3,1.75,2.25]][L]):economy?[[.7,.85,1],[.8,1,1],[.9,1,1.5]][L]:[[.75,.85,1],[.85,1,1.5],[1,1.5,2]][L],m=v=>touch||v>1?Math.min(v,Math.max(1,d)):v;
  basePR=m(hi);startPR=params.has('hq')||params.has('shot')?basePR:Math.min(basePR,m(go));floorPR=Math.min(startPR,m(lo));ceilPR=9;goodT=0;};pickPR();
const canvas=document.querySelector('#view'),loading=document.querySelector('#loading'),modeLabel=document.querySelector('#mode');
const renderer=new THREE.WebGLRenderer({canvas,antialias:!economy&&!params.has('fast')&&!tiny&&(touch||level!=='eco'),powerPreference:'high-performance',preserveDrawingBuffer:params.has('shot')});
if(lite)renderer.capabilities.maxTextureSize=Math.min(renderer.capabilities.maxTextureSize,tiny?1024:2048);
renderer.setPixelRatio(startPR);
renderer.setSize(innerWidth,innerHeight);
const tm=params.get('tm')||'neutral';
renderer.toneMapping={aces:THREE.ACESFilmicToneMapping,agx:THREE.AgXToneMapping,neutral:THREE.NeutralToneMapping}[tm];
renderer.toneMappingExposure=+(params.get('exp')||{aces:.92,agx:1.25,neutral:.9}[tm]);
renderer.shadowMap.enabled=!params.has('noshadow');
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),land=new THREE.Group();land.matrixAutoUpdate=false;scene.add(land); // land: the maps themselves, which stay when the game moves to another town
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.25,9000);
THREE.ShaderChunk.fog_fragment=THREE.ShaderChunk.fog_fragment.replace(new RegExp('gl_FragColor.rgb *= *mix[(] *gl_FragColor.rgb, *fogColor, *fogFactor *[)]'),'gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*mix(vec3(1.),vec3(.84,.89,.93),smoothstep(.6,1.,fogFactor)),min(fogFactor,.9))'); // the hills never go quite white
scene.fog=new THREE.FogExp2(new THREE.Color(.70,.81,.89),.0006);

// Late-afternoon sun, as in Vynohradiv.cs: Euler(38,-42,0), mirrored to three's axes.
const sunDir=new THREE.Vector3(.527,.616,.586).normalize();
// A photographed sky (Poly Haven, CC0), turned so that its sun stands where ours does.
let skyU;const skyMap=new THREE.Texture();skyMap.wrapS=THREE.RepeatWrapping;skyMap.generateMipmaps=false;skyMap.minFilter=skyMap.magFilter=THREE.LinearFilter;
{
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU={map:{value:skyMap},uHdr:{value:0},uSun:{value:sunDir}},
    vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
    fragmentShader:`uniform sampler2D map;uniform float uHdr,uStorm,uGold,uClock;uniform vec3 uSun;varying vec3 vD;void main(){vec3 d=normalize(vD);
      vec2 q=vec2(atan(d.z,d.x)*.159154943+.4672,1.-(90.-degrees(asin(clamp(d.y,.004,1.))))/180.*(2048./1056.));
      q.x+=.003*sin(uClock*.016);
      vec3 c=texture2D(map,q).rgb;
      { // a fair day: white clouds stay, grey ones give way to the blue
        float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),L=dot(c,vec3(.3,.59,.11)),grey=1.-smoothstep(.2,.5,(hi-lo)/max(hi,.01));
        vec3 blue=mix(vec3(.50,.68,.86),vec3(.13,.34,.68),pow(clamp(d.y,0.,1.),.55));c=mix(c,blue,grey*(1.-smoothstep(.55,.9,L))*.88);
      }
      float horizon=pow(1.-clamp(d.y,0.,1.),3.);
      float glow=pow(max(0.,dot(d,uSun)),5.);
      c=mix(c,c*vec3(1.,.75,.57)+vec3(.39,.17,.035)*(glow+.56*horizon),uGold);
      c=mix(c,vec3(.48,.555,.65)*(.58+.65*dot(c,vec3(.23,.66,.11)))+.12*horizon,uStorm);float l=dot(c,vec3(.3,.59,.11));c=l+(c-l)*1.25;if(uHdr>.5){ // light for the film camera: clouds near the sun really shine
        float m=max(0.,dot(d,uSun));vec3 q=pow(max(c,0.),vec3(1.75));q=mix(vec3(dot(q,vec3(.3,.59,.11))),q,1.35);q*=.86+2.2*pow(m,24.)+1.6*smoothstep(.62,1.,l);q+=mix(vec3(1.,.86,.62),vec3(1.,.55,.23),uGold)*(1.-uStorm)*(60.*smoothstep(.99985,.99993,m)+2.2*pow(m,900.));gl_FragColor=vec4(q,1.);return;}
      gl_FragColor=vec4(pow(max(c,0.),vec3(.74))*1.04,1.);}`});
  const dome=new THREE.Mesh(new THREE.SphereGeometry(8000,32,20),m);dome.frustumCulled=false;dome.renderOrder=-2;scene.add(dome);
}
const pmrem=new THREE.PMREMGenerator(renderer);let envTex;
{
  const envScene=new THREE.Scene(),envSky=new Sky();envSky.scale.setScalar(1000);
  for(const [k,v] of [['turbidity',3.2],['rayleigh',1.25],['mieCoefficient',.004],['mieDirectionalG',.82],['sunPosition',sunDir]])envSky.material.uniforms[k].value=v;
  envScene.add(envSky);
  // A warm ground plane in the environment so reflections are not lit from below by sky.
  const ground=new THREE.Mesh(new THREE.CircleGeometry(400,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x4a4a3c}));
  ground.position.y=-2;envScene.add(ground);
  envTex=pmrem.fromScene(envScene,.02).texture;scene.environment=envTex;
}
scene.environmentIntensity=+(params.get('env')||.3);
const sun=new THREE.DirectionalLight(0xfff0d8,+(params.get('sun')||4.4));
sun.castShadow=true;
sun.shadow.mapSize.setScalar(ultra()?4096:lite?1024:2048);
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:900});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias=-.00016;sun.shadow.normalBias=.035;sun.shadow.radius=2.5;
sun.shadow.autoUpdate=false;
scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight(0xcfd6df,0x8a7d66,.85);scene.add(hemi);

// ---------- Procedural surface detail, shared by every district material ----------
// Photo-scanned surfaces (Poly Haven, ambientCG, all CC0) sit in two texture arrays. The colour array holds
// "scan divided by its own mean", so the paint measured from the street photographs keeps its hue.
const scans={uCol:{value:null},uNrm:{value:null}},uUltra={value:0},uAmb={value:.2};
const GLSL_COMMON=`
uniform float uKind,uUltra,uWet,uStorm,uClock,uBeamY,uBeamPower;
uniform vec4 uBeams;
varying vec3 vWP;
uniform sampler2D uNoise;
uniform highp sampler2DArray uCol,uNrm;
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
// Value noise (r) and 3-octave fbm (g) are precomputed in a 64-cell tiling texture.
float vn(vec2 p){return texture2D(uNoise,p*(1./64.)).r;}
float fbm(vec2 p){return texture2D(uNoise,p*(1./64.)+.37).g;}
vec3 sN=vec3(0.,0.,1.),FT=vec3(1.,0.,0.),FB=vec3(0.,0.,-1.);float sR=.9;
vec3 scan(vec2 p,float layer,float size,float bump){
  vec3 q=vec3(p/size,layer),c=texture(uCol,q).rgb,n=texture(uNrm,q).rgb;
  sN=vec3((n.xy*2.-1.)*bump,1.);sR=n.b;vec3 k=4.*c*c;
  #if KIND<4||KIND==6
  if(uUltra>.5){float w=smoothstep(11.,2.5,length(vViewPosition));if(w>0.){vec3 q2=vec3(p/size*4.31+.37,layer),c2=texture(uCol,q2).rgb,n2=texture(uNrm,q2).rgb;k*=mix(vec3(1.),4.*c2*c2,w*.55);sN.xy+=(n2.xy*2.-1.)*bump*w*.7;}} // the grain of the material, seen from close by
  #endif
  return k;}
`;
const GLSL_SURFACE=params.has('plain')?'float roadFilm=0.;float rough=.8,metal=0.;vec3 room=vec3(0.);const int kind=KIND;':`
vec3 P=vWP,nv=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),N=normalize((vec4(nv,0.)*viewMatrix).xyz),an=abs(N);
float roadFilm=0.;float far=smoothstep(40.,160.,length(vViewPosition)),value=1.,rough=.88,metal=0.;vec3 tone=vec3(1.),room=vec3(0.);
const int kind=KIND;
float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11));
#ifdef USE_COLOR_ALPHA
int mat=255-int(vColor.a*255.+.5); // surface material chosen from the street photographs
#else
int mat=0;
#endif
// Texture frame. Directions are snapped to 0.9 degrees: a derivative normal multiplied by coordinates of a thousand metres would jitter.
vec2 suv=vec2(P.x,-P.z);
bool wall=an.y<.64;
if((kind==1&&an.y<.985)||wall){
  if(N.y<0.&&!wall)N=-N;
  float a=floor(atan(N.z,N.x)*64.+.5)/64.;vec2 t=vec2(sin(a),-cos(a));
  FT=vec3(t.x,0.,t.y);FB=wall?vec3(0.,1.,0.):normalize(cross(N,FT));
  suv=vec2(dot(P.xz,t),wall?P.y:P.y/sqrt(max(.02,1.-N.y*N.y)));
}
if(kind==0){ // plaster, brick, blocks, render, sheet steel, painted trim, metal fittings
  float L=0.,size=2.,bump=.8;
  if(mat==1){L=1.;size=1.4;bump=1.1;}else if(mat==2)L=3.;else if(mat==3){L=2.;size=2.4;}else if(mat==4){L=4.;size=1.6;bump=1.;}else if(mat==6){L=8.;size=2.2;bump=1.3;}
  tone=scan(suv,L,size,bump);rough=max(.5,sR);
  if(wall){
    float big=fbm(suv*vec2(.7,.6)),streak=smoothstep(.5,.95,vn(vec2(suv.x*5.,P.y*.22)))*smoothstep(.2,.8,big);
    value=(1.+.16*(big-.5))*(1.-.12*streak)*(1.-.28*exp(-max(0.,P.y+.1)*1.7)); // run-off stains, splash-back near the ground
    if(mat==2){ // cement blocks
      vec2 c=suv/vec2(.42,.21);float row=floor(c.y);c.x+=.5*mod(row,2.);vec2 fw=fwidth(c),e=abs(fract(c)-.5);float aa=1.-smoothstep(.15,.7,max(fw.x,fw.y));
      float m=max(smoothstep(.482-fw.x,.482+fw.x,e.x),smoothstep(.465-fw.y,.465+fw.y,e.y))*aa;value*=(1.+.22*(h12(vec2(floor(c.x),row))-.5)*aa)*(1.-.3*m);
    }else if(mat==3){if(wall&&lum<.2){vec3 k=diffuseColor.rgb/max(lum,.004);diffuseColor.rgb=mix(vec3(1.),k,.4)*(.15+.25*lum);} // panel render photographed in shade: weathered grey, keeping a hint of its paint
      vec2 c=suv/vec2(3.2,2.9),fw=fwidth(c),e=abs(fract(c)-.5);value*=1.-.14*max(smoothstep(.494-fw.x,.494+fw.x,e.x),smoothstep(.494-fw.y,.494+fw.y,e.y));}
    else if(mat==4){rough=.5;metal=.25;}
  }
  if(lum<.06){rough=.45;metal=.55;}
}else if(kind==1){
  if(an.y>=.985){ // flat roof: bitumen felt in strips
    tone=scan(suv,7.,3.,.8);float seam=smoothstep(.47,.5,abs(fract(P.x*.98)-.5));value=(.82+.3*fbm(P.xz*.5))*(1.-.15*seam*(1.-far));rough=.93;
  }else if(mat==1){ // corrugated asbestos slate, the grey "шифер"
    tone=scan(suv,6.,1.8,1.);value=(.88+.26*fbm(P.xz*.8))*(1.-.2*smoothstep(.485,.5,abs(fract(suv.y/1.6)-.5))*(1.-far))*(1.-.22*smoothstep(.5,.85,fbm(P.xz*.5+7.)));rough=.93;
  }else{ // clay pantiles, or the same profile pressed from painted steel
    tone=scan(suv,5.,4.,1.);value=.9+.2*fbm(P.xz*.5);rough=max(.6,sR);
    if(mat==2){tone=mix(vec3(1.),vec3(dot(tone,vec3(.333))),.45);rough=.42;metal=.3;}
    else value*=1.-.16*smoothstep(.45,.9,fbm(P.xz*.9)); // moss and soot
  }
  tone=mix(tone,vec3(1.),.25);
}else if(kind==2){
  if(mat==1){tone=scan(suv,8.,2.5,1.);value=1.08+.3*(fbm(P.xz*.5)-.5);rough=max(.45,sR*.9);} // stone setts
  else{
    tone=scan(suv,7.,4.,.9);value=1.+.2*(fbm(P.xz*1.3)-.5)-.12*smoothstep(.55,.8,fbm(P.xz*.18));
    float crack=(1.-smoothstep(.0,.006,abs(fbm(P.xz*1.7)-.5)))*smoothstep(.55,.75,vn(P.xz*.35));value*=1.-.25*crack*(1.-far);rough=max(.75,sR);
    if(uUltra>.5){float tar=1.-smoothstep(.0,.011,abs(fbm(P.xz*.23+4.)-.47));value*=1.-.42*tar*smoothstep(.5,.6,vn(P.xz*.07+9.)); // sealed cracks
      }
  }
}else if(kind==3){ // concrete pavers
  tone=mix(scan(suv,9.,2.,1.),vec3(1.),.2);value=.95+.22*(fbm(P.xz*.45)-.5);rough=max(.7,sR);
}else if(kind==4){ // window glass: dark interior, sharp reflections
  float pane=h12(floor(P.xz*.7)+floor(P.y*.33));
  value=.32+.25*pane;rough=.04;metal=.15;
  if(uUltra>.5&&wall&&far<1.){ // a room behind the pane: walls, floor, furniture, lace curtains
    vec3 vd=normalize(P-cameraPosition);vec3 In=dot(N,vd)>0.?N:-N;In=normalize(vec3(In.x,0.,In.z));vec3 q=vec3(3.1,2.8,3.8);vec2 cell=floor(suv/q.xy);vec3 p=vec3(suv-cell*q.xy,0.),dr=vec3(dot(vd,FT),vd.y,max(.04,dot(vd,In)));
    float r1=h12(cell+3.7),r2=h12(cell*1.7+11.),tx=(dr.x>0.?q.x-p.x:-p.x)/dr.x,ty=(dr.y>0.?q.y-p.y:-p.y)/dr.y,tz=q.z/dr.z,tt=min(tx,min(ty,tz));if(abs(dr.x)<1e-4)tt=min(ty,tz);vec3 hp=p+dr*tt;
    vec3 rc=mix(vec3(.62,.52,.38),vec3(.42,.52,.50),r1);if(tt==ty)rc=dr.y>0.?vec3(.75):vec3(.24,.15,.09);else if(tt==tz){float f=step(h12(vec2(floor(hp.x*1.6),r1*9.)),.55)*step(hp.y,.75+r2*.9);rc=mix(rc,vec3(.16,.10,.07),f);}
    rc*=mix(1.1,.22,clamp(hp.z/q.z,0.,1.));float side=abs(p.x/q.x-.5)*2.,lace=smoothstep(.45+.5*r2,.55+.5*r2,side)+step(.72,r1)*.8;float fold=.75+.25*sin(p.x*42.+sin(p.y*3.)*1.5);
    rc=mix(rc,vec3(.80,.77,.70)*fold,clamp(lace,0.,.85));room=rc*.34*(1.-far);diffuseColor.rgb*=mix(.25,1.,far);value=.4;
  }
}else if(kind==5){ // grass and soil
  float big=fbm(P.xz*.11),mid=fbm(P.xz*.9);
  vec3 g=scan(suv,10.,2.,1.),q=4.*pow(texture(uCol,vec3(suv.yx/2.7,11.)).rgb,vec3(2.));
  tone=mix(mix(g,q,smoothstep(.35,.65,mid)),vec3(1.),.7*far);
  diffuseColor.rgb*=mix(vec3(1.),vec3(1.22,1.12,.78),smoothstep(.45,.75,big))*mix(vec3(1.),vec3(.86,.80,.68),smoothstep(.6,.85,mid)*.6);
  value=.86+.3*vn(P.xz*.16);rough=.97;
}else if(kind==6){ // bark, posts
  tone=mix(scan(suv,12.,1.,1.),vec3(1.),.35);rough=.95;
}else if(kind==7){
#ifdef USE_MAP
  value=1.05+.45*vMapUv.y;
#endif
  rough=.7;
}else if(kind==8){ value=1.;rough=.28;metal=.25;
}else if(kind==9){ value=1.;rough=.18;metal=.92; }
#if KIND == 2 || KIND == 3
  if(uWet>.01 && an.y>.82){
    float pool=smoothstep(.57,.74,fbm(P.xz*.205+4.)+.06*vn(P.xz*2.7));
    float film=uWet*(.48+.52*pool);
    roadFilm=film;value*=1.-film*.52;
    rough=mix(rough,.048,film);
    sN.xy*=1.-film*.92;
    if(uStorm>.1 && uUltra>.5 && pool>.08 && length(vViewPosition)<26.){
      vec2 cell=P.xz*2.8;
      vec2 offset=fract(cell)-.5;
      float age=fract(uClock*1.35+h12(floor(cell)));
      float r=length(offset)-age*.49;
      sN.xy+=offset*.44*sin(r*88.)*exp(-abs(r)*19.)*(1.-age)*uStorm*pool;
    }
  }
#endif
diffuseColor.rgb*=value*tone;
`;
// Crown cards are quads of 4 vertices; derive their UVs from the vertex index (no uv buffer).
const LEAF_UV=`#include <uv_vertex>
#ifdef USE_MAP
{int q=gl_VertexID%4;vMapUv=vec2(q==1||q==2?1.:0.,q>=2?1.:0.);}
#endif`;
const noiseTex=(()=>{
  const S=256,C=64,lat=(n,seed)=>{const a=new Float32Array(n*n);let x=seed;for(let i=0;i<a.length;i++){x=(x*16807)%2147483647;a[i]=x/2147483647;}return a;};
  const value=(g,n,x,y)=>{const f=n/S,px=x*f,py=y*f,i=Math.floor(px),j=Math.floor(py);let u=px-i,v=py-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
    const at=(a,b)=>g[((b%n+n)%n)*n+((a%n+n)%n)];
    return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v;};
  const g1=lat(C,7),g2=lat(C*2,11),g3=lat(C*4,13),data=new Uint8Array(S*S*4);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    const k=(y*S+x)*4,b=value(g1,C,x,y);
    data[k]=b*255;data[k+1]=(b*.5714+value(g2,C*2,x,y)*.2857+value(g3,C*4,x,y)*.1429)*255;data[k+3]=255;
  }
  const t=new THREE.DataTexture(data,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
  return t;
})();
function districtMaterial(kind,extra={}){
  const Mat=kind===8?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial;
  const m=new Mat({side:THREE.DoubleSide,vertexColors:kind!==8,flatShading:true,...(kind===2||kind===3?{polygonOffset:true,polygonOffsetFactor:kind===2?-.4:-.8,polygonOffsetUnits:-kind}:{}),...extra});
  if(kind===8){m.clearcoat=1;m.clearcoatRoughness=.08;}
  if(kind===2||kind===3||kind===4||kind>=8){m.envMap=envTex;m.envMapIntensity=kind===4?1.6:kind<4?.82:1.1;}
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uWet:weather.wet,uStorm:weather.rain,uClock:weather.clock,uBeams:weather.beams,uBeamY:weather.beamY,uBeamPower:weather.intensity});
    s.uniforms.uKind={value:kind};s.uniforms.uUltra=uUltra;s.uniforms.uCol=scans.uCol;s.uniforms.uNrm=scans.uNrm;s.uniforms.uNoise={value:noiseTex};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vec4 wp4=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        wp4=instanceMatrix*wp4;
        #endif
        vWP=(modelMatrix*wp4).xyz;`)
      .replace('#include <uv_vertex>',LEAF_UV)
      // No normal buffer is uploaded (flat normals come from derivatives); keep shadow lookups finite.
      .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);\n#ifdef USE_TANGENT\nvec3 objectTangent=vec3(1.,0.,0.);\n#endif');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+GLSL_COMMON)
      .replace('#include <color_fragment>',`#if defined(USE_COLOR)
        diffuseColor.rgb*=KIND==8?vColor.rgb:pow(vColor.rgb,vec3(2.2)); // instance paint is already linear
        #endif
        `+GLSL_SURFACE)
      .replace('#include <opaque_fragment>',`#include <opaque_fragment>
        #if KIND == 2 || KIND == 3
          if(uUltra>.5)gl_FragColor.a=1.-.5*roadFilm;
        #endif`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=rough;')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=metal;')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        #if KIND<4||KIND==5||KIND==6
        normal=normalize(normal+(viewMatrix*vec4(FT*sN.x+FB*sN.y,0.)).xyz);
        #endif
        if(kind==7)normal=normalize(mix(normal,(viewMatrix*vec4(0,1,0,0)).xyz,.55));`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        #if KIND == 2 || KIND == 3
        if(uBeamPower>.001){
          vec2 uvB=vWP.xz-uBeams.xy;
          float dB=dot(uvB,uBeams.zw),latB=abs(dot(uvB,vec2(-uBeams.w,uBeams.z)));
          float cone=1.-smoothstep(.2,.68,abs(latB-.61)/max(.7,dB));
          float edge=smoothstep(.0,1.6,dB)*(1.-smoothstep(5.,21.,dB))*(1.-smoothstep(.4,2.,abs(vWP.y-uBeamY)));
          totalEmissiveRadiance+=vec3(1.,.87,.64)*cone*edge*uBeamPower*.47;
        }
        #endif
        if(kind==7)totalEmissiveRadiance+=diffuseColor.rgb*.12;
        #if KIND==4
        totalEmissiveRadiance+=room;
        #endif`);
  };
  m.defines={KIND:kind};
  m.customProgramCacheKey=()=>'district'+kind;
  return m;
}

// Sprays of scanned leaves for the crown cards; the picture arrives in loadScans().
const cardMap=()=>Object.assign(new THREE.Texture(),{colorSpace:THREE.SRGBColorSpace,anisotropy:4,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
const leaves=cardMap(),tuftMap=cardMap();
let sharp=false;
async function loadScans(hd=ultra()&&!economy){
  const [col,nrm,leaf,tuft,skyImg]=await Promise.all([hd?'col_hd':'col',hd?'nrm_hd':'nrm','leaves','tuft',hd?'sky_hd':lite?'sky_s':'sky'].map(n=>image('./scan/'+n+'.webp')));sharp=hd;
  const array=img=>{
    const S=hd?(touch?512:1024):touch?256:512,n=Math.round(img.naturalHeight/img.naturalWidth),c=document.createElement('canvas');c.width=S;c.height=S;const g=c.getContext('2d',{willReadFrequently:true}),D=new Uint8Array(S*S*4*n);
    for(let i=0;i<n;i++){g.save();g.translate(0,S);g.scale(1,-1);g.drawImage(img,0,i*img.naturalWidth,img.naturalWidth,img.naturalWidth,0,0,S,S);g.restore();D.set(g.getImageData(0,0,S,S).data,i*S*S*4);} // first row = bottom, as v grows upwards
    const t=new THREE.DataArrayTexture(D,S,S,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=hd?12:tiny?2:lite?4:6;t.needsUpdate=true;if(lite)t.onUpdate=()=>{t.onUpdate=null;t.image.data=null;};return t;};
  scans.uCol.value?.dispose();scans.uNrm.value?.dispose();skyMap.dispose();scans.uCol.value=array(col);scans.uNrm.value=array(nrm);
  leaves.image=leaf;leaves.needsUpdate=true;tuftMap.image=tuft;tuftMap.needsUpdate=true;skyMap.image=skyImg;skyMap.needsUpdate=true;
}
const materials=Array.from({length:8},(_,k)=>districtMaterial(k,k===7?{map:leaves,alphaTest:.31,alphaToCoverage:true}:{}));

// ---------- Blocks of the parked-car models ----------
function blocks(buf){
  const dv=new DataView(buf),list=[];
  for(let pos=0;pos<buf.byteLength;){
    const kind=dv.getInt32(pos+8,true),n=dv.getInt32(pos+12,true);
    list.push({kind,n,offset:pos+16});pos+=16+n*16;
  }
  return list;
}
function geometryFrom(buf,b){
  const pos=new Float32Array(b.n*3),col=new Uint8Array(b.n*3),f=new Float32Array(buf,b.offset,b.n*4),u=new Uint8Array(buf,b.offset,b.n*16);
  for(let j=0;j<b.n;j++){
    pos[j*3]=f[j*4];pos[j*3+1]=f[j*4+1];pos[j*3+2]=-f[j*4+2];
    col[j*3]=u[j*16+12];col[j*3+1]=u[j*16+13];col[j*3+2]=u[j*16+14];
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3,true));
  g.computeBoundingSphere();return g;
}

// ---------- Collision: wall segments in a packed grid (see citytools/web_pack.py) ----------
let forest=null;const dynamicWalls=[];
function readWalls(buf){
  const h=new DataView(buf),cell=h.getFloat32(4,true),[x0,z0,nx,nz,n,refs]=new Int32Array(buf,8,6);let o=32;
  if(h.getInt32(0,true)!==0x4C4C4157)throw new Error('TownWalls.bin is from an older build: run citytools/web_pack.py');
  const start=new Uint32Array(buf,o,nx*nz+1);o+=start.byteLength;const ref=new Uint32Array(buf,o,refs);o+=ref.byteLength;
  return {cell,x0,z0,nx,nz,start,ref,seg:new Float32Array(buf,o,n*5)};
}
// Calls f(x1,z1,x2,z2,top) for the segments in the cells touching a box.
function eachWall(ax,az,bx,bz,f){
  const own=E.room?.walls;if(own){for(const s of own)if(Math.min(s[0],s[2])<=bx&&Math.max(s[0],s[2])>=ax&&Math.min(s[1],s[3])<=bz&&Math.max(s[1],s[3])>=az)f(s[0],s[1],s[2],s[3],s[4]);return;}
  for(const r of open){if(!r.walls)continue;const {cell,x0,z0,nx,nz,start,ref,seg}=r.walls,[ox,oy,oz]=r.off;
    const i0=Math.max(0,Math.floor((ax-ox)/cell)-x0),i1=Math.min(nx-1,Math.floor((bx-ox)/cell)-x0),j0=Math.max(0,Math.floor((az-oz)/cell)-z0),j1=Math.min(nz-1,Math.floor((bz-oz)/cell)-z0);
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const c=i*nz+j;
      for(let k=start[c];k<start[c+1];k++){const s=ref[k]*5,x=seg[s]+ox,z=seg[s+1]+oz;if(open.length>1&&!mine(r,x,z))continue;f(x,z,seg[s+2]+ox,seg[s+3]+oz,seg[s+4]+oy);}}}
  forest?.walls(ax,az,bx,bz,f);
  for(const w of E.wallSets)if(w.x0<=bx&&w.x1>=ax&&w.z0<=bz&&w.z1>=az)for(const s of w.list)if(Math.min(s[0],s[2])<=bx&&Math.max(s[0],s[2])>=ax&&Math.min(s[1],s[3])<=bz&&Math.max(s[1],s[3])>=az)f(s[0],s[1],s[2],s[3],s[4]);
  for(const s of dynamicWalls)if(Math.min(s[0],s[2])<=bx&&Math.max(s[0],s[2])>=ax&&Math.min(s[1],s[3])<=bz&&Math.max(s[1],s[3])>=az)f(s[0],s[1],s[2],s[3],s[4]);
}
// Pushes a circle out of the walls that are taller than its feet. Returns how far it was pushed.
function collide(pos,r){
  let pushed=0;const feet=pos.y+.45;
  for(let it=0;it<2;it++)eachWall(pos.x-r,pos.z-r,pos.x+r,pos.z+r,(x1,z1,x2,z2,top)=>{
    if(top<feet)return;
    const dx=x2-x1,dz=z2-z1,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((pos.x-x1)*dx+(pos.z-z1)*dz)/l)):0;
    const qx=pos.x-(x1+dx*t),qz=pos.z-(z1+dz*t),d=Math.hypot(qx,qz);
    if(d<r&&d>1e-5){pos.x+=qx/d*(r-d);pos.z+=qz/d*(r-d);pushed+=r-d;}
  });
  const X=pos.x+home.at[0],Z=pos.z+home.at[2];if(!owner(X,Z)){const q=inside(X,Z);pos.x+=q[0]-X;pos.z+=q[1]-Z;pushed+=1;} // the end of the drawn world
  return pushed;
}
// First wall crossed between two points (0..1), only walls reaching height y.
function wallHit(x1,z1,x2,z2,y1,y2){
  let best=1;const rx=x2-x1,rz=z2-z1;
  eachWall(Math.min(x1,x2),Math.min(z1,z2),Math.max(x1,x2),Math.max(z1,z2),(a,b,c,d,top)=>{
    const sx=c-a,sz=d-b,den=rx*sz-rz*sx;if(Math.abs(den)<1e-9)return;
    const t=((a-x1)*sz-(b-z1)*sx)/den,u=((a-x1)*rz-(b-z1)*rx)/den;
    if(t>0&&t<best&&u>=0&&u<=1&&top>y1+(y2-y1)*t)best=t;
  });
  return best;
}
// Walking height from the same DEM and blend as citytools/build.py ground(): level core, hills beyond.
// Every open map has its own terrain; which one counts at a point is told by world.js.
const open=[];home.off=[0,0,0];
const mine=(r,x,z)=>owner(x+home.at[0],z+home.at[2])===r;
function regionAt(x,z){if(open.length<2)return open[0];const o=owner(x+home.at[0],z+home.at[2]);return o&&open.includes(o)?o:open[0];}
function demSample(dem,x,z){
  const {north,south,east,west,rows,columns,elevation}=dem;
  let a=(north-48.14+z/111320)/(north-south)*(rows-1),b=(23.034+x/74300-west)/(east-west)*(columns-1);
  a=Math.max(0,Math.min(rows-1,a));b=Math.max(0,Math.min(columns-1,b));
  const i=Math.min(rows-2,Math.floor(a)),j=Math.min(columns-2,Math.floor(b)),u=a-i,v=b-j,E=(r,c)=>elevation[r*columns+c];
  return (E(i,j)*(1-v)+E(i,j+1)*v)*(1-u)+(E(i+1,j)*(1-v)+E(i+1,j+1)*v)*u;
}
// The ground is a mesh of 25 m squares cut along one diagonal (build.py): people must stand on that mesh, not on the smooth model.
const GX=-4000,GZ=-5600,GN=400;
function corner(r,i,j){
  i=i<0?0:i>=GN?GN-1:i;j=j<0?0:j>=GN?GN-1:j;const k=i*GN+j;let h=r.grid[k];if(h===h)return h;const x=GX+i*25,z=GZ+j*25;
  const w=r.dir?1:Math.min(1,Math.max(0,Math.max(Math.abs(x+500)-1100,Math.abs(z+300)-650)/300));return r.grid[k]=w?(demSample(r.dem,x,z)-r.ref)*w:0;
}
// Ground of one map in its own axes.
function groundIn(r,x,z){
  const a=(x-GX)/25,b=(z-GZ)/25,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,A=corner(r,i,j),C=corner(r,i+1,j+1);
  if(u>=v){const B=corner(r,i+1,j);return .12+A+u*(B-A)+v*(C-B);}const D=corner(r,i,j+1);return .12+A+v*(D-A)+u*(C-D);
}
function groundAt(x,z){const r=regionAt(x,z);if(!r?.dem)return .12;const o=r.off;return groundIn(r,x-o[0],z-o[2])+o[1];}

// Under the hero's feet: the floor of the room when indoors.
function floorAt(x,z){const R=E.room;if(R&&x>R.x0-.3&&x<R.x1+.3&&z>R.z0-.3&&z<R.z1+.3)return R.floor?R.floor(x,z,body.y):R.y;return groundAt(x,z);}

// The surface people see under their shoes: ground plus whatever is paved over it.
const feet=makeFeet({groundAt,lite}),surfaceY=(x,z)=>groundAt(x,z)-.12+feet.over(x,z);

// ---------- Streamed town ----------
const tiles3d=[];
const leafDepth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leaves,alphaTest:.31,side:THREE.DoubleSide});
leafDepth.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',LEAF_UV);};
let queue=[],inflight=0,loadedTiles=0,drawBoost=lite?.65:1,high=false;const topBoost=()=>economy?.65:ultra()?1.55:level==='eco'?.65:lite?.65:1;const arrived=[];
const body=new THREE.Vector3();
// A broken connection can end a piece early; a short piece is asked for again instead of being drawn.
// The town on the server is newer than this page: take the new page (at most once a minute).
const fresh=()=>{try{if(Date.now()-(+sessionStorage.fresh||0)<60000)return;sessionStorage.fresh=Date.now();}catch{return;}fetch(location.href,{cache:'reload'}).catch(()=>{}).then(()=>location.reload());};
const PART=25165824,raw=async(R,a,b,opt)=>{const L=[];for(let p=Math.floor(a/PART);p*PART<b;p++){const s=Math.max(a,p*PART)-p*PART,e=Math.min(b,(p+1)*PART)-p*PART;L.push(fetch(({'':'./town/my6d6q3c-',irshava:'./irshava/town/my4fd4kz-',kopani:'./kopani/town/my49niin-',khust:'./khust/town/my4h00vj-',mizh:'./mizh/town/my3mr81z-',pidvyn:'./pidvyn/town/my6dkiiy-'})[R.dir]+p+'.bin',{headers:{Range:`bytes=${s}-${e-1}`},...opt}).then(async r=>{if(r.status===404)fresh();if(!r.ok)throw new Error('range '+r.status);const q=await r.arrayBuffer();return r.status===206?q:q.slice(s,e);}));}const q=await Promise.all(L);if(q.length===1)return q[0];const u=new Uint8Array(b-a);let o=0;for(const x of q){u.set(new Uint8Array(x),o);o+=x.byteLength;}return u.buffer;};
const range=async(r,a,b,n=3)=>{for(;;)try{const buf=await raw(r,a,b,{...(n<3?{cache:'reload'}:{}),...(AbortSignal.timeout?{signal:AbortSignal.timeout(20000+(b-a)/40)}:{})});if(buf.byteLength!==b-a)throw new Error(`range ${buf.byteLength} of ${b-a}`);return buf;}catch(e){if(--n<=0)throw e;await new Promise(r=>later(r,400));}};
const DETAIL=new Set([0,1,4,6,7]);
// How far each kind of tile is drawn / kept in memory. Layer 1 (sills, frames) only matters close by.
// Small detailed things (stalls, shelves, statues) are left out where they would be a few pixels high.
const FAR={list:[],scan:0,age:0,c:new THREE.Vector3()};
function farCull(dt){
  if((FAR.scan-=dt)<0){FAR.scan=4;if(lite)letGo(scene,renderer);FAR.list=[];scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry.attributes.position||Array.isArray(o.material)||!o.material.isMeshStandardMaterial&&!o.material.isMeshLambertMaterial||o.material.transparent||o.material.emissiveIntensity>1)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const r=g.boundingSphere.radius;if(r>0&&r<150)FAR.list.push(o);});}
  if((FAR.age-=dt)>0)return;FAR.age=.4;const p=camera.position;
  for(const o of FAR.list){const s=o.geometry.boundingSphere;if(!s)continue;const m=o.matrixWorld,d=FAR.c.copy(s.center).applyMatrix4(m).distanceTo(p),r=s.radius*m.getMaxScaleOnAxis(),R=(lite?90:150)+r*(lite?9:14),off=o.layers.mask===2;if(off?d<R:d>R*1.06)o.layers.set(off?0:1);}
}
const drawDist=t=>t.layer?(high?170:130)*drawBoost:t.kind===5?1e9:DETAIL.has(t.kind)?(high?1200:450)*drawBoost:(high?2500:ultra()?2400:1300);
const loadRadius=t=>t.layer?(ultra()?280:210):t.kind===5?6000:DETAIL.has(t.kind)?(high?1300:ultra()?860:560)*(lite&&!ultra()?(tiny?.45:.6):1):lite?(tiny?700:1000):ultra()?2600:1800;
// Far.bin (citytools/far.py): plain walls of every house, shown wherever the detailed tile is not drawn. It arrives in one piece, so no roof hangs in the air.
const farTiles=[];
function loadFar(R,buf){
  const dv=new DataView(buf),n=dv.getInt32(4,true);let o=8;const I=()=>{o+=4;return dv.getInt32(o-4,true);},F=()=>{o+=4;return dv.getFloat32(o-4,true);};if(dv.getInt32(0,true)!==0x31524146)return;
  for(let k=0;k<n;k++){const x=F(),y=F(),z=F(),s=F(),r=F(),v=I(),ni=I(),nc=I(),cells=[];for(let c=0;c<nc;c++){const a=I(),b=I(),L=[];for(let q=I();q>0;q--)L.push(R.tiles[I()]);cells.push({a,b,L,on:true});}
    const src=new Int16Array(buf.slice(o,o+v*12)),by=new Uint8Array(src.buffer),pos=new Int16Array(v*4),tone=new Uint8Array(v*4);o+=v*12;for(let i=0;i<v;i++)for(let j=0;j<4;j++){pos[i*4+j]=src[i*6+j];tone[i*4+j]=by[i*12+8+j];}
    const wide=v>65535,T=wide?Uint32Array:Uint16Array,ix=new T(buf.slice(o,o+ni*(wide?4:2)));o+=Math.ceil(ni*(wide?4:2)/4)*4;const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(pos,4),3,0));g.setAttribute('color',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(tone,4),4,0,true));if(lite){forget(g.attributes.position);forget(g.attributes.color);}
    g.setIndex(new THREE.BufferAttribute(ix.slice(),1).setUsage(THREE.DynamicDrawUsage));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),r/s);const m=new THREE.Mesh(g,materials[0]);const [ox,oy,oz]=R.off,all=owned(R,x,z,r);if(all<2)for(const c of cells){let sx=0,sz=0,q=0;for(let i=c.a;i<c.a+c.b;i+=3){sx+=pos[ix[i]*4];sz+=pos[ix[i]*4+2];q++;}if(q&&!owns(R,sx/q*s+x+R.at[0],sz/q*s+z+R.at[2]))c.gone=1;} // the neighbour map draws these houses
    m.position.set(x+ox,y+oy,z+oz);m.scale.setScalar(s);m.matrixAutoUpdate=false;m.updateMatrix();m.matrixWorld.copy(m.matrix);m.matrixWorldAutoUpdate=false;m.receiveShadow=true;m.userData.far=true;
    land.add(m);farTiles.push({R,m,ix,cells,x:x+ox,y:y+oy,z:z+oz,r});}
  cullFar();
}
function cullFar(){
  const R=drawDist({kind:1});for(const t of farTiles){
    if(!(t.m.visible=!E.room?.hide&&gap(t,camera.position)<R))continue;let ch=!t.set;for(const c of t.cells){const on=!c.gone&&(!c.L.length||!c.L.every(q=>q.mesh?.visible));if(on!==c.on){c.on=on;ch=true;}}
    if(!ch)continue;t.set=1;const A=t.m.geometry.index.array;let n=0;for(const c of t.cells)if(c.on){A.set(t.ix.subarray(c.a,c.a+c.b),n);n+=c.b;}t.m.geometry.index.needsUpdate=true;t.m.geometry.setDrawRange(0,n);}
}
function gap(t,p){const dx=t.x-p.x,dy=t.y-p.y,dz=t.z-p.z;return Math.sqrt(dx*dx+dy*dy+dz*dz)-t.r;}
function cull(){
  for(const m of tiles3d){
    const t=m.userData.tile,d=gap(t,camera.position);m.visible=!E.room?.hide&&d<drawDist(t);
    // Far crowns draw a share of their (shuffled) leaf cards; nobody can count leaves at 200 m.
    if(t.kind===7&&m.visible){const s=d<70?1:d<160?.7:d<320?.45:.3;m.geometry.setDrawRange(0,Math.ceil(t.di/6*s)*6);}
  }
  cullFar();
}
function addTile(t,buf){
  if(!open.includes(t.R))return; // that map has been closed meanwhile
  // citytools/squeeze.py: differences from the number before, low bytes and high bytes apart
  const g=new THREE.BufferGeometry(),n=t.v,pos=new Int16Array(n*4),tone=new Uint8Array(n*4);
  for(let k=0;k<3;k++)for(let i=0,s=0,o=k*2*n;i<n;i++){s+=buf[o+i]|buf[o+n+i]<<8;pos[i*4+k]=s;}
  for(let k=0;k<4;k++)for(let i=0,s=0,o=(6+k)*n;i<n;i++){s+=buf[o+i];tone[i*4+k]=s;}
  g.setAttribute('position',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(pos,4),3,0));
  g.setAttribute('color',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(tone,4),4,0,true));
  let ix=new (t.ib===2?Uint16Array:Uint32Array)(t.i);for(let i=0,s=0,o=10*n,m=t.i;i<m;i++){const z=buf[o+i]|buf[o+m+i]<<8|buf[o+2*m+i]<<16;s+=z&1?-(z+1>>1):z>>1;ix[i]=s;}if(t.part)ix=seam(t,pos,ix);t.di=ix.length;
  g.setIndex(new THREE.BufferAttribute(ix,1));
  feet.tile(t,pos,g.index.array);
  if(lite&&(t.kind>1||t.layer)){forget(g.attributes.position);forget(g.attributes.color);forget(g.index);} // walls and roofs stay: the player lands on them
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),t.r/t.s);
  const m=new THREE.Mesh(g,materials[t.kind]);
  m.position.set(t.x,t.y,t.z);m.scale.setScalar(t.s);m.matrixAutoUpdate=false;m.updateMatrix();m.matrixWorld.copy(m.matrix);m.matrixWorldAutoUpdate=false;
  m.castShadow=DETAIL.has(t.kind)&&!t.layer;m.receiveShadow=true;m.userData.tile=t;
  if(t.kind===7)m.customDepthMaterial=leafDepth;
  land.add(m);tiles3d.push(m);t.mesh=m;t.done=true;loadedTiles++;
  m.visible=!E.room?.hide&&gap(t,camera.position)<drawDist(t);
  if(m.castShadow&&gap(t,sun.target.position)<shadowExt)shadowDirty=true;
}
// How much of a circle (in the axes of its own map) belongs to the map: 0 nothing, 1 a part, 2 all of it.
function owned(R,x,z,r){let n=0;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(owner(x+R.at[0]+i*r/2,z+R.at[2]+j*r/2)===R)n++;return n===25?2:n?1:0;}
// At the seam of two maps each keeps its own side; the bare ground overlaps by half a square so that no gap opens.
function seam(t,pos,ix){const R=t.R,step=t.kind===7?6:3,out=[],mg=t.kind===5?14:t.kind===2||t.kind===3?3:0,wx=t.x-R.off[0]+R.at[0],wz=t.z-R.off[2]+R.at[2];
  for(let i=0;i+step<=ix.length;i+=step){const a=ix[i]*4,b=ix[i+1]*4,c=ix[i+2]*4,x=(pos[a]+pos[b]+pos[c])/3*t.s+wx,z=(pos[a+2]+pos[b+2]+pos[c+2])/3*t.s+wz;if(owns(R,x,z,mg))for(let k=0;k<step;k++)out.push(ix[i+k]);}
  return ix.constructor.from(out);}
// Where the player will be in two seconds: a flying hero needs the houses in front first.
const ahead={x:0,z:0},lead=new THREE.Vector3(),was=new THREE.Vector3();let wasT=0;
function look2(){const n=performance.now(),d=(n-wasT)/1000;if(d<.4)return;const vx=(body.x-was.x)/d,vz=(body.z-was.z)/d,v=Math.hypot(vx,vz),k=v>90||v<2?0:2.2;ahead.x=vx*k;ahead.z=vz*k;was.copy(body);wasT=n;lead.set(body.x+ahead.x,body.y,body.z+ahead.z);}
function pump(){
  look2();
  // Always fetch the tile closest to where the player is now (they may have teleported).
  while(inflight<(running?9:20)&&queue.length){
    let best=-1,bd=Infinity;
    for(let i=0;i<queue.length;i++){
      const t=queue[i],d=gap(t,body);if(d>loadRadius(t))continue;
      const score=(ahead.x||ahead.z?Math.min(d,gap(t,lead)+15):d)+(t.kind===5?-600:t.layer?60:t.kind===7?25:0);if(score<bd){bd=score;best=i;}
    }
    if(best<0)break;
    const t=queue[best],run=[t];let bytes=t.b;queue[best]=queue[queue.length-1];queue.pop();inflight++;
    // Neighbours lie side by side in the file: one request brings several, which matters on a phone network.
    for(const s of [1,-1])for(let k=t.n+s;run.length<12;k+=s){const q=t.R.tiles[k];if(!q||q.dead||q.done||q.kind!==t.kind||bytes+q.b>4e5||gap(q,body)>Math.min(loadRadius(q),bd+150))break;const at=queue.indexOf(q);if(at<0)break;queue[at]=queue[queue.length-1];queue.pop();bytes+=q.b;s>0?run.push(q):run.unshift(q);}
    range(t.R,run[0].o,run[0].o+bytes).then(buf=>Promise.all(run.map(q=>inflate(new Uint8Array(buf,q.o-run[0].o,q.b),q.v*10+q.i*3)))).then(L=>run.forEach((q,i)=>arrived.push([q,L[i]])))
      .catch(e=>{t.tries=(t.tries||0)+1;later(()=>{if(open.includes(t.R))queue.push(...run);pump();},Math.min(8000,500*2**t.tries));if(t.tries===4)console.error('tile',e);})
      .finally(()=>{inflight--;pump();});
  }
}
// Uploading geometry to the GPU is spread over frames, about 1.5 MB each, so streaming never stutters.
function upload(limit=1.5e6){let sum=0;while(arrived.length&&sum<limit){const [t,buf]=arrived.shift();sum+=t.v*12+t.i*t.ib;addTile(t,buf);}}
function evictFar(){
  for(let i=tiles3d.length-1;i>=0;i--){
    const m=tiles3d[i],t=m.userData.tile;if(gap(t,body)<loadRadius(t)*(lite?1.2:1.6)+40)continue;
    feet.drop(t);land.remove(m);m.geometry.dispose();tiles3d[i]=tiles3d[tiles3d.length-1];tiles3d.pop();t.mesh=null;t.done=false;loadedTiles--;queue.push(t);
  }
}
const pendingNear=r=>{let n=inflight+arrived.length;for(const t of queue){const g=gap(t,body);if(g<(r||1e9)&&g<loadRadius(t))n++;}return n;},START=lite?105:150;
const nearLoaded=()=>open.length&&open.every(r=>r.tiles.every(t=>t.done||gap(t,body)>(t.layer?lite?28:40:START)));
// Highest roof below a height at a point: lets the player land and walk on roofs.
function roofAt(x,z,y){
  let best=-1e9;
  for(const m of tiles3d){
    const t=m.userData.tile;if((t.kind!==1&&t.kind!==0)||t.layer||Math.hypot(x-t.x,z-t.z)>t.r)continue;
    const p=m.geometry.attributes.position.data.array,ix=m.geometry.index.array,px=(x-t.x)/t.s,pz=(z-t.z)/t.s;
    for(let i=0;i<ix.length;i+=3){
      const a=ix[i]*4,b=ix[i+1]*4,c=ix[i+2]*4,ax=p[a],bx=p[b],cx=p[c];
      if((ax<px&&bx<px&&cx<px)||(ax>px&&bx>px&&cx>px))continue;
      const az=p[a+2],bz=p[b+2],cz=p[c+2];if((az<pz&&bz<pz&&cz<pz)||(az>pz&&bz>pz&&cz>pz))continue;
      const den=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(den)<1)continue;
      const u=((bz-cz)*(px-cx)+(cx-bx)*(pz-cz))/den,v=((cz-az)*(px-cx)+(ax-cx)*(pz-cz))/den;
      if(u<0||v<0||u+v>1)continue;
      const h=(u*p[a+1]+v*p[b+1]+(1-u-v)*p[c+1])*t.s+t.y;if(h>best&&h<=y+.6)best=h;
    }
  }
  for(const f of E.canopies||[]){const h=f(x,z);if(h>best&&h<=y+.6)best=h;} // open roofs added by the game
  return best;
}
// What the ground is at a point, from the town map: 'road', 'house', 'path', 'green'.
const SURFACE=['green','road','house','path'];
const spot=(surf,px,py)=>{const i=py*surf.W+px,b=surf.d[i>>1];return i&1?b>>4:b&15;};
function readSurface(buf){const [W,H]=new Int32Array(buf,0,2),q=new Uint8Array(buf,8),d=new Uint8Array((W*H+1)>>1);let o=0;for(let i=0;i<q.length;i+=2){if(q[i])d.fill(q[i],o,o+q[i+1]);o+=q[i+1];}return {W,H,d};} // see citytools/surf.py
const surfBits=(x,z)=>{const r=regionAt(x,z),S=r?.surf;if(!S)return -1;const I=r.info,px=Math.floor((x-r.off[0]-I.x0)*I.scale),py=Math.floor((z-r.off[2]-I.z0)*I.scale);return px<0||py<0||px>=S.W||py>=S.H?-1:spot(S,px,py);};
function surfaceAt(x,z){const b=surfBits(x,z);return b<0?'green':SURFACE[b&3];}
// Nearest open spot: never inside a building (used by teleports, spawns and the R key).
function freeSpot(x,z,ok=s=>s!=='house',reach=90){
  for(let d=0;d<=reach;d+=1.5)for(let a=0,n=Math.max(1,Math.ceil(d*2));a<n;a++){
    const qx=x+Math.cos(a/n*6.283)*d,qz=z+Math.sin(a/n*6.283)*d;
    if(!ok(surfaceAt(qx,qz)))continue;
    if([[2.2,0],[-2.2,0],[0,2.2],[0,-2.2]].some(([i,j])=>surfaceAt(qx+i,qz+j)==='house'))continue;
    let clear=true;const y=groundAt(qx,qz)+.45;
    eachWall(qx-.6,qz-.6,qx+.6,qz+.6,(x1,z1,x2,z2,top)=>{if(!clear||top<y)return;const dx=x2-x1,dz=z2-z1,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((qx-x1)*dx+(qz-z1)*dz)/l)):0;if(Math.hypot(qx-x1-dx*t,qz-z1-dz*t)<.6)clear=false;});
    if(clear)return [qx,qz];
  }
  return [x,z];
}
const image=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error(src));i.src=src;});
const get=(u,kind)=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r[kind]();});
// ---------- Maps come and go with the player ----------
async function openRegion(r){
  if(r.loading)return r.loading;return r.loading=(async()=>{
    const head=new DataView(await range(r,0,8));if(head.getInt32(0,true)!==0x33564E56)throw new Error('Town.web is not squeezed: run citytools/squeeze.py');const count=head.getInt32(4,true);
    const [tab,wallBuf,treeBuf,dem,info,ground]=await Promise.all([range(r,8,8+count*48),get(({'':'./TownWalls.bin?v=1f6de5f0',irshava:'./irshava/TownWalls.bin?v=9274247a',kopani:'./kopani/TownWalls.bin?v=26cc591c',khust:'./khust/TownWalls.bin?v=5e3257fb',mizh:'./mizh/TownWalls.bin?v=a96e8e88',pidvyn:'./pidvyn/TownWalls.bin?v=5c4ffdbc'})[r.dir],'arrayBuffer'),get(({'':'./Trees.bin?v=e8d1736f',irshava:'./irshava/Trees.bin?v=c9427be2',kopani:'./kopani/Trees.bin?v=042778a3',khust:'./khust/Trees.bin?v=794a8cfd',mizh:'./mizh/Trees.bin?v=f611ef13',pidvyn:'./pidvyn/Trees.bin?v=16bcb26f'})[r.dir],'arrayBuffer'),get(({'':'./elevation.json?v=cca52d5a',irshava:'./irshava/elevation.json?v=b030564b',kopani:'./kopani/elevation.json?v=257778d7',khust:'./khust/elevation.json?v=d672b8ea',mizh:'./mizh/elevation.json?v=93d2395b',pidvyn:'./pidvyn/elevation.json?v=95e7b699'})[r.dir],'json'),get(({'':'./map.json?v=507d6115',irshava:'./irshava/map.json?v=507d6115',kopani:'./kopani/map.json?v=507d6115',khust:'./khust/map.json?v=507d6115',mizh:'./mizh/map.json?v=507d6115',pidvyn:'./pidvyn/map.json?v=507d6115'})[r.dir],'json'),get(({'':'./surf.bin?v=94ccddff',irshava:'./irshava/surf.bin?v=d51976ea',kopani:'./kopani/surf.bin?v=de0c5a2c',khust:'./khust/surf.bin?v=4ac786e4',mizh:'./mizh/surf.bin?v=92553233',pidvyn:'./pidvyn/surf.bin?v=648231af'})[r.dir],'arrayBuffer')]);
    dem.elevation=Float32Array.from(dem.elevation);Object.assign(r,{dem,info,ref:demSample(dem,0,0),grid:new Float32Array(GN*GN).fill(NaN),walls:readWalls(wallBuf),surf:readSurface(ground),tiles:[],off:off(r)});
    const dv=new DataView(tab),[ox,oy,oz]=r.off,fresh=[];
    for(let i=0;i<count;i++){const h=i*48,I=k=>dv.getInt32(h+k*4,true),F=k=>dv.getFloat32(h+k*4,true),t={R:r,n:i,kind:I(0),layer:I(1),v:I(2),i:I(3),x:F(4),y:F(5),z:F(6),r:F(7),s:F(8),o:I(9),b:I(10),ib:I(11)};
      const own=owned(r,t.x,t.z,t.r);if(!own)t.dead=t.done=true;else if(own<2)t.part=true;t.x+=ox;t.y+=oy;t.z+=oz;r.tiles.push(t);if(own)fresh.push(t);}
    r.trees=forest.field(r.off,(x,z)=>groundIn(r,x,z),(x,z)=>owner(x+r.at[0],z+r.at[2])===r);r.treeBuf=treeBuf;open.push(r);r.trees.load(treeBuf);r.fresh=fresh;return r;})().catch(e=>{r.loading=null;throw e;});
}
const extras=r=>{get(({'':'./Canopy.bin?v=f3b996e8',irshava:'./irshava/Canopy.bin?v=1d81f3c9',kopani:'./kopani/Canopy.bin?v=17ef0d31',khust:'./khust/Canopy.bin?v=822baa3a',mizh:'./mizh/Canopy.bin?v=e76af68c',pidvyn:'./pidvyn/Canopy.bin?v=0710a33a'})[r.dir],'arrayBuffer').then(b=>open.includes(r)&&r.trees.canopy(b)).catch(()=>{});return get(({'':'./Crowns.bin?v=487db2d9',irshava:'./irshava/Crowns.bin?v=b2b0d82d',kopani:'./kopani/Crowns.bin?v=6998cf8b',khust:'./khust/Crowns.bin?v=01eb0a65',mizh:'./mizh/Crowns.bin?v=c9bd3a07',pidvyn:'./pidvyn/Crowns.bin?v=bdf54246'})[r.dir],'arrayBuffer').catch(()=>null);};
function farOf(r,n=0){return get(({'':'./Far.bin?v=132da8a9',irshava:'./irshava/Far.bin?v=c1ab4a38',kopani:'./kopani/Far.bin?v=636f635a',khust:'./khust/Far.bin?v=c4f95020',mizh:'./mizh/Far.bin?v=4724464b',pidvyn:'./pidvyn/Far.bin?v=e058fa56'})[r.dir],'arrayBuffer').then(b=>{if(open.includes(r))loadFar(r,b);}).catch(e=>{if(n<5)later(()=>farOf(r,n+1),2000*(n+1));else console.warn('far',e);});}
function closeRegion(r){
  const i=open.indexOf(r);if(i<0||r===home)return;open.splice(i,1);queue=queue.filter(t=>t.R!==r);
  for(let k=tiles3d.length-1;k>=0;k--){const m=tiles3d[k],t=m.userData.tile;if(t.R!==r)continue;feet.drop(t);land.remove(m);m.geometry.dispose();tiles3d.splice(k,1);loadedTiles--;}
  for(let k=farTiles.length-1;k>=0;k--)if(farTiles[k].R===r){land.remove(farTiles[k].m);farTiles[k].m.geometry.dispose();farTiles.splice(k,1);}
  r.trees.drop();for(const k of ['dem','info','grid','walls','surf','tiles','trees','treeBuf','fresh','assets','loading'])r[k]=null;
}
// What the game of a town needs besides the map itself.
function townAssets(r){return r.assets??=Promise.all([get(({'':'./Parking.json?v=6bf89f6c',irshava:'./irshava/Parking.json?v=d5b76ef1',kopani:'./kopani/Parking.json?v=6148640d',khust:'./khust/Parking.json?v=2b6dc8c3',mizh:'./mizh/Parking.json?v=c522712a',pidvyn:'./pidvyn/Parking.json?v=294361b7'})[r.dir],'json'),fetch(({'':'./game.json?v=1f3f4069',irshava:'./irshava/game.json?v=d295dfce',kopani:'./kopani/game.json?v=21578406',khust:'./khust/game.json?v=4394fd8b',mizh:'./mizh/game.json?v=d5c43f88',pidvyn:'./pidvyn/game.json?v=efaabc39'})[r.dir]).then(q=>q.text()),lite?image(({'':'./map_s.webp?v=865fb3a4',irshava:'./irshava/map_s.webp?v=aa9ea883',kopani:'./kopani/map_s.webp?v=b94e2498',khust:'./khust/map_s.webp?v=80a6c229',mizh:'./mizh/map_s.webp?v=8783608e',pidvyn:'./pidvyn/map_s.webp?v=d157d5cd'})[r.dir]):image(({'':'./map.png?v=b4691d85',irshava:'./irshava/map.png?v=7e5008dd',kopani:'./kopani/map.png?v=6dfecbbf',khust:'./khust/map.png?v=cc414701',mizh:'./mizh/map.png?v=6be21d1c',pidvyn:'./pidvyn/map.png?v=069ac79d'})[r.dir])]).then(([parking,game,mapImage])=>({parking,game,mapImage})).catch(e=>{r.assets=null;throw e;});}
const assetsOf=async r=>{const a=await townAssets(r);return {parking:a.parking,game:JSON.parse(a.game),mapImage:a.mapImage};}; // the game changes its lists, so each visit gets a fresh copy
const REACH=lite?1300:3000;let watchT=0,moving=false;
function neighbours(){
  const X=body.x+home.at[0],Z=body.z+home.at[2];
  for(const r of ALL)if(r!==home&&!r.none){const d=away(r,X,Z);
    if(d<REACH&&!r.loading)openRegion(r).then(async()=>{queue.push(...r.fresh);r.fresh=null;extras(r).then(b=>b&&open.includes(r)&&r.trees.loadCrowns(b));farOf(r);if(r.town&&!lite)townAssets(r).catch(()=>{});pump();cullAge=9;}).catch(e=>{r.none=true;console.warn('map',r.id,e);later(()=>r.none=false,30000);});
    else if(d>REACH+900&&open.includes(r)&&!moving)closeRegion(r);}
  const to=townAt(X,Z,home);if(to!==home&&!moving&&!E.room&&E.game?.started&&!E.game.busy&&!E.game.st.train&&!E.game.st.ride)moveTo(to,E.game.carry()).catch(e=>console.error('move',e));
}
// The next town takes over: the old town's people and things go, the world is counted from the new origin, the new town's come. Land, trees and roads stay where they are.
const HOOKS=['canopies','steps','paved','lawn','trodden','soborna'];
function rebase(to){
  const d=[home.at[0]-to.at[0],home.at[1]-to.at[1],home.at[2]-to.at[2]],shift=p=>{p.x+=d[0];p.y+=d[1];p.z+=d[2];};home=to;open.splice(open.indexOf(to),1);open.unshift(to);
  for(const r of open){r.off=off(r);for(const t of r.tiles)shift(t);r.trees.move(r.off);}
  for(const t of farTiles){shift(t);shift(t.m.position);t.m.updateMatrix();t.m.matrixWorld.copy(t.m.matrix);}for(const m of tiles3d){shift(m.position);m.updateMatrix();m.matrixWorld.copy(m.matrix);}
  feet.shift(...d);for(const p of [body,camera.position,sun.position,sun.target.position,lead,was,grassCenter])shift(p);sun.target.updateMatrixWorld();camera.updateMatrixWorld();grassJob=null;grassCenter.x=1e9;if(grassMesh)grassMesh.count=0;forest.home(to.trees);
}
// Phones keep no second copy of what the graphics chip already has.
function trim(){scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.userData.tile||o.geometry.attributes.position?.count<400)return;slim(o);if(o.geometry.boundingSphere)for(const a of [...Object.values(o.geometry.attributes),o.geometry.index])if(a&&!a.isInstancedBufferAttribute&&(a.data||a).usage===THREE.StaticDrawUsage&&!(a.data||a).version)forget(a);});}
async function moveTo(to,entry){
  if(moving)return;moving=true;const t0=performance.now();
  try{
    if(lite&&marked('varosh-hop')==='1'){E.game.save(true);const w=entry;try{sessionStorage.setItem('varosh-entry',JSON.stringify(w));}catch{}const u=new URL(location.href);u.searchParams.set('town',to.town);u.searchParams.delete('fresh');u.searchParams.delete('play');E.game.veil?.();later(()=>location.assign(u),60);return;} // only a phone that has once run out of memory on the way starts the next town from a clean page
    if(lite){mark('varosh-move','1');later(()=>mark('varosh-move',''),25000);for(const r of [...open])if(r!==home&&r!==to)closeRegion(r);}
    await openRegion(to);if(to.fresh){queue.push(...to.fresh);to.fresh=null;extras(to).then(b=>b&&open.includes(to)&&to.trees.loadCrowns(b));farOf(to);}
    const assets=await assetsOf(to);entry=E.game.carry(entry);E.game.save(true);E.game.close();const g=E.game;E.game=null;realm.shut(scene,o=>o.traverse(q=>{if(q.isMesh||q.isPoints||q.isLine){q.geometry?.dispose();if(q.isInstancedMesh)q.dispose();}}));
    forest.clearGame();dynamicWalls.length=0;E.wallSets.length=0;E.room=null;feet.clearGame();for(const k of HOOKS)delete E[k];FAR.list=[];FAR.scan=0;
    rebase(to);setTown(to.town);E.town=window.__town;E.assets=assets;E.entry=entry;realm.open(scene);E.game=await createGame(E);if(lite)trim();E.game.ready();E.game.people?.live?.(live);E.entry=null;cullAge=evictAge=9;shadowDirty=true;pump();cull();
  }finally{moving=false;console.log('to',to.id,Math.round(performance.now()-t0),'ms');}
}
async function load(progress){
  const scanned=loadScans();
  forest=E.forest=createForest(E,{leaves,bark:materials[6],time:grassTime,sunDir,lite,amb:uAmb});
  const [,assets]=await Promise.all([openRegion(home),assetsOf(home)]);await scanned;forest.home(home.trees);const crowns=extras(home);
  makeGrass();
  E.assets=assets;try{const e=sessionStorage.getItem('varosh-entry');sessionStorage.removeItem('varosh-entry');if(e)E.entry=JSON.parse(e);}catch{}
  if(lite){const add=THREE.Scene.prototype.add;scene.add=function(...L){for(const o of L)o?.traverse?.(slim);return add.apply(this,L);};}
  // Compile the district shaders on stand-in meshes while the game is being built: the streets are fetched at the same time (E.streets).
  const stand=materials.map(mat=>{
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,0,1,0,0,1,1,0,0,1,0]),3));g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(16).fill(255),4,true));g.setIndex([0,1,2,0,2,3]);
    const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.position.set(body.x,body.y-50,body.z);scene.add(m);return m;
  });
  const first=renderer.compileAsync(scene,camera,scene);await E.breath();
  realm.open(scene);
  E.game=await createGame(E);if(lite)scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.userData.tile||o.geometry.attributes.position?.count<400)return;slim(o);if(o.geometry.boundingSphere)for(const a of [...Object.values(o.geometry.attributes),o.geometry.index])if(a&&!a.isInstancedBufferAttribute&&(a.data||a).usage===THREE.StaticDrawUsage&&!(a.data||a).version)forget(a);});{const b=await crowns;if(b)home.trees.loadCrowns(b);}
  E.streets();
  const compiled=renderer.compileAsync(scene,camera,scene),need=Math.max(1,E.need||pendingNear(START));
  while(!nearLoaded()){upload(2e7);progress(.4+.6*Math.max(0,1-pendingNear(START)/need));await new Promise(r=>later(r,90));}
  await first;await compiled;for(const m of stand){scene.remove(m);m.geometry.dispose();}
  progress(1);cull();placeGrass();apply(true);farOf(home); // after the start, so that it does not hold it up
}
// ---------- Grass tufts near the explorer, masked by the town map ----------
let GRASS_R=30,GRASS_STEP=.4;
let grassJob=null,grassMesh=null,grassCenter=new THREE.Vector3(1e9,0,0);
const grassTime={value:0};
function grassAllowed(x,z){
  if(E.trodden?.(x,z)||(E.paved||[]).some(r=>x>r[0]&&x<r[2]&&z>r[1]&&z<r[3]))return false;
  return surfBits(x,z)>3;
}
function makeGrass(){
  GRASS_R=ultra()?44:level==='eco'?16:30;GRASS_STEP=ultra()?.31:.4;if(grassMesh){land.remove(grassMesh);grassMesh.dispose();grassMesh.geometry.dispose();grassJob=null;}
  // One tuft: two crossed cards of scanned blades.
  const pos=[],uv=[],ix=[];
  for(let b=0;b<2;b++){const a=b*1.57+.3,c=Math.cos(a)*.42,d=Math.sin(a)*.42,k=b*4;pos.push(-c,0,-d,c,0,d,c,.36,d,-c,.36,-d);uv.push(0,0,1,0,1,1,0,1);ix.push(k,k+1,k+2,k,k+2,k+3);}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.MeshLambertMaterial({map:tuftMap,alphaTest:.35,alphaToCoverage:true,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{
    s.uniforms.uTime=grassTime;s.uniforms.uAmb=uAmb;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vec4 ip=instanceMatrix*vec4(0,0,0,1);
        float sway=sin(uTime*1.7+ip.x*.35+ip.z*.27)*.05+sin(uTime*3.1+ip.x*1.3)*.02;
        transformed.xz+=vec2(sway,sway*.6)*position.y*3.;`)
      .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);');
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <common>','#include <common>\nuniform float uAmb;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uAmb*1.2;');
  };
  const n=Math.ceil(Math.PI*GRASS_R*GRASS_R/(GRASS_STEP*GRASS_STEP));
  grassMesh=new THREE.InstancedMesh(g,m,n);grassMesh.count=0;grassMesh.receiveShadow=true;grassMesh.frustumCulled=false;
  land.add(grassMesh);
}
const hash2=(i,j)=>{let h=Math.imul(i,374761393)^Math.imul(j,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
// Tufts are laid out a few rows per frame, then swapped in at once: no hitch while running.
function* grassRows(cx,cz){
  const o=new THREE.Object3D(),c=new THREE.Color(),mats=grassMesh.instanceMatrix.array,cap=grassMesh.instanceMatrix.count;let k=0;
  const buf=new Float32Array(mats.length),cols=new Float32Array(cap*3);
  const i0=Math.floor((cx-GRASS_R)/GRASS_STEP),i1=Math.ceil((cx+GRASS_R)/GRASS_STEP),j0=Math.floor((cz-GRASS_R)/GRASS_STEP),j1=Math.ceil((cz+GRASS_R)/GRASS_STEP);
  for(let i=i0;i<=i1;i++){
    for(let j=j0;j<=j1&&k<cap;j++){
      const r1=hash2(i,j),r2=hash2(j+7,i-3),x=(i+r1)*GRASS_STEP,z=(j+r2)*GRASS_STEP,dx=x-cx,dz=z-cz,d2=dx*dx+dz*dz;
      if(d2>GRASS_R*GRASS_R||!grassAllowed(x,z))continue;
      const sc=(.42+r2*.42)*Math.min(1,(GRASS_R-Math.sqrt(d2))/6);
      o.position.set(x,groundAt(x,z)-.2,z);o.rotation.set(0,r1*6.28,0);o.scale.set(sc,sc*(.7+r1*.7),sc);o.updateMatrix();
      o.matrix.toArray(buf,k*16);cols[k*3]=.21+r2*.12;cols[k*3+1]=.35+r1*.11;cols[k*3+2]=.10+r2*.05;k++;
    }
    if(i%5===0)yield;
  }
  mats.set(buf);if(!grassMesh.instanceColor)grassMesh.setColorAt(0,c);grassMesh.instanceColor.array.set(cols);
  grassMesh.count=k;grassMesh.instanceMatrix.needsUpdate=true;grassMesh.instanceColor.needsUpdate=true;
}
function placeGrass(){if(grassMesh&&open.length){grassCenter.copy(body);grassJob=grassRows(body.x,body.z);}}

function resize(){renderer.setSize(innerWidth,innerHeight);gfx?.drop();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
addEventListener('resize',resize);

// ---------- Picture quality ----------
let gfx=null,live=false,liveBad=0,probeOn=false;
const LIGHT={std:{sun:4.4,hemi:.85,env:.3,fog:.0006},ultra:{sun:6.6,hemi:.95,env:.5,fog:.00042}};
function apply(first){
  const u=ultra(),L=LIGHT[u?'ultra':'std'],size=economy?(u?2048:1024):u?(touch?2048:4096):level==='eco'?1024:lite?1024:2048;
  pickPR();uUltra.value=u?1:0;uAmb.value=u?.42:.24;skyU.uHdr.value=u?1:0;sun.intensity=+(params.get('sun')||L.sun);sun.color.set(u?0xffe6bd:0xfff0d8);hemi.intensity=E.room?hemi.intensity:L.hemi;scene.environmentIntensity=+(params.get('env')||L.env);scene.fog.density=L.fog;
  if(sun.shadow.mapSize.x!==size){sun.shadow.mapSize.setScalar(size);sun.shadow.map?.dispose();sun.shadow.map=null;}
  drawBoost=topBoost();live=u&&!touch&&!economy;liveBad=0;shadowExt=0;shadowDirty=true;shadowAge=9;cullAge=9;evictAge=9;
  if(forest){Object.assign(forest.Q,u?{near:touch?22:52,mid:touch?90:190,far:touch?520:1100,shadow:130}:level==='eco'?{near:9,mid:36,far:240,shadow:60}:{near:lite?13:26,mid:lite?55:110,far:lite?300:520,shadow:75});forest.dirty();}
  if(u&&!gfx)gfx=createGfx({renderer,scene,camera,sunDir,economy,touch,tiny});if(!u){gfx?.free();if(probeOn){probeOn=false;reflections(envTex);}}
  E.game?.people?.live?.(live);renderer.setPixelRatio(startPR);resize();if(!first){makeGrass();placeGrass();}if((u&&!economy)!==sharp)loadScans(u&&!economy).catch(e=>console.warn('scans',e));
}
const reflections=t=>{probeOn=t!==envTex;scene.traverse(o=>{const m=o.material;if(m&&!Array.isArray(m)&&m.envMap&&m.envMap!==t&&(m.envMap===envTex||m.envMap===probeTex))m.envMap=t;});for(const m of materials)if(m.envMap)m.envMap=t;if(t!==envTex)probeTex=t;};let probeTex=null;
function setLevel(l){if(l!=='eco')mark(TINY);if(!LEVELS.includes(l)||l===level)return;level=l;try{localStorage.setItem(KEY,l);}catch{}apply();}

{ // the switch on the start page and in the game
  const box=document.querySelector('#setbox'),btns=[...document.querySelectorAll('[data-lv]')],NOTE={eco:'Для слабого телефона: май скоро, менше деталей.',std:'Файна картинка для більшости телефонів и компів.',ultra:'Як жива фотка: правдиві тіни, світло, відблиски. Треба добру відеокарту.'};
  const show=()=>{for(const b of btns)b.setAttribute('aria-pressed',b.dataset.lv===level);for(const n of document.querySelectorAll('.lvnote'))n.textContent=NOTE[level];};show();
  for(const b of btns)b.addEventListener('click',()=>{setLevel(b.dataset.lv);show();});
  const toggle=v=>{box.hidden=!v;E.game?.menu(v);if(v)try{document.exitPointerLock();}catch{}};document.querySelector('#setbtn').addEventListener('click',()=>toggle(true));document.querySelector('#setclose').addEventListener('click',()=>toggle(false));
  addEventListener('keydown',e=>{if(e.target?.tagName==='INPUT')return;if(!box.hidden&&(e.code==='Escape'||e.code==='KeyG')){e.stopImmediatePropagation();toggle(false);}else if(e.code==='KeyG'&&!e.repeat&&E.running&&!E.game.busy){e.stopImmediatePropagation();toggle(true);}},true);
}
// ---------- Frame loop ----------
let shadowDirty=true,shadowAge=9,shadowExt=60,cullAge=9,evictAge=0,running=false;
const perf={fps:0,ms:[],worst:0};
function world(dt){
  // Shadows of the town are redrawn only when the player has moved or new blocks arrived, at most twice a second.
  shadowAge+=dt;cullAge+=dt;evictAge+=dt;
  const above=Math.max(0,body.y-groundAt(body.x,body.z)),was=high;high=above>18;
  if(was!==high)cullAge=9;
  const step=high?40:20,cx=Math.round(camera.position.x/step)*step,cz=Math.round(camera.position.z/step)*step;
  const near=ultra()?82:60,ext=high?Math.min(250,near+above*1.5):near;{const a=E.room?0:Math.min(1,Math.max(0,above-12)/45),f=LIGHT[ultra()?'ultra':'std'].fog*(1+weather.rain.value*2.5+weather.dusk.value*.29);scene.fog.density+=(f+(Math.max(f,lite&&!ultra()?.0015:ultra()?.0007:.00095)-f)*a-scene.fog.density)*Math.min(1,dt*2);}farCull(dt);if(forest)forest.scale=Math.max(.6,Math.min(1,drawBoost/topBoost()));forest?.update(dt,high,!!E.room?.hide);
  if(((cx!==sun.target.position.x||cz!==sun.target.position.z||shadowDirty||Math.abs(ext-shadowExt)>25)&&shadowAge>.5)||(live&&!E.room)){
    shadowAge=0;shadowDirty=false;sun.target.position.set(cx,groundAt(cx,cz),cz);sun.position.copy(sun.target.position).addScaledVector(sunDir,400);sun.target.updateMatrixWorld();
    if(ext!==shadowExt){shadowExt=ext;const s=sun.shadow.camera;s.left=s.bottom=-ext;s.right=s.top=ext;s.updateProjectionMatrix();}
    sun.shadow.needsUpdate=true;
  }
  if(cullAge>.25){cullAge=0;cull();}
  if(evictAge>1){evictAge=0;evictFar();pump();}
  upload();grassTime.value+=dt;
  if(grassJob){const end=performance.now()+1.5;while(performance.now()<end)if(grassJob.next().done){grassJob=null;break;}}
  else if(above<8&&Math.hypot(body.x-grassCenter.x,body.z-grassCenter.z)>8)placeGrass();
  if(grassMesh)grassMesh.visible=above<40&&!E.room;
}
let last=0,acc=0,count=0,nextPR=0,slow=0,startAt=0;
// Phones draw 30 pictures a second unless the player asks for 60: half the work, so the phone stays cool.
let cap=touch&&marked('varosh-fps')!=='60'?30:0;
for(const b of document.querySelectorAll('.coolb')){const show=()=>{for(const q of document.querySelectorAll('.coolb'))q.textContent=cap?'30 кадрів: телефон холодніший':'60 кадрів: плавніше, май гріє';};b.hidden=!touch;show();b.addEventListener('click',()=>{cap=cap?0:30;mark('varosh-fps',cap?'30':'60');show();});}
// A mistake in one part of the game must not stop the picture: it is written down once and the drawing goes on.
const seenErr=new Set(),oops=e=>{const k=String(e?.message||e);if(!seenErr.has(k)){seenErr.add(k);console.error('frame',e);}};
function frame(now){
  requestAnimationFrame(frame);if(!running||cap&&now-last<1000/cap-5)return;
  const real=Math.min(1,(now-last)/1000||.016);last=now;acc+=real;count++;perf.ms.push(real*1000);if(perf.ms.length>600)perf.ms.shift();
  const dt=Math.min(.06,real);if(nextPR){renderer.setPixelRatio(nextPR);nextPR=0;resize();} // before drawing: a resized canvas is empty until the next picture
  if(E.game){try{E.game.update(dt);}catch(e){oops(e);}if((watchT-=dt)<0){watchT=.7;neighbours();}}E.weather.update(dt);world(dt);
  if(ultra()){if(perf.fps>18)gfx.reflect(body,!!E.room,reflections);gfx.render(!!E.room);perf.calls=gfx.calls;perf.tris=gfx.tris;}else{renderer.render(scene,camera);perf.calls=renderer.info.render.calls;perf.tris=renderer.info.render.triangles;}
  if(acc>.7){
    perf.fps=count/acc;acc=count=0;
    // Keep it smooth on integrated graphics: first draw less far away, then lower the resolution a little.
    const pr=renderer.getPixelRatio();
    if(!params.has('hq')&&!params.has('shot')){
      if(live&&perf.fps<26&&++liveBad>4){live=false;E.game?.people.live?.(false);} // moving shadows are the first thing a slower computer gives up
      if(perf.fps<17&&level!=='eco'&&!E.room){if(++slow===30)E.game?.slow?.();}else slow=Math.max(0,slow-1);
      // While streets are still arriving the pace says nothing about the graphics chip: sharpness stays as it is.
      const busy=now-startAt<9000||inflight>3,least=perf.fps<13&&slow>12?Math.min(floorPR,floorPR*.85):floorPR;
      if(perf.fps<(cap?22:28)){goodT=0;if(drawBoost>.5)drawBoost=Math.max(.5,drawBoost-(perf.fps<14?.2:.1));else if(!busy&&pr>least+.01){nextPR=Math.max(least,pr-.15);ceilPR=nextPR;ceilT=now+40000;}}
      else if(perf.fps>(cap?26:42)){const top=topBoost(),lid=Math.min(basePR,now>ceilT?9:ceilPR);if(pr<lid-.01){if(++goodT>=3){goodT=0;nextPR=Math.min(lid,pr+.2);}}else if(drawBoost<top)drawBoost=Math.min(top,drawBoost+.05);}
    }
  }
}
// A phone may take the graphics chip away from a sleeping page; the pictures are no longer kept, so the page starts anew.
canvas.addEventListener('webglcontextlost',()=>{if(lite&&running){E.game?.save?.();const back=()=>{if(!document.hidden)location.reload();};document.addEventListener('visibilitychange',back);setTimeout(back,300);}});
const E={town:window.__town,land,room:null,tiny,fell,wallSets:[],lite,hemi,THREE,scene,camera,renderer,sun,body,materials,envTex,canvas,params,perf,noiseTex,districtMaterial,feet,surfaceY,blocks,geometryFrom,groundAt,floorAt,cullNow(){cullAge=9;},collide,wallHit,roofAt,surfaceAt,freeSpot,dynamicWalls,hash2,time:grassTime,
  get mapInfo(){return home.info;},
  // The world behind the town: its axes, whether a point is on drawn land, a jump to any point of it, and the pictures of the open neighbour maps.
  get home(){return home;},get open(){return open;},inWorld:(x,z)=>!!owner(x+home.at[0],z+home.at[2]),get moving(){return moving;},
  jump(X,Z,entry){const to=townAt(X,Z);if(to===home)return false;moveTo(to,{...E.game.carry(),X,Z,Y:null,mode:'foot',car:null,jump:1,...entry}).catch(e=>console.error('jump',e));return true;},
  mapOf:r=>({'':'./map_s.webp?v=865fb3a4',irshava:'./irshava/map_s.webp?v=aa9ea883',kopani:'./kopani/map_s.webp?v=b94e2498',khust:'./khust/map_s.webp?v=80a6c229',mizh:'./mizh/map_s.webp?v=8783608e',pidvyn:'./pidvyn/map_s.webp?v=d157d5cd'})[r.dir],pendingNear,stats:()=>({tiles:loadedTiles,queue:queue.length,pending:pendingNear(),drawBoost,pr:renderer.getPixelRatio()}),
  streets(){if(!home.fresh||running)return;queue=home.fresh;home.fresh=null;pump();E.need=pendingNear(START);},
  breath(p=0){if(p)bar.style.width=Math.round(p*100)+'%';return running&&!moving?null:new Promise(r=>later(r,0));}, // while the game is built, the downloads get their turn
  shadowsChanged(){shadowDirty=true;},setLevel,get level(){return level;},get live(){return live;},get gfx(){return gfx;},get hemiOut(){return LIGHT[ultra()?'ultra':'std'].hemi;},
  lightsOut(){const L=LIGHT[ultra()?'ultra':'std'];sun.intensity=L.sun;sun.color.set(ultra()?0xffe6bd:0xfff0d8);hemi.intensity=L.hemi;hemi.color.set(0xcfd6df);hemi.groundColor.set(0x8a7d66);scene.environmentIntensity=L.env;},
  moved(){cullAge=9;evictAge=9;shadowDirty=true;pump();},
  start(){running=true;startAt=last=performance.now();},pause(){running=false;},get running(){return running;}};
E.weather=atmosphere(E,sunDir,LIGHT,skyU);window.__game=E;resize();
const bar=document.querySelector('#bar i'),T0=performance.now();
setTown(home.town);E.town=window.__town;load(p=>{bar.style.width=Math.round(p*100)+'%';}).then(()=>{
  console.log('playable in',Math.round(performance.now()-T0),'ms');window.__ready=true;requestAnimationFrame(frame);E.game.ready();
}).catch(e=>{console.error(e);loading.hidden=false;loading.textContent='Йой, штось ся зламало: '+e.message;});
