// Малий базар between Промінь street and the centre: 1 — the big hall with four rows of trousers and clothes, 2 — gabled roofs welded together
// with iron tables where the grannies sell curd, sour cream, milk, vegetables and fruit; the little houses (3) come from places.js. Cars along Промінь.
import * as THREE from 'three';
import {tint,merge} from './people.js?v=42c4f4de';
import {box,cyl,G4} from './places.js?v=42c4f4de';
const lite=!!window.__touch,TILT=.0185,HALL={x:-115.2,z:-223.1,w:27.2,d:29.7,eave:3.9,top:8.6};
const EAST=[-244.9,-253.3,-262,-270.1,-279.2].map(z=>({x0:-124.2,x1:-104,z,h:3.4,two:1})),WEST=[-248.4,-254.25,-260.35,-266.3,-272,-277.6].map(z=>({x0:-137.2,x1:-125.4,z,h:2.1}));
const ball=(r,x,y,z,c,sy=1)=>tint(new THREE.SphereGeometry(r,7,5).scale(1,sy,1).translate(x,y,z),c);
const cut=(P,d,c)=>tint(new THREE.ExtrudeGeometry(new THREE.Shape(P.map(p=>new THREE.Vector2(...p))),{depth:d,bevelEnabled:false}).translate(0,0,-d/2),c);
export const trousers=(c,l=.98)=>cut([[-.19,0],[.19,0],[.215,-.3],[.17,-l],[.05,-l],[.01,-.36],[-.01,-.36],[-.05,-l],[-.17,-l],[-.215,-.3]],.045,c);
export const shirt=c=>cut([[-.09,0],[.09,0],[.22,-.05],[.36,-.36],[.27,-.41],[.2,-.24],[.21,-.68],[-.21,-.68],[-.2,-.24],[-.27,-.41],[-.36,-.36],[-.22,-.05]],.05,c);
const DENIM=[0x2c4668,0x1f2f48,0x4f7196,0x23262c,0x6b8bab,0x3c3f45,0x7a6a52,0x55603f],TOPS=[0xb8312f,0xe9e2d2,0x2f6f9f,0x26282b,0x3b7a4a,0xd8a02e,0x7a3d78,0xd0487a,0x8a8f94];
// ---- a clothes stall, 2.9 m wide, customers at +z: trestle table with folded piles, rails with hangers, a mirror, bags
function stall(v){
  const L=[];let s=v*37+5;const r=()=>(s=s*16807%2147483647)/2147483647,pick=A=>A[Math.floor(r()*A.length)];
  L.push(box(2.7,.03,.86,0,.8,.05,0xd9d3c4),box(2.72,.5,.02,0,.56,.49,[0x2f5a7a,0x7a3040,0x3f6a4a,0x6a5a3a][v%4]));for(const x of [-1.25,1.25])for(const z of [-.3,.4])L.push(box(.035,.8,.035,x,.4,z,0x9aa0a4));
  for(let i=0;i<8;i++)for(let k=0;k<2;k++){const n=2+Math.floor(r()*5),x=-1.16+i*.33,z=-.16+k*.42;for(let q=0;q<n;q++)L.push(box(.28+r()*.02,.034,.35,x+r()*.015,.835+q*.036,z,v%4===3?pick(TOPS):pick(DENIM)));L.push(box(.06,.003,.04,x+.06,.836+n*.036,z+.12,0xf4f2ea));}
  // hanging rail behind the seller: clothes seen edge-on, and the best pieces facing the aisle
  for(const x of [-1.4,1.4])L.push(cyl(.02,.02,2.35,x,0,-1.45,0xb9bec1,7),cyl(.018,.018,2.35,x,0,.46,0xb9bec1,7));L.push(box(2.8,.03,.03,0,2.33,-1.45,0xb9bec1),box(2.8,.03,.03,0,1.5,-1.45,0xb9bec1),box(2.8,.03,.03,0,2.33,.46,0xb9bec1));for(const x of [-1.4,1.4])L.push(box(.03,.03,1.9,x,2.33,-.5,0xb9bec1));
  for(let i=0;i<9;i++){const x=-1.25+i*.31,t=v%2?shirt(pick(TOPS)):trousers(pick(DENIM));L.push(t.translate(x,2.28,-1.43),cyl(.004,.004,.05,x,2.27,-1.43,0x8a8f92,4));}
  for(let i=0;i<8;i++)L.push(trousers(pick(DENIM),.95).translate(-1.2+i*.34,1.46,-1.4+.03*(i%2)));
  for(const x of v%2?[-1.12]:[-1.12,1.12])L.push((v%3?trousers(pick(DENIM)):shirt(pick(TOPS))).translate(x,2.29,.47));
  for(const x of [-1.36,1.36])for(let i=0;i<2;i++)L.push(((i+v)%2?shirt(pick(TOPS)):trousers(pick(DENIM))).rotateY(Math.PI/2).translate(x,2.28,-1.2+i*.4));
  L.push(box(.5,.42,.36,-.9,.21,-1.05,0xb08a58),box(.62,.34,.36,.85,.17,-1.0,[0x2f5fa8,0xb8312f,0xe9e2d2,0x3b7a4a][v%4]),box(.42,.05,.34,.1,.45,-.95,0x7a5a3a));for(const x of [-.05,.25])L.push(box(.03,.44,.3,x,.22,-.95,0x7a5a3a));
  if(v%4===1)L.push(box(.42,1.5,.04,1.05,.8,.72,0x6a4a30),box(.36,1.42,.045,1.05,.8,.722,0xbcd0d8));return merge(L);
}
// ---- what lies on 1.2 m of an iron table, front at +z, y=0 is the table top
const GOODS={
  curd(L){for(let i=0;i<3;i++){const x=-.4+i*.4;L.push(cyl(.17,.13,.11,x,0,.02,[0xf4f4f0,0x7fb0d0,0xf4f4f0][i],14),ball(.155,x,.11,.02,0xfdfcf6,.62));}L.push(box(.3,.02,.24,.42,.012,-.27,0xf8f8f4),ball(.1,.42,.08,-.27,0xfbf8ec,.7),ball(.1,.2,.08,-.28,0xf4e6c0,.7));for(let i=0;i<4;i++)L.push(box(.13,.07,.13,-.5+i*.15,.035,.29,0xfbfaf4));},
  cream(L){for(let i=0;i<14;i++){const x=-.5+(i%7)*.165,z=-.16+Math.floor(i/7)*.24;L.push(cyl(.055,.055,.15,x,0,z,0xfbf8ee,10),cyl(.058,.058,.02,x,.15,z,[0xc23b2e,0xd8a02e,0x3b7a4a][i%3],10));}L.push(cyl(.14,.12,.24,-.35,0,.31,0xd8dcdc,14),cyl(.13,.13,.01,-.35,.235,.31,0xfffdf4,14));},
  milk(L){for(let i=0;i<15;i++){const x=-.5+(i%8)*.14,z=-.2+Math.floor(i/8)*.26;L.push(cyl(.045,.047,.21,x,0,z,0xfaf8f2,9),cyl(.016,.042,.06,x,.21,z,0xfaf8f2,9),cyl(.019,.019,.025,x,.265,z,[0x1d56a5,0xf0f0ec,0xc23b2e][i%3],8));}L.push(cyl(.12,.12,.28,.38,0,.24,0xc9ced0,14),cyl(.06,.1,.08,.38,.28,.24,0xc9ced0,14));},
  eggs(L){for(let k=0;k<2;k++)for(let q=0;q<2;q++){const y=q*.06;L.push(box(.33,.045,.33,-.36+k*.38,y+.022,-.05,0x9a917e));}for(let i=0;i<50;i++)L.push(tint(new THREE.SphereGeometry(.024,6,4).scale(1,1.25,1).translate(-.48+(i%5)*.06+Math.floor(i/25)*.38,.13,-.17+Math.floor(i%25/5)*.06),[0xe8c8a0,0xf4ede0,0xd8a878][i%3]));for(let i=0;i<3;i++)L.push(cyl(.06,.06,.15,.42,0,-.2+i*.17,[0xd89a2a,0xb8741a,0xe8b84a][i],10),cyl(.062,.062,.02,.42,.15,-.2+i*.17,0xf0ece0,10));},
  tomato(L){for(const [x,c,w] of [[-.38,0xc82a1c,1],[0,0x4d8a3a,.8],[.38,0xd2a32a,1]]){L.push(box(.35,.07,.5,x,.035,0,0xb08a55));for(let i=0;i<20;i++)L.push(ball(.045,x-.12+(i%4)*.08,.1+Math.floor(i/16)*.06,-.18+Math.floor(i%16/4)*.12,i%7===3?0xd85a2a:c,w));}},
  root(L){for(const [x,c] of [[-.38,0xb08a5a],[0,0xb56a34],[.38,0xe07424]]){L.push(box(.35,.1,.5,x,.05,0,0x9a7a4a));for(let i=0;i<14;i++)c===0xe07424?L.push(cyl(.012,.026,.17,0,0,0,c,6).rotateX(Math.PI/2).translate(x-.13+(i%7)*.043,.125+Math.floor(i/7)*.04,-.08+(i%2)*.12)):L.push(ball(.052,x-.11+(i%4)*.075,.13+Math.floor(i/12)*.05,-.17+Math.floor(i%12/4)*.16,c,.85));}},
  fruit(L){for(const [x,c,d] of [[-.38,0xb8241e,0x9aae3a],[0,0xc8b43a,0xa8a83a],[.38,0x4a2a5a,0x5a3468]]){L.push(cyl(.18,.14,.13,x,0,0,0xa8834e,12));for(let i=0;i<17;i++){const a=i*2.4,q=.145*Math.sqrt(i/17);L.push(ball(.045,x+Math.cos(a)*q,.16+(.145-q)*.4,Math.sin(a)*q,i%3?c:d));}}for(let i=0;i<4;i++)L.push(ball(.045,-.3+i*.2,.045,.3,0xb8241e));},
  greens(L){for(let i=0;i<4;i++)L.push(ball(.12,-.44+i*.24,.1,-.18,[0x9ab87a,0x7a9a5a,0xb0c890,0x6a3a5a][i],.85));for(let i=0;i<8;i++){const x=-.5+i*.14;L.push(cyl(.02,.014,.12,0,0,0,0xe8ecd8,6).rotateX(Math.PI/2.2).translate(x,.03,.1),ball(.05,x,.06,.29,[0x3f7a2c,0x5a9a3a][i%2],.6));}},
  grapes(L){for(const [x,c] of [[-.34,0x3a2348],[.02,0xb8c06a]]){L.push(box(.33,.08,.44,x,.04,0,0xa8834e));for(let b=0;b<4;b++)for(let i=0;i<11;i++){const a=i*2.4,q=.045*(1-i/13);L.push(ball(.02,x-.08+(b%2)*.16+Math.cos(a)*q,.12+Math.sin(a)*q*.6,-.16+Math.floor(b/2)*.2+i*.012,c));}}for(let i=0;i<4;i++)L.push(cyl(.05,.05,.13,.32+(i%2)*.14,0,-.12+Math.floor(i/2)*.2,[0xd89a2a,0xb06a1a][i%2],9),cyl(.052,.052,.02,.32+(i%2)*.14,.13,-.12+Math.floor(i/2)*.2,0xe8c23a,9));},
  nuts(L){for(let i=0;i<4;i++){const x=-.43+i*.28;L.push(cyl(.12,.1,.17,x,0,0,0xd8cba6,11));for(let q=0;q<12;q++){const a=q*2.4,w=.09*Math.sqrt(q/12);L.push(ball(.024,x+Math.cos(a)*w,.18,Math.sin(a)*w,[0xb08a55,0x5a2a24,0xe8dcc0,0x3a3026][i]));}}for(let i=0;i<6;i++)L.push(tint(new THREE.TorusGeometry(.05,.018,5,9).translate(-.45+i*.17,.05,.3),0xf0e8dc));}};
const KIND=Object.keys(GOODS),ORDER=['curd','cream','milk','eggs','tomato','root','fruit','greens','tomato','curd','grapes','nuts','root','fruit','cream','greens'];
export function createBazaar(E,{people,cars,looks,rnd,T}){
  const g=(x,z)=>E.groundAt(x,z)-.12,mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide}),iron=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.45,side:THREE.DoubleSide}),spots=[],sellers=[];
  const at=(u,v)=>[HALL.x+u+TILT*v,HALL.z-TILT*u+v],y=g(HALL.x,HALL.z),steel=[],wall=(a,b,c,d,h)=>E.dynamicWalls.push([a,b,c,d,h]);
  // corrugated sheet: drawn once, used on every roof
  const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');for(let x=0;x<256;x++){const k=.5+.5*Math.sin(x/256*Math.PI*16),v=150+k*62;q.fillStyle=`rgb(${v},${v+3},${v+5})`;q.fillRect(x,0,1,256);}for(let i=0;i<46;i++){q.fillStyle=`rgba(${120+i%3*20},${84+i%4*8},58,${.03+.05*(i%4)/4})`;q.fillRect((i*67)%256,(i*41)%200,5+i%9,30+(i*13)%60);}q.fillStyle='rgba(60,60,60,.35)';q.fillRect(0,0,256,2);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.anisotropy=8;const sheet=new THREE.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.1,roughness:.55,metalness:.35,side:THREE.DoubleSide}),RP=[],RU=[];
  const tri=(...v)=>{const [A,B,C]=v,n=new THREE.Vector3(B[0]-A[0],0,B[2]-A[2]).normalize();for(const p of v){RP.push(...p);const s=(p[0]-A[0])*n.x+(p[2]-A[2])*n.z,t=Math.hypot(p[0]-A[0]-n.x*s,p[1]-A[1],p[2]-A[2]-n.z*s);RU.push(s/1.6,t/3);}};
  const beam=(a,b,w,h,col=0x7f878c)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),l=d.length();steel.push(tint(new THREE.BoxGeometry(l,h,w).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),d.normalize())).translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),col));};
  // ---------- 1: the hall
  {const w=HALL.w/2,d=HALL.d/2,P=(u,v,h)=>{const [x,z]=at(u,v);return [x,y+h,z];},K=[[-w,d],[w,d],[w,-d],[-w,-d]],top=P(0,0,HALL.top);
    K.forEach((a,i)=>{const b=K[(i+1)%4];tri(P(...a,HALL.eave),P(...b,HALL.eave),top);beam(P(...a,HALL.eave-.1),P(...b,HALL.eave-.1),.16,.24);beam(P(...a,HALL.eave-.1),P(0,0,HALL.top-.12),.14,.2);
      for(let k=1;k<5;k++){const t=k/5,m=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],e=1-2*Math.abs(t-.5);beam(P(...m,HALL.eave-.08),P(m[0]*(1-e),m[1]*(1-e),HALL.eave+(HALL.top-HALL.eave)*e-.12),.07,.12);}
      for(const s of [.33,.66])beam(P(a[0]*(1-s),a[1]*(1-s),HALL.eave+(HALL.top-HALL.eave)*s-.1),P(b[0]*(1-s),b[1]*(1-s),HALL.eave+(HALL.top-HALL.eave)*s-.1),.07,.1);
      for(let k=0;k<5;k++){const t=k/5,[u,v]=[(a[0]+(b[0]-a[0])*t)*.985,(a[1]+(b[1]-a[1])*t)*.985],p=P(u,v,0);steel.push(box(.16,HALL.eave,.16,p[0],p[1]+HALL.eave/2,p[2],0x5d7a8c),box(.3,.05,.3,p[0],p[1]+.03,p[2],0x8a8f92));wall(p[0]-.1,p[2]-.1,p[0]+.1,p[2]+.1,y+3);wall(p[0]-.1,p[2]+.1,p[0]+.1,p[2]-.1,y+3);}});
    for(const v of [-d*.5,0,d*.5])beam(P(-w,v,HALL.eave-.05),P(w,v,HALL.eave-.05),.12,.18);for(const u of [-6.8,6.8])for(const v of [-d*.5,d*.5]){const p=P(u,v,0);steel.push(box(.14,5.4,.14,p[0],p[1]+2.7,p[2],0x5d7a8c));}
    (E.canopies||=[]).push((X,Z)=>{const u=X-HALL.x-TILT*(Z-HALL.z),v=Z-HALL.z+TILT*(X-HALL.x),e=Math.max(Math.abs(u)/w,Math.abs(v)/d);return e<1?y+HALL.eave+(HALL.top-HALL.eave)*(1-e):-1e9;});}
  const V=[0,1,2,3].map(v=>{const m=new THREE.InstancedMesh(stall(v),mat,12);m.count=0;m.receiveShadow=m.castShadow=true;E.scene.add(m);return m;}),M=new THREE.Matrix4();let ns=0;
  [[-10.2,1],[-3.4,-1],[3.4,1],[10.2,-1]].forEach(([u,f],row)=>{for(let i=0;i<9;i++){if(i===4)continue;const v=-12+i*3,[x,z]=at(u,v),m=V[(i+row*3)%4],r=TILT+f*Math.PI/2,n=ns++;m.setMatrixAt(m.count++,M.makeRotationY(r).setPosition(x,y,z));
    const [bx,bz]=at(u+f*1.25,v);spots.push({x:bx,z:bz,k:'cloth'});const c1=at(u-f*1.4,v-1.4),c2=at(u-f*1.4,v+1.4),c3=at(u+f*.5,v+1.4),c4=at(u+f*.5,v-1.4);wall(...c1,...c2,y+1.4);wall(...c3,...c4,y+.85);if(i===0||i===5)wall(...c4,...c1,y+1.2);if(i===3||i===8)wall(...c2,...c3,y+1.2);
    if(n%(lite?4:2)===0){const [sx,sz]=at(u-f*.75,v+.3);sellers.push(Object.assign(people.add(looks[['woman','woman','romni','woman'][n%4]](rnd('cloth'+n)),sx,y,sz,f>0?Math.PI/2:-Math.PI/2),{kind:'woman',name:T.names.clothseller,sell:1,baz:1}));}}});
  for(const m of V){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();}
  // ---------- 2: roofs and tables are one welded construction
  const chunks=[];let n=0;
  for(const b of [...EAST,...WEST]){const xm=(b.x0+b.x1)/2,yy=g(xm,b.z),len=b.x1-b.x0,lines=b.two?[[1.7,1],[-1.7,-1]]:[[.3,1]],rid=yy+3.35,eav=yy+2.65,h=b.h;
    tri([b.x0,eav,b.z+h],[b.x1,eav,b.z+h],[b.x1,rid,b.z]);tri([b.x0,eav,b.z+h],[b.x1,rid,b.z],[b.x0,rid,b.z]);tri([b.x1,eav,b.z-h],[b.x0,eav,b.z-h],[b.x0,rid,b.z]);tri([b.x1,eav,b.z-h],[b.x0,rid,b.z],[b.x1,rid,b.z]);
    E.canopies.push((X,Z)=>X>b.x0&&X<b.x1&&Math.abs(Z-b.z)<h?eav+(rid-eav)*(1-Math.abs(Z-b.z)/h):-1e9);
    const posts=Math.round(len/3.3),col=[0x4f7d92,0x56806a,0x6f7a80][n%3];beam([b.x0,rid-.06,b.z],[b.x1,rid-.06,b.z],.06,.08,col);for(const s of [-1,1])beam([b.x0,eav-.04,b.z+s*(h-.1)],[b.x1,eav-.04,b.z+s*(h-.1)],.05,.07,col);
    for(let i=0;i<=posts;i++){const x=b.x0+.12+(len-.24)*i/posts;for(const s of [-1,1])beam([x,rid-.07,b.z],[x,eav-.03,b.z+s*(h-.05)],.05,.06,col);
      for(const [o,f] of lines){const z=b.z+o;steel.push(box(.06,2.65+(.7)*(1-Math.abs(o)/h),.06,x,yy+(2.65+.7*(1-Math.abs(o)/h))/2,z-f*.38,col),box(.05,.86,.05,x,yy+.43,z+f*.36,col),box(.04,.04,.76,x,yy+.3,z,col));beam([x,yy+2.2,z-f*.38],[x,yy+2.78,b.two?z+f*1.1:z+f*1.0],.035,.04,col);if(!b.two)beam([x,yy+2.2,z-f*.38],[x,yy+2.72,b.z-1.6],.035,.04,col);}}
    for(const [o,f] of lines){const z=b.z+o,cnt=Math.floor((len-.4)/1.25);steel.push(box(len-.1,.035,.86,xm,yy+.88,z,0xb4bbbe),box(len-.1,.07,.03,xm,yy+.86,z+f*.43,col),box(len-.1,.025,.3,xm,yy+1.42,z-f*.36,0xaab1b4));wall(b.x0,z-.42,b.x1,z-.42,yy+.9);wall(b.x0,z+.42,b.x1,z+.42,yy+.9);wall(b.x0,z-.42,b.x0,z+.42,yy+.9);wall(b.x1,z-.42,b.x1,z+.42,yy+.9);
      for(let i=0;i<cnt;i++){const x=b.x0+.8+i*(len-1.6)/(cnt-1),k=ORDER[(i+n*5)%16];if((i*7+n*3)%11!==4)chunks.push({k,x,z,m:new THREE.Matrix4().makeRotationY(f>0?0:Math.PI).setPosition(x,yy+.9,z)});spots.push({x,z:z+f*1.05,k});
        if((i+n)%(lite?6:3)===1){const kind=['granny','granny','granny','woman','grandpa','granny'][(i+n)%6];sellers.push(Object.assign(people.add(looks[kind](rnd('baba'+n+'_'+i)),x,yy,z-f*.82,f>0?Math.PI:0),{kind,name:T.names.seller,sell:1,baz:1}));}}n++;}}
  // ---------- the row by the phone shops: grannies side by side, looking west at the little shops (where the user stands on the photograph)
  {const X=-126.3,row=['milk','greens','curd','tomato','eggs','root','cream','fruit','grapes','nuts','milk'];let i=0;for(let z=-116.4;z<=-94.6;z+=2.3){if(Math.abs(z+107.4)<.9)z+=1;const k=row[i%11],yy=g(X,z),cloth=[0xe9e2d2,0x7f9fbf,0xc9655d,0xe0cf9a,0x8fae82][i%5];
    steel.push(box(.72,.03,1.36,X,yy+.76,z,0x9a7a50),box(.74,.012,1.38,X,yy+.782,z,cloth),box(.012,.3,1.38,X-.372,yy+.64,z,cloth));for(const a of [-.3,.3])for(const b of [-.6,.6])steel.push(box(.04,.75,.04,X+a,yy+.375,z+b,0x7a5a3a));
    steel.push(box(.36,.3,.44,X+.75,yy+.15,z-.75,[0x9a7a50,0x3f6fae,0x7a8f5a][i%3]),cyl(.15,.12,.28,X-.05,yy,z+.45,[0xc9ced0,0x3a6fa8,0xf0f0ec][i%3],12));if(i%3===0)steel.push(box(.3,.03,.32,X+1.35,yy+.44,z+.1,0x7a5a3a),...[-.12,.12].map(q=>box(.03,.44,.28,X+1.35+q,yy+.22,z+.1,0x7a5a3a)));
    chunks.push({k,x:X,z,m:new THREE.Matrix4().makeRotationY(-Math.PI/2).setPosition(X,yy+.79,z)});spots.push({x:X-1.0,z,k});wall(X-.36,z-.68,X-.36,z+.68,yy+.8);wall(X+.36,z-.68,X+.36,z+.68,yy+.8);wall(X-.36,z-.68,X+.36,z-.68,yy+.8);wall(X-.36,z+.68,X+.36,z+.68,yy+.8);
    const kind=['granny','granny','romni','granny','grandpa'][i%5];sellers.push(Object.assign(people.add(looks[kind](rnd('ryad'+i)),X+.78,yy,z,-Math.PI/2),{kind,name:T.names.seller,sell:1,baz:1}));i++;}}
  const goods=KIND.map(k=>{const L=[];GOODS[k](L);const m=new THREE.InstancedMesh(merge(L),mat,60);m.count=0;m.visible=false;m.frustumCulled=false;m.receiveShadow=true;E.scene.add(m);return m;});
  {const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.Float32BufferAttribute(RP,3));r.setAttribute('uv',new THREE.Float32BufferAttribute(RU,2));r.computeVertexNormals();for(const m of [new THREE.Mesh(r,sheet),new THREE.Mesh(merge(steel),iron)]){m.castShadow=m.receiveShadow=true;E.scene.add(m);}}
  // ---------- buyers walking around stand still here and there, talking
  [[-118,-232],[-108.5,-216.5],[-114,-249],[-131,-257.4],[-112,-266],[-120.6,-222]].slice(0,lite?3:6).forEach(([x,z],i)=>sellers.push(Object.assign(people.add(looks[['woman','man','granny','woman','grandpa','girl'][i]](rnd('buyer'+i)),x,g(x,z),z,i*1.3),{kind:['woman','man','granny','woman','grandpa','woman'][i],name:T.names[['woman','man','granny','woman','grandpa','woman'][i]],baz:1})));
  // ---------- cars along Промінь street
  const PC=['8f9498','1c1f24','d9d6cc','5a2226','2f4a66','a8adb0','3b4a3c','c9c4b4','6a1f22','24405a'].map(h=>new THREE.Color('#'+h)),S=[];let k=0;const park=(x,z,h)=>S.push([x,z,h]);
  for(let z=-325;z<=-301;z+=2.7)park(-156.5,z,Math.PI/2);for(let z=-314;z<=-300;z+=2.7)park(-163.5,z,-Math.PI/2);for(let i=0;i<3;i++)park(-147,-352+i*2.6,Math.PI/2);for(let z=-270;z<=-218;z+=2.9)park(-188.5,z,Math.PI/2);
  for(const [x,z,h] of S){k++;if(k%7===3||lite&&k%2)continue;const type=k%11===5?'bus':k%13===7?'gle':k%2?'saloon':'liftback';cars.add(type,x+Math.sin(k*3.1)*.25,z,h+Math.sin(k*1.7)*.03,PC[k%10],true);}
  E.forest?.add?.(-168,g(-168,-297),-297,13,5.4,0);
  const T0=T.bazaar;let last=-9;
  return {spots,sellers,
    near(x,z){let b=null,d=1.35;for(const s of spots){const e=Math.hypot(s.x-x,s.z-z);if(e<d){d=e;b=s;}}return b&&T0[b.k];},
    update(t,cam){if(t-last<.3)return;last=t;const far=Math.hypot(cam.x+118,cam.z+245);if(far>190&&this.off)return;this.off=far>190;const R=lite?24:46,G=lite?20:44;
      for(const p of sellers){const d=Math.hypot(p.x-cam.x,p.z-cam.z);p.hidden=d>R;}
      for(const m of V)m.visible=far<(lite?75:150);
      const N=KIND.map(()=>0);for(const c of chunks){if(Math.hypot(c.x-cam.x,c.z-cam.z)>G)continue;const i=KIND.indexOf(c.k);if(N[i]<60)goods[i].setMatrixAt(N[i]++,c.m);}goods.forEach((m,i)=>{m.count=N[i];m.visible=N[i]>0;m.instanceMatrix.needsUpdate=true;});}};
}
