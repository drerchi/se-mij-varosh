// The green square on вулиця Миру by «Гроно-Текс»: the playground after the town council's project (2019), cafe «Тиса» with its
// raised terrace after street photographs, and in the cherry alley the steel post with the tiny bronze of Béla Bartók (М. Колодко, 2017).
import * as THREE from 'three';
import {tint,merge,looks,POSE} from './people.js?v=42c4f4de';
import {along} from './life.js?v=42c4f4de';
const TAU=Math.PI*2,lite=!!window.__touch,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const box=(w,h,d,x,y,z,c)=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c),cyl=(a,b,h,x,y,z,c,s=12)=>tint(new THREE.CylinderGeometry(a,b,h,s).translate(x,y+h/2,z),c),ball=(r,x,y,z,c,n=10)=>tint(new THREE.SphereGeometry(r,n,n-3).translate(x,y,z),c);
const bar=(a,b,r,c,s=8)=>{const d=V(...b).sub(V(...a)),l=d.length();return tint(new THREE.CylinderGeometry(r,r,l,s).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())).translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),c);};
const tube=(pts,r,c,n=40,s=8)=>tint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,s),c);
const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
const seeded=s=>()=>(s=s*16807%2147483647)/2147483647,dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const inPoly=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c;};
const flat=(P,h)=>{const pos=[],uv=[],v=P.map(p=>new THREE.Vector2(...p));for(const t of THREE.ShapeUtils.triangulateShape(v,[])){const [a,b,c]=t.map(i=>P[i]),up=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])>0;for(const q of up?[a,b,c]:[a,c,b]){pos.push(q[0],h,q[1]);uv.push(q[0]/2,q[1]/2);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;};
const spline=(P,n)=>new THREE.CatmullRomCurve3(P.map(p=>V(p[0],0,p[1])),true,'centripetal').getSpacedPoints(n).slice(0,-1).map(p=>[p.x,p.z]);
// a closed outline moved inwards (d<0) or outwards
const offset=(P,d)=>{let A=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1];});const s=A>0?1:-1;return P.map((p,i)=>{const a=P[(i-1+P.length)%P.length],b=P[(i+1)%P.length],l=dist(...a,...b)||1;return [p[0]+(b[1]-a[1])/l*d*s,p[1]-(b[0]-a[0])/l*d*s];});};
const ribbon=(A,B,h)=>{const pos=[],n=A.length;for(let i=0;i<n;i++){const j=(i+1)%n,a=A[i],b=A[j],c=B[j],d=B[i],up=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])>0;for(const q of up?[a,b,c,a,c,d]:[a,c,b,a,d,c])pos.push(q[0],h,q[1]);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;};

export function createSquare(E,{people,cars,rnd,T}){
  const y0=(x,z)=>E.groundAt(x,z)-.12,wall=(a,b,c,d,top)=>E.dynamicWalls.push([a,b,c,d,top]),block=(x,z,r,top)=>{wall(x-r,z-r,x+r,z+r,top);wall(x+r,z-r,x-r,z+r,top);},std=o=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,side:THREE.DoubleSide,...o}),groups=[];
  const put=(g,m,o={})=>{const q=new THREE.Mesh(g,m);q.castShadow=o.cast!==false;q.receiveShadow=true;E.scene.add(q);groups.push(q);return q;};
  const C=[-140,6.7],y=y0(...C),lawnless=[],tree=(x,z,h,r,k,dy=0)=>E.forest.add(x,y0(x,z)+dy,z,h,r,k);(E.canopies||=[]);const step=f=>{E.canopies.push(f);(E.steps||=[]).push(f);};
  const at=(u,v)=>[C[0]+u,C[1]+v];

  // ---------- the round walk: grey slabs between two red bands ----------
  {
    const ring=(r0,r1,h,c)=>{const pos=[],col=[],N=96,p=(k,r)=>{const a=k/N*TAU;return [C[0]+Math.cos(a)*r,y+h,Math.max(-13.6,C[1]+Math.sin(a)*r)];};for(let k=0;k<N;k++){pos.push(...p(k,r0),...p(k+1,r1),...p(k,r1),...p(k,r0),...p(k+1,r0),...p(k+1,r1));for(let i=0;i<6;i++)col.push(...c,255);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Uint8BufferAttribute(col,4,true));put(g,E.districtMaterial(3),{cast:false});};
    ring(19,19.35,.118,[176,112,98]);ring(19.35,21.45,.115,[190,186,178]);ring(21.45,21.8,.118,[176,112,98]);
    const kerb=[];for(const r of [18.93,21.87])for(let k=0;k<96;k++){const a=(k+.5)/96*TAU,X=C[0]+Math.cos(a)*r,Z=C[1]+Math.sin(a)*r;if(Z>-13)kerb.push(tint(new THREE.BoxGeometry(r*TAU/96+.01,.2,.12).rotateY(-a-Math.PI/2).translate(X,y+.07,Z),0xb9b4aa));}put(merge(kerb),std(),{cast:false});
  }

  // ---------- rubber floor, white stripe, border of logs ----------
  const OUT=spline([[-15.6,1],[-14.4,4.6],[-10.6,6.8],[-5.4,5.9],[-1.6,8.4],[3.6,11.6],[9.8,10.6],[14.4,6.4],[15.8,.6],[14.2,-5],[8.4,-9.2],[1,-11.6],[-5.6,-13.4],[-9.6,-11.4],[-12.4,-6.6],[-14.6,-3]].map(p=>at(...p)),150);
  {
    const tex=paint(256,256,(g,w,h)=>{const r=seeded(9);g.fillStyle='#c8663a';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=['#d9774a','#b4552c','#e08a5e','#a64a26','#cf6f42'][Math.floor(r()*5)];g.fillRect(r()*w,r()*h,1.6,1.6);}});tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(1.4,1.4);
    const m=o=>new THREE.MeshStandardMaterial({roughness:.95,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,...o});put(flat(OUT,y+.125),m({map:tex}),{cast:false});
    put(ribbon(offset(OUT,-1.05),offset(OUT,-1.55),y+.137),m({color:0xe9e6de,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),{cast:false});
    const L=[],r=seeded(5),E0=offset(OUT,.22);let run=0;E0.forEach((p,i)=>{const q=E0[(i+1)%E0.length];run+=dist(...p,...q);if(run<.44)return;run=0;const u=p[0]-C[0],v=p[1]-C[1];if(dist(u,v,-11.6,-9)<1.7||dist(u,v,14.4,7.2)<1.7)return;const h=.26+r()*.2,R=.15+r()*.04;L.push(cyl(R,R*1.03,h,p[0],y+.04,p[1],[0xb99a70,0xa98a62,0xc4a67c][Math.floor(r()*3)],10),cyl(R*.86,R*.86,.012,p[0],y+.04+h,p[1],0xdcc49c,10));});put(merge(L),std({roughness:.9}));
    lawnless.push((x,z)=>inPoly(x,z,OUT));
  }

  // ---------- the playthings, in the colours of the project ----------
  const L=[],RED=0xc23a26,BLUE=0x2f8fc6,YEL=0xf0cf3e,GRN=0x3c8a4a,WOOD=0xb79a74,GREY=0xa9a294,ROPE=0x8a7a5c;
  const post=(x,z,h,c,r=.055)=>{L.push(cyl(r,r,h,x,y+.1,z,c,8));wall(x-.1,z,x+.1,z,y+1.6);};
  { // the big tower: red posts, blue wavy roof, yellow spiral slide, green ladder
    const [x,z]=at(.4,3.8),s=.95,D=1.55;for(const i of [-1,1])for(const j of [-1,1])post(x+i*s,z+j*s,3.1,RED,.065);L.push(box(2*s,.08,2*s,x,y+D,z,0x8a8f92));
    for(const [j,h] of [[-1,.55],[1,.55]]){L.push(box(2*s,.05,.05,x,y+D+.95,z+j*s,RED));for(let k=0;k<9;k++)L.push(box(.13,.82,.025,x-.8+k*.2,y+D+h-.03,z+j*s,k%2?YEL:BLUE));}
    const n=24;for(const q of [-1,1]){const g=new THREE.PlaneGeometry(2.7,1.5,n,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.055*Math.sin(p.getX(i)*13));g.rotateX(-Math.PI/2).rotateX(q*.72).translate(x,y+3.52,z+q*.56);L.push(tint(g,0x2b9fd6));}
    for(const q of [-1,1])L.push(bar([x-s,y+3.1,z+q*s],[x-s,y+3.98,z],.04,RED),bar([x+s,y+3.1,z+q*s],[x+s,y+3.98,z],.04,RED));
    // spiral slide: a trough swept along a helix
    const cx=x+s+1.25,cz=z+.15,N=lite?26:48,W=.36,P=[],I=[];for(let i=0;i<=N;i++){const t=i/N,a=Math.PI-t*TAU*1.12,h=D+.05-t*(D-.28),R=1.15;for(let k=0;k<=8;k++){const q=k/8*Math.PI,ro=R-Math.cos(q)*W;P.push(cx+Math.cos(a)*ro,y+h+.3-Math.sin(q)*.27,cz+Math.sin(a)*ro);}}for(let i=0;i<N;i++)for(let k=0;k<8;k++){const a=i*9+k,b=a+9;I.push(a,b,a+1,b,b+1,a+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();L.push(tint(g.toNonIndexed(),YEL));post(cx,cz,2.1,RED,.05);block(cx,cz,1,y+1.5);
    for(let k=0;k<6;k++)L.push(bar([x-s-.9+k*.17,y+.25+k*.25,z-.38],[x-s-.9+k*.17,y+.25+k*.25,z+.38],.028,GRN));for(const q of [-.4,.4])L.push(bar([x-s-1.05,y+.1,z+q],[x-s,y+D+.55,z+q],.035,GRN));
    // rope net and the yellow sail on its own posts
    for(const q of [-1,1])post(x-s-1.9,z+q*.8,2.3,RED);for(let k=0;k<6;k++)L.push(bar([x-s-1.9,y+.4+k*.33,z-.8],[x-s-1.9,y+.4+k*.33,z+.8],.012,ROPE,5),bar([x-s-1.9,y+.3,z-.7+k*.28],[x-s-1.9,y+2.2,z-.7+k*.28],.012,ROPE,5));{const v=new THREE.BufferGeometry();v.setAttribute('position',new THREE.Float32BufferAttribute([x-s-1.9,y+2.4,z-.8, x-s-1.9,y+2.4,z+.8, x-s-1.2,y+3,z],3));v.computeVertexNormals();L.push(tint(v,YEL));}L.push(bar([x-s,y+2.95,z],[x-s-1.2,y+3,z],.025,RED));
    step((X,Z)=>Math.abs(X-x)<s&&Math.abs(Z-z)<s?y+D+.04:-1e9);
  }
  { // the little wooden castle with a grey pyramid roof
    const [x,z]=at(8.6,5.6),s=.8,D=1.2;for(const i of [-1,1])for(const j of [-1,1])post(x+i*s,z+j*s,2.7,GREY,.075);L.push(box(1.7,.08,1.7,x,y+D,z,WOOD));for(const j of [-1,1])for(let k=0;k<8;k++){L.push(box(.16,k%3===1?.6:1,.03,x-.7+k*.2,y+D+(k%3===1?.3:.5),z+j*s,k%2?0xb8b0a0:0xc6beae));}
    L.push(tint(new THREE.ConeGeometry(1.5,.95,4).rotateY(Math.PI/4).translate(x,y+3.25,z),0x8fa3ab));
    for(let k=0;k<5;k++)L.push(box(.7,.05,.12,x,y+.28+k*.22,z+s+.9-k*.2,WOOD));for(const q of [-.36,.36])L.push(bar([x+q,y+.1,z+s+1],[x+q,y+D+.1,z+s],.035,GREY));
    L.push(tint(new THREE.BoxGeometry(2.6,.04,.52).rotateZ(-.47).translate(x+s+1.12,y+.68,z),0xcfd6d8));for(const q of [-.27,.27])L.push(tint(new THREE.BoxGeometry(2.6,.16,.04).rotateZ(-.47).translate(x+s+1.12,y+.74,z+q),BLUE));block(x+s+1.1,z,.4,y+.9);
    step((X,Z)=>Math.abs(X-x)<s&&Math.abs(Z-z)<s?y+D+.04:-1e9);
  }
  const swings=[];
  { // the row of frames on the street side: bars, a climbing wall, rings, swings
    const a=at(2.4,-8.7),b=at(12.6,-4.7),l=dist(...a,...b),p=t=>[a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l],nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;
    for(const [t,c] of [[0,RED],[1.7,RED],[3.4,RED],[4.8,RED],[6.4,RED]])post(...p(t),2.35,c);for(const [t,u] of [[0,1.7],[3.4,4.8],[4.8,6.4]]){const A=p(t),B=p(u);L.push(bar([A[0],y+2.4,A[1]],[B[0],y+2.4,B[1]],.035,RED));if(t!==4.8)L.push(bar([A[0],y+1.2,A[1]],[B[0],y+1.2,B[1]],.03,RED));}
    const A=p(1.7),B=p(3.4);for(const s of [-.3,.3])L.push(bar([A[0]+nx*s,y+2.4,A[1]+nz*s],[B[0]+nx*s,y+2.4,B[1]+nz*s],.03,YEL));for(let k=0;k<=5;k++){const q=p(1.7+k*.34);L.push(bar([q[0]-nx*.3,y+2.4,q[1]-nz*.3],[q[0]+nx*.3,y+2.4,q[1]+nz*.3],.02,YEL));}
    const M=p(5.6),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);L.push(tint(new THREE.BoxGeometry(1.35,1.9,.06).rotateY(ry).translate(M[0],y+1.25,M[1]),YEL));const r=seeded(3);for(let k=0;k<11;k++){const t=5.05+r()*1.1,h=.5+r()*1.55,q=p(t);for(const s of [-1,1])L.push(ball(.07,q[0]+nx*s*.05,y+h,q[1]+nz*s*.05,[RED,BLUE,GRN][k%3],6));}
    const S0=p(7.6),S1=p(10.9);for(const q of [S0,S1])for(const s of [-1,1])L.push(bar([q[0]+nx*s*.85,y+.1,q[1]+nz*s*.85],[q[0],y+2.45,q[1]],.045,BLUE));L.push(bar([S0[0],y+2.45,S0[1]],[S1[0],y+2.45,S1[1]],.05,BLUE));wall(S0[0]-nx*.8,S0[1]-nz*.8,S0[0]+nx*.8,S0[1]+nz*.8,y+1.8);wall(S1[0]-nx*.8,S1[1]-nz*.8,S1[0]+nx*.8,S1[1]+nz*.8,y+1.8);
    for(const t of [8.5,10])swings.push({x:p(t)[0],z:p(t)[1],nx,nz,h:Math.atan2(nx,-nz),ph:t*1.7});
    for(const [u,v] of [[1.6,-7.4],[.4,-6.9]]){const q=at(u,v);L.push(tint(new THREE.BoxGeometry(.4,1,.05).rotateX(-.3).translate(q[0],y+.6,q[1]),YEL));}
  }
  // springs: two wooden seesaws and two riders; two poles with rings; the little red dumb-bells by the stripe
  const spring=(x,z,h)=>{const P=[];for(let i=0;i<=40;i++){const a=i/40*TAU*5;P.push([x+Math.cos(a)*.1,y+.13+i/40*h,z+Math.sin(a)*.1]);}L.push(tube(P,.014,0x33363a,lite?40:90,5));};
  for(const [u,v,a] of [[-3.4,-4.2,.35],[-2.2,-2.4,.2]]){const [x,z]=at(u,v);spring(x,z,.42);L.push(tint(new THREE.BoxGeometry(2.5,.07,.26).rotateZ(.05).rotateY(a).translate(x,y+.6,z),WOOD));for(const s of [-1,1]){const X=x+Math.cos(a)*s*.85,Z=z-Math.sin(a)*s*.85;L.push(cyl(.02,.02,.32,X,y+.6,Z,RED,6),bar([X-.16*Math.sin(a),y+.92,Z-.16*Math.cos(a)],[X+.16*Math.sin(a),y+.92,Z+.16*Math.cos(a)],.02,RED,6));}block(x,z,.5,y+.7);}
  for(const [u,v,c] of [[-5,2,RED],[-3.9,2.6,BLUE]]){const [x,z]=at(u,v);spring(x,z,.35);L.push(box(.5,.06,.24,x,y+.52,z,WOOD),tint(new THREE.CylinderGeometry(.24,.24,.05,18).rotateX(Math.PI/2).translate(x+.24,y+.78,z),c),tint(new THREE.CylinderGeometry(.16,.16,.05,18).rotateX(Math.PI/2).translate(x-.26,y+.7,z),c));}
  for(const [u,v] of [[5.4,-2.6],[6.4,-3.2]]){const [x,z]=at(u,v);post(x,z,1.9,WOOD,.05);L.push(tint(new THREE.TorusGeometry(.2,.02,6,18).translate(x,y+2.15,z),RED));}
  for(let k=0;k<6;k++){const a=-.05+k*.075,X=C[0]+Math.cos(a)*14.4,Z=C[1]+Math.sin(a)*14.4;L.push(ball(.11,X,y+.42,Z,RED,8),cyl(.025,.025,.35,X,y+.1,Z,RED,6));}
  { // a hill of grass to roll down
    const [x,z]=at(10.4,-.8),a=3.1,b=2.5,H=.75,hill=(X,Z)=>{const q=((X-x)/a)**2+((Z-z)/b)**2;return q<1?H*(1-q)**1.2:-1;},P=[],K=[];const N=26,R=9;for(let i=0;i<R;i++)for(let k=0;k<N;k++){const p=(k,i)=>{const t=k/N*TAU,X=x+Math.cos(t)*a*i/R,Z=z+Math.sin(t)*b*i/R;return [X,y+.12+Math.max(0,hill(X,Z)),Z];};for(const q of [p(k,i),p(k+1,i+1),p(k,i+1),p(k,i),p(k+1,i),p(k+1,i+1)]){P.push(...q);K.push(116,140,66,255);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Uint8BufferAttribute(K,4,true));put(g,E.districtMaterial(5),{cast:false});step((X,Z)=>{const h=hill(X,Z);return h>.02?y+.12+h:-1e9;});
  }
  { // two old trees with round wooden decks, a rope bridge between them and a blue slide
    const deck=(u,v,R,h,gate)=>{const [x,z]=at(u,v),n=lite?10:16;for(let k=0;k<n;k++){const a=(k+.5)/n*TAU,w=TAU/n*(R+.55)*.94;L.push(tint(new THREE.BoxGeometry(w*.8,.06,R-.55).rotateY(-a-Math.PI/2).translate(x+Math.cos(a)*(R+.55)/2,y+h,z+Math.sin(a)*(R+.55)/2),k%2?WOOD:0xa98c66));const b=k/n*TAU,X=x+Math.cos(b)*R,Z=z+Math.sin(b)*R;L.push(cyl(.055,.055,h+.95,X,y,Z,GREY,7));const e=(k+1)/n*TAU,X1=x+Math.cos(e)*R,Z1=z+Math.sin(e)*R;
      if(!gate.some(g=>Math.abs(Math.atan2(Math.sin(a-g),Math.cos(a-g)))<.36)){for(const q of [.35,.62,.9])L.push(bar([X,y+h+q,Z],[X1,y+h+q,Z1],.018,ROPE,5));wall(X,Z,X1,Z1,y+h+1);}}
      step((X,Z)=>dist(X,Z,x,z)<R?y+h+.03:-1e9);return [x,z,R,h];};
    const A=deck(-10.2,.4,2.5,.55,[1.1,-.85]),B=deck(-5.2,-8.8,2,1,[2.3,.55]);tree(A[0],A[1],13.5,5.2,0);tree(B[0],B[1],11.5,4,0);block(A[0],A[1],.4,y+5);block(B[0],B[1],.36,y+5);
    // steps up to the first deck; the bridge of planks
    for(const [q,k] of [[A,1.1]])for(let i=0;i<2;i++)L.push(cyl(.26,.28,.2+i*.18,q[0]+Math.cos(k)*(q[2]+.75-i*.42),y+.05,q[1]+Math.sin(k)*(q[2]+.75-i*.42),WOOD,10));
    const p0=[A[0]+Math.cos(-.85)*A[2],A[1]+Math.sin(-.85)*A[2]],p1=[B[0]+Math.cos(2.3)*B[2],B[1]+Math.sin(2.3)*B[2]],n=9,H=t=>.55+(1-.55)*t-Math.sin(t*Math.PI)*.12,dx=p1[0]-p0[0],dz=p1[1]-p0[1],l=Math.hypot(dx,dz),ry=-Math.atan2(dz,dx);
    for(let i=0;i<=n;i++){const t=i/n;L.push(tint(new THREE.BoxGeometry(l/n*.8,.05,.85).rotateY(ry).translate(p0[0]+dx*t,y+H(t),p0[1]+dz*t),WOOD));}for(const s of [-1,1])for(const u of [.05,.8])L.push(tube(Array.from({length:7},(_,i)=>{const t=i/6;return [p0[0]+dx*t-dz/l*s*.45,y+H(t)+u,p0[1]+dz*t+dx/l*s*.45];}),.02,ROPE,16,5));
    step((X,Z)=>{const t=((X-p0[0])*dx+(Z-p0[1])*dz)/l/l,o=Math.abs((X-p0[0])*dz-(Z-p0[1])*dx)/l;return t>=0&&t<=1&&o<.5?y+H(t)+.03:-1e9;});
    const q=.55,X=B[0]+Math.cos(q)*(B[2]+1),Z=B[1]+Math.sin(q)*(B[2]+1);L.push(tint(new THREE.BoxGeometry(2.3,.04,.55).rotateZ(-.42).rotateY(-q).translate(X,y+.62,Z),0x2d74c9));for(const s of [-1,1])L.push(tint(new THREE.BoxGeometry(2.3,.18,.04).translate(0,.08,s*.28).rotateZ(-.42).rotateY(-q).translate(X,y+.62,Z),0x2d74c9));
    // green and yellow awning beside it
    const g=new THREE.PlaneGeometry(1.9,1.5,2,1).toNonIndexed(),cl=[],pp=g.attributes.position;for(let i=0;i<pp.count;i++){const c=new THREE.Color(Math.floor(i/6)%2?YEL:GRN);cl.push(c.r,c.g,c.b);}g.deleteAttribute('uv');g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.computeVertexNormals();L.push(g.rotateX(-1.0).translate(B[0]+2.2,y+1.3,B[1]-1));
  }
  put(merge(L),std({roughness:.6}));

  // ---------- hedge to the street, benches, bins, lamps, trees ----------
  for(let k=0;k<=26;k++){const a=-1.48+k*.038,r=17.6,X=C[0]+Math.cos(a)*r,Z=C[1]+Math.sin(a)*r;tree(X,Z,1.05,.5,10);if(k%4===0&&k<26){const b=a+.152;wall(X,Z,C[0]+Math.cos(b)*r,C[1]+Math.sin(b)*r,y+1);}}
  {
    const F=[],globes=[],iron=0x1f2225,seats=[];
    [.35,1.0,1.65,2.3,-.45].forEach((a,i)=>{const r=22.6,x=C[0]+Math.cos(a)*r,z=C[1]+Math.sin(a)*r,h=Math.atan2(-Math.cos(a),Math.sin(a)),S=[];for(let k=0;k<5;k++)S.push(box(1.8,.035,.085,0,.45,-.19+k*.098,0x7a4a2e));for(let k=0;k<4;k++)S.push(tint(new THREE.BoxGeometry(1.8,.08,.03).rotateX(.2).translate(0,.57+k*.1,-.245-k*.021),0x7a4a2e));
      for(const s of [-.78,.78]){S.push(box(.05,.05,.52,s,.42,-.02,iron),tint(new THREE.BoxGeometry(.05,.5,.05).rotateX(.2).translate(s,.7,-.285),iron),box(.045,.44,.05,s,.21,.17,iron),box(.045,.44,.05,s,.21,-.2,iron),box(.045,.035,.44,s,.67,-.04,iron));S.push(tint(new THREE.TorusGeometry(.1,.016,6,14,4.4).rotateY(Math.PI/2).translate(s,.56,.1),iron));}
      F.push(merge(S).applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI-h).setPosition(x,y+.05,z)));const tx=Math.cos(h),tz=Math.sin(h);wall(x-tx*.9,z-tz*.9,x+tx*.9,z+tz*.9,y+.9);seats.push([x,z,h,tx,tz]);
      const b=a+.075,X=C[0]+Math.cos(b)*22.5,Z=C[1]+Math.sin(b)*22.5;F.push(cyl(.21,.19,.62,X,y+.05,Z,0xc9b48c,14),cyl(.215,.215,.05,X,y+.64,Z,0x33302c,14));for(let k=0;k<12;k++){const q=k/12*TAU;F.push(box(.02,.6,.02,X+Math.cos(q)*.21,y+.35,Z+Math.sin(q)*.21,0x5a4a34));}
      const c=a-.13,lx=C[0]+Math.cos(c)*22.4,lz=C[1]+Math.sin(c)*22.4;F.push(cyl(.05,.07,3.3,lx,y,lz,iron,8),cyl(.26,.12,.12,lx,y+3.3,lz,iron,14));globes.push([lx,y+3.27,lz]);wall(lx-.1,lz,lx+.1,lz,y+3);});
    put(merge(F),std({roughness:.6}));const gm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.2,.2,.04,14),new THREE.MeshBasicMaterial({color:0xfff2d2}),globes.length),M=new THREE.Matrix4();globes.forEach((p,i)=>gm.setMatrixAt(i,M.makeTranslation(...p)));E.scene.add(gm);groups.push(gm);createSquare.seats=seats;
  }
  for(const [u,v,h,r,k] of [[21.8,-15.2,8.5,2.2,3],[22.6,18.8,10,2.5,3],[19,21.6,9,2.3,3],[-21.4,18.4,10.5,2.6,3],[-18.6,21.8,12,2.4,4],[-22.8,13,9.5,2.4,3],[23.4,12.4,7.5,2.6,0],[4.5,14.6,5.2,1.7,1],[-9.4,11.6,4.6,1.5,9],[14.6,11,3.4,1.1,9],[-16.2,7.8,2.4,.55,7],[1.2,16.4,2.2,.5,7],[2.8,16.6,1.8,.45,7]])tree(...at(u,v),h,r,k);
  for(const [u,v] of [[21.8,-15.2],[22.6,18.8],[19,21.6],[-21.4,18.4],[-18.6,21.8],[-22.8,13],[23.4,12.4],[4.5,14.6]])block(...at(u,v),.25,y+4);
  lawnless.push((x,z)=>{const r=dist(x,z,...C);return r>18.8&&r<22;});

  // ---------- cafe «Тиса»: ochre walls behind olive pillars on a high stone platform ----------
  const tisa=buildTisa();
  function buildTisa(){
    const O=[[-200.8,7.1],[-200.4,-5],[-196.3,-7.9],[-169.7,-7.3],[-166.7,-4.1],[-167.4,17.7],[-182,17.2],[-181.6,3.6],[-192.2,3.2],[-195.8,7.3]],I=[[-197.6,7.2],[-197.4,-3.4],[-196.2,-4.5],[-174.6,-4],[-170.2,.4],[-170.7,17.6],...O.slice(6)];
    const P=y+1.15,H=P+3.75,Q=[],OL=0x98a03e,OC=0xc77a22;lawnless.push((x,z)=>inPoly(x,z,O)||x<-166&&z<9&&z>-13);
    const face=(a,b,y0,y1,list,uvs,k=1.6)=>{const l=dist(...a,...b);for(const [s,h] of [[0,y0],[1,y0],[1,y1],[0,y0],[1,y1],[0,y1]]){list.push(a[0]+(b[0]-a[0])*s,h,a[1]+(b[1]-a[1])*s);uvs.push(l*s/k,(h-y)/k);}};
    // stone facing of the platform
    const stone=paint(512,512,g=>{const r=seeded(21);g.fillStyle='#8b7a60';g.fillRect(0,0,512,512);for(let j=0;j<16;j++){let x=-r()*60;while(x<512){const w=36+r()*70,v=r();g.fillStyle=['#b59b74','#a78c66','#c2ab86','#9b8465','#ad8f6c','#8f7c62'][Math.floor(v*6)];g.fillRect(x+1.5,j*32+1.5,w-3,29);g.fillStyle='rgba(255,240,210,.13)';g.fillRect(x+1.5,j*32+1.5,w-3,4);g.fillStyle='rgba(40,28,16,.16)';g.fillRect(x+1.5,j*32+25,w-3,5);x+=w;}}});stone.wrapS=stone.wrapT=THREE.RepeatWrapping;
    const sp=[],su=[];for(let i=0;i<5;i++)face(O[i],O[i+1],y-.2,P,sp,su);const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));sg.setAttribute('uv',new THREE.Float32BufferAttribute(su,2));sg.computeVertexNormals();put(sg,new THREE.MeshStandardMaterial({map:stone,roughness:.9,side:THREE.DoubleSide}));
    const tile=paint(256,256,g=>{const r=seeded(4);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=128+r()*16;g.fillStyle=`rgb(${v+6},${v},${v-8})`;g.fillRect(i*64,j*64,64,64);g.fillStyle='#6d6a64';g.fillRect(i*64,j*64,64,1.5);g.fillRect(i*64,j*64,1.5,64);}});tile.wrapS=tile.wrapT=THREE.RepeatWrapping;put(flat(O,P),new THREE.MeshStandardMaterial({map:tile,roughness:.5}),{cast:false});
    // walls, windows, doors
    const panes=[],wallQ=(a,b,y0,y1,c)=>{const p=[],u=[];face(a,b,y0,y1,p,u);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();Q.push(tint(g,c));};
    for(let i=0;i<9;i++){wallQ(I[i],I[i+1],P-.1,H,OC);wall(...I[i],...I[i+1],H+2);}
    const win=(a,b,t,w,h,o=.75,grid=0)=>{const l=dist(...a,...b),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,nx=dz,nz=-dx,ry=-Math.atan2(dz,dx),put1=(w,h,d,u,v,o,c)=>Q.push(tint(new THREE.BoxGeometry(w,h,d).rotateY(ry).translate(a[0]+dx*(t+u)+nx*o,P+v,a[1]+dz*(t+u)+nz*o),c));
      panes.push(new THREE.PlaneGeometry(w,h).rotateY(Math.atan2(nx,nz)).translate(a[0]+dx*t+nx*.035,P+o+h/2,a[1]+dz*t+nz*.035));for(const s of [-1,1]){put1(.09,h+.1,.09,s*w/2,o+h/2,.04,0xf1efe8);put1(w+.1,.09,.09,0,o+h/2+s*h/2,.04,0xf1efe8);}put1(.06,h,.07,w*.12,o+h/2,.04,0xf1efe8);put1(w+.3,.05,.22,0,o-.05,.1,0xe4dfd2);if(grid)for(let k=1;k<7;k++)put1(.014,h,.02,-w/2+k*w/7,o+h/2,.1,0xe8e6e0);return {nx,nz,put1,ry};};
    [[2.6,1],[5.6,1],[8.8,1],[12,0],[14.9,0],[17.8,0],[20.4,0]].forEach(([t,g])=>win(I[2],I[3],t,1.55,1.95,.75,g));for(const t of [3,6.2,9.4,12.6,15.6])win(I[4],I[5],t,1.7,1.95);win(I[0],I[1],4.5,1.5,1.95,.75,1);
    { // the entrance across the corner: wooden glazed door on the left, white sliding one on the right
      const a=I[3],b=I[4],q=win(a,b,1.75,2,2.45,.08),l=dist(...a,...b);Q.push();const w=win(a,b,4.4,2,2.45,.08);for(const s of [-.98,-.33,.33,.98])w.put1(.1,2.5,.1,s,1.3,.07,0x4a2616);w.put1(2.1,.1,.1,0,2.5,.07,0x4a2616);w.put1(2.1,.35,.08,0,.25,.07,0x4a2616);q.put1(.06,2.4,.07,-.5,1.28,.07,0xf4f4f0);q.put1(.03,.5,.05,.2,1.2,.12,0x9aa0a4);
      for(const t of [.35,3.1,l-.35])Q.push(box(.46,.55,.46,a[0]+(b[0]-a[0])*t/l+.55,P+.28,a[1]+(b[1]-a[1])*t/l-.55,0xb97a3e),ball(.3,a[0]+(b[0]-a[0])*t/l+.55,P+.78,a[1]+(b[1]-a[1])*t/l-.55,0x4c6b32,8));
    }
    // olive pillars and beam
    const pil=[[-196.1,-7.45],[-189.6,-7.3],[-183,-7.15],[-176.4,-7],[-169.9,-6.85],[-167.15,-4],[-167.35,3],[-167.6,10],[-167.8,17],[-200,-4.7],[-200.3,1.4]];for(const [x,z] of pil){Q.push(box(.52,3.75,.52,x,P+1.87,z,OL));block(x,z,.26,H);}
    const B=[[-200.3,6.8],[-200,-4.75],[-196.15,-7.45],[-169.85,-6.85],[-167.15,-4],[-167.8,17.4]];for(let i=0;i<5;i++){const a=B[i],b=B[i+1],l=dist(...a,...b);Q.push(tint(new THREE.BoxGeometry(l+.4,.8,.36).rotateY(-Math.atan2(b[1]-a[1],b[0]-a[0])).translate((a[0]+b[0])/2,H-.42,(a[1]+b[1])/2),OL));}
    // pale soffit, gutter, low metal roof
    const G=offset(O.slice(0,6).concat(O.slice(6)),.95),R=[];for(let i=0;i<5;i++){const a=G[i],b=G[i+1],c=I[i+1],d=I[i],tri=(p,...q)=>{for(const [v,h] of q)p.push(v[0],h,v[1]);};const s=[];tri(s,[a,H],[c,H],[b,H],[a,H],[d,H],[c,H]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(s,3));g.computeVertexNormals();Q.push(tint(g,0xe6e1d2));const l=dist(...a,...b);Q.push(tint(new THREE.BoxGeometry(l+.1,.26,.1).rotateY(-Math.atan2(b[1]-a[1],b[0]-a[0])).translate((a[0]+b[0])/2,H+.1,(a[1]+b[1])/2),0xd9d3c2),bar([a[0],H+.2,a[1]],[b[0],H+.2,b[1]],.075,0x8d8f8c));
      const N=Math.max(1,Math.round(l/.32));for(let k=0;k<N;k++){const L=(p,q,t,h)=>[p[0]+(q[0]-p[0])*t,h,p[1]+(q[1]-p[1])*t],t0=k/N,t1=(k+.5)/N,t2=(k+1)/N;for(const [u,v,h0,h1] of [[t0,t1,0,.05],[t1,t2,.05,0]]){const A=L(a,b,u,H+.24+h0),B1=L(a,b,v,H+.24+h1),C1=L(d,c,v,H+1.45+h1),D=L(d,c,u,H+1.45+h0);R.push(...A,...B1,...C1,...A,...C1,...D);}}}
    const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(R,3));rg.computeVertexNormals();Q.push(tint(rg,0xc3c69c));{const c=flat(I,H+1.46);c.deleteAttribute('uv');Q.push(tint(c,0xb7ba94));}for(let i=5;i<9;i++)wallQ(I[i],I[i+1],H,H+1.46,0xb9a27a);
    // terracotta steps at both corners
    const stair=(a,b)=>{const l=dist(...a,...b),tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l,nx=tz,nz=-tx,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,ry=-Math.atan2(tz,tx),n=7,D=.33,rise=1.15/n;for(let k=1;k<n;k++){const w=l+.5+k*.32,h=1.15-k*rise;Q.push(tint(new THREE.BoxGeometry(w,h+.1,D).rotateY(ry).translate(mx+nx*(k-.5)*D,y+h/2,mz+nz*(k-.5)*D),0xa85a3c),tint(new THREE.BoxGeometry(w,.03,.05).rotateY(ry).translate(mx+nx*(k*D-.02),y+h+.045,mz+nz*(k*D-.02)),0xc27a5a));}
      step((X,Z)=>{const o=(X-mx)*nx+(Z-mz)*nz,s=Math.abs((X-mx)*tx+(Z-mz)*tz);if(o<0||o>(n-1)*D||s>l/2+.25+o*.48)return -1e9;return y+1.15-Math.floor(o/D+1)*rise+.05;});};
    stair(O[1],O[2]);stair(O[3],O[4]);step((x,z)=>inPoly(x,z,O)?(inPoly(x,z,I)?H+1.46:P):-1e9);
    // the platform cannot be climbed except by the steps
    wall(...O[0],...O[1],P-.05);wall(...O[2],...O[3],P-.05);wall(...O[4],...O[5],P-.05);
    // pale railing with arches along the terrace
    const rail=(a,b)=>{const l=dist(...a,...b),n=Math.max(2,Math.round(l/1.05)),q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],W=0xd7d3c4;for(const h of [.12,.95])L2.push(bar([a[0],P+h,a[1]],[b[0],P+h,b[1]],.024,W,6));for(let k=0;k<n;k++){const c=q((k+.5)/n),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,e=q(k/n);L2.push(bar([e[0],P,e[1]],[e[0],P+.95,e[1]],.018,W,5));const A=(s)=>Array.from({length:7},(_,i)=>{const u=(i/6-.5)*l/n;return [c[0]+dx*u,P+(s?.95:.12)+(s?-1:1)*.4*Math.cos(u/(l/n)*Math.PI),c[1]+dz*u];});L2.push(tube(A(0),.013,W,8,5),tube(A(1),.013,W,8,5));}wall(...a,...b,P+1);},L2=[];
    rail([-189.3,-7.35],[-183.3,-7.2]);rail([-182.7,-7.2],[-176.7,-7.05]);rail([-176.1,-7.05],[-170.2,-6.9]);rail([-167.2,-3.6],[-167.35,2.7]);rail([-167.4,3.3],[-167.6,9.7]);rail([-167.6,10.3],[-167.8,16.7]);
    put(merge([...Q,...L2]),std({roughness:.78}));
    put(merge(panes),new THREE.MeshStandardMaterial({color:0x2a2622,roughness:.08,metalness:.35,envMap:E.envTex,envMapIntensity:1.1}),{cast:false});
    // lettering
    const plate=(w,h,px,py,f,x,Y,z,yaw,o={})=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:paint(px,py,f),roughness:.6,transparent:!!o.clear,alphaTest:o.clear?.35:0,side:THREE.DoubleSide}));m.position.set(x,Y,z);m.rotation.y=yaw;E.scene.add(m);groups.push(m);return m;};
    const jug=(g,x,Y,s,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,Y+s*.18,s*.42,s*.36,0,0,7);g.fill();g.fillRect(x-s*.13,Y-s*.4,s*.26,s*.4);g.beginPath();g.ellipse(x,Y-s*.42,s*.2,s*.09,0,0,7);g.fill();};
    const nx=.729,nz=-.684,yaw=Math.atan2(nx,nz);plate(3.9,.86,1024,226,g=>{jug(g,82,112,150,'#6d1c1c');jug(g,82,112,112,'#d9a441');g.font='900 190px Georgia,"Times New Roman",serif';g.textBaseline='middle';g.textAlign='left';let x=190;for(const c of 'ТИСА'){g.lineWidth=16;g.strokeStyle='#e9c88a';g.lineJoin='round';g.strokeText(c,x,118);g.fillStyle='#7a1f1f';g.fillText(c,x,118);x+=g.measureText(c).width+44;}},-168.5+nx*.22,H-.43,-5.42+nz*.22,yaw,{clear:1});
    const side=plate(.95,1.35,256,364,g=>{g.fillStyle='#4a1414';g.fillRect(0,0,256,364);g.strokeStyle='#d9a441';g.lineWidth=6;g.strokeRect(8,8,240,348);jug(g,128,96,130,'#d9a441');g.fillStyle='#f3dfb4';g.textAlign='center';g.font='italic 700 50px Georgia,serif';g.fillText('Тиса',128,214);g.font='700 32px Arial,sans-serif';g.fillText('МАГАЗИН',128,262);g.fillText('КАФЕ',128,300);g.fillRect(66,322,120,8);g.beginPath();g.moveTo(66,310);g.lineTo(40,326);g.lineTo(66,342);g.fill();},-176.4,P+2.5,-7.85,Math.PI/2);
    plate(1.5,.55,384,140,g=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,384,140);g.fillStyle='#2b5aa8';g.font='900 62px Arial,sans-serif';g.textAlign='center';g.fillText('БАНКОМАТ',192,74,360);g.font='700 26px Arial,sans-serif';g.fillText('24 години',192,116);},-183,P+2.75,-7.44,Math.PI);
    // red floor of the summer terrace in front of the steps, lettering on the umbrellas (tables stand in cafes.js)
    const K=[[-165,-12.4],[-156,-12.4],[-157.8,-8.8],[-160.8,-5.4],[-164.6,-5.4]];put(flat(K,y+.13),new THREE.MeshStandardMaterial({color:0x9c3a34,roughness:.95,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),{cast:false});
    const cola=paint(512,64,g=>{g.fillStyle='#fff';g.font='italic 700 46px "Brush Script MT","Segoe Script",Georgia,cursive';g.textAlign='center';g.textBaseline='middle';for(const x of [128,384])g.fillText('Coca‑Cola',x,33);});const cg=[];for(const [x,z] of UMB)for(let k=0;k<4;k++){const a=k*Math.PI/2,d=UW/2+.012;cg.push(new THREE.PlaneGeometry(UW*.92,.17).rotateY(a).translate(x+Math.sin(a)*d,y0(x,z)+.13+2.18,z+Math.cos(a)*d));}
    const pos=[],uv=[],nor=[];for(const g of cg){const q=g.toNonIndexed();pos.push(...q.attributes.position.array);uv.push(...q.attributes.uv.array);nor.push(...q.attributes.normal.array);}const cgm=new THREE.BufferGeometry();cgm.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));cgm.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));cgm.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));put(cgm,new THREE.MeshStandardMaterial({map:cola,alphaTest:.4,roughness:.8}),{cast:false});
    // bicycle stand
    const S=[];for(let k=0;k<6;k++)S.push(tint(new THREE.TorusGeometry(.28,.016,6,16,Math.PI).rotateY(Math.PI/2).translate(-154.6+k*.38,y+.12,-11.6),0x2b2d30),box(.03,.12,.56,-154.6+k*.38,y+.1,-11.6,0x2b2d30));put(merge(S),std());cars.add('bike',-154.2,-11.5,.1,new THREE.Color(0xe8e8e4),true);cars.add('bike',-153.1,-11.5,-.08,new THREE.Color(0x2a3a5a),true);
    return {side};
  }
  const old=E.trodden;E.trodden=(x,z)=>!!old?.(x,z)||x>-203&&x<-113&&z>-15&&z<34&&lawnless.some(f=>f(x,z));

  // ---------- «Тут був Барток» ----------
  const bartok=buildBartok();
  function buildBartok(){
    const [s,o]=BARTOK,[x,z,tx,tz]=along(s,o),yb=y0(x,z)+.08,h=Math.atan2(-tx,tz),root=new THREE.Group();root.position.set(x,yb,z);root.rotation.y=Math.PI-h;E.scene.add(root); // local +z looks at the people who come from the church
    const add=(g,m,cast=true)=>{const q=new THREE.Mesh(g,m);q.castShadow=cast;q.receiveShadow=true;root.add(q);return q;};
    // rust: warm streaks running down, darker at the welds
    const rustPaint=(g,w,h,r)=>{const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#7a3a1c');q.addColorStop(.2,'#a8541f');q.addColorStop(.7,'#b05c24');q.addColorStop(1,'#7d3c1e');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<260;i++){const X=r()*w,Y=r()*h,l=40+r()*h*.4;g.fillStyle=['rgba(214,122,46,.10)','rgba(84,38,18,.13)','rgba(150,72,32,.12)'][i%3];g.fillRect(X,Y,2+r()*9,l);}for(let i=0;i<2600;i++){g.fillStyle=r()<.5?'rgba(66,28,14,.22)':'rgba(226,140,66,.18)';g.fillRect(r()*w,r()*h,1+r()*3,1+r()*3);}};
    const W=.34,TOP=1.62,wx=.092,w0=1.17,w1=1.4,front=paint(512,2048,(g,w,h)=>{rustPaint(g,w,h,seeded(8));const Y=v=>h*(1-v/TOP),X=v=>w*(v/W+.5);for(const [dx,c] of [[3,'#3d1a0c'],[-2,'#e09a58'],[0,'#5a3426']]){g.fillStyle=c;g.strokeStyle=c;g.textAlign='center';g.font='900 74px "Segoe Print","Comic Sans MS",Arial,sans-serif';['ТУТ','БУВ','БАРТОК'].forEach((t,i)=>g.fillText(t,w/2+dx,Y(.99-i*.075)+dx));g.lineWidth=9;g.lineCap='round';const cy=Y(.72)+dx,cx=w/2+dx;for(let k=0;k<5;k++){const a=-Math.PI/2+(k-2)*.62;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*42,cy+Math.sin(a)*42);g.stroke();}g.beginPath();g.moveTo(cx,cy);g.lineTo(cx,cy+44);g.stroke();g.beginPath();g.arc(cx,cy+62,7,0,7);g.fill();}
      g.fillStyle='#4a2210';for(const e of [0,w-9])for(let i=0;i<h;i+=11)g.fillRect(e+(i%3),i,7,8);});
    const plain=paint(256,1024,(g,w,h)=>{rustPaint(g,w,h,seeded(15));g.fillStyle='#4a2210';for(const e of [0,w-6])for(let i=0;i<h;i+=9)g.fillRect(e+(i%3),i,5,6);}),mF=new THREE.MeshStandardMaterial({map:front,bumpMap:front,bumpScale:1.2,roughness:.86,metalness:.25}),mP=new THREE.MeshStandardMaterial({map:plain,roughness:.86,metalness:.25});
    // front and back plates with the little arched window cut through
    const sh=new THREE.Shape([[-W/2,0],[W/2,0],[W/2,TOP],[-W/2,TOP]].map(p=>new THREE.Vector2(...p))),hole=new THREE.Path();hole.moveTo(-wx/1,w0);hole.lineTo(wx,w0);hole.lineTo(wx,w1);hole.absarc(0,w1,wx,0,Math.PI,false);hole.lineTo(-wx,w0);sh.holes.push(hole);
    const pl=()=>{const g=new THREE.ExtrudeGeometry(sh,{depth:.014,bevelEnabled:false,curveSegments:14}),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/W+.5,p.getY(i)/TOP);return g;};
    add(pl().translate(0,0,W/2-.014),mF);add(pl().rotateY(Math.PI).translate(0,0,-W/2+.014),mP);for(const q of [-1,1])add(new THREE.BoxGeometry(.014,TOP,W-.028).translate(q*(W/2-.007),TOP/2,0),mP);
    add(new THREE.BoxGeometry(W-.03,.012,W-.03).translate(0,w0-.012,0),mP);
    const weld=[];for(let i=0;i<34;i++){const t=i/33,P=t<.3?[-wx-.006,w0+(w1-w0)*t/.3]:t>.7?[wx+.006,w1-(w1-w0)*(t-.7)/.3]:[-Math.cos((t-.3)/.4*Math.PI)*(wx+.006),w1+Math.sin((t-.3)/.4*Math.PI)*(wx+.006)];weld.push(new THREE.SphereGeometry(.0075,5,4).translate(P[0],P[1],W/2+.002).toNonIndexed());}const wg=merge(weld.map(g=>tint(g,0x5a2c18)));add(wg,std({roughness:.8,metalness:.3}),false);
    // carved head of the post: rings, a band of cut diamonds, a sloped cap
    const cap=[];const slab=(w,h,Y)=>cap.push(new THREE.BoxGeometry(w,h,w).translate(0,Y+h/2,0));slab(.35,.03,TOP);slab(.3,.045,TOP+.03);slab(.35,.03,TOP+.075);slab(.29,.03,TOP+.105);
    { // faceted block: each side is two pyramids cut inwards
      const h0=TOP+.135,h1=TOP+.335,w=.185,P=[],t=(a,b,c)=>P.push(...a,...b,...c);for(let k=0;k<4;k++){const f=k*Math.PI/2,r=([X,Y,Z])=>[X*Math.cos(f)+Z*Math.sin(f),Y,-X*Math.sin(f)+Z*Math.cos(f)],m=(h0+h1)/2;const A=[-w,h0,w],B=[w,h0,w],C2=[w,h1,w],D=[-w,h1,w],E1=[-w*1.02,m,w*1.02],F1=[w*1.02,m,w*1.02],c=[0,m,w*.62],U=[0,h1,w],N=[0,h0,w];
        for(const q of [[A,N,c],[A,c,E1],[N,B,c],[B,F1,c],[E1,c,D],[c,U,D],[c,C2,U],[F1,C2,c]])t(...q.map(r));}P.push();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const u=[];for(let i=0;i<P.length/3;i++)u.push(P[i*3]*2+.5,P[i*3+1]*2);g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();add(g,Object.assign(mP.clone(),{side:THREE.DoubleSide}));}
    slab(.29,.03,TOP+.335);slab(.37,.03,TOP+.365);for(const g of cap)add(g,mP);add(new THREE.CylinderGeometry(.155,.262,.14,4).rotateY(Math.PI/4).translate(0,TOP+.465,0),mP);
    // the composer, 24 cm tall, stands on the sill with a phonograph in his arms
    const F=[],b0=w0,B=(r,X,Y,Z,a=1,b=1,c=1)=>F.push(tint(new THREE.SphereGeometry(r,16,12).scale(a,b,c).translate(X,b0+Y,Z),0xffffff));
    F.push(tint(new THREE.LatheGeometry([[.001,.062],[.043,.062],[.045,.075],[.036,.12],[.041,.155],[.03,.178],[.013,.186],[.001,.187]].map(p=>new THREE.Vector2(...p)),20).scale(1,1,.72).translate(0,b0,0),0xffffff)); // long coat
    for(const q of [-1,1]){F.push(bar([q*.015,b0+.012,0],[q*.017,b0+.07,0],.0115,0xffffff),tint(new THREE.SphereGeometry(.013,10,8).scale(1,.6,1.8).translate(q*.016,b0+.008,.012),0xffffff),bar([q*.036,b0+.162,0],[q*.047,b0+.122,.014],.0115,0xffffff),bar([q*.047,b0+.122,.014],[-q*.008,b0+.128+q*.006,.036],.0098,0xffffff),tint(new THREE.SphereGeometry(.009,8,6).translate(-q*.012,b0+.13+q*.006,.038),0xffffff),tint(new THREE.BoxGeometry(.007,.045,.004).rotateZ(q*.36).translate(q*.011,b0+.158,.03),0xffffff));B(.0045,q*.0125,.232,.0285);B(.0085,q*.0315,.222,0,.5,1,.8);}
    B(.0325,0,.222,0,.92,1.18,.98);B(.034,0,.232,-.006,.95,1.05,.95);F.push(tint(new THREE.ConeGeometry(.0065,.02,8).rotateX(-.25).translate(0,b0+.222,.034),0xffffff),tint(new THREE.BoxGeometry(.018,.003,.005).translate(0,b0+.203,.031),0xffffff),tint(new THREE.ConeGeometry(.019,.034,16,1,true).rotateX(1.1).translate(.018,b0+.158,.052),0xffffff),box(.034,.022,.024,.004,b0+.132,.05,0xffffff));
    add(merge(F).scale(1.22,1.22,1.22).translate(0,-w0*.22,.045),new THREE.MeshStandardMaterial({color:0x5d5148,roughness:.42,metalness:.82,envMap:E.envTex,envMapIntensity:.9,side:THREE.DoubleSide}));
    // bed: pale kerb, soil, white stones, silvery lamb's ears, roses
    const el=(r0,r1,n=64)=>Array.from({length:n},(_,i)=>[Math.cos(i/n*TAU)*r1,Math.sin(i/n*TAU)*r0]),kerb=[],R0=2.7,R1=1.35;el(R0,R1).forEach((p,i,A)=>{const q=A[(i+1)%A.length],l=dist(...p,...q);kerb.push(tint(new THREE.BoxGeometry(l+.02,.2,.13).rotateY(-Math.atan2(q[1]-p[1],q[0]-p[0])).translate((p[0]+q[0])/2,.07,(p[1]+q[1])/2),i%2?0xc9c4b8:0xbfb9ac));});add(merge(kerb),std({roughness:.9}));
    const soil=paint(256,256,(g,w,h)=>{const r=seeded(6);g.fillStyle='#6a4c36';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle=['#7c5a40','#5a3e2b','#8a6749','#4e3626'][i%4];g.fillRect(r()*w,r()*h,1+r()*4,1+r()*3);}});soil.wrapS=soil.wrapT=THREE.RepeatWrapping;add(flat(el(R0-.05,R1-.05),.1),new THREE.MeshStandardMaterial({map:soil,roughness:1}),false);
    const M=new THREE.Matrix4(),Qn=new THREE.Quaternion(),e=new THREE.Euler(),c=new THREE.Color(),r=seeded(44);
    const inst=(g,m,n,f)=>{const q=new THREE.InstancedMesh(g,m,n);for(let i=0;i<n;i++){const [p,ro,s,k]=f(i);q.setMatrixAt(i,M.compose(V(...p),Qn.setFromEuler(e.set(...ro)),V(...s)));q.setColorAt(i,c.set(k));}q.castShadow=q.receiveShadow=true;root.add(q);return q;};
    add(new THREE.BoxGeometry(.72,.12,.72).translate(0,.08,0),new THREE.MeshStandardMaterial({color:0xcfc9bb,roughness:.9}));
    inst(new THREE.IcosahedronGeometry(1,0),new THREE.MeshStandardMaterial({roughness:.85,flatShading:true}),lite?260:620,()=>{const a=r()*TAU,d=.3+Math.sqrt(r())*.62,s=.02+r()*.026;return [[Math.cos(a)*d*.95,.125+r()*.02,Math.sin(a)*d],[r()*6,r()*6,0],[s,s*.7,s],['#f2efe8','#dcd8ce','#ffffff','#c9c5ba'][Math.floor(r()*4)]];});
    const leaf=new THREE.SphereGeometry(1,7,5).scale(.32,.09,1).translate(0,0,.9);const tufts=[];for(let i=0;i<34;i++){const a=i/34*TAU,k=.86+r()*.06;if(Math.abs(Math.sin(a/2-Math.PI/4))<.1)continue;tufts.push([Math.cos(a)*R1*k,Math.sin(a)*R0*k]);}
    inst(leaf,new THREE.MeshStandardMaterial({roughness:1}),tufts.length*(lite?14:30),i=>{const t=tufts[i%tufts.length],a=r()*TAU,s=.055+r()*.05;return [[t[0]+(r()-.5)*.2,.12+r()*.1,t[1]+(r()-.5)*.24],[-.25-r()*.8,a,0],[s,s,s],['#a9b8a2','#b9c6b2','#97a992','#c6d0bf'][Math.floor(r()*4)]];});
    const cos=Math.cos(root.rotation.y),sin=Math.sin(root.rotation.y),bloom=[];for(const [u,v,H] of [[-.62,-1.1,1.15],[.55,-1.3,1.25],[-.1,-1.75,1.3],[.62,-.35,1],[-.72,.1,.95],[-.35,1.75,.8],[.4,1.6,.75],[.7,.75,.7],[-.68,1,.7]]){E.forest.add(x+u*cos+v*sin,yb+.05,z-u*sin+v*cos,H,.42,10);for(let k=0;k<(lite?4:8);k++){const a=r()*TAU,q=.24+r()*.2;bloom.push([u+Math.cos(a)*q,H*(.5+r()*.52),v+Math.sin(a)*q]);}}
    const rose=(()=>{const L=[];for(let k=0;k<9;k++){const a=k*2.4,q=.25+k*.075;L.push(tint(new THREE.SphereGeometry(.42,6,4,0,Math.PI).scale(1,1,.35).rotateX(-.5-k*.05).translate(0,.1,q*.7).rotateY(a),0xffffff));}L.push(ball(.3,0,.16,0,0xffffff,7));return merge(L);})();
    inst(rose,new THREE.MeshStandardMaterial({roughness:.7,side:THREE.DoubleSide}),bloom.length,i=>[bloom[i],[r()-.5,r()*6,r()-.5],[.062,.062,.062],['#c2183f','#d8345c','#b01030','#e0577f'][i%4]]);
    const rim=el(R0,R1,14).map(p=>[x+p[0]*cos+p[1]*sin,z-p[0]*sin+p[1]*cos]);rim.forEach((p,i)=>wall(...p,...rim[(i+1)%rim.length],yb+1.1));
    return {x,z,r:R0,root};
  }

  // ---------- children and their people ----------
  const own=[],add=(kind,x,z,yaw,o={},key='')=>{const p=people.add(looks[kind](rnd('sq'+key+own.length)),x,y0(x,z),z,yaw);Object.assign(p,{kind,name:T.names[kind],own:1,...o});own.push(p);return p;};
  const ropes=swings.map(s=>{const g=new THREE.Group(),q=[box(.46,.035,.2,0,-1.9,0,0x2b2b2d)];for(const k of [-.22,.22])q.push(bar([k,0,0],[k,-1.9,0],.011,0x777b80,5));const m=new THREE.Mesh(merge(q),std());m.castShadow=true;g.add(m);g.position.set(s.x,y+2.42,s.z);g.rotation.order='YXZ';g.rotation.y=Math.PI-s.h;E.scene.add(g);groups.push(g);return {...s,g,kid:add('kid',s.x,s.z,s.h,{sit:true})};});
  const rides=[at(-1.5,-.5),at(5.2,1),at(8,-2.5),at(3.2,-5.6),at(-1.4,6),at(12.4,3.4),at(6.6,8.6),at(-6.6,3.2),at(-7,-3.4)],runs=[];for(let i=0;i<(lite?2:4);i++)runs.push(add('kid',...rides[i*2],0,{run:1,goal:i*2+1,ph:i,wait:0}));
  createSquare.seats.forEach(([x,z,h,tx,tz],i)=>{for(const u of i%2?[-.4,.42]:[.1]){if(lite&&u>0.2)continue;add(['woman','grandpa','man','woman','girl'][(i+(u>0?1:0))%5],x+tx*u+Math.sin(h)*.02,z+tz*u-Math.cos(h)*.02,h,{sit:true,watch:1,y:y+.05});}});
  return {bartok,center:C,tisa,near:(x,z)=>dist(x,z,bartok.x,bartok.z)<bartok.r+1.4,
    update(dt,t,body){
      const d=dist(body.x,body.z,-155,5),show=!E.room&&d<(E.level==='eco'?200:380);for(const g of groups)g.visible=show;if(!E.room)bartok.root.visible=dist(body.x,body.z,bartok.x,bartok.z)<160;else bartok.root.visible=false;if(!show||d>110)return;
      for(const s of ropes){const a=Math.sin(t*1.95+s.ph)*.62;s.g.rotation.x=a;const r=1.88,f=Math.sin(a)*r,k=s.kid;k.x=s.x-Math.sin(s.h)*f;k.z=s.z+Math.cos(s.h)*f;k.y=y+2.42-Math.cos(a)*r-.42;k.yaw=s.h;k.pose=POSE.sit(t,k.seed);}
      for(const p of runs){const g=rides[p.goal],D=dist(p.x,p.z,...g);if(p.wait>0){p.wait-=dt;p.pose=p.wait>1.4?POSE.wave(t):POSE.idle(t,p.seed);continue;}if(D<.6){p.goal=(p.goal*4+3+Math.floor(t))%rides.length;p.wait=Math.random()<.5?1+Math.random()*3:0;continue;}
        const w=Math.atan2(g[0]-p.x,-(g[1]-p.z)),e=Math.atan2(Math.sin(w-p.yaw),Math.cos(w-p.yaw));p.yaw+=e*Math.min(1,dt*6);const v=2.5*dt;p.x+=Math.sin(p.yaw)*v;p.z-=Math.cos(p.yaw)*v;const q={x:p.x,y:y+.12,z:p.z};if(E.collide(q,.22)>0){p.x=q.x;p.z=q.z;if((p.stuck=(p.stuck||0)+dt)>1){p.stuck=0;p.goal=(p.goal+2)%rides.length;}}p.y=y;p.ph+=v*3;p.pose=POSE.run(p.ph);}
      for(const p of own)if(p.watch)p.pose=POSE.sit(t,p.seed);
    }};
}
// The umbrellas of the summer terrace; cafes.js puts tables under them.
export const UW=3.5,UMB=[[-162.2,-7.7],[-159.6,-11]],BARTOK=[66,3.75];
