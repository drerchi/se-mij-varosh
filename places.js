// Real places of the centre added on top of the town: the supermarket with its shop floor, the department store,
// ground sellers, the minibus stop, traffic lights.
import * as THREE from 'three';
import {tint,merge} from './people.js?v=42c4f4de';
import {sign} from './props.js?v=42c4f4de';
const box=(w,h,d,x,y,z,c)=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c),
 cyl=(r1,r2,h,x,y,z,c,seg=12)=>tint(new THREE.CylinderGeometry(r1,r2,h,seg).translate(x,y+h/2,z),c),
 ball=(r,x,y,z,c,sx=1,sy=1,sz=1)=>tint(new THREE.SphereGeometry(r,9,7).scale(sx,sy,sz).translate(x,y,z),c);
const std=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,...o});
const add=(E,L,mat=std(),shadow=true)=>{if(!L.length)return new THREE.Group();const m=new THREE.Mesh(merge(L),mat);m.castShadow=shadow;m.receiveShadow=true;E.scene.add(m);return m;};
const rectWall=(E,x0,z0,x1,z1,top)=>{E.dynamicWalls.push([x0,z0,x1,z0,top],[x1,z0,x1,z1,top],[x1,z1,x0,z1,top],[x0,z1,x0,z0,top]);};
// A footprint pulled up to height h and grown a little, so it wraps the plain block underneath.
function shell(poly,y,h,color,roof,grow=.18){
  const n=poly.length,area=poly.reduce((s,a,i)=>{const b=poly[(i+1)%n];return s+a[0]*b[1]-b[0]*a[1];},0),P=poly.map((p,i)=>{const a=poly[(i+n-1)%n],b=poly[(i+1)%n],s=Math.sign(area),e=(u,v)=>{const l=Math.hypot(v[0]-u[0],v[1]-u[1]);return [(v[1]-u[1])/l*s,-(v[0]-u[0])/l*s];},m=e(a,p),k=e(p,b),d=1+m[0]*k[0]+m[1]*k[1],q=grow/Math.max(.35,d);return [p[0]+(m[0]+k[0])*q,p[1]+(m[1]+k[1])*q];});
  const s=new THREE.Shape(P.map(([x,z])=>new THREE.Vector2(x,-z))),g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,y,0),N=g.attributes.normal,q=tint(g,color),c=new THREE.Color(roof),C=q.attributes.color;for(let i=0;i<N.count;i++)if(N.getY(i)>.9)c.toArray(C.array,i*3);return q;
}
function letters(text,h,color,edge){ // raised letters without a board
  const c=document.createElement('canvas'),g=c.getContext('2d');g.font='900 150px Arial,sans-serif';const w=Math.ceil(g.measureText(text).width)+40;c.width=w;c.height=190;g.font='900 150px Arial,sans-serif';g.textBaseline='middle';g.lineWidth=12;g.lineJoin='round';g.strokeStyle=edge;g.fillStyle=color;g.strokeText(text,20,100);g.fillText(text,20,100);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(h*w/190,h),new THREE.MeshStandardMaterial({map:t,alphaTest:.4,side:THREE.DoubleSide,roughness:.5}));m.width=h*w/190;return m;
}
export const SHOP={x0:-126,x1:-90,z0:-141,z1:-118,y:-9,h:3.5};
export const tsum=()=>({x:-631,z:11}); // its front is built with the town (citytools/central_specs.py); the game only needs the place
// Shop signs of the central street: names, colours and sizes read from the street photographs (game.json "signs").
// All of them are drawn into a few shared pictures, so the whole street costs a couple of draw calls.
const FACE={'':'800 {}px Arial,sans-serif',big:'900 {}px "Arial Black",Arial,sans-serif',italic:'italic 700 {}px Georgia,serif',serif:'700 {}px Georgia,"Times New Roman",serif',hand:'italic 700 {}px "Segoe Script","Brush Script MT","Comic Sans MS",cursive',gothic:'700 {}px "Old English Text MT","UnifrakturCook",Georgia,serif',round:'800 {}px "Arial Rounded MT Bold","Trebuchet MS",Arial,sans-serif',oval:'italic 800 {}px "Trebuchet MS",Arial,sans-serif',dart:'900 {}px "Arial Black",Arial,sans-serif',neon:'italic 700 {}px "Segoe Script","Brush Script MT",Georgia,cursive',abc:'900 {}px "Arial Rounded MT Bold",Arial,sans-serif'};
export function shopSigns(E,list){
  if(!list)return;const S=2048,pages=[];let pg=null,x=0,y=0,row=0;
  const page=()=>{const c=document.createElement('canvas');c.width=c.height=window.__touch?1280:S;const g0=c.getContext('2d');g0.scale(c.width/S,c.width/S);pg={c,g:g0,pos:[],uv:[],nor:[],ix:[],lit:[]};pages.push(pg);x=y=row=0;};page();
  for(const q of list.map(q=>({q,k:Math.min(90,1000/q[5],420/q[6],Math.max(60,150/q[6]))})).sort((a,b)=>b.q[6]*b.k-a.q[6]*a.k)){
    const [px,pz,nx,nz,py,w,h,text,fg,bg,style,abs]=q.q,up=abs?-.12:window.__town||px<-1600||px>600||pz<-950||pz>350?E.groundAt(px,pz)-.12:0,W=Math.ceil(w*q.k),H=Math.ceil(h*q.k);
    if(x+W+4>S){x=0;y+=row+4;row=0;}if(y+H+4>S)page();row=Math.max(row,H);
    const g=pg.g;g.save();g.translate(x,y);g.beginPath();g.rect(0,0,W,H);g.clip();
    if(bg){g.fillStyle='#'+bg;if(style==='oval'){g.beginPath();g.ellipse(W/2,H/2,W/2-1,H/2-1,0,0,7);g.fill();}else{g.fillRect(0,0,W,H);const s=g.createLinearGradient(0,0,0,H);s.addColorStop(0,'rgba(255,255,255,.16)');s.addColorStop(.5,'rgba(255,255,255,0)');s.addColorStop(1,'rgba(0,0,0,.18)');g.fillStyle=s;g.fillRect(0,0,W,H);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=Math.max(1,H*.03);g.strokeRect(0,0,W,H);}}
    const lines=text.split('|'),small=t=>style==='dart'||style==='neon'?.3:t.length>2&&t===t.toLowerCase()?.55:1,wt=lines.map((t,i)=>i?small(t):1),sum=wt.reduce((a,b)=>a+b,0),pad=bg?.86:.98;let yy=H*(1-pad)/2;
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    lines.forEach((t,i)=>{
      const lh=H*pad*wt[i]/sum;let f=lh*.84;const font=i&&(style==='neon'||style==='dart')?FACE['']:FACE[style]||FACE[''];g.font=font.replace('{}',f);const m=g.measureText(t).width;if(m>W*.93){f*=W*.93/m;g.font=font.replace('{}',f);}
      const cy=yy+lh/2+f*.04;
      if(style==='abc'){[...t.replace(/ /g,'')].forEach((c,k,A)=>{g.fillStyle=['#c8486a','#7fae3a','#e6b53a'][k%3];g.strokeStyle='rgba(60,30,20,.7)';g.lineWidth=f*.05;g.font=font.replace('{}',H*.42);const X=W*(k+.5)/A.length,Y=H*(.26+.24*k);g.strokeText(c,X,Y);g.fillText(c,X,Y);});}
      else{if(!bg){g.strokeStyle=style==='neon'?'#1c0c0e':'rgba(20,16,14,.55)';g.lineWidth=f*(style==='neon'?.16:.07);g.strokeText(t,W/2+f*.02,cy+f*.03);}g.fillStyle='#'+fg;g.fillText(t,W/2,cy);}
      yy+=lh;});
    g.restore();
    const n=pg.pos.length/3,tx=nz,tz=-nx,quad=(d,a,b,y0,y1,u0,u1,v0,v1,N)=>{const k=pg.pos.length/3;for(const [s,Y,u,v] of [[a,y0,u0,v0],[b,y0,u1,v0],[b,y1,u1,v1],[a,y1,u0,v1]]){pg.pos.push(px+tx*s+nx*d,py+up+.12+Y,pz+tz*s+nz*d);pg.uv.push(u,v);pg.nor.push(...N);}pg.ix.push(k,k+1,k+2,k,k+2,k+3);};
    const u0=(x+.5)/S,u1=(x+W-.5)/S,v1=1-(y+.5)/S,v0=1-(y+H-.5)/S;quad(bg?.05:0,-w/2,w/2,-h/2,h/2,u0,u1,v0,v1,[nx,0,nz]);
    if(bg&&style!=='oval'){const eu=(x+1.5)/S,ev=1-(y+H/2)/S;for(const s of [-1,1]){const k=pg.pos.length/3;for(const [d,Y] of [[-.05,-h/2],[.05,-h/2],[.05,h/2],[-.05,h/2]]){pg.pos.push(px+tx*s*w/2+nx*d,py+up+.12+Y,pz+tz*s*w/2+nz*d);pg.uv.push(eu,ev);pg.nor.push(tx*s,0,tz*s);}pg.ix.push(k,k+1,k+2,k,k+2,k+3);}}
    x+=W+4;
  }
  for(const p of pages){const t=new THREE.CanvasTexture(p.c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(p.uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.nor,3));g.setIndex(p.ix);
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,alphaTest:.4,roughness:.55,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.16}));m.receiveShadow=true;E.scene.add(m);}
}
// Grannies with milk, cream and curd on a cloth on the ground, to the left of the supermarket door.
export function groundRow(E,x,zs,yaw=Math.PI/2){
  const L=[],out=[];zs.forEach((z,i)=>{
    const y=E.groundAt(x,z)-.12,s=[],J=(X,Z,h,r,c,lid)=>{s.push(cyl(r,r*1.02,h,X,.03,Z,c,12),cyl(r*.86,r*.86,.03,X,.03+h,Z,lid,12));};
    s.push(box(1.7,.02,.95,0,.015,0,[0xe9e2d2,0x7f9fbf,0xc9655d,0xe0cf9a,0x8fae82,0xf0ece2][i%6]),box(1.7,.022,.07,0,.016,.44,0xb8312f),box(1.7,.022,.07,0,.016,-.44,0xb8312f));
    for(let k=0;k<6;k++)J(-.7+k*.17,-.24,.17,.058,0xfbf8ee,[0xd8b45a,0xc9ced0,0x3a7a55][k%3]); // jars of cream
    for(let k=0;k<5;k++){const X=-.7+k*.17;s.push(cyl(.045,.05,.24,X,.03,.02,0xf7f8f6,10),cyl(.018,.04,.07,X,.27,.02,0xf7f8f6,10),cyl(.021,.021,.025,X,.34,.02,[0x2f66b0,0xc9403a][k%2],8));} // milk in bottles
    s.push(cyl(.27,.2,.13,.52,.02,-.12,0xd9dcdd,18),ball(.235,.52,.13,-.12,0xfdfaf0,1,.55,1));for(let k=0;k<9;k++)s.push(ball(.05,.52+Math.cos(k*2.4)*.13,.235,-.12+Math.sin(k*2.4)*.13,0xfffdf5,1,.7,1)); // curd
    for(let k=0;k<3;k++)s.push(cyl(.1,.11,.07,-.55+k*.27,.03,.3,0xf6eed6,14)); // fresh cheeses
    s.push(cyl(.17,.14,.3,1.15,0,-.25,[0x3a6fa8,0xc9ced0][i%2],14),box(.42,.3,.36,0,.15,-1.05,0x9a7a50),box(.34,.02,.26,.3,.04,.3,0xf5efdc));
    const M=new THREE.Matrix4().makeRotationY(Math.PI-yaw).setPosition(x,y,z);L.push(merge(s).applyMatrix4(M));const p=new THREE.Vector3(0,0,-1.05).applyMatrix4(M);out.push({x:p.x,z:p.z,y,yaw});
  });add(E,L);return out;
}
export function busStop(E,x,z,side=1){ // shelter with its back to the kiosks; +z is the street
  const y=E.groundAt(x,z)-.12,L=[box(5,.1,1.9,0,.05,0,0xa9a295),box(5.2,.1,2.1,0,2.5,0,0x2f6f9f),box(4.9,1.5,.05,0,1.5,-.88,0x9fc0c4),box(4.9,.5,.07,0,.45,-.88,0xe0d9c8),box(3.4,.07,.42,-.4,.58,-.55,0x8a5f3a)];for(const s of [-2.4,2.4])for(const q of [-.85,.85])L.push(cyl(.045,.045,2.45,s,.05,q,0x33424a,8));for(const s of [-1.8,1])L.push(box(.07,.5,.36,s,.32,-.55,0x4a4d50));L.push(cyl(.035,.035,2.9,3.4,0,.9,0x8a8f92,8));
  const M=new THREE.Matrix4().setPosition(x,y,z);add(E,L.map(g=>g.applyMatrix4(M)));E.dynamicWalls.push([x-2.45,z-.88,x+2.45,z-.88,y+2]);
  const s=sign('МАЛИЙ БАЗАР',3.2,.42,640,84,'800 54px Arial,sans-serif','#fff','#1d56a5');s.position.set(x,y+2.72,z+1);E.scene.add(s);const p=sign('А',.6,.6,128,128,'900 96px Arial,sans-serif','#1d56a5','#ffffff');p.position.set(x+3.4,y+2.75,z+.93);E.scene.add(p);
  return {x,z,y};
}
// ---- traffic lights: both directions share one clock, cars obey through `red()` ---------------------------
export function trafficLights(E,list){
  const T=24,lamp=c=>new THREE.MeshBasicMaterial({color:c}),on={r:0xff2a1a,y:0xffb31a,g:0x2bff6a},off={r:0x3a0f0c,y:0x3a2a0a,g:0x0c3318},mats=[0,1].map(()=>({r:lamp(on.r),y:lamp(off.y),g:lamp(off.g)})),L=[],lamps=[0,1].map(()=>({r:[],y:[],g:[]}));
  for(const [x,z,cross] of list)for(const [h,ax] of cross?[[Math.PI/2,0],[-Math.PI/2,0],[0,1],[Math.PI,1]]:[[-Math.PI/2,0]]){
    // the pole stands on the far right corner of the junction and faces the cars that drive along h
    const f=[Math.sin(h),-Math.cos(h)],r=[-f[1],f[0]],px=x+f[0]*6.5+r[0]*6.2,pz=z+f[1]*6.5+r[1]*6.2,y=E.groundAt(px,pz)-.12,M=new THREE.Matrix4().makeRotationY(Math.atan2(-f[0],-f[1])).setPosition(px,y,pz),S=[];
    S.push(cyl(.07,.09,5.4,0,0,0,0x8d9293,10),tint(new THREE.CylinderGeometry(.05,.05,3.4,8).rotateZ(Math.PI/2).translate(1.7*1,5.3,0),0x8d9293));
    const head=(X,Y,k=1)=>{S.push(box(.34*k,.98*k,.24,X,Y,.06,0x17191a),box(.5*k,1.14*k,.03,X,Y,-.06,0x17191a));[['r',.3],['y',0],['g',-.3]].forEach(([c,o])=>{S.push(tint(new THREE.CylinderGeometry(.125*k,.125*k,.16,12,1,true,Math.PI/2,Math.PI).rotateX(Math.PI/2).translate(X,Y+o*k,.24),0x17191a));lamps[ax][c].push(new THREE.SphereGeometry(.105*k,12,8).scale(1,1,.35).translate(X,Y+o*k,.18).applyMatrix4(M));});};
    head(3.1,5.15);head(0,2.7,.85);S.push(box(.55,.55,.03,0,3.6,.09,0x2f66b0),box(.3,.3,.035,0,3.58,.1,0xffffff));L.push(...S.map(g=>g.applyMatrix4(M)));
    for(let i=0;i<8;i++){const c=-3.6+i*1.03,q=[x-f[0]*6.8+r[0]*c,z-f[1]*6.8+r[1]*c],g=new THREE.PlaneGeometry(.5,2.6).rotateX(-Math.PI/2).rotateY(Math.atan2(-f[0],-f[1])).translate(q[0],E.groundAt(...q)-.085,q[1]);L.push(tint(g,0xe9e7de));} // zebra
  }
  add(E,L,std({side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  lamps.forEach((o,a)=>{for(const c of ['r','y','g'])if(o[c].length)E.scene.add(new THREE.Mesh(merge(o[c].map(g=>tint(g,0xffffff))),mats[a][c]));});
  const phase=(t,a)=>{const k=((t+(a?T/2:0))%T+T)%T;return k<9?'g':k<11?'y':'r';};let last='';
  return {list,phase,update(t){const s=phase(t,0)+phase(t,1);if(s===last)return;last=s;[0,1].forEach(a=>{for(const c of ['r','y','g'])mats[a][c].color.setHex(s[a]===c?on[c]:off[c]);});},
    // distance a car may still travel before a red light, or Infinity
    stop(v,t){let d=1e9;for(const [x,z,cross] of list){const dx=x-v.x,dz=z-v.z;if(Math.abs(dx)>45||Math.abs(dz)>45)continue;const f=dx*Math.sin(v.h)-dz*Math.cos(v.h),s=Math.abs(dx*Math.cos(v.h)+dz*Math.sin(v.h)),a=Math.abs(Math.sin(v.h))>.7?0:1;if(s>9||f<8.4||(!cross&&a))continue;if(phase(t,a)!=='g')d=Math.min(d,f-8.6-v.len/2);}return d;}};
}
// ---- trading points: every "building" of the two markets has open fronts full of goods --------------------
export const TRADE=['clothes','shoes','meat','bread','cheese','veg','dishes','toys','seeds','phones','cosmetics','flowers','bedding','tools','chem','sweets','home','candy'],GROUND=['tech','sneakers','oldtools','clothheap','radio','toyheap'];
const SIGNS=['ОДЕЖА','ТОПАНКИ','М’ЯСО · ШОВДИРЬ','ХЛІБ · КАЛАЧІ','СИР · БРИНЗА','ОВОЧІ','ПОСУД','БАВКИ','НАСІННЯ','ТЕЛЕФОНИ','КОСМЕТИКА','КОСИЦІ','ПОСТІЛЬ','ІНСТРУМЕНТ','ПОБУТОВА ХІМІЯ','КОНФЕТИ · ПЕЧИВО','ГОСПТОВАРИ','ЦУКЕРКИ НА ВАГУ'],
 SIGNC=['#7a3d78','#26364a','#a8322c','#9a5a1f','#c08a1f','#3b7a4a','#2f6f9f','#d0487a','#4d7a2c','#1d56a5','#b0407a','#8a2b4a','#4a5a8a','#3a3f45','#1f7fae','#b03a5a','#5a6a2f','#c23b7a'];
const G4=[0xb8312f,0x2f6f9f,0x3b7a4a,0xd8a02e,0x7a3d78,0xe9e2d2,0x26282b,0xd0487a];
const shoe=(x,y,z,c,r=0)=>[box(.1,.05,.27,x,y+.025,z,0xf2f2ee),box(.095,.06,.17,x,y+.075,z-.045,c),box(.085,.05,.09,x,y+.06,z+.08,c),box(.08,.05,.07,x,y+.12,z-.09,c)];
function display(k){
  const L=[],shelf=(f)=>{for(let s=0;s<3;s++){L.push(box(2.7,.03,.3,0,1.02+s*.42,.16,0xcfc8b8));for(let u=0;u<9;u++)f(-1.2+u*.3,1.04+s*.42,.17,s*9+u);}},counter=f=>{for(let a=0;a<9;a++)for(let b=0;b<3;b++)f(-1.2+a*.3,.93,.4+b*.17,a*3+b);};
  if(k==='clothes'){L.push(box(2.7,.03,.03,0,2.05,.35,0xb9bec1),box(2.7,.03,.03,0,1.75,.95,0xb9bec1));for(let i=0;i<13;i++)L.push(box(.07,.72,.42,-1.25+i*.21,1.66,.35,G4[(i*3)%8]));for(let i=0;i<10;i++)L.push(box(.05,.85,.4,-1.2+i*.27,1.31,.95,G4[(i*5+2)%8]));}
  if(k==='shoes'){shelf((x,y,z,i)=>i%2?L.push(...shoe(x-.06,y,z,G4[i%8]),...shoe(x+.06,y,z,G4[i%8])):0);counter((x,y,z,i)=>i%3===0&&L.push(...shoe(x-.06,y,z+.12,G4[(i+3)%8]),...shoe(x+.07,y,z+.12,G4[(i+3)%8])));}
  if(k==='meat'){L.push(box(2.7,.03,.03,0,2.05,.3,0x9ea4a7));for(let i=0;i<9;i++)L.push(cyl(.05,.09,.45,-1.2+i*.3,1.58,.3,[0x7a2a25,0x9a3a30,0x5c2019][i%3],8));counter((x,y,z,i)=>L.push(box(.25,.06,.14,x,y+.03,z,[0xb8443c,0xe0a094,0x8f2c26,0xefe6da][i%4])));}
  if(k==='bread'){shelf((x,y,z,i)=>L.push(ball(.12,x,y+.09,z,[0xb57a3c,0x8d5a2b,0xc98d4c][i%3],1.1,.72,.9)));counter((x,y,z,i)=>i%2||L.push(ball(.11,x,y+.05,z,0xc98d4c,1.2,.6,.7)));}
  if(k==='cheese'){shelf((x,y,z,i)=>L.push(cyl(.11,.11,.1,x,y,z,[0xf2ecd9,0xe8c878,0xf7f3e6][i%3],12)));counter((x,y,z,i)=>i%2?L.push(cyl(.06,.06,.16,x,y,z,0xfbf8ee,10)):L.push(ball(.09,x,y+.05,z,0xe2b868,1,.8,1)));}
  if(k==='veg'){counter((x,y,z,i)=>{const c=[0xd1301f,0x5d8a2f,0xe2b52b,0xa17a48,0x7a3d78,0xe07a28][Math.floor(i/4)%6];L.push(ball(.075,x-.07,y+.05,z,c),ball(.075,x+.08,y+.05,z,c));});for(let i=0;i<4;i++)L.push(box(.6,.3,.45,-1.05+i*.7,.15,1.0,0xa98658),ball(.24,-1.05+i*.7,.32,1.0,[0xb08a55,0x5d8a2f,0xd1301f,0xe07a28][i],1.1,.45,.8));}
  if(k==='dishes'){shelf((x,y,z,i)=>L.push(i%3?cyl(.09,.075,.15,x,y,z,[0xc9ced0,0xb8312f,0x2f6f9f,0xf2f2ee][i%4],10):cyl(.11,.05,.05,x,y,z,0xf6f4ec,12)));counter((x,y,z,i)=>i%2||L.push(cyl(.11,.09,.13,x,y,z,[0xc9ced0,0x3b7a4a,0x26282b][i%3],10)));}
  if(k==='toys'){shelf((x,y,z,i)=>L.push(i%2?ball(.1,x,y+.1,z,G4[i%8]):box(.2,.24,.12,x,y+.12,z,G4[(i*3)%8])));for(let i=0;i<5;i++)L.push(ball(.17,-1+i*.5,1.95,.95,G4[(i*3+1)%8]));}
  if(k==='seeds'){shelf((x,y,z,i)=>L.push(box(.2,.27,.02,x,y+.14,z,[0x5d9a3a,0xe2a22c,0xd23a28,0xf0ece2][i%4]),box(.12,.1,.025,x,y+.15,z+.005,G4[i%8])));for(let i=0;i<4;i++)L.push(cyl(.2,.22,.45,-1+i*.65,0,.98,0xd8cba6,10),ball(.19,-1+i*.65,.45,.98,[0xb08a55,0x3a3026,0xe2b52b,0x8a6a3a][i],1,.4,1));}
  if(k==='phones'){shelf((x,y,z,i)=>L.push(box(.12,.23,.02,x,y+.12,z,0x17191c),box(.1,.18,.022,x,y+.125,z+.002,[0x3f8fd8,0x66c0a0,0xd86a9a,0x222a38][i%4])));counter((x,y,z,i)=>L.push(box(.16,.05,.1,x,y+.025,z,[0xf2f2ee,0x26282b,0x1d56a5][i%3])));}
  if(k==='cosmetics'){shelf((x,y,z,i)=>{for(const o of [-.08,.03,.12])L.push(cyl(.032,.036,.13+((i*7)%4)*.03,x+o,y,z,[0xf0b8cc,0xe9e2d2,0x7a3d78,0x8fd0c8,0xd8a02e][(i+Math.round(o*50))%5<0?0:(i+Math.round(o*50))%5],7));});}
  if(k==='flowers'){for(let i=0;i<8;i++){const x=-1.2+i*.34,z=.5+(i%2)*.5,y=i%2?0:.92;L.push(cyl(.13,.1,.26,x,y,z,G4[(i*3)%8],10));for(let q=0;q<7;q++)L.push(ball(.05,x+Math.cos(q*2.4)*.11,y+.42+(q%3)*.05,z+Math.sin(q*2.4)*.11,[0xd9345a,0xf0c23a,0xf4f0ea,0x8c4bb0][(i+q%2)%4]));L.push(ball(.13,x,y+.32,z,0x4d7a34));}}
  if(k==='bedding'){shelf((x,y,z,i)=>i%2||L.push(box(.5,.1,.26,x+.1,y+.05,z,G4[(i*3)%8]),box(.5,.1,.26,x+.1,y+.16,z,[0xe9e2d2,0xb9c7d8,0xe2b8b0][i%3]),box(.48,.09,.26,x+.1,y+.26,z,G4[(i+4)%8])));for(let i=0;i<5;i++)L.push(cyl(.13,.13,1.5,-1+i*.3,0,1.0,G4[(i*3+1)%8],10));}
  if(k==='tools'){shelf((x,y,z,i)=>i%2?L.push(box(.05,.26,.05,x,y+.14,z,0xc9702a),box(.17,.06,.05,x,y+.27,z,0x5a6064)):L.push(box(.2,.13,.1,x,y+.08,z,[0x2f6f9f,0xd8a02e,0x3b7a4a][i%3])));for(let i=0;i<4;i++)L.push(box(.04,1.5,.04,-1.2+i*.2,.75,1.0,0xb08a55),box(.2,.28,.03,-1.2+i*.2,.15,1.0,0x5a6064));L.push(cyl(.17,.14,.3,.6,0,1,0x9ea4a7,12),cyl(.17,.14,.3,1.05,0,1,0xc23b2e,12));}
  if(k==='chem'){ // washing powder, bottles with pump and trigger, soap, sponges, rolls of paper
    shelf((x,y,z,i)=>{const c=[0xe8eef2,0x1f6fc0,0xe0a020,0x3b9a5a,0xd0487a,0xe85a2a][i%6];if(i<9)L.push(box(.2,.29,.12,x,y+.145,z,c),box(.202,.1,.122,x,y+.16,z,[0xd23a28,0xf4f4f0,0x1d56a5][i%3]),box(.12,.05,.124,x,y+.24,z,0xffffff));
      else if(i<18)for(const o of [-.07,.06])L.push(cyl(.045,.05,.2,x+o,y,z,c,9),cyl(.018,.03,.05,x+o,y+.2,z,c,8),box(.03,.03,.09,x+o,y+.265,z+.02,0xf4f4f0),box(.07,.09,.012,x+o,y+.1,z+.047,0xffffff));
      else L.push(cyl(.055,.055,.11,x-.06,y,z,0xf6f4ee,12),cyl(.055,.055,.11,x+.06,y,z,0xf6f4ee,12),cyl(.055,.055,.11,x,y+.11,z,[0xe8c8d0,0xf6f4ee,0xc8dce8][i%3],12));});
    counter((x,y,z,i)=>L.push(i<9?box(.11,.045,.07,x-.06,y+.022,z,[0xe9d9a0,0xb8d8c0,0xe8b8c4][i%3]):i<18?box(.13,.05,.09,x,y+.025,z,[0xe8c820,0x3b9a5a,0xd0487a][i%3]):box(.2,.08,.13,x,y+.04,z,[0x1f6fc0,0xf0f0ec,0xd23a28][i%3])));for(let i=0;i<4;i++)L.push(cyl(.13,.13,.3,-1.05+i*.7,0,1.0,[0xf0f0ec,0x1f6fc0,0xd23a28,0x3b9a5a][i],12),box(.17,.12,.01,-1.05+i*.7,.17,1.13,0xffffff));}
  if(k==='sweets'){ // open boxes of wrapped sweets by weight, biscuits, chocolate, wafers
    counter((x,y,z,i)=>{L.push(box(.28,.075,.155,x,y+.03,z,0xb98a55),box(.25,.02,.125,x,y+.065,z,0x7a4a2a));for(let q=0;q<9;q++){const c=[[0xd23a28,0xf0c23a],[0x1d56a5,0xe8e8f0],[0x3b9a5a,0xf0c23a],[0x7a3d78,0xe8b8d0],[0xe07a28,0xf4f0ea]][i%5][q%2];L.push(box(.045,.03,.026,x-.09+(q%3)*.085,y+.09+(q%2)*.012,z-.04+Math.floor(q/3)*.04,c));}L.push(box(.07,.05,.004,x,y+.125,z+.075,0xfffbe8));});
    shelf((x,y,z,i)=>{const c=G4[(i*3)%8];if(i<9)L.push(box(.24,.05,.2,x,y+.025,z,c),box(.24,.05,.2,x,y+.08,z,G4[(i*3+2)%8]),box(.24,.05,.2,x,y+.135,z,G4[(i+4)%8]),box(.2,.006,.12,x,y+.163,z,0xf0c23a));else if(i<18)L.push(cyl(.09,.09,.2,x,y,z,[0xc98d4c,0x8d5a2b,0xe8c878][i%3],12),cyl(.095,.095,.03,x,y+.2,z,0xd23a28,12));else for(let q=0;q<4;q++)L.push(box(.05,.2,.13,x-.09+q*.06,y+.1,z,G4[(i+q)%8]));});}
  if(k==='candy'){ // buried in sweets: heaped boxes on three steps, glass jars, lollipops, bags hanging in front
    const W=[[0xd23a28,0xf0c23a],[0x1d56a5,0xe8e8f0],[0x3b9a5a,0xf0c23a],[0x9a3d98,0xf0c8e0],[0xe07a28,0xf4f0ea],[0xe8c22a,0xc0302a],[0x5a2f1a,0xe8b84a]];
    for(let b=0;b<3;b++)for(let a=0;a<9;a++){const x=-1.2+a*.3,y=.94+(2-b)*.13,z=.24+b*.2,w=W[(a*3+b*5)%7];L.push(box(.285,.1+(2-b)*.13,.19,x,y-(2-b)*.065+.01,z,b%2?0xc99a62:0xb98a55));for(let q=0;q<11;q++){const u=q%4,v=Math.floor(q/4);L.push(box(.055,.034,.03,x-.1+u*.066+(v%2)*.02,y+.075+(v===1?.035:.008)+(q%3)*.007,z-.055+v*.052,w[q%2]));}if(a%2===b%2)L.push(box(.08,.06,.004,x,y+.15,z+.09,0xfffbe8));}
    for(let i=0;i<10;i++){const x=-1.26+i*.28;L.push(cyl(.085,.085,.19,x,1.46,.16,[0xe05a4a,0xf0c23a,0x7ab85a,0xe88ab0,0x8a5a3a][i%5],10),cyl(.06,.06,.03,x,1.65,.16,0xd8b45a,10));for(let q=0;q<4;q++)L.push(box(.06,.22,.13,x-.1+q*.066,2.0,.16,W[(i+q)%7][q%2]));}L.push(box(2.7,.03,.3,0,1.44,.16,0xcfc8b8),box(2.7,.03,.3,0,1.87,.16,0xcfc8b8));
    for(let i=0;i<9;i++)L.push(box(.17,.27,.05,-1.24+i*.31,1.98-(i%2)*.05,1.02,W[(i*2+1)%7][0]),box(.13,.09,.055,-1.24+i*.31,1.99-(i%2)*.05,1.02,W[(i*2+1)%7][1]));L.push(box(2.8,.02,.02,0,2.13,1.02,0xb9bec1));
    for(const s of [-.92,.92]){L.push(cyl(.09,.11,.16,s,1.0,.92,0x7a3d78,12));for(let i=0;i<9;i++){const a=i*2.4,r=.02+i*.012;L.push(ball(.035,s+Math.cos(a)*r*1.3,1.24+(i%3)*.05,.92+Math.sin(a)*r*1.3,W[i%7][0]));}}
    for(let i=0;i<4;i++){const w=W[(i*2)%7];L.push(box(.46,.34,.34,-.95+i*.63,.17,1.06,0xb58a55));for(let q=0;q<10;q++)L.push(box(.07,.045,.045,-1.1+i*.63+(q%5)*.075,.36+(q%3)*.015,.98+Math.floor(q/5)*.12,w[q%2]));}}
  if(k==='home'){ // brooms, mops, buckets, basins, brushes, rope
    for(let i=0;i<5;i++)L.push(cyl(.013,.013,1.15,-1.25+i*.17,.45,1.0,0xc9a06a,7),cyl(.03,.11,.42,-1.25+i*.17,.05,1.0,[0xc9a55a,0xb8924a,0xd8b86a][i%3],9),cyl(.034,.034,.03,-1.25+i*.17,.42,1.0,0xb8312f,8));for(let i=0;i<3;i++)L.push(cyl(.17,.12,.27,-.2+i*.42,0,1.02,[0x2f7fc0,0xd23a28,0x3b9a5a][i],14),cyl(.165,.12,.27,-.2+i*.42,.09,1.02,[0x3b9a5a,0xd8a02e,0xd0487a][i],14),tint(new THREE.TorusGeometry(.15,.006,5,14,Math.PI).translate(-.2+i*.42,.36,1.02),0xd8dde0));
    L.push(cyl(.24,.17,.12,1.15,0,1.02,0xc9ced0,18),cyl(.24,.17,.12,1.15,.07,1.02,0x6fb0d8,18));shelf((x,y,z,i)=>i<9?L.push(cyl(.1,.075,.16,x,y,z,[0xc9ced0,0x2f7fc0,0xd8a02e,0xd23a28][i%4],12)):i<18?L.push(box(.17,.04,.06,x,y+.06,z,0xb08a55),box(.16,.05,.05,x,y+.025,z,[0xf0ece2,0x1d56a5,0x26282b][i%3])):L.push(tint(new THREE.TorusGeometry(.08,.025,6,14).translate(x,y+.105,z),[0xd8cba6,0x2f7fc0,0xe85a2a][i%3])));
    counter((x,y,z,i)=>L.push(i%2?box(.18,.03,.12,x,y+.015,z,G4[i%8]):cyl(.05,.05,.08,x,y,z,[0xf0f0ec,0xd8a02e,0x26282b][i%3],10)));}
  return merge(L);
}
function groundDisplay(k){
  const L=[box(2.6,.02,1.5,0,.015,.1,{tech:0x3f5a78,sneakers:0x7f8a92,oldtools:0x6b5a45,clothheap:0xc9b48a,radio:0x5a6b4a,toyheap:0x8a5a6a}[k])];let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
  if(k==='tech'){for(let i=0;i<3;i++){const x=-.95+i*.62;L.push(box(.52,.42,.4,x,.24,-.3,[0x2a2c2e,0x6b4a34,0x8a8d8f][i]),box(.38,.3,.02,x-.04,.26,-.09,0x4a6470),box(.05,.05,.02,x+.2,.33,-.09,0xc9ced0));}L.push(box(.4,.3,.36,.95,.17,-.3,0xf0f0ec),cyl(.12,.12,.02,.95,.12,-.11,0x9fb0ba,14));
    for(let i=0;i<5;i++){const x=-1.05+i*.5;L.push(...(i%2?[box(.07,.18,.07,x,.12,.35,0x2f7a5a),box(.08,.08,.24,x,.22,.4,0x2f7a5a),cyl(.012,.012,.1,x,.2,.53,0xb9bec1,6)]:[box(.13,.08,.24,x,.07,.4,0xd8dde0),box(.05,.05,.2,x,.15,.38,0x3f6fae)]));}for(let i=0;i<7;i++)L.push(box(.075,.012,.15,-1+i*.17,.035,.7,0x15171a),box(.062,.004,.12,-1+i*.17,.043,.7,0x4a6a8a));for(let i=0;i<4;i++)L.push(tint(new THREE.TorusGeometry(.09,.014,5,14).rotateX(Math.PI/2).translate(.5+i*.2,.04,.68),[0x222222,0xeeeeee,0xc23b2e,0x222222][i]));}
  if(k==='sneakers')for(let a=0;a<8;a++)for(let b=0;b<3;b++){const c=[0xf0f0ec,0x26282b,0xc23b2e,0x2f6fae,0x7fd05a,0xe8a03a,0xd85a9a,0x8a8f94][(a*3+b*5)%8];L.push(...shoe(-1.13+a*.32,.025,-.38+b*.44,c),...shoe(-1.0+a*.32,.025,-.38+b*.44,c));}
  if(k==='oldtools')for(let i=0;i<26;i++){const x=-1.1+(i%9)*.27,z=-.4+Math.floor(i/9)*.42;L.push(...[[box(.04,.04,.34,x,.05,z,0xa9793f),box(.14,.05,.05,x,.055,z+.16,0x55595c)],[box(.045,.02,.3,x,.04,z,0x8a8f92)],[box(.06,.05,.12,x,.05,z-.08,0xc23b2e),box(.02,.02,.2,x,.05,z+.08,0xb9bec1)],[tint(new THREE.TorusGeometry(.07,.018,5,12).rotateX(Math.PI/2).translate(x,.04,z),0x6b7074)]][i%4]);}
  if(k==='clothheap')for(let i=0;i<34;i++){const a=r()*6.28,q=Math.sqrt(r()),x=Math.cos(a)*q*1.05,z=.05+Math.sin(a)*q*.5;L.push(ball(.17,x,.05+(1-q)*.24,z,G4[Math.floor(r()*8)],1+r()*.5,.38,.8+r()*.4));}
  if(k==='radio'){for(let i=0;i<5;i++){const x=-1+i*.5;L.push(box(.4,.24,.13,x,.14,-.35,[0x2a2c2e,0x9a3a2f,0xc9ced0,0x4a3a2c,0x2f4f6f][i]),cyl(.07,.07,.01,x-.09,.09,-.275,0x111111,12),box(.14,.05,.012,x+.1,.2,-.28,0xe8d9a0),box(.012,.3,.012,x+.17,.35,-.35,0xc9ced0));}for(let i=0;i<20;i++)L.push(box(.11,.018,.07,-1.1+(i%10)*.24,.035,.1+Math.floor(i/10)*.2,G4[i%8]));for(let i=0;i<8;i++)L.push(box(.13,.02,.19,-1.05+i*.3,.035,.6,G4[(i*3)%8]));}
  if(k==='toyheap')for(let i=0;i<24;i++){const x=-1.1+(i%8)*.31,z=-.35+Math.floor(i/8)*.42,c=G4[(i*3)%8];L.push(...(i%3===0?[ball(.1,x,.12,z,c),ball(.065,x,.26,z,c),ball(.028,x-.05,.32,z,c),ball(.028,x+.05,.32,z,c)]:i%3===1?[box(.13,.06,.24,x,.07,z,c),box(.11,.05,.12,x,.125,z-.01,0x9fc0d0)]:[ball(.09,x,.11,z,c)]));}
  L.push(box(.42,.36,.34,0,.18,-1.05,0x9a7a50),box(.7,.4,.45,-1.0,.2,-1.0,0xb0905e));return merge(L);
}
export {shell,box,cyl,ball,std,display,SIGNS,SIGNC,G4};
export function tradePoints(E,fronts,ground){
  const inst=(g,mat,cap,colour)=>{const m=new THREE.InstancedMesh(g,mat,cap);m.count=0;m.frustumCulled=false;m.receiveShadow=true;if(colour)m.setColorAt(0,new THREE.Color(1,1,1));E.scene.add(m);return m;},mat=std({side:THREE.DoubleSide});
  const F=[box(3.0,1.5,.04,0,1.72,.03,0x4a4238),box(3.0,.9,.5,0,.45,.55,0xd8d2c2),box(3.08,.05,.62,0,.92,.55,0x9a9488),box(3.0,.5,.02,0,.55,.81,0xb9b2a0)];for(const s of [-1.52,1.52])F.push(box(.07,2.55,.07,s,1.27,.06,0xdfe0dc),box(.04,2.2,.04,s,1.1,1.5,0xb9bec1));
  const aw=[];for(let i=0;i<8;i++)aw.push(tint(new THREE.BoxGeometry(.395,.025,1.75).rotateX(.24).translate(-1.38+i*.395,2.42,.82),i%2?0xffffff:0xe8e8e8),box(.395,.2,.015,-1.38+i*.395,2.1,1.67,i%2?0xffffff:0xd8d8d8));
  const front=inst(merge(F),mat,150),awn=inst(merge(aw),std({side:THREE.DoubleSide}),150,true),goods=TRADE.map(k=>inst(display(k),mat,60)),heaps=GROUND.map(k=>inst(groundDisplay(k),mat,10));
  const c=document.createElement('canvas');c.width=1024;c.height=9*96;const g=c.getContext('2d');SIGNS.forEach((t,i)=>{const x=(i%2)*512,y=Math.floor(i/2)*96;g.fillStyle=SIGNC[i];g.fillRect(x,y,512,96);g.strokeStyle='#fff8';g.lineWidth=4;g.strokeRect(x+6,y+6,500,84);g.fillStyle='#fff';g.font='800 54px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x+256,y+51,470);});
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;const sm=new THREE.MeshStandardMaterial({map:tx,roughness:.6}),signs=TRADE.map((_,i)=>{const p=new THREE.PlaneGeometry(2.7,.5),u=p.attributes.uv,y=Math.floor(i/2);for(let j=0;j<4;j++)u.setXY(j,(i%2+u.getX(j))/2,1-(y+1-u.getY(j))/9);return inst(p.translate(0,2.86,.1),sm,60);});
  const place=([x,z,h,k],gr)=>{const y=E.groundAt(x,z)-.12;return {x,z,h,y,k,gr,m:new THREE.Matrix4().makeRotationY(Math.atan2(Math.sin(h),-Math.cos(h))).setPosition(x,y,z),buy:[x+Math.sin(h)*(gr?1.5:1.7),z-Math.cos(h)*(gr?1.5:1.7)],seat:[x-Math.sin(h)*1.05,z+Math.cos(h)*1.05]};};
  const A=fronts.map(q=>place(q,false)),B=ground.map(q=>place(q,true)),col=G4.map(h=>new THREE.Color(h)),lite=!!window.__touch;let last=0;
  for(const p of B)solidRing(E,p);
  return {fronts:A,ground:B,
    near(x,z){let b=null,d=1.9;for(const p of [...B,...A]){if(Math.abs(p.x-x)>4||Math.abs(p.z-z)>4)continue;const q=Math.hypot(p.buy[0]-x,p.buy[1]-z);if(q<d){d=q;b=p;}}return b;},
    update(t,cam){if(t-last<.4&&last)return;last=t;let n=0;const a=TRADE.map(()=>0),s=TRADE.map(()=>0),b=GROUND.map(()=>0),R=lite?70:120,V=[];
      for(const p of A){const d=(p.x-cam.x)**2+(p.z-cam.z)**2+(p.y-cam.y)**2;if(d<R*R)V.push([d,p]);}V.sort((u,v)=>u[0]-v[0]);
      V.forEach(([d,p],i)=>{if(n>=150)return;front.setMatrixAt(n,p.m);awn.setMatrixAt(n,p.m);awn.setColorAt(n,col[(p.k*3+(Math.round(p.x+p.z)&3))%8]);n++;if(d<(lite?22:42)**2&&a[p.k]<60)goods[p.k].setMatrixAt(a[p.k]++,p.m);if(d<75*75&&s[p.k]<60)signs[p.k].setMatrixAt(s[p.k]++,p.m);});
      for(const p of B)if((p.x-cam.x)**2+(p.z-cam.z)**2<80*80&&b[p.k]<10)heaps[p.k].setMatrixAt(b[p.k]++,p.m);
      const set=(m,k)=>{m.count=k;m.visible=k>0;if(k){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}};set(front,n);set(awn,n);goods.forEach((m,i)=>set(m,a[i]));signs.forEach((m,i)=>set(m,s[i]));heaps.forEach((m,i)=>set(m,b[i]));}};
}
function solidRing(E,p){const s=Math.sin(p.h),c=-Math.cos(p.h),P=[[-1.3,.7],[1.3,.7],[1.3,-.6],[-1.3,-.6]].map(([u,v])=>[p.x+s*v-c*u,p.z+c*v+s*u]);P.forEach((a,i)=>{const b=P[(i+1)%4];E.dynamicWalls.push([a[0],a[1],b[0],b[1],p.y+.75]);});}
// Trodden asphalt between the rows, following the ground; no grass grows there.
export function paveMarkets(E,rects){
  (E.paved||=[]).push(...rects);const P=[],C=[],c=new THREE.Color(0x8b8780);
  for(const [x0,z0,x1,z1] of rects)for(let x=x0;x<x1-.01;x+=4)for(let z=z0;z<z1-.01;z+=4){const a=Math.min(x+4,x1),b=Math.min(z+4,z1),y=(u,v)=>E.groundAt(u,v)-.12+.035,q=[[x,z],[x,b],[a,b],[x,z],[a,b],[a,z]];for(const [u,v] of q){P.push(u,y(u,v),v);C.push(c.r,c.g,c.b);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C.map(v=>Math.pow(v,1/2.2)),3));const m=new THREE.Mesh(g,E.districtMaterial(2));m.receiveShadow=true;m.frustumCulled=false;E.scene.add(m);
}
