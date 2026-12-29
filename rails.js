// The bazaar on the rails by the station: shoes and second-hand on sheets between the narrow-gauge tracks, tents, umbrellas, old cars,
// and the little train of the Borzhava railway (diesel ТУ2-034 with two carriages, after street photographs). Tracks follow OpenStreetMap.
// When the train comes, the sellers pull their goods off the rails and lay them back behind it.
import * as THREE from 'three';
import {tint,merge,looks,POSE} from './people.js?v=f2e68338';
import {box,cyl,G4} from './places.js?v=f2e68338';
import {trousers,shirt} from './bazaar.js?v=f2e68338';
const lite=!!window.__touch,V=(x,y,z)=>new THREE.Vector3(x,y,z),dist=(a,b,c,d)=>Math.hypot(a-c,b-d),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),seeded=s=>()=>(s=s*16807%2147483647)/2147483647;
const bar=(a,b,r,c,s=6)=>{const d=V(...b).sub(V(...a)),l=d.length();return tint(new THREE.CylinderGeometry(r,r,l,s).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())).translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),c);};
const ball=(r,x,y,z,c,sx=1,sy=1,sz=1,n=7)=>tint(new THREE.SphereGeometry(r,n,n-2).scale(sx,sy,sz).translate(x,y,z),c);
const quads=(Q,c)=>{const p=[];for(const [a,b,d,e] of Q)p.push(...a,...b,...d,...a,...d,...e);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return tint(g,c);};
// ---- one shoe, toe towards +z: sole, upper drawn through five sections, dark opening, laces
function shoe(x,z,yaw,c,sole=0xf2f2ee,high=0,lace=0xffffff){
  const L=[],S=[[-.135,.03,.085],[-.1,.036,.1+high],[-.03,.036,.098+high*.9],[.04,.043,.07],[.1,.042,.052],[.142,.02,.034]],Q=[],p=(s,k)=>{const a=k/4*Math.PI;return [Math.cos(a)*s[1],.026+Math.sin(a)*(s[2]-.026),s[0]];};
  for(let i=0;i<5;i++)for(let k=0;k<4;k++)Q.push([p(S[i],k),p(S[i],k+1),p(S[i+1],k+1),p(S[i+1],k)]);L.push(quads(Q,c));
  const O=[[-.14,.03],[-.09,.041],[-.02,.037],[.05,.046],[.11,.045],[.148,.022]],R=[];for(let i=0;i<5;i++){const [a,b]=[O[i],O[i+1]];for(const s of [-1,1])R.push([[a[1]*s,0,a[0]],[b[1]*s,0,b[0]],[b[1]*s,.03,b[0]],[a[1]*s,.03,a[0]]]);R.push([[-a[1],.03,a[0]],[a[1],.03,a[0]],[b[1],.03,b[0]],[-b[1],.03,b[0]]]);}L.push(quads(R,sole));
  L.push(ball(.026,0,.094+high*.95,-.066,0x17181a,1,.4,1.5,6));if(lace)for(let i=0;i<3;i++)L.push(box(.05,.006,.008,0,.094-i*.011+high*.25,.0+i*.022,lace));return L.map(g=>g.rotateY(yaw).translate(x,.03,z));
}
const COL=[0xf0f0ec,0x26282b,0xc23b2e,0x2f6fae,0x7fbf5a,0xe8a03a,0xd85a9a,0x8a8f94,0x1f3a5a,0xd9cbb0];
const DEAL={
  sneakers(L,r){L.push(box(2.7,.012,1.5,0,.02,0,0x4a7f9a));for(let a=0;a<9;a++)for(let b=0;b<3;b++){const c=COL[Math.floor(r()*COL.length)],x=-1.16+a*.29,z=-.48+b*.46,w=(r()-.5)*.3;for(const s of [-.055,.055])L.push(...shoe(x+s,z+r()*.03,w,c,r()<.75?0xf2f2ee:0x2a2a2a,b===2&&a%3===0?.05:0,r()<.7?0xffffff:0x222222));}},
  boots(L,r){L.push(box(2.7,.012,1.5,0,.02,0,0x8a8f86));for(let a=0;a<8;a++)for(let b=0;b<3;b++){const c=[0x2a2422,0x4a3222,0x6b4a2e,0x1c1c1e,0x7a2f2a,0x8a7a62][Math.floor(r()*6)],x=-1.12+a*.32+r()*.03,z=-.46+b*.46,w=(r()-.5)*.8;for(const s of [-.06,.06])L.push(...shoe(x+s,z+r()*.05,w+s,c,0x1a1a1a,b===0?.17:b===1?.06:0,0));}for(let i=0;i<9;i++)L.push(...shoe(-1.2+i*.3,.66+r()*.05,r()*6,COL[Math.floor(r()*10)],0x333333,0,0));},
  clothheap(L,r){L.push(box(2.7,.012,1.5,0,.02,0,0xc9b48a));for(let i=0;i<52;i++){const a=r()*6.28,q=Math.sqrt(r()),h=(1-q)*.34;L.push(ball(.18,Math.cos(a)*q*1.15,.05+h,Math.sin(a)*q*.6,[...G4,0x5a6b8a,0x9a8a7a,0xd8b0b8,0x3f5a4a][Math.floor(r()*12)],1+r()*.7,.3,.7+r()*.6,6).rotateY(0));}for(let i=0;i<3;i++){const c=trousers([0x2c4668,0x23262c,0x6b8bab][i],.9);L.push(c.rotateX(-Math.PI/2).translate(-.9+i*.8,.36-Math.abs(i-1)*.18,-.2));}},
  coats(L,r){L.push(box(2.7,.012,1.5,0,.02,0,0x5a6a7a));for(let i=0;i<14;i++){const x=-1.15+(i%7)*.38,z=-.36+Math.floor(i/7)*.72;for(let k=0;k<2+r()*3;k++)L.push(box(.33,.045,.42,x+r()*.03,.05+k*.045,z+r()*.03,[...G4,0x2f3b52,0x6a5a48][Math.floor(r()*10)]));}for(const x of [-1.3,1.3])L.push(cyl(.018,.018,1.75,x,0,-.95,0xb9bec1,6));L.push(box(2.66,.03,.03,0,1.74,-.95,0xb9bec1));for(let i=0;i<9;i++)L.push(shirt([...G4,0x2f3b52,0x4a4038][Math.floor(r()*10)]).scale(1,1.2,1).rotateY(.5-r()).translate(-1.15+i*.29,1.7,-.95));},
  bags(L,r){L.push(box(2.7,.012,1.5,0,.02,0,0xd0c8b8));for(let i=0;i<13;i++){const x=-1.1+(i%7)*.37,z=-.35+Math.floor(i/7)*.6,c=[0x1c1c1e,0x6b3a2a,0x8a2b3b,0x2f3b52,0xb08a55,0xd9cbb0][Math.floor(r()*6)],w=.24+r()*.08;L.push(box(w,.22,.11,x,.14,z,c),box(w*.9,.03,.12,x,.25,z,c));const g=new THREE.TorusGeometry(.085,.009,4,10,Math.PI).translate(x,.25,z);L.push(tint(g,c));L.push(box(.05,.03,.01,x,.18,z+.06,0xd9b86a));}},
  oldtools(L,r){L.push(box(2.7,.012,1.5,0,.02,0,0x55606a));for(let i=0;i<30;i++){const x=-1.15+(i%10)*.255,z=-.42+Math.floor(i/10)*.42,k=Math.floor(r()*4);const G=[()=>[box(.03,.03,.32,x,.05,z,0xa9793f),box(.12,.045,.045,x,.055,z+.16,0x55595c)],()=>[box(.035,.018,.27,x,.04,z,0x8a8f92),box(.07,.02,.05,x,.04,z+.13,0x8a8f92)],()=>[box(.05,.05,.14,x,.055,z-.06,0xc23b2e),box(.018,.018,.18,x,.055,z+.08,0xb9bec1)],()=>[box(.09,.004,.34,x,.045,z,0xb9bec1),box(.1,.03,.1,x,.05,z-.2,0x8a5a30)]][k]();L.push(...G);}
    for(let i=0;i<5;i++){const x=-1+i*.5;L.push(tint(new THREE.CylinderGeometry(.19,.19,.03,16).rotateX(-1.1).translate(x,.18,.64),0xc4c8ca));for(let q=0;q<5;q++){const a=q*1.257;L.push(tint(new THREE.BoxGeometry(.03,.012,.09).translate(0,.02,.1).rotateY(a).rotateX(-1.1+Math.PI/2-Math.PI/2).translate(x,.185,.645),0x55595c));}}},
  jars(L,r){for(let i=0;i<4;i++){const x=-1+i*.66;L.push(box(.58,.24,.42,x,.12,-.3,0xb08a55));for(let k=0;k<13;k++)L.push(ball(.055,x-.2+(k%5)*.1,.26+Math.floor(k/10)*.05,-.42+Math.floor(k%10/5)*.16,[0xc82a1c,0xb08a5a,0x6a9a3a,0xe07424][i]));}L.push(box(2.6,.012,.7,0,.02,.35,0x7a8a94));for(let i=0;i<9;i++)L.push(cyl(.045,.045,.15,-1.1+i*.13,.02,.3,[0xb8241e,0xd89a2a,0x7a8a3a][i%3],9),cyl(.047,.047,.02,-1.1+i*.13,.17,.3,0xe8e0d0,9));for(let i=0;i<8;i++)L.push(cyl(.034,.036,.2,.2+i*.12,.02,.3,0xb8241e,8),cyl(.013,.03,.08,.2+i*.12,.22,.3,0xb8241e,8),cyl(.016,.016,.02,.2+i*.12,.3,.3,0xe8c23a,7));for(let i=0;i<5;i++)L.push(ball(.13,-.9+i*.42,.12,.62,[0x9ab87a,0xd8cba0,0x9ab87a,0xe0a030,0x7a9a5a][i],1,.85,1,8));}};
export const DEALS=Object.keys(DEAL);
// ---- body of a vehicle: a plan outline (half, front to back) pulled up through bands of colour
function hull(plan,bands,roof,rc){
  const P=[...plan,...plan.slice().reverse().filter(p=>p[1]>1e-6).map(([x,z])=>[x,-z])],n=P.length,L=[];for(const [a,b,c,k=1] of bands){const Q=[];for(let i=0;i<n;i++){const [p,q]=[P[i],P[(i+1)%n]];Q.push([[p[0],a,p[1]*k],[q[0],a,q[1]*k],[q[0],b,q[1]*k],[p[0],b,p[1]*k]]);}L.push(quads(Q,c));}
  for(let j=0;j+1<roof.length;j++){const Q=[],[ya,ka,ea]=roof[j],[yb,kb,eb]=roof[j+1];for(let i=0;i<n;i++){const [p,q]=[P[i],P[(i+1)%n]];Q.push([[p[0]*ea,ya,p[1]*ka],[q[0]*ea,ya,q[1]*ka],[q[0]*eb,yb,q[1]*kb],[p[0]*eb,yb,p[1]*kb]]);}L.push(quads(Q,rc));}return L;
}
function bogie(L,x,w=.72){L.push(box(1.7,.22,1.0,x,.42,0,0x201f1f));for(const d of [-w*.8,w*.8]){for(const s of [-.4,.4])L.push(tint(new THREE.CylinderGeometry(.3,.3,.08,16).rotateX(Math.PI/2).translate(x+d,.38,s),0x3a3634));for(const s of [-.62,.62])L.push(box(.24,.2,.12,x+d,.4,s,0x2c2a2a));}for(const s of [-.62,.62])L.push(box(1.9,.1,.08,x,.56,s,0x2c2a2a));}
function loco(){
  const B=0x2f7fc4,W=0xf0f0ea,L=hull([[4.75,0],[4.75,.62],[4.55,.92],[4.1,1.08],[-4.1,1.08],[-4.55,.92],[-4.75,.62],[-4.75,0]],[[.66,1.16,B],[1.16,1.22,W,1.004],[1.22,1.98,B],[1.98,2.03,W,1.004],[2.03,2.74,B]],[[2.74,1.04,1.006],[2.9,.98,.99],[3.06,.8,.965],[3.15,.5,.94],[3.18,0,.9]],0x5d6467),G=0x1b242a;
  for(const f of [-1,1]){ // both ends are cabs
    for(const s of [-1,1]){L.push(box(.03,.56,.54,f*4.755,2.36,s*.3,G),box(.05,.03,.6,f*4.76,2.66,s*.3,W),tint(new THREE.BoxGeometry(.03,.56,.28).rotateY(f*s*-.99).translate(f*4.67,2.36,s*.78),G),box(.72,.56,.03,f*3.55,2.36,s*1.085,G),box(.8,.03,.04,f*3.55,2.06,s*1.09,W),box(.62,1.7,.02,f*2.75,1.75,s*1.086,0x2a72b2),
        tint(new THREE.CylinderGeometry(.13,.15,.12,16).rotateZ(Math.PI/2).translate(f*4.79,1.0,s*.52),W),tint(new THREE.CylinderGeometry(.1,.1,.02,16).rotateZ(Math.PI/2).translate(f*4.86,1.0,s*.52),0xfff6d8),cyl(.05,.05,.1,f*4.76,1.18,s*.3,0xb02a22,8));
      for(let k=0;k<3;k++)L.push(tint(new THREE.BoxGeometry(.02,.026,.3+.13*(2-k)).rotateX(s*-.12).translate(f*4.765,1.8-k*.11,s*(.3-.05*k)),W));}
    L.push(tint(new THREE.CylinderGeometry(.24,.2,.34,20).rotateZ(Math.PI/2).translate(f*4.32,3.24,0),0x6b7276),tint(new THREE.CylinderGeometry(.2,.2,.02,20).rotateZ(Math.PI/2).translate(f*4.5,3.24,0),0xf4f1e2),bar([f*3.7,3.2,.35],[f*4.2,3.26,.35],.04,0xb02a22));
    // red cowcatcher and coupler
    for(let k=0;k<7;k++)L.push(bar([f*4.75,.66,-.54+k*.18],[f*5.02,.2,-.63+k*.21],.02,0xb8281e));L.push(bar([f*5.02,.2,-.66],[f*5.02,.2,.66],.03,0xb8281e),bar([f*4.75,.66,-.62],[f*4.75,.66,.62],.03,0xb8281e),box(.4,.2,.2,f*4.95,.72,0,0x1e1c1c));bogie(L,f*2.75);}
  for(const s of [-1,1]){for(let k=0;k<5;k++)L.push(box(.4,.36,.02,-1.1+k*.56,2.4,s*1.086,G),box(.46,.42,.012,-1.1+k*.56,2.4,s*1.083,W));for(let k=0;k<9;k++)L.push(box(.02,.9,.03,-2.2+k*.07,1.75,s*1.09,0x23323c));}
  L.push(box(3,.42,1.3,0,.62,0,0x2a2928),box(1.2,.16,.9,-.4,3.2,0,0x4a5054),cyl(.12,.12,.2,1,3.14,0,0x2a2a2a,10));return merge(L);
}
function wagon(){
  const B=0x2467b4,Y=0xe6b530,L=hull([[4.8,0],[4.8,1.0],[4.72,1.08],[-4.72,1.08],[-4.8,1.0],[-4.8,0]],[[.62,1.3,B],[1.3,1.36,0x8fc4e4,1.003],[1.36,1.62,Y,1.003],[1.62,2.62,B],[2.62,2.68,0x8fc4e4,1.004]],[[2.68,1.02,1.003],[2.86,.96,1],[3.02,.72,.998],[3.09,.36,.996],[3.1,0,.99]],0x7d868a);
  for(const s of [-1,1]){for(let k=0;k<8;k++){const x=-3.3+k*.94;L.push(box(.66,.68,.02,x,2.14,s*1.086,0x1b242a),box(.74,.04,.03,x,1.78,s*1.09,0x8fc4e4),box(.66,.025,.03,x,2.3,s*1.095,0x2467b4));}for(let k=0;k<22;k++)L.push(box(.02,.56,.02,-4.3+k*.41,.96,s*1.086,0x1f5a9e));
    for(const f of [-1,1])L.push(box(.6,1.75,.02,f*4.25,1.7,s*1.085,0x1f5a9e),box(.34,.6,.03,f*4.25,2.2,s*1.087,0x1b242a),bar([f*3.86,1.0,s*1.15],[f*3.86,2.1,s*1.15],.018,0xe6b530),box(.6,.05,.3,f*4.25,.5,s*1.15,0x3a3634));}
  for(const f of [-1,1]){L.push(box(.03,1.7,.62,f*4.81,1.65,0,0x1f5a9e),box(.04,.55,.4,f*4.815,2.15,0,0x1b242a),box(.5,.16,.18,f*4.95,.72,0,0x1e1c1c));bogie(L,f*3);}L.push(box(2.4,.34,1.2,0,.6,0,0x2a2928));return merge(L);
}
// OpenStreetMap ways 903110949, 903110952, 903110953 (main) and the two sidings of the station
const LINES=[[[-496.3,620.9],[-537.7,615.3],[-611.4,605.1],[-759.1,584.8],[-796.4,580.8],[-818.5,579.5],[-845.5,578],[-1117.2,544.1],[-1146.9,539.7],[-1177,533.6],[-1202.4,526],[-1232.2,513.7],[-1253.6,502.4],[-1284.2,479.2],[-1317.8,448.4],[-1475.2,297.4]],
  [[-537.7,615.3],[-553.6,615.9],[-572.2,616.9],[-700.6,599.7],[-718.7,595.4],[-735.6,590.6],[-759.1,584.8]],[[-553.6,615.9],[-704.7,595.6],[-735.6,590.6]]];
export function createRails(E,{people,cars,rnd,T,rails=LINES,honk,bazaar=true,stop=null,wide=false}){
  const g=(x,z)=>E.groundAt(x,z)-.12,mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide}),near=[],group=new THREE.Group();E.scene.add(group);
  const put=(geo,m=mat,cast=true,to=group)=>{const q=new THREE.Mesh(geo,m);q.castShadow=cast;q.receiveShadow=true;to.add(q);return q;};
  // ---------- the lines
  const line=P=>{const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+dist(...P[i-1],...P[i]));return {P,S,len:S[S.length-1],at(s){let i=1;while(i<S.length-1&&S[i]<s)i++;const k=(s-S[i-1])/(S[i]-S[i-1]),a=P[i-1],b=P[i];return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];}};};
  const main=line(rails[0]),side=rails.slice(1).map(line);
  const track=(l,s0,s1)=>{const step=5;let L=[],from=s0;for(let s=s0;s<s1-.5;s+=step){const e=Math.min(step,s1-s),a=l.at(s),b=l.at(s+e),ya=g(...a),yb=g(...b),d=dist(...a,...b),M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0,Math.atan2(-(b[1]-a[1]),b[0]-a[0]),Math.atan2(yb-ya,d),'YZX')).setPosition((a[0]+b[0])/2,(ya+yb)/2,(a[1]+b[1])/2),S=[];
      const n=Math.round(d/.72);for(let k=0;k<n;k++)S.push(box(.2,.1,wide?2.6:1.5,-d/2+(k+.5)*d/n,.025,0,wide?0x8d8a82:k%3?0x5b4a3b:0x6a5a4a));for(const q of wide?[-.76,.76]:[-.39,.39])S.push(box(d+.03,.09,.05,0,.115,q,0x7a5c4a),box(d+.03,.014,.055,0,.165,q,0xb4b0aa));L.push(merge(S).applyMatrix4(M));if(L.length>=14||s+step>=s1-.5){const m=put(merge(L),mat,false,E.scene);m.geometry.computeBoundingSphere();L=[];from=s;}}};
  track(main,14,main.len);side.forEach(l=>track(l,0,l.len));
  // ---------- place on the ground: s along the main line from its point at x=-553, q across, + to the south
  let S0=0;if(bazaar)while(main.at(S0)[0]>-553)S0+=.5;else{let b=1e9;for(let s=0;s<main.len;s+=2){const p=main.at(s),d=dist(...p,...stop);if(d<b){b=d;S0=s;}}S0-=60;}const A=main.at(S0),B=main.at(S0+190),U=[(B[0]-A[0])/190,(B[1]-A[1])/190],N=[U[1],-U[0]];if(N[1]<0){N[0]*=-1;N[1]*=-1;}
  const at=(s,q)=>{const p=main.at(S0+s);return [p[0]+N[0]*q,p[1]+N[1]*q];},turnY=f=>Math.atan2(N[0]*f,N[1]*f),yaw=f=>Math.atan2(N[0]*f,-N[1]*f);
  if(bazaar){ // trodden gravel, mud and puddles
    const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),r=seeded(41);x.fillStyle='#8a8072';x.fillRect(0,0,512,512);const blot=(n,R,cols,a)=>{for(let i=0;i<n;i++){const u=r()*512,v=r()*512,q=R*(.4+r());x.fillStyle=cols[Math.floor(r()*cols.length)];x.globalAlpha=a*(.4+r()*.6);for(const [i,j] of [[0,0],[512,0],[-512,0],[0,512],[0,-512]]){x.beginPath();x.ellipse(u+i,v+j,q,q*(.4+r()*.05),0,0,7);x.fill();}}};
    blot(60,60,['#6f6557','#9a9080','#7a6f60'],.28);blot(1700,2.6,['#b6ac9c','#5f574c','#a39a8a','#77706a'],.8);blot(9,34,['#5a5650'],.5);blot(60,5,['#d8d4cc','#4a7a4a','#8a6a4a'],.35);x.globalAlpha=1;
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;const P=[],uv=[],QS=[-2.7,0,2.8,5.6,8.4,11.2,13.6];
    for(let s=-12;s<196;s+=4)for(let j=0;j+1<QS.length;j++){const K=[[s,QS[j]],[s,QS[j+1]],[s+4,QS[j+1]],[s+4,QS[j]]].map(([a,b])=>{const [X,Z]=at(a,b);return [X,g(X,Z)+.045,Z];});for(const i of [0,2,1,0,3,2]){P.push(...K[i]);uv.push(K[i][0]/4.5,K[i][2]/4.5);}}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.computeVertexNormals();if(G.attributes.normal.getY(0)<0){for(let i=0;i<P.length;i+=9)for(let k=0;k<3;k++){[P[i+k],P[i+3+k]]=[P[i+3+k],P[i+k]];}for(let i=0;i<uv.length;i+=6)for(let k=0;k<2;k++){[uv[i+k],uv[i+2+k]]=[uv[i+2+k],uv[i+k]];}G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.computeVertexNormals();}
    put(G,new THREE.MeshStandardMaterial({map:t,roughness:.92,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),false);
    for(let s=-12;s<196;s+=6){const a=at(s,-2.7),b=at(s+6,13.6),c1=at(s,13.6),d=at(s+6,-2.7);(E.paved||=[]).push([Math.min(a[0],b[0],c1[0],d[0]),Math.max(a[1],d[1]),Math.max(a[0],b[0],c1[0],d[0]),Math.min(b[1],c1[1])]);}
  }
  // ---------- goods on sheets
  const inst={},deals=[],M=new THREE.Matrix4(),zero=new THREE.Matrix4().makeScale(0,0,0);
  const PLAN=!bazaar?[]:[['A',0,-1.8,1,['sneakers','boots','clothheap','sneakers','coats','oldtools','bags']],['B',4.4,5.85,-1,['sneakers','coats','sneakers','boots','bags','clothheap','sneakers','oldtools']],['C',8.5,7.15,1,['boots','sneakers','oldtools','clothheap','sneakers','jars','coats','jars']]];
  for(const [row,q,sq,f,kinds] of PLAN)for(let k=0;k<(lite?18:31);k++){const s=6+k*(lite?8.2:4.75)+(row==='B'?2.6:row==='C'?4.4:0);if((k*7+row.charCodeAt(0))%11===4||s>152)continue;deals.push({row,s,q,sq,f,k:kinds[(k*3+(k>>2))%kinds.length],c:0});}
  const count={};for(const d of deals){d.i=count[d.k]=(count[d.k]??-1)+1;}for(const k in count){const L=[];DEAL[k](L,seeded(k.length*97+13));const m=inst[k]=new THREE.InstancedMesh(merge(L),mat,count[k]+1);m.castShadow=m.receiveShadow=true;group.add(m);}
  const set=d=>{const q=d.q+(d.row==='A'?-2.25*d.c:0),[x,z]=at(d.s,q);inst[d.k].setMatrixAt(d.i,M.makeRotationY(turnY(d.f)).scale(V(1,1,1-(d.c>0?.18*d.c:0))).setPosition(x,g(x,z)+.05+(d.row==='A'?.13*(1-d.c):0),z));inst[d.k].instanceMatrix.needsUpdate=true;if(d.p){const [X,Z]=at(d.s+d.o,d.sq-(d.row==='A'?1.75*d.c:0));d.p.x=X;d.p.z=Z;d.p.y=g(X,Z);if(d.row==='A')d.p.low=d.low&&d.c<.05;}};
  const stools=[],names={sneakers:'sneakers',boots:'sneakers',clothheap:'clothheap',coats:'clothheap',bags:'clothheap',oldtools:'oldtools'};
  deals.forEach((d,i)=>{const kind=['romni','woman','rom','granny','man','woman','romni','grandpa'][i%8],r=rnd('rail'+i);d.o=(r()-.5)*1.2;const [x,z]=at(d.s+d.o,d.sq);d.low=i%3!==0&&kind!=='romni';d.p=Object.assign(people.add(looks[kind](r),x,g(x,z),z,yaw(d.f)),{kind,name:T.names[names[d.k]]||T.names.seller,sell:1,low:d.low,rail:1});if(d.low)stools.push(box(.36,.42,.32,0,.21,0,[0x6b4a30,0x2f5fa8,0xb08a58,0xc9ced0][i%4]).translate(x-N[0]*d.f*.1,g(x,z),z-N[1]*d.f*.1));
    const [bx,bz]=at(d.s,d.q+d.f*(d.row==='A'?1.5:1.35));d.buy=[bx,bz];near.push(d);set(d);
    if(i%4===1){const [X,Z]=at(d.s+1.75,d.sq);for(let k=0;k<2;k++)stools.push(ball(.3,X+k*.36,g(X,Z)+.26,Z+k*.2,[0xe8b8a8,0xf0f0ec,0x3a5f9a][(i+k)%3],1,1.05,.9,9),ball(.09,X+k*.36,g(X,Z)+.6,Z+k*.2,[0xe8b8a8,0xf0f0ec,0x3a5f9a][(i+k)%3]));}});
  if(stools.length)put(merge(stools));for(const k in inst)inst[k].computeBoundingSphere();
  // ---------- tents (striped, blue, cream) and umbrellas, tables with clothes and shoes under them
  const cloth=[],solid=[];const wall=(a,b,c,d,h)=>E.dynamicWalls.push([...at(a,b),...at(c,d),h]);
  const local=(geo,s,q,f)=>{const [x,z]=at(s,q);return geo.rotateY(turnY(f)).translate(x,g(x,z),z);};
  const tent=(s,q,f,style,v)=>{const w=1.5,d=1.35,h=2.15,top=2.95,r=seeded(v*31+7),L=[],R=[],col=k=>style===0?(k%2?0xf0f0ec:0x2f6fb5):style===1?0x2456a8:style===2?0xe6dcb4:(k%2?0xf0f0ec:0xb83a3a),n=10;
    const T0=[0,top,0];[[[-w,d],[w,d]],[[w,d],[w,-d]],[[w,-d],[-w,-d]],[[-w,-d],[-w,d]]].forEach(([a,b],i)=>{for(let k=0;k<n;k++){const p=t=>[a[0]+(b[0]-a[0])*t,h,a[1]+(b[1]-a[1])*t],A0=p(k/n),B0=p((k+1)/n),m=t=>[A0,B0].map(e=>[e[0]*(1-t),h+(top-h)*t-Math.sin(t*Math.PI)*.07,e[2]*(1-t)]);for(let j=0;j<3;j++){const [a1,b1]=m(j/3),[a2,b2]=m((j+1)/3);R.push(quads([[a1,b1,b2,a2]],col(k)));}R.push(quads([[[A0[0],h-.24-.05*(k%2),A0[2]],[B0[0],h-.24-.05*(k%2),B0[2]],B0,A0]],col(k)));if(i===2||(i===1&&v%3===0)||(i===3&&v%3===1))R.push(quads([[[A0[0],.05,A0[2]*1.02],[B0[0],.05,B0[2]*1.02],B0,A0]],col(k)));}});
    for(const x of [-w,w])for(const z of [-d,d])L.push(cyl(.022,.022,h,x,0,z,0xc4c8ca,6));L.push(box(2.6,.04,.8,0,.78,.5,0xcfc6b2),box(2.62,.56,.02,0,.5,.91,[0x7a3040,0x3f6a4a,0x2f5a7a][v%3]));for(const x of [-1.2,1.2])L.push(box(.04,.78,.04,x,.39,.2,0x8a8f92),box(.04,.78,.04,x,.39,.86,0x8a8f92));
    if(v%2)for(let a=0;a<8;a++)for(let b=0;b<2;b++){const c=COL[Math.floor(r()*10)];for(const e of [-.055,.055])for(const S of shoe(-1.1+a*.31+e,.32+b*.36,0,c))L.push(S.translate(0,.77,0));}
    else for(let a=0;a<8;a++)for(let b=0;b<2;b++)for(let k=0;k<2+r()*4;k++)L.push(box(.28,.035,.32,-1.12+a*.32,.82+k*.036,.3+b*.38,[...G4,0x2c4668,0x23262c][Math.floor(r()*10)]));
    L.push(box(2.8,.03,.03,0,2.08,.95,0xb9bec1));for(let i=0;i<7;i++)L.push((i%2?shirt(G4[Math.floor(r()*8)]):trousers([0x2c4668,0x1f2f48,0x4f7196,0x23262c][Math.floor(r()*4)],.8)).scale(.95,.9,1).rotateY((r()-.5)*.5).translate(-1.25+i*.42,2.04,.95).translate(0,0,i%2?0:.02));
    cloth.push(local(merge(R),s,q,f));solid.push(local(merge(L),s,q,f));const y=g(...at(s,q));wall(s-1.4,q+f*.9,s+1.4,q+f*.9,y+.9);wall(s-1.5,q-f*1.35,s+1.5,q-f*1.35,y+2);
    const [x,z]=at(s+.4,q-f*.4),kind=['woman','romni','granny','man'][v%4];Object.assign(people.add(looks[kind](rnd('tent'+v)),x,g(x,z),z,yaw(f)),{kind,name:T.names.clothseller,sell:1,rail:1});const b=at(s,q+f*1.7);near.push({k:v%2?'sneakers':'coats',buy:b});};
  const nt=!bazaar?0:lite?8:13;for(let k=0;k<nt;k++)if(k%5!==3)tent(8+k*(148/nt),12,-1,[0,1,2,3,0,2][k%6],k);
  const umbrella=(s,q,c1,c2)=>{const L=[],n=8;for(let k=0;k<n;k++){const a=k/n*6.283,b=(k+1)/n*6.283,R=1.45;L.push(quads([[[Math.cos(a)*R,2.1,Math.sin(a)*R],[Math.cos(b)*R,2.1,Math.sin(b)*R],[Math.cos(b)*R*.5,2.42,Math.sin(b)*R*.5],[Math.cos(a)*R*.5,2.42,Math.sin(a)*R*.5]],[[Math.cos(a)*R*.5,2.42,Math.sin(a)*R*.5],[Math.cos(b)*R*.5,2.42,Math.sin(b)*R*.5],[0,2.55,0],[0,2.55,0]],[[Math.cos(a)*R,1.96,Math.sin(a)*R],[Math.cos(b)*R,1.96,Math.sin(b)*R],[Math.cos(b)*R,2.1,Math.sin(b)*R],[Math.cos(a)*R,2.1,Math.sin(a)*R]]],k%2?c1:c2));}cloth.push(local(merge(L),s,q,1));solid.push(local(merge([cyl(.022,.022,2.6,0,0,0,0xd0d4d6,7),box(.4,.12,.4,0,.06,0,0x8a8780)]),s,q,1));};
  deals.filter(d=>d.row!=='A').forEach((d,i)=>{if(i%3===0)umbrella(d.s-.9,d.sq+(d.row==='B'?.35:-.35),...[[0x2348a0,0x2348a0],[0xc22f2a,0xc22f2a],[0x2f8a5a,0xe8b83a],[0x2348a0,0x5a8ad0],[0xd8702a,0xf0e8d8]][i%5]);});
  if(bazaar)put(merge(cloth),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide}));if(bazaar)put(merge(solid));
  // ---------- old cars of the sellers with open space behind the tents, between the tents and the street
  const PAINT=[0x15171a,0xf0ede4,0xf1f1ee,0x8d9297,0xe8e6e0,0x15171a,0x22395f];(bazaar?[[14,'saloon'],[27,'bus'],[42,'saloon'],[58,'saloon'],[72,'bus'],[88,'liftback'],[104,'saloon'],[121,'bus'],[138,'saloon']]:[]).forEach(([s,t],i)=>{if(lite&&i%2)return;const [x,z]=at(s,14.9);if(!cars.list.some(v=>dist(v.x,v.z,x,z)<4))cars.add(t,x,z,Math.atan2(-U[0],U[1])+(i%2?Math.PI:0),new THREE.Color(PAINT[i%7]),true);});
  // ---------- buyers: some stand and look, others stroll along the rails
  const walk=[],kinds=['woman','man','granny','grandpa','romni','girl','boy','rom','woman','man'];for(let i=0;i<(!bazaar?0:lite?9:22);i++){const r=rnd('buyer'+i),q=[2.3,10.05,2.9,10.4,-3.6][i%5],p=people.add(looks[kinds[i%10]](r),0,0,0,0);Object.assign(p,{kind:kinds[i%10]==='girl'?'woman':kinds[i%10]==='boy'?'man':kinds[i%10],name:T.names[kinds[i%10]],own:1});walk.push({p,s:r()*150,q,q0:q,v:.7+r()*.5,d:r()<.5?1:-1,stop:r()*6,ph:r()*6});}
  // ---------- the little train
  const TM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.15,side:THREE.DoubleSide}),text=(t,w,h,c)=>{const q=document.createElement('canvas');q.width=256;q.height=64;const x=q.getContext('2d');x.fillStyle=c;x.font='700 46px "Arial Narrow",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,128,34);const k=new THREE.CanvasTexture(q);k.colorSpace=THREE.SRGBColorSpace;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:k,transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}));};
  const NUM=wide?'2М62-0934':'ТУ2-034',L0=new THREE.Mesh(loco(),TM),wg=wagon(),TR=[L0,new THREE.Mesh(wg,TM),new THREE.Mesh(wg,TM)];for(const [x,y,z,ry,t] of [[3.55,1.55,1.095,0,NUM],[-3.55,1.55,1.095,0,NUM],[3.55,1.55,-1.095,Math.PI,NUM],[-3.55,1.55,-1.095,Math.PI,NUM],[4.765,1.36,0,Math.PI/2,NUM],[-4.765,1.36,0,-Math.PI/2,NUM]]){const m=text(t,1.0,.25,'#f4f4ee');m.position.set(x,y,z);m.rotation.y=ry;L0.add(m);}
  for(const c of TR){c.castShadow=!lite;c.receiveShadow=true;if(wide)c.scale.setScalar(1.41);E.scene.add(c);}
  const GAP=wide?14.6:10.35,len=GAP*2+10,s0=52,s1=main.len-8,Z0=S0-4,Z1=S0+(bazaar?158:120);let head=bazaar?s0:S0+75,v=0,dir=1,wait=bazaar?14:20,halt=0,honked=0,ride=0;
  const pos=TR.map(()=>({x:0,z:0,y:0,ux:1,uz:0}));
  function train(dt,body){
    if(wait>0){v=0;wait-=dt;if(wait<=0)honk?.(dist(pos[0].x,pos[0].z,body.x,body.z));}
    else{const slow=head+12>Z0-14&&head-len<Z1+14,left=dir>0?s1-head:head-s0,want=Math.min(slow?2.6:9,Math.sqrt(2*.8*Math.max(0,left))+.1);v+=clamp(want-v,-2.2*dt,.9*dt);head+=v*dir*dt;if(!bazaar){const c=head-len/2-(S0+60);if(halt<=0&&Math.abs(c)<1.2){wait=18;halt=60;v=0;}halt-=dt;}if(left<.35){wait=dir>0?16:24;dir=-dir;v=0;}
      const lead=dir>0?head:head-len,ent=dir>0?Z0-lead:lead-Z1;if(ent>0&&ent<34&&!honked){honked=1;honk?.(dist(pos[0].x,pos[0].z,body.x,body.z));}if(ent<0||ent>60)honked=0;}
    TR.forEach((c,i)=>{const s=head-(wide?7:5)-i*GAP,a=main.at(s-(wide?4:2.9)),b=main.at(s+(wide?4:2.9)),l=dist(...a,...b),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,ya=g(...a),yb=g(...b),P=pos[i];Object.assign(P,{x,z,y:(ya+yb)/2+.18,ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l});c.position.set(x,P.y,z);c.rotation.set(0,Math.atan2(-P.uz,P.ux),Math.atan2(yb-ya,l)+Math.sin(head*1.7+i)*.004,'YZX');
      if(ride)return;const dx=body.x-x,dz=body.z-z,f=dx*P.ux+dz*P.uz,q=-dx*P.uz+dz*P.ux;if(Math.abs(f)<(wide?7.3:5.2)&&Math.abs(q)<(wide?2:1.5)&&body.y<P.y+2.8){const k=((wide?2:1.5)-Math.abs(q))*Math.sign(q||1);body.x+=-P.uz*k;body.z+=P.ux*k;}});
  }
  const mid=at(75,3);let far=true;
  function update(dt,t,cam,body){
    train(dt,body);const away=dist(cam.x,cam.z,mid[0],mid[1]);if((away>330)!==far||group.visible===far){far=away>330;group.visible=!far;}
    if(far){for(const w of walk)w.p.hidden=true;return;}
    const lo=(head-len)-(dir<0&&!wait?26:7),hi=head+(dir>0&&!wait?26:7);
    for(const d of deals)if(d.row==='A'){const s=S0+d.s,want=s>lo&&s<hi?1:0;if(d.c!==want){d.c=clamp(d.c+(want?dt*.7:-dt*.35),0,1);set(d);}}
    for(const w of walk){const p=w.p;p.hidden=false;const onRail=S0+w.s>lo-4&&S0+w.s<hi+4;if(w.stop>0){w.stop-=dt;p.pose=w.look?POSE.talk(t,p.seed):POSE.idle(t,p.seed);}else{w.s+=w.d*w.v*dt;w.ph+=w.v*dt*4.4;p.pose=POSE.stroll(w.ph);if(w.s<2||w.s>150){w.d=w.s<2?1:-1;w.s=clamp(w.s,2,150);}if(Math.random()<dt*.14){w.stop=3+Math.random()*7;w.look=Math.random()<.5;w.face=Math.random()<.5?1:-1;}}
      const q=w.q0<3?Math.max(w.q0,w.q0>0&&onRail?2.2:-9):w.q0,[x,z]=at(w.s,q+Math.sin(w.s*.4+w.ph*.02)*.25);p.x=x;p.z=z;p.y=g(x,z);const h=w.stop>0?yaw(w.face):Math.atan2(U[0]*w.d,-U[1]*w.d);let e=h-p.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));p.yaw+=e*Math.min(1,dt*5);}
  }
  return {update,x:mid[0],z:mid[1],pos,trainAt:()=>pos[0],get moving(){return v>.3;},
    near(x,z){let b=null,d=1.5;for(const p of near){const q=dist(p.buy[0],p.buy[1],x,z);if(q<d&&!(p.c>.1)){d=q;b=p;}}return b;},
    board(x,z){for(const i of [1,2]){const P=pos[i],dx=x-P.x,dz=z-P.z;if(Math.abs(dx*P.ux+dz*P.uz)<(wide?7:5)&&Math.abs(-dx*P.uz+dz*P.ux)<(wide?3.4:2.7))return i;}return 0;},
    ride(i){ride=i;},seat(){const P=pos[ride||1];return [P.x,P.y,P.z];},off(){const P=pos[ride||1];ride=0;const o=wide?2.9:2.2;return [P.x-P.uz*o,P.z+P.ux*o];},dirAt:()=>{const P=pos[ride||1];return Math.atan2(P.ux*dir,-P.uz*dir);}};
}
