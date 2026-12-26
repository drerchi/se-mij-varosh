// The bodies of real cars (models/carlib, CC BY; authors in README): one mesh per car, near and far, with everything the material needs in the
// vertices: colour, how much of the owner's paint, roughness, metal. A car is fetched when one of its kind first comes near.
import * as THREE from 'three';
// name, length, width, height, top speed m/s, pull, price, camera, mass; dear=1: locked until paid
const S=(name,len,wid,h,max,acc,price,mass=1.2,o={})=>({name,len,wid:+(wid*.9).toFixed(2),h,max,acc,price,mass,seat:[-.1,-.36],cam:6.2+len*.2,kit:1,...o}),dear={dear:1};
export const SPECS={
  vaz5:S('ВАЗ-2105',4.13,1.8,1.5,33,6.5,700,1,{old:'saloon'}),vaz7:S('ВАЗ-2107',4.15,1.81,1.4,34,7,900,1,{old:'saloon'}),nexia:S('Daewoo Nexia',4.48,1.9,1.41,37,7.5,1300,1.05,{old:'saloon'}),logan:S('Renault Logan',4.25,1.95,1.55,37,7.5,1700,1.05,{old:'saloon'}),
  megane:S('Renault Megane',4.5,2,1.5,40,8.5,2300),polo:S('VW Polo',3.97,1.9,1.5,40,8.5,2500,1.1),a4:S('Audi A4',4.48,1.84,1.5,43,9.5,2700),duster:S('Renault Duster',4.32,2,1.68,39,8.5,3200,1.3),e39:S('BMW E39',4.78,2,1.43,47,11,3400,1.4),
  prius:S('Toyota Prius',4.46,2,1.5,41,8.5,3000),golf:S('VW Golf',4.28,2,1.47,46,11,4200),karoq:S('Škoda Karoq',4.38,2,1.6,44,9.5,4800,1.35),tiguan:S('VW Tiguan',4.7,2,1.66,45,10,5400,1.5),superb:S('Škoda Superb',4.86,2,1.5,48,11,5800,1.4),
  x3:S('BMW X3',4.71,2.1,1.7,49,12,8000,1.6,dear),eclass:S('Mercedes E-Class',4.87,2,1.46,50,12,8500,1.5,dear),a6:S('Audi A6',4.94,2.05,1.46,51,12.5,9500,1.5,dear),tesla:S('Tesla Model 3',4.69,2.1,1.41,54,16.5,11000,1.6,dear),q7:S('Audi Q7',5.05,2.2,1.75,51,12.5,12000,1.9,dear),
  bmw7:S('BMW 7',5.07,2.05,1.43,53,13.5,13000,1.7,dear),gls:S('Mercedes GLS',5.21,2.12,1.86,53,13,16000,2,dear),gclass:S('Mercedes G-Class',4.66,2.05,1.95,50,13,22000,2.2,dear),p911:S('Porsche 911',4.52,1.86,1.31,62,18,30000,1.3,dear),
  ducato:S('Fiat Ducato',5.41,2.4,2.43,33,6,3600,2,{cam:8.4}),
  police:S('Поліція · Prius',4.46,2,1.6,48,12.5,0,1.4,{kit:'prius',sign:'police',bar:[1.5,-.12]}),tck:S('ТЦК та СП',5.41,2.4,2.43,33,6,0,2,{cam:8.4,kit:'ducato',sign:'tck'}),
  heli:{name:'Вертоліт EC135',len:7,wid:2.6,h:3.6,max:62,acc:4,price:45000,mass:3,cam:15,air:'heli',dear:1},plane:{name:'Літак Cessna 182',len:7.4,wid:2.4,h:2.8,max:70,acc:6,price:30000,mass:1.6,cam:14,air:'plane',dear:1}};
// What stands behind the old three names in the street data: a mixture, always the same car at the same place. Phones keep fewer kinds in memory.
const tiny=globalThis.__tiny,few=globalThis.__touch;
const POOL={saloon:tiny?['vaz7','logan']:few?['vaz7','nexia','logan','vaz7']:['vaz7','nexia','logan','vaz5','vaz7','megane','polo'],
  liftback:tiny?['golf','superb']:few?['golf','a4','superb','duster','e39']:['golf','a4','e39','superb','karoq','tiguan','duster','prius','megane','golf','polo','eclass','a4','x3','superb','a6','tesla'],
  gle:tiny?['gls']:few?['gls','p911']:['gls','q7','bmw7','gclass','p911']};
export const kindAt=(t,x,z)=>{const P=POOL[t];return P?P[Math.abs(Math.floor(x*7.3)*31+Math.floor(z*5.7)*17)%P.length]:t;},OLD={saloon:'vaz7',liftback:'golf',gle:'gls'};
// Signs painted on the sides: a picture laid flat on the body, the same way round on both sides.
function signs(kind){
  const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';
  if(kind==='police'){ // x along the car, y from the ground up; white Prius, blue and yellow band
    g.fillStyle='#1b4fa0';g.fillRect(0,196,1024,96);g.fillStyle='#ffd23a';g.fillRect(0,292,1024,20);g.fillRect(0,184,1024,8);g.save();g.translate(150,196);for(let i=0;i<9;i++){g.fillStyle=i%2?'#ffd23a':'#1b4fa0';g.beginPath();g.moveTo(i*26,0);g.lineTo(i*26+26,0);g.lineTo(i*26+2,96);g.lineTo(i*26-24,96);g.fill();}g.restore();
    g.fillStyle='#fff';g.font='800 84px Arial,sans-serif';g.fillText('ПОЛІЦІЯ',560,247,420);g.fillStyle='#1b4fa0';g.font='800 40px Arial,sans-serif';g.fillText('102',850,350);}
  else{g.fillStyle='rgba(255,255,255,.92)';g.font='800 74px Arial,sans-serif';g.fillText('ТЦК та СП',430,250,460);g.font='600 30px Arial,sans-serif';g.fillText('територіальний центр комплектування',430,312,520);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
export function parse(buf,unit=8000){
  const [n0,i0,n1,i1]=new Uint32Array(buf,0,4);let p=16,q=16+(n0+n1)*24;const L=[];
  for(const [n,i] of [[n0,i0],[n1,i1]]){const g=new THREE.BufferGeometry();
    const P=new Float32Array(n*3),src=new Int16Array(buf,p,n*12);for(let k=0;k<n;k++)for(let c=0;c<3;c++)P[k*3+c]=src[k*12+c]/unit;const cut=(T,o,s)=>{const w=T.BYTES_PER_ELEMENT,S=24/w,a=new T(buf,p,n*S),r=new T(n*s);for(let k=0;k<n;k++)for(let c=0;c<s;c++)r[k*s+c]=a[k*S+o/w+c];return r;};
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(cut(Int8Array,8,4),4,true));g.setAttribute('uv',new THREE.BufferAttribute(cut(Uint16Array,12,2),2,true));g.setAttribute('color',new THREE.BufferAttribute(cut(Uint8Array,16,4),4,true));g.setAttribute('aMat',new THREE.BufferAttribute(cut(Uint8Array,20,4),4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,q,i).slice(),1));p+=n*24;q+=i*2;L.push(g);}
  return L;
}
// The lacquer, chrome, rubber and glass of a car in one material. The colour of the instance goes only where there is paint.
export function carMaterial(map,near,env,then,sign){
  const m=new (near?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial)({map,vertexColors:true,roughness:1,metalness:1,envMap:env,envMapIntensity:near?.62:.5,side:THREE.DoubleSide,...(near?{clearcoat:1,clearcoatRoughness:.06}:{})});
  if(sign)m.defines={...m.defines,SIGN:1};m.onBeforeCompile=s=>{then?.(s);if(sign){s.uniforms.uSign={value:sign.map};s.uniforms.uBox={value:new THREE.Vector4(sign.len,sign.y0,sign.y1,0)};}
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aMat;varying vec4 vMat;varying vec3 vOwn;\n#ifdef SIGN\nvarying vec3 vAt;varying float vSide;\n#endif')
      .replace('#include <color_vertex>','vMat=aMat;vOwn=vec3(1.);\n#ifdef SIGN\nvAt=position;vSide=normal.z;\n#endif\n#ifdef USE_INSTANCING_COLOR\nvOwn=instanceColor;\n#endif\nvColor=color;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vMat;varying vec3 vOwn;\n#ifdef SIGN\nvarying vec3 vAt;varying float vSide;uniform sampler2D uSign;uniform vec4 uBox;\n#endif')
      .replace('#include <color_fragment>','{vec3 c_=vColor.rgb*vColor.rgb;diffuseColor.rgb*=mix(c_,c_*vOwn,step(.4,vMat.x));\n#ifdef SIGN\nvec2 q_=vec2(vAt.x/uBox.x*sign(vAt.z)+.5,(vAt.y-uBox.y)/(uBox.z-uBox.y));vec4 g_=texture2D(uSign,q_);diffuseColor.rgb=mix(diffuseColor.rgb,g_.rgb,g_.a*step(.4,vMat.x)*smoothstep(.45,.6,abs(vSide))*step(0.,q_.y)*step(q_.y,1.));\n#endif\n}')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=max(.04,vMat.y);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vMat.z;')
      .replace('#include <clearcoat_normal_fragment_begin>','#include <clearcoat_normal_fragment_begin>').replace('material.clearcoat = clearcoat;','material.clearcoat=clearcoat*step(.4,vMat.x);');};
  return m;
}

const DIR='./auto/';
// Keeps the bodies: a kind is fetched when one of it is first wanted, and drawn from then on. ready(type) → {near,far} instanced meshes.
export class Fleet{
  constructor(E,scene,dent){this.E=E;this.scene=scene;this.dent=dent;this.sets={};this.geo={};this.white=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);this.white.colorSpace=THREE.SRGBColorSpace;this.white.needsUpdate=true;}
  body(id,air){return this.geo[id]??=(async()=>{for(let i=0;;i++)try{
      const r=await fetch(DIR+id+'.bin');if(!r.ok)throw new Error('auto '+r.status);const L=parse(await r.arrayBuffer(),air?4000:8000);let map=this.white;
      const im=await fetch(DIR+id+'.webp').then(r=>r.ok?r.blob():null);if(im&&im.type!=='text/html'){const n=this.E.tiny?256:this.E.lite?512:1024,b=await createImageBitmap(im,{colorSpaceConversion:'none',...(n<1024?{resizeWidth:n,resizeHeight:n,resizeQuality:'high'}:{})});map=new THREE.Texture(b);map.flipY=false;map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=this.E.lite?2:6;map.needsUpdate=true;}
      return {L,map};}catch(e){if(i>4)throw e;await new Promise(r=>setTimeout(r,1500*(i+1)));}})();}
  get(type,T){
    const s=this.sets[type];if(s)return s.near?s:null;const o=this.sets[type]={};
    this.body(T.kit===1?type:T.kit).then(({L,map})=>{const sign=T.sign&&{map:signs(T.sign),len:T.len,y0:T.sign==='police'?.28:.7,y1:T.sign==='police'?1.36:2.1},lite=this.E.lite;
      const make=(g,near,cap)=>{g=g.clone();const dent=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);dent.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aDent',dent);const m=new THREE.InstancedMesh(g,carMaterial(map,near&&!lite,this.E.envTex,this.dent,sign),cap);m.material.shadowSide=THREE.DoubleSide;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.setColorAt(0,new THREE.Color(1,1,1));this.scene.add(m);return {m,dent,cap,n:0};};
      o.far=make(L[1],false,T.sign?12:lite?30:70);o.near=make(L[0],true,lite?6:14);}).catch(e=>console.error('auto',type,e));return null;
  }
}
