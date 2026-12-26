// The two bronzes of Vynohradiv, modelled after photographs of the real ones.
// Мішко-бачі (М. Колодко, 2011): a winemaker in a quilted jerkin, hat with a feather, long apron and strapped boots pulls the bar of a screw press.
// Ілдіка (2012): a girl who treads grapes in a hooped tub over an eight-sided sandstone well; heads of Bacchus on wrought consoles pour the water.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {sculpt} from './people.js?v=42c4f4de';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),lite=!!globalThis.__touch,seg=n=>lite?Math.max(5,Math.round(n*.6)):n,TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
// ---- modelling tools: everything is position + normal, not indexed
const plain=g=>{const q=g.index?g.toNonIndexed():g;for(const k of Object.keys(q.attributes))if(k!=='position'&&k!=='normal')q.deleteAttribute(k);return q;},join=L=>mergeGeometries(L.flat(9).map(plain));
const at=(g,x,y,z)=>g.translate(x,y,z),box=(w,h,d,x=0,y=0,z=0)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),cyl=(a,b,h,x=0,y=0,z=0,s=24,open=false)=>new THREE.CylinderGeometry(a,b,h,seg(s),1,open).translate(x,y+h/2,z),
 ball=(r,x=0,y=0,z=0,sx=1,sy=1,sz=1,n=12)=>new THREE.SphereGeometry(r,seg(n),seg(n)-3).scale(sx,sy,sz).translate(x,y,z),torus=(r,t,x=0,y=0,z=0,n=40,arc=TAU)=>new THREE.TorusGeometry(r,t,seg(9),seg(n),arc).rotateX(Math.PI/2).translate(x,y,z),
 lathe=(pts,n=32)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),seg(n));
// A surface through rings of points; f(u around 0..1, v along 0..1) gives a point.
function skin(f,nu,nv,caps=true){
  nu=seg(nu);nv=Math.max(2,seg(nv));const P=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(...f(i===nu?0:i/nu,j/nv).toArray());
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,b,a+1,b,b+1,a+1);}
  if(caps)for(const j of [0,nv]){const c=V(0,0,0);for(let i=0;i<nu;i++)c.add(V().fromArray?new THREE.Vector3().fromArray(P,(j*(nu+1)+i)*3):c);c.divideScalar(nu);const k=P.length/3;P.push(...c.toArray());for(let i=0;i<nu;i++){const a=j*(nu+1)+i;j?I.push(a,k,a+1):I.push(a,a+1,k);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  // one normal along the seam
  const N=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,n=new THREE.Vector3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,...n.toArray());N.setXYZ(b,...n.toArray());}return g;
}
// A tube along points with its own radius at every place; flat < 1 squeezes it.
function limb(pts,rad,nu=16,nv=24,bump=null){
  const c=new THREE.CatmullRomCurve3(pts,false,'centripetal'),R=Array.isArray(rad)?t=>{const k=t*(rad.length-1),i=Math.min(rad.length-2,Math.floor(k));return mix(rad[i],rad[i+1],ease(k-i));}:typeof rad==='number'?()=>rad:rad,F=[],n=Math.max(2,seg(nv));
  let side=V(0,0,1);const T0=c.getTangent(0);if(Math.abs(T0.z)>.9)side=V(1,0,0);
  for(let j=0;j<=n;j++){const p=c.getPoint(j/n),t=c.getTangent(j/n);side=side.clone().sub(t.clone().multiplyScalar(side.dot(t))).normalize();F.push([p,side.clone(),t.clone().cross(side).normalize()]);}
  return skin((u,v)=>{const [p,a,b]=F[Math.round(v*n)],q=u*TAU,r=R(v)*(1+(bump?bump(u,v):0));return p.clone().addScaledVector(a,Math.cos(q)*r).addScaledVector(b,-Math.sin(q)*r);},nu,nv);
}
const sn=(x,y,z)=>Math.sin(x*1.7+Math.sin(y*2.3))*Math.sin(y*1.9+Math.sin(z*1.3))+.5*Math.sin(x*4.1+z*3.7)*Math.sin(y*4.7-x*1.1);
function rough(g,k,f=9){const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const d=sn(p.getX(i)*f,p.getY(i)*f,p.getZ(i)*f)*k;p.setXYZ(i,p.getX(i)+n.getX(i)*d,p.getY(i)+n.getY(i)*d,p.getZ(i)+n.getZ(i)*d);}return g;}
const place=(g,p,q,s=1)=>g.applyMatrix4(new THREE.Matrix4().compose(p,q||new THREE.Quaternion(),V(s,s,s)));
// ---- bronze and stone: colour, verdigris and the marks of the sculptor's fingers are computed for every pixel
const NOISE=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.1+3.)*.3+n3(p*4.3+7.)*.2;}`;
function cast(o,look,relief){
  const m=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,...o});
  m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vO,vNo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vNo=normal;');
    s.fragmentShader='varying vec3 vO,vNo;\n'+NOISE+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat pt=0.;'+look).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.86,pt);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-.8*pt;')
      .replace('#include <normal_fragment_maps>',`{float d=length(vViewPosition);if(d<26.){float h=(${relief})*smoothstep(26.,9.,d);vec3 s=dFdx(-vViewPosition),t=dFdy(-vViewPosition),a=cross(t,normal),b=cross(normal,s);float e=dot(s,a);normal=normalize(abs(e)*normal-sign(e)*(dFdx(h)*a+dFdy(h)*b));}}`);};
  m.customProgramCacheKey=()=>look+relief;return m;
}
const bronze=k=>cast({color:0x51443c,roughness:.5,metalness:.7,envMapIntensity:2.6},`{float q=fb(vO*6.)*.8+fb(vO*vec3(26.,9.,26.))*.32;pt=smoothstep(${(.74-k*.5).toFixed(2)},${(1.12-k*.42).toFixed(2)},q+.1*vNo.y);diffuseColor.rgb=mix(diffuseColor.rgb*(.75+.7*fb(vO*21.)),mix(vec3(.05,.15,.125),vec3(.125,.31,.255),fb(vO*15.)),pt);}`,'fb(vO*46.)*.0045+fb(vO*150.)*.0012');
const sand=()=>cast({color:0xb99c74,roughness:.92,metalness:0},`{float q=fb(vO*3.2),w=fb(vO*vec3(16.,3.,16.));diffuseColor.rgb*=.72+.5*q;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.23,.16),smoothstep(.6,.85,w)*.45);}`,'fb(vO*vec3(24.,60.,24.))*.006-smoothstep(.62,.7,n3(vO*vec3(38.,70.,38.)))*.004');
// ---- shared anatomy
const mid=(a,b,t)=>a.clone().lerp(b,t);
function fist(p,axis,back,r=.021,k=1){ // four fingers and a thumb closed around a bar at p
  const L=[],z=axis.clone().normalize(),y=back.clone().sub(z.clone().multiplyScalar(back.dot(z))).normalize(),x=y.clone().cross(z),M=new THREE.Matrix4().makeBasis(x,y,z).setPosition(p);
  for(let i=0;i<4;i++){const o=(-.036+i*.0235)*k;for(const [a,b,w] of [[-.55,1.15,.0128],[1.05,2.6,.0118],[2.5,3.9,.0108]]){const q=[];for(let j=0;j<=4;j++){const t=mix(a,b,j/4),R=r+.0115;q.push(V(Math.sin(t)*R*k,Math.cos(t)*R*k,o));}L.push(limb(q,[w*k,w*1.08*k,w*k],9,5));}L.push(ball(.0135*k,Math.sin(1.1)*(r+.013)*k,Math.cos(1.1)*(r+.013)*k,o,1,1,1,8));}
  L.push(ball(.042*k,-.012*k,(r+.02)*k,0,.85,.55,1.12,14),limb([V(-.03,r+.014,-.03),V(-.036,.006,-.046),V(-.012,-r-.008,-.05),V(.012,-r-.004,-.046)].map(v=>v.multiplyScalar(k)),[.017*k,.0145*k,.013*k,.011*k],9,9));
  return join(L).applyMatrix4(M);
}
function openHand(p,dir,palm,k=1,curl=.5){ // an open hand: dir along the fingers, palm = where the palm looks
  const L=[],y=dir.clone().normalize(),z=palm.clone().sub(y.clone().multiplyScalar(palm.dot(y))).normalize(),x=y.clone().cross(z),M=new THREE.Matrix4().makeBasis(x,y,z).setPosition(p);
  L.push(ball(.04,0,.038,0,.86,1.12,.42,14));for(let i=0;i<4;i++){const o=-.027+i*.018,l=[.058,.068,.064,.05][i],c=curl*(.7+i*.15);L.push(limb([V(o,.07,0),V(o*1.15,.07+l*.5,l*.18*c),V(o*1.2,.07+l*.92,l*.62*c),V(o*1.15,.07+l*(1.18-c*.3),l*1.1*c)],[.0092,.0088,.0078,.0055],8,10));}
  L.push(limb([V(-.026,.018,.004),V(-.05,.04,.012),V(-.058,.068,.022),V(-.054,.088,.03)],[.014,.011,.0095,.006],8,10));return join(L).applyMatrix4(M.multiply(new THREE.Matrix4().makeScale(k,k,k)));
}
// ====================================================================================================
export function mishko(E,x,z){
  const root=new THREE.Group(),S=1.1;root.scale.setScalar(S);
  const setts=new THREE.Mesh(paving(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}));setts.scale.setScalar(1/S);setts.receiveShadow=true;root.add(setts);
  // ---------- the press
  const F=[],bh=.13,Y=Math.PI*2/11;
  for(let i=0;i<11;i++){const a0=i*Y+.012,a1=(i+1)*Y-.012,sh=new THREE.Shape();sh.absarc(0,0,.585,a0,a1,false);sh.absarc(0,0,.335,a1,a0,true);F.push(new THREE.ExtrudeGeometry(sh,{depth:bh-.02,bevelEnabled:true,bevelSize:.008,bevelThickness:.01,bevelSegments:2,curveSegments:6}).rotateX(-Math.PI/2).translate(0,.01,0));
    for(let k=1;k<4;k++){const a=mix(a0,a1,k/4);F.push(new THREE.BoxGeometry(.235,.004,.004).translate(.46,bh+.001,0).rotateY(-a));}}
  F.push(cyl(.575,.585,bh-.035,0,0,0,48),torus(.588,.006,0,bh*.3,0,56),torus(.588,.006,0,bh*.72,0,56));
  // basket: single staves with gaps, wavy tops, wood grain, three hoops with rivets
  const n=17,r0=.262,y0=.1,H=.62;for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,w=TAU/n*r0*.455,h=H+Math.sin(i*5.3)*.012;
    F.push(skin((u,v)=>{const q=u*TAU,X=Math.sign(Math.cos(q))*Math.pow(Math.abs(Math.cos(q)),.35)*w,Z=Math.sign(Math.sin(q))*Math.pow(Math.abs(Math.sin(q)),.35)*.0125+Math.sin(X*420+i*9)*.0011,b=1+.045*Math.sin(v*Math.PI);return V(X*b,y0+v*h,r0*b+Z).applyAxisAngle(V(0,1,0),a);},22,9));}
  for(const y of [.2,.45,.63]){const q=(y-y0)/H,R=r0*(1+.045*Math.sin(q*Math.PI))+.014;F.push(new THREE.CylinderGeometry(R,R,.026,seg(56),1,true).translate(0,y,0),torus(R,.0035,0,y+.013,0,56),torus(R,.0035,0,y-.013,0,56));for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;F.push(ball(.0062,Math.sin(a)*(R+.002),y,Math.cos(a)*(R+.002),1,1,1,7));}}
  F.push(cyl(.245,.245,.03,0,.44,0,30));for(let i=0;i<(lite?50:130);i++){const a=i*2.4,r=.232*Math.sqrt(i/130);F.push(ball(.017,Math.cos(a)*r,.475+Math.sin(i*1.7)*.01,Math.sin(a)*r,1,1,1,6));} // what is left of the grapes
  // pillars, arch and the nut of the screw; the line of the pillars runs from the front left to the back right
  const pa=.42,dir=V(Math.cos(pa),0,-Math.sin(pa)),R=.435,top=.665;
  for(const s of [-1,1]){const c=dir.clone().multiplyScalar(R*s),q=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),pa),L=[box(.17,.022,.15,0,bh+.011,0),box(.13,.02,.115,0,bh+.032,0)];
    L.push(skin((u,v)=>{const a=u*TAU,p=Math.pow(Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),-.72),w=(.043+.02*Math.pow(1-v,5)+.012*Math.pow(v,8))*p;return V(Math.cos(a)*w*1.1,bh+.04+v*(top-bh-.07),Math.sin(a)*w*.92);},28,16),box(.028,top-bh-.2,.1,0,(top+bh)/2,0),box(.135,.03,.12,0,top-.022,0),box(.16,.022,.142,0,top+.004,0),box(.12,.03,.105,0,top+.028,0));
    for(const [i,k] of [[-1,-1],[-1,1],[1,-1],[1,1]])L.push(cyl(.011,.011,.014,i*.066,bh+.02,k*.056,6),cyl(.006,.006,.022,i*.066,bh+.02,k*.056,8));for(const k of [-1,1])L.push(limb([V(0,bh+.03,k*.07),V(0,bh+.07,k*.052),V(0,bh+.13,k*.042)],[.02,.013,.006],8,8));
    F.push(place(join(L),c,q));
    F.push(limb([c.clone().setY(top+.03),c.clone().multiplyScalar(.94).setY(top+.13),c.clone().multiplyScalar(.68).setY(top+.265),c.clone().multiplyScalar(.36).setY(top+.335),c.clone().multiplyScalar(.12).setY(top+.35)],[.05,.04,.034,.034,.042],18,28,(u,v)=>.1*Math.pow(Math.abs(Math.cos(u*TAU)),6)));}
  F.push(cyl(.066,.07,.05,0,top+.305,0),cyl(.082,.082,.03,0,top+.35,0,6),cyl(.058,.066,.05,0,top+.38,0),cyl(.03,.03,.95,0,.17,0,16));
  { // the thread of the screw
    const p=[],t=34;for(let i=0;i<=t*10;i++){const a=i/10*TAU;p.push(V(Math.cos(a)*.034,.46+i/(t*10)*.62,Math.sin(a)*.034));}F.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),lite?340:900,.0068,5));}
  for(let i=0;i<24;i++){const a=i*2.4,r=.27+.05*((i*7)%5)/5;F.push(ball(.012+.006*(i%3),Math.cos(a)*r,bh*.55,Math.sin(a)*r,1.6,.5,1,6));} // leaves in the groove
  const press=new THREE.Mesh(rough(join(F),.0012,40),bronze(.98));press.castShadow=press.receiveShadow=true;root.add(press);
  // ---------- everything that turns: the hub, the bar and the man
  const by=1.2,turn=new THREE.Group(),B=[],G=[];
  G.push(cyl(.05,.058,.06,0,by-.11,0),cyl(.064,.05,.035,0,by-.06,0),cyl(.056,.056,.1,0,by-.035,0),cyl(.068,.064,.022,0,by+.06,0),torus(.057,.006,0,by-.03,0,24));for(let i=0;i<8;i++)G.push(box(.006,.06,.012,.057*Math.cos(i*.785),by+.01,.057*Math.sin(i*.785)));
  B.push(limb([V(-.86,by,0),V(-.3,by,0),V(.3,by,0),V(.78,by,0)],t=>.0185+.0012*Math.sin(t*40),14,40),cyl(.026,.026,.075,0,-.0375,0,18).rotateZ(Math.PI/2).translate(-.86,by,0),cyl(.028,.028,.09,0,-.045,0,18).rotateZ(Math.PI/2).translate(.78,by,0));for(const a of [-.825,-.895,.738,.822])B.push(torus(.0275,.004,0,0,0,18).rotateZ(Math.PI/2).translate(a,by,0));
  const O=V(-.37,0,-.53),K=1.06,loc=(x,y,z)=>V(x,y,z).sub(O).divideScalar(K),hr=loc(-.7,by+.055,-.045),hl=loc(-.5,by+.06,-.045);
  const {head,J}=sculpt('Male_Adult_05',{lean:-.1,bend:.1,twist:-.12,sway:.1,nod:.36,look:.42,bob:-.06},{handR:[hr,V(-.7,-.8,-.1)],handL:[hl,V(.45,-.9,.1)],footR:[loc(-.74,.1,-.04),V(-.3,0,1)],footL:[loc(-.02,.1,-.8),V(.5,0,1)]});
  const M=[head],p=k=>J[k].p.clone(),pel=p('Pelvis'),ch=p('Spine2'),nk=p('Neck'),hd=J.Head,tq=J.Spine2.q,pq=J.Pelvis.q;
  // jerkin: quilted in squares, a seam with buttons down the front, a belt of rolled cloth
  const ax=[pel.clone().add(V(0,.0,0)),p('Spine'),p('Spine1'),ch.clone(),mid(ch,nk,.55),nk.clone().add(V(0,.005,.0))],W=[.188,.178,.19,.212,.178,.07],Dp=[.135,.128,.138,.142,.112,.066],curve=new THREE.CatmullRomCurve3(ax);
  const lerpA=(A,t)=>{const k=t*(A.length-1),i=Math.min(A.length-2,Math.floor(k));return mix(A[i],A[i+1],ease(k-i));};
  M.push(skin((u,v)=>{const a=u*TAU,q=new THREE.Quaternion().slerpQuaternions(pq,tq,Math.min(1,v*1.5)),c=curve.getPoint(v),e=Math.pow(Math.abs(Math.cos(a)),.1),gx=Math.abs(((u*22)%1)-.5),gy=Math.abs(((v*11)%1)-.5),quilt=v>.08&&v<.86?.0065*(Math.pow(1-Math.pow(gx*2,6),1)*Math.pow(1-Math.pow(gy*2,6),1)):0,fr=Math.sin(a)>.985?.006:0;
    return c.add(V(Math.cos(a)*(lerpA(W,v)+quilt+.004*Math.sin(v*31+a*3)),0,Math.sin(a)*(lerpA(Dp,v)+quilt+fr+.004*Math.sin(v*27+a*2))).applyQuaternion(q));},lite?40:110,lite?30:72));
  for(let i=0;i<8;i++){const v=.12+i*.092,q=new THREE.Quaternion().slerpQuaternions(pq,tq,Math.min(1,v*1.5));M.push(ball(.0095,...curve.getPoint(v).add(V(0,0,lerpA(Dp,v)+.013).applyQuaternion(q)).toArray(),1,1,.7,9));}
  for(const [y,r,t] of [[.055,1.05,.017],[.03,1.075,.02],[.082,1.02,.012]])M.push(limb(Array.from({length:17},(_,i)=>{const a=i/16*TAU;return curve.getPoint(y).add(V(Math.cos(a)*.19*r,.006*Math.sin(a*3),Math.sin(a)*.138*r).applyQuaternion(pq));}),t,10,48,(u,v)=>.14*Math.sin(v*60+u*6)));
  M.push(limb(Array.from({length:13},(_,i)=>{const a=-.6+i/12*(TAU-.55)+Math.PI/2+.28;return nk.clone().add(V(Math.cos(a)*.074,.012-.01*Math.cos(a*2),Math.sin(a)*.074+.004).applyQuaternion(tq));}),[.012,.017,.017,.012],9,30));
  // sleeves rolled up over the elbows, bare forearms, hands on the bar
  for(const s of ['R_','L_']){const a=p(s+'UpperArm'),b=p(s+'Forearm'),c=p(s+'Hand'),out=a.clone().sub(ch).setY(0).normalize(),up=mid(a,b,.86);
    M.push(limb([mid(a,ch,.36).add(V(0,-.01,0)),a.clone().addScaledVector(out,.004),mid(a,b,.45),up],[.082,.09,.078,.071],22,30,(u,v)=>.05*Math.sin(v*24+Math.sin(u*TAU)*2.2)+.04*Math.sin(u*TAU*3+v*9)));
    const ar=b.clone().sub(a).normalize(),qq=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),ar);for(const [k,r,t] of [[.8,.071,.018],[.88,.069,.02],[.955,.064,.017]])M.push(rough(place(torus(r,t,0,0,0,26),mid(a,b,k),qq),.006,28));
    M.push(limb([mid(a,b,.8),b,mid(b,c,.3),mid(b,c,.68),c.clone(),c.clone().add(c.clone().sub(b).normalize().multiplyScalar(.025))],[.05,.05,.054,.041,.031,.03],18,32,(u,v)=>.05*Math.sin(u*TAU*2+v*5)));
    const bar=V(s==='R_'?-.7:-.5,by,0).sub(O).divideScalar(K);M.push(fist(bar,V(1,0,0),c.clone().sub(bar).add(V(0,.03,0)),.02,1.18));M.push(limb([c.clone(),mid(c,bar,.55).add(V(0,.012,0))],[.03,.034],12,6));}
  // the long apron with deep folds, open at the back
  const kr=p('R_Calf'),kl=p('L_Calf'),low=mid(kr,kl,.5).setY(.33),wx=Math.abs(kr.x-kl.x)/2+.135,wz=Math.abs(kr.z-kl.z)/2+.12,tw=Math.atan2(kl.z-kr.z,kl.x-kr.x);
  M.push(skin((u,v)=>{const a=u*TAU,e=ease(Math.min(1,v*1.08)),c=curve.getPoint(.04).lerp(low,v),fold=v*v*(.02*Math.sin(a*7+v*2.2)+.013*Math.sin(a*13-v*3.1)+.008*Math.sin(a*23))+.01*Math.sin(v*11+a*2)*v,X=mix(.192,Math.max(.21,wx*.93),e)+fold,Z=mix(.14,Math.max(.2,wz*.8),e)+fold;
    return c.add(V(Math.cos(a)*X,v>.98?.004*Math.sin(a*9):0,Math.sin(a)*Z).applyAxisAngle(V(0,1,0),-tw*.55*e));},lite?44:120,lite?16:44,false));
  { // hem and the tie of the apron
    M.push(limb(Array.from({length:49},(_,i)=>{const a=i/48*TAU,f=.02*Math.sin(a*7+2.2)+.013*Math.sin(a*13-3.1)+.008*Math.sin(a*23)+.01*Math.sin(11+a*2);return low.clone().add(V(Math.cos(a)*(Math.max(.21,wx*.93)+f),0,Math.sin(a)*(Math.max(.2,wz*.8)+f)).applyAxisAngle(V(0,1,0),-tw*.55));}),.0075,7,lite?48:140));}
  // boots: straps wound from the ankle to the knee, a pointed toe, a heel
  for(const s of ['R_','L_']){const k=p(s+'Calf'),f=p(s+'Foot'),d=s==='R_'?V(-.38,0,.92):V(.5,0,.86),fl=f.clone().setY(0);
    M.push(limb([k.clone().add(V(0,.05,0)),mid(k,f,.25),mid(k,f,.6),f.clone().add(V(0,.03,0)),f.clone().add(V(0,-.045,0))],[.07,.075,.064,.052,.056],20,34,(u,v)=>.035*Math.sin(v*46+Math.sin(u*TAU)*1.4)));
    const dn=f.clone().sub(k).normalize(),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dn);for(let i=0;i<9;i++){const t=.2+i*.085,r=mix(.077,.056,t);M.push(place(torus(r,.0085,0,0,0,24).rotateX(.16*(i%2?1:-1)),mid(k,f,t),q));}
    const toe=fl.clone().addScaledVector(d,.2),heel=fl.clone().addScaledVector(d,-.055);
    M.push(limb([heel.clone().setY(.05),fl.clone().setY(.062).addScaledVector(d,.02),fl.clone().setY(.05).addScaledVector(d,.1),toe.clone().setY(.034),toe.clone().setY(.03).addScaledVector(d,.045)],[.04,.053,.047,.036,.012],18,26),limb([heel.clone().setY(.012),fl.clone().setY(.011).addScaledVector(d,.07),toe.clone().setY(.011).addScaledVector(d,.035)],[.04,.046,.022],14,14));
    for(const o of [.04,.075,.11])M.push(place(torus(.05-o*.06,.007,0,0,0,20).rotateX(Math.PI/2),fl.clone().setY(.045).addScaledVector(d,o),new THREE.Quaternion().setFromUnitVectors(V(0,0,1),d)));}
  // head: moustache, short beard, hair over the ears, the hat pulled down to one side with its feather
  const H0=[],h=(x,y,z)=>V(x,y,z);
  for(const s of [-1,1]){for(let i=0;i<5;i++)H0.push(limb([h(s*.004,.042-i*.002,.106),h(s*(.022+i*.002),.036-i*.004,.108-i*.001),h(s*(.043+i*.002),.026-i*.004,.092),h(s*(.058+i*.002),.03-i*.003,.076)],[.004,.0072,.006,.002],7,12));
    for(let i=0;i<8;i++)H0.push(limb([h(s*.07,.115-i*.012,.03-i*.012),h(s*.082,.085-i*.013,.022-i*.013),h(s*.079,.05-i*.01,.02-i*.014)],[.012,.012,.004],7,8));}
  for(let i=0;i<34;i++){const a=-1.15+(i%12)/11*2.3,row=Math.floor(i/12);H0.push(limb([h(Math.sin(a)*(.058-row*.012),.006-row*.012+.02*Math.abs(Math.sin(a)),.026+Math.cos(a)*(.062-row*.01)),h(Math.sin(a)*(.054-row*.012),-.018-row*.012,.032+Math.cos(a)*(.07-row*.012)),h(Math.sin(a)*(.036-row*.01),-.045-row*.008,.04+Math.cos(a)*(.062-row*.01))],[.008,.009,.0025],6,8));}
  const hat=[lathe([[0,.1],[.07,.102],[.092,.092],[.1,.06],[.104,.012],[.112,.0],[.16,-.008],[.198,-.002],[.206,.006],[.2,.012],[.16,.004],[.115,.013]],48)];{const q=hat[0].attributes.position;for(let i=0;i<q.count;i++){const X=q.getX(i),Z=q.getZ(i),r=Math.hypot(X,Z);if(r>.11){const a=Math.atan2(Z,X);q.setY(i,q.getY(i)+(r-.11)*(.32*Math.sin(a*2+.6)-.22)+.004*Math.sin(a*9));}else if(q.getY(i)>.08)q.setY(i,q.getY(i)-.018*Math.exp(-(X*X)/.0009));}hat[0].computeVertexNormals();}
  hat.push(torus(.107,.0075,0,.02,0,40),torus(.106,.006,0,.034,0,40),torus(.106,.0055,0,.046,0,40));
  {const f=[h(-.1,.03,-.02),h(-.125,.09,-.05),h(-.115,.15,-.09),h(-.07,.185,-.12),h(-.02,.17,-.135)],c=new THREE.CatmullRomCurve3(f);hat.push(limb(f,[.006,.005,.004,.002],7,20));for(let i=0;i<(lite?22:46);i++){const t=.12+i/46*.86,o=c.getPoint(t),d=c.getTangent(t),s=i%2?1:-1;hat.push(limb([o,o.clone().addScaledVector(d,.018).add(h(s*.012,.004,-.006)),o.clone().addScaledVector(d,.032).add(h(s*.03*(1-t*.5),-.006,-.004))],[.0045,.0055,.0012],5,6));}}
  H0.push(place(rough(join(hat),.0016,30),h(.004,.158,.008),new THREE.Quaternion().setFromEuler(new THREE.Euler(.1,0,-.16))));
  M.push(place(join(H0),hd.p,hd.q));
  const body=rough(join(M),.0022,17).applyMatrix4(new THREE.Matrix4().compose(O,new THREE.Quaternion(),V(K,K,K)));
  const man=new THREE.Mesh(body,bronze(.36)),rod=new THREE.Mesh(join(B),new THREE.MeshStandardMaterial({color:0x8a6248,roughness:.34,metalness:.85,envMapIntensity:3})),hub=new THREE.Mesh(join(G),bronze(.6));
  for(const m of [man,rod,hub]){m.castShadow=m.receiveShadow=true;turn.add(m);}root.add(turn);
  { // the bronze plate in the paving
    const c=document.createElement('canvas');c.width=512;c.height=300;const g=c.getContext('2d');g.fillStyle='#3a332c';g.fillRect(0,0,512,300);g.strokeStyle='#a08a62';g.lineWidth=5;g.strokeRect(14,14,484,272);g.fillStyle='#cbb487';g.textAlign='center';g.font='700 58px Georgia,serif';g.fillText('ВИНОРОБ',256,110);g.font='italic 38px Georgia,serif';g.fillText('Мішко-бачі',256,170);g.font='32px Georgia,serif';g.fillText('Севлюш · 2011',256,226);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.BoxGeometry(.5,.03,.3),[0,1,2,3,4,5].map(i=>new THREE.MeshStandardMaterial(i===2?{map:t,roughness:.45,metalness:.5}:{color:0x3a332c,roughness:.5,metalness:.6})));m.position.set(.72,.035,.86);m.rotation.y=.35;m.receiveShadow=true;root.add(m);}
  root.position.set(x,E.groundAt(x,z)-.02,z);root.rotation.y=Math.PI/2;E.scene.add(root);ringWall(E,x,z,.72,1.4);
  return {group:root,turn,x,z};
}
function ringWall(E,x,z,r,h,n=12){const y=E.groundAt(x,z);for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;E.dynamicWalls.push([x+Math.cos(a)*r,z+Math.sin(a)*r,x+Math.cos(b)*r,z+Math.sin(b)*r,y+h]);}}
function paving(){ // rings of small stone setts around the press
  const L=[];let s=9;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  for(let k=0;k<(lite?9:15);k++){const r=.12+k*.155,n=Math.max(4,Math.round(TAU*(r+.07)/.15));for(let i=0;i<n;i++){const a=(i+(k%2)*.5)/n*TAU,w=TAU*(r+.07)/n*.9,g=new THREE.BoxGeometry(w,.05,.138).toNonIndexed(),p=g.attributes.position;for(let j=0;j<p.count;j++)if(p.getY(j)>0){p.setX(j,p.getX(j)*.88);p.setZ(j,p.getZ(j)*.86);}g.computeVertexNormals();g.deleteAttribute('uv');g.translate(0,-.012+rnd()*.007,r+.07).rotateY(a);
    const c=new THREE.Color(0x77736c).multiplyScalar(.78+rnd()*.5),C=new Float32Array(p.count*3);for(let j=0;j<p.count;j++)c.toArray(C,j*3);g.setAttribute('color',new THREE.BufferAttribute(C,3));L.push(g);}}
  return mergeGeometries(L);
}
// ====================================================================================================
export function ildika(E,x,z){
  const root=new THREE.Group(),St=[],Br=[],Pa=[],stone=sand(),oct=(r1,r2,h,y)=>new THREE.CylinderGeometry(r1,r2,h,8).rotateY(Math.PI/8).translate(0,y+h/2,0).toNonIndexed();
  const flat=g=>{g.computeVertexNormals();return g;},ap=Math.cos(Math.PI/8);
  // ---------- the basin
  const pale=[];pale.push(flat(oct(3.7,3.9,.14,0)),flat(oct(3.35,3.42,.14,.14)));
  for(let i=0;i<8;i++){const a=i/8*TAU,r=2.83;for(const g of [box(2.42,.62,.3,0,.58,r),box(2.56,.05,.4,0,.89,r),box(2.6,.07,.47,0,.945,r),box(2.5,.04,.4,0,.99,r),box(2.44,.08,.36,0,.31,r),box(1.72,.36,.03,0,.59,r+.15),box(1.5,.24,.03,0,.59,r+.165)])pale.push(flat(g.rotateY(a).toNonIndexed()));
    for(const s of [-1,1])pale.push(flat(box(.2,.56,.07,s*1.06,.6,r+.15).rotateY(a).toNonIndexed()));}
  // ---------- the well: eight pointed niches between short columns
  St.push(flat(oct(1.0,1.06,.2,.3)),flat(oct(.9,.98,.1,.5)),flat(oct(.84,.9,.07,.6)),flat(oct(.6,.64,1.6,.6)));
  const Rb=.74,W=2*Rb*Math.tan(Math.PI/8);
  for(let i=0;i<8;i++){const a=i/8*TAU,L=[],w=W/2,o=.185,sp=1.5,topY=2.17,sh=new THREE.Shape();sh.moveTo(-w,.66);sh.lineTo(w,.66);sh.lineTo(w,topY);sh.lineTo(-w,topY);sh.closePath();
    const arch=(o,lo)=>{const P=[[-o,lo],[-o,sp]];for(let k=1;k<=9;k++){const t=k/9;P.push([-o+o*(1-Math.cos(t*Math.PI/2))*1,sp+Math.sin(t*Math.PI/2)*.34*(1-.12*Math.sin(t*Math.PI))]);}for(let k=8;k>=0;k--){const t=k/9;P.push([o-o*(1-Math.cos(t*Math.PI/2)),sp+Math.sin(t*Math.PI/2)*.34*(1-.12*Math.sin(t*Math.PI))]);}P.push([o,lo]);return P;};
    sh.holes.push(new THREE.Path(arch(o,.78).reverse().map(p=>new THREE.Vector2(...p))));L.push(new THREE.ExtrudeGeometry(sh,{depth:.14,bevelEnabled:false,curveSegments:4}).translate(0,0,Rb-.14));
    for(const [q,t] of [[o+.012,.016],[o+.05,.012]])L.push(limb(arch(q,.8).map(p=>V(p[0],p[1],Rb+.006)),t,9,60));
    L.push(box(o*2+.1,.05,.12,0,.79,Rb-.03));
    St.push(join(L).rotateY(a));
    const c=[lathe([[0,.66],[.105,.66],[.105,.72],[.085,.74],[.092,.77],[.07,.8],[.066,1.36],[.08,1.375],[.066,1.39],[.074,1.42],[.1,1.47],[.112,1.5],[.112,1.54],[0,1.54]],24)];St.push(join(c).translate(0,0,Rb/ap-.02).rotateY(a+Math.PI/8));}
  St.push(flat(oct(.86,.8,.06,2.15)),flat(oct(.93,.86,.07,2.21)),flat(oct(.985,.95,.06,2.28)),flat(oct(1.0,1.0,.05,2.34)),flat(oct(.93,.98,.05,2.39)));
  // garland: vine leaves and bunches between two mouldings
  St.push(torus(.8,.1,0,2.53,0,64),torus(.77,.045,0,2.44,0,64),torus(.7,.04,0,2.63,0,64));
  const leaf=(k=1)=>{const P=[];const sh=(a)=>.1*k*(.66+.24*Math.cos(a*5)+.1*Math.cos(a));return skin((u,v)=>{const a=u*TAU,r=sh(a)*v;return V(Math.sin(a)*r,Math.cos(a)*r,.03*k*(1-v*v)+.009*k*Math.cos(a*10)*v);},30,6,false);};
  for(let i=0;i<8;i++){const a=i/8*TAU;for(let j=0;j<4;j++){const g=leaf(1.25-.12*(j%2));g.rotateZ((j*1.7+i)%6).rotateX(-.25+.25*(j%2)).translate((j-1.5)*.135,2.535+.045*Math.sin(j*2.1+i),.885).rotateY(a+Math.PI/8);St.push(g);}
    const L=[];for(let j=0;j<(lite?14:26);j++){const t=j/26,q=j*2.4,w=.066*(1-t)+.012;L.push(ball(.024,Math.cos(q)*w,.055-t*.17,Math.abs(Math.sin(q))*w*.9,1,1,1,8));}St.push(join(L).translate(0,2.56,.875).rotateY(a));
    St.push(limb([V(-.2,2.6,.84),V(-.1,2.64,.88),V(0,2.62,.9),V(.1,2.65,.88),V(.2,2.6,.84)],[.008,.013,.011,.013,.008],8,16).rotateY(a));}
  // tub: stone staves, an iron hoop with four rings
  const nS=16;for(let i=0;i<nS;i++){const a=i/nS*TAU,h=.4+.012*Math.sin(i*4.1);St.push(skin((u,v)=>{const q=u*TAU,X=Math.sign(Math.cos(q))*Math.pow(Math.abs(Math.cos(q)),.3),Z=Math.sign(Math.sin(q))*Math.pow(Math.abs(Math.sin(q)),.3),r=mix(.585,.655,v);return V(X*Math.PI/nS*r*.975,2.6+v*h,r+Z*.032).applyAxisAngle(V(0,1,0),a);},24,6));}
  St.push(cyl(.62,.6,.05,0,2.86,0,40));for(let i=0;i<(lite?110:330);i++){const a=i*2.4,r=.57*Math.sqrt(i/(lite?110:330));Br.push(ball(.034,Math.cos(a)*r,2.925+.012*Math.sin(i*1.9),Math.sin(a)*r,1,1,1,7));}
  Br.push(new THREE.CylinderGeometry(.708,.7,.066,seg(64),1,true).translate(0,2.86,0),torus(.709,.006,0,2.893,0,64),torus(.7,.006,0,2.827,0,64));
  for(let i=0;i<24;i++){const a=i/24*TAU;Br.push(ball(.011,Math.sin(a)*.706,2.86,Math.cos(a)*.706,1,1,1,7));}
  for(let i=0;i<4;i++){const a=i/4*TAU+.62;Br.push(join([box(.1,.12,.02,0,2.86,.712),ball(.024,0,2.885,.73),new THREE.TorusGeometry(.078,.0135,seg(10),seg(30)).rotateX(-.12).translate(0,2.81,.745)]).rotateY(a));}
  // ---------- wrought consoles with the heads of Bacchus
  const jets=[],spiral=(cx,cy,r0,turns,start,dirn)=>{const P=[];for(let i=0;i<=26;i++){const t=i/26,a=start+dirn*t*turns*TAU,r=r0*(1-t*.86);P.push(V(0,cy+Math.sin(a)*r,cx+Math.cos(a)*r));}return P;};
  for(let i=0;i<8;i++){const a=i/8*TAU,L=[],G=[];
    L.push(box(.05,1.0,.035,0,1.27,.66),limb([V(0,1.79,.66),V(0,1.84,.68),V(0,1.8,.71)],[.02,.024,.012],9,8),limb([V(0,.79,.66),V(0,.74,.68),V(0,.72,.72)],[.02,.018,.008],9,8));for(const y of [.9,1.27,1.62])L.push(cyl(.018,.018,.03,0,0,0,8).rotateX(Math.PI/2).translate(0,y,.68));
    for(const y of [1.6,1.68])L.push(box(.03,.022,.86,0,y,1.08));L.push(box(.055,.1,.03,0,1.64,.72),box(.055,.1,.03,0,1.64,1.12),box(.055,.1,.03,0,1.64,1.47));for(let k=0;k<6;k++)L.push(box(.012,.07,.012,0,1.64,.8+k*.12));
    // S-shaped scrolls under the arm
    L.push(limb([V(0,.9,.7),V(0,1.05,.76),V(0,1.22,.83),V(0,1.4,.98),V(0,1.52,1.16),V(0,1.575,1.36)],[.014,.017,.018,.017,.015,.012],9,36),limb(spiral(.86,1.42,.12,1.6,-1.2,1),[.016,.013,.009,.005],8,40),limb(spiral(1.2,1.46,.085,1.5,2.4,-1),[.014,.012,.008,.004],8,36),limb(spiral(.79,.98,.09,1.5,1.9,-1),[.014,.012,.008,.004],8,36));
    for(const [z0,y0] of [[.86,1.42],[1.2,1.46],[.79,.98]])L.push(ball(.018,0,y0,z0,1.2,1,1,9));for(let k=0;k<3;k++)L.push(limb([V(0,1.3+k*.1,.9+k*.09),V(.035,1.29+k*.1,.94+k*.09),V(.05,1.25+k*.1,.97+k*.09)],[.01,.013,.002],7,8),limb([V(0,1.3+k*.1,.9+k*.09),V(-.035,1.29+k*.1,.94+k*.09),V(-.05,1.25+k*.1,.97+k*.09)],[.01,.013,.002],7,8));
    G.push(...bacchus());const hd=join(G).translate(0,1.66,1.56);Br.push(join(L).rotateY(a));Pa.push(hd.rotateY(a));jets.push(a);}
  // ---------- the girl
  const Y=2.965,K=1.08;
  const {head,J}=sculpt('Female_Adult_15',{lean:0,bend:-.03,twist:-.2,sway:-.045,nod:.24,look:-.5,bob:-.035},{handR:[V(-.235,.94,.13),V(-1,.05,-.5)],handL:[V(.2,.98,-.14),V(1,0,-.6)],footR:[V(.045,.095,-.05),V(-.1,0,1)],footL:[V(-.085,.12,.13),V(.35,0,1)]});
  const M=[head],p=k=>J[k].p.clone(),pel=p('Pelvis'),ch=p('Spine2'),nk=p('Neck'),tq=J.Spine2.q,pq=J.Pelvis.q,hd=J.Head;
  const ax=[pel.clone().add(V(0,.03,0)),p('Spine').add(V(0,.03,0)),p('Spine1').add(V(0,.02,0)),ch.clone().add(V(0,.0,0)),mid(ch,nk,.5),nk.clone().add(V(0,-.01,0))],Wd=[.142,.118,.127,.148,.128,.052],De=[.108,.094,.106,.12,.088,.05],cv=new THREE.CatmullRomCurve3(ax),L1=(A,t)=>{const k=t*(A.length-1),i=Math.min(A.length-2,Math.floor(k));return mix(A[i],A[i+1],ease(k-i));};
  // bodice with rows of braid, laced in front
  M.push(skin((u,v)=>{const a=u*TAU,q=new THREE.Quaternion().slerpQuaternions(pq,tq,Math.min(1,v*1.5)),s=Math.sin(a),gx=Math.abs(((u*16)%1)-.5),stitch=v<.74?.0028*Math.sin(v*85)+.0035*(gx<.06?-1:0):.0022*Math.sin(a*22),bust=s>0?.016*Math.exp(-Math.pow((v-.6)/.1,2))*Math.pow(s,.6):0;return cv.getPoint(v).add(V(Math.cos(a)*(L1(Wd,v)+stitch),0,s*(L1(De,v)+stitch+bust)).applyQuaternion(q));},lite?40:110,lite?30:80));
  const front=(v,x,o=.006)=>{const q=new THREE.Quaternion().slerpQuaternions(pq,tq,Math.min(1,v*1.5)),bust=.016*Math.exp(-Math.pow((v-.6)/.1,2));return cv.getPoint(v).add(V(x,0,Math.sqrt(Math.max(0,1-Math.pow(x/L1(Wd,v),2)))*(L1(De,v)+bust)+o).applyQuaternion(q));};
  for(const s of [-1,1])M.push(limb([.08,.25,.42,.58,.7].map(v=>front(v,s*.03)),.0045,7,24));for(let i=0;i<9;i++){const v=.12+i*.066;M.push(limb([front(v,-.03,.008),front(v+.03,.03,.009)],.0028,6,5),limb([front(v,.03,.008),front(v+.03,-.03,.009)],.0028,6,5));for(const s of [-1,1])M.push(ball(.0056,...front(v,s*.03,.009).toArray(),1,1,1,7));}
  for(const s of [-1,1])for(let r=0;r<5;r++)M.push(limb([front(.2+r*.1,s*.045,.004),front(.215+r*.1,s*.075,.004),front(.2+r*.1,s*.1,.003)],.004,6,10,(u,v)=>.35*Math.sin(v*40)));
  // frill of the blouse at the neckline
  M.push(limb(Array.from({length:33},(_,i)=>{const a=i/32*TAU;return cv.getPoint(.81).add(V(Math.cos(a)*(.118+.007*Math.sin(i*2.6)),.012+.03*Math.pow(Math.abs(Math.cos(a)),2)-.02*Math.max(0,Math.sin(a)),Math.sin(a)*(.088+.006*Math.sin(i*2.6))).applyQuaternion(tq));}),.0085,8,96,(u,v)=>.35*Math.sin(v*150)));
  // neck and shoulders meet
  M.push(limb([mid(ch,nk,.7),nk.clone(),mid(nk,hd.p,.75)],[.07,.05,.046],18,14));
  for(const s of ['R_','L_']){const a=p(s+'UpperArm'),b=p(s+'Forearm'),c=p(s+'Hand'),up=b.clone().sub(a).normalize(),out=a.clone().sub(ch).setY(0).normalize();
    // puffed sleeve, gathered in a band
    M.push(limb([mid(a,ch,.34).add(V(0,.0,0)),a.clone().addScaledVector(out,.008).add(V(0,.018,0)),mid(a,b,.22).addScaledVector(out,.01),mid(a,b,.45),mid(a,b,.53)],[.052,.077,.09,.074,.044],30,30,(u,v)=>.075*Math.sin(u*TAU*9+v*3)*Math.sin(v*Math.PI)+.03*Math.sin(u*TAU*4+v*8)));
    const qq=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),up);M.push(place(torus(.044,.0075,0,0,0,24),mid(a,b,.53),qq));
    {const r=[];for(let i=0;i<=40;i++){const t=i/40*TAU;r.push(V(Math.cos(t)*(.05+.006*Math.sin(i*2.2)),.004*Math.sin(i*2.2),Math.sin(t)*(.05+.006*Math.sin(i*2.2))));}M.push(place(limb(r,.006,7,80),mid(a,b,.565),qq));}
    M.push(limb([mid(a,b,.45),mid(a,b,.75),b,mid(b,c,.28),mid(b,c,.7),c],[.04,.037,.0345,.036,.026,.0205],18,36));
    if(s==='R_')M.push(openHand(c,V(.28,-1,.25),V(.55,.1,-.7),.98,.9));else M.push(openHand(c,V(-.5,-.8,-.2),V(-.3,.2,1),.98,.6));}
  // short full skirt over a frilled petticoat; her right hand lifts it on one side
  const hip=pel.clone().add(V(0,.05,0)),skirtAt=(a,v,k=1)=>{const f=ease(v),lift=Math.exp(-Math.pow((a-2.5)/.62,2)),X=mix(.143,.275,Math.pow(v,.62)),Z=mix(.108,.25,Math.pow(v,.62)),w=f*(.021*Math.sin(a*9+v*1.4)+.012*Math.sin(a*17-v*2)+.006*Math.sin(a*31));
    return hip.clone().add(V(Math.cos(a)*(X+w)*k,-v*.385+lift*f*.2+.012*Math.sin(a*4)*f,Math.sin(a)*(Z+w)*k+.018*lift*f));};
  M.push(skin((u,v)=>skirtAt(u*TAU,v),lite?60:150,lite?16:40,false),skin((u,v)=>skirtAt(u*TAU,.12+v*.9,.93).add(V(0,-.02,0)),lite?50:110,lite?10:24,false));
  for(const [v,t] of [[.985,.0062],[.9,.0035],[.84,.0035]])M.push(limb(Array.from({length:73},(_,i)=>skirtAt((i%72)/72*TAU,v,1.004)),t,6,lite?72:200));
  M.push(limb(Array.from({length:73},(_,i)=>skirtAt((i%72)/72*TAU,1.02,.93).add(V(0,-.022,0))),.008,7,lite?72:216,(u,v)=>.4*Math.sin(v*330))); // lace
  M.push(limb(Array.from({length:25},(_,i)=>{const a=i/24*TAU;return hip.clone().add(V(Math.cos(a)*.148,.004,Math.sin(a)*.113));}),.0115,9,60));
  // gathers from the waist to the hand
  for(let i=0;i<6;i++){const g=J.R_Hand.p.clone().add(V(.02,-.045,.02));M.push(limb([skirtAt(2.0+i*.17,.1,1.01),skirtAt(2.1+i*.13,.4,1.03).lerp(g,.35),g.clone().add(V(0,0,.004*i))],[.004,.011,.006],7,14));}
  // bow of the apron behind and the ribbon in the nape
  const bow=(o,q,k)=>{const L=[];for(const s of [-1,1]){L.push(skin((u,v)=>{const a=u*TAU,r=Math.sin(v*Math.PI*.92+.12);return V(s*(.004+v*.075),Math.sin(a)*.03*r+.01*v,Math.cos(a)*.0135*r-.006*v);},16,12),limb([V(s*.004,-.004,0),V(s*.024,-.06,-.012),V(s*.032,-.13,-.004),V(s*.05,-.185,-.014)],[.007,.013,.012,.015],8,16));}L.push(ball(.0135,0,0,.002));return place(join(L),o,q,k);};
  M.push(bow(hip.clone().add(V(0,.0,-.125)),new THREE.Quaternion().setFromAxisAngle(V(0,1,0),Math.PI),1.35),place(bow(V(.02,-.005,-.088),new THREE.Quaternion().setFromAxisAngle(V(0,1,0),Math.PI*.86),.7),hd.p,hd.q));
  // bare legs: weight on the right one, the left crosses in front on its toes
  for(const s of ['R_','L_']){const a=p(s+'Thigh'),b=p(s+'Calf'),c=p(s+'Foot'),raised=s==='L_',f=raised?V(-.34,0,.94):V(-.12,0,.99),back=b.clone().sub(a).normalize().cross(V(1,0,0)).normalize();if(back.z>0)back.negate();
    M.push(limb([a.clone(),mid(a,b,.35),mid(a,b,.8),b.clone(),mid(b,c,.2).addScaledVector(back,.01),mid(b,c,.38).addScaledVector(back,.013),mid(b,c,.7).addScaledVector(back,.003),mid(b,c,.94),c.clone().add(V(0,-.02,0))],[.082,.077,.056,.05,.053,.054,.037,.029,.033],24,56));
    M.push(ball(.031,...b.clone().addScaledVector(back,-.024).toArray(),1,1.15,.7,12));for(const q of [-1,1])M.push(ball(.0125,...c.clone().add(V(q*.03*f.z,-.002,-q*.03*f.x)).toArray(),1,1,1,9));
    const g=c.clone(),toe=raised?.018:.016,heel=raised?.085:.028,F=(l,y)=>g.clone().setY(y).addScaledVector(f,l);
    M.push(limb([F(-.052,heel),F(-.02,heel+.008),F(.035,raised?.075:.052),F(.088,raised?.036:.032),F(.125,toe+.004)],[.02,.031,.031,.034,.024],18,26),limb([mid(b,c,.96),F(.02,raised?.09:.062)],[.028,.03],14,8));
    const side=V(f.z,0,-f.x).multiplyScalar(raised?-1:1);for(let i=0;i<5;i++){const o=(-.027+i*.0142),l=[.158,.16,.152,.143,.13][i],r=[.0125,.0095,.009,.0085,.0082][i];M.push(limb([F(.115,toe+.004).addScaledVector(side,o),F(mix(.115,l,.55),toe+.005).addScaledVector(side,o*1.1),F(l,toe-.004).addScaledVector(side,o*1.12)],[r,r*1.02,r*.7],8,8));}}
  // hair: combed back under a crown of plaits
  const Hh=[];Hh.push(skin((u,v)=>{const a=u*TAU,t=v*Math.PI*.64,r=1+.02*Math.sin(a*34+t*3),s=Math.sin(a)>.25&&t>1.02?0:1;return V(Math.sin(t)*Math.cos(a)*.083*r,.098+Math.cos(t)*.118*r,.004+Math.sin(t)*Math.sin(a)*.101*r*(Math.sin(a)>0?(t>1.0?.8:.97):1.03));},lite?40:100,lite?16:34,false));
  const plait=(f,n,w,k)=>{for(const o of [0,TAU/3,2*TAU/3]){const P=[];for(let i=0;i<=n;i++){const t=i/n,[c,a,b]=f(t),q=t*k+o;P.push(c.clone().addScaledVector(a,Math.sin(q)*w).addScaledVector(b,Math.sin(q*2)*w*.55));}Hh.push(limb(P,w*.78,7,n*2));}};
  plait(t=>{const a=t*TAU;return [V(Math.cos(a)*.079,.175+.012*Math.sin(a)-.018*Math.cos(a)*0,.002+Math.sin(a)*.092),V(0,1,0),V(Math.cos(a),0,Math.sin(a))];},lite?40:80,.0105,TAU*9);
  plait(t=>{const a=t*TAU;return [V(Math.cos(a)*.062,.198+.008*Math.sin(a),.0+Math.sin(a)*.072),V(0,1,0),V(Math.cos(a),0,Math.sin(a))];},lite?36:70,.009,TAU*8);
  Hh.push(ball(.042,0,.075,-.1,1.1,1,.8,16));plait(t=>{const a=t*TAU;return [V(Math.cos(a)*.036,.075+Math.sin(a)*.036,-.125),V(0,0,-1),V(Math.cos(a),Math.sin(a),0)];},lite?20:36,.0085,TAU*5);
  M.push(place(join(Hh),hd.p,hd.q));
  const girl=rough(join(M),.0006,30).applyMatrix4(new THREE.Matrix4().compose(V(0,Y,0),new THREE.Quaternion(),V(K,K,K)));
  // ---------- put together
  const add=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;root.add(o);return o;},paleM=sand();paleM.color.setHex(0xa8a49a);
  add(join(St),stone);add(join(pale),paleM);add(girl,bronze(.1));add(rough(join(Br),.0008,40),bronze(.3));add(join(Pa),bronze(.92));
  const water=new THREE.Mesh(new THREE.CylinderGeometry(2.7,2.7,.02,8).rotateY(Math.PI/8).translate(0,.74,0),new THREE.MeshStandardMaterial({color:0x35606a,roughness:.05,metalness:.2,transparent:true,opacity:.82,envMap:E.envTex,envMapIntensity:1.6}));root.add(water);
  const pts=[];for(const a of jets)for(let i=0;i<34;i++)pts.push(a,(i+Math.random())/34,Math.random());const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));pg.boundingSphere=new THREE.Sphere(V(0,1,0),4);
  root.add(new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:E.time},vertexShader:'uniform float t;varying float a;void main(){float k=fract(position.y+t*1.5),r=1.67+k*.34;vec3 p=vec3(sin(position.x)*r,1.615-k*k*.87,cos(position.x)*r)+(position.z-.5)*(.012+.05*k*k);a=.8-.3*k;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(30./-v.z,1.,7.);gl_Position=projectionMatrix*v;}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.88,.95,1.,a*smoothstep(.5,.1,d));}'})));
  ringWall(E,x,z,3.05,1.0,8);root.position.set(x,E.groundAt(x,z)-.12,z);root.rotation.y=.2;E.scene.add(root);return {group:root,x,z};
}
let HEAD=null;
function bacchus(){ // a bearded head crowned with vine; the beard turns into a bunch of grapes, the mouth is the spout
  if(HEAD)return [HEAD.clone()];const L=[];
  L.push(skin((u,v)=>{const a=u*TAU,t=v*Math.PI,s=Math.sin(a),r=1;let X=Math.sin(t)*Math.cos(a)*.068,Y=Math.cos(t)*.092,Z=Math.sin(t)*s*.076;if(s>0){Z+=.02*Math.exp(-(Math.pow(X/.014,2)+Math.pow((Y-.004)/.026,2)));Z+=.0095*Math.exp(-Math.pow((Y-.034)/.012,2));for(const q of [-1,1]){Z-=.014*Math.exp(-(Math.pow((X-q*.027)/.013,2)+Math.pow((Y-.018)/.009,2)));Z+=.008*Math.exp(-(Math.pow((X-q*.034)/.016,2)+Math.pow((Y+.012)/.014,2)));}}return V(X*r,Y,Z);},lite?26:52,lite?20:40));
  for(const q of [-1,1])L.push(ball(.0085,q*.027,.018,.058,1,1,1,8),limb([V(q*.012,.034,.077),V(q*.028,.041,.073),V(q*.045,.033,.058)],[.004,.006,.003],7,8),limb([V(q*.005,-.025,.083),V(q*.026,-.031,.078),V(q*.047,-.024,.06),V(q*.055,-.036,.052)],[.005,.009,.007,.002],8,12));
  L.push(new THREE.TorusGeometry(.0165,.0065,8,18).translate(0,-.043,.078),cyl(.011,.011,.05,0,0,0,10,true).rotateX(Math.PI/2).translate(0,-.043,.06));
  for(let i=0;i<(lite?24:44);i++){const t=i/44,a=i*2.4,w=.058*(1-t*.86);L.push(ball(.0165,Math.cos(a)*w,-.075-t*.165,.028+Math.sin(a)*w*.8,1,1,1,8));}
  for(let i=0;i<13;i++){const a=i/13*TAU;L.push(skin((u,v)=>{const b=u*TAU,r=.034*(.68+.24*Math.cos(b*5)+.1*Math.cos(b))*v;return V(Math.sin(b)*r,Math.cos(b)*r,.012*(1-v*v)+.003*Math.cos(b*10)*v);},20,4,false).rotateZ(i*1.3).rotateX(-.35).translate(0,.066+.01*(i%2),.078).rotateY(a),ball(.0105,Math.sin(a+.24)*.082,.056,Math.cos(a+.24)*.082,1,1,1,7));}
  L.push(cyl(.05,.066,.03,0,.092,0,20),cyl(.036,.05,.025,0,.122,0,20),ball(.025,0,.155,0,1,1,1,12),cyl(.03,.03,.09,0,-.045,0,14).rotateX(Math.PI/2).translate(0,-.01,-.07));
  HEAD=rough(join(L),.0012,40);return [HEAD.clone()];
}

export {V,join,box,cyl,ball,torus,lathe,skin,limb,rough,place,cast,bronze,fist,openHand,mid,mix,ease,ringWall};
