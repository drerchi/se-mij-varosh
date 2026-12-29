// Townspeople: realistic bodies from the Microsoft Rocketbox library (MIT licence), prepared by citytools/avatars.
// Everyone of one body type is drawn in a single call; joints are posed here and sent to the GPU as a small texture.
// Local axes: +z is forward, y up, feet at 0. The character's left is +x.
import * as THREE from 'three';
import {later} from './realm.js?v=f2e68338';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),lathe=(pts,seg=12,sx=1,sz=1)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),seg).scale(sx,1,sz);
export const tint=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),k=new THREE.Color(c);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
// Two boxes with a face in one and the same plane flicker, phones most of all. The face of the smaller box comes 4 mm forward.
export function untangle(L){
  const B=[];for(const g of L){const p=g.attributes.position;if(p.count!==24)continue;g.computeBoundingBox();const a=g.boundingBox.min.toArray(),b=g.boundingBox.max.toArray();let ok=true;for(let i=0;i<72&&ok;i++){const v=p.array[i],k=i%3;ok=Math.abs(v-a[k])<1e-4||Math.abs(v-b[k])<1e-4;}
    if(ok){const c=g.attributes.color?.array;B.push({g,f:[a,b],o:[a.slice(),b.slice()],c:c?(c[0]*64|0)*4096+(c[1]*64|0)*64+(c[2]*64|0):0,v:(b[0]-a[0])*(b[1]-a[1])*(b[2]-a[2])});}}
  B.sort((p,q)=>q.v-p.v);
  for(let i=1;i<B.length;i++){const q=B[i];for(let k=0;k<3;k++)for(const s of [0,1]){const u=(k+1)%3,w=(k+2)%3,d=s?1:-1;let to=q.o[s][k],hit=false;
      for(let j=0;j<i;j++){const p=B[j];if(p.c===q.c||Math.abs(p.o[s][k]-q.o[s][k])>.0025||Math.min(p.o[1][u],q.o[1][u])-Math.max(p.o[0][u],q.o[0][u])<.003||Math.min(p.o[1][w],q.o[1][w])-Math.max(p.o[0][w],q.o[0][w])<.003)continue;hit=true;to=s?Math.max(to,p.f[s][k]+.004):Math.min(to,p.f[s][k]-.004);}
      if(!hit)continue;const P=q.g.attributes.position.array,at=q.o[s][k];for(let i3=k;i3<72;i3+=3)if(Math.abs(P[i3]-at)<1e-4)P[i3]=to;q.f[s][k]=to;}
    q.g.boundingBox=null;}
  return L;
}
export const merge=list=>mergeGeometries(list.map(g=>{const q=g.index?g.toNonIndexed():g;q.deleteAttribute('uv');return q;}));
const Q=()=>new THREE.Quaternion(),DOWN=V(0,-1,0);
// ---- body data --------------------------------------------------------------------------
let META=null,BIN=null;const NJ=22,ix={};
export async function loadAvatars(){
  const [m,b]=await Promise.all([fetch('./avatars.json?v=a8a0b028').then(r=>r.json()),fetch('./avatars.bin?v=164f2bf9').then(r=>r.arrayBuffer())]);META=m;BIN=b;m.joints.forEach((j,i)=>ix[j]=i);
  for(const n in m.models){const q=m.models[n];q.name=n;q.sex=/Female/.test(n)?'f':'m';q.bind=q.bind.map(p=>V(...p));
    const dir=(a,b)=>q.bind[ix[b]].clone().sub(q.bind[ix[a]]).normalize(),al=(a,b)=>Q().setFromUnitVectors(dir(a,b),DOWN);
    q.align={L_UpperArm:al('L_UpperArm','L_Forearm'),L_Forearm:al('L_Forearm','L_Hand'),R_UpperArm:al('R_UpperArm','R_Forearm'),R_Forearm:al('R_Forearm','R_Hand'),L_Thigh:al('L_Thigh','L_Calf'),L_Calf:al('L_Calf','L_Foot'),R_Thigh:al('R_Thigh','R_Calf'),R_Calf:al('R_Calf','R_Foot')};
    q.head=q.bind[ix.Head];q.hip=q.bind[0].y;}
}
const view=(T,[o,n])=>new T(BIN,o,n);
export function bodyGeometry(q,index='near'){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(view(Int16Array,q.pos),4));g.setAttribute('normal',new THREE.BufferAttribute(view(Int8Array,q.nor),4,true));g.setAttribute('uv',new THREE.BufferAttribute(view(Uint16Array,q.uv),2,true));
  if(q.si){g.setAttribute('joints',new THREE.BufferAttribute(view(Uint8Array,q.si),4));g.setAttribute('weights',new THREE.BufferAttribute(view(Uint8Array,q.sw),4,true));}
  g.setIndex(new THREE.BufferAttribute(view(Uint16Array,q[index]),1));g.boundingSphere=new THREE.Sphere(V(0,.9,0),2);return g;
}
export function prop(name,scale=1){ // rooster, hen, dog: a still textured mesh; z is up in these files
  const q=META.props[name],p=view(Int16Array,q.pos),n=view(Int8Array,q.nor),g=new THREE.BufferGeometry(),P=new Float32Array(q.v*3),N=new Float32Array(q.v*3);
  for(let i=0;i<q.v;i++){P.set([p[i*4]/1e4*scale,p[i*4+2]/1e4*scale,-p[i*4+1]/1e4*scale],i*3);N.set([n[i*4]/127,n[i*4+2]/127,-n[i*4+1]/127],i*3);}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(view(Uint16Array,q.uv),2,true));g.setIndex(new THREE.BufferAttribute(view(Uint16Array,q.near),1));g.computeBoundingBox();g.translate(0,-g.boundingBox.min.y,0);
  return new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:texture('./av/'+name+'.webp',1),roughness:.9}));
}
const lite=!!globalThis.__touch,texs={};
function texture(url,full){ // phones get half-size pictures
  if(texs[url])return texs[url];const t=texs[url]=new THREE.Texture();t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.flipY=true;const i=new Image();let n=0;if('fetchPriority' in i)i.fetchPriority='high';
  i.onerror=()=>later(()=>{i.src=url+(url.includes('?')?'&':'?')+'r='+n;},Math.min(15000,600*2**n++)); // a weak connection: ask again until it comes
  i.onload=()=>{if(lite&&!full){const c=document.createElement('canvas');const d=window.__tiny?3:2;c.width=i.width/d|0;c.height=i.height/d|0;c.getContext('2d').drawImage(i,0,0,c.width,c.height);t.image=c;}else t.image=i;t.needsUpdate=true;};i.src=url;return t;
}
// ---- things people wear or carry ----------------------------------------------------------
const flowers=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#e4e4e4';g.fillRect(0,0,256,256);let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0;i<46;i++){const x=r()*256,y=r()*256,k=5+r()*8;for(const [a,b] of [[0,0],[256,0],[-256,0],[0,256],[0,-256]]){g.fillStyle=['#fff6e0','#ffd0c4','#fff0a8','#ffffff'][i%4];for(let q=0;q<5;q++){g.beginPath();g.arc(x+a+Math.cos(q*1.257)*k*.7,y+b+Math.sin(q*1.257)*k*.7,k*.55,0,7);g.fill();}g.fillStyle='#8a5a2a';g.beginPath();g.arc(x+a,y+b,k*.35,0,7);g.fill();}g.fillStyle='#7f9a78';g.fillRect((x+18)%256,(y+9)%256,3,9);}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,2);t.colorSpace=THREE.SRGBColorSpace;return t;})();
const ball=(r,x,y,z,sx=1,sy=1,sz=1,a=10,b=8)=>new THREE.SphereGeometry(r,a,b).scale(sx,sy,sz).translate(x,y,z);
const joinUV=l=>mergeGeometries(l.map(g=>g.index?g.toNonIndexed():g));
function pleats(pts,seg,n,amp){const g=lathe(pts,seg),p=g.attributes.position;const lo=pts[0][1],hi=pts[pts.length-1][1];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),k=1+amp*(hi-p.getY(i))/(hi-lo)*Math.sin(a*n);p.setX(i,x*k);p.setZ(i,z*k);}g.computeVertexNormals();return g;}
const SHAPES={
  // A headscarf tied under the chin; it follows the skull closely and leaves the face open.
  kerchief:joinUV([new THREE.SphereGeometry(.116,26,18,Math.PI/2+.86,Math.PI*2-1.72,0,Math.PI*.8).scale(.86,1.18,1.08).translate(0,.112,.012),lathe([[.0,-.03],[.06,-.015],[.075,.035]],14,.95,1).translate(0,-.035,.0),new THREE.ConeGeometry(.07,.2,4).rotateX(Math.PI*.94).scale(1,1,.3).translate(0,-.03,-.1),ball(.017,0,-.03,.082,1.4,1,1),ball(.012,.02,-.06,.082,.8,2.4,.6),ball(.012,-.02,-.06,.082,.8,2.4,.6)]),
  hat:joinUV([lathe([[.172,.004],[.176,.0],[.178,.008],[.1,.014],[.104,.05],[.098,.105],[.05,.122],[0,.112]],26,.94,1.08).rotateX(-.1).translate(0,.165,.012)]),
  cap:joinUV([new THREE.SphereGeometry(.112,20,10,0,6.2832,0,1.45).scale(.88,.95,1.08).translate(0,.13,.012),new THREE.CylinderGeometry(.072,.078,.012,16,1,false,-1.4,2.8).translate(0,.138,.095)]),
  basket:joinUV([lathe([[0,-.2],[.11,-.2],[.15,0],[.135,0],[.1,-.18],[0,-.18]],16,1.2,.85).translate(0,-.26,0),new THREE.TorusGeometry(.125,.01,5,16,Math.PI).scale(1,1.75,1).translate(0,-.26,0)]),
  skirt:pleats([[.33,-.78],[.325,-.75],[.255,-.4],[.185,-.06],[.155,.08]],54,13,.09),
  // A bottle of cola and a paper twist of sunflower seeds, held in the right hand (the hand hangs along -y).
  cola:joinUV([lathe([[0,-.13],[.031,-.13],[.033,-.09],[.029,-.055],[.033,-.01],[.03,.035],[.013,.085],[.013,.1],[0,.1]],14).translate(0,-.1,.045)]),
  colaLabel:joinUV([new THREE.CylinderGeometry(.0338,.0335,.05,14,1,true).translate(0,-.125,.045),new THREE.CylinderGeometry(.0145,.0145,.018,10).translate(0,.004,.045)]),
  seeds:joinUV([lathe([[0,-.09],[.012,-.09],[.042,.03],[.038,.03],[0,-.02]],10).translate(0,-.08,.04)]),
  phone:joinUV([new THREE.BoxGeometry(.072,.148,.009).translate(.012,-.085,.042)]),
  apron:new THREE.CylinderGeometry(.186,.292,.56,14,1,true,-.72,1.44).scale(1,1,.98).translate(0,-.27,.02),
};
const PRINT=new Set(['kerchief','skirt']);
const e1=new THREE.Euler(),m1=new THREE.Matrix4(),q1=Q(),q2=Q(),v1=V(),v2=V(1,1,1);
const eul=(q,x,y=0,z=0)=>q.setFromEuler(e1.set(x,y,z));
// ---- posing: every pose ends up as one rotation per joint, relative to the bind pose ---------
const D=Array.from({length:NJ},Q),off=V(),K=Array.from({length:16},Q);
function fromNumbers(p,B){ // the hand-written poses below
  const [pel,tor,hd,arm,fore,th,ca,mid]=K;
  eul(pel,p.lean||0,p.twist||0,p.sway||0);tor.copy(pel).multiply(eul(q1,p.bend||0,-(p.twist||0)*1.6));hd.copy(tor).multiply(eul(q1,(p.nod||0)-(p.bend||0)*.6,p.look||0));
  D[0].copy(pel);D[ix.Spine].slerpQuaternions(pel,tor,.35);D[ix.Spine1].slerpQuaternions(pel,tor,.7);D[ix.Spine2].copy(tor);D[ix.Neck].slerpQuaternions(tor,hd,.5);D[ix.Head].copy(hd);
  for(const [S,s,A] of [['R_',1,p.armR||[0,0,0]],['L_',-1,p.armL||[0,0,0]]]){
    D[ix[S+'Clavicle']].copy(tor);arm.copy(tor).multiply(eul(q1,-(A[0]||0),0,-s*(A[1]||.09)));D[ix[S+'UpperArm']].copy(arm).multiply(B.align[S+'UpperArm']);
    fore.copy(arm).multiply(eul(q1,-(A[2]||.12)));D[ix[S+'Forearm']].copy(fore).multiply(B.align[S+'Forearm']);D[ix[S+'Hand']].copy(D[ix[S+'Forearm']]);}
  for(const [S,s,L] of [['R_',1,p.legR||[0,0]],['L_',-1,p.legL||[0,0]]]){
    th.copy(pel).multiply(eul(q1,-L[0],0,-s*(L[2]||0)));D[ix[S+'Thigh']].copy(th).multiply(B.align[S+'Thigh']);ca.copy(th).multiply(eul(q1,L[1]));D[ix[S+'Calf']].copy(ca).multiply(B.align[S+'Calf']);
    mid.copy(ca).multiply(eul(q1,L[0]-L[1]+(L[3]||0)));D[ix[S+'Foot']].copy(mid);D[ix[S+'Toe0']].copy(mid);}
  off.set(0,p.bob||0,0);
}
function fromClip(name,u,B){ // recorded movement
  const c=META.clips[name],n=c.n;c.Q??=view(Int16Array,c.q);c.H??=view(Float32Array,c.h);u=((u%1)+1)%1*n;const a=Math.floor(u)%n,b=(a+1)%n,k=u-Math.floor(u);
  for(let j=0;j<NJ;j++){const p=(a*NJ+j)*4,q=(b*NJ+j)*4;D[j].set(c.Q[p]/32767,c.Q[p+1]/32767,c.Q[p+2]/32767,c.Q[p+3]/32767);q1.set(c.Q[q]/32767,c.Q[q+1]/32767,c.Q[q+2]/32767,c.Q[q+3]/32767);D[j].slerp(q1,k);}
  const s=B.hip/(c.base??=META.models[name[0]==='f'?'Female_Adult_01':'Male_Adult_01'].hip),y=c.H[a*3+1]*(1-k)+c.H[b*3+1]*k;off.set((c.H[a*3]*(1-k)+c.H[b*3]*k)*s,y*s-B.hip,(c.H[a*3+2]*(1-k)+c.H[b*3+2]*k)*s);
}
const JP=Array.from({length:NJ},()=>V());
function solve(B,quats,o){for(let j=0;j<NJ;j++){const p=META.parents[j];if(p<0)JP[0].copy(B.bind[0]).add(o);else JP[j].copy(B.bind[j]).sub(B.bind[p]).applyQuaternion(quats[p]).add(JP[p]);}}
// ---- poses -------------------------------------------------------------------------------
const S=Math.sin,TAU=Math.PI*2,len=n=>META.clips[n].n/META.clips[n].fps,loop=(m,f,t)=>({m,f,t});
// Small habits: every person goes through recorded clips in his own order, mostly calm ones.
const rnd=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);};
function habit(t,s,calm,rare,share,slot=7){const u=t+s*13.7,n=Math.floor(u/slot),k=rnd(n,s),L=k<share?rare:calm,c=L[Math.floor(rnd(n+.5,s+3)*L.length)%L.length];return {m:'m_'+c,f:'f_'+c,t:u-n*slot,...(c.startsWith('cell_phone')?{phone:1}:{})};}
const CALM=['idle_neutral_01','idle_breathe_01','idle_neutral_02','idle_neutral_03','idle_look_around_01'],RARE=['idle_scratch_head_01','idle_touch_face_01','idle_waiting_01','idle_stretch_arms_01','idle_shake_leg_01','idle_yawn_01'],PHONE=['cell_phone_textmessage','cell_phone_textmessage','cell_phone_talk_01'],
  SPEAK=['gestic_talk_neutral_01','gestic_talk_neutral_02','gestic_talk_relaxed_01','gestic_talk_self_assured_01'],HEAR=['gestic_listen_neutral_01','gestic_listen_accept_01','gestic_laugh_loud','gestic_shrug_01'],SITS=['sit_chair_idle_neutral_01','sit_chair_idle_look_around','sit_chair_idle_relaxed_01','sit_chair_gestic_thoughtful'];
const gait=k=>ph=>({gait:k,ph});
export const POSE={
  idle:(t,s=0)=>s%5>3.6?habit(t,s,PHONE,CALM,.3,11):habit(t,s,CALM,RARE,.26),
  walk:gait('walk'),stroll:gait('stroll'),run:gait('run'),sprint:gait('run'), // the clip and the length of the step follow the real speed, see step() below
  // u: 1 going up, 0 at the top, -1 coming down
  air:(u=0)=>{const a=Math.max(0,u),b=Math.max(0,-u);return {lean:.1+a*.1-b*.06,armR:[.2+a*1.1-b*.5,.35+b*.75,.8],armL:[-.35+a*.3+b*.2,.4+b*.75,.75],legR:[.95-b*.45,1.25-b*.7,.05,.25],legL:[-.12+b*.42,.75-b*.25+a*.2,.05,.45]};},
  jet:(t,f)=>({lean:.12+f*.75,nod:-.1-f*.55,armR:[.35-f*.3,.35,.75-f*.4],armL:[.35-f*.3,.35,.75-f*.4],legR:[.05+S(t*3)*.05,.35],legL:[-.05-S(t*3)*.05,.5]}),
  sit:(t,s=0)=>habit(t,s,SITS,SITS,0,9),
  crouch:(t,s=0)=>loop('m_crouch_idle','f_crouch_idle',t+s*5),
  fly:st=>({lean:.75,nod:-.6,armR:[1.2+st*.1,.12,.5],armL:[1.2-st*.1,.12,.5],legR:[1.5,1.9],legL:[1.5,1.9]}), // low over the tank
  bike:(ph,st)=>({lean:.34,nod:-.28,armR:[1.02+st*.12,.03,.22],armL:[1.02-st*.12,.03,.22],legR:[1.0+S(ph)*.42,1.12-S(ph+.9)*.5],legL:[1.0-S(ph)*.42,1.12+S(ph+.9)*.5]}),
  sell:(t,s=0)=>habit(t,s,[...SPEAK,'idle_neutral_02','idle_look_around_01'],['idle_waiting_01','claphands_01','gestic_talk_excited_01'],.2,6),
  talk:(t,s=0)=>habit(t,s,SPEAK,HEAR,.45,5.5),cheer:(t,s=0)=>loop('m_cheer_01','f_cheer_01',t+s*3),
  wave:(t)=>loop('m_wave_01','f_wave_01',t),shout:(t)=>loop('m_gestic_talk_angry_01','f_gestic_talk_angry_01',t),dance:(t,s=0)=>loop('m_dancing_cool','f_dancing_neutral',t+s),
  sitCrack:(t,s=0)=>nibble(t*1.25+s*3,1),sitSip:(t,s=0)=>nibble(t*.33+s*3,1,.55),crack:(t,s=0)=>nibble(t*1.25+s*3,0),sip:(t,s=0)=>nibble(t*.33+s*3,0,.55),
  throwing:k=>({lean:.1+(1-k)*.12,twist:-.35+(1-k)*.7,armR:[.5+k*2.1,.3,.35+k*.9],armL:[.8,.3,.5],legR:[-.25,.15],legL:[.35,.2]}),
  stab:k=>{const a=Math.sin(Math.min(1,k)*Math.PI);return {lean:.12+a*.22,twist:-.3+a*.45,armR:[.75+a*.65,.05,.9-a*.75],armL:[.9+a*.6,-.1,.8-a*.6],legR:[-.35-a*.15,.15],legL:[.5+a*.2,.4]};},
  // left: seconds until he stands again; the last one goes into getting up: sits, kneels, rises
  fallen:(left=9)=>left>1.15?{down:1,lean:-1.5,bob:-.78,armR:[2.4,.9,.3],armL:[2.2,.8,.3],legR:[.35,.3,.1],legL:[.1,.2,.15]}:left>.8?{down:1,lean:-.45,bend:.5,bob:-.74,armR:[-.55,.35,.15],armL:[.5,.3,.7],legR:[1.55,1.1,.1],legL:[1.35,.5,.12]}:left>.42?{down:1,lean:.55,bob:-.5,armR:[.75,.1,.35],armL:[.6,.15,.6],legR:[-.35,1.35],legL:[1.5,1.55]}:{lean:.4,bend:.15,armR:[.45,.12,.5],armL:[.5,.12,.6],legR:[.5,.95],legL:[.75,1.1]},
};
// ---- steps ---------------------------------------------------------------------------------
// The recorded walks and runs in order of speed. Neighbouring ones are mixed by the real speed, and the cycle turns by the
// ground actually covered, so a foot on the ground stays where it was put.
const has=n=>!!META.clips[n];
const LADDER={},EXTRA={cool:'walk_cool_01',second:'walk_neutral_02',third:'walk_neutral_03',hurt:'walk_injured',drunk:'walk_drunk',old:'walk_slow_01'};
function ladder(sex,style){const key=sex+style;if(LADDER[key])return LADDER[key];const x=EXTRA[style],L=[style==='old'?'walk_slow_01':'walk_stroll_01',x||'walk_neutral_01','walk_fast_01','run_slow_01','run_neutral_01','run_fast_01'];if(style==='hurt')L.splice(0,6,'walk_injured','run_injured');if(style==='drunk')L.splice(0,3,'walk_drunk');
  const out=[];for(const n of new Set(L)){let q=sex+'_'+n;if(!has(q))q='m_'+n;if(!has(q))continue;const c=META.clips[q];c.lead??=lead(q);out.push({n:q,v:c.travel/(c.n/c.fps),d:c.travel});}
  out.sort((a,b)=>a.v-b.v);return LADDER[key]=out;}
// Where in the clip the left foot is farthest in front of the right one: from there all clips count their cycle.
function lead(name){const c=META.clips[name],B=META.models[name[0]==='f'?'Female_Adult_01':'Male_Adult_01'];let a=0,b=0;for(let i=0;i<c.n;i++){fromClip(name,i/c.n,B);solve(B,D,off);const z=JP[ix.L_Foot].z-JP[ix.R_Foot].z,w=i/c.n*TAU;a+=z*Math.cos(w);b+=z*Math.sin(w);}return Math.atan2(b,a)/TAU;}
const D2=Array.from({length:NJ},Q),off2=V();
function step(p,B,o,dt,scale){
  const v=p.spd,k=B.hip/(META.models.Male_Adult_01.hip)*scale,L=ladder(B.sex,o.style||p.style||''),u=v/k;let i=0;while(i<L.length-2&&u>L[i+1].v)i++;
  const A=L[i],Z=L[i+1]||A;let m=Z===A?0:Math.max(0,Math.min(1,(u-A.v)/(Z.v-A.v)));m=m*m*(3-2*m);const stride=(A.d+(Z.d-A.d)*m)*k;
  p.cyc=((p.cyc??Math.random())+Math.min(v/stride,2.7)*dt)%1;p.airy=u>2.2;
  if(m<.98){fromClip(A.n,p.cyc+META.clips[A.n].lead,B);if(m>.02){for(let j=0;j<NJ;j++)D2[j].copy(D[j]);off2.copy(off);fromClip(Z.n,p.cyc+META.clips[Z.n].lead,B);for(let j=0;j<NJ;j++)D[j].slerpQuaternions(D2[j],D[j],m);off.lerpVectors(off2,off,m);}}else fromClip(Z.n,p.cyc+META.clips[Z.n].lead,B);
  if(v<.45){const w=1-v/.45;for(let j=0;j<NJ;j++)D2[j].copy(D[j]);off2.copy(off);const n=B.sex+'_idle_neutral_01';fromClip(n,(p.seed+p.age)/len(n),B);for(let j=0;j<NJ;j++)D[j].slerpQuaternions(D2[j],D[j],w);off.lerpVectors(off2,off,w);}
}
// Two-bone reach: moves the ankle by dy and bends the knee the way it already bends.
const a1=V(),a2=V(),a3=V(),a4=V(),a5=V(),r1=Q();
function reach(X,h,k,f,t,dy){
  const H=JP[h],Kn=JP[k],A=JP[f],l1=a1.subVectors(Kn,H).length(),l2=a2.subVectors(A,Kn).length();a3.copy(A);a3.y+=dy;a3.sub(H);const d=Math.min(a3.length(),(l1+l2)*.9995);a3.normalize();
  const x=(l1*l1-l2*l2+d*d)/(2*d),y=Math.sqrt(Math.max(0,l1*l1-x*x));a4.copy(a1).addScaledVector(a3,-a1.dot(a3));a4.z+=.02;a4.addScaledVector(a3,-a4.dot(a3)).normalize(); // which way the knee points
  a4.multiplyScalar(y).addScaledVector(a3,x);r1.setFromUnitVectors(a5.copy(a1).normalize(),a1.copy(a4).normalize());X[h].premultiply(r1);
  a3.multiplyScalar(d).sub(a4);r1.setFromUnitVectors(a2.normalize(),a3.normalize());X[k].premultiply(r1);const tx=JP[t].x-A.x,ty=JP[t].y-A.y,tz=JP[t].z-A.z;Kn.copy(H).add(a4);A.copy(Kn).addScaledVector(a3,l2);JP[t].set(A.x+tx,A.y+ty,A.z+tz);
}
const LEGS=[['L_Thigh','L_Calf','L_Foot','L_Toe0'],['R_Thigh','R_Calf','R_Foot','R_Toe0']],X=Array.from({length:NJ},Q);
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a)),lim=(v,a,b)=>v<a?a:v>b?b:v;
// Hand to mouth and back: seeds quickly, a drink slowly with a pause. On a bench (sit) or standing.
function nibble(u,sit,rest=.25){ // feet: they may look for the ground
  const k=Math.max(0,Math.min(1,(S(u*2)+1-rest*1.2)*1.4)),m=k*k*(3-2*k),a=S(u*.37)*.12;
  return {feet:!sit,...(sit?{bob:-.46,lean:-.05,bend:.12+a*.3,legR:[1.5,1.52,.1],legL:[1.42,1.36,.14]}:{sway:a*.15,legR:[.05,.06],legL:[-.03,.05]}),look:a*2,nod:.05-m*.12,armR:[.45+m*.52,.12+m*.12,1.35+m*.95],armL:sit?[.75,.1,.75]:[.15,.1,.35]};}
// One modelled head on a sculpted body: solves the arms and legs towards given points and hands back the joints,
// so that statues.js can model clothes, boots and hands around them.
export function sculpt(model,pose,aim={},keep=['Head','Neck']){
  const B=META.models[model];fromNumbers(pose,B);solve(B,D,off);
  const limb=(a,b,c,goal,pole)=>{const A=JP[ix[a]].clone(),l1=B.bind[ix[a]].distanceTo(B.bind[ix[b]]),l2=B.bind[ix[b]].distanceTo(B.bind[ix[c]]),to=goal.clone().sub(A),d=Math.min(to.length(),(l1+l2)*.998);to.normalize();
    const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x)),up=pole.clone().sub(to.clone().multiplyScalar(pole.dot(to))).normalize(),E=A.clone().addScaledVector(to,x).addScaledVector(up,h),W=A.clone().addScaledVector(to,d);
    D[ix[a]].setFromUnitVectors(B.bind[ix[b]].clone().sub(B.bind[ix[a]]).normalize(),E.clone().sub(A).normalize());D[ix[b]].setFromUnitVectors(B.bind[ix[c]].clone().sub(B.bind[ix[b]]).normalize(),W.clone().sub(E).normalize());};
  for(const [k,a,b,c] of [['handR','R_UpperArm','R_Forearm','R_Hand'],['handL','L_UpperArm','L_Forearm','L_Hand'],['footR','R_Thigh','R_Calf','R_Foot'],['footL','L_Thigh','L_Calf','L_Foot']])if(aim[k])limb(a,b,c,aim[k][0],aim[k][1]);
  solve(B,D,off);const J={};META.joints.forEach((n,j)=>J[n]={p:JP[j].clone(),q:D[j].clone()});
  const pos=view(Int16Array,B.pos),nor=view(Int8Array,B.nor),si=view(Uint8Array,B.si),sw=view(Uint8Array,B.sw),I=view(Uint16Array,B.near),uv=view(Uint16Array,B.uv),want=new Set(keep.map(n=>ix[n])),M=D.map((q,j)=>new THREE.Matrix4().makeRotationFromQuaternion(q).setPosition(B.bind[j].clone().applyQuaternion(q).negate().add(JP[j])));
  const main=i=>{let b=0,w=-1;for(let j=0;j<4;j++)if(sw[i*4+j]>w){w=sw[i*4+j];b=si[i*4+j];}return b;},P=[],N=[],a=V(),b=V(),n=V();
  for(let k=0;k<I.length;k+=3){if(uv[I[k]*2]>43700&&uv[I[k]*2+1]<32760)continue;if(![0,1,2].every(o=>want.has(main(I[k+o]))))continue;
    for(let o=0;o<3;o++){const i=I[k+o]*4;a.set(0,0,0);n.set(0,0,0);for(let j=0;j<4;j++){const u=sw[i+j]/255;if(!u)continue;const m=M[si[i+j]];a.addScaledVector(b.set(pos[i]/1e4,pos[i+1]/1e4,pos[i+2]/1e4).applyMatrix4(m),u);n.addScaledVector(b.set(nor[i],nor[i+1],nor[i+2]).transformDirection(m),u);}n.normalize();P.push(a.x,a.y,a.z);N.push(n.x,n.y,n.z);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return {head:g,J};
}
// ---- wardrobes ---------------------------------------------------------------------------
const pick=(a,r)=>a[Math.floor(r()*a.length)%a.length],SCARF=[0xb8312f,0x2f5d8a,0x3c7a4b,0xc98a2b,0x7a3d78,0xe8ddc8,0x274060,0x8a2b4a],SKIRT=[0x2f3646,0x4a3540,0x35483d,0x5a4638,0x6a2f38,0x2b3f5c],APRON=[0xf0ece2,0x7f9fbf,0xc9655d,0xe0cf9a,0x8fae82];
const gran=(r,o={})=>({model:pick(['Business_Female_03','Female_Adult_09','Female_Adult_02','Female_Adult_14'],r),kerchief:pick(SCARF,r),skirt:pick(SKIRT,r),apron:r()<.75?pick(APRON,r):0,old:1,scale:.9+r()*.05,wide:1.1+r()*.14,...o});
export const looks={
  hero:()=>({model:'Hero'}),
  granny:r=>r()<.3?{model:pick(['Baba_1','Baba_2','Baba_3'],r),apron:pick(APRON,r),scale:.91+r()*.04,wide:1.12}:gran(r),
  man:r=>({model:pick(['Male_Adult_01','Male_Adult_02','Male_Adult_06','Male_Adult_07','Male_Adult_09','Male_Adult_11','Male_Adult_20','Male_Adult_08'],r),scale:.97+r()*.06}),
  grandpa:r=>({model:pick(['Male_Adult_03','Male_Adult_05','Male_Adult_13','Male_Adult_14','Business_Male_04','Gardener_Male_01'],r),hat:r()<.45?pick([0x33402f,0x4a3a2c,0x25282b],r):0,cap:r()<.2?0x4a4a44:0,scale:.95+r()*.05,wide:1.04}),
  woman:r=>({model:pick(['Female_Adult_01','Female_Adult_02','Female_Adult_05','Female_Adult_07','Female_Adult_08','Female_Adult_11','Female_Adult_14','Female_Adult_15','Female_Adult_09'],r),scale:.97+r()*.05}),
  driver:()=>({model:'Male_Adult_14',cap:0x3a3f45,wide:1.14,scale:.98}),cashier:r=>({model:pick(['Female_Adult_01','Female_Adult_08'],r)}),
  boy:r=>({model:pick(['Male_Adult_01','Male_Adult_02','Male_Adult_07','Male_Adult_09'],r),scale:.93+r()*.06,wide:.96,cap:r()<.25?pick([0x20262d,0x8a2b2b,0x2c4a6a],r):0}),
  girl:r=>({model:pick(['Female_Adult_01','Female_Adult_05','Female_Adult_07','Female_Adult_08'],r),scale:.94+r()*.05,wide:.96}),
  kid:r=>({model:pick(['Male_Child_01','Female_Child_01'],r),scale:.8+r()*.18}),
  // Neighbours from Pidvynohradiv, dressed as in the street photographs of the town: bright gathered skirts, sports jackets.
  romni:r=>r()<.3?{model:'Romni_1',tone:1,scale:.95+r()*.05}:({model:pick(['Female_Adult_11','Female_Adult_07','Female_Adult_02'],r),skirt:pick([0x3f8f45,0x8a3f9a,0xc9403a,0x2f6fb0,0xd98a2b],r),kerchief:r()<.4?pick([0xc93a4a,0xe0a030,0x3a7a5a],r):0,print:1,tone:1,scale:.95+r()*.05}),
  rom:r=>({model:pick(['Male_Adult_10','Male_Adult_17','Wood_Male_01'],r),tone:1,scale:.97+r()*.05}),
  romKid:r=>({model:pick(['Male_Child_01','Female_Child_01'],r),tone:1,scale:.75+r()*.2}),
};
const PHRASE={}; // steps per recorded cycle: one full turn of ph is two steps
const LOOKS=[['Spine2',.12],['Neck',.45],['Head',1]];
const JOINTS=`#include <common>
      attribute vec4 joints,weights;attribute vec2 row;varying float vTone;uniform highp sampler2D uJ;mat4 sk;
      mat4 joint(float j){int x=int(j+.5)*3,y=int(row.x+.5);vec4 a=texelFetch(uJ,ivec2(x,y),0),b=texelFetch(uJ,ivec2(x+1,y),0),c=texelFetch(uJ,ivec2(x+2,y),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}`;
export class People{
  constructor(scene,max=120){
    this.max=max;this.list=[];this.bodies={};this.scene=scene;
    this.data=new Float32Array(NJ*3*4*max);this.tex=new THREE.DataTexture(this.data,NJ*3,max,THREE.RGBAFormat,THREE.FloatType);this.tex.needsUpdate=true;
    this.mesh={};this.n={};
    for(const k in SHAPES){const m=new THREE.InstancedMesh(SHAPES[k],new THREE.MeshStandardMaterial({roughness:.92,side:THREE.DoubleSide,map:PRINT.has(k)?flowers:null}),max);m.count=0;m.frustumCulled=false;m.receiveShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.setColorAt(0,new THREE.Color(1,1,1));scene.add(m);this.mesh[k]=m;}
    // Soft contact shadow under everyone (town shadows are not redrawn every frame).
    const g=new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2);
    this.blob=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,uniforms:{k:{value:.5}},vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 p;uniform float k;void main(){gl_FragColor=vec4(.05,.06,.09,k*pow(max(0.,1.-length(p)),1.3));}'}),max+80);
    this.blob.frustumCulled=false;this.blob.renderOrder=1;scene.add(this.blob);this.shade=[];
    this.c=new THREE.Color();this.root=new THREE.Matrix4();this.b=new THREE.Matrix4();
  }
  body(name){ // created the first time somebody of this type is close enough to be seen
    if(this.bodies[name])return this.bodies[name];const src=META.variants?.[name]||name,q=META.models[src]||META.models.Male_Adult_01,tex=this.tex;
    const mat=new THREE.MeshStandardMaterial({map:texture('./av/'+name+'.webp'),roughness:.82,alphaTest:.42,side:THREE.DoubleSide});
    mat.onBeforeCompile=s=>{s.uniforms.uJ={value:tex};s.vertexShader=s.vertexShader.replace('#include <common>',JOINTS)
      .replace('#include <beginnormal_vertex>','sk=joint(joints.x)*weights.x+joint(joints.y)*weights.y+joint(joints.z)*weights.z+joint(joints.w)*weights.w;vec3 objectNormal=mat3(sk)*normal.xyz;')
      .replace('#include <begin_vertex>','vec3 transformed=(sk*vec4(position*1e-4,1.)).xyz;vTone=row.y;');
      // Complexion: only pixels with the hue of skin are deepened, clothes and hair stay as they are.
      s.fragmentShader='varying float vTone;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      if(textureLod(map,vec2(.5),12.).a<.05)diffuseColor=vec4(.30,.27,.25,1.); // no picture (yet): a plain figure, never an invisible one
      {vec3 c=diffuseColor.rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=(mx-mn)/max(mx,.001),hue=(c.g-c.b)/max(mx-mn,.001);
        float skin=step(c.g,c.r)*step(c.b,c.g)*smoothstep(.18,.3,sat)*(1.-smoothstep(.86,.95,sat))*smoothstep(.02,.1,mx)*smoothstep(.02,.12,hue)*(1.-smoothstep(.62,.8,hue));diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.52,.45),skin*vTone);
        float shade=dot(c,vec3(.25,.65,.1));
        diffuseColor.rgb*=mix(vec3(.94,.965,1.),vec3(1.055,1.012,.98),smoothstep(.04,.78,shade));
        diffuseColor.rgb+=vec3(.012,.005,.002)*skin;
        }`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
          vec3 al=diffuseColor.rgb;
          float faceTint=smoothstep(.02,.13,al.r-al.b)*step(al.b,al.g)*step(al.g,al.r);
          roughnessFactor=mix(.89,.59,faceTint);
        `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
          totalEmissiveRadiance+=diffuseColor.rgb*vec3(.12,.095,.075)*edge;
        `);};mat.customProgramCacheKey=()=>'body4';
    const deep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:mat.map,alphaTest:.42,side:THREE.DoubleSide});deep.onBeforeCompile=s=>{s.uniforms.uJ={value:tex};s.vertexShader=s.vertexShader.replace('#include <common>',JOINTS).replace('#include <begin_vertex>','sk=joint(joints.x)*weights.x+joint(joints.y)*weights.y+joint(joints.z)*weights.z+joint(joints.w)*weights.w;vec3 transformed=(sk*vec4(position*1e-4,1.)).xyz;');};deep.customProgramCacheKey=()=>'bodyDeep';
    const make=k=>{const g=bodyGeometry(q,k);g.setAttribute('row',new THREE.InstancedBufferAttribute(new Float32Array(this.max*2),2).setUsage(THREE.DynamicDrawUsage));const m=new THREE.InstancedMesh(g,mat,this.max);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.frustumCulled=false;m.receiveShadow=true;m.castShadow=!!this.isLive;m.customDepthMaterial=deep;this.scene.add(m);return m;};
    return this.bodies[name]={q,near:make('near'),far:make('far'),a:0,b:0};
  }
  // Whatever stands between the camera and the hero, he shines through it: the parts that are covered are drawn once more, half transparent.
  ghost(M,ok){
    const Z=this.shine??={list:new Map()};for(const m of Z.list.values())m.visible=false;if(!ok)return;let m=Z.list.get(M);
    if(!m){const tex=this.tex,mat=new THREE.MeshBasicMaterial({map:M.material.map,transparent:true,opacity:.62,depthWrite:false,depthFunc:THREE.GreaterDepth,fog:false});
      mat.onBeforeCompile=s=>{s.uniforms.uJ={value:tex};s.vertexShader=s.vertexShader.replace('#include <common>',JOINTS)
        .replace('#include <begin_vertex>','sk=joint(joints.x)*weights.x+joint(joints.y)*weights.y+joint(joints.z)*weights.z+joint(joints.w)*weights.w;vec3 transformed=(sk*vec4(position*1e-4,1.)).xyz;vTone=row.y;')
        .replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=projectionMatrix*vec4(mvPosition.xyz*(1.-min(.6,.75/max(.8,length(mvPosition.xyz)))),1.);gl_Position.z=q.z/q.w*gl_Position.w;}'); // compared as if he stood 75 cm nearer, so that he never covers himself
        s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(textureLod(map,vec2(.5),12.).a<.05)diffuseColor.rgb=vec3(.3,.27,.25);diffuseColor.rgb=diffuseColor.rgb*.8+vec3(.07,.09,.12);diffuseColor.a=opacity;');};
      mat.customProgramCacheKey=()=>'ghost1';m=new THREE.InstancedMesh(M.geometry,mat,1);m.frustumCulled=false;m.renderOrder=6;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.scene.add(m);Z.list.set(M,m);}
    m.instanceMatrix.array.set(M.instanceMatrix.array.subarray(0,16));m.instanceMatrix.needsUpdate=true;m.count=1;m.visible=true;
  }
  // Real shadows for people, when the picture quality allows redrawing them every frame.
  live(on){this.isLive=on;for(const k in this.mesh)this.mesh[k].castShadow=on;for(const k in this.bodies)for(const m of [this.bodies[k].near,this.bodies[k].far])m.castShadow=on;this.blob.material.uniforms.k.value=on?.24:.5;}
  add(look,x,y,z,yaw=0){const p={look,x,y,z,yaw,seed:Math.random()*9,phase:Math.random()*6,pose:null,pitch:0,roll:0,hidden:false,D:null};this.list.push(p);return p;}
  remove(p){const i=this.list.indexOf(p);if(i>=0)this.list.splice(i,1);}
  shadow(x,y,z,sx,sz,yaw=0){this.shade.push([x,y,z,sx,sz,yaw]);}
  put(k,m,c){const M=this.mesh[k],i=this.n[k];if(i>=this.max)return;m.toArray(M.instanceMatrix.array,i*16);this.c.setHex(c).toArray(M.instanceColor.array,i*3);this.n[k]=i+1;}
  // Poses everyone within range of the camera and refills the instance buffers.
  draw(cam,t,dir){
    for(const k in this.mesh)this.n[k]=0;for(const k in this.bodies)this.bodies[k].a=this.bodies[k].b=0;let blobs=0,row=0,mine=null;const dt=Math.min(.1,Math.max(0,t-(this.t0??t)));this.t0=t;
    // There is room for so many bodies: the hero comes first, then the other players, then those who stand near, so that never one of them is the one left out.
    const order=[],rest=[];for(const p of this.list)if(!p.hidden){if(p===this.hero)order.unshift(p);else if(p.remote)order.push(p);else{p.d2=(p.x-cam.x)**2+(p.z-cam.z)**2;if(p.d2<22500)rest.push(p);}}if(order.length+rest.length>this.max)rest.sort((a,b)=>a.d2-b.d2);
    for(const p of order.concat(rest)){try{
      if(row>=this.max)break;const dx=p.x-cam.x,dz=p.z-cam.z,dy=p.y-cam.y,d2=dx*dx+dz*dz+dy*dy;if(d2>150*150||(d2>12*12&&dir&&dx*dir.x+dz*dir.z<0))continue;
      const L=p.look,G=this.body(L.model),B=G.q,s=L.scale||1,w=L.wide||1,o=p.pose||POSE.idle(t,p.seed);
      // The speed he really has, how quickly it changes and how he turns.
      {const mx=p.x-(p.lx??p.x),mz=p.z-(p.lz??p.z),m=Math.hypot(mx,mz),v=dt>0&&m<4?m/dt:0,old=p.spd||0,first=p.lx===undefined;p.lx=p.x;p.lz=p.z;p.age=(p.age||0)+dt;if(dt>0){p.spd=first?0:old+(v-old)*Math.min(1,dt*9);const a=lim((p.spd-old)/dt,-14,14),g=o.gait?1:0,tr=lim(wrapA(p.yaw-(p.lyaw??p.yaw))/dt,-4,4)*Math.min(p.spd,8);p.la=(p.la||0)+(a*.016*g-(p.la||0))*Math.min(1,dt*6);p.lt=(p.lt||0)+(lim(tr*.011,-.22,.22)*g-(p.lt||0))*Math.min(1,dt*6);}p.lyaw=p.yaw;}
      const key=o.gait||o.m||(o.down?'down':'n');if(key!==p.key0){p.key0=key;p.fresh=0;}p.fresh=(p.fresh||0)+dt;
      if(o.gait)step(p,B,o,dt,s);else if(o.m){let n=o[B.sex];if(!has(n))n=o.m;if(!has(n))n=B.sex+'_idle_neutral_01';fromClip(n,o.ph!==undefined?o.ph/TAU:o.t/len(n),B);}else fromNumbers(o,B);
      // Ease from one pose into the next instead of snapping; once there, follow the recording exactly.
      if(!p.D){p.D=D.map(q=>q.clone());p.o=off.clone();}else{const k=1-Math.exp(-dt*(o.down?9:o.m||o.gait?6+Math.min(1,p.fresh/.45)**2*70:16));for(let j=0;j<NJ;j++)p.D[j].slerp(D[j],k);p.o.lerp(off,k);}
      for(let j=0;j<NJ;j++)X[j].copy(p.D[j]);
      if(p.flinch>0){p.flinch-=dt;const f=Math.sin(Math.min(1,p.flinch/.4)*Math.PI)*.42;r1.setFromAxisAngle(a1.set(1,0,0),-f);for(let j=1;j<14;j++)X[j].premultiply(j<2?q2.identity().slerp(r1,.5):r1);}
      const close=d2<(lite?14*14:38*38),upright=!o.down&&p.mode!=='jet'&&!p.pitch&&!p.roll;
      { // Eyes: people look at the hero who comes near, the hero looks where the camera looks.
        let ty=0,tx=0;const T=p===this.hero?null:this.hero;if(close&&upright&&!o.phone&&!o.still){if(!T&&this.gaze){ty=wrapA(this.gaze[0]-p.yaw);tx=lim((this.gaze[1]-.18)*.6,-.35,.35);if(Math.abs(ty)>2)ty=tx=0;}else if(T&&!T.hidden&&!this.indoors===!p.indoors){const hx=T.x-p.x,hz=T.z-p.z,hd=Math.hypot(hx,hz);if(hd<7&&hd>.4){ty=wrapA(Math.atan2(hx,-hz)-p.yaw);tx=-Math.atan2(T.y-p.y+(o.m?.includes('sit_')?.45:0),hd);if(Math.abs(ty)>1.75||rnd(Math.floor(t/5),p.seed)<.25)ty=tx=0;}}}
        if(T&&close&&upright&&!o.phone&&!o.still&&!o.down){
          const phase=p.seed||0,delay=t+phase*1.63;
          const glance=delay%6.7;
          if(!ty&&!tx&&glance<1.6){
            const ease=Math.sin(glance*Math.PI/1.6)**2;
            ty=(rnd(Math.floor(delay/6.7),phase)-.5)*1.1*ease;
            tx+=.105*ease;
          }
          if(p.spd<.35)tx+=.018*Math.sin(delay*2.35);
        }
        const e=Math.min(1,dt*4.5);p.ly=(p.ly||0)+(lim(ty,-1.05,1.05)-(p.ly||0))*e;p.lp=(p.lp||0)+(lim(tx,-.4,.4)-(p.lp||0))*e;if(Math.abs(p.ly)+Math.abs(p.lp)>.01){for(const [j,q] of LOOKS){r1.setFromEuler(e1.set(p.lp*q,-p.ly*q,0,'YXZ'));e1.order='XYZ';X[ix[j]].premultiply(r1);}}}
      solve(B,X,p.o);
      // Soles: stand on what is really paved there, and let each foot find its own height.
      let lift=0;if(this.surface&&(upright||o.down)&&d2<70*70){const h=this.surface(p.x,p.z)-p.y,sit=o.m?.includes('sit_')||o.bob<-.3;if(!sit&&h>0&&h<.52)lift=h;}
      p.lift=p.lift===undefined||p.spd>40?lift:p.lift+(lift-p.lift)*Math.min(1,dt*12);
      if(close&&upright&&(o.m||o.gait||o.feet)&&!(p.airy&&o.gait&&p.spd>9)){
        const sit=o.m?.includes('sit_'),G=[0,0],Hh=[0,0],cs=Math.cos(p.yaw),sn=Math.sin(p.yaw);let low=1e9;
        for(let i=0;i<2;i++){const f=ix[LEGS[i][2]],q=ix[LEGS[i][3]];G[i]=Math.min(JP[f].y-B.bind[f].y,JP[q].y-B.bind[q].y);if(G[i]<low)low=G[i];
          if(this.surface){const fx=(JP[f].x+JP[q].x)*.5*s*w,fz=(JP[f].z+JP[q].z)*.5*s*w,h=this.surface(p.x-fx*cs+fz*sn,p.z-fx*sn-fz*cs)-p.y-p.lift;Hh[i]=Math.abs(h)<.3?h/s:0;}}
        p.hf??=[0,0];const e=Math.min(1,dt*14);for(let i=0;i<2;i++)p.hf[i]+=(Hh[i]-p.hf[i])*e;
        const b0=sit?0:p.airy&&o.gait?Math.max(0,-low):-low;p.base=(p.base??b0)+(lim(b0,-.12,.12)-(p.base??b0))*Math.min(1,dt*18);
        p.squat=Math.max(0,(p.squat||0)-dt*(p.squat>.12?.9:.5));const down=sit?0:Math.min(0,p.hf[0],p.hf[1])-p.squat+p.base;if(down)for(let j=0;j<NJ;j++)JP[j].y+=down;
        for(let i=0;i<2;i++){const want=p.hf[i]-down+(sit?0:p.base);let dy=want;if(sit)dy=G[i]<.12?p.hf[i]-Math.min(0,G[i]):0;if(Math.abs(dy)>.004)reach(X,ix[LEGS[i][0]],ix[LEGS[i][1]],ix[LEGS[i][2]],ix[LEGS[i][3]],dy);}
      }
      e1.set(p.pitch+(p.la||0),Math.PI-p.yaw,p.roll+(p.lt||0),'YXZ');q1.setFromEuler(e1);e1.order='XYZ';this.root.compose(v1.set(p.x,p.y+p.lift,p.z),q1,v2.set(s*w,s,s*w));
      for(let j=0,k=row*NJ*12;j<NJ;j++,k+=12){m1.makeRotationFromQuaternion(X[j]);const e=m1.elements,b=B.bind[j],P=JP[j];
        for(let r=0;r<3;r++){this.data[k+r*4]=e[r];this.data[k+r*4+1]=e[r+4];this.data[k+r*4+2]=e[r+8];this.data[k+r*4+3]=P.getComponent(r)-(e[r]*b.x+e[r+4]*b.y+e[r+8]*b.z);}}
      {let q=0;for(let k=row*NJ*12,e=k+NJ*12;k<e;k++)q+=this.data[k];for(const e of this.root.elements)q+=e; // one broken number would make him vanish for good: his movement starts anew
        if(!Number.isFinite(q)){p.D=null;for(const k of ['lx','lz','lyaw','spd','la','lt','ly','lp','lift','base','hf','squat','cyc','age','fresh','flinch','key0'])delete p[k];if(!this.told2){this.told2=true;console.error('person mended',L.model);}if((p.mends=(p.mends||0)+1)<4)continue;}else p.mends=0;}
      const near=d2<(lite?36:100),M=near?G.near:G.far,i=near?G.a++:G.b++;if(p===this.hero&&i===0)mine=M;this.root.toArray(M.instanceMatrix.array,i*16);M.geometry.attributes.row.array[i*2]=row++;M.geometry.attributes.row.array[i*2+1]=L.tone||0;
      const at=(j,x,y,z,S=1)=>this.b.compose(v1.copy(JP[j]),X[j],v2.set(S,S,S)).multiply(m1.makeTranslation(x,y,z)).premultiply(this.root);
      if(L.kerchief||L.hat||L.cap){const h=ix.Head;at(h,0,.0,0,1.02);if(L.kerchief)this.put('kerchief',this.b,L.kerchief);if(L.hat)this.put('hat',this.b,L.hat);if(L.cap)this.put('cap',this.b,L.cap);}
      if(L.cola||L.seeds){at(ix.R_Hand,0,0,0);if(L.cola){this.put('cola',this.b,L.cola);this.put('colaLabel',this.b,0xc8242a);}else this.put('seeds',this.b,L.seeds);}
      if(o.phone)this.put('phone',at(ix.R_Hand,0,0,0),0x15171a);
      if(p.arm)(p.hand??=new THREE.Matrix4()).copy(at(ix.R_Hand,0,0,0));
      if(L.basket)this.put('basket',this.b.makeTranslation(JP[ix.R_Hand].x,JP[ix.R_Hand].y-.05,JP[ix.R_Hand].z).premultiply(this.root),L.basket);
      if(L.skirt||L.apron){ // the skirt hangs between the legs' directions, so it swings with the walk and folds when sitting
        q1.slerpQuaternions(X[ix.L_Thigh],X[ix.R_Thigh],.5);const ang=Math.min(1,X[ix.L_Thigh].angleTo(X[ix.R_Thigh]));this.b.compose(v1.copy(JP[0]),q1,v2.set(1+ang*.08,1,1+ang*.42)).premultiply(this.root);if(L.skirt)this.put('skirt',this.b,L.skirt);if(L.apron)this.put('apron',this.b,L.apron);}
      if(p===this.hero||p.jet){const M=p.torso=(p===this.hero?this.heroTorso||=new THREE.Matrix4():p.torso||new THREE.Matrix4());p.seen=t;M.compose(v1.copy(JP[ix.Spine2]),X[ix.Spine2],v2.set(1,1,1)).multiply(m1.makeTranslation(0,.94-B.bind[ix.Spine2].y,0)).premultiply(this.root);}
      if(!p.noShadow){
        const y=(p.groundY??p.y)+(p.lift||0);
        this.shade.push([p.x,y,p.z,.47*s,.39*s,p.yaw]);
        if(!this.isLive&&close&&!this.indoors&&!o.down&&this.shade.length<this.max-2)
          this.shade.push([p.x-.38*s,y,p.z-.42*s,.27*s,.97*s,.733]);
      }
    }catch(e){p.D=null;if(!this.told){this.told=true;console.error('person',p.look?.model,e);}}} // one wrong figure must not take the others with it
    this.tex.needsUpdate=true;this.ghost(mine,!!mine);
    for(const k in this.bodies){const g=this.bodies[k];for(const [m,n] of [[g.near,g.a],[g.far,g.b]]){m.count=n;m.visible=n>0;if(n){m.instanceMatrix.needsUpdate=true;m.geometry.attributes.row.needsUpdate=true;}}}
    for(const [x,y,z,sx,sz,yaw] of this.shade){if(blobs>=this.blob.instanceMatrix.count)break;e1.set(0,-yaw,0);this.b.compose(v1.set(x,y+.035,z),q1.setFromEuler(e1),v2.set(sx,1,sz));this.b.toArray(this.blob.instanceMatrix.array,blobs++*16);}
    this.shade.length=0;this.blob.count=blobs;this.blob.instanceMatrix.needsUpdate=true;
    for(const k in this.mesh){const M=this.mesh[k];M.count=this.n[k];M.visible=M.count>0;if(M.count){M.instanceMatrix.needsUpdate=true;M.instanceColor.needsUpdate=true;}}
  }
}
// The same bodies frozen in a pose, as plain geometry: for the bronze statues.
export function figure(look,pose,matrix=new THREE.Matrix4()){
  const B=META.models[look.model],pos=view(Int16Array,B.pos),nor=view(Int8Array,B.nor),si=view(Uint8Array,B.si),sw=view(Uint8Array,B.sw),I=view(Uint16Array,B.near),P=new Float32Array(I.length*3),N=new Float32Array(I.length*3);
  if(pose.m){const n=pose[B.sex];fromClip(n,pose.u??0,B);}else fromNumbers(pose,B);solve(B,D,off);
  const M=D.map((q,j)=>new THREE.Matrix4().makeRotationFromQuaternion(q).setPosition(v1.copy(B.bind[j]).applyQuaternion(q).negate().add(JP[j]))),a=V(),n=V(),b=V(),c=V(),w=look.wide||1;
  const uv=view(Uint16Array,B.uv),card=k=>uv[I[k]*2]>43700&&uv[I[k]*2+1]<32760;let used=0;
  for(let k=0;k<I.length;k++){if(card(k-k%3))continue;const i=I[k]*4;a.set(0,0,0);n.set(0,0,0);for(let j=0;j<4;j++){const u=sw[i+j]/255;if(!u)continue;const m=M[si[i+j]];a.addScaledVector(b.set(pos[i]/1e4,pos[i+1]/1e4,pos[i+2]/1e4).applyMatrix4(m),u);n.addScaledVector(c.set(nor[i],nor[i+1],nor[i+2]).transformDirection(m),u);}a.x*=w;a.z*=w;a.toArray(P,used*3);n.normalize().toArray(N,used++*3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P.slice(0,used*3),3));g.setAttribute('normal',new THREE.BufferAttribute(N.slice(0,used*3),3));const out=[g];
  const extra=(k,m)=>{const q=SHAPES[k].index?SHAPES[k].toNonIndexed():SHAPES[k].clone();q.deleteAttribute('uv');out.push(q.applyMatrix4(m));};
  const head=new THREE.Matrix4().compose(JP[ix.Head],D[ix.Head],V(1.02,1.02,1.02));for(const k of ['kerchief','hat','cap'])if(look[k])extra(k,head);
  if(look.skirt||look.apron){const m=new THREE.Matrix4().compose(JP[0],q2.slerpQuaternions(D[ix.L_Thigh],D[ix.R_Thigh],.5),V(1.04,look.skirtLength||1,1.2));if(look.skirt)extra('skirt',m);if(look.apron)extra('apron',m);}
  return mergeGeometries(out).applyMatrix4(matrix);
}
