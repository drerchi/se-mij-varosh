// Smooth car and minibus bodies built from lofted curves. Forward is local +x, y up, metres, wheels stand on y=0.
// carParts(type,near) -> {paint,glass,chrome,trim}: geometries with normals and vertex colours. Original shapes, no badges.
import * as THREE from 'three';
import {mergeGeometries} from './jsm/utils/BufferGeometryUtils.js';
const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=t=>(t=cl(t),t*t*(3-2*t)),lin=(n,a=0,b=1)=>Array.from({length:n+1},(_,i)=>lerp(a,b,i/n));
const curve=P=>{ // monotone cubic through [x,v] pairs, constant outside
  const n=P.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));
  for(let i=0;i<n;i++)m.push(i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
  return x=>{if(x<=P[0][0])return P[0][1];if(x>=P[n-1][0])return P[n-1][1];let i=0;while(x>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],t=(x-P[i][0])/h,t2=t*t,t3=t2*t;
    return P[i][1]*(2*t3-3*t2+1)+m[i]*h*(t3-2*t2+t)+P[i+1][1]*(3*t2-2*t3)+m[i+1]*h*(t3-t2);};};
class Kit{
  constructor(){this.g={paint:[],glass:[],chrome:[],trim:[]};}
  add(kind,g,c){const n=g.attributes.position.count,a=new Float32Array(n*3),k=new THREE.Color(c);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');this.g[kind].push(g);return g;}
  // Surface from rows of points; faces are turned to look away from `c`.
  grid(kind,col,R,c=[0,.6,0]){
    const w=R[0].length,P=[],I=[];for(const r of R)for(const p of r)P.push(p[0],p[1],p[2]);
    for(let i=0;i<R.length-1;i++)for(let j=0;j<w-1;j++){const a=i*w+j,b=a+1,d=a+w,e=d+1;I.push(a,d,b,b,d,e);}
    let s=0;const A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),O=new THREE.Vector3(...c);
    for(let i=0;i<I.length;i+=3){A.fromArray(P,I[i]*3);B.fromArray(P,I[i+1]*3).sub(A);C.fromArray(P,I[i+2]*3).sub(A);s+=B.cross(C).dot(A.sub(O));}
    if(s<0)for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return this.add(kind,g,col);
  }
  box(kind,col,w,h,d,x,y,z){return this.add(kind,new THREE.BoxGeometry(w,h,d).translate(x,y,z),col);}
  // Rounded bar swept along a plan path [[x,z],…]; `out` is how far it stands proud of the path.
  sweep(kind,col,path,y,h,out,seg=6){
    const R=path.map(([x,z],i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];let nx=b[1]-a[1],nz=a[0]-b[0];const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;if(nx*x+nz*z<0){nx=-nx;nz=-nz;}
      return lin(seg,-Math.PI/2,Math.PI/2).map(t=>{const o=out*Math.pow(Math.cos(t),.45);return [x+nx*o,y+h/2*Math.sin(t),z+nz*o];});});
    this.grid(kind,col,R,[0,y,0]);
  }
  lathe(kind,col,prof,x,y,z,side,seg){ // profile [radius,out] turned round the axle
    const g=new THREE.LatheGeometry(prof.map(([r,o])=>new THREE.Vector2(r,o)),seg);g.rotateX(Math.PI/2);if(side<0)g.rotateY(Math.PI);
    const n=g.attributes.normal;let s=0;const p=g.attributes.position;for(let i=0;i<p.count;i++)s+=n.getX(i)*p.getX(i)+n.getY(i)*p.getY(i)+n.getZ(i)*p.getZ(i);
    if(s<0){const I=g.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t;}for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));}
    this.add(kind,g.translate(x,y,z),col);
  }
  wheel(x,r,z,s,near,alloy){
    const N=near?30:14,w=.09,q=r*.64;
    this.lathe('trim',0x191a1b,[[q,-w],[r*.9,-w*1.04],[r*.985,-w*.8],[r,-w*.45],[r,w*.45],[r*.985,w*.8],[r*.9,w*1.04],[q+.004,w*.95]],x,r,z,s,N);
    if(!near){this.lathe('trim',0x9b9fa1,[[q+.004,w*.9],[q*.5,w*.7],[.001,w*.8]],x,r,z,s,N);return;}
    this.lathe('chrome',alloy?0xaeb3b6:0xb9bdbf,[[q+.006,w*.96],[q-.008,w*.9],[q-.018,w*.55],[q*.62,w*.42],[q*.5,w*.72],[q*.36,w*.82],[.001,w*.92]],x,r,z,s,N);
    const k=alloy?7:10;for(let i=0;i<k;i++){const a=i/k*Math.PI*2,rr=q*(alloy?.66:.73);const g=new THREE.CircleGeometry(alloy?q*.2:q*.085,10).scale(alloy?1.25:1,1,1).translate(rr,0,0).rotateZ(a).translate(0,0,w*(alloy?.62:.56));if(s<0)g.rotateY(Math.PI);this.add('trim',g.translate(x,r,z),0x16181a);}
  }
  done(){const o={};for(const k in this.g)if(this.g[k].length)o[k]=mergeGeometries(this.g[k]);return o;}
}
// Glasshouse or bus shell: plan is a rounded rectangle whose ends and width change with height.
function shell(front,rear,half,n=9){
  const plan=(y,p,q)=>{const k=Math.pow(Math.pow(Math.abs(p),n)+Math.pow(Math.abs(q),n),1/n),f=front(y),r=rear(y);return [(f+r)/2+(f-r)/2*p/k,half(y)*q/k];};
  const inv=v=>Math.pow(Math.max(0,1-Math.pow(Math.min(1,Math.abs(v)),n)),1/n);
  return {ring(y,d,ins=0){const o=[],E=lin(d,-1,1).map(t=>Math.sign(t)*(1-Math.pow(1-Math.abs(t),2.2)));for(const t of E.slice(0,-1))o.push([1,t]);for(const t of E.slice(0,-1))o.push([-t,1]);for(const t of E.slice(0,-1))o.push([-1,-t]);for(const t of E)o.push([t,-1]);
      const m=(front(y)+rear(y))/2;return o.map(([p,q])=>{const [x,z]=plan(y,p,q);return [m+(x-m)*(1-ins),y,z*(1-ins)];});},
    z:(x,y)=>{const f=front(y),r=rear(y);return half(y)*inv((x-(f+r)/2)/((f-r)/2));},
    x:(z,y,s)=>{const f=front(y),r=rear(y);return (f+r)/2+s*(f-r)/2*inv(z/half(y));}};
}
const bi=(Q,u,v)=>[0,1].map(k=>lerp(lerp(Q[0][k],Q[1][k],u),lerp(Q[3][k],Q[2][k],u),v));
const grow=(Q,d)=>{const cx=Q.reduce((a,p)=>a+p[0],0)/4,cy=Q.reduce((a,p)=>a+p[1],0)/4;return Q.map(([x,y])=>[x+Math.sign(x-cx)*d,y+Math.sign(y-cy)*d]);};
// Pane laid on the shell; bottom-left, bottom-right, top-right, top-left; axis 'z' = side windows, 'x' = screens.
function pane(K,S,kind,col,Q,axis,side,off,near){const U=near?(axis==='x'?16:10):4,V=near?4:2;K.grid(kind,col,lin(V).map(v=>lin(U).map(u=>{const [a,y]=bi(Q,u,v);return axis==='z'?[a,y,side*(S.z(a,y)+off)]:[S.x(a,y,side)+side*off,y,a];})),[0,.8,0]);}
const CARS={
  saloon:{L:2.08,W:.806,bow:.05,wheels:[-1.254,1.183],r:.302,arch:.355,
    top:[[-2.08,.79],[-2.02,.865],[-1.85,.895],[-1.2,.915],[.2,.925],[1,.915],[1.75,.872],[1.98,.835],[2.05,.80],[2.08,.76]],wid:[[-2.08,.735],[-1.98,.775],[-1.4,.80],[0,.806],[1.3,.80],[1.95,.775],[2.08,.735]],
    belt:.905,roof:1.40,crown:.045,front:[1.02,.40],rear:[-1.40,-.92],half:[.752,.615]},
  liftback:{L:2.31,W:.885,bow:.13,wheels:[-1.386,1.358],r:.318,arch:.372,
    top:[[-2.31,.86],[-2.25,.94],[-2.1,.985],[-1.2,.985],[0,.965],[1,.925],[1.7,.84],[2.1,.745],[2.24,.68],[2.31,.60]],wid:[[-2.31,.77],[-2.15,.845],[-1.3,.885],[0,.888],[1.3,.882],[2.05,.835],[2.31,.74]],
    belt:.945,roof:1.415,crown:.05,front:[1.27,.36],rear:[-2.0,-.98],half:[.815,.645]},
  gle:{L:2.46,W:.975,bow:.15,wheels:[-1.5,1.495],r:.385,arch:.448,suv:1,
    top:[[-2.46,1.0],[-2.4,1.06],[-2.25,1.10],[-1.2,1.115],[0,1.105],[.95,1.075],[1.6,1.03],[2.1,.965],[2.34,.90],[2.46,.80]],wid:[[-2.46,.85],[-2.3,.93],[-1.5,.975],[-.6,.955],[.5,.955],[1.5,.975],[2.15,.93],[2.46,.82]],
    belt:1.095,roof:1.70,crown:.055,front:[1.22,.42],rear:[-2.27,-1.86],half:[.875,.70]}};
function car(type,near){
  const D=CARS[type],K=new Kit(),mod=type!=='saloon',suv=!!D.suv,{L,r}=D,top=curve(D.top),wid=curve(D.wid),W=0xffffff,B=0x17191b;
  const end=x=>Math.pow(cl((Math.abs(x)-(L-.42))/.42),2),bow=(x,z)=>x-Math.sign(x)*end(x)*D.bow*(z/D.W)**2;
  const prof=curve([[0,.925],[.12,.972],[.4,1],[.62,.996],[.8,.985],[.9,.966],[1,.93]]),sill=suv?.31:.235,sideZ=(x,y)=>wid(x)*prof(cl((y-sill)/(top(x)-sill)));
  const low=x=>{let y=sill+.10*sm((Math.abs(x)-(L-.45))/.4);for(const w of D.wheels){const d=Math.abs(x-w);if(d<D.arch)y=Math.max(y,r-.01+Math.sqrt(D.arch**2-d*d));}return y;};
  const xs=new Set(lin(near?34:12,-L,L));for(const w of D.wheels)for(const a of lin(near?14:6,0,Math.PI))xs.add(w+Math.cos(a)*(D.arch-.0005));for(const d of near?[.01,.025,.05,.09,.15,.24]:[.03,.12]){xs.add(L-d);xs.add(-L+d);}
  const X=[...xs].sort((a,b)=>a-b),rows=near?9:4,crownT=near?[.97,.9,.72,.4,0]:[.9,.5,0];
  const half=x=>{const y0=low(x),h=top(x),o=lin(rows).map(t=>{const y=lerp(y0,h,1-Math.pow(1-t,1.35));return [y,sideZ(x,y)];}),zt=sideZ(x,h);for(const c of crownT)o.push([h+.03*(1-Math.pow(c,2.2))*(1-end(x)*.6),zt*c]);return o;};
  const sec=x=>{const h=half(x),a=h.map(([y,z])=>[bow(x,z),y,z]),b=h.slice(0,-1).reverse().map(([y,z])=>[bow(x,z),y,-z]);return [...a,...b];};
  K.grid('paint',W,X.map(sec));
  for(const s of [-1,1]){const S=sec(s*L);K.grid('paint',W,lin(near?6:2).map(t=>S.map(([x,y,z])=>{const q=z*(1-t);return [bow(s*L,q)+s*.012*Math.sin(t*Math.PI/2),y,q];})),[0,.6,0]);
    if(near)K.grid('paint',W,[0,1].map(k=>X.map(x=>{const y=low(x),z=sideZ(x,y);return [bow(x,z),y+.004*k,s*(z-.05*k)];})),[0,2,0]);} // folded lip of the arches
  // Dark wheel wells and floor
  K.box('trim',0x0d0e0f,2*L-.5,.2,1.06,0,.33,0);K.box('trim',0x101112,D.wheels[1]-D.wheels[0]-2*D.arch+.02,.16,D.W*1.86,(D.wheels[0]+D.wheels[1])/2,.31,0);
  for(const s of [-1,1])for(const x of D.wheels){const R=D.arch+.004,z1=wid(x)*.985,z0=.5,A=lin(near?16:8,0,Math.PI);
    K.grid('trim',0x0c0d0e,[z1,z0].map(z=>A.map(a=>[x+Math.cos(a)*R,r-.01+Math.sin(a)*R,s*z])),[x,3,s*z1]);const g=K.grid('trim',0x0c0d0e,[[0,1],[1,1]].map(([k])=>A.map(a=>[x+k*Math.cos(a)*R,r-.01+k*Math.sin(a)*R,s*z0])),[x,r,s*-9]);void g;
    K.grid('trim',0x0c0d0e,[z1,z0].map(z=>A.map(a=>[x+Math.cos(a)*R,r-.01+Math.sin(a)*R,s*z])),[x,-9,s*z1]);
    K.wheel(x,r,s*(wid(x)-.115),s,near,mod);}
  // Glasshouse
  const H0=D.belt-.03,H1=D.roof-.05,k=y=>(y-D.belt)/(D.roof-D.belt),F=y=>lerp(...D.front,k(y))+.035*Math.sin(cl(k(y))*Math.PI),Rr=y=>lerp(...D.rear,k(y))-.04*Math.sin(cl(k(y))*Math.PI),Hf=y=>lerp(...D.half,k(y))+.018*Math.sin(cl(k(y))*Math.PI);
  const S=shell(F,Rr,Hf,mod?8:10),dn=near?18:6,up=lin(near?6:2,H0,H1).map(y=>S.ring(y,dn)),base=S.ring(H1,dn),mx=(F(H1)+Rr(H1))/2;
  for(const [dy,i] of near?[[.022,.012],[.038,.034],[.052,.08],[.066,.2],[.08,.5],[.088,1]]:[[.035,.03],[.06,.2],[.085,1]])up.push(base.map(([x,,z])=>[mx+(x-mx)*(1-i),H1+dy+D.crown-.045,z*(1-i)]));
  K.grid('paint',W,up,[0,.9,0]);
  const y0=D.belt+.035,y1=D.roof-.075,G=0x10171b,rim=mod?B:0xc4c8ca,rk=mod?'trim':'chrome',P0=.10,bp=mod?-.17:-.16;
  const sideWin=[[[bp,y0],[F(y0)-.17,y0],[F(y1)-P0,y1],[bp,y1]],[[Rr(y0)+(mod?.62:.30),y0],[bp-.085,y0],[bp-.085,y1],[Rr(y1)+(mod?.16:.19),y1]]];
  if(suv){const a=-1.18;sideWin[1]=[[a,y0],[bp-.085,y0],[bp-.085,y1],[a,y1]];sideWin.push([[Rr(y0)+.34,y0+.03],[a-.09,y0],[a-.09,y1],[Rr(y1)+.42,y1]]);}
  for(const s of [-1,1])for(const Q of sideWin){if(near)pane(K,S,rk,rim,grow(Q,.014),'z',s,.004,near);pane(K,S,'glass',G,Q,'z',s,near?.0075:.012,near);}
  for(const s of [-1,1]){const w=y=>Hf(y)*(mod?.835:.85),a=y0+(s<0&&!mod?.03:.01),b=y1+.012,Q=[[-w(a),a],[w(a),a],[w(b),b],[-w(b),b]];if(near)pane(K,S,'trim',B,grow(Q,.018),'x',s,.004,near);pane(K,S,'glass',G,Q,'x',s,near?.008:.014,near);}
  const face=(s,z,y)=>s*(L+.012)-s*D.bow*(z/D.W)**2; // nose and tail plane
  const lens=(kind,col,s,zc,yc,rz,ry,off,dome=0,n=2,N=near?22:10)=>{const pt=(t,q)=>{const c=Math.cos(t),v=Math.sin(t),m=Math.pow(Math.pow(Math.abs(c),n)+Math.pow(Math.abs(v),n),-1/n),z=zc+rz*c*m*q,y=yc+ry*v*m*q;return [face(s,z,y)+s*(off+dome*(1-q*q)),y,z];};K.grid(kind,col,(dome||(near&&rz>.15)?[1,.8,.5,.25,0]:[1,.5,0]).map(q=>lin(N,0,Math.PI*2).map(t=>pt(t,q))),[0,yc,0]);};
  const band=(z,x0)=>{const o=[];for(const t of lin(3,x0,L-.1))o.push([t,wid(t)]);const e=wid(L);for(const t of lin(near?12:4,1,-1))o.push([face(1,e*t)-.004,e*t]);for(const t of lin(3,L-.1,x0))o.push([t,-wid(t)]);return o;};
  const bumper=(s,kind,col,y,h,out,x0)=>K.sweep(kind,col,band(0,x0).map(([x,z])=>[s*x,z]),y,h,out,near?8:3);
  if(suv){ // tall nose: a big grille with one star, narrow lamps, dark lower cladding, light bar behind
    for(const s of [-1,1]){bumper(s,'trim',0x1d1f21,.42,.2,.045,L-.42);bumper(s,'paint',W,.60,.17,.05,L-.42);bumper(s,'chrome',0xb9bdc0,.375,.035,.06,L-.36);}
    lens('trim',0x0b0c0d,1,0,.735,.40,.135,.010,.004,7);lens('chrome',0xc4c8ca,1,0,.735,.415,.15,.004,0,7,near?28:12);
    for(const y of near?[.69,.775]:[.735])lens('chrome',0xb4b9bc,1,0,y,.37,.013,.017,.003,9,20);
    if(near){const N=36,ring=(ro,ri)=>K.grid('chrome',0xe3e6e8,[ri,ro].map(q=>lin(N,0,Math.PI*2).map(t=>[face(1,Math.cos(t)*q,.735)+.032,.735+Math.sin(t)*q,Math.cos(t)*q])),[0,.735,0]);ring(.105,.092);
      for(let i=0;i<3;i++){const a=Math.PI/2+i*Math.PI*2/3,b=a+Math.PI/2,p=(r1,w)=>[face(1,0,0)+.034,.735+Math.sin(a)*r1+Math.sin(b)*w,Math.cos(a)*r1+Math.cos(b)*w];K.grid('chrome',0xe3e6e8,[[p(0,.012),p(.097,.002)],[p(0,-.012),p(.097,-.002)]],[0,.735,0]);}}
    for(const s of [-1,1]){lens('chrome',0x8f979b,1,s*.625,.845,.165,.062,.006,0,4);lens('glass',0xd3dde2,1,s*.625,.845,.15,.05,.012,.014,4);lens('chrome',0xf2f6f8,1,s*.625,.886,.13,.008,.026,.002,6);lens('trim',0x121314,1,s*.63,.50,.14,.055,.055,.002,5);
      lens('trim',0x8d120f,-1,s*.60,.935,.20,.062,.008,.012,5);lens('trim',0xd8463c,-1,s*.60,.94,.16,.012,.022,.002,6);lens('chrome',0xc4c8ca,-1,s*.52,.40,.12,.028,.07,.004,5);}
    if(near)lens('chrome',0xc4c8ca,-1,0,.955,.36,.014,.010,.002,9,20);
    for(const s of [-1,1]){const y=D.roof+.012;for(let i=0;i<1;i++)K.box('chrome',0xb9bdc0,1.9,.03,.035,-.72,y,s*.63);for(const x of [-1.62,-.72,.18])K.box('trim',0x2a2d2f,.09,.05,.035,x,y-.03,s*.63);}
    for(const s of [-1,1])for(const x of D.wheels)K.grid('trim',0x232527,[.004,.055].map(e=>lin(near?16:8,.12,Math.PI-.12).map(a=>[x+Math.cos(a)*(D.arch+e),r-.01+Math.sin(a)*(D.arch+e),s*(wid(x)*prof(cl((r+Math.sin(a)*D.arch-sill)/(top(x)-sill)))+.011)])),[x,r,0]);
    K.grid('trim',0x1b1d1f,[0,1].map(k=>[-1,1].map(q=>[-1.86-k*.17,D.roof+.03-k*.01,q*.6])),[0,0,0]);
  }else if(mod){
    for(const s of [-1,1]){bumper(s,'trim',0x232527,.40,.17,.045,L-.42);bumper(s,'paint',W,.535,.13,.05,L-.42);if(near)bumper(s,'trim',B,.545,.03,.058,L-.40);}
    lens('trim',0x0e1011,1,0,.655,.30,.045,.004,0,8);if(near)for(const y of [.635,.655,.675])lens('chrome',0x73797c,1,0,y,.29,.004,.007,0,8,16);
    for(const s of [-1,1]){lens('chrome',0xaab0b3,1,s*.545,.655,.195,.062,.004,0,5);lens('glass',0xc7d2d6,1,s*.525,.655,.165,.054,.008,.012,5);lens('trim',0xd07a1c,1,s*.72,.655,.026,.05,.02,.004,4);
      lens('trim',0x8d1410,-1,s*.57,.76,.19,.075,.006,.012,5);lens('trim',0xc9681a,-1,s*.60,.735,.10,.02,.02,.002,5);lens('trim',0xd9d5cf,-1,s*.44,.735,.045,.02,.021,.002,5);}
    if(near)lens('trim',B,-1,0,.76,.33,.05,.003,0,8);
  }else{
    for(const s of [-1,1]){bumper(s,'chrome',0xc9cdcf,.43,.115,.075,L-.30);if(near)for(const z of [-.42,.42])K.box('trim',B,.03,.13,.05,s*(L+.075),.43,z);}
    lens('trim',0x101213,1,0,.66,.705,.098,.004,0,9);if(near)for(let i=0;i<7;i++)lens('chrome',0xaeb3b5,1,0,.60+i*.02,.45,.003,.009,0,8,16);
    if(near)for(const y of [.565,.755])lens('chrome',0xd2d5d7,1,0,y,.71,.007,.01,.002,9,24);
    for(const s of [-1,1]){lens('chrome',0xd5d8da,1,s*.565,.66,.098,.098,.008,.004);lens('glass',0xccd6d8,1,s*.565,.66,.083,.083,.014,.028);lens('trim',0xd38a2a,1,s*.60,.525,.055,.022,.006,.006,4);
      lens('chrome',0xc9cdcf,-1,s*.62,.68,.072,.115,.004,0,6);lens('trim',0x92150f,-1,s*.62,.65,.06,.072,.008,.01,6);lens('trim',0xc96f1c,-1,s*.62,.755,.06,.028,.008,.008,6);}
  }
  for(const s of [-1,1]){const y=suv?(s>0?.50:.76):s>0?.43:mod?.60:.66,o=suv&&s>0?.075:s>0?.085:.02;lens('trim',0xd9dad5,s,0,y,.26,.056,o,0,12);if(near){lens('trim',0x2b4ea0,s,-s*.235,y,.018,.05,o+.002,0,9,8);for(let i=0;i<7;i++)lens('trim',0x202224,s,-s*(-.15+i*.05),y,.014,.028,o+.002,0,5,8);}}
  if(near){
    // Panel gaps, handles, mouldings, mirrors, wipers
    const line=(P,w=.005,c=0x0c0d0e,off=.0025,kind='trim',zf=sideZ)=>{const Q=[];for(let i=0;i<P.length-1;i++)for(const t of lin(5).slice(i?1:0))Q.push([lerp(P[i][0],P[i+1][0],t),lerp(P[i][1],P[i+1][1],t)]);
      for(const s of [-1,1])K.grid(kind,c,[-1,1].map(e=>Q.map(([x,y],i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,px=x-(b[1]-a[1])/l*w*e,py=y+(b[0]-a[0])/l*w*e;return [bow(px,1*zf(px,py)),py,s*(zf(px,py)+off)];})),[0,.5,0]);};
    const h=x=>top(x)-.012,fx=mod?.80:.70,rx=D.wheels[0]+(mod?.40:.38),b2=bp-.045;
    line([[fx-.02,h(fx)],[fx,.62],[fx-.03,.33],[fx-.08,.285]]);line([[b2,h(b2)],[b2,.285]]);line([[fx-.08,.285],[b2,.285],[rx+.10,.285],[rx+.03,.40],[rx-.10,.62],[rx-.16,h(rx-.1)]]);
    line([[-L+.35,.52],[L-.35,.52]],suv?.05:mod?.022:.006,mod?0x26292b:0xc6cacc,.006,mod?'trim':'chrome');if(!mod)line([[-L+.2,.80],[L-.2,.785]],.003,0xffffff,.004,'paint');
    for(const s of [-1,1])for(const x of [bp+.10,rx+.20]){const y=suv?.93:mod?.80:.79,z=sideZ(x,y);K.box('trim',0x0d0e0f,.13,.035,.006,x,y,s*(z+.001));K.box(mod?'trim':'chrome',mod?0x202325:0xd0d3d5,.115,.016,.02,x,y+.004,s*(z+.014));}
    const cross=(x,z0=.9)=>K.grid('trim',0x0c0d0e,[-.005,.005].map(e=>lin(12,-1,1).map(t=>{const X=x+e+(mod?.05:.0)*(1-t*t),z=t*sideZ(X,top(X))*z0;return [bow(X,z),top(X)+.03*(1-Math.pow(Math.abs(t*z0),2.2))+.0025,z];})),[0,0,0]);
    cross(F(D.belt)+.04);if(!mod)cross(Rr(D.belt)-.05);
    for(const s of [-1,1]){K.grid('trim',0x0c0d0e,[-.004,.004].map(e=>lin(10,F(D.belt)+.04,L-.1).map(x=>{const c=.90,z=sideZ(x,top(x))*c+e;return [bow(x,z),top(x)+.03*(1-Math.pow(c,2.2))*(1-end(x)*.6)+.0025,s*z];})),[0,0,0]);
      const mz=wid(.6)+(mod?.07:.045),my=D.belt+.09,mx2=F(y0)-.27,g=new THREE.SphereGeometry(1,14,10).scale(.055,mod?.068:.055,mod?.10:.075).translate(mx2,my,s*mz);K.add(mod?'paint':'chrome',g,mod?W:0xc9cdcf);
      K.add('glass',new THREE.CircleGeometry(1,16).scale(mod?.085:.062,mod?.055:.044,1).rotateY(-Math.PI/2).translate(mx2-.0565,my,s*mz),0x59666c);K.box('trim',B,.045,.05,.14,mx2+.015,my-.055,s*(mz-.07));
      const wz=s*.28-.06,wy=D.belt+.04,ws=new THREE.BoxGeometry(.012,.014,.44).rotateX(-.09).translate(S.x(wz,wy,1)+.022,wy,wz);K.add('trim',ws,B);}
    K.add('trim',new THREE.CylinderGeometry(.022,.022,.14,10).rotateZ(Math.PI/2).translate(-L-.02,.27,.42),0x4b4d4e);
  }
  return K.done();
}
function bus(near){
  const K=new Kit(),W=0xffffff,B=0x15181a,L=3.45,yb=.42,yr=2.42,k=y=>cl((y-1.15)/(yr-1.15)),F=y=>L-.42*Math.pow(k(y),1.25)+.03*Math.sin(cl((y-yb)/.8)*Math.PI),R=y=>-L+.10*k(y),Hf=y=>1.06-.10*k(y)-.03*cl((.7-y)/.3),S=shell(F,R,Hf,11),d=near?18:6;
  const up=lin(near?14:6,yb,yr).map(y=>S.ring(y,d)),base=S.ring(yr,d),mx=(F(yr)+R(yr))/2;for(const [dy,i] of near?[[.05,.012],[.09,.035],[.12,.08],[.145,.2],[.16,.5],[.17,1]]:[[.08,.03],[.13,.15],[.17,1]])up.push(base.map(([x,,z])=>[mx+(x-mx)*(1-i),yr+dy,z*(1-i)]));
  K.grid('paint',W,up,[0,1.3,0]);K.box('trim',0x0d0e0f,2*L-.3,.2,1.7,0,.42,0);
  const y0=1.33,y1=2.22,G=0x111a1f,win=[[-3.12,-2.05],[-1.97,-.90],[-.82,.25],[.33,1.40]];
  for(const s of [-1,1]){for(const [a,b] of win){const Q=[[a,y0],[b,y0],[b,y1],[a,y1]];if(near)pane(K,S,'trim',B,grow(Q,.022),'z',s,.004,near);pane(K,S,'glass',G,Q,'z',s,near?.009:.015,near);}
    const Q=[[1.55,y0-.06],[F(y0)-.42,y0-.06],[F(y1)-.30,y1],[1.55,y1]];if(near)pane(K,S,'trim',B,grow(Q,.02),'z',s,.004,near);pane(K,S,'glass',G,Q,'z',s,near?.009:.015,near);
    const strip=(x0,x1,y,h,c,o=.005,kind='trim')=>pane(K,S,kind,c,[[x0,y-h/2],[x1,y-h/2],[x1,y+h/2],[x0,y+h/2]],'z',s,o,near);
    strip(-3.2,3.05,1.06,.09,0xa9362b);strip(-3.2,3.05,.60,.05,0x26292b,.014);
    if(near)for(const [x,a,b] of [[1.49,.5,2.28],[2.55,.5,2.24],...(s>0?[[.29,.5,2.28],[1.44,.5,2.28]]:[])])strip(x-.005,x+.005,(a+b)/2,b-a,0x0c0d0e,.0035);
    if(near){strip(1.60,1.75,1.12,.035,0x202325,.02);if(s>0)strip(.42,.57,1.12,.035,0x202325,.02);strip(-3.1,1.4,2.34,.02,0x15181a,.008);}
    for(const x of [-2.1,2.25]){const r=.40,z=S.z(x,.5);K.add('trim',new THREE.CircleGeometry(r+.075,near?28:12).rotateY(s>0?0:Math.PI).translate(x,r+.01,s*(z+.006)),0x0c0d0e);
      const c=new THREE.RingGeometry(r+.07,r+.10,near?28:12,1,0,Math.PI).rotateY(s>0?0:Math.PI).translate(x,r+.01,s*(z+.009));K.add('trim',c,0x26292b);K.wheel(x,r,s*(z-.045),s,near,false);}
    const mz=1.24,m=new THREE.SphereGeometry(1,12,10).scale(.06,.17,.10).translate(2.95,1.62,s*mz);K.add('trim',m,B);K.box('trim',B,.04,.04,.24,2.93,1.5,s*1.1);
    K.add('glass',new THREE.CircleGeometry(1,14).scale(.08,.14,1).rotateY(-Math.PI/2).translate(2.889,1.62,s*mz),0x5b686e);
  }
  const fr=(kind,col,s,z0,z1,a,b,o)=>pane(K,S,kind,col,[[z0,a],[z1,a],[z1,b],[z0,b]],'x',s,o,near);
  if(near)fr('trim',B,1,-.865,.865,1.24,2.27,.004);fr('glass',G,1,-.835,.835,1.27,2.23,.012);fr('glass',G,-1,-.80,.80,1.38,2.18,.012);
  fr('trim',0x1a1d1f,1,-.62,.62,.74,.92,.006);if(near)for(const y of [.79,.83,.87])fr('chrome',0x9da2a5,1,-.58,.58,y-.005,y+.005,.012);
  for(const s of [-1,1]){fr('chrome',0xb9bec1,1,...(s>0?[.65,.95]:[-.95,-.65]),.73,.94,.008);fr('glass',0xc9d3d6,1,...(s>0?[.67,.88]:[-.88,-.67]),.75,.92,.016);fr('trim',0xcf7b1f,1,...(s>0?[.89,.95]:[-.95,-.89]),.75,.92,.017);
    fr('trim',0x92150f,-1,...(s>0?[.80,.94]:[-.94,-.80]),.90,1.15,.012);fr('trim',0xc96f1c,-1,...(s>0?[.80,.94]:[-.94,-.80]),1.16,1.24,.012);
    const P=[];for(const t of lin(3,L-.45,L-.12))P.push([s*t,S.z(s*t,.5)]);for(const t of lin(12,.93,-.93))P.push([S.x(t,.5,s),t]);for(const t of lin(3,L-.12,L-.45))P.push([s*t,-S.z(s*t,.5)]);K.sweep('trim',0x2a2d2f,P,.5,.24,.075,near?8:3);
    fr('trim',0xd9dad5,s,-.26,.26,.45,.56,s>0?.082:.082);}
  if(near)fr('trim',0x0c0d0e,-1,-.004,.004,.64,2.3,.006);
  fr('trim',0x1c2b22,1,-.55,.55,2.29,2.41,.02);
  return K.done();
}
export const carParts=(type,near)=>type==='bus'?bus(near):car(type,near);
