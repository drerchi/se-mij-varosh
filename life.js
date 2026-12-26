// Life around the town: number plates and street names, the central square with its cherry trees, benches and youth,
// the loud car by the house of culture, stray dogs, the artificial-grass pitch, the castle's notice board.
import * as THREE from 'three';
import {tint,merge,prop,looks,POSE} from './people.js?v=42c4f4de';
import {sign} from './props.js?v=42c4f4de';
import {wrap} from './vehicles.js?v=42c4f4de';
import {T} from './texts.js?v=42c4f4de';
import {IR,LOC} from './towns.js?v=42c4f4de';
const box=(w,h,d,x,y,z,c)=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c),cyl=(a,b,h,x,y,z,c,s=10)=>tint(new THREE.CylinderGeometry(a,b,h,s).translate(x,y+h/2,z),c);
const std=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,...o}),dist=(a,b,c,d)=>Math.hypot(a-c,b-d),pick=a=>a[Math.floor(Math.random()*a.length)];
const seeded=s=>()=>(s=s*16807%2147483647)/2147483647;
const solid=(E,x,z,h,w,d,top)=>{const c=Math.cos(h),s=Math.sin(h),P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+c*i*w/2-s*j*d/2,z+s*i*w/2+c*j*d/2]);P.forEach((p,i)=>E.dynamicWalls.push([...p,...P[(i+1)%4],top]));};

// ---------- Plates: one picture with every letter, one small mesh rebuilt for the houses around the player ----------
export class Plates{
  constructor(E,P){
    this.E=E;this.P=P;this.x=1e9;this.z=1e9;const S=1024,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
    g.fillStyle='#1d4f96';g.fillRect(0,0,S,S);g.fillStyle='#fff';g.font='700 62px Arial,"DejaVu Sans",sans-serif';g.textBaseline='middle';this.G={};
    [..."0123456789АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯабвгґдеєжзиіїйклмнопрстуфхцчшщьюя-/.’'«» "].forEach((k,i)=>{const x=8+i%13*78,y=8+Math.floor(i/13)*78,w=g.measureText(k).width;g.fillText(k,x+2,y+37);this.G[k]=[x/S,1-(y+70)/S,(w+4)/S,70/S,w/62];});
    g.fillStyle='#fff';g.fillRect(S-40,S-40,40,40);this.white=[(S-20)/S,20/S];this.blue=[4/S,1-4/S];
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    this.mesh=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({map:t,roughness:.35,envMap:E.envTex,envMapIntensity:.35}));this.mesh.frustumCulled=false;this.mesh.receiveShadow=true;E.scene.add(this.mesh);
  }
  update(x,z,lite){
    if(dist(x,z,this.x,this.z)<12)return;this.x=x;this.z=z;const pos=[],uv=[],nor=[],R=lite?45:70,E=this.E;
    const quad=(o,c,s,u0,u1,y0,y1,d,U)=>{const p=(u,y)=>[o[0]+c*u+s*d,y,o[1]+s*u-c*d],A=p(u0,y0),B=p(u1,y0),C=p(u1,y1),D=p(u0,y1);pos.push(...A,...B,...C,...A,...C,...D);for(let i=0;i<6;i++)nor.push(s,0,-c);const [a,b,w,h]=U;uv.push(a,b,a+w,b,a+w,b+h,a,b,a+w,b+h,a,b+h);};
    const plate=(q,text,y,wid,h)=>{const o=[q[0],q[1]],s=Math.sin(q[2]),c=Math.cos(q[2]),L=[...text].map(k=>this.G[k]||this.G['-']);let f=h*.72,w=L.reduce((a,b)=>a+b[4],0)*f;const W=wid||Math.max(h*1.25,w+h*.5);if(w>W*.92){f*=W*.92/w;w=W*.92;}
      // seen from the street the reader's right is to the wall's left, so letters run against the wall's own axis
      quad(o,-c,-s,-W/2-.012,W/2+.012,y-h/2-.012,y+h/2+.012,-.0,[...this.white,0,0]);quad(o,-c,-s,-W/2,W/2,y-h/2,y+h/2,-.006,[...this.blue,0,0]);let u=-w/2;for(const g of L){quad(o,-c,-s,u,u+g[4]*f+f*.06,y-f*.56,y+f*.56,-.012,[g[0],g[1],g[2],g[3]]);u+=g[4]*f;}};
    for(const q of this.P.plates||[])if(Math.abs(q[0]-x)<R&&Math.abs(q[1]-z)<R)plate(q,q[3],E.groundAt(q[0],q[1])+2.24+(q[6]||0),0,.24);
    for(const q of this.P.streets||[])if(Math.abs(q[0]-x)<R*1.4&&Math.abs(q[1]-z)<R*1.4)plate(q,q[3],E.groundAt(q[0],q[1])-.12+q[4],q[5],.3);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));this.mesh.geometry.dispose();this.mesh.geometry=g;this.mesh.visible=pos.length>0;
  }
}
// ---------- The street under your feet ----------
export function streetFinder(game){
  const N=game.nodes,names=game.names||[],C=60,grid=new Map();
  game.edges.forEach((e,i)=>{if(!(e[4]>=0))return;const A=N[e[0]],B=N[e[1]];for(let x=Math.floor((Math.min(A[0],B[0])-30)/C);x<=Math.floor((Math.max(A[0],B[0])+30)/C);x++)for(let z=Math.floor((Math.min(A[1],B[1])-30)/C);z<=Math.floor((Math.max(A[1],B[1])+30)/C);z++){const k=x+','+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(i);}});
  let last=-1;
  return (x,z)=>{let best=-1,bd=30;for(const i of grid.get(Math.floor(x/C)+','+Math.floor(z/C))||[]){const e=game.edges[i],A=N[e[0]],B=N[e[1]],dx=B[0]-A[0],dz=B[1]-A[1],t=Math.max(0,Math.min(1,((x-A[0])*dx+(z-A[1])*dz)/(dx*dx+dz*dz||1)));let d=Math.max(0,Math.hypot(A[0]+dx*t-x,A[1]+dz*t-z)-e[2]/2);if(e[4]===last)d-=4;if(d<bd){bd=d;best=e[4];}}last=best;return best<0?'':names[best];};
}
// ---------- The promenade from the Roman Catholic church to the Dormition church ----------
// It begins at the round paving with the winemaker, in front of the east wall of the church.
const WAY=[[39.5,-48],[45,-47.2],[64,-54.5],[83,-57],[111,-51],[139,-45],[165.500,-40],[192,-35],[238,-26],[303,-13]],HALF=1.9,STATUE=[31,-48.2],YARD=(()=>{const P=[[6,-72.6],[17.2,-67.3],[19,-46.4],[20.2,-29.4],[10,-20.4],[31.5,-20.4],[30.5,-32]];for(let i=0;i<=16;i++){const a=(110-i*13.75)*Math.PI/180;P.push([STATUE[0]+Math.cos(a)*9,STATUE[1]+Math.sin(a)*9]);}P.push([27,-64],[27,-72.6]);return P;})();
const legs=WAY.slice(1).map((b,i)=>{const a=WAY[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return {a,b,l,tx:(b[0]-a[0])/l,tz:(b[1]-a[1])/l};}),LONG=legs.reduce((q,e)=>q+e.l,0);
// A point s metres along the way and o metres to its right; also the direction there.
export function along(s,o=0){let e=legs[0];for(const q of legs){e=q;if(s<=q.l)break;if(q!==legs[legs.length-1])s-=q.l;}return [e.a[0]+e.tx*s-e.tz*o,e.a[1]+e.tz*s+e.tx*o,e.tx,e.tz];}
// The way before the square is a broad one: its right edge lies where the second footpath used to run, and the right row of trees stands beyond it.
const WIDE=9.4,SQ=legs.slice(0,5).reduce((q,e)=>q+e.l,0),right=s=>s>SQ+12?HALF:HALF+(WIDE-HALF)*Math.max(0,Math.min(1,(s-3)/20));
const onWay=(x,z,m=0)=>{let b=1e9,S=0,O=0,q=0;for(const {a,l,tx,tz} of legs){const u=(x-a[0])*tx+(z-a[1])*tz,t=Math.max(0,Math.min(l,u)),d=dist(x,z,a[0]+tx*t,a[1]+tz*t);if(d<b){b=d;S=q+t;O=(z-a[1])*tx-(x-a[0])*tz>0?d:-d;}q+=l;}return O>-HALF-m&&O<right(S)+m;};
const offWay=(x,z)=>Math.min(...legs.map(({a,b,l,tx,tz})=>{const t=Math.max(0,Math.min(l,(x-a[0])*tx+(z-a[1])*tz));return dist(x,z,a[0]+tx*t,a[1]+tz*t);}));
const inPoly=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c;};
// The square itself stays empty: no benches, lamps, bins or trees on the paving.
const PAVING=[[150,-58.6],[196,-49],[190,-27],[158,-32],[148,-38]],bare=(x,z,m=2.5)=>[[0,0],[m,0],[-m,0],[0,m],[0,-m]].some(([i,j])=>inPoly(x+i,z+j,PAVING));
const SQUARE=[149,-60,188.5,-20],onSquare=(x,z,m=0)=>x>SQUARE[0]-m&&x<SQUARE[2]+m&&z>SQUARE[1]-m&&z<SQUARE[3]+m;
const clearSpot=(E,x,z,r)=>{for(const [i,j] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]]){const k=E.surfaceAt(x+i,z+j);if(k==='road'||k==='house')return false;}return IR||dist(x,z,...STATUE)>r+3&&dist(x,z,169.1,-50.3)>r+3&&!(x>155&&x<179&&z>-32&&z<-19)&&dist(x,z,187.1,-24.6)>r+1.8;};
function promenade(E,lite){
  const seats=[],L=[],lamps=[],y0=(x,z)=>E.groundAt(x,z)-.12,wood=0x8a4a2c,iron=0x202425;
  { // paving slabs between two pale kerbs
    const pos=[],col=[],ix=[],N=Math.ceil(LONG/2),quad=(a,b,c,d,k)=>{const n=pos.length/3;for(const p of [a,b,c,d]){pos.push(...p);col.push(...k,255);}ix.push(n,n+1,n+2,n,n+2,n+3);},P=(s,o,h)=>{const [x,z]=along(s,o);return [x,y0(x,z)+h,z];};
    for(let i=0;i<N;i++){const a=i/N*LONG,b=(i+1)/N*LONG,t=.075;if(bare(...along((a+b)/2),0))continue;quad(P(a,-HALF,t),P(b,-HALF,t),P(b,0,t),P(a,0,t),[196,176,160]);const ra=right(a),rb=right(b);for(let j=0;j<4;j++){const u=ra*j/4,v=ra*(j+1)/4,U=rb*j/4,W=rb*(j+1)/4;if(!bare(...along((a+b)/2,(u+v)/2),0))quad(P(a,u,t),P(b,U,t),P(b,W,t),P(a,v,t),[196,176,160]);}
      for(const s of [-1,1]){const q=s<0?-HALF:ra,Q=s<0?-HALF:rb,w=q+s*.14,W=Q+s*.14,k=[206,202,194];if(bare(...along((a+b)/2,q),0))continue;quad(P(a,q,.125),P(b,Q,.125),P(b,W,.125),P(a,w,.125),k);quad(P(a,q,.03),P(b,Q,.03),P(b,Q,.125),P(a,q,.125),k);quad(P(a,w,-.12),P(b,W,-.12),P(b,W,.125),P(a,w,.125),k);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Uint8BufferAttribute(col,4,true));g.setIndex(ix);const m=new THREE.Mesh(g,E.districtMaterial(3));m.receiveShadow=true;E.scene.add(m);}
  const bench=(x,z,h)=>{const y=y0(x,z)+.02,S=[];for(let i=0;i<5;i++)S.push(tint(new THREE.BoxGeometry(1.9,.034,.082).rotateX(i===4?.12:0).translate(0,.45+(i===4?.004:0),-.19+i*.098),wood));for(let i=0;i<4;i++)S.push(tint(new THREE.BoxGeometry(1.9,.078,.028).rotateX(.2).translate(0,.57+i*.1,-.245-i*.021),wood));
    for(const s of [-.8,.8]){S.push(box(.05,.05,.52,s,.42,-.02,iron),tint(new THREE.BoxGeometry(.05,.5,.05).rotateX(.2).translate(s,.7,-.285),iron),box(.045,.035,.44,s,.67,-.04,iron),box(.04,.24,.04,s,.55,.16,iron));for(const q of [-.2,.2])S.push(tint(new THREE.BoxGeometry(.05,.44,.05).rotateX(q*.7).translate(s,.21,q),iron));S.push(tint(new THREE.TorusGeometry(.085,.014,6,14).rotateY(Math.PI/2).translate(s,.29,0),iron));}
    L.push(merge(S).applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI-h).setPosition(x,y,z)));solid(E,x-Math.sin(h)*.05,z+Math.cos(h)*.05,h,1.95,.5,y+.9);
    const a=u=>[x+Math.cos(h)*u+Math.sin(h)*.02,z+Math.sin(h)*u-Math.cos(h)*.02];seats.push({x,z,h,y,at:[a(-.58),a(0),a(.58)],plaza:onSquare(x,z,14)});};
  // Benches on both sides, each looking at the path; lamps and litter bins between them.
  for(const o of [-1,1])for(let s=6+(o>0?5:0),k=0;s<LONG-3;s+=10,k++){
    const [x,z,tx,tz]=along(s,o<0?-HALF-.62:right(s)+.62),h=Math.atan2(o*tz,o*tx);if(!bare(x,z)&&clearSpot(E,x,z,1.1)&&!legs.some(e=>dist(x,z,...e.a)<1.6))bench(x,z,h);
    const q=along(s+2.1,o<0?-HALF-.55:right(s+2.1)+.55);if(k%2===0&&!bare(...q)&&clearSpot(E,q[0],q[1],.5)){const y=y0(q[0],q[1]);L.push(merge([cyl(.2,.17,.62,0,.1,0,0x3f5a48,14),cyl(.215,.215,.035,0,.72,0,0x24332a,14),cyl(.03,.03,.75,0,0,0,iron,6)]).translate(q[0],y,q[1]));}
    const w=along(s+5,o<0?-HALF-.7:right(s+5)+.7);if(k%2===(o>0?1:0)&&!bare(...w)&&clearSpot(E,w[0],w[1],.6)){const y=y0(w[0],w[1]);lamps.push([w[0],y+3.72,w[1]]);L.push(merge([cyl(.13,.16,.34,0,0,0,iron,10),cyl(.045,.065,3.1,0,.34,0,iron,10),cyl(.1,.1,.05,0,1.0,0,iron,10),cyl(.17,.06,.12,0,3.42,0,iron,8),cyl(.03,.27,.2,0,3.93,0,iron,8),ball(.05,0,4.16,0,iron)]).translate(w[0],y,w[1]));E.dynamicWalls.push([w[0]-.12,w[1],w[0]+.12,w[1],y+3]);}
  }
  { // stone setts along the church fence and around the winemaker, benches with their backs to the fence
    const V=YARD.map(p=>new THREE.Vector2(...p)),pos=[],col=[];for(const t of THREE.ShapeUtils.triangulateShape(V,[]))for(const i of t){pos.push(V[i].x,y0(V[i].x,V[i].y)+.1,V[i].y);col.push(139,136,128,254);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Uint8BufferAttribute(col,4,true));const m=new THREE.Mesh(g,E.districtMaterial(2));m.receiveShadow=true;E.scene.add(m);
    for(const [x,z] of [[19.6,-60.5],[19.3,-56.5],[20.6,-40],[20.9,-36]])bench(x,z,Math.PI/2);
  }
  const m=new THREE.Mesh(merge(L),std({roughness:.6}));m.castShadow=m.receiveShadow=true;E.scene.add(m);
  const g=new THREE.InstancedMesh(new THREE.CylinderGeometry(.2,.13,.42,8),new THREE.MeshStandardMaterial({color:0xfff4dc,emissive:0xffdfa8,emissiveIntensity:.35,roughness:.25,transparent:true,opacity:.86}),lamps.length),M=new THREE.Matrix4();lamps.forEach((q,i)=>g.setMatrixAt(i,M.makeTranslation(...q)));E.scene.add(g);
  return seats;
}
const ball=(r,x,y,z,c)=>tint(new THREE.SphereGeometry(r,10,8).translate(x,y,z),c);
// ---------- Cherry trees in bloom: only two rows, one at each side of the path ----------
function sakuras(E){
  const T=[],r=seeded(4021),put=(x,z,big)=>{if(!clearSpot(E,x,z,1.3)||onSquare(x,z,2)||bare(x,z)||inPoly(x,z,YARD)||T.some(q=>dist(x,z,q[0],q[1])<6.6))return;const R=big+r()*.9;T.push([x,z,R]);E.forest.add(x,E.groundAt(x,z)-.16,z,R*(1.62+r()*.22),R,6);};
  for(const o of [-1,1])for(let s=2+(o>0?4.4:0);s<LONG+4;s+=8.8){const [x,z]=along(s+r()-.5,o<0?-5.1-r()*.6:right(s)+3.2+r()*.6);put(x,z,3.9);}
  for(const [x,z] of [[36,-60],[29.4,-65],[38.5,-36],[37.5,-28.6]])put(x,z,3.7); // the two rows go on at both sides of the winemaker
  return T;
}
// Petals in the air and on the ground around the player. The falling is done by the graphics card.
class Petals{
  constructor(E,trees,n){
    this.E=E;this.trees=trees;this.at=[1e9,0];const shape=new THREE.BufferGeometry();shape.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-1, .72,.12,.1, .3,.05,.95, 0,.02,.75, -.3,.05,.95, -.72,.12,.1],3));shape.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0],3));shape.setIndex([0,2,1,0,3,2,0,4,3,0,5,4]);
    const make=(fall,count)=>{const g=shape.clone(),m=new THREE.MeshStandardMaterial({roughness:.9,color:fall?0xffd3df:0xf3bccb,side:THREE.DoubleSide,emissive:0xff9db8,emissiveIntensity:fall?.22:.06});g.setAttribute('q',new THREE.InstancedBufferAttribute(new Float32Array(count*4),4));g.setAttribute('v',new THREE.InstancedBufferAttribute(new Float32Array(count*4),4));
      m.onBeforeCompile=s=>{s.uniforms.uT=E.time;s.vertexShader='attribute vec4 q,v;uniform float uT;\nmat3 turn(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y)*mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x)*mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.);}\n'+s.vertexShader.replace('#include <beginnormal_vertex>',fall?`float H=v.x,a=mod(uT*v.y+q.w*H,H),k=smoothstep(0.,.5,a)*smoothstep(H,H-.2,a);mat3 R=turn(vec3(uT*1.9*v.z+q.w*40.,uT*.9+q.w*17.,uT*1.4*v.z+q.w*9.));vec3 objectNormal=R*normal;`:`mat3 R=turn(vec3(v.x,v.y,v.z));vec3 objectNormal=vec3(0.,1.,0.);`)
        .replace('#include <begin_vertex>',fall?`vec3 transformed=R*position*v.w*k+q.xyz;transformed.y-=a;float w=a*.32;transformed.x+=w*(1.+.5*sin(uT*.31+q.x*.1))+sin(uT*1.6+q.w*31.)*.28;transformed.z+=w*.55+cos(uT*1.25+q.w*23.)*.3;`:`vec3 transformed=R*position*v.w+q.xyz;`);};
      m.customProgramCacheKey=()=>'petal'+fall;const o=new THREE.InstancedMesh(g,m,count);for(let i=0;i<count;i++)o.setMatrixAt(i,new THREE.Matrix4());o.count=0;o.frustumCulled=false;o.receiveShadow=!fall;E.scene.add(o);return o;};
    this.max=n;this.air=make(true,n);this.floor=make(false,n*6);this.carpet();
  }
  carpet(){ // where thousands lie together they are one picture: round drifts under the trees and a strip along the path
    const S=1024,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),r=seeded(12);for(let i=0;i<5200;i++){const x=r()*S,y=r()*S,k=4.2+r()*3,a=r()*6.283,sq=.45+r()*.4;g.fillStyle=`hsl(${340+r()*12},${58+r()*24}%,${76+r()*14}%)`;for(const [X,Y] of [[x,y],[x-S,y],[x,y-S],[x-S,y-S]]){if(X<-9||Y<-9)continue;g.beginPath();g.ellipse(X,Y,k,k*sq,a,0,7);g.fill();}}
    const I=g.getImageData(0,0,S,S),D=I.data;for(let i=0;i<D.length;i+=4)if(D[i+3]<250){D[i]=246;D[i+1]=196;D[i+2]=211;} // no dark rims
    const t=new THREE.DataTexture(new Uint8Array(D.buffer),S,S);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;const pos=[],uv=[],col=[],V=(x,z,h,a)=>{pos.push(x,this.E.groundAt(x,z)-.12+h,z);uv.push(x/2.7,z/2.7);col.push(1,1,1,a);};
    for(const [x,z,R] of this.trees){const Q=R*1.32,N=18;for(let i=0;i<N;i++)for(const [r0,r1,a0,a1] of [[0,.62,.95,.72],[.62,1,.72,0]]){const p=(k,q)=>[x+.5+Math.cos(k/N*6.283)*q*Q,z+.25+Math.sin(k/N*6.283)*q*Q],A=p(i,r0),B=p(i+1,r0),C=p(i+1,r1),D=p(i,r1);for(const [q,a] of [[A,a0],[B,a0],[C,a1],[A,a0],[C,a1],[D,a1]])V(...q,-.012,a);}}
    for(let s=0;s<LONG;s+=2)for(const [o0,o1] of [[-HALF,-.9],[-.9,.9],...(right(s)>4?[[.9,4],[4,6.6],[6.6,right(s)]]:[[.9,right(s)]])]){const p=(q,o)=>{const [x,z]=along(q,o),n=this.trees.reduce((m,t)=>Math.min(m,dist(x,z,t[0],t[1])),99);return [x,z,.078,Math.max(0,Math.min(1,(8-n)/3))*(Math.abs(o)>1?.8:.28)];},A=p(s,o0),B=p(s+2,o0),C=p(s+2,o1),D=p(s,o1);for(const q of [A,C,B,A,D,C])V(...q);}
    const G=new THREE.BufferGeometry(),n=pos.length/3,N=new Float32Array(n*3);for(let i=0;i<n;i++)N[i*3+1]=1;G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setAttribute('color',new THREE.Float32BufferAttribute(col,4));
    const m=new THREE.Mesh(G,new THREE.MeshStandardMaterial({roughness:1,map:t,vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1.2,polygonOffsetUnits:-4}));m.receiveShadow=true;m.renderOrder=0;this.E.scene.add(m);
  }
  update(body,far,level){
    const on=!this.E.room&&!far;this.air.visible=this.floor.visible=on;if(!on||(level===this.level&&dist(body.x,body.z,...this.at)<9))return;this.level=level;this.at=[body.x,body.z];const E=this.E,L=this.trees.map(t=>[dist(t[0],t[1],body.x,body.z),t]).filter(q=>q[0]<48).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
    if(!L.length){this.air.count=this.floor.count=0;return;}const share=level==='ultra'?1:level==='eco'?.25:.5,nA=Math.min(this.max*share|0,L.length*75),nF=Math.min(this.max*6*share|0,L.length*420),r=seeded(Math.abs(body.x*7+body.z*13|0)+3),A=this.air.geometry.attributes,F=this.floor.geometry.attributes;
    for(let i=0;i<nA;i++){const [x,z,R]=L[Math.floor(r()*r()*L.length)],a=r()*6.283,d=Math.sqrt(r())*R*1.05,h=R*(1.0+r()*.55),X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;A.q.setXYZW(i,X,E.groundAt(X,Z)-.1+h,Z,r());A.v.setXYZW(i,h,.55+r()*.4,.6+r()*.8,.021+r()*.013);}
    for(let i=0;i<nF;i++){const [x,z,R]=L[i%L.length],a=r()*6.283,d=Math.sqrt(r())*R*1.35+.2,X=x+Math.cos(a)*d+.6,Z=z+Math.sin(a)*d+.3,w=onWay(X,Z)?0:onWay(X,Z,.14)?1:2;F.q.setXYZW(i,X,E.groundAt(X,Z)-.12+(w===0?.082:w===1?.132:.012+r()*.02),Z,0);F.v.setXYZW(i,(r()-.5)*.5,r()*6.28,(r()-.5)*.5,.024+r()*.016);}
    this.air.count=nA;this.floor.count=nF;for(const g of [A,F]){g.q.needsUpdate=g.v.needsUpdate=true;}
  }
}
// ---------- Original dance track, played by the car's speakers ----------
class Speakers{
  constructor(){this.v=0;}
  start(AC){
    this.AC=AC;this.out=AC.createGain();this.out.gain.value=0;this.lp=AC.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=800;const c=AC.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=6;this.bus=AC.createGain();this.bus.connect(c).connect(this.lp).connect(this.out).connect(AC.destination);
    const n=AC.createBuffer(1,AC.sampleRate*.4,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noise=n;this.next=AC.currentTime+.1;this.step=0;
  }
  tone(t,f,d,type,vol,cut=2400,glide=0){const A=this.AC,o=A.createOscillator(),g=A.createGain(),q=A.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(cut,t);q.frequency.exponentialRampToValueAtTime(cut*.35,t+d);o.type=type;o.frequency.setValueAtTime(f*(glide?1.06:1),t);if(glide)o.frequency.exponentialRampToValueAtTime(f,t+.05);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q).connect(g).connect(this.bus);o.start(t);o.stop(t+d+.02);}
  hit(t,f,d,vol){const A=this.AC,s=A.createBufferSource(),q=A.createBiquadFilter(),g=A.createGain();s.buffer=this.noise;q.type=f>4000?'highpass':'bandpass';q.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q).connect(g).connect(this.bus);s.start(t);s.stop(t+d);}
  play(t,i){
    const A=this.AC,s=i%16,bar=Math.floor(i/16)%8,m=k=>440*2**((k-69)/12);
    if(s%4===0){const o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(43,t+.12);g.gain.setValueAtTime(1,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(this.bus);o.start(t);o.stop(t+.32);}
    if(s%8===4)this.hit(t,1800,.16,.55);if(s%2===0)this.hit(t,8000,s%4===2?.09:.035,.22);
    const root=[45,45,46,45,43,43,46,45][bar];if([2,3,6,8,10,11,14].includes(s))this.tone(t,m(root-(s===8?0:12)+(s===11?12:0)),.17,'sawtooth',.5,700);
    const tune=[[69,0,70,73,0,74,0,73,70,0,69,0,70,0,73,0],[76,0,0,74,73,0,70,0,73,0,70,69,0,0,67,0]][bar%2],k=tune[(s+(bar>5?2:0))%16];if(bar>1&&k)this.tone(t,m(k+(bar>5?12:0)),.22,'square',.17,3000,1);
    if(s%4===2)for(const q of [0,bar%4===2?4:3,7])this.tone(t,m(root+12+q+(bar%4===2?0:0)),.13,'sawtooth',.1,1900);
  }
  update(AC,d,dt){
    this.near=Math.max(0,1-d/48);
    if(!AC)return;if(!this.out){if(d>60)return;this.start(AC);}const near=Math.max(0,1-d/48);this.out.gain.setTargetAtTime(near*near*.62,AC.currentTime,.15);this.lp.frequency.setTargetAtTime(300+near**3*15000,AC.currentTime,.15);
    if(d>50){this.next=AC.currentTime+.05;return;}if(this.next<AC.currentTime-.2)this.next=AC.currentTime+.05;const beat=60/126/4;while(this.next<AC.currentTime+.18){this.play(this.next,this.step++);this.next+=beat;}
  }
}
// ---------- Stray dogs ----------
class Dogs{
  constructor(E,spots,lite){
    this.E=E;this.list=[];this.time={value:0};const names=['Dog_GermanShepard_01','Dog_Beagle_01'],N=spots.length;this.sets=names.map((n,k)=>{
      const src=prop(n),m=new THREE.InstancedMesh(src.geometry,src.material,N),hip=k?.33:.46;this.gait=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2);src.geometry.setAttribute('gait',this.gait);
      // legs swing from the hip in diagonal pairs, the head nods and the tail wags: gait = (phase, stride)
      src.material.onBeforeCompile=s=>{s.uniforms.uT=this.time;s.vertexShader='attribute vec2 gait;uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;float lo=smoothstep(${hip.toFixed(2)},${(hip*.55).toFixed(2)},position.y);
        float ph=gait.x+(position.z*position.x>0.?0.:3.1416);if(position.z>${k?'-.2':'-.5'})transformed.z+=lo*(${hip.toFixed(2)}-position.y)*sin(ph)*gait.y;transformed.y+=lo*max(0.,cos(ph))*gait.y*.09+(1.-lo)*abs(sin(gait.x))*gait.y*.02;
        float tail=smoothstep(${k?'-.2,-.29':'-.45,-.7'},position.z)*step(${(hip*.6).toFixed(2)},position.y);transformed.x+=tail*sin(uT*9.+gait.x)*.06;`);};
      src.material.customProgramCacheKey=()=>'dog'+k;m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;m.count=0;m.setColorAt(0,new THREE.Color(1,1,1));E.scene.add(m);return {m,g:this.gait};});
    const C=[0xffffff,0xd9c2a0,0xb59a84,0xece6dc,0x8f857c,0xf0d2a4];
    spots.forEach(([x,z],i)=>{const q=E.freeSpot(x,z);this.list.push({x:q[0],z:q[1],home:q,h:Math.random()*6.28,k:i%3===2?1:0,size:.72+(i*37%10)/28,c:new THREE.Color(C[i%6]),ph:Math.random()*6,v:0,state:'sit',t:Math.random()*5});});
    this.M=new THREE.Matrix4();this.e=new THREE.Euler();this.q=new THREE.Quaternion();this.a=new THREE.Vector3();this.b=new THREE.Vector3();
  }
  update(dt,t,body,people,busy){
    this.time.value=t;const n=[0,0];this.near=null;let nd=2.2;
    for(const o of this.list){const d=dist(o.x,o.z,body.x,body.z);if(d>130)continue;
      o.t-=dt;let goal=o.v;
      if(d<5.5&&o.follow>0){o.follow-=dt;goal=d>1.9?Math.min(3.2,d*.9):0;o.h=wrap(o.h+wrap(Math.atan2(body.x-o.x,-(body.z-o.z))-o.h)*Math.min(1,dt*5));}
      else if(busy>5&&d<9){goal=4.6;o.h=wrap(o.h+wrap(Math.atan2(o.x-body.x,-(o.z-body.z))-o.h)*Math.min(1,dt*7));o.t=1.5;o.state='go';}
      else{if(o.t<0){o.state=o.state==='go'?(Math.random()<.55?'stand':'go'):'go';o.t=2+Math.random()*(o.state==='go'?7:9);const far=dist(o.x,o.z,...o.home)>24;o.to=far?Math.atan2(o.home[0]-o.x,-(o.home[1]-o.z)):Math.random()*6.283;}
        goal=o.state==='go'?.95+o.size*.5:0;if(goal&&o.to!==undefined)o.h=wrap(o.h+wrap(o.to-o.h)*Math.min(1,dt*1.8));}
      o.v+=(goal-o.v)*Math.min(1,dt*4);
      if(o.v>.05){const p={x:o.x+Math.sin(o.h)*o.v*dt,y:this.E.groundAt(o.x,o.z),z:o.z-Math.cos(o.h)*o.v*dt},hit=d<60&&this.E.collide(p,.32)>0;o.x=p.x;o.z=p.z;if(hit&&!(o.follow>0)){o.to=o.h+1.9;o.h+=dt*3;}o.ph+=o.v*dt*(7.2/o.size);}
      if(d<nd){nd=d;this.near=o;}
      if(d>95)continue;const S=this.sets[o.k],i=n[o.k]++;this.e.set(0,Math.PI-o.h,0);this.M.compose(this.a.set(o.x,this.E.surfaceY(o.x,o.z)+.002,o.z),this.q.setFromEuler(this.e),this.b.setScalar(o.size));this.M.toArray(S.m.instanceMatrix.array,i*16);S.m.setColorAt(i,o.c);S.g.array[i*2]=o.ph;S.g.array[i*2+1]=Math.min(1,o.v*.75);if(d<40)people.shadow(o.x,this.E.surfaceY(o.x,o.z),o.z,.26*o.size,.62*o.size,o.h);}
    this.sets.forEach((S,k)=>{S.m.count=n[k];S.m.visible=n[k]>0;if(n[k]){S.m.instanceMatrix.needsUpdate=true;S.m.instanceColor.needsUpdate=true;S.g.needsUpdate=true;}});
  }
}
// ---------- «Пластик»: the artificial-grass pitch ----------
function pitch(E,[cx,cz,w,d]){
  const y=E.groundAt(cx,cz)-.12,L=[],c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),r=seeded(31),X=u=>(u/w+.5)*1024,Z=v=>(v/d+.5)*512;
  for(let i=0;i<10;i++){g.fillStyle=i%2?'#3f8f45':'#367f3d';g.fillRect(i*102.4,0,103,512);}for(let i=0;i<9000;i++){g.fillStyle=r()<.5?'rgba(20,50,20,.16)':'rgba(190,220,150,.12)';g.fillRect(r()*1024,r()*512,2,2);}
  g.strokeStyle='#f1f4ee';g.lineWidth=3;const a=w/2-.8,b=d/2-.8;g.strokeRect(X(-a),Z(-b),X(a)-X(-a),Z(b)-Z(-b));g.beginPath();g.moveTo(X(0),Z(-b));g.lineTo(X(0),Z(b));g.stroke();g.beginPath();g.ellipse(512,256,X(3)-512,Z(3)-256,0,0,7);g.stroke();for(const s of [-1,1]){g.beginPath();g.ellipse(X(s*a),256,X(5.2)-512,Z(5.2)-256,0,s>0?Math.PI/2:-Math.PI/2,s>0?Math.PI*1.5:Math.PI/2);g.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const f=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2).translate(cx,y+.16,cz),new THREE.MeshStandardMaterial({map:t,roughness:.95}));f.receiveShadow=true;E.scene.add(f);
  L.push(box(w+1.6,.14,d+1.6,0,.07,0,0x9a958c));
  for(const s of [-1,1]){const x=s*a;for(const z of [-1.5,1.5])L.push(cyl(.045,.045,2,x,.14,z,0xf2f2ee));L.push(box(.09,.09,3.09,x,2.14,0,0xf2f2ee));for(const z of [-1.5,1.5])L.push(box(.9,.04,.04,x+s*.45,.2,z,0xd8d8d2),box(.04,1.2,.04,x+s*.88,.75,z,0xd8d8d2));}
  // fence of green mesh with floodlight poles; the gate is on the road side
  const W=w/2+.7,D=d/2+.7,net=[],H=3.2,side=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(l/3));for(let i=0;i<=n;i++)L.push(cyl(.035,.035,H,x0+(x1-x0)*i/n,.05,z0+(z1-z0)*i/n,0x2f6a45,6));for(const h of [.2,1.2,H])L.push(tint(new THREE.BoxGeometry(l,.04,.04).rotateY(-Math.atan2(z1-z0,x1-x0)).translate((x0+x1)/2,h,(z0+z1)/2),0x2f6a45));const p=new THREE.PlaneGeometry(l,H-.2).rotateY(-Math.atan2(z1-z0,x1-x0)).translate((x0+x1)/2,H/2+.1,(z0+z1)/2),U=p.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*l*2,U.getY(i)*H*2);net.push(p);E.dynamicWalls.push([cx+x0,cz+z0,cx+x1,cz+z1,y+H]);};
  side(-W,-D,W,-D);side(-W,D,W,D);side(-W,-D,-W,D);side(W,-D,W,-1.3);side(W,1.3,W,D);
  for(const [x,z] of [[-W,-D],[W,-D],[W,D],[-W,D]])L.push(cyl(.09,.07,8,x*1.02,0,z*1.03,0x8f9496),box(.7,.35,.2,x*1.0,8,z*1.0,0xdfe6e6));
  const m=new THREE.Mesh(merge(L).translate(cx,y,cz),std());m.castShadow=m.receiveShadow=true;E.scene.add(m);
  const nc=document.createElement('canvas');nc.width=nc.height=64;const q=nc.getContext('2d');q.strokeStyle='#3f8a58';q.lineWidth=3;q.beginPath();for(const k of [-64,-32,0,32,64,96]){q.moveTo(k,0);q.lineTo(k+64,64);q.moveTo(k+64,0);q.lineTo(k,64);}q.stroke();const nt=new THREE.CanvasTexture(nc);nt.wrapS=nt.wrapT=THREE.RepeatWrapping;nt.colorSpace=THREE.SRGBColorSpace;
  for(const p of net){p.translate(cx,y,cz);const n=new THREE.Mesh(p,new THREE.MeshStandardMaterial({map:nt,transparent:true,side:THREE.DoubleSide,depthWrite:false,roughness:.8}));E.scene.add(n);}
  const s=sign(T.area.pitch,4.2,.8,768,150,'700 84px Georgia,serif','#fff6df','#1f5a3a');s.position.set(cx+W+.05,y+2.7,cz-3.6);s.rotation.y=Math.PI/2;E.scene.add(s);
  const ball=new THREE.Mesh(new THREE.IcosahedronGeometry(.11,2),new THREE.MeshStandardMaterial({color:0xf4f2ea,roughness:.5}));ball.castShadow=true;E.scene.add(ball);return {x:cx,z:cz,w,d,y:y+.16,ball,gate:[cx+W+2.5,cz]};
}
// ---------- Everything together ----------
export {Speakers};
export function createLife(E,{people,cars,P,params,rnd,talk}){
  E.trodden=IR?()=>false:(x,z)=>onWay(x,z,.35)||inPoly(x,z,YARD);const lite=params.has('lite')||!!window.__touch,plates=new Plates(E,P),street=streetFinder(E.assets.game),seats=IR?LOC.seats.map(([x,z,a])=>{const h=a*Math.PI/180,y=E.groundAt(x,z)-.01,at=u=>[x+Math.cos(h)*u-Math.sin(h)*.02,z+Math.sin(h)*u+Math.cos(h)*.02];return {x,z,h,y,at:[at(-.58),at(0),at(.58)]};}):promenade(E,lite),trees=IR?[]:sakuras(E),petals=IR?{update(){}}:new Petals(E,trees,lite?1200:2600),own=[];
  const put=(kind,look,x,z,yaw,o={})=>{const p=people.add(look,x,E.groundAt(x,z)-.12,z,yaw);Object.assign(p,{kind,name:T.names[kind],own:1,...o});own.push(p);return p;};
  // Young people on the benches: sunflower seeds, cola, talk.
  seats.forEach((s,i)=>{if(s.plaza?i%5===4:i%4!==1)return;const n=[2,3,1,2,3][i%5];for(let k=0;k<n;k++){if(lite&&k>1)break;const j=n===1?1:n===2?k*2:k,[x,z]=s.at[j],r=rnd('b'+i+k),L=looks[(i+k)%2?'girl':'boy'](r),act=['seeds','cola','talk'][(i*2+k)%3];if(act==='seeds')L.seeds=0xd8c9a0;if(act==='cola')L.cola=0x3a1510;
    put((i+k)%2?'girl':'boy',L,x,z,s.h,{act,bench:1,sit:true,y:s.y+.0});}});
  // …and strolling over the square.
  const inPlaza=()=>{for(;;){if(IR){const [a,b,c,d]=LOC.plaza,x=a+Math.random()*c,z=b+Math.random()*d;if(clearSpot(E,x,z,.6)&&seats.every(q=>dist(q.x,q.z,x,z)>1.7))return [x,z];continue;}const x=151+Math.random()*36,z=-55+Math.random()*24;if(dist(x,z,169.1,-50.3)>3.4&&clearSpot(E,x,z,.6)&&seats.every(q=>dist(q.x,q.z,x,z)>1.7))return [x,z];}};
  const strollers=[];for(let i=0;i<(lite?3:5);i++){const a=inPlaza(),r=rnd('st'+i),pair=i%3===2?strollers[i-1]:null,k=i%2?'girl':'boy',L=looks[k](r);if(i%4===1)L.cola=0x3a1510;if(i%4===2)L.seeds=0xd8c9a0;const p=put(k,L,pair?pair.x+.7:a[0],pair?pair.z+.3:a[1],0,{act:'walk',ph:i,goal:inPlaza(),pair,speed:1.05+r()*.35,wait:0});strollers.push(p);}
  // The big car by the entrance of the house of culture, doors of the music wide open.
  const car=cars.add('gls',...(IR?LOC.gle:[150.2,-94.4,.19+Math.PI]),new THREE.Color(0x0b0c0f),true),deck=new Speakers(),R=1.0;
  [['boy',-3.9,-1.2,'dance'],['girl',-4.4,.3,'dance'],['girl',-3.6,1.5,'dance'],['boy',-5.4,-.6,'dance'],['girl',-5.3,1.3,'dance'],['boy',.4,1.75*R,'chat'],['girl',1.3,1.95,'chat'],['boy',.9,2.9,'cola']].slice(0,lite?6:8).forEach(([k,f,s,act],i)=>{
    const h=car.h,x=car.x+Math.sin(h)*f+Math.cos(h)*s,z=car.z-Math.cos(h)*f+Math.sin(h)*s,c=act==='dance'?[car.x-Math.sin(h)*4.5,car.z+Math.cos(h)*4.5]:[car.x+Math.sin(h)*.9+Math.cos(h)*2.3,car.z-Math.cos(h)*.9+Math.sin(h)*2.3],L=looks[k](rnd('gle'+i));if(act==='cola')L.cola=0x3a1510;put(k,L,x,z,Math.atan2(c[0]-x,-(c[1]-z)),{act,party:1});});
  // Boys on the pitch.
  const F=P.pitch&&pitch(E,P.pitch),players=[];if(F)for(let i=0;i<(lite?4:6);i++){const p=put(i%3?'boy':'kid',looks[i%3?'boy':'kid'](rnd('fb'+i)),F.x-12+i*4.5,F.z+(i%2?4:-4),0,{act:'play',ph:i});players.push(p);}
  if(F)Object.assign(F.ball.position,{x:F.x,y:F.y+.11,z:F.z}),F.v=[2,1];
  // Neighbours from Підвиноградів: families at the bus station, by the market street and on the square's edge.
  for(const [c,x,z,kinds] of [['w1',...(IR?[P.velykyi.x-16,P.velykyi.z+16]:[-139.5,-176]),['romni','rom','romKid']],['w2',P.bus.x+9,P.bus.z+13,['romni','romni','rom','romKid']],['w3',...(IR?LOC.roms[0]:[-141,-268]),['rom','rom','romni']],['w4',...(IR?LOC.roms[1]:[205,-51.5]),['romni','rom','romKid','romni']]]){const q=E.freeSpot(x,z);kinds.forEach((k,i)=>{const a=i/kinds.length*6.283,X=q[0]+Math.sin(a)*.95,Z=q[1]+Math.cos(a)*.95;put(k,looks[k](rnd(c+i)),X,Z,Math.atan2(q[0]-X,-(q[1]-Z)),{act:i%2?'idle':'chat'});});}
  const dogs=new Dogs(E,IR?[...LOC.dogs.slice(0,3),[P.velykyi.x-10,P.velykyi.z+6],[P.velykyi.x+14,P.velykyi.z+9],[P.bus.x+4,P.bus.z+8],[P.bus.x-14,P.bus.z+16],...LOC.dogs.slice(3)].slice(0,lite?9:16):[[-124,-96],[-139,-150],[-132,-240],[-150,-60],[-320,-45],[147,-60],[190,-52],[P.bus.x+4,P.bus.z+8],[P.bus.x-14,P.bus.z+20],[-1180,-690],[70,-1440],[52,-1470],[-635,-40],[-560,-90],[-205,-250],[330,-28],[-900,-560],[-420,-70]].slice(0,lite?10:18),lite);
  // Castle: a board that tells what stood here.
  if(P.castle){const c=P.castle,y=E.groundAt(c.x,c.z)-.12,g=new THREE.Group();g.add(new THREE.Mesh(merge([cyl(.06,.06,2.1,-.95,0,0,0x5a4030),cyl(.06,.06,2.1,.95,0,0,0x5a4030),box(2.3,.12,.34,0,2.12,0,0x5a4030)]),std()));const s=sign(T.castle,1.85,1.15,900,560,'700 54px Georgia,serif','#f6ecd2','#4a2f20');s.position.set(0,1.42,.02);g.add(s);g.position.set(c.x,y,c.z);g.rotation.y=Math.PI-c.h;E.scene.add(g);}
  let nameT=0;const label=document.querySelector('#street');
  function update(dt,t,body,driving,AC,speed){
    plates.update(body.x,body.z,lite);
    if((nameT-=dt)<0){nameT=.3;const s=E.room?'':street(body.x,body.z);if(label.textContent!==s){label.textContent=s;label.hidden=!s;label.classList.remove('new');void label.offsetWidth;label.classList.add('new');}}
    petals.update(body,dist(body.x,body.z,160,-38)>210||body.y-E.groundAt(body.x,body.z)>60,E.level);
    const on=cars.list.includes(car),d=on&&!E.room?dist(car.x,car.z,body.x,body.z):1e9;if(!params.has('mute'))deck.update(AC,d,dt);
    dogs.update(dt,t,body,people,speed);
    for(const p of own){const d=dist(p.x,p.z,body.x,body.z);if(d>150)continue;
      if(p.act==='walk'){
        const G=p.pair?[p.pair.x+Math.cos(p.pair.yaw)*.75,p.pair.z+Math.sin(p.pair.yaw)*.75]:p.goal,D=dist(p.x,p.z,...G);
        if(p.wait>0||p.chat>0){p.wait-=dt;p.chat-=dt;p.pose=p.look.cola?POSE.sip(t,p.seed):p.look.seeds?POSE.crack(t,p.seed):POSE.talk(t,p.seed);continue;}
        if(D<.5){if(p.pair){p.pose=p.pair.wait>0?POSE.talk(t,p.seed):POSE.idle(t,p.seed);continue;}p.goal=inPlaza();p.wait=Math.random()<.45?4+Math.random()*7:0;continue;}
        p.yaw=wrap(p.yaw+wrap(Math.atan2(G[0]-p.x,-(G[1]-p.z))-p.yaw)*Math.min(1,dt*4));const v=Math.min(p.speed*(p.pair?1.15:1),D*2)*dt;p.x+=Math.sin(p.yaw)*v;p.z-=Math.cos(p.yaw)*v;if(d<30)E.collide(p,.25);p.y=E.groundAt(p.x,p.z)-.12;p.ph+=v*4.8;p.pose=POSE.stroll(p.ph);
      }else if(p.act==='dance')p.pose=POSE.dance(t*1.05,p.seed);
      else if(p.act==='seeds')p.pose=POSE.sitCrack(t,p.seed);else if(p.act==='cola')p.pose=p.sit?POSE.sitSip(t,p.seed):POSE.sip(t,p.seed);
      else if(p.act==='talk')p.pose=POSE.sit(t,p.seed);else if(p.act==='chat')p.pose=POSE.talk(t,p.seed);else if(p.act==='idle')p.pose=POSE.idle(t,p.seed);
      if(p.party&&d<15&&!talk()&&!(p.cry>t)){p.cry=t+12+Math.random()*22;if(Math.random()<.3)api.say?.(p,pick(T.party));}
    }
    if(F&&dist(F.x,F.z,body.x,body.z)<120){ // the nearest boy runs to the ball and kicks it at a goal
      const b=F.ball.position,k=Math.max(0,1-dt*.7);b.x+=F.v[0]*dt;b.z+=F.v[1]*dt;F.v[0]*=k;F.v[1]*=k;F.ball.rotation.x+=F.v[1]*dt*8;F.ball.rotation.z-=F.v[0]*dt*8;const hx=F.w/2-.9,hz=F.d/2-.9;if(Math.abs(b.x-F.x)>hx){if(Math.abs(b.z-F.z)<1.5&&Math.abs(F.v[0])>1){b.x=F.x;b.z=F.z;F.v=[0,0];for(const p of players)p.cheer=2.5;}else{b.x=F.x+Math.sign(b.x-F.x)*hx;F.v[0]*=-.6;}}if(Math.abs(b.z-F.z)>hz){b.z=F.z+Math.sign(b.z-F.z)*hz;F.v[1]*=-.6;}
      if(dist(b.x,b.z,body.x,body.z)<.8){const a=Math.atan2(b.x-body.x,b.z-body.z);F.v=[Math.sin(a)*9,Math.cos(a)*9];}
      const byD=[...players].sort((p,q)=>dist(p.x,p.z,b.x,b.z)-dist(q.x,q.z,b.x,b.z));
      players.forEach((p,i)=>{if(p.cheer>0){p.cheer-=dt;p.pose=POSE.wave(t);return;}const chase=byD.indexOf(p)<2,s=i%2?1:-1,g=chase?[b.x,b.z]:[F.x+s*(4+i*1.5)+(b.x-F.x)*.3,F.z+((i*2.3)%7-3.2)],D=dist(p.x,p.z,...g);
        if(chase&&D<.55){const a=Math.atan2(F.x+s*F.w/2-b.x,F.z+Math.random()*4-2-b.z);F.v=[Math.sin(a)*(5+Math.random()*4),Math.cos(a)*(5+Math.random()*4)];}
        if(D<.6){p.pose=POSE.idle(t,p.seed);return;}p.yaw=wrap(p.yaw+wrap(Math.atan2(g[0]-p.x,-(g[1]-p.z))-p.yaw)*Math.min(1,dt*7));const v=Math.min(chase?3.6:2.1,D*3)*dt;p.x+=Math.sin(p.yaw)*v;p.z-=Math.cos(p.yaw)*v;p.y=F.y;p.ph+=v*3;p.pose=chase?POSE.run(p.ph):POSE.walk(p.ph*1.5);});}
  }
  const api={update,trees,car,dogs,own,seats,plates,street,deck,pitch:F,square:[166,-44],pet(){const o=dogs.near;if(!o)return null;return {label:T.use.pet,run(){o.follow=14;api.say?.({x:o.x,y:E.groundAt(o.x,o.z)-1.2,z:o.z,look:{}},pick(T.dog));}};}};
  return api;
}
