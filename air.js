// A helicopter and a small plane. Forces, not rails: the rotor and the wing carry only what the air gives them, so there is inertia,
// ground effect, stalling and hard landings. The same controls for both: forward/back, left/right, up/down.
import * as THREE from 'three';
import {carMaterial} from './carkit.js?v=42c4f4de';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>{a%=Math.PI*2;return a>Math.PI?a-Math.PI*2:a<-Math.PI?a+Math.PI*2:a;},G=9.81;
const PARTS={heli:[['heliR',[0,2.678,0],'y',34],['heliT',[-5.798,1.838,.101],'z',60]],plane:[['planeR',[2.66,1.446,.007],'x',46]]};
export function createAir(E,fleet){
  const kits={},f=new THREE.Vector3(),u=new THREE.Vector3(),r=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YZX'),P={x:0,y:0,z:0},rx=new THREE.Vector3(1,0,0),q2=new THREE.Quaternion();
  const axes=v=>{e.set(0,Math.PI/2-v.h,v.pitch);q.setFromEuler(e);q.multiply(q2.setFromAxisAngle(rx,v.roll));f.set(1,0,0).applyQuaternion(q);u.set(0,1,0).applyQuaternion(q);r.set(0,0,1).applyQuaternion(q);};
  const floor=(x,z,y)=>{let h=E.groundAt(x,z)-.1;if(y>h+1.5){const k=E.roofAt(x,z,y+.6);if(k>h&&k<y+.7)h=k;}return h;};
  function kit(kind){ // the bodies, fetched when first seen
    const k=kits[kind];if(k)return k.ok?k:null;const o=kits[kind]={};
    Promise.all([kind,...PARTS[kind].map(p=>p[0])].map(n=>fleet.body(n,true))).then(L=>{const mat=(b,near)=>{const m=carMaterial(b.map,near,E.envTex);m.shadowSide=THREE.DoubleSide;return m;};
      o.near=[L[0].L[0],mat(L[0],!E.lite)];o.far=[L[0].L[1],mat(L[0],false)];o.parts=PARTS[kind].map((p,i)=>[L[i+1].L[0],mat(L[i+1],false),p]);o.ok=true;}).catch(e=>console.error('air',e));return null;
  }
  const disc=(R,o)=>{const m=new THREE.Mesh(new THREE.RingGeometry(R*.1,R,40),new THREE.MeshBasicMaterial({color:0x2a2e30,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));m.userData.o=o;return m;};
  function model(v){
    const k=kit(v.T.air);if(!k)return null;const g=new THREE.Group();g.matrixAutoUpdate=false;const a=new THREE.Mesh(...k.near),b=new THREE.Mesh(...k.far);for(const m of [a,b]){m.castShadow=m.receiveShadow=true;g.add(m);}
    const turn=k.parts.map(([geo,mat,[,at,axis,rate]])=>{const n=new THREE.Group(),m=new THREE.Mesh(geo,mat);m.castShadow=true;n.position.set(...at);n.add(m);const d=disc(v.T.air==='plane'?1.02:axis==='y'?5.05:.5,axis==='z'?.3:.16);if(axis==='y')d.rotation.x=-Math.PI/2;if(axis==='x')d.rotation.y=Math.PI/2;n.add(d);g.add(n);return {n,m,d,axis,rate};});
    E.scene.add(g);return v.mesh={g,a,b,turn};
  }
  const free=v=>{if(v.mesh){E.scene.remove(v.mesh.g);for(const t of v.mesh.turn){t.d.geometry.dispose();t.d.material.dispose();}v.mesh=null;}};
  const known=new Set();
  function draw(list,cam,now){
    for(const v of known)if(!list.includes(v)){free(v);known.delete(v);}
    for(const v of list){if(!v.T.air)continue;const on=v.seen===now;if(!on){if(v.mesh)v.mesh.g.visible=false;continue;}
      const M=v.mesh||model(v);if(!M)continue;known.add(v);M.g.visible=true;M.g.matrix.copy(v.m);M.g.matrixWorldNeedsUpdate=true;const near=Math.hypot(v.x-cam.x,v.y-cam.y,v.z-cam.z)<(E.lite?32:70);M.a.visible=near;M.b.visible=!near;
      const p=v.net?1:v.rpm||0,step=Math.min(.05,now-(v.last||now));v.last=now;v.ang=(v.ang||0)+p*step;
      for(const t of M.turn){t.n.rotation[t.axis]=(v.ang*t.rate)%(Math.PI*2);t.m.visible=p<.75;t.d.visible=p>.25;t.d.material.opacity=t.d.userData.o*clamp((p-.25)*2,0,1);}}
  }
  // At rest: on the ground, or on the roof where it has landed.
  function rest(v){v.vy=0;v.pitch=v.T.air==='plane'?0:v.pitch*.0;v.y=v.perch??E.groundAt(v.x,v.z)-.1;v.grounded=true;v.vel?.set(0,0,0);v.thr=0;}
  function begin(v){v.vel??=new THREE.Vector3();v.rpm??=0;v.thr??=0;v.w??=0;}
  const bang=(v,imp,cars)=>{v.bump=Math.max(v.bump,imp);if(imp<4)return;v.dmg=Math.min(100,v.dmg+(imp-3)*4.2);cars.onHurt?.(v,imp);cars.onState?.(v);};
  function fly(v,inp,dt,cars){
    begin(v);const heli=v.T.air==='heli',V=v.vel;v.bump=0;v.skid=0;v.s=0;v.sl=null;const gas=inp.gas||0,steer=inp.steer||0,lift=inp.lift||0,dead=v.dmg>=100;v.soft=E.surfaceAt(v.x,v.z)==='green';
    const n=Math.max(1,Math.ceil(dt/.02));for(let i=0;i<n;i++)(heli?rotor:wing)(v,V,gas,steer,lift,inp.brake,dead,dt/n,cars);
    // the ceiling, as for the jet pack, only higher
    const top=E.groundAt(v.x,v.z)+(E.lite?150:260);v.high=v.y>top-8;if(v.y>top&&V.y>0)V.y*=1-Math.min(1,dt*3);if(v.y>top+4)V.y-=6*dt;
    // walls
    const L=V.length()*dt,k=Math.max(1,Math.ceil(L/.8)),R=heli?2.1:1.7;for(let i=0;i<k;i++){v.x+=V.x*dt/k;v.z+=V.z*dt/k;v.y+=V.y*dt/k;P.x=v.x;P.y=v.y+.2;P.z=v.z;if(!E.collide(P,R))continue;const px=P.x-v.x,pz=P.z-v.z,l=Math.hypot(px,pz);v.x=P.x;v.z=P.z;if(l<1e-4)continue;const vn=(V.x*px+V.z*pz)/l;if(vn<0){V.x-=px/l*vn*1.35;V.z-=pz/l*vn*1.35;bang(v,-vn,cars);v.w+=(Math.random()-.5)*-vn*.05;}}
    for(const o of cars.list)if(o!==v&&!o.T.air&&Math.abs(o.y-v.y)<2&&Math.hypot(o.x-v.x,o.z-v.z)<3.4){const dx=v.x-o.x,dz=v.z-o.z,l=Math.hypot(dx,dz)||1,vn=(V.x*dx+V.z*dz)/l;v.x=o.x+dx/l*3.4;v.z=o.z+dz/l*3.4;if(vn<0){V.x-=dx/l*vn*1.2;V.z-=dz/l*vn*1.2;bang(v,-vn,cars);}}
    // the ground or a roof under the skids
    const g=floor(v.x,v.z,v.y);if(v.y<=g){const imp=-V.y,tilt=Math.max(Math.abs(v.roll),heli?Math.abs(v.pitch):Math.max(0,-v.pitch*1.6));if(!v.grounded&&(imp>3.6||tilt>.42))bang(v,Math.max(imp,tilt>.42?6+V.length()*.25:0),cars);v.y=g;if(V.y<0)V.y=imp>5&&!v.grounded?imp*.18:0;if(!v.grounded&&V.y<=0){v.grounded=true;v.perch=g>E.groundAt(v.x,v.z)+1?g:undefined;}}
    else if(v.y>g+.25){v.grounded=false;v.perch=undefined;}else if(v.grounded&&V.y<=.02)v.y=g;
    axes(v);v.v=V.dot(f);cars.place(v);
  }
  function rotor(v,V,gas,steer,lift,brake,dead,dt){
    v.rpm=clamp(v.rpm+(dead?-dt*.12:dt*.3),0,dead?.72+.28*v.rpm:1);const sp=Math.hypot(V.x,V.z),fx=Math.sin(v.h),fz=-Math.cos(v.h),vf=V.x*fx+V.z*fz,vs=-V.x*fz+V.z*fx,k=Math.min(1,dt*2);
    let pt=-gas*.37,rt=steer*.42*clamp(sp/16,.12,1);if(!gas)pt+=clamp(vf*.014,-.2,.24);rt-=clamp(vs*.02,-.2,.2);if(brake)pt+=clamp(vf*.02,-.3,.3);if(v.grounded)pt=rt=0;
    v.pitch+=(pt-v.pitch)*k;v.roll+=(rt-v.roll)*k;v.w+=((v.grounded?0:steer*1.15/(1+sp*.022))-v.w)*Math.min(1,dt*2.6);v.h=wrap(v.h+v.w*dt);axes(v);
    const want=lift>0?9:lift<0?-6.5:0,ag=v.y-E.groundAt(v.x,v.z),air=v.rpm*v.rpm;let T=(G+clamp((want-V.y)*1.7,-6,8))/Math.max(.6,u.y);if(v.grounded&&lift<=0)T=0;T=Math.min(T,2*G)*air*(ag<6?1+.08*(1-ag/6):1);
    V.addScaledVector(u,T*dt);V.y-=G*dt;const d=(.02+.0007*V.length())*dt;V.multiplyScalar(Math.max(0,1-d));if(v.grounded){const s=Math.exp(-dt*6);V.x*=s;V.z*=s;if(V.y<0)V.y=0;}
    v.power=clamp(T/G,0,1.6);
  }
  function wing(v,V,gas,steer,lift,brake,dead,dt){
    v.thr=dead?Math.max(0,v.thr-dt*.4):clamp(v.thr+gas*dt*.7,0,1);v.rpm+=((dead?0:.35+.65*v.thr)-v.rpm)*Math.min(1,dt*1.5);v.power=v.thr;axes(v);const sp=V.length(),pull=dead?0:7.4*v.thr*Math.max(0,1-sp/95);
    if(v.grounded){ // rolling on its wheels
      let s=V.x*Math.sin(v.h)-V.z*Math.cos(v.h);s+=(pull-.0004*s*Math.abs(s))*dt;const stop=(brake||gas<0?6:v.thr<.05?1.1:.35)*(v.soft?1.25:1)*dt;if(gas<0&&s<.6)s=Math.max(-2.4,s-2*dt);else s-=Math.sign(s)*Math.min(Math.abs(s),stop);
      v.w+=(steer*Math.min(Math.abs(s),9)*.11*Math.sign(s||1)/(1+Math.max(0,s-12)*.09)-v.w)*Math.min(1,dt*4);v.h=wrap(v.h+v.w*dt);v.roll*=1-Math.min(1,dt*6);const up=lift>0&&s>23?.2:s>36?.09:0;v.pitch+=(up-v.pitch)*Math.min(1,dt*2.2);axes(v);
      V.set(Math.sin(v.h)*s,0,-Math.cos(v.h)*s);if(v.pitch>.075&&s>25.5){v.grounded=false;v.y+=.3;V.y=1.6;}return;}
    const hv=Math.hypot(V.x,V.z)||.01,gamma=Math.atan2(V.y,hv),al=v.pitch-gamma,stall=al>.3||sp<21;let n=(sp/45)**2*(1+clamp(al,-.22,.3)*9);if(stall)n*=.6;v.stall=stall;
    V.addScaledVector(u,n*G*dt);V.y-=G*dt;V.addScaledVector(f,pull*dt);V.multiplyScalar(Math.max(0,1-(.0004*sp+.004+Math.abs(al)*.12+(brake?.1:0))*dt));V.addScaledVector(r,-V.dot(r)*Math.min(1,dt*1.6));
    v.roll+=(steer*.98-v.roll)*Math.min(1,dt*(steer?1.7:1.3));v.w=G*Math.tan(clamp(v.roll,-1.1,1.1))/Math.max(sp,22);v.h=wrap(v.h+v.w*dt);
    let pr=lift?lift*.62:clamp((-.01-gamma)*1.5+Math.abs(v.roll)*.05,-.4,.4);if(stall)pr=Math.min(pr,-.55);v.pitch=clamp(v.pitch+pr*dt,-.75,.62);
  }
  // ---- the ear: blades chopping, or a small piston engine
  let snd=null;function sound(AC,v){
    if(!AC)return;if(!snd){if(!v)return;const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=AC.createBufferSource();s.buffer=b;s.loop=true;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=240;const chop=AC.createGain();chop.gain.value=.5;const lfo=AC.createOscillator();lfo.type='sawtooth';lfo.frequency.value=11;const depth=AC.createGain();depth.gain.value=.5;lfo.connect(depth).connect(chop.gain);
      const saw=AC.createOscillator();saw.type='sawtooth';saw.frequency.value=70;const sl=AC.createBiquadFilter();sl.type='lowpass';sl.frequency.value=420;const sg=AC.createGain();sg.gain.value=0;const out=AC.createGain();out.gain.value=0;s.connect(lp).connect(chop).connect(out);saw.connect(sl).connect(sg).connect(out);out.connect(AC.destination);s.start();lfo.start();saw.start();snd={out,lfo,lp,saw,sg,depth};}
    const t=AC.currentTime,heli=v?.T.air==='heli',p=v?v.rpm||0:0;snd.out.gain.setTargetAtTime(v?(heli?.34:.2)*p:0,t,.15);if(!v)return;snd.lfo.frequency.setTargetAtTime(heli?4+p*19:20+p*50,t,.1);snd.depth.gain.value=heli?.5:.2;snd.lp.frequency.setTargetAtTime(heli?200+(v.power||0)*160:500+v.v*8,t,.1);snd.sg.gain.setTargetAtTime(heli?.05:.32,t,.1);snd.saw.frequency.setTargetAtTime(heli?190*p+30:26+p*70,t,.1);}
  return {fly,rest,draw,sound,free};
}
