// Cafes, bars and pizzerias: the little square of Ілдіка with «Fontan», terraces with tables, umbrellas and guests,
// clipped trees, thujas in tubs, blue spruces, hedges, and a menu at every door. Positions follow the street photographs.
import * as THREE from 'three';
import {tint,merge,looks,POSE} from './people.js?v=42c4f4de';
import {T} from './texts.js?v=42c4f4de';
import {UMB,UW} from './square.js?v=42c4f4de';
const box=(w,h,d,x,y,z,c)=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c),cyl=(a,b,h,x,y,z,c,s=12)=>tint(new THREE.CylinderGeometry(a,b,h,s).translate(x,y+h/2,z),c),ball=(r,x,y,z,c,n=10)=>tint(new THREE.SphereGeometry(r,n,n-3).translate(x,y,z),c);
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d),IRON=0x1f2225,STONE=0xd8c294;
const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
export function createCafes(E,{people,rnd}){
  const y0=(x,z)=>E.groundAt(x,z)-.12,std=o=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,side:THREE.DoubleSide,...o}),wall=(a,b,c,d,top)=>E.dynamicWalls.push([a,b,c,d,top]),guests=[],doors=[];
  const block=(x,z,r,top)=>{wall(x-r,z-r,x+r,z+r,top);wall(x+r,z-r,x-r,z+r,top);};
  const tree=(x,z,h,r,kind,dy=0)=>E.forest.add(x,y0(x,z)+dy,z,h,r,kind);
  // ---------- furniture; every terrace is one mesh
  const chair=(x,y,z,h,c,rattan)=>{const M=new THREE.Matrix4().makeRotationY(Math.PI-h).setPosition(x,y,z),q=rattan?[box(.52,.1,.5,0,.4,0,c),box(.52,.5,.07,0,.68,-.24,c),box(.07,.26,.48,-.25,.54,0,c),box(.07,.26,.48,.25,.54,0,c),box(.4,.05,.4,0,.47,.01,0xd9d2c2)]:[box(.44,.04,.42,0,.45,0,c),box(.44,.42,.035,0,.76,-.21,c)];
    for(const s of [-.2,.2])for(const u of [-.19,.19])q.push(box(.035,.45,.035,s,.22,u,rattan?c:0x2b2b2d));return merge(q).applyMatrix4(M);};
  const table=(x,y,z,c,round)=>[round?cyl(.44,.44,.035,x,y+.72,z,c,20):box(.84,.04,.84,x,y+.74,z,c),cyl(.035,.035,.72,x,y,z,0x2b2b2d,8),cyl(.24,.28,.04,x,y,z,0x2b2b2d,14)];
  const parasol=(x,y,z,w,c,b)=>{const L=[cyl(.035,.035,2.75,x,y,z,0x6a4a34,8),box(.6,.09,.6,x,y+.045,z,0x8b8984)],P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,y+2.28,z+j*w/2]),top=[x,y+2.95,z];
    for(let k=0;k<4;k++){const A=P[k],B=P[(k+1)%4],lo=v=>[v[0],v[1]-.2,v[2]],m=[(A[0]+B[0])/2,A[1]-.05,(A[2]+B[2])/2],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...top,...B,...m,...top,...m,...A,...A,...m,...lo(m),...A,...lo(m),...lo(A),...m,...B,...lo(B),...m,...lo(B),...lo(m)],3));g.computeVertexNormals();L.push(tint(g,k%2?c:b??c));
      L.push(tint(new THREE.CylinderGeometry(.012,.012,Math.hypot(w/2,w/2,.67),5).rotateZ(Math.PI/2-.0).applyMatrix4(new THREE.Matrix4().makeRotationZ(-Math.atan2(.67,w*.707))).rotateY(-(k*Math.PI/2-Math.PI*.75)).translate((A[0]+x)/2,(A[1]+top[1])/2-.03,(A[2]+z)/2),0x6a4a34));}
    return L;};
  const tub=(x,z,r,h,c)=>{const y=y0(x,z),q=[cyl(r,r*.82,h,x,y+.02,z,c,16)];for(let k=0;k<12;k++){const a=k/12*6.283;q.push(box(.012,h*.96,.012,x+Math.cos(a)*r*.93,y+h/2,z+Math.sin(a)*r*.93,0x3a2014));}return q;};
  const board=(x,z,h,title)=>{const y=y0(x,z)+.02,g=new THREE.Group(),map=paint(256,384,(g,w,H)=>{g.fillStyle='#22201e';g.fillRect(0,0,w,H);g.strokeStyle='#8a5a34';g.lineWidth=16;g.strokeRect(0,0,w,H);g.textAlign='center';g.fillStyle='#f3e2b0';g.font='italic 700 38px Georgia,serif';let f=38;while(g.measureText(title.n).width>210)g.font=`italic 700 ${--f}px Georgia,serif`;g.fillText(title.n,w/2,66);g.font='600 23px "Segoe Print","Comic Sans MS",cursive';title.m.slice(0,5).forEach(([n,c],i)=>{g.fillStyle=['#f6f2e6','#f7d774','#f2b6a0','#cfe6b8','#f6f2e6'][i];g.textAlign='left';g.fillText(n.slice(0,12),24,122+i*48);g.textAlign='right';g.fillText(c,w-24,122+i*48);});});
    for(const s of [0,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.62,.95),new THREE.MeshStandardMaterial({map,roughness:.8,side:THREE.DoubleSide}));m.position.set(0,.5,s?-.17:.17);m.rotation.set(s?.16:-.16,s?Math.PI:0,0,'YXZ');m.castShadow=true;g.add(m);}
    g.position.set(x,y,z);g.rotation.y=Math.PI-h;E.scene.add(g);block(x,z,.25,y+1);};
  const guest=(x,y,z,h,i,key)=>{const k=['woman','man','girl','boy','grandpa'][i%5],L=looks[k](rnd(key+i));const sip=i%3!==1;if(sip)L.cola=[0xf2ead8,0x5a2a14,0xd9a13b][i%3];const p=people.add(L,x,y,z,h);Object.assign(p,{kind:k,name:T.names[k]||T.cafeUi.guest,own:1,sit:true,sip});guests.push(p);};
  const meshes=[],flush=(L,x,z)=>{const m=new THREE.Mesh(merge(L),std());m.castShadow=m.receiveShadow=true;E.scene.add(m);meshes.push({m,x,z});};
  function terrace(key,spots,{wood=0x3a2a22,chairs=0x33241d,rattan=1,cover=[],w=3.1,cloth=0xf4f1ea,edge,round=0,full=.55,up=0}){
    const L=[];spots.forEach(([x,z,n=4],i)=>{const y=y0(x,z)+.13+up;L.push(...table(x,y,z,wood,round));block(x,z,.42,y+.8);
      L.push(cyl(.045,.032,.1,x+.2,y+.76,z+.12,0xf5f1e6,10),cyl(.075,.07,.012,x+.2,y+.76,z+.12,0xf5f1e6,12),cyl(.03,.026,.2,x-.18,y+.76,z-.16,[0x7a2140,0xd9a13b,0xc9452a][i%3],8),cyl(.13,.12,.015,x-.12,y+.76,z+.2,0xf5f1e6,16),cyl(.1,.1,.018,x-.12,y+.775,z+.2,[0xd9a13b,0xb5502c,0x7a5a2c][i%3],14),box(.09,.1,.09,x+.02,y+.81,z-.02,0x4a2c20));
      for(let k=0;k<n;k++){const a=k/n*6.2832+(n===4?0:.5),X=x+Math.cos(a)*.86,Z=z+Math.sin(a)*.86,h=Math.atan2(x-X,-(z-Z));L.push(chair(X,y,Z,h,chairs,rattan));if(Math.abs(Math.sin(X*12.9+Z*78.2)*43758)%1<full*(window.__touch?.55:1))guest(X,y,Z,h,i*4+k,key);}});
    for(const [x,z] of cover)L.push(...parasol(x,y0(x,z)+.13,z,w,cloth,edge));
    if(L.length)flush(L,spots[0]?.[0]??cover[0][0],spots[0]?.[1]??cover[0][1]);}
  const shrub=(x,z,h,r)=>tree(x,z,h,r,10),hedge=(x,z,X,Z,h=1.05)=>{const l=dist(x,z,X,Z),n=Math.max(1,Math.round(l/.62));for(let i=0;i<=n;i++)shrub(x+(X-x)*i/n,z+(Z-z)*i/n,h*(.94+.12*Math.abs(Math.sin(i*7.3))),.52);wall(x,z,X,Z,y0(x,z)+h);};
  const thuja=(x,z,h=2.3,pot=1)=>{if(pot)props.push(...tub(x,z,.36,.52,0xa8522c));tree(x,z,h,.42,7,pot?.4:0);block(x,z,.34,y0(x,z)+1);};
  let props=[];
  // ---------- the square of Ілдіка
  {
    const F=E.assets.game.places.ildika,X0=-338.9,X1=-303.6,Z0=-72.6,Z1=-27.2,gx0=-332.6,gx1=-306.6,gz0=-70.6,gz1=-29,R=6.3,hw=1.75,[cx,cz]=F;
    const pos=[],col=[],ix=[];const quad=(a,b,c,d,k)=>{const n=pos.length/3;for(const p of [a,b,c,d]){pos.push(...p);col.push(...k,255);}ix.push(n,n+1,n+2,n,n+2,n+3);};
    const y=y0(cx,cz),pv=y+.135,gr=y+.175,kb=y+.215;const N=9,M=11;for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=X0+(X1-X0)*i/N,b=X0+(X1-X0)*(i+1)/N,c=Z0+(Z1-Z0)*j/M,d=Z0+(Z1-Z0)*(j+1)/M;quad([a,pv,d],[b,pv,d],[b,pv,c],[a,pv,c],[178,172,162]);}
    for(const [a,b,c,d] of [[X0,Z1,X1,Z1],[X1,Z1,X1,Z0],[X1,Z0,X0,Z0]])quad([a,y-.1,b],[c,y-.1,d],[c,pv,d],[a,pv,b],[196,190,180]);
    // four lawns between the paths, cut round at the fountain, with pale kerbs
    const isl=[];for(const sx of [-1,1])for(const sz of [-1,1]){
      const ox=sx<0?gx0:gx1,oz=sz<0?gz0:gz1,a0=Math.asin(hw/R),a1=Math.PI/2-a0,P=[];for(let k=0;k<=10;k++){const a=a0+(a1-a0)*k/10;P.push([cx+sx*Math.cos(a)*R,cz+sz*Math.sin(a)*R]);}
      const arc=(ax,az,r,s)=>{for(let k=1;k<=5;k++){const q=s+k/5*Math.PI/2;P.push([ax+Math.cos(q)*r,az+Math.sin(q)*r]);}};
      // along the north–south path outwards, the outer corner, and back along the east–west path
      const r=1.6,ix0=cx+sx*hw,iz0=cz+sz*hw;P.push([ix0,oz-sz*r*.6],[ix0+sx*r*.6,oz],[ox-sx*r,oz]);for(let k=1;k<5;k++){const q=k/5*Math.PI/2;P.push([ox-sx*r+sx*Math.sin(q)*r,oz-sz*r+sz*Math.cos(q)*r]);}P.push([ox,oz-sz*r],[ox,iz0+sz*r*.6],[ox-sx*r*.6,iz0]);isl.push(P);
      const V=P.map(p=>new THREE.Vector2(p[0],p[1])),area=THREE.ShapeUtils.area(V);if(area>0){V.reverse();P.reverse();}const n=pos.length/3;for(const v of V){pos.push(v.x,gr,v.y);col.push(140,150,92,255);}for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(V,[]))ix.push(n+a,n+b,n+c);
      P.forEach((a,i)=>{const b=P[(i+1)%P.length],l=dist(...a,...b)||1,nx=(b[1]-a[1])/l*.07,nz=-(b[0]-a[0])/l*.07;for(const s of [1,-1]){const A=[a[0]+nx*s,0,a[1]+nz*s],B=[b[0]+nx*s,0,b[1]+nz*s],h=(p,q)=>[p[0],q,p[2]];if(s>0){const C=[a[0]-nx,0,a[1]-nz],D=[b[0]-nx,0,b[1]-nz];quadUp(h(A,kb),h(B,kb),h(D,kb),h(C,kb));}side(h(A,pv-.02),h(B,pv-.02),h(B,kb),h(A,kb));}});
    }
    function quadUp(a,b,c,d){const up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0;up?quad(a,b,c,d,[204,198,186]):quad(d,c,b,a,[204,198,186]);}
    function side(a,b,c,d){quad(a,b,c,d,[190,184,172]);quad(d,c,b,a,[190,184,172]);}
    const geo=(sel)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Uint8BufferAttribute(col,4,true));g.setIndex(ix.filter((_,i)=>sel(Math.floor(i/3)*3)));return g;},green=i=>col[ix[i]*4]===140;
    for(const [s,k] of [[i=>!green(i),3],[green,5]]){const m=new THREE.Mesh(geo(s),E.districtMaterial(k));m.receiveShadow=true;E.scene.add(m);}
    const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[d,e]=P[j];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c;}return c;};
    (E.paved=E.paved||[]).push([X0,Z0,X1,Z1]);E.lawn=(x,z)=>x>gx0&&x<gx1&&z>gz0&&z<gz1&&isl.some(P=>inside(P,x,z)&&inside(P,x+.2,z)&&inside(P,x-.2,z)&&inside(P,x,z+.2)&&inside(P,x,z-.2))?gr:0;
    // green things as they stand on the photographs
    tree(-326.6,-66.4,11.5,4.3,0);tree(-313.4,-67.2,10.5,2.7,0);tree(-309.3,-60.4,10,2.6,0);tree(-314.6,-33.4,9.5,2.9,0);
    for(const [x,z] of [[-309.4,-37.4],[-329.6,-30.8]])tree(x,z,6.6,2.2,1);
    for(const [x,z] of [[-318.2,-36.6],[-331,-41.2],[-316.6,-60.6],[-310.8,-53.6]])tree(x,z,4.3,1.25,9);
    for(const [x,z] of [[-331.2,-57.4],[-331,-44.6]])tree(x,z,4.3,1.15,1);
    for(const [x,z,h] of [[-329.4,-37.2,2.3],[-327.6,-59.8,2.6],[-330.6,-63.4,2.2],[-318.6,-30.9,2.4],[-313.2,-43.8,2.1],[-315,-64,2.5],[-310.4,-41.6,1.9]])tree(x,z,h,h*.42,8);
    for(const [x,z,h] of [[-311.6,-49.8+4.6,2.6],[-329,-54.4,3.4],[-331.4,-60.6,2.9]])tree(x,z,h,h*.45,4);
    for(const [x,z] of [[-327,-31.6],[-321,-31.6],[-328.8,-44.8],[-319.2,-56.8],[-327.4,-69.4],[-320.6,-69.4],[-308.2,-45.6],[-308.2,-52.6],[-308.4,-31.2],[-331.4,-34],[-313.4,-55.2]])thuja(x,z,2.2+Math.abs(Math.sin(x*3))*.5);
    hedge(-307.5,-31.6,-307.5,-41.4);hedge(-307.5,-56.4,-307.5,-62.6);hedge(-307.5,-65.4,-307.5,-69.2);hedge(-317.4,-70,-311,-70);
    // lamps on stone posts, brown benches with iron legs, ribbed concrete bins
    const L=[],globes=[];for(const [x,z] of [[-326.5,-40.6],[-321.5,-40.6],[-326.5,-33.4],[-321.5,-33.4],[-326.5,-57.6],[-321.5,-57.6],[-326.5,-65],[-321.5,-65],[-314.6,-51.6],[-314.6,-46.4],[-308,-51.7],[-332,-46.6]]){const b=y0(x,z)+.12;L.push(box(.52,.2,.52,x,b+.1,z,STONE),tint(new THREE.CylinderGeometry(.17,.26,1.15,8).translate(x,b+.75,z),STONE),box(.46,.12,.46,x,b+1.38,z,STONE),cyl(.045,.055,2.35,x,b+1.42,z,IRON,8),cyl(.12,.05,.12,x,b+3.72,z,IRON,10),cyl(.02,.16,.1,x,b+4.14,z,IRON,10));globes.push([x,b+3.98,z]);block(x,z,.26,b+3);}
    for(const [i,[x,z,h]] of [[-327.1,-37,1.5708],[-320.9,-37,-1.5708],[-327.1,-61.2,1.5708],[-320.9,-61.2,-1.5708],[-317.6,-45.9,0],[-311.4,-46.4,0],[-317.6,-52.1,Math.PI],[-311.4,-51.7,Math.PI],[-306,-43.8,1.5708],[-306,-54.4,1.5708],[-306,-64,1.5708]].entries()){
      const b=y0(x,z)+.17,S=[];for(let i=0;i<4;i++)S.push(box(1.75,.04,.1,0,.45,-.18+i*.12,0x7d4a2c));for(let i=0;i<3;i++)S.push(tint(new THREE.BoxGeometry(1.75,.09,.035).rotateX(.18).translate(0,.62+i*.13,-.27-i*.025),0x7d4a2c));for(const s of [-.72,.72])S.push(box(.05,.44,.46,s,.22,0,IRON),box(.05,.05,.52,s,.66,-.02,IRON),box(.05,.55,.05,s,.72,-.3,IRON));L.push(merge(S).applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI-h).setPosition(x,b,z)));
      const tx=Math.cos(h),tz=Math.sin(h);wall(x-tx*.9,z-tz*.9,x+tx*.9,z+tz*.9,b+.8);const X=x+tx*1.35,Z=z+tz*1.35;L.push(cyl(.24,.2,.66,X,b-.03,Z,0xb9b3a6,16),cyl(.2,.2,.02,X,b+.62,Z,0x3a3834,14));for(let k=0;k<14;k++){const a=k/14*6.283;L.push(box(.03,.62,.03,X+Math.cos(a)*.225,b+.3,Z+Math.sin(a)*.225,0xa39d90));}block(X,Z,.22,b+.7);
      if(i%3===0)for(const u of [-.45,.42])guest(x+tx*u+Math.sin(h)*.02,b-.01,z+tz*u-Math.cos(h)*.02,h,i*2+(u>0?1:0),'ild');}
    flush(L,cx,cz);const gl=new THREE.InstancedMesh(new THREE.SphereGeometry(.21,14,10),new THREE.MeshStandardMaterial({color:0xfdfaf0,roughness:.25,emissive:0xfff0cc,emissiveIntensity:.3}),globes.length),G=new THREE.Matrix4();globes.forEach((p,i)=>gl.setMatrixAt(i,G.makeTranslation(...p)));E.scene.add(gl);
    // «Fontan» and the sushi bar next to it share one long terrace
    terrace('fo',[[-337.3,-48.2],[-334.8,-49.2],[-337.2,-54.9],[-334.7,-54.4]],{cover:[[-336,-48.8],[-336,-54.7]],w:3.5,full:.7});
    terrace('su',[[-337.2,-58.4],[-334.8,-59.4],[-337.2,-63.2],[-334.8,-64]],{cover:[[-336,-59],[-336,-63.7]],w:3.5,chairs:0x4a3a30,full:.55});
    for(const z of [-50.2,-53.2])thuja(-338.4,z,1.5);
  }
  // ---------- Bonna Pizza: a wavy lattice fence, box trees in brick troughs, beige chairs
  {
    const pos=[],col=[];for(const [a,b,c,d] of [[-957.6,-61,-950.4,-42.6],[-962.6,-61,-957.6,-55.9]])for(let i=0;i<4;i++)for(let j=0;j<6;j++){const X=[a+(c-a)*i/4,a+(c-a)*(i+1)/4],Z=[b+(d-b)*j/6,b+(d-b)*(j+1)/6],V=(x,z)=>pos.push(x,y0(x,z)+.13,z);V(X[0],Z[1]);V(X[1],Z[1]);V(X[1],Z[0]);V(X[0],Z[1]);V(X[1],Z[0]);V(X[0],Z[0]);for(let k=0;k<6;k++)col.push(182,176,166,255);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Uint8BufferAttribute(col,4,true));const pm=new THREE.Mesh(g,E.districtMaterial(3));pm.receiveShadow=true;E.scene.add(pm);E.paved.push([-957.6,-61,-950.4,-42.6],[-962.6,-61,-957.6,-55.9]);
    const x=-950.7,L=[];for(let k=0;k<7;k++){const z0=-60.4+k*2.45,z1=z0+2.45,y=y0(x,z0);L.push(box(.05,1.05,.05,x,y+.5,z0,IRON));const top=z=>.72+.17*Math.sin((z-z0)/2.45*Math.PI),n=12;
      for(let i=0;i<n;i++){const a=z0+i*2.45/n,b=a+2.45/n;for(const s of [0,1]){const h0=.1,h1=top((a+b)/2),len=Math.hypot(h1-h0,.6),g=new THREE.BoxGeometry(.012,len,.014).rotateX((s?1:-1)*Math.atan2(.6,h1-h0)).translate(x,y+(h0+h1)/2+.06,Math.min(z1-.28,Math.max(z0+.28,a)));L.push(tint(g,IRON));}L.push(tint(new THREE.BoxGeometry(.03,.03,2.5/n).rotateX(-Math.atan2(top(b)-top(a),b-a)).translate(x,y+.08+(top(a)+top(b))/2,(a+b)/2),IRON));}
      L.push(box(.03,.03,2.45,x,y+.12,(z0+z1)/2,IRON));if(k%2){const X=x+.62,Z=z0+1.2,Y=y0(X,Z);for(let i=0;i<9;i++)L.push(box(.11,.24,.06,X-.36+i*.09,Y+.12,Z-.3,i%2?0x7a3a30:0x8a463a),box(.11,.24,.06,X-.36+i*.09,Y+.12,Z+.3,i%2?0x8a463a:0x7a3a30));L.push(box(.8,.2,.56,X,Y+.1,Z,0x4a3426));shrub(X,Z,.85,.34);}}
    L.push(box(.05,1.05,.05,x,y0(x,-43.2)+.5,-43.2,IRON));wall(x,-60.4,x,-43.2,y0(x,-50)+1);flush(L,x,-52);
    terrace('bo',[[-953,-47.4],[-952.9,-51],[-953,-54.6],[-953.2,-58.4],[-957.4,-58.8],[-960.8,-58.8]],{wood:0xb88a50,chairs:0xe2d6a8,rattan:0,cover:[[-954.6,-59.2],[-959.2,-58.9]],w:3.4,cloth:0xf2f0ea,edge:0xe6e4dc,full:.6});hedge(-951.4,-61.3,-962.5,-60.9,1.25);
  }
  // ---------- «Тиса»: red umbrellas on the pavement and dark chairs up on the platform (the house itself is in square.js)
  terrace('ti',[[-163.3,-7],[-161.1,-8.5],[-160.7,-10.4],[-158.4,-11.5],[-163.2,-10.6]],{wood:0x8a4a30,chairs:0xd2a868,rattan:0,cover:UMB,w:UW,cloth:0xb3181c,edge:0xc21f22,full:.6});
  terrace('tp',[[-187.4,-5.95,2],[-184.8,-5.9,2],[-180.9,-5.8,2],[-178.4,-5.7,2],[-174.6,-5.6,2],[-169,6.2,2],[-169.1,12.6,2]],{wood:0x2f2f2c,chairs:0x33402f,rattan:0,round:1,full:.5,up:1.02});
  // ---------- «Пузатий Шеф»: oak tables with blue-grey seats under the bulbs of the yard; «Salve» behind its house
  terrace('ps',[[205.4,-1471.4],[209,-1471],[205.2,-1466.4],[209.2,-1465.8],[205.4,-1461],[209.2,-1460.4]],{wood:0x9a6a40,chairs:0x3f4a5c,rattan:0,full:.6});
  // ---------- «Парус»: a long row of thujas by the road and white umbrellas by the glass
  for(let z=-2213;z<-2191.6;z+=1.35)thuja(-803.4,z,2.5+Math.abs(Math.sin(z*5))*.4,0);
  terrace('pa',[[-787.4,-2196.4],[-787.4,-2192.4],[-787.4,-2188.6],[-790.6,-2194.4],[-790.6,-2190.4]],{cover:[[-788.8,-2195.4],[-788.8,-2191.4],[-788.8,-2187.8]],w:3.2,full:.45});
  // ---------- «Square» behind the blue spruces, vulytsia side of площа Миру 7
  terrace('sq',[[205.6,-70.2],[206.4,-75.4],[207.4,-80.6]],{cover:[[205.8,-72.6],[207,-78]],w:3,cloth:0xefe2c4,chairs:0x5a4636,full:.6});terrace('sq2',[[201.8,-72.8,3]],{wood:0x7a4a2c,chairs:0xd2512c,cover:[[201.8,-72.8]],w:2.9,cloth:0xefe2c4});
  tree(201.4,-80.5,12,3.3,8);tree(206.2,-88.6,9.5,2.7,8);hedge(197.6,-77,197.6,-88,1.3);
  // ---------- «Фортуна»: red plastic tables on the platform
  terrace('ft',[[975.4,-181.2],[976.4,-176],[977.4,-170.8]],{wood:0xb0282c,chairs:0xb0282c,rattan:0,round:1,full:.35,up:.24});
  flush(props,-324,-49);props=[];
  // ---------- a menu at every door: the place is found by its sign
  const signs=E.assets.game.places.signs||[];
  for(const c of T.cafes){
    const q=c.at?[...c.at,0,1,0,0]:signs.find(s=>s[7]===c.sign||s[7].split('|')[0]===c.sign);if(!q)continue;const [x,z,nx,nz]=q,X=c.door?c.door[0]:x+nx*(c.d||1.5),Z=c.door?c.door[1]:z+nz*(c.d||1.5);doors.push({...c,x:X,z:Z,nx,nz});
    const tx=nz,tz=-nx,h=Math.atan2(nx,-nz),bx=X+tx*(c.b??1.5)+nx*.2,bz=Z+tz*(c.b??1.5)+nz*.2;if(E.surfaceAt(bx,bz)!=='road'&&E.surfaceAt(bx,bz)!=='house')board(bx,bz,h,c);
    if(c.pots!==0){const L=[];for(const s of [-1,1]){const px=X-nx*.75+tx*s*1.15,pz=Z-nz*.75+tz*s*1.15;if(E.surfaceAt(px,pz)==='road')continue;L.push(...tub(px,pz,.24,.4,0x5a3a2a));shrub(px,pz,1,.3);}if(L.length)flush(L,X,Z);}
    if(c.waiter){const k=c.waiter,p=people.add(looks[k](rnd('w'+c.n)),X-tx*.9,y0(X,Z)+.1,Z-tz*.9,h);Object.assign(p,{kind:k,name:T.cafeUi.waiter,own:1,stand:1});guests.push(p);}
  }
  let age=0;
  return {doors,
    near(x,z){let b=null,bd=2.3;for(const d of doors){const q=dist(x,z,d.x,d.z);if(q<bd){bd=q;b=d;}}return b;},
    update(dt,t,body){for(const p of guests){const d=dist(p.x,p.z,body.x,body.z);if(d>70)continue;p.pose=p.stand?POSE.talk(t,p.seed):p.sip?POSE.sitSip(t,p.seed):POSE.sit(t,p.seed);}
      if((age-=dt)<0){age=.5;const far=E.level==='eco'?130:240;for(const q of meshes)q.m.visible=dist(q.x,q.z,body.x,body.z)<far&&!E.room;}}};
}
