// Holes that a rocket tears in the houses: the wall and the roof are left out inside a ragged ball, soot lies round it, behind it a broken
// room of bricks shows. After a few minutes the masons have closed it again. Only blocks beside a hole get the heavier material, so the rest of the town costs nothing.
import * as THREE from 'three';
const MAX=8,LIFE=150,CLOSE=5,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=s=>{const h=Math.sin(s*127.1+311.7)*43758.5453;return h-Math.floor(h);};
export function createHoles(E,{puff}){
  const {scene,groundAt}=E,list=[],uH={value:Array.from({length:MAX},()=>new THREE.Vector4(0,-1e4,0,0))},uN={value:0},mats={};let ready=false,asked=false,tick=0;const swapped=new Map();
  const GLSL=k=>`
  if(uHoleN>0){float soot_=0.;float n_=texture(uNoise,vWP.xz*.21+vWP.y*.17).g*.6+texture(uNoise,vWP.xy*.55+vWP.z*.43).r*.4;
    for(int i=0;i<${MAX};i++){if(i>=uHoleN)break;vec4 H_=uHoles[i];float q_=length((vWP-H_.xyz)*vec3(1.,.92,1.));if(q_>H_.w*2.7)continue;float e_=q_+(n_-.5)*H_.w*.95;
      ${k===0||k===1||k===4?'if(e_<H_.w)discard;':''}
      soot_=max(soot_,1.-smoothstep(H_.w*.9,H_.w*2.1,e_));}
    diffuseColor.rgb*=1.-.88*soot_;}
  `;
  // The shaders are prepared while the rider is still climbing on, so that the first shot does not stutter.
  function prepare(){
    if(asked)return;asked=true;const stand=[];
    for(const k of [0,1,2,3,4,5]){const m=E.districtMaterial(k),own=m.onBeforeCompile;m.onBeforeCompile=s=>{own(s);s.uniforms.uHoles=uH;s.uniforms.uHoleN=uN;const a='diffuseColor.rgb*=value*tone;';if(!s.fragmentShader.includes(a))console.warn('holes: shader',k);s.fragmentShader=s.fragmentShader.replace('void main() {',`uniform vec4 uHoles[${MAX}];uniform int uHoleN;\nvoid main() {`).replace(a,a+GLSL(k));};m.customProgramCacheKey=()=>'holed'+k;mats[k]=m;
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,0,1,0,0,1,1,0,0,1,0]),3));g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(16).fill(255),4,true));g.setIndex([0,1,2,0,2,3]);const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.position.set(E.body.x,E.body.y-60,E.body.z);scene.add(o);stand.push(o);}
    E.renderer.compileAsync(scene,E.camera,scene).catch(()=>{}).then(()=>{for(const o of stand){scene.remove(o);o.geometry.dispose();}ready=true;dress();});
  }
  const tiles=()=>E.land.children.filter(m=>m.userData.tile);
  function dress(){
    uN.value=list.length;list.forEach((h,i)=>uH.value[i].set(h.x,h.y,h.z,h.r));if(!ready)return;
    const near=t=>list.some(h=>Math.hypot(h.x-t.x,h.y-t.y,h.z-t.z)<t.r+h.R*2.8);
    for(const [m,was] of swapped)if(!m.parent||!near(m.userData.tile)){if(m.material===mats[m.userData.tile.kind])m.material=was;swapped.delete(m);}
    if(list.length)for(const m of tiles()){const t=m.userData.tile;if(mats[t.kind]&&!swapped.has(m)&&near(t)){swapped.set(m,m.material);m.material=mats[t.kind];}}
  }
  // Where a line first meets a house of the map: the point and the direction the wall looks to.
  const ray=new THREE.Raycaster(),D=new THREE.Vector3(),O=new THREE.Vector3(),n=new THREE.Vector3();
  function wall(ox,oy,oz,dx,dy,dz,far){
    O.set(ox,oy,oz);D.set(dx,dy,dz).normalize();ray.set(O,D);ray.near=0;ray.far=far;let best=null;
    for(const m of tiles()){const t=m.userData.tile;if(t.kind!==0&&t.kind!==1&&t.kind!==4)continue;const v=(t.x-ox)*D.x+(t.y-oy)*D.y+(t.z-oz)*D.z,k=clamp(v,0,far);if(Math.hypot(ox+D.x*k-t.x,oy+D.y*k-t.y,oz+D.z*k-t.z)>t.r)continue;
      let h=null;try{h=ray.intersectObject(m,false)[0];}catch{}if(h&&(!best||h.distance<best.distance))best=h;}
    if(!best||!best.face)return null;n.copy(best.face.normal).transformDirection(best.object.matrixWorld);if(n.dot(D)>0)n.negate();return {x:best.point.x,y:best.point.y,z:best.point.z,nx:n.x,ny:n.y,nz:n.z,d:best.distance};
  }
  // The broken room: a dented bowl of brick, lath and shadow that opens towards the street.
  const inner=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true,side:THREE.DoubleSide}),charred=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const BR=[0x7a3b28,0x8a4a32,0x5c2c20,0x6e6258,0x3a2a24,0x95715a].map(c=>new THREE.Color(c)),up=new THREE.Vector3(0,0,1),q=new THREE.Quaternion();
  function bowl(R,s){const g=new THREE.SphereGeometry(1,18,10,0,Math.PI*2,0,Math.PI/2).rotateX(-Math.PI/2).toNonIndexed(),p=g.attributes.position,c=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+(rnd(Math.round(x*40)+Math.round(y*40)*7+Math.round(z*40)*13+s)-.5)*.3;p.setXYZ(i,x*R*1.45*k,y*R*1.45*k,z*R*1.25*k-.04);}
    for(let i=0;i<p.count;i+=3){const f=i/3,C=BR[Math.floor(rnd(f+s)*BR.length)],dark=.25+.6*(1+(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3/(R*1.3))*rnd(f*3+s);for(let k=0;k<3;k++)c.set([C.r*dark,C.g*dark,C.b*dark],(i+k)*3);}
    g.setAttribute('color',new THREE.BufferAttribute(c,3));g.deleteAttribute('uv');g.computeVertexNormals();return new THREE.Mesh(g,inner);}
  function scorch(R,s){const N=28,P=[0,0,0],C=[.05,.04,.035,.97],ix=[];for(const [k,a] of [[.55,.95],[1.25,0]])for(let i=0;i<N;i++){const w=i/N*6.283,r=R*k*(.8+.45*rnd(i%N+s+k*9));P.push(Math.cos(w)*r,Math.sin(w)*r,0);C.push(.06,.05,.045,a);}for(let i=0;i<N;i++){const j=(i+1)%N;ix.push(0,1+i,1+j,1+i,1+N+i,1+N+j,1+i,1+N+j,1+j);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,4));g.setIndex(ix);const m=new THREE.Mesh(g,charred);m.renderOrder=2;return m;}
  const brick=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true});
  function rubble(h){ // the heap at the foot of the wall
    const P=[],C=[],b=new THREE.BoxGeometry(1,1,1).toNonIndexed(),e=new THREE.Euler(),m=new THREE.Matrix4(),v=new THREE.Vector3(),N=E.lite?22:44;for(let i=0;i<N;i++){const a=rnd(i+h.s)*6.283,r=Math.sqrt(rnd(i*3+h.s))*h.R*1.1,x=h.x+h.nx*1.1+Math.cos(a)*r,z=h.z+h.nz*1.1+Math.sin(a)*r,k=.12+rnd(i*7+h.s)*.34,y=groundAt(x,z)-.12+Math.max(0,.45-r*.2)*rnd(i*5+h.s);
      m.makeRotationFromEuler(e.set(rnd(i)*3,rnd(i+9)*3,rnd(i+17)*3)).scale(v.set(k*1.4,k*.7,k)).setPosition(x-h.x,y-h.y,z-h.z);const c=BR[i%BR.length],p=b.attributes.position;for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j).applyMatrix4(m);P.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();const o=new THREE.Mesh(g,brick);o.receiveShadow=true;return o;}
  // real: a house of the map (it opens); otherwise a hand-made one (it gets black).
  function add(x,y,z,nx,ny,nz,real,R=2.5){
    prepare();const old=list.find(h=>Math.hypot(h.x-x,h.y-y,h.z-z)<1.6);if(old){old.R=Math.min(4,old.R+.55);old.t=Math.min(old.t,1);return old;}
    while(list.filter(h=>h.real).length>=MAX-1||list.length>=MAX)drop(list[0]);
    const h={x,y,z,nx,ny,nz,R,R0:R,r:real?.1:0,t:0,real,s:Math.random()*900,g:new THREE.Group()};h.g.position.set(x,y,z);q.setFromUnitVectors(up,n.set(nx,ny,nz).normalize());
    h.face=real?bowl(R,h.s):scorch(R*1.2,h.s);h.face.quaternion.copy(q);if(!real)h.face.position.set(nx*.07,ny*.07,nz*.07);h.face.visible=!real;h.g.add(h.face);if(ny<.7)h.g.add(h.heap=rubble(h));scene.add(h.g);list.push(h);dress();return h;
  }
  function drop(h){const i=list.indexOf(h);if(i<0)return;list.splice(i,1);scene.remove(h.g);h.g.traverse(o=>o.geometry?.dispose());dress();}
  function update(dt){
    if(!list.length)return;tick-=dt;
    for(const h of [...list]){h.t+=dt;const end=h.t-LIFE,k=end>0?Math.max(0,1-end/CLOSE):ready||!h.real?Math.min(1,h.r/h.R+dt*7):0;
      if(h.real){h.r=h.R*k;h.face.visible=k>.05&&ready;h.face.scale.setScalar(Math.max(.05,k)*h.R/h.R0);}else h.face.scale.setScalar(Math.max(.01,end>0?k:1));if(h.heap)h.heap.scale.setScalar(Math.max(.01,end>0?k:1));if(!h.real)h.r=h.R*(end>0?k:1);
      if(end>0&&Math.random()<dt*14)puff(h.x+h.nx*.6,h.y+(Math.random()-.5)*h.R*2,h.z+h.nz*.6);if(end>CLOSE)drop(h);}
    list.forEach((h,i)=>{uH.value[i].set(h.x,h.y,h.z,h.real?h.r:0);});if(tick<0){tick=.6;dress();}
  }
  return {add,update,wall,prepare,list,get ready(){return ready;},clear(){for(const h of [...list])drop(h);}};
}
