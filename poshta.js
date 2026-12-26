// Nova Poshta: branches with their own red front and parcel lockers, where the carrier's list has them (citytools/poshta.py -> game.json places.poshta).
import * as THREE from 'three';
import {tint,merge} from './people.js?v=42c4f4de';
const box=(w,h,d,x,y,z,c)=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c);
const RED='#da291c',canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
// the mark: four arrow heads around a bar
const mark=(q,x,y,s,ink)=>{q.save();q.translate(x,y);q.scale(s,s);q.fillStyle=ink;for(let i=0;i<4;i++){q.beginPath();q.moveTo(0,-1);q.lineTo(.42,-.58);q.lineTo(.2,-.58);q.lineTo(.2,-.3);q.lineTo(-.2,-.3);q.lineTo(-.2,-.58);q.lineTo(-.42,-.58);q.fill();q.rotate(Math.PI/2);}q.fillRect(-.42,-.1,.84,.2);q.restore();};
export function createPoshta(E,list,T){
  const lite=!!window.__touch,paint=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.1,side:THREE.DoubleSide}),glass=new THREE.MeshStandardMaterial({color:0x22343a,roughness:.08,metalness:.35,envMap:E.envTex,envMapIntensity:.9}),near=[],pins=[],far=[];
  const base=(x,z,nx,nz)=>new THREE.Matrix4().makeRotationY(Math.atan2(nx,nz)).setPosition(x,E.groundAt(x+nx*.8,z+nz*.8)-.12,z);
  const wall=(m,x0,z0,x1,z1,h)=>{const q=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([a,b])=>new THREE.Vector3(a,0,b).applyMatrix4(m));q.forEach((a,i)=>{const b=q[(i+1)%4];E.dynamicWalls.push([a.x,a.z,b.x,b.z,a.y+h]);});};
  const L=list.filter(q=>q[4]==='locker'),B=list.filter(q=>q[4]==='branch');
  // ---- lockers: a steel cabinet with twenty odd doors, the screen in the middle, a red roof
  const face=canvas(1024,900,(q,w,h)=>{q.fillStyle='#e9ebec';q.fillRect(0,0,w,h);q.fillStyle=RED;q.fillRect(0,0,w,118);mark(q,74,59,44,'#fff');q.fillStyle='#fff';q.font='800 62px Arial,sans-serif';q.textBaseline='middle';q.fillText('НОВА ПОШТА',142,62);q.font='600 40px Arial,sans-serif';q.textAlign='right';q.fillText('поштомат 24/7',990,62);
    const col=[0,1,2,4,5,6],cw=w/7,H=[70,70,110,70,150,70,110,132];for(const c of col){let y=118;H.forEach((_,i)=>{const k=H[(i+c*3)%H.length];q.fillStyle=(i+c)%5===0?'#dfe2e4':'#f4f5f6';q.fillRect(c*cw+4,y+4,cw-8,k-8);q.strokeStyle='#a4a9ad';q.lineWidth=3;q.strokeRect(c*cw+4,y+4,cw-8,k-8);q.fillStyle='#8d9296';q.fillRect(c*cw+cw-22,y+k/2-9,7,18);y+=k;});}
    const x=3*cw;q.fillStyle=RED;q.fillRect(x+3,122,cw-6,h-126);q.fillStyle='#14181b';q.fillRect(x+20,235,cw-40,150);q.fillStyle='#dff1fb';q.fillRect(x+28,243,cw-56,134);q.fillStyle=RED;q.font='800 21px Arial,sans-serif';q.textAlign='center';q.fillText('Скануй',x+cw/2,285);q.fillText('код',x+cw/2,312);q.fillStyle='#14181b';q.fillRect(x+44,420,cw-88,50);mark(q,x+cw/2,600,46,'#fff');q.fillStyle='rgba(60,60,60,.25)';q.fillRect(0,h-26,w,26);});
  const cab=merge([box(2.3,2.02,.6,0,1.06,.32,0xd5d8da),box(2.42,.09,.95,0,2.12,.45,0xda291c),box(2.34,.06,.64,0,.03,.32,0x6d7174)]),front=new THREE.PlaneGeometry(2.3,2.02).translate(0,1.06,.626);
  const im=(g,m)=>{const o=new THREE.InstancedMesh(g,m,Math.max(1,L.length));o.castShadow=o.receiveShadow=true;o.count=L.length;E.scene.add(o);return o;},A=im(cab,paint),F=im(front,new THREE.MeshStandardMaterial({map:face,roughness:.45}));F.castShadow=false;
  L.forEach((q,i)=>{const [x,z,nx,nz,,n]=q,m=base(x,z,nx,nz);A.setMatrixAt(i,m);F.setMatrixAt(i,m);wall(m,-1.15,0,1.15,.62,2.1);near.push({x:x+nx*1.5,z:z+nz*1.5,r:1.8,n:`Поштомат №${n}`,items:T.stores.locker});});
  for(const o of [A,F])o.computeBoundingSphere();
  // ---- branches
  for(const [x,z,nx,nz,,n,addr,e] of B){const G=new THREE.Group(),m=base(x,z,nx,nz);G.applyMatrix4(m);const g=[],w=[],top=Math.max(3.02,Math.min(3.45,e-.2)),bh=Math.min(.78,top-2.4),by=top-bh/2,R=0xda291c;
    g.push(box(3.6,bh,.16,0,by,.09,R),box(.09,top-bh,.1,-1.72,(top-bh)/2,.07,R),box(.09,top-bh,.1,1.72,(top-bh)/2,.07,R),box(.09,top-bh,.1,.42,(top-bh)/2,.07,0xf2f3f4),box(2.05,.5,.1,-.62,.25,.07,0xf2f3f4),box(1.22,.05,.1,1.06,2.2,.08,0xf2f3f4),box(.05,2.2,.1,1.06+.6,1.1,.09,0xf2f3f4),box(.05,1.1,.05,.62,1.15,.16,0x9aa0a4),box(1.5,.12,1.1,1.06,.05,.6,0x8b8984),box(3.6,.03,.6,0,.02,.35,0x9c9a94),
      box(.05,1.0,.05,1.86,.55,.7,0xb9bec2),box(.05,.05,1.1,1.86,1.03,.6,0xb9bec2),box(.42,.8,.36,-1.95,.42,.35,0x3c4043)); // step, rail, bin
    for(let i=0;i<5;i++)g.push(box([.34,.26,.4,.3,.24][i],[.26,.2,.3,.22,.18][i],.03,-1.4+i*.4,.62+[.13,.1,.15,.11,.09][i],.105,[0xb98a56,0xc89a62,0xa87a48,0xf2f2ee,0xb98a56][i])); // parcels behind the glass
    w.push(box(2.05,Math.max(.6,top-bh-.52),.03,-.62,.5+(top-bh-.5)/2,.07,0),box(1.15,2.15,.03,1.06,1.1,.09,0));
    const M=new THREE.Mesh(merge(g),paint);M.castShadow=M.receiveShadow=true;G.add(M,new THREE.Mesh(merge(w),glass));
    const s=new THREE.Mesh(new THREE.PlaneGeometry(3.5,bh-.06),new THREE.MeshStandardMaterial({roughness:.5,map:canvas(1024,Math.round(1024*(bh-.06)/3.5),(q,W,H)=>{q.fillStyle=RED;q.fillRect(0,0,W,H);mark(q,H*.55,H/2,H*.38,'#fff');q.fillStyle='#fff';q.textBaseline='middle';q.font=`800 ${H*.5}px Arial,sans-serif`;q.fillText('НОВА ПОШТА',H*1.1,H*.52,W*.62);q.font=`700 ${H*.3}px Arial,sans-serif`;q.textAlign='right';q.fillText('№'+n,W-22,H*.52);})}));s.position.set(0,by,.175);G.add(s);
    const p=new THREE.Mesh(new THREE.PlaneGeometry(.42,.56),new THREE.MeshStandardMaterial({roughness:.6,map:canvas(240,320,(q,W,H)=>{q.fillStyle='#fff';q.fillRect(0,0,W,H);q.fillStyle=RED;q.fillRect(0,0,W,70);q.fillStyle='#fff';q.textAlign='center';q.font='800 34px Arial,sans-serif';q.fillText('Відділення',W/2,46,220);q.fillStyle='#222';q.font='800 74px Arial,sans-serif';q.fillText('№'+n,W/2,160);q.font='600 24px Arial,sans-serif';q.fillText(addr.replace(/\(.*/,''),W/2,220,220);q.fillStyle=RED;q.font='700 25px Arial,sans-serif';q.fillText('ВІДЧИНЕНО',W/2,280);})}));p.position.set(1.06,1.5,.115);G.add(p);
    E.scene.add(G);G.updateMatrixWorld();far.push(G);near.push({x:x+nx*1.2+nz*1.06,z:z+nz*1.2-nx*1.06,r:2.1,n:`Нова пошта №${n}`,items:T.stores.branch});pins.push([x+nx*2,z+nz*2,n]);}
  let last=-1;
  return {near,pins,update(t,c){if(t-last<.6&&last>=0)return;last=t;for(const G of far)G.visible=Math.hypot(G.position.x-c.x,G.position.z-c.z)<(lite?170:320);}};
}
