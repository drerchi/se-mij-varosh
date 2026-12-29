// Walking indoors: your own house or flat, the stairs and flats of the five-storey blocks, schools, offices and wards.
// Every interior stands sixty metres under its own front door, so the town above stays loaded while you are inside.
// Furniture: CC0 models from Poly Haven, packed by citytools/furniture.py.
import * as THREE from 'three';
import {tint,merge,untangle,looks,POSE} from './people.js?v=f2e68338';
import {sign} from './props.js?v=f2e68338';
import {T} from './texts.js?v=f2e68338';
import {LOC} from './towns.js?v=f2e68338';
const DEEP=-60,box=(w,h,d,x,y,z,c)=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y+h/2,z),c),dist=(a,b,c,d)=>Math.hypot(a-c,b-d),pick=a=>a[Math.floor(Math.random()*a.length)];
const seeded=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);h=(h>>>0)%2147483646+1;return ()=>(h=h*16807%2147483647)/2147483647;};
// ---------- Furniture ----------
let FURN=null;
async function loadFurniture(){if(FURN)return FURN;return FURN=Promise.all([fetch('./furn.json?v=eccc9656').then(r=>r.json()),fetch('./furn.bin?v=21c88fd6').then(r=>r.arrayBuffer())]).then(([m,b])=>({m,b,sets:{}}));}
function furniture(F,E,name){
  if(F.sets[name])return F.sets[name];const q=F.m[name],P=new Int16Array(F.b,q.pos[0],q.pos[1]),N=new Int8Array(F.b,q.nor[0],q.nor[1]),I=new (q.big?Uint32Array:Uint16Array)(F.b,q.ix[0],q.ix[1]),g=new THREE.BufferGeometry(),p=new Float32Array(P.length),n=new Float32Array(N.length);
  for(let i=0;i<P.length;i++){p[i]=P[i]/1000;n[i]=N[i]/127;}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(F.b,q.uv[0],q.uv[1]),2,true));g.setIndex(new THREE.BufferAttribute(I,1));
  const t=new THREE.TextureLoader().load('./furn/'+name+'.webp');t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=4;t.wrapS=t.wrapT=THREE.RepeatWrapping;
  const m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.75,side:THREE.DoubleSide}),60);m.frustumCulled=false;m.count=0;m.visible=false;E.scene.add(m);return F.sets[name]=m;
}
// Painted light: darker near floors, ceilings; faint wallpaper stripes, wood grain and plaster grain.
const MATS={};
const roomMat=fh=>{if(MATS[fh])return MATS[fh];const M=MATS[fh]=new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),H=fh.toFixed(2);M.customProgramCacheKey=()=>'room'+H;M.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vN2;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vN2=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vP;varying vec3 vN2;float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
    float y=mod(vP.y+${H},${H}),k=1.;if(abs(vN2.y)<.5){float u=abs(vN2.x)>.5?vP.z:vP.x;k-=.26*exp(-y*3.2)+.16*exp(-(${H}-y)*4.);
      float big=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));if(big>.35){vec2 c=vec2(u*7.,vP.y*7.);float d=length(fract(c+vec2(.5*mod(floor(c.y),2.),0.))-.5);k*=1.-.05*smoothstep(.2,.14,d)-.035*step(.5,fract(u*3.5));}k*=.95+.1*n2(vec2(u,vP.y)*14.);}
    else if(vN2.y>.5&&diffuseColor.r>diffuseColor.b*1.5){k*=.82+.3*n2(vec2(vP.x*2.,vP.z*38.))*(.7+.5*h2(vec2(floor(vP.z*4.17),floor(vP.x*.7+h2(vec2(floor(vP.z*4.17),3.))*5.))));}else k*=.93+.12*n2(vP.xz*9.);
    diffuseColor.rgb*=k;`);};return M;};
// ---------- A room under construction ----------
class Plan{
  constructor(ox,oz){this.ox=ox;this.oz=oz;this.L=[];this.W=[];this.F=[];this.S=[];this.spots=[];}
  b(w,h,d,x,y,z,c){this.L.push(box(w,h,d,x,y,z,c));return this;}
  k(...a){this.b(...a);this.L[this.L.length-1].userData.keep=1;return this;} // a piece of furniture: keeps its size when the plan is stretched
  // Wall from a to b with door gaps [from,to] in metres; one skirting board on each side.
  wall(x0,z0,x1,z1,h,c,gaps=[],y=0,th=.12){
    const l=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l,along=Math.abs(ux)>.5;let u=0;const part=(a,b,lo,hi,col,t)=>{if(b-a>.01)this.b(along?b-a:t,hi-lo,along?t:b-a,x0+ux*(a+b)/2,y+lo,z0+uz*(a+b)/2,col);};
    const solid=(a,b)=>{if(b-a<.01)return;part(a,b,0,h,c,th);part(a,b,0,.09,0x6a4a34,th+.03);this.W.push([this.ox+x0+ux*a,this.oz+z0+uz*a,this.ox+x0+ux*b,this.oz+z0+uz*b,1e4]);};
    for(const [a,b] of gaps){solid(u,a);part(a,b,2.08,h,c,th);part(a-.06,a,0,2.12,0xd9cdb8,th+.05);part(b,b+.06,0,2.12,0xd9cdb8,th+.05);part(a-.06,b+.06,2.06,2.14,0xd9cdb8,th+.05);u=b;}solid(u,l);return this;
  }
  block(x,z,w,d){const a=this.ox+x-w/2,b=this.ox+x+w/2,c=this.oz+z-d/2,e=this.oz+z+d/2;for(const q of [[a,c,b,c,1e4],[b,c,b,e,1e4],[b,e,a,e,1e4],[a,e,a,c,1e4]]){q.mid=[x,z];this.W.push(q);}}
  // Rooms were drawn small; this stretches walls, floors and stairs to life size and only moves the furniture.
  stretch(fx,fz,ky){
    for(const g of this.L){const p=g.attributes.position;if(g.userData.keep){g.computeBoundingBox();const b=g.boundingBox,x=(b.min.x+b.max.x)/2,z=(b.min.z+b.max.z)/2;g.translate(fx(x)-x,0,fz(z)-z);}else for(let i=0;i<p.count;i++)p.setXYZ(i,fx(p.getX(i)),p.getY(i)*ky,fz(p.getZ(i)));}
    for(const q of this.W){if(q.mid){const dx=fx(q.mid[0])-q.mid[0],dz=fz(q.mid[1])-q.mid[1];q[0]+=dx;q[2]+=dx;q[1]+=dz;q[3]+=dz;}else{q[0]=this.ox+fx(q[0]-this.ox);q[2]=this.ox+fx(q[2]-this.ox);q[1]=this.oz+fz(q[1]-this.oz);q[3]=this.oz+fz(q[3]-this.oz);}}
    for(const f of this.F){f[1]=fx(f[1]);f[3]=fz(f[3]);}for(const s of this.S){s[1]=fx(s[1]);s[3]=fz(s[3]);s[4]*=1.2;s[5]*=1.15;}this.fh=2.8*ky;return this;
  }
  put(name,x,z,r=0,y=0,s=1,solid=0){this.F.push([name,x,y,z,r,s]);if(solid){const q=solid===1?null:solid;if(q)this.block(x,z,...q);}return this;}
  window(x,z,w,side,y=0,axis='z'){ // daylight behind curtains; side: which way the pane faces into the room
    const o=.07*side,B=(a,h,d,u,v,off,c)=>axis==='z'?this.b(a,h,d,x+u,y+v,z+off*side,c):this.b(d,h,a,x+off*side,y+v,z+u,c);void o;
    B(w+.16,1.56,.05,0,.82,.07,0xf2f1ec);B(w,1.42,.03,0,.89,.09,0xdcebf5);for(const u of [-w/6,w/6*1])B(.05,1.42,.03,u,.89,.105,0xf2f1ec);B(w+.3,.05,.24,0,.78,.16,0xe9e6dc);
    B(w+.7,.04,.04,0,2.42,.16,0x7a5a3a);for(const s of [-1,1])B(.3,1.7,.05,s*(w/2+.12),.72,.17,0xcdb27a);
    B(w*.7,.5,.09,0,.16,.12,0xe6e4dc);for(let i=0;i<7;i++)B(.02,.5,.02,-w*.3+i*w*.1,.16,.175,0xc9c6bc);
  }
  rug(x,z,w,d,y=0,wall=false,turn=0){this.S.push(['rug',x,y,z,w,d,wall,turn]);}
  // Light is painted into the colours: up-facing bright, corners a little darker.
  mesh(){
    this.A=[];for(const g of this.L){g.computeBoundingBox();const a=g.boundingBox.min,b=g.boundingBox.max,x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;if(x*y+y*z+x*z>.12)this.A.push([a.x+this.ox,a.y,a.z+this.oz,b.x+this.ox,b.y,b.z+this.oz]);} // what the camera must not pass through
    for(let i=0;i<this.W.length;i++)if(this.W[i].mid){const q=this.W[i],e=this.W[i+1];this.A.push([q[0],0,q[1],q[2],.95,e[3]]);i+=3;} // beds, tables, desks
    const g=merge(untangle(this.L)),n=g.attributes.normal,c=g.attributes.color,p=g.attributes.position;
    for(let i=0;i<n.count;i++){const k=.62+.26*Math.max(0,n.getY(i))+.1*Math.abs(n.getZ(i))+(n.getY(i)<-.5?.24:0)+.02*((Math.floor(p.getX(i)*3)+Math.floor(p.getZ(i)*3))%2);for(let j=0;j<3;j++)c.array[i*3+j]*=k;}
    return new THREE.Mesh(g,roomMat(this.fh||2.8));
  }
}
const rugTex=(()=>{let t;return ()=>{if(t)return t;const c=document.createElement('canvas');c.width=512;c.height=340;const g=c.getContext('2d');g.fillStyle='#7d1f22';g.fillRect(0,0,512,340);g.strokeStyle='#e0bd74';g.lineWidth=5;g.strokeRect(14,14,484,312);g.fillStyle='#24304f';g.fillRect(34,34,444,272);g.fillStyle='#8f2a2a';g.fillRect(62,62,388,216);
  const dia=(x,y,a,b,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(x,y-b);g.lineTo(x+a,y);g.lineTo(x,y+b);g.lineTo(x-a,y);g.fill();};for(let i=0;i<3;i++){const x=136+i*120;dia(x,170,62,92,'#e0bd74');dia(x,170,52,78,'#24304f');dia(x,170,36,54,'#b8453a');dia(x,170,16,24,'#f1dfb0');}
  for(let i=0;i<22;i++){dia(48+i*20,48,7,8,i%2?'#e0bd74':'#c9574a');dia(48+i*20,292,7,8,i%2?'#e0bd74':'#c9574a');}for(let i=0;i<4e3;i++){g.fillStyle=i%2?'rgba(0,0,0,.09)':'rgba(255,255,255,.06)';g.fillRect(Math.random()*512,Math.random()*340,2,2);}
  t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};})();
// ---------- Plans ----------
const PAPER=[0xd9cfae,0xc3cfb6,0xc9c3d6,0xd6b9a4,0xb9cad3,0xdcd6c8],FLOOR=[0x9c7650,0x856246,0xa88c68];
export const FURNISH=[['sofa',160],['tv',210],['rug',120],['shelf',190],['armchair',130],['boombox',260],['wine',320]];
function house(ox,oz,up){
  const R=new Plan(ox,oz),h=2.7,w=0xe6dcc2,has=k=>up.includes(k);
  R.b(10.2,.1,8.2,0,-.1,0,FLOOR[0]);for(let i=0;i<34;i++)R.b(10,.003,.012,0,.0,-4+i*.24,0x7a4f2c);R.b(10.2,.1,8.2,0,h,0,0xf3f1ea);
  R.wall(-5,-4,5,-4,h,w).wall(5,-4,5,4,h,w).wall(5,4,-5,4,h,w).wall(-5,4,-5,-4,h,w);R.wall(-5,.4,1.2,.4,h,0xd9cfae,[[2.6,3.6]]);R.wall(1.2,-4,1.2,4,h,0xc3cfb6,[[5.4,6.3]]);
  R.window(-3.6,-3.94,1.5,1);R.window(3.2,-3.94,1.5,1);R.window(-4.94,2.3,1.3,1,0,'x');R.window(4.94,1.6,1.3,-1,0,'x');
  R.b(.95,2.05,.06,0,0,3.93,0x6b4a34);R.b(.05,.05,.1,.36,1,3.88,0xc9b06a);R.b(1.1,.02,.6,0,0,3.5,0x8a3d2c);
  // kitchen and hall
  R.put('electric_stove',-4.55,1.05,Math.PI/2,0,1,[.65,.55]).put('pot_enamel_01',-4.5,.95,.4,.86).put('painted_wooden_cabinet',-4.6,3.35,Math.PI/2,0,1,[.65,1.2]).put('WoodenTable_01',-2.6,3.1,0,0,1,[1.8,.7]);R.F[R.F.length-1][6]=[.85,1.36,1.15];
  R.put('painted_wooden_chair_01',-3.1,2.45,0).put('painted_wooden_chair_01',-2.1,2.45,.2);
  // bedroom
  R.put('vintage_day_bed',4.45,-2.7,-Math.PI/2,0,1.02,[.9,2]).put('painted_wooden_nightstand',4.6,-1.35,-Math.PI/2,0,1,[.5,.5]).put('drawer_cabinet',2.1,-3.68,0,0,1,[1.2,.5]).put('wall_clock',1.29,.3,Math.PI/2,1.9);
  const bed=[4,-2.7],shop=[-2.6,2.2];
  if(has('sofa'))R.put('Sofa_01',-2.2,-.12,Math.PI,0,1.15,[1.8,.7]);if(has('armchair'))R.put('ArmChair_01',-4.2,-.6,Math.PI*.7,0,1,[.8,.8]);
  R.put('painted_wooden_nightstand',-2.2,-3.6,0,0,1.1,[.6,.5]);if(has('tv'))R.put('Television_01',-2.2,-3.6,0,.68);if(has('rug'))R.rug(-2,-1.9,2.9,1.9,.012),R.rug(2.6,1.0,2.1,1.35,1.55,true,Math.PI/2*0);
  if(has('shelf'))R.put('wooden_bookshelf_worn',.5,-3.6,0,0,.95,[1.35,.55]);if(has('boombox'))R.put('boombox',2.1,-3.62,0,1.88,.85);
  if(has('wine')){for(const s of [0,1]){R.L.push(tint(new THREE.CylinderGeometry(.3,.3,.85,18).rotateX(Math.PI/2).translate(3.2+s*.75,.42,3.45),0x7a4a28));for(const z of [3.15,3.45,3.75])R.L.push(tint(new THREE.TorusGeometry(.305,.018,6,22).translate(3.2+s*.75,.42,z),0x3a3c3c));R.b(.05,.12,.14,3.2+s*.75,.2,2.98,0xb08a4a);}R.block(3.55,3.45,1.5,.9);}
  return {R,h,size:[-5,5,-4,4],start:[0,3.1,0],exit:[0,3.6],bed,shop,boombox:has('boombox')&&[2.1,-3],wine:has('wine')&&[3.5,2.7],people:[]};
}
// One stairwell of a five-storey block: two flats on every landing, real stairs between the floors.
function blockPlan(ox,oz,q){
  const n=Math.max(2,Math.min(9,q.n)),fh=2.8,H=2.62,R=new Plan(ox,oz),r=seeded('b'+q.id+q.s),paint=[0x7f9f9a,0x7d93ad,0x9aa77c,0xb59a78][Math.floor(r()*4)],lime=0xe4e0d4,c0=0xa9a59b;
  const stairs=new Plan(ox,oz),KY=3.1/2.8,fx=x=>Math.abs(x)<=1.4?x*1.357:Math.sign(x)*(1.9+(Math.abs(x)-1.4)*1.3),fz=z=>z*1.25,ux=x=>Math.abs(x)<=1.9?x/1.357:Math.sign(x)*(1.4+(Math.abs(x)-1.9)/1.3);
  for(let k=0;k<n;k++){const y=k*fh;
    stairs.b(2.8,.14,1.75,0,y-.14,.55,c0);stairs.b(2.76,.12,1.65,0,y+H+.02,.5,lime);
    if(k<n-1){stairs.b(2.8,.14,1.35,0,y+fh/2-.14,4.9,c0);
      for(let i=0;i<9;i++){const t=(i+.5)/9;stairs.b(1.25,.17,.33,-.7,y+t*fh/2-.12,1.4+t*2.9,0xb5b0a4);stairs.b(1.25,.17,.33,.7,y+fh-t*fh/2-.12,1.4+t*2.9,0xb5b0a4);
        stairs.b(.02,.85,.02,-.06,y+t*fh/2,1.4+t*2.9,0x3a5a72);stairs.b(.02,.85,.02,.06,y+fh-t*fh/2,1.4+t*2.9,0x3a5a72);}
      const rail=(x,y0,y1)=>{const l=Math.hypot(2.9,y1-y0);stairs.L.push(tint(new THREE.BoxGeometry(.05,.05,l).rotateX(-Math.atan2(y1-y0,2.9)).translate(x,(y0+y1)/2+.88,2.85),0x7a3f28));};rail(-.06,y,y+fh/2);rail(.06,y+fh,y+fh/2);
      stairs.b(1.5,1.2,.04,0,y+fh/2+.85,5.52,0xdcebf5);for(const u of [-.5,0,.5])stairs.b(.05,1.25,.06,u,y+fh/2+.83,5.5,0xf0efe9);stairs.b(.9,.55,.1,.0,y+fh/2+.12,5.48,0xd9d5ca);}
    // letter boxes, meters, bicycle, flower pots
    stairs.b(.5,.75,.14,-.4,y+1.2,-.24,0x5f6b70);for(let i=0;i<3;i++)stairs.b(.12,.16,.02,-.56+i*.16,y+1.62,-.16,0xe9e9e4);
  }
  for(let i=0;i<6;i++){const t=(i+.5)/6;stairs.b(1.25,.17,.5,.7,-t*.9-.1,1.4+t*2.9,0xb5b0a4);}stairs.b(2.8,.14,1.35,0,-1.04,4.9,c0);stairs.b(1.2,2.05,.07,.65,-.9,5.5,0x5a3a2c);stairs.b(.06,.3,.08,.2,0,5.44,0xb9bec1);
  for(let i=0;i<9;i++){const t=(i+.5)/9;stairs.b(.07,1+t*1.4,.33,-.03,-1.1,1.4+t*2.9,lime);} // the space under the first flight is walled up
  for(let i=0;i<10;i++)stairs.b(.26,.2,.12,-1.0+i%5*.29,.2+Math.floor(i/5)*.24-.6,5.46,i%3?0x4f6f8f:0x5f7f9f);
  // outer shell of the stairwell: oil paint below, whitewash above, on each half storey
  for(let k=-1;k<n;k++)for(const s of [-1,1]){const y=k*fh;if(k<0){stairs.b(.1,fh,5.9-1.4,s*1.4,y,3.45,lime);continue;}stairs.b(.1,fh,4.1,s*1.4,y,3.45,lime);stairs.b(.12,1.5,4.1,s*1.4,y,3.45,paint);}
  stairs.b(2.9,n*fh+1,.1,0,-1,5.6,lime);stairs.b(2.9,n*fh,.1,0,0,-.33,lime);for(let k=0;k<n;k++)stairs.b(2.9,1.5,.12,0,k*fh,-.33,paint);stairs.b(3,.12,6,0,n*fh-.1,2.6,lime);
  // walls that hold on every storey
  const W=stairs.W;for(const s of [-1,1])W.push([ox+s*1.33,oz+1.35,ox+s*1.33,oz+5.5,1e4]);W.push([ox-1.4,oz+5.5,ox+1.4,oz+5.5,1e4],[ox-1.4,oz-.25,ox+1.4,oz-.25,1e4],[ox,oz+1.45,ox,oz+4.2,1e4]);
  // the two flats: left with three rooms, right with two; drawn for the storey where you stand
  const flat=k=>{
    const F=new Plan(ox,oz),q_=seeded('f'+q.id+q.s+k),A=PAPER[Math.floor(q_()*6)],B=PAPER[Math.floor(q_()*6)],fl=FLOOR[Math.floor(q_()*3)],set=Math.floor(q_()*3);
    for(const s of [-1,1]){const X=x=>s*x,a=s<0?A:B;
      F.b(6.7,.05,11,X(4.75),-.05,0,fl);F.b(6.7,.05,11,X(4.75),H,0,0xf1efe8);
      F.wall(X(8.1),-5.5,X(8.1),5.5,H,a).wall(X(1.4),-5.5,X(8.1),-5.5,H,a).wall(X(1.4),5.5,X(8.1),5.5,H,0xdfe4dc);F.wall(X(1.4),-5.5,X(1.4),-.25,H,a);F.wall(X(1.4),-.25,X(1.4),1.35,H,lime,[[.35,1.25]]);
      F.wall(X(1.4),1.5,X(8.1),1.5,H,a,[[1.2,2.1],[5,5.9]]);F.wall(X(1.4),-1.3,X(8.1),-1.3,H,a,[[.7,1.6],[4.4,5.3]]);F.wall(X(4.7),-5.5,X(4.7),-1.3,H,a);F.wall(X(4.7),1.5,X(4.7),5.5,H,0xdfe4dc);
      F.b(.05,2.03,.88,X(1.85),0,-.0,0x6a4a36);F.window(X(3),-5.44,1.5,1);F.window(X(6.4),-5.44,1.5,1);F.window(X(3),5.44,1.3,-1);F.window(X(6.4),5.44,1.5,-1);
      const t=(name,x,z,rot,y=0,k_=1,bl=0)=>F.put(name,X(x),z,s<0?-rot:rot,y,k_,bl);
      // living room, bedroom, kitchen, second room, hall
      t(set?'sofa_02':'Sofa_01',3,-1.85,Math.PI,0,1.08,[1.9,.8]);t('painted_wooden_nightstand',3,-5.05,0,0,1.1,[.6,.5]);t('Television_01',3,-5.05,0,.68);t('ArmChair_01',2,-4.1,.9,0,.95,[.8,.8]);F.rug(X(3),-3.5,2.3,1.5,.012);F.rug(X(3),-1.38,2.2,1.4,1.0,true,Math.PI);
      t('vintage_day_bed',7.55,-3.6,-Math.PI/2,0,1.02,[.9,2]);t('painted_wooden_cabinet_02',5.4,-1.75,Math.PI,0,.92,[1,.7]);t('painted_wooden_nightstand',7.75,-2.1,-Math.PI/2,0,1,[.5,.5]);
      t('electric_stove',2.0,5.05,Math.PI,0,1,[.55,.65]);t('pot_enamel_01',2,5,.6,.86);F.k(1.1,.84,.6,X(3.3),0,5.15,0xe2ddd0);F.k(1.14,.04,.64,X(3.3),.84,5.15,0x8a8f8c);F.k(.45,.02,.36,X(3.3),.88,5.15,0xc3c9cb);F.block(X(3.3),5.1,1.1,.7);F.k(1.6,.62,.32,X(2.7),1.55,5.3,0xe9e4d6);
      F.k(.6,1.55,.6,X(1.85),0,2.0,0xeceff0);F.k(.03,.5,.03,X(2.18),.7,1.8,0x9aa0a3);F.block(X(1.85),2,.6,.6);
      F.F.push(['WoodenTable_01',X(4.1),0,3.2,Math.PI/2,1,[.65,1.36,1.1]]);F.block(X(4.1),3.2,.75,1.2);t('painted_wooden_chair_01',3.45,3.4,Math.PI/2);
      t('wooden_bookshelf_worn',7.6,2.1,-Math.PI/2+Math.PI/2*0,0,.95,[.6,1.4]);t('vintage_day_bed',5.25,4.2,Math.PI/2,0,.98,[.9,1.9]);t(set===1?'boombox':'wall_clock',set===1?7.6:4.79,set===1?2.1:3.4,Math.PI/2*(set===1?-1:1),set===1?1.96:1.8,.8);
      t('drawer_cabinet',7.72,.1,-Math.PI/2,0,1,[.5,1.2]);t('painted_wooden_nightstand',4.75,-.98,0,0,1.1,[.6,.5]);F.k(.5,.75,.03,X(4.75),1.15,-1.2,0xb9d0d8);F.k(.6,.85,.02,X(4.75),1.1,-1.22,0x6a4a34);F.rug(X(4.4),.15,3.4,.9,.012);for(let i=0;i<3;i++)for(const e of [-.06,.06])F.k(.09,.07,.24,X(2.6+i*.32)+e,0,-1.05,[0x2a2522,0x7a3b2b,0x3a4a5a][i]);
      F.k(1,.05,.08,X(4.35),1.75,1.4,0x7a5a3a);for(let i=0;i<4;i++)F.k(.32,.75,.1,X(4.1+i*.18),.95,1.3,[0x3d4a5a,0x7a3b3b,0x5b6b4a,0x9a8a6a][i]);
    }
    for(let j=0;j<n;j++)if(j!==k)for(const s of [-1,1]){const y=(j-k)*fh;F.b(.1,fh,1.75,s*1.42,y,.55,lime);F.b(.12,1.5,1.75,s*1.42,y,.55,paint);F.b(.16,2.03,.9,s*1.4,y,.55,0x6a4a36);} // landings of the other storeys: doors shut
    return F.stretch(fx,fz,KY);};
  const cands=(x,z)=>{const o=[];if(z<1.4){for(let k=0;k<n;k++)o.push(k*fh);}else if(z>4.3){for(let k=0;k<n-1;k++)o.push((k+.5)*fh);o.push(-.9);}else{const t=(z-1.4)/2.9;if(x<0){for(let k=0;k<n-1;k++)o.push((k+t/2)*fh);o.push((n-1)*fh);}else{for(let k=1;k<n;k++)o.push((k-t/2)*fh);o.push(-t*.9);}}return o;};
  const floor=(x,z,y)=>{x=ux(x-ox);z=(z-oz)/1.25;y=(y-DEEP)/KY;let k;if(Math.abs(x)>1.33||z<-.25){k=Math.round(y/fh);return DEEP+Math.max(0,Math.min(n-1,k))*fh*KY;}let b=-1e9,lo=1e9;for(const c of cands(x,z)){if(c<=y+.62&&c>b)b=c;lo=Math.min(lo,c);}return DEEP+(b>-1e8?b:lo)*KY;};stairs.stretch(fx,fz,KY);
  const kinds=[['granny','grandpa'],['woman','man'],['woman','kid'],['grandpa'],['granny'],['girl','boy'],['man','kid']];
  return {R:stairs,h:2.9,size:[-fx(8.1),fx(8.1),-6.875,6.875],n,fh:3.1,floor,flat,start:[fx(.65),6,0,-1],exit:[fx(.65),6.4,-1],
    folk(k){const f=seeded('p'+q.id+q.s+k),o=[];for(const s of [-1,1]){const g=kinds[Math.floor(f()*7)];g.forEach((kind,i)=>o.push({kind,x:s*(i?4.5:3.75),z:i?3.25:-2.62,sit:!i&&kind!=='kid',yaw:i?Math.PI*(s<0?.5:1.5):Math.PI*0,seed:f(),flat:k*2+(s>0?2:1)}));}return o;},flatNo:(k,s)=>(q.s-1)*n*2+k*2+(s>0?2:1)};
}
// Corridor with two rooms: classrooms, wards or offices.
function corridor(ox,oz,q){
  const R=new Plan(ox,oz),h=3.1,k=q.k,wall=k==='hospital'?0xd5e3e2:k==='kinder'?0xf0dfae:0xdfe0cf,low=k==='hospital'?0x9fc0bf:k==='kinder'?0x8fc28a:0x8fae9a;
  R.b(20,.1,11,0,-.1,0,0x9a7a52);for(let i=0;i<20;i++)R.b(.012,.003,11,-10+i,0,0,0x7a5c3c);for(let i=0;i<11;i++)R.b(20,.003,.012,0,0,-5.5+i,0x7a5c3c);R.b(20,.1,11,0,h,0,0xf4f3ee);
  R.wall(-10,-5.5,10,-5.5,h,wall).wall(10,-5.5,10,5.5,h,wall).wall(10,5.5,-10,5.5,h,wall).wall(-10,5.5,-10,-5.5,h,wall);R.wall(-10,2.4,10,2.4,h,wall,[[8.2,9.2],[10.8,11.8]]);R.wall(0,-5.5,0,2.4,h,wall);
  for(const [x,w] of [[-5.95,8],[6,8]])R.b(w,1.4,.15,x,0,2.4,low);R.b(20,1.4,.14,0,0,5.44,low);
  R.b(2,2.3,.1,0,0,5.42,0x7a5236);R.b(.04,2.3,.12,0,0,5.41,0x4a3222);for(const x of [-7,-4,4,7])R.window(x,5.44,1.8,-1);for(const x of [-8,-5,-2,2,5,8])R.window(x,-5.44,1.9,1);for(const x of [-6,0,6])R.b(1.3,.05,.25,x,h-.06,4,0xffffff);for(const x of [-5,5])for(const z of [-3.5,-.5])R.b(1.3,.05,.25,x,h-.06,z,0xffffff);
  for(const x of [-8.5,-2.6,2.6,8.5]){R.b(1.6,.06,.4,x,.42,2.75,0x8a5a36);for(const s of [-.6,.6])R.b(.06,.42,.36,x+s,0,2.75,0x4a4f52);}
  const people=[];
  for(const s of [-1,1]){
    if(k==='school'||k==='kinder'){const S=k==='kinder'?.8:1;
      for(let i=0;i<4;i++)for(let j=0;j<2;j++){const x=s*(3+j*2.3+ (j?.3:0)),z=-3.7+i*1.45;R.put('SchoolDesk_01',x-s*.0,z,s>0?-Math.PI/2:Math.PI/2,0,S,[.6,.75]).put('SchoolChair_01',x+s*.62,z,s>0?-Math.PI/2:Math.PI/2,0,S);if((i+j)%2===0||k==='school'&&i<2)people.push({kind:'kid',x:x+s*.6,z,sit:1,yaw:s>0?-Math.PI/2:Math.PI/2,seed:i+j*4,pupil:1});}
      R.b(.05,1.2,3.4,s*.1,.95,-1.6,0x28503c);for(const z of [-3.32,.12])R.b(.07,1.28,.07,s*.1,.91,z,0x8a5a36);R.b(.12,.04,3.4,s*.13,.92,-1.6,0x8a5a36);R.S.push(['board',s*.135,1.55,-1.6,3.1,1,s]);
      R.put('metal_office_desk',s*1.45,-4.3,s>0?Math.PI/2:-Math.PI/2,0,.75,[.8,1.5]);people.push({kind:s>0?'woman':'grandpa',x:s*.75,z:-2.2-s*.6,yaw:s>0?Math.PI/2:-Math.PI/2,seed:s+2,teach:1});R.put('wooden_bookshelf_worn',s*9.4,1,s>0?-Math.PI/2:Math.PI/2,0,1,[.6,1.4]);
    }else if(k==='hospital'){
      for(let i=0;i<3;i++){R.put('vintage_day_bed',s*(2.4+i*2.6),-4.5,Math.PI/2*0+Math.PI/2,0,1,[.9,2]).put('painted_wooden_nightstand',s*(3.4+i*2.6),-5.1,0,0,1,[.5,.5]);}
      people.push({kind:'granny',x:s*2.4,z:-3.9,yaw:Math.PI,sit:1,seed:1,sick:1},{kind:'grandpa',x:s*5,z:-3.9,yaw:Math.PI,sit:1,seed:2,sick:1},{kind:'woman',x:s*3.8,z:-1.6,yaw:0,seed:3,doc:1});R.put('metal_office_desk',s*7.6,.9,0,0,.85,[1.6,.8]).put('drawer_cabinet',s*9.4,-1,s>0?-Math.PI/2:Math.PI/2,0,1,[.5,1.2]);
    }else{for(let i=0;i<2;i++){R.put('metal_office_desk',s*(3+i*4),-2.6,Math.PI,0,.9,[1.8,.9]).put('SchoolChair_01',s*(3+i*4),-3.5,0).put('painted_wooden_chair_01',s*(3+i*4),-1.6,Math.PI);people.push({kind:i?'man':'woman',x:s*(3+i*4),z:-3.45,yaw:Math.PI,sit:1,seed:i+s,clerk:1});}R.put('drawer_cabinet',s*9.4,-3,s>0?-Math.PI/2:Math.PI/2,0,1,[.5,1.2]).put('wooden_bookshelf_worn',s*9.4,.4,s>0?-Math.PI/2:Math.PI/2,0,1,[.6,1.4]);people.push({kind:'granny',x:s*2.6,z:3.15,yaw:Math.PI,sit:1,seed:4,queue:1});}
  }
  return {R,h,size:[-10,10,-5.5,5.5],start:[0,4.3,Math.PI/2],exit:[0,4.9],people};
}
export const PLANS={house,blockPlan,corridor};
// ---------- In the game ----------
export function createHomes(E,{people,S,P,api}){
  let cur=null;const {scene,body}=E,near=(x,z,r)=>dist(cur.ox+x,cur.oz+z,body.x,body.z)<r;S.homes??={};
  const rugMat=new THREE.MeshBasicMaterial({map:rugTex(),color:0xcfcfcf,fog:false,side:THREE.DoubleSide}),boards=new Map();
  function extras(R,y,G){for(const s of R.S){if(s[0]==='rug'){const [,x,yy,z,w,d,wall,turn]=s,m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),rugMat);if(!wall)m.rotation.x=-Math.PI/2;else m.rotation.y=turn;m.position.set(R.ox+x,y+yy+(wall?d/2:0),R.oz+z+(wall?(turn?-.07:.07):0));G.add(m);}
    else if(s[0]==='board'){const [,x,yy,z,w,h,side]=s,m=sign(pick(T.indoors.board),w,h,1024,330,'600 74px "Segoe Script","Comic Sans MS",cursive','#eef2ea','#28503c');m.position.set(R.ox+x,y+yy,R.oz+z);m.rotation.y=side*Math.PI/2;m.traverse(o=>{if(o.isMesh)o.material=new THREE.MeshBasicMaterial({map:o.material.map,fog:false});});G.add(m);}}void boards;}
  async function furnish(list,y0){const F=await loadFurniture();if(!cur)return;for(const n in F.sets){F.sets[n].count=0;F.sets[n].visible=false;}const M=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0);
    for(const [n,x,y,z,r,s,sc] of list){const m=furniture(F,E,n);if(m.count>=60)continue;M.compose(new THREE.Vector3(cur.ox+x,y0+y,cur.oz+z),q.setFromAxisAngle(up,r),sc?new THREE.Vector3(...sc):new THREE.Vector3(s,s,s));m.setMatrixAt(m.count++,M);m.visible=true;m.instanceMatrix.needsUpdate=true;}}
  function folk(list,y){for(const p of cur.folk||[])people.remove(p);cur.folk=list.map((o,i)=>Object.assign(people.add(looks[o.kind](seeded(cur.key+i+o.seed)),cur.ox+o.x,y-.0,cur.oz+o.z,o.yaw),{kind:o.kind,name:o.teach?T.indoors.teacher:o.doc?T.indoors.nurse:o.clerk?T.indoors.clerk:T.names[o.kind],own:1,indoors:o,sit:o.sit,noShadow:true}));if(api.lite)cur.folk.splice(6).forEach(p=>people.remove(p));}
  // kind: 'house' | 'flats' | 'school' | …; q: the entrance
  function enter(kind,q,o={}){
    if(cur)leave(true);const ox=q.x,oz=q.z,plan=kind==='house'?house(ox,oz,o.up||[]):kind==='flats'?blockPlan(ox,oz,q):corridor(ox,oz,q),G=new THREE.Group();
    cur={kind,q,plan,ox,oz,G,key:o.key||kind+q.id+'/'+(q.s||0),mine:!!o.mine,home:o.home,back:[q.x+Math.sin(q.h)*1.6,q.z-Math.cos(q.h)*1.6,q.h],level:-1};
    G.add(plan.R.mesh());G.position.y=DEEP;G.children[0].position.set(ox,0,oz);extras(plan.R,0,G);scene.add(G);
    const [a,b,c,d]=plan.size;E.room={x0:ox+a,x1:ox+b,z0:oz+c,z1:oz+d,y:DEEP,h:plan.h,hide:true,walls:plan.R.W.slice(),floor:plan.floor,key:cur.key,ray:(...a)=>seen(...a)};
    if(!plan.floor){furnish(plan.R.F,DEEP);folk(plan.people,DEEP);}
    E.hemi.intensity=2.5;const s=plan.start;api.place(ox+s[0],oz+s[1],DEEP+(s[3]||0),s[2]);api.toast(kind==='flats'?T.indoors.stairs:kind==='house'?(o.guest?T.home.guest+o.guest:T.home.welcome):T.indoors.hello[kind]||T.indoors.hello.office,3.5);api.beep([[196,.07],[262,.1]],'triangle',.05);
    if(plan.floor)storey();
  }
  function storey(){const pl=cur.plan,k=Math.max(0,Math.min(pl.n-1,Math.round((body.y-DEEP)/pl.fh)));if(k===cur.level)return;cur.level=k;if(cur.flatG){scene.remove(cur.flatG);cur.flatG.traverse(m=>m.geometry?.dispose());}
    const F=pl.flat(k),G=cur.flatG=new THREE.Group();const m=F.mesh();cur.flatB=F.A;m.position.set(cur.ox,0,cur.oz);G.add(m);G.position.y=DEEP+k*pl.fh;extras(F,0,G);
    for(const s of [-1,1]){const p=sign('№ '+pl.flatNo(k,s),.3,.16,160,84,'700 60px Arial,sans-serif','#2a1a14','#e6cf8a');p.material=new THREE.MeshBasicMaterial({map:p.material.map});p.position.set(cur.ox+s*1.79,1.85,cur.oz+1.44);p.rotation.y=-s*Math.PI/2;G.add(p);}
    const f=sign(T.indoors.floor+(k+1),.7,.3,256,110,'700 60px Arial,sans-serif','#7a2a24','#e4e0d4');f.material=new THREE.MeshBasicMaterial({map:f.material.map});f.position.set(cur.ox+.95,2.15,cur.oz-.31);G.add(f);
    scene.add(G);E.room.walls=pl.R.W.concat(F.W);furnish(F.F,G.position.y);folk(pl.folk(k),G.position.y);}
  function leave(quiet){
    if(!cur)return;for(const p of cur.folk||[])people.remove(p);for(const G of [cur.G,cur.flatG])if(G){scene.remove(G);G.traverse(m=>m.geometry?.dispose());}Promise.resolve(FURN).then(F=>{if(F&&!cur)for(const n in F.sets)F.sets[n].visible=false;});
    const b=cur.back;cur=null;E.room=null;E.hemi.intensity=E.hemiOut;if(quiet)return;const q=E.freeSpot(b[0],b[1]);api.place(q[0],q[1],null,b[2]);api.beep([[262,.07],[196,.1]],'triangle',.05);
  }
  // ---- owning a home
  const cell=30,grid=new Map();for(const q of P.plates||[])if(q[4]>0){const k=Math.floor(q[0]/cell)+','+Math.floor(q[1]/cell);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(q);}
  const doors=[...(P.doors||[])],near2=(x,z,r)=>{let b=null,bd=r;for(const d of doors){const k=dist(d.x+Math.sin(d.h)*.7,d.z-Math.cos(d.h)*.7,x,z);if(k<bd){bd=k;b=d;}}return b;};
  const plateAt=(x,z)=>{let b=null,bd=3.1;const i=Math.floor(x/cell),j=Math.floor(z/cell);for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)for(const q of grid.get((i+a)+','+(j+c))||[]){const d=dist(q[0]+Math.sin(q[2])*.8,q[1]-Math.cos(q[2])*.8,x,z);if(d<bd){bd=d;b=q;}}return b;};
  const address=q=>(P.pstreets?.[q[5]]||T.home.house).replace('вулиця ','').replace('провулок ','пров. ')+', '+q[3],price=q=>Math.round((350+q[4]*5.5)*(dist(q[0],q[1],...(window.__town?LOC.home:[-250,-50]))<650?1.45:1)/10)*10,flatPrice=q=>620+(q.id%7)*30;
  let ask=null;
  function buy(key,name,cost,h){if(!ask||ask.key!==key||performance.now()-ask.t>7000){ask={key,t:performance.now()};return api.toast(`${name}: ${cost} ${T.money}. ${T.home.sure}`,6);}ask=null;if(S.money<cost)return api.toast(T.poor);api.pay(-cost);S.homes[key]={name,up:[],t:S.play||0,...h};api.save();api.big(T.home.bought,name);api.changed?.();return true;}
  function outside(){
    const o=plateAt(body.x,body.z);
    if(o){const key=address(o),mine=S.homes[key],q={x:o[0],z:o[1],h:o[2],id:key};if(mine)return {label:T.use.home+' · '+key,run:()=>enter('house',q,{up:mine.up,mine:true,home:key,key:'h:'+key})};
      const g=api.friendHome?.(key);if(g)return {label:T.use.visit+' · '+g.name,run:()=>enter('house',q,{up:g.up,key:'h:'+key,guest:g.name})};
      return {label:`${T.use.buyHome} · ${key} · ${price(o)}`,weak:1,run:()=>buy(key,key,price(o),{x:o[0],z:o[1]})};}
    const d=near2(body.x,body.z,2.6);if(d)return {label:d.k==='flats'?T.use.stairs+' '+d.s:T.use.enter+(d.name?' · '+d.name:''),run:()=>enter(d.k,d)};
    return null;
  }
  function inside(){
    const pl=cur.plan,e=pl.exit;if(near(e[0],e[1],1.25)&&(!pl.floor||body.y<DEEP+.3))return {label:T.use.shopOut,run:()=>leave()};
    if(cur.kind==='house'&&cur.mine){const h=S.homes[cur.home],rent=Math.min(400,Math.floor(((S.play||0)-(h.t||0))/60*4));
      if(near(...pl.bed,1.5))return {label:T.use.sleep,run(){S.coffee=120;document.querySelector('#fade')?.classList.add('on');setTimeout(()=>{document.querySelector('#fade')?.classList.remove('on');api.toast(T.home.slept+(rent>4?' '+T.home.rent+rent+' '+T.money:''),5);if(rent>4){h.t=S.play||0;api.pay(rent);}api.save();},1100);}};
      if(pl.boombox&&near(...pl.boombox,1.4))return {label:T.use.radio,run(){api.dance();api.toast(pick(T.home.dance));}};
      if(pl.wine&&near(...pl.wine,1.4))return {label:T.use.wine,run(){S.coffee=Math.max(S.coffee,60);api.toast(pick(T.home.wine));api.beep([[523,.06],[440,.06],[523,.12]],'sine',.05);}};
      const next=FURNISH.find(f=>!h.up.includes(f[0]));if(next&&near(...pl.shop,1.7))return {label:`${T.use.buy} · ${T.home.things[next[0]]} ${next[1]}`,run(){if(S.money<next[1])return api.toast(T.poor);api.pay(-next[1]);h.up.push(next[0]);api.save();api.changed?.();const [x,z,yw]=[body.x,body.z,api.yaw()],q=cur.q,k=cur.home;enter('house',q,{up:h.up,mine:true,home:k,key:'h:'+k});api.place(x,z,DEEP,yw);api.toast(T.home.brought[next[0]],4.5);}};}
    const p=(cur.folk||[]).map(p=>[dist(p.x,p.z,body.x,body.z),p]).filter(q=>q[0]<1.9).sort((a,b)=>a[0]-b[0])[0]?.[1];if(p)return {label:T.use.talk+' · '+p.name,run:()=>chat(p)};
    if(pl.floor){const s=body.x<cur.ox?-1:1,k=cur.level;if(Math.abs(body.x-cur.ox)<3.5&&Math.abs(body.x-cur.ox)>1&&Math.abs(body.z-cur.oz-.7)<1.3){const no=pl.flatNo(k,s),name=T.home.flat+no,key='f:'+cur.q.id+'/'+no,mine=S.homes[key];if(mine)return {label:T.use.sleep+' · '+name,run(){S.coffee=120;api.save();api.toast(T.home.slept);}};return {label:`${T.use.buyFlat} ${no} · ${flatPrice(cur.q)}`,run:()=>buy(key,name,flatPrice(cur.q),{x:cur.q.x,z:cur.q.z})};}}
    return null;
  }
  function chat(p){const o=p.indoors,L=T.indoors;api.say(p,pick(o.pupil?L.pupil:o.teach?L.teach:o.sick?L.sick:o.doc?L.doc:o.clerk?L.office:o.queue?L.queue:L.flat));}
  // First wall, floor, ceiling or wardrobe between two points of the interior: the distance, with a margin of r.
  function seen(x,y,z,dx,dy,dz,max,r=.13){
    let best=max;if(!cur)return best;const D=[dx,dy,dz].map(v=>Math.abs(v)<1e-6?1e-6:v);
    for(const [B,y0] of [[cur.plan.R.A,DEEP],[cur.flatB,DEEP+(cur.level||0)*(cur.plan.fh||0)]])if(B){const o=[x,y-y0,z];
      for(const b of B){let q=r;if(o[0]>b[0]-r&&o[0]<b[3]+r&&o[1]>b[1]-r&&o[1]<b[4]+r&&o[2]>b[2]-r&&o[2]<b[5]+r)q=0;let t0=0,t1=best;
        for(let i=0;i<3&&t0<t1;i++){const u=(b[i]-q-o[i])/D[i],v=(b[i+3]+q-o[i])/D[i];t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v));}
        if(t0<t1&&t0>0)best=t0;}}
    return best;}
  let cry=0;
  function update(dt,t){
    if(!cur)return;if(cur.plan.floor)storey();
    for(const p of cur.folk||[]){const o=p.indoors;p.pose=o.sit?POSE.sit(t,p.seed):o.teach||o.doc?POSE.talk(t,p.seed):POSE.idle(t,p.seed);}
    if((cry-=dt)<0){cry=6+Math.random()*9;const c=(cur.folk||[]).filter(p=>dist(p.x,p.z,body.x,body.z)<5);if(c.length&&Math.random()<.6)chat(pick(c));}
  }
  return {enter,leave,outside,inside,update,doors,address,price,plateAt,get current(){return cur;}};
}
