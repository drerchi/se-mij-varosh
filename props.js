// Hand-built things the game adds to the town: the two statues, market stalls, stations, train, jetpack.
import * as THREE from 'three';
import {tint,merge,figure,prop,POSE} from './people.js?v=f2e68338';
import {tube} from './vehicles.js?v=f2e68338';
import {T} from './texts.js?v=f2e68338';
let coarse=false; // phones: simpler apples
const box=(w,h,d,x,y,z,c)=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c),
 cyl=(r1,r2,h,x,y,z,c,seg=14)=>tint(new THREE.CylinderGeometry(r1,r2,h,coarse?Math.min(seg,6):seg).translate(x,y+h/2,z),c),
 ball=(r,x,y,z,c,sx=1,sy=1,sz=1,a=10,b=8)=>tint(new THREE.SphereGeometry(r,coarse?Math.min(a,6):a,coarse?Math.min(b,4):b).scale(sx,sy,sz).translate(x,y,z),c),
 ring=(r,t,x,y,z,c,seg=28)=>tint(new THREE.TorusGeometry(r,t,7,seg).rotateX(Math.PI/2).translate(x,y,z),c);
const std=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,...o});
const bronze=()=>new THREE.MeshStandardMaterial({color:0x6b5a3a,roughness:.42,metalness:.78,envMapIntensity:5});
const patina=()=>new THREE.MeshStandardMaterial({color:0x5b6b52,roughness:.5,metalness:.62,envMapIntensity:5});
function label(text,w=512,h=128,font='600 60px Georgia,serif',ink='#f4ead2',paper='#3d2a22'){
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=paper;g.fillRect(0,0,w,h);g.strokeStyle=ink;g.lineWidth=4;g.strokeRect(9,9,w-18,h-18);g.fillStyle=ink;g.font=font;g.textAlign='center';g.textBaseline='middle';
  const L=text.split('\n');L.forEach((t,i)=>g.fillText(t,w/2,h/2+(i-(L.length-1)/2)*h/(L.length+.35),w-40));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
export const sign=(text,w,h,...o)=>{const g=new THREE.PlaneGeometry(w,h),m=new THREE.MeshStandardMaterial({map:label(text,...o),roughness:.7}),f=new THREE.Mesh(g,m),b=new THREE.Mesh(g,m);b.rotation.y=Math.PI;f.add(b);return f;}; // readable from both sides
const grapes=(x,y,z,c=0x4a2350,n=11,r=.022)=>{const L=[];for(let i=0;i<n;i++){const k=i/n,q=i*2.4,w=(1-k)*.055;L.push(ball(r,x+Math.cos(q)*w,y-k*.15,z+Math.sin(q)*w,c,1,1,1,6,5));}L.push(tint(new THREE.CircleGeometry(.07,6).rotateX(-1).translate(x,y+.03,z),0x5b7a2c));return merge(L);};
export {grapes};
function solid(E,x,z,r,h,n=8){const y=E.groundAt(x,z);for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;E.dynamicWalls.push([x+Math.cos(a)*r,z+Math.sin(a)*r,x+Math.cos(b)*r,z+Math.sin(b)*r,y+h]);}}
function solidRect(E,x,z,tx,tz,w,d,h){const y=E.groundAt(x,z)+h,P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+tx*w/2*i-tz*d/2*j,z+tz*w/2*i+tx*d/2*j]);P.forEach((p,i)=>{const q=P[(i+1)%4];E.dynamicWalls.push([p[0],p[1],q[0],q[1],y]);});}
function put(E,group,x,z,yaw=0,dy=-.12){group.position.set(x,E.groundAt(x,z)+dy,z);group.rotation.y=yaw;group.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=o.receiveShadow=true;}});E.scene.add(group);return group;}

// Ілдіка (2012): a girl treading grapes above an octagonal stone base with little Bacchuses.
export function ildika(E,x,z){
  const g=new THREE.Group(),st=0xb9ad98,sd=0x9f927d,L=[];
  const oct=(r1,r2,h,y,c)=>tint(new THREE.CylinderGeometry(r1,r2,h,8).rotateY(Math.PI/8).translate(0,y+h/2,0),c);
  L.push(oct(3.7,3.9,.14,0,sd),oct(3.35,3.4,.14,.14,st));
  for(let i=0;i<8;i++){const a=i/8*6.2832,r=2.83;L.push(tint(new THREE.BoxGeometry(2.42,.62,.3).translate(0,.58,r).rotateY(a),st),tint(new THREE.BoxGeometry(2.6,.12,.46).translate(0,.93,r).rotateY(a),sd),tint(new THREE.BoxGeometry(1.7,.34,.04).translate(0,.57,r+.16).rotateY(a),0xcabfa9));}
  L.push(oct(1.0,1.12,.35,.26,sd),oct(.78,.84,1.15,.6,st),oct(1.02,.8,.16,1.74,sd),oct(.94,1,.1,1.9,st));
  for(let i=0;i<8;i++)L.push(tint(new THREE.BoxGeometry(.48,.72,.03).translate(0,1.18,.755).rotateY(i/8*6.2832),0xd0c5b0)); // the history in six languages is cut here
  g.add(new THREE.Mesh(merge(L),std()));
  const B=[]; // bronze: tub, girl, Bacchuses
  const tub=[tint(new THREE.CylinderGeometry(.62,.52,.42,20,1,true).translate(0,2.21,0),0),tint(new THREE.CylinderGeometry(.6,.6,.03,20).translate(0,2.34,0),0),ring(.62,.03,0,2.42,0,0),ring(.585,.022,0,2.14,0,0)];
  for(let i=0;i<46;i++){const a=i*2.4,r=.54*Math.sqrt(i/46);tub.push(ball(.058,Math.cos(a)*r,2.37+Math.sin(i)*.02,Math.sin(a)*r,0,1,1,1,7,6));}
  B.push(...tub.map(q=>{q.deleteAttribute('color');q.deleteAttribute('uv');return q.index?q.toNonIndexed():q;}));
  const M=new THREE.Matrix4().makeTranslation(0,2.36,0);
  B.push(figure({model:'Female_Adult_15',skirt:1,skirtLength:.72},{bob:-.01,sway:.05,twist:.12,bend:.1,look:.35,nod:.18,armR:[.32,.42,.5],armL:[.32,.42,.5],legR:[.95,1.35],legL:[.02,.06]},M));
  for(let i=0;i<4;i++){const a=i/4*6.2832+.785,k=new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0,.98,1.42)).multiply(new THREE.Matrix4().makeScale(.44,.44,.44));
    B.push(figure({model:'Male_Child_01',wide:1.25},{bob:-.36,armR:[1.2,.1,1.3],armL:[1.2,.1,1.3],legR:[1.5,1.45],legL:[1.5,1.45]},k));}
  g.add(new THREE.Mesh(merge(B),bronze()));
  const water=new THREE.Mesh(new THREE.CylinderGeometry(2.68,2.68,.02,8).rotateY(Math.PI/8).translate(0,.72,0),new THREE.MeshStandardMaterial({color:0x3f7480,roughness:.05,metalness:.2,transparent:true,opacity:.82,envMap:E.envTex,envMapIntensity:1.6}));g.add(water);
  // Four jets from the Bacchuses' jugs.
  const pts=[];for(let j=0;j<4;j++)for(let i=0;i<42;i++)pts.push(j/4*6.2832+.785,Math.random(),Math.random());
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));pg.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),4);
  const jet=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:E.time},vertexShader:'uniform float t;varying float a;void main(){float k=fract(position.y+t*1.3),r=1.62+k*.85;vec3 p=vec3(sin(position.x)*r,1.42+k*.55-k*k*1.28,cos(position.x)*r)+(position.z-.5)*.05;a=.75-.4*k;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(46./-v.z,1.,9.);gl_Position=projectionMatrix*v;}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.86,.94,1.,a*smoothstep(.5,.1,d));}'}));g.add(jet);
  solid(E,x,z,3.05,1.0);put(E,g,x,z,.4);return {group:g,x,z};
}
// Мішко-бачі (2011): a winemaker in Hungarian dress and apron, leaning on the bar of an old press.
// The memorial on the central square, as in the street photographs: a long black wall with gold letters, two dark figures on a plinth, a star.
export function memorial(E,poly){
  const stone=std({roughness:.42,metalness:.15}),dark=0x2b2827,G=new THREE.Group(),y=E.groundAt(170,-30)-.12;
  // the long face towards the square: the northern one of the two long sides
  const sides=poly.map((a,i)=>{const b=poly[(i+1)%poly.length];return {a,b,l:Math.hypot(b[0]-a[0],b[1]-a[1])};}),top=Math.max(...sides.map(e=>e.l)),best=sides.filter(e=>e.l>top*.7).sort((p,q)=>p.a[1]+p.b[1]-q.a[1]-q.b[1])[0];
  const {a,b,l}=best,cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2;let nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;if(nz>0){nx=-nx;nz=-nz;} // towards the square, north
  const t=sign(T.memorial,Math.min(l-1.2,20),.62,2048,64,'700 50px Arial,sans-serif','#d8a93a','#24211f');t.position.set(cx+nx*.09,y+1.95,cz+nz*.09);t.rotation.y=Math.atan2(nx,nz);G.add(t);
  const F=[],M=(X,Z,r,s=1.75)=>new THREE.Matrix4().compose(new THREE.Vector3(X,1.5,Z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),r),new THREE.Vector3(s,s,s));
  F.push(figure({model:'Female_Adult_15',skirt:1,skirtLength:1.05,kerchief:1},{nod:.3,look:.2,armR:[.5,.05,1.3],armL:[.45,.05,1.4]},M(-.42,0,Math.PI)),figure({model:'Male_Adult_05',wide:1.15},{nod:.18,look:-.25,armR:[.2,.12,.4],armL:[.7,.1,1.1]},M(.5,.12,Math.PI,1.85)));
  const f=merge([...F.map(g=>tint(g,0x34302e)),box(2.6,.3,2.2,0,.15,0,0x4a4541),box(2,1.25,1.6,0,.9,0,dark)]);const m=new THREE.Mesh(f,stone);m.position.set(187.1,y,-24.6);G.add(m);
  // star and stone bowl in front of the west end of the wall; flowers
  const w=a[0]<b[0]?a:b,sx=w[0]+1.5+nx*3.2,sz=w[1]+nz*3.2,S=[box(4.2,.18,3.6,0,.09,0,0x4a4541),box(3.2,.2,2.7,0,.28,0,0x3a3633)],st=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.32:.8,q=i*Math.PI/5+Math.PI/2;st[i?'lineTo':'moveTo'](Math.cos(q)*r,Math.sin(q)*r);}
  S.push(tint(new THREE.ExtrudeGeometry(st,{depth:.16,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,.38,0),0xb08a3a));for(let i=0;i<16;i++)S.push(ball(.07,-1.9+i*.25,.24,-1.55+(i%2)*.12,[0xc9262e,0xf0ece0,0xe0a52c][i%3]));
  const k=new THREE.Mesh(merge(S),stone);k.position.set(sx,y,sz);G.add(k);G.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});E.scene.add(G);solidRect(E,187.1,-24.6,1,0,2.6,2.2,3);solidRect(E,sx,sz,1,0,3.2,2.7,.5);
}
export function mishko(E,x,z){
  const g=new THREE.Group(),L=[cyl(2.7,2.7,.03,0,0,0,0x77736b,36),cyl(2.45,2.45,.035,0,0,0,0x908b81,36),cyl(1.9,1.9,.04,0,0,0,0x7a766e,36),cyl(1.35,1.35,.045,0,0,0,0x918c82,36),box(.62,.05,.42,2.1,.05,1.5,0x4a4038)];g.add(new THREE.Mesh(merge(L),std()));
  const strip=q=>{q.deleteAttribute('color');q.deleteAttribute('uv');return q.index?q.toNonIndexed():q;},P=[];
  P.push(cyl(.62,.66,.14,0,.5,0,0),ring(.72,.05,0,.55,0,0),box(.5,.05,.2,0,.52,.82,0));for(let i=0;i<3;i++){const a=i*2.094+.5;P.push(cyl(.05,.06,.26,Math.cos(a)*.5,.28,Math.sin(a)*.5,0,8));}
  for(let i=0;i<20;i++){const a=i/20*6.2832;P.push(tint(new THREE.BoxGeometry(.115,.72,.03).translate(0,1,.46).rotateY(a),0));}
  for(const y of [.78,1.22])P.push(ring(.485,.022,0,y,0,0));P.push(cyl(.04,.04,1.25,0,.6,0,0,10),cyl(.4,.4,.08,0,1.3,0,0,18));
  for(const q of [-1,1])P.push(cyl(.05,.06,.86,q*.6,.5,0,0,10));P.push(tint(new THREE.TorusGeometry(.6,.05,8,20,Math.PI).scale(1,.42,1).translate(0,1.34,0),0)); // screw, press plate, the round frame over the basket
  for(let i=0;i<12;i++)P.push(ring(.043,.007,0,1.42+i*.036,0,0,10));
  const fixed=new THREE.Mesh(merge(P.map(strip)),patina());fixed.position.y=-.24;g.add(fixed);
  const P2=patina();P2.color?.setHex(0x6fa394);fixed.material=P2;const turn=new THREE.Group(),bar=[tint(new THREE.CylinderGeometry(.035,.035,2.5,10).rotateX(Math.PI/2).translate(0,1.52,0),0),cyl(.11,.11,.2,0,1.42,0,0,10)].map(strip);
  const man=figure({model:'Male_Adult_05',hat:1,apron:1,wide:1.1},{lean:.42,nod:-.24,look:.2,armR:[1.42,.1,.2],armL:[1.42,.1,.2],legR:[.42,.3],legL:[-.38,.42]},new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(-.72,.28,1.12));
  turn.add(new THREE.Mesh(merge([...bar,man]),P2));turn.position.y=-.24;g.add(turn);
  solid(E,x,z,.95,1.6);put(E,g,x,z,.6);return {group:g,turn,x,z};
}
// ---- market ---------------------------------------------------------------------------------
const GOODS=[
  ['парадички',(x,y,z,i)=>ball(.046,x,y,z,[0xd1301f,0xdf4526,0xb92418][i%3],1,.86,1,8,6)],['попер',(x,y,z,i)=>ball(.04,x,y,z,[0xe2b52b,0xc9281c,0x5d8a2f][i%3],.85,1.5,.85,7,6)],
  ['крумплі',(x,y,z,i)=>ball(.045,x,y,z,[0xb08a55,0xa17a48][i%2],1.25,.8,1,7,5)],['виноград',(x,y,z,i)=>grapes(x,y+.06,z,[0x43204a,0x8fa84a,0x5a2a4c][i%3],8,.024)],
  ['леквар',(x,y,z,i)=>merge([cyl(.042,.042,.11,x,y-.03,z,[0x5b1f2b,0xa3502a,0x3c1830][i%3],10),cyl(.044,.044,.018,x,y+.08,z,0xd7c9a0,10)])],['яйця',(x,y,z,i)=>ball(.026,x,y,z,[0xe8d2b2,0xf3ece0,0xc99c70][i%3],.85,1.15,.85,7,6)],
  ['сир',(x,y,z,i)=>cyl(.075,.075,.06,x,y-.03,z,[0xf2ecd9,0xe8d9ae][i%2],14)],['косиці',(x,y,z,i)=>merge([cyl(.006,.006,.2,x,y,z,0x4d7a34,4),ball(.036,x,y+.21,z,[0xd9345a,0xf0c23a,0xf4f0ea,0x8c4bb0][i%4],1,.7,1,8,6)])]];
export function market(E,area,rows,seedStart=0){
  coarse=!!window.__touch;
  // Stalls in rows along the street side, each with a table, awning, crates of goods and a seat for the seller.
  const {x,z,tx,tz,side,w,d}=area,L=[],stalls=[],nx=-tz*side,nz=tx*side,n=Math.floor(w/3.4);let k=seedStart;const y0=E.groundAt(x,z)-.12;
  const yaw=Math.atan2(nx,nz); // local +z faces the buyers
  for(let r=0;r<rows;r++)for(let i=0;i<n;i++,k++){
    const flip=rows>1&&r%2?-1:1,u=(i-(n-1)/2)*3.4,o=rows>1?(r-(rows-1)/2)*(d-5)/(rows-1||1):0,sx=x+tx*u+nx*o,sz=z+tz*u+nz*o,y=E.groundAt(sx,sz)-.12,M=new THREE.Matrix4().makeRotationY(yaw+(flip<0?Math.PI:0)).setPosition(sx,y,sz);
    const cloth=[0xb23a34,0x2f6a8f,0x3f7a4a,0xd9a13b,0xe9e2d2,0x7b4a80][k%6],S=[box(2.3,.05,.95,0,.8,0,0x8a6a48),box(2.34,.42,.02,0,.62,.485,cloth),box(2.36,.012,1,0,.83,0,cloth)];
    for(const a of [-1.08,1.08])for(const b of [-.4,.4])S.push(box(.05,.8,.05,a,.4,b,0x6b4f35));
    if(k%3){for(const a of [-1.22,1.22])S.push(cyl(.022,.022,2.3,a,0,-.62,0xc7cacb,6),cyl(.022,.022,2.05,a,0,.72,0xc7cacb,6));
      for(let s=0;s<8;s++)S.push(tint(new THREE.BoxGeometry(.325,.02,1.75).rotateX(.17).translate(-1.14+s*.326,2.22,.04),s%2?0xf0eadc:cloth),box(.325,.16,.012,-1.14+s*.326,2.02,.9,s%2?0xf0eadc:cloth));}
    else{S.push(cyl(.025,.025,2.4,0,0,-.55,0xdadcdc,8));for(let s=0;s<8;s++){const a=s/8*6.2832,b=(s+1)/8*6.2832,q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([0,2.62,-.55,Math.sin(b)*1.5,2.12,-.55+Math.cos(b)*1.5,Math.sin(a)*1.5,2.12,-.55+Math.cos(a)*1.5, 0,2.61,-.55,Math.sin(a)*1.5,2.11,-.55+Math.cos(a)*1.5,Math.sin(b)*1.5,2.11,-.55+Math.cos(b)*1.5],3));q.computeVertexNormals();S.push(tint(q,s%2?0xf2ede0:cloth));}}
    const kinds=[GOODS[k%8],GOODS[(k*3+1)%8],GOODS[(k*5+3)%8]];
    kinds.forEach(([,make],c)=>{const cx=(c-1)*.74;S.push(box(.66,.05,.8,cx,.86,.02,0xa98658),box(.66,.1,.02,cx,.9,.42,0xb89564),box(.66,.1,.02,cx,.9,-.38,0xb89564),box(.02,.1,.8,cx-.33,.9,.02,0xb89564),box(.02,.1,.8,cx+.33,.9,.02,0xb89564));
      for(let a=0;a<5;a++)for(let b=0;b<6;b++){const i=a*6+b;S.push(make(cx-.24+a*.12+(b%2)*.02,.925+((i*7)%5)*.007,-.29+b*.125,i+k));}});
    S.push(box(.4,.36,.34,1.0,.18,-.85,0x9a7a50),box(.34,.05,.34,-.15,.46,-1.02,0x7a5c3e),box(.05,.45,.05,-.28,.22,-.9,0x6b4f35),box(.05,.45,.05,0,.22,-1.12,0x6b4f35),box(.5,.32,.42,-1.0,.16,-.8,0xb0905e));
    if(k%4===1)for(let s=0;s<3;s++)S.push(cyl(.14,.1,.28,-.8+s*.4,0,.85,[0x3a7a55,0x8f3b34,0x2c5f86][s],12),...Array.from({length:9},(_,q)=>GOODS[7][1](-.8+s*.4+Math.cos(q*2.3)*.09,.22,.85+Math.sin(q*2.3)*.09,q+s)));
    L.push(merge(S).applyMatrix4(M));solidRect(E,sx,sz,tx,tz,2.4,1.0,1.1);
    const seat=new THREE.Vector3(-.12,0,-1.0).applyMatrix4(M),buy=new THREE.Vector3(0,0,1.25).applyMatrix4(M);
    stalls.push({x:sx,z:sz,seat:[seat.x,seat.z],buy:[buy.x,buy.z],yaw:Math.atan2(buy.x-seat.x,-(buy.z-seat.z)),goods:kinds.map(q=>q[0]),y});
  }
  coarse=false;const mat=std({side:THREE.DoubleSide});for(let i=0;i<L.length;i+=6){const m=new THREE.Mesh(merge(L.slice(i,i+6)),mat);m.castShadow=m.receiveShadow=true;E.scene.add(m);} // in pieces: only the near ones are drawn
  return {stalls,x,z,nx,nz,y:y0};
}
export function marketGate(E,area,text){
  const {x,z,tx,tz,side,w,d}=area,g=new THREE.Group(),nx=-tz*side,nz=tx*side;for(const s of [-1,1])g.add(new THREE.Mesh(cyl(.07,.07,3.6,s*2.1,0,0,0x4a5a4a,10),std()));
  const p=sign(text,4.3,.9,768,160,'700 84px Georgia,serif','#f6ecd2','#7d1f24');p.position.set(0,3.2,0);g.add(p);return put(E,g,x+nx*(d/2+1.2)-tx*(w/2-2.6),z+nz*(d/2+1.2)-tz*(w/2-2.6),Math.atan2(nx,nz));
}
export function busStation(E,a){
  // Three bays with shelters, benches and route boards.
  const nx=-a.tz*a.side,nz=a.tx*a.side,yaw=Math.atan2(nx,nz),L=[],bays=[],names=a.names||['Велика Копаня','Іршава','Берегово'];
  for(let i=-1;i<=1;i++){const px=a.x+a.tx*i*12+nx*-5,pz=a.z+a.tz*i*12+nz*-5,y=E.groundAt(px,pz)-.12,M=new THREE.Matrix4().makeRotationY(yaw).setPosition(px,y,pz),S=[box(7,.18,3,0,.09,0,0xa9a295),box(6.4,.1,2.6,0,2.62,0,0x3f6f55),box(6.2,.9,.05,0,1.75,-1.15,0x9fc0c4),box(6.2,.85,.07,0,.75,-1.15,0xd9d1bf),box(3.6,.07,.42,-.6,.62,-.8,0x8a5f3a),box(3.6,.4,.05,-.6,1.0,-1.0,0x8a5f3a)];
    for(const s of [-3,3])for(const q of [-1.1,1.1])S.push(cyl(.05,.05,2.5,s,.15,q,0x3c4a44,8));for(const s of [-2.1,.9])S.push(box(.08,.45,.36,s,.4,-.8,0x4a4d50));
    L.push(merge(S).applyMatrix4(M));solidRect(E,px-nx*1.15,pz-nz*1.15,a.tx,a.tz,6.4,.2,2);
    const p=sign(names[i+1],2.2,.5,512,120,'700 62px system-ui,sans-serif','#ffffff','#1f5a8a');p.position.set(px+nx*1.33,y+2.35,pz+nz*1.33);p.rotation.y=yaw;E.scene.add(p);
    bays.push({x:px,z:pz,nx,nz,yaw:Math.atan2(nx,-nz),bus:[px+nx*5.2,pz+nz*5.2],h:Math.atan2(a.tx,-a.tz)});}
  const m=new THREE.Mesh(merge(L),std());m.castShadow=m.receiveShadow=true;E.scene.add(m);
  const t=sign('АВТОСТАНЦІЯ\n'+(a.yard||'Виноградів'),5,1.5,768,230,'700 88px Georgia,serif','#fff6df','#1f5a3a');t.position.set(a.x-nx*8.6,E.groundAt(a.x,a.z)+3.1,a.z-nz*8.6);t.rotation.y=yaw;E.scene.add(t);
  return bays;
}
// Little diesel train that calls at the station every couple of minutes.
export class Train{
  constructor(E,platforms){
    this.E=E;const a=platforms[1][0],b=platforms[1][platforms[1].length-1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);this.d=[(b[0]-a[0])/l,(b[1]-a[1])/l];
    const p=platforms[0][2],n=[-this.d[1],this.d[0]],o1=(p[0]-a[0])*n[0]+(p[1]-a[1])*n[1];this.o=[a[0]+n[0]*o1/2,a[1]+n[1]*o1/2];this.stop=(p[0]-this.o[0])*this.d[0]+(p[1]-this.o[1])*this.d[1];this.span=430;
    const L=[],at=s=>[this.o[0]+this.d[0]*s,this.o[1]+this.d[1]*s],yaw=Math.atan2(-this.d[1],this.d[0]);
    for(let s=this.stop-this.span;s<this.stop+this.span;s+=8){const [x,z]=at(s+4),y=E.groundAt(x,z)-.12,sl=Math.atan2(E.groundAt(...at(s+8))-E.groundAt(...at(s)),8),M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0,yaw,sl,'YZX')).setPosition(x,y,z),S=[box(8.1,.12,3,0,.1,0,0x77716a)];
      for(let i=0;i<10;i++)S.push(box(.24,.1,2.3,-3.6+i*.8,.2,0,0x5a4636));for(const q of [-.76,.76])S.push(box(8.05,.13,.07,0,.31,q,0x8d8580),box(8.05,.03,.12,0,.385,q,0xb9b4ae));L.push(merge(S).applyMatrix4(M));}
    const tr=new THREE.Mesh(merge(L),std({roughness:.7}));tr.receiveShadow=true;E.scene.add(tr);
    const car=(front,c)=>{const S=[box(17,1.35,2.8,0,1.65,0,c),box(16.7,1.0,2.72,0,2.75,0,0x1f2a33),box(17,.3,2.8,0,3.35,0,c),tint(new THREE.CylinderGeometry(1.4,1.4,17,14,1,false,0,Math.PI).rotateZ(Math.PI/2).scale(1,.32,1).rotateX(0).translate(0,3.48,0),0xb9b9b2),box(17.02,.16,2.84,0,1.5,0,0xf0d24a),box(15.5,.5,2.2,0,.85,0,0x2b2d2e)];
      for(let i=0;i<9;i++)for(const s of [-1,1])S.push(box(.42,1.05,.08,-8+i*2,2.75,s*1.37,c));for(const x of [-6,-4.2,4.2,6])for(const s of [-.76,.76])S.push(tint(new THREE.CylinderGeometry(.43,.43,.14,16).rotateX(Math.PI/2).translate(x,.82,s),0x2a2826));
      if(front)S.push(box(.1,.9,2.3,8.5,2.75,0,0x1f2a33),box(.12,.3,.4,8.52,1.45,.85,0xfff3c8),box(.12,.3,.4,8.52,1.45,-.85,0xfff3c8));return new THREE.Mesh(merge(S),std({roughness:.45,metalness:.2}));};
    this.cars=[car(true,0x2f5fa3),car(false,0x2f5fa3),car(false,0x2f5fa3)];for(const c of this.cars){c.castShadow=false;c.receiveShadow=true;c.matrixAutoUpdate=true;E.scene.add(c);}
    this.yaw=yaw;this.s=this.stop-this.span;this.v=0;this.wait=0;this.state='go';this.at=at;
  }
  update(dt,player){
    const goal=this.stop+17;if(this.state==='go'){const left=goal-this.s;this.v+=((left>0?Math.min(16,Math.sqrt(2*1.1*Math.max(0,left))+.15):16)-this.v)*Math.min(1,dt*1.5);this.s+=this.v*dt;if(left>0&&left<.6){this.state='wait';this.wait=26;this.v=0;}if(this.s>this.stop+this.span+20){this.state='away';this.wait=45;}}
    else if((this.wait-=dt)<0){if(this.state==='away')this.s=this.stop-this.span;else this.s=goal+.7;this.state='go';}
    this.cars.forEach((c,i)=>{const s=this.s-i*17.6,on=this.state!=='away'&&s>this.stop-this.span-9&&s<this.stop+this.span+9;c.visible=on;if(!on)return;const [x,z]=this.at(s);c.position.set(x,this.E.groundAt(x,z)-.12,z);c.rotation.set(0,this.yaw,0);
      // Nobody gets run over: the train nudges you off the track.
      const dx=player.x-x,dz=player.z-z,f=dx*this.d[0]+dz*this.d[1],q=-dx*this.d[1]+dz*this.d[0];if(Math.abs(f)<8.8&&Math.abs(q)<1.75&&player.y<c.position.y+3){const k=(1.75-Math.abs(q))*Math.sign(q||1);player.x+=-this.d[1]*k;player.z+=this.d[0]*k;}});
  }
}
export function jetpack(twin){ // twin: one more of the same for another player, only the flames are its own
  if(twin){const g=new THREE.Group(),f=twin.userData.mat.clone();g.add(new THREE.Mesh(twin.children[0].geometry,twin.children[0].material));g.userData.flames=twin.userData.flames.map(o=>{const m=new THREE.Mesh(o.geometry,f);m.position.copy(o.position);g.add(m);return m;});g.userData.mat=f;g.matrixAutoUpdate=false;g.traverse(o=>o.frustumCulled=false);return g;}
  const g=new THREE.Group(),L=[];for(const s of [-1,1])L.push(cyl(.085,.085,.4,s*.1,-.02,0,0xb8433a,16),ball(.085,s*.1,.38,0,0xd8d3c6,1,.8,1,14,8),cyl(.05,.078,.1,s*.1,-.12,0,0x55585a,14),ring(.087,.008,s*.1,.28,0,0xf0d24a,18),ring(.087,.008,s*.1,.08,0,0xf0d24a,18));
  L.push(box(.12,.3,.08,0,.18,0,0x3a3d40),cyl(.028,.028,.16,0,.34,0,0xd9b23a,10));for(const s of [-1,1])L.push(tube([s*.13,.33,.05],[s*.12,.33,.27],.014,0x4a3626),tube([s*.12,.33,.27],[s*.11,.02,.26],.014,0x4a3626));
  g.add(new THREE.Mesh(merge(L),std({roughness:.35,metalness:.45})));
  const f=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{p:{value:0},t:{value:0}},vertexShader:'varying float h;uniform float t;void main(){h=-position.y;vec3 q=position;q.xz*=1.+.18*sin(t*60.+h*14.);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}',fragmentShader:'varying float h;uniform float p;void main(){float k=clamp(1.-h,0.,1.);gl_FragColor=vec4(mix(vec3(1.,.35,.08),vec3(1.,.95,.7),k*k),k*p);}'});
  g.userData.flames=[-1,1].map(s=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.06,1,12,1,true).rotateX(Math.PI).translate(0,-.5,0),f);m.position.set(s*.1,-.12,0);g.add(m);return m;});g.userData.mat=f;g.matrixAutoUpdate=false;return g;
}
export function beacon(){ // quest marker
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},c:{value:new THREE.Color(0xffc53a)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t;uniform vec3 c;void main(){float s=.55+.45*sin(u.x*62.8+t*3.);gl_FragColor=vec4(c,pow(1.-u.y,2.)*.62*(.6+.4*s));}'});
  const g=new THREE.Group(),a=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.25,3.2,32,1,true).translate(0,1.6,0),m),far=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,120,10,1,true).translate(0,60,0),m);g.add(a,far);g.userData={m,near:a,far};g.renderOrder=3;return g;
}
export function bunch(){return new THREE.Mesh(merge([grapes(0,.35,0,0x5a2766,22,.045),ball(.02,0,.4,0,0x6b4a2a,.5,3,.5,6,5)]),std({roughness:.35,emissive:0x2a0f33}));}
export function suitcase(c=0x8a5530){return new THREE.Mesh(merge([box(.7,.46,.22,0,.25,0,c),box(.72,.05,.24,0,.38,0,0x3a2618),box(.72,.05,.24,0,.12,0,0x3a2618),box(.2,.03,.03,0,.53,0,0x2a1c12)]),std());}
export const rooster=()=>prop('Bird_Rooster_Brown_01');
export function hoop(){return new THREE.Mesh(new THREE.TorusGeometry(5,.28,10,44),new THREE.MeshStandardMaterial({color:0xffc53a,emissive:0xd98a10,emissiveIntensity:1.1,roughness:.4}));}

// ---------- Fences after the street photographs: the Roman Catholic church and the bus station ----------
function stoneTexture(){ // dark basalt blocks with pale joints, 2 m wide and 1 m high
  const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;g.fillStyle='#8b877f';g.fillRect(0,0,512,256);
  for(let y=0,row=0;y<256;row++){const h=row===4?256-y:44+Math.floor(r()*16);let x=0;while(x<512){let w=38+r()*62;if(512-x-w<34)w=512-x;const v=52+r()*34,b=r()*7;g.fillStyle=`rgb(${v+3|0},${v|0},${v+b|0})`;g.beginPath();const j=()=>r()*5;g.moveTo(x+3+j(),y+3+j());g.lineTo(x+w-3-j(),y+3+j());g.lineTo(x+w-3-j(),y+h-3-j());g.lineTo(x+3+j(),y+h-3-j());g.fill();for(let i=0;i<26;i++){const q=v+r()*36-14|0;g.fillStyle=`rgba(${q},${q},${q},.5)`;g.fillRect(x+5+r()*(w-12),y+5+r()*(h-12),2+r()*5,1+r()*3);}x+=w;}y+=h;}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
function railTexture(top){ // upright pickets with two rails, one metre wide; pickets end above the top rail
  const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');g.fillStyle='#fff';for(let i=0;i<7;i++){g.fillRect(i*36.57+15,8,7,248);g.beginPath();g.moveTo(i*36.57+15,9);g.lineTo(i*36.57+18.5,0);g.lineTo(i*36.57+22,9);g.fill();}g.fillRect(0,top,256,11);g.fillRect(0,214,256,11);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return t;
}
const slab=(w,h,d,x,y,z,yaw,u=.5)=>{const q=new THREE.BoxGeometry(w,h,d),n=q.attributes.normal,p=q.attributes.position,U=q.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i))>.5,ay=Math.abs(n.getY(i))>.5;U.setXY(i,(ax?p.getZ(i):p.getX(i)+x)*u,(ay?p.getZ(i):p.getY(i)+h/2)*u*2);}return q.rotateY(yaw).translate(x,y+h/2,z);};
export function fences(E,yards=[]){
  const join=L=>{ // keeps the texture coordinates, which merge() drops
    const P=L.map(g=>g.index?g.toNonIndexed():g),n=P.reduce((q,g)=>q+g.attributes.position.count,0),o=new THREE.BufferGeometry();for(const [k,w] of [['position',3],['normal',3],['uv',2]]){const A=new Float32Array(n*w);let i=0;for(const g of P){A.set(g.attributes[k].array,i);i+=g.attributes[k].array.length;}o.setAttribute(k,new THREE.BufferAttribute(A,w));}
    o.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3));return o;},mesh=(g,m)=>{const o=new THREE.Mesh(g,m);o.receiveShadow=true;o.castShadow=!m.alphaTest;E.scene.add(o);return o;};
  // One run between two points. o: base height and depth, rail height, pillar spacing
  const run=(a,b,o,S,P,C,R)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l,yaw=-Math.atan2(tz,tx),n=Math.max(1,Math.round(l/o.step)),w=l/n;
    for(let i=0;i<=n;i++){const x=a[0]+tx*w*i,z=a[1]+tz*w*i,y=E.groundAt(x,z)-.16;if(o.pillar){P.push(slab(.5,o.pillar,.5,x,y,z,yaw));C.push(slab(.62,.1,.62,x,y+o.pillar,z,yaw));}else P.push(slab(.07,o.base+o.rail,.07,x,y,z,yaw));
      if(i<n){const mx=x+tx*w/2,mz=z+tz*w/2,my=E.groundAt(mx,mz)-.16;S.push(slab(w,o.base,o.deep,mx,my,mz,yaw));C.push(slab(w,.05,o.deep+.06,mx,my+o.base,mz,yaw));
        if(o.rail){const q=new THREE.PlaneGeometry(w,o.rail);for(let k=0;k<4;k++)q.attributes.uv.setX(k,q.attributes.uv.getX(k)*w);R.push(q.rotateY(yaw).translate(mx,my+o.base+.05+o.rail/2,mz));}}}
    E.dynamicWalls.push([...a,...b,E.groundAt(...a)+o.base+o.rail]);};
  const line=(pts,o,S,P,C,R)=>{for(let i=0;i+1<pts.length;i++)if(pts[i]&&pts[i+1])run(pts[i],pts[i+1],o,S,P,C,R);};
  if(!E.town){ // Vynohradiv only. The church: basalt base and pillars, green railings
    const S=[],P=[],C=[],R=[],o={base:.85,deep:.42,rail:.95,step:3.7,pillar:1.9};
    // from house to house along both streets, as in the photographs; the yard behind is one with the lane by the tower
    line([[-37.9,-21],[9.5,-20.8],[20,-29.6],[18.8,-46.4],[17.2,-67],[7,-70.6],[-36.2,-70.6]],o,S,P,C,R);line([[-46.7,-21],[-42.1,-21]],o,S,P,C,R);line([[-46.7,-70.6],[-42.3,-70.6]],o,S,P,C,R);
    P.push(slab(.5,o.pillar,.5,-40.6,E.groundAt(-40.6,-70.6)-.16,-70.6,0));C.push(slab(.62,.1,.62,-40.6,E.groundAt(-40.6,-70.6)-.16+o.pillar,-70.6,0));solidRect(E,-40.6,-70.6,1,0,.5,.5,2);
    mesh(join([...S,...P]),std({map:stoneTexture(),roughness:.95}));mesh(join(C),std({color:0x8f8a80}));mesh(join(R),std({color:0x1f6a4c,map:railTexture(38),alphaTest:.4,side:THREE.DoubleSide,roughness:.55}));
    // iron gates, both leaves standing open towards the church
    const leaf=(x,z,yaw,w)=>{const G=[],c=0x1f6a4c,h=1.75,n=Math.round(w/.13);for(const y of [.12,1.05,h-.18])G.push(box(w,.045,.035,w/2,y,0,c));for(const q of [.02,w-.02])G.push(box(.05,h,.05,q,h/2+.05,0,c));for(let i=1;i<n;i++){const u=i/n*w,t=h-.12+Math.sin(i/n*Math.PI)*.22;G.push(box(.018,t-.1,.018,u,t/2+.05,0,c),tint(new THREE.ConeGeometry(.026,.1,5).translate(u,t+.05,0),0xc9a445));}
      for(let i=0;i<3;i++)G.push(tint(new THREE.TorusGeometry(w*.105,.013,5,18).translate(w*(.22+i*.28),.58,0),c));put(E,new THREE.Mesh(merge(G),std({roughness:.5,side:THREE.DoubleSide})),x,z,yaw);const a=[x,z],b=[x+Math.cos(yaw)*w,z-Math.sin(yaw)*w];E.dynamicWalls.push([...a,...b,E.groundAt(x,z)+h]);};
    leaf(-41.8,-21.1,1.25,1.8);leaf(-38.2,-21.1,Math.PI-1.25,1.8); // the way in from Myru street
    leaf(-40.3,-70.5,-1.2,1.9);leaf(-36.5,-70.5,Math.PI+1.2,1.9);leaf(-42,-70.5,-1.1,1.1); // the wide gate and the wicket on the market side
    const x=-6.5,z=-24.2,K=[box(1.5,.3,1.5,0,0,0,0xb9b5aa),box(1.05,1.25,1.05,0,.75,0,0xd9d6cc),box(1.25,.14,1.25,0,1.42,0,0xc9c5b9),box(.2,2.1,.18,0,2.5,0,0xe6e3da),box(1.05,.2,.18,0,2.95,0,0xe6e3da)];for(const [X,Y] of [[0,3.6],[-.56,2.95],[.56,2.95]])K.push(ball(.15,X,Y,0,0xe6e3da));
    put(E,new THREE.Mesh(merge(K),std()),x,z);solidRect(E,x,z,1,0,1.5,1.5,2);
  }
  if(!E.town){ // Vynohradiv only. The bus station: concrete base with a green picket fence, open gateways to Skovorody street, a white concrete wall on the south
    const S=[],P=[],C=[],R=[],o={base:.42,deep:.3,rail:1.12,step:3,pillar:0};
    line([[-1250.6,-751.3],[-1250.6,-749.6],null,[-1250.6,-740.4],[-1250.6,-725],null,[-1250.6,-715.2],[-1250.6,-704.6]],o,S,P,C,R);
    line([[-1317.5,-704.6],[-1317.5,-727],null,[-1317.5,-730],[-1317.5,-751.3],[-1250.6,-751.3]],o,S,P,C,R);
    const plaster=std({color:0xb9b5ab,roughness:.95});mesh(join(S),plaster);mesh(join(P),std({color:0x2c6b4a,roughness:.5}));mesh(join(C),std({color:0xc9c6bd}));mesh(join(R),std({color:0x2f7a52,map:railTexture(30),alphaTest:.4,side:THREE.DoubleSide,roughness:.5}));
    const W=[],V=[],Q=[],w={base:2.1,deep:.14,rail:0,step:3,pillar:0};run([-1250.6,-704.6],[-1317.5,-704.6],w,W,V,Q,[]);mesh(join([...W,...V,...Q]),std({color:0xd8d5cc,roughness:.95}));
    for(const z of [-740,-724.7]){const y=E.groundAt(-1250.6,z)-.12,B=[box(.3,1,.3,0,.5,0,0xd8d5cc)];for(let i=0;i<12;i++)B.push(box(.08,.6,.08,0,1.25+i*.6,0,i%2?0xf0ece4:0xc0392b));const bar=new THREE.Mesh(merge(B),std());bar.position.set(-1251.3,y,z);bar.rotation.x=z>-730?.2:-.22;bar.castShadow=true;E.scene.add(bar);} // the raised barrier
    const p=sign('В’ЇЗД\nПЛАТНИЙ',.85,.5,256,150,'700 52px Arial,sans-serif','#ffe04a','#1d3f8a');p.position.set(-1250.5,E.groundAt(-1250.5,-738.4)+.93,-738.4);p.rotation.y=Math.PI/2;E.scene.add(p);
  }
  // ---------- churches and prayer houses: places['yards'], laid out by citytools/churchyards.py; looks after the panoramas of 2015
  const LOOK={ // base height, depth, rail, pillar spacing and height; colours of the base, pillars, caps, iron; how the field is filled
    stone:{base:.55,deep:.4,rail:1.05,step:3.6,pillar:1.85,c:[0xc9a65a,0xd2b066,0xb9b2a2,0x9a7a4a],stone:1},basalt:{base:.6,deep:.4,rail:1.05,step:3.4,pillar:1.85,c:[0x35373a,0x3a3c3f,0xb9b6ae,0x1d1f21],stone:1},
    terra:{base:.55,deep:.36,rail:1.1,step:3.3,pillar:1.9,c:[0xa8583c,0xb0603f,0xa9a7a0,0x1d1f21]},iron:{base:.35,deep:.34,rail:.85,step:2.9,pillar:0,c:[0x9a968c,0x2a2c2e,0xa8a49a,0x24272a]},mesh:{base:.35,deep:.3,rail:1.3,step:2.6,pillar:0,c:[0xa8a49a,0x2c6b4a,0xb4b0a6,0x2f7a52]},
    fan:{base:.4,deep:.36,rail:1.1,step:3.2,pillar:1.75,c:[0xb4b0a6,0xc4c0b6,0xd2cec4,0x2c5a7a]},wood:{base:.4,deep:.3,rail:1.1,step:2.8,pillar:1.7,c:[0xa8a49a,0xb4b0a6,0xc4c0b6,0x6a4a34]},red:{base:.3,deep:.3,rail:1.25,step:2.6,pillar:0,c:[0xa8a49a,0x7a2a26,0xb4b0a6,0x3a7a52],gate:0x9a2a26},
    forged:{base:.45,deep:.36,rail:1.1,step:3.1,pillar:1.85,c:[0x9c9a94,0xa4a29c,0xbab8b0,0x1c1e20]},white:{base:.35,deep:.32,rail:1.0,step:2.8,pillar:1.55,c:[0xb09a8c,0xb88a78,0xc8c0b4,0xf0efe9]},light:{base:.35,deep:.34,rail:1.05,step:2.9,pillar:1.65,c:[0x8a5a40,0x8a5a40,0xb0a89c,0xe0d6c0]}};
  const bars=railTexture(38);bars.repeat.x=1;const stone=stoneTexture();
  for(const [look,lines,[gx,gz,gh]] of yards){
    const o=LOOK[look]||LOOK.iron,S=[],P=[],C=[],R=[],[cb,cp,cc,ci]=o.c;for(const l of lines)line(l,o,S,P,C,R);
    const y=E.groundAt(gx,gz)-.12,tx=Math.cos(gh),tz=Math.sin(gh),fx=Math.sin(gh),fz=-Math.cos(gh),top=Math.max(1.75,o.pillar||0)+.35,yaw=-Math.atan2(tz,tx),G=[],c=o.gate||ci;
    for(const s of [-1,1]){const x=gx+tx*2.0*s,z=gz+tz*2.0*s;P.push(slab(.52,top,.52,x,y-.05,z,yaw));C.push(slab(.66,.1,.66,x,y-.05+top,z,yaw),slab(.4,.12,.4,x,y+.05+top,z,yaw));E.dynamicWalls.push([x-.26,z-.26,x+.26,z+.26,y+2],[x+.26,z-.26,x-.26,z+.26,y+2]);
      // leaf: hinge at the post, standing open into the yard
      const w=1.68,h=1.6,a=1.2,L=[],n=12;for(const Y of [.14,.95,h-.16])L.push(box(w,.045,.035,w/2,Y,0,c));for(const q of [.02,w-.02])L.push(box(.05,h,.05,q,h/2+.06,0,c));
      for(let i=1;i<n;i++){const u=i/n*w,t=h-.1+Math.sin(i/n*Math.PI)*.24;if(!o.gate)L.push(box(.018,t-.1,.018,u,t/2+.05,0,c));L.push(tint(new THREE.ConeGeometry(.024,.1,5).translate(u,t+.05,0),0xc9a445));}if(o.gate)L.push(box(w,h-.12,.02,w/2,h/2+.06,0,c));else for(let i=0;i<3;i++)L.push(tint(new THREE.TorusGeometry(w*.11,.013,5,18).translate(w*(.22+i*.28),.55,0),c));
      const dx=-tx*s*Math.cos(a)-fx*Math.sin(a),dz=-tz*s*Math.cos(a)-fz*Math.sin(a),hx=gx+tx*s*1.72,hz=gz+tz*s*1.72;G.push(merge(L).applyMatrix4(new THREE.Matrix4().makeRotationY(-Math.atan2(dz,dx)).setPosition(hx,y,hz)));E.dynamicWalls.push([hx,hz,hx+dx*w,hz+dz*w,y+h]);}
    if(look!=='red'&&look!=='white'&&look!=='light'&&look!=='forged'){ // an arch of iron with a cross
      const A=[];for(let i=0;i<=14;i++){const u=i/14*Math.PI,x=-Math.cos(u)*2.0;A.push(new THREE.Vector3(x,top+.25+Math.sin(u)*.75,0));}const K=(r,d)=>{const q=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(A.map(p=>new THREE.Vector3(p.x*r,top+.25+(p.y-top-.25)*r+d,0))),20,.025,6);return tint(q,c);};
      const L=[K(1,0),K(1,-.24)];for(let i=1;i<14;i++)L.push(box(.018,.24,.018,A[i].x,A[i].y-.12,0,c));L.push(box(.05,.62,.05,0,top+1.32,0,0xc9a445),box(.36,.05,.05,0,top+1.42,0,0xc9a445));G.push(merge(L).applyMatrix4(new THREE.Matrix4().makeRotationY(yaw).setPosition(gx,y,gz)));}
    mesh(join(S),std(o.stone?{map:stone,color:look==='stone'?0xffe2a0:0x8a8d92,roughness:.95}:{color:cb,roughness:.95}));mesh(join(P),std(o.stone?{map:stone,color:look==='stone'?0xffe2a0:0x8a8d92,roughness:.95}:{color:cp,roughness:.8}));mesh(join(C),std({color:cc}));
    if(R.length)mesh(join(R),std({color:ci,map:bars,alphaTest:.4,side:THREE.DoubleSide,roughness:.55}));mesh(merge(G),std({roughness:.5,side:THREE.DoubleSide}));
  }
}
