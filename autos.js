// What a car does to the ear and to the road: engine, tyres, crashes, skid marks, smoke; and the repair shops of the town, where they stand on the map
// (OpenStreetMap), with a lift, tyres, tools and a mechanic.
import * as THREE from 'three';
import {tint,merge} from './people.js?v=42c4f4de';
import {sign} from './props.js?v=42c4f4de';
const box=(w,h,d,x,y,z,c)=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c),cyl=(a,b,h,x,y,z,c,s=14)=>tint(new THREE.CylinderGeometry(a,b,h,s).translate(x,y+h/2,z),c);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
// ---------- sound ----------
// Four cylinders firing one after another, no two exactly alike: one loop, played faster and slower.
function engineLoop(AC,diesel){
  const R=AC.sampleRate,N=Math.round(R*1.6),b=AC.createBuffer(1,N,R),d=b.getChannelData(0),fire=diesel?48:64,amp=[1,.82,.94,.76];let seed=diesel?9:5;const r=()=>(seed=seed*16807%2147483647)/2147483647;let low=0;
  for(let i=0;i<fire;i++){const at=Math.floor(i/fire*N),A=amp[i%4]*(.88+r()*.24),f1=diesel?74:92,f2=diesel?310:205,L=Math.floor(R*.05);
    for(let j=0;j<L;j++){const t=j/R,k=(at+j)%N;d[k]+=A*(Math.exp(-t*62)*Math.sin(6.283*f1*t)*.9+Math.exp(-t*(diesel?170:120))*Math.sin(6.283*f2*t)*.5+Math.exp(-t*(diesel?260:420))*(r()*2-1)*(diesel?.55:.32));}}
  for(let i=0;i<N*2;i++){const k=i%N;low+=(d[k]-low)*.5;if(i>=N)d[k]=low*.75;}return {b,hz:fire/1.6};
}
function sounds(AC){
  const out=AC.createDynamicsCompressor();out.threshold.value=-16;out.connect(AC.destination);
  const nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const E1=engineLoop(AC,false),E2=engineLoop(AC,true);
  const motor=()=>{const f=AC.createBiquadFilter(),g=AC.createGain(),p=AC.createStereoPanner();f.type='lowpass';f.frequency.value=700;g.gain.value=0;f.connect(g).connect(p).connect(out);const S=[E1,E2].map(e=>{const s=AC.createBufferSource(),q=AC.createGain();s.buffer=e.b;s.loop=true;q.gain.value=0;s.connect(q).connect(f);s.start(0,Math.random());return {s,q,hz:e.hz};});
    return (vol,rpm,load,diesel,pan=0)=>{const t=AC.currentTime;g.gain.setTargetAtTime(vol,t,.07);p.pan.setTargetAtTime(pan,t,.1);f.frequency.setTargetAtTime(330+rpm*.19+load*1100,t,.06);S.forEach((o,i)=>{o.q.gain.value=(i===1)===!!diesel?1:0;o.s.playbackRate.setTargetAtTime(rpm/30/o.hz,t,.045);});};};
  const hiss=(type,f,Q)=>{const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=Q;g.gain.value=0;s.connect(b).connect(g).connect(out);s.start(0,Math.random()*2);return (vol,fr)=>{const t=AC.currentTime;g.gain.setTargetAtTime(vol,t,.06);if(fr)b.frequency.setTargetAtTime(fr,t,.06);};};
  const burst=(vol,dur,type,f0,f1,Q=.8,delay=0)=>{const t=AC.currentTime+delay,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nb;b.type=type;b.Q.value=Q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0006,t+dur);s.connect(b).connect(g).connect(out);s.start(t,Math.random());s.stop(t+dur+.05);};
  const ring=(vol,f,dur,delay=0,type='sine')=>{const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.86,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(g).connect(out);o.start(t);o.stop(t+dur+.05);};
  return {mine:motor(),other:motor(),road:hiss('lowpass',420,.5),wind:hiss('bandpass',900,.4),skid:hiss('bandpass',1250,5),skid2:hiss('bandpass',1870,9),
    crash(imp,near=1){const k=clamp(imp/14,.12,1)*near;burst(.75*k,.10+k*.12,'lowpass',900,120);burst(.5*k,.28+k*.4,'bandpass',2600,500,.9,.01);for(const f of [173,287,431,692,1130])ring(.10*k*(.6+Math.random()*.6),f*(.9+Math.random()*.2),.14+Math.random()*.3*k,Math.random()*.03,'triangle');
      if(imp>8)for(let i=0;i<13;i++)ring(.035*near,2600+Math.random()*4200,.05+Math.random()*.14,.04+Math.random()*.5);if(imp>5)burst(.12*k,.5,'highpass',3000,1800,.7,.12);},
    thud(v){burst(v,.13,'lowpass',420,90);},door(){burst(.35,.07,'lowpass',700,160);ring(.05,210,.08,.01,'triangle');burst(.12,.04,'bandpass',2100,1300,2,.045);},
    starter(){for(let i=0;i<5;i++)burst(.12,.09,'bandpass',420+i%2*90,260,3,i*.105);burst(.3,.35,'lowpass',500,140,.8,.55);},
    wrench(){for(let j=0;j<3;j++)for(let i=0;i<11;i++){burst(.10,.035,'bandpass',2300,1700,4,j*.62+i*.038);ring(.02,820+j*70,.03,j*.62+i*.038,'square');}ring(.08,1320,.35,1.95);ring(.08,1760,.5,2.1);},
    horn(v=1){for(const f of [392,494])ring(.05*v,f,.3,0,'sawtooth');}};
}
const GEARS=[0,4.2,9,14.5,21,60]; // m/s where the next gear comes
function gear(v){let g=1;while(g<5&&v>GEARS[g])g++;const lo=GEARS[g-1],hi=g===5?46:GEARS[g];return [g,g===1?850+v/hi*3300:1900+(v-lo)/(hi-lo)*2500];}

// ---------- repair shops: where the bay is, which way the yard looks ----------
export const SERVICES=[
 {name:'СТО «Автолюкс»',x:-206,z:-1304,kit:[-203,-1296.5,Math.PI],big:1},{name:'Pit Stop',x:-264.5,z:-1274,kit:[-256,-1274.5,-Math.PI/2]},
 {name:'СТО «Квадро»',x:-164,z:469},{name:'Автосервіс, Гінцака',x:-1349,z:-717},{name:'Автосервіс Opel',x:368,z:-1389},{name:'Автосервіс, Комунальна 38',x:-817,z:-1365},{name:'Шиномонтаж, Копанська 205',x:640,z:-1284},
 {name:'Шиномонтаж «Раз-Два»',x:685,z:-1459},{name:'Шиномонтаж',x:787,z:53},{name:'Автосервіс VKT',x:-863,z:-2722}];
function build(E,people,looks,rnd,names){
  const paint=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.15,side:THREE.DoubleSide}),all=[];
  for(const [i,s] of SERVICES.entries()){
    [s.bx,s.bz]=E.freeSpot(s.x,s.z,k=>k==='road',60);
    const G=new THREE.Group(),[x,z,yaw]=s.kit||(()=>{const dx=s.x-s.bx,dz=s.z-s.bz,l=Math.hypot(dx,dz)||1;return [s.bx+dx/l*4.4,s.bz+dz/l*4.4,Math.atan2(-dx,-dz)];})(),y=E.groundAt(x,z)-.12;G.position.set(x,y,z);G.rotation.y=yaw;const L=[];
    // tyres in piles, a compressor, a tool chest, oil drums
    const tyre=(a,b,h)=>L.push(tint(new THREE.TorusGeometry(.25,.092,8,20).rotateX(Math.PI/2).translate(a,h,b),0x1b1c1e));for(const [a,b,n] of [[-1.7,-.2,5],[-1.05,-.35,4],[-1.4,.4,2]])for(let k=0;k<n;k++)tyre(a+(k%2)*.03,b,.1+k*.19);
    L.push(box(.72,.86,.46,.1,.52,-.3,0xb3261b),box(.74,.03,.48,.1,.97,-.3,0x2a2c2e));for(let k=0;k<4;k++)L.push(box(.6,.012,.02,.1,.28+k*.19,-.06,0xd0d3d5));for(const a of [-.2,.4])L.push(cyl(.05,.05,.09,a,0,-.3,0x17181a,8));
    L.push(cyl(.29,.29,.88,1.05,0,-.3,0x1f4f9a,18),cyl(.29,.29,.88,1.7,0,-.15,0x7a2a22,18),cyl(.3,.3,.03,1.05,.43,-.3,0x17386a,18));
    if(s.big||i===1){const px=4.4,pz=-.4; // two-post lift with a car up on its arms
      for(const q of [-1.35,1.35]){L.push(box(.28,2.9,.34,px,1.45,pz+q,0x2f6da8),box(.6,.05,.7,px,.03,pz+q,0x3a3d40));for(const e of [-1,1])L.push(box(1.1,.08,.1,px+e*.5,1.28,pz+q*.72,0xe0a42a));}L.push(box(.2,.16,2.9,px,2.95,pz,0x2f6da8));s.lift=[px,pz];}
    L.push(cyl(.05,.05,3.3,-2.5,0,.3,0x8a8f92,10),box(1.5,.98,.05,-2.5,2.95,.3,0x20303f));{const f=sign('СТО\nремонт',1.4,.88,420,264,'900 104px Arial,sans-serif','#ffffff','#123f86');f.position.set(-2.5,2.95,.33);G.add(f);const b=f.clone();b.position.z=.27;G.add(b);}
    const m=new THREE.Mesh(merge(L),paint);m.castShadow=m.receiveShadow=true;G.add(m);E.scene.add(G);G.updateMatrixWorld();
    const w=(a,b)=>new THREE.Vector3(a,0,b).applyMatrix4(G.matrixWorld),P=[[-2,-.7],[2,-.7],[2,.5],[-2,.5]].map(q=>w(...q));P.forEach((a,k)=>{const b=P[(k+1)%4];E.dynamicWalls.push([a.x,a.z,b.x,b.z,y+.9]);});
    const mp=w(.6,1.25),p=people.add(looks.man(rnd('mech'+i)),mp.x,y,mp.z,Math.atan2(s.bx-mp.x,-(s.bz-mp.z)));Object.assign(p,{kind:'man',name:names[i%names.length],mech:1});s.man=p;s.g=G;
    if(s.lift){const c=w(...s.lift);s.car=[c.x,c.z,yaw];}all.push(G);
  }
  return all;
}
export function createAutos(E,{cars,people,looks,rnd,T}){
  const {scene}=E,lite=!!window.__touch;let snd=null,vol={mute:false};const groups=build(E,people,looks,rnd,T.auto.names);
  for(const s of SERVICES)if(s.car){const v=cars.add(s.big?'saloon':'liftback',s.car[0],s.car[1],-s.car[2]+Math.PI/2,new THREE.Color(s.big?0x9a3a2c:0x465664),true);if(v){v.sale=1;v.y+=1.32;v.pitch=0;cars.place(v);v.lifted=1;}}
  // ---- marks of rubber on the road
  const MAX=lite?160:480,pos=new Float32Array(MAX*18),col=new Float32Array(MAX*24),mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));mg.setAttribute('color',new THREE.BufferAttribute(col,4).setUsage(THREE.DynamicDrawUsage));
  const marks=new THREE.Mesh(mg,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}));marks.frustumCulled=false;marks.renderOrder=1;scene.add(marks);let mk=0;const last=new Map();
  function mark(id,x,z,h,a){const y=E.groundAt(x,z)-.06,o=last.get(id),c=Math.cos(h)*.085,s=Math.sin(h)*.085,n={l:[x-c,y,z-s],r:[x+c,y,z+s],x,z,a,t:clock};last.set(id,n);if(!o||clock-o.t>.25||dist(o.x,o.z,x,z)>1.6)return;if(dist(o.x,o.z,x,z)<.12){last.set(id,o);o.t=clock;return;}
    const i=mk++%MAX;pos.set([...o.l,...n.l,...n.r,...o.l,...n.r,...o.r],i*18);const A=[0.02,.02,.022,o.a],B=[.02,.02,.022,n.a];col.set([...A,...B,...B,...A,...B,...A],i*24);mg.attributes.position.needsUpdate=mg.attributes.color.needsUpdate=true;}
  // ---- smoke and steam
  const cv=document.createElement('canvas');cv.width=cv.height=64;const g2=cv.getContext('2d'),gr=g2.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.5,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g2.fillStyle=gr;g2.fillRect(0,0,64,64);
  const NP=lite?50:130,puffs=Array.from({length:NP},()=>({t:9,l:1})),pp=new Float32Array(NP*3).fill(-999),pc=new Float32Array(NP*4),ps=new Float32Array(NP),pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('tone',new THREE.BufferAttribute(pc,4));pg.setAttribute('size',new THREE.BufferAttribute(ps,1));
  const cloud=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:new THREE.CanvasTexture(cv)},H:{value:700}},vertexShader:'attribute vec4 tone;attribute float size;uniform float H;varying vec4 c;void main(){c=tone;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=size*H/max(.4,-p.z);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform sampler2D map;varying vec4 c;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(c.rgb,t.a*c.a);if(gl_FragColor.a<.01)discard;}'}));cloud.frustumCulled=false;cloud.renderOrder=3;scene.add(cloud);let pn=0;
  const puff=(x,y,z,k,s,a,l,vx=0,vy=.8,vz=0)=>Object.assign(puffs[pn++%NP],{x,y,z,k,s,a,l,t:0,vx:vx+(Math.random()-.5)*.5,vy,vz:vz+(Math.random()-.5)*.5});
  let clock=0,smokeT=0,skidT=0,was=null,wasV=0,otherV=null,g0=1,told=0;
  const sparks=(v,imp)=>{const n=Math.min(9,imp);for(let i=0;i<n;i++)puff(v.x+(Math.random()-.5)*2,v.y+.6+Math.random()*.6,v.z+(Math.random()-.5)*2,.62,.3+Math.random()*.4,.34,.7+Math.random()*.5,0,.5);};
  cars.onHurt=(v,imp)=>{if(imp>5&&dist(v.x,v.z,E.camera.position.x,E.camera.position.z)<70)sparks(v,imp);if(v!==was&&snd)snd.crash(imp*.7,clamp(1-dist(v.x,v.z,E.camera.position.x,E.camera.position.z)/70,0,1)*.6+.001);};
  const near=(x,z,r=8)=>SERVICES.find(s=>dist(s.bx,s.bz,x,z)<r),closest=(x,z)=>SERVICES.reduce((a,b)=>dist(a.bx,a.bz,x,z)<dist(b.bx,b.bz,x,z)?a:b),price=v=>Math.max(8,Math.round(v.dmg*(v.T.air?6:v.T.price>7000?1.6:v.type==='bus'?1.2:.9)));
  return {SERVICES,near,closest,price,
    wrench(){snd?.wrench();},door(){snd?.door();},horn(k){snd?.horn(k);},get sounds(){return snd;},
    start(v){if(snd&&v&&v.type!=='bike'&&!v.T.air){snd.door();snd.starter();}},
    update(dt,v,AC,running,inp){
      clock+=dt;if(AC&&!snd)snd=sounds(AC);const cam=E.camera.position,car=v&&v.type!=='bike'&&!v.T.air?v:null;
      for(let i=0;i<groups.length;i++)groups[i].visible=dist(SERVICES[i].bx,SERVICES[i].bz,cam.x,cam.z)<(lite?140:260);
      if(car&&!E.room){ // rubber and smoke
        if(car.skid>.25&&Math.hypot(car.v,car.s)>2.5){const fx=Math.sin(car.h),fz=-Math.cos(car.h),k=car.len*.3,o=car.wid*.41;for(const [i,f,r] of [[0,-k,-o],[1,-k,o],[2,k,-o],[3,k,o]])if(i<2||car.skid>.5)mark(i,car.x+fx*f-fz*r,car.z+fz*f+fx*r,car.h,car.soft?.16:clamp(car.skid*.62,.12,.55));
          if((skidT-=dt)<0&&car.skid>.55){skidT=.05;const r=Math.random()<.5?-o:o;puff(car.x-fx*k-fz*r,car.y+.25,car.z-fz*k+fx*r,car.soft?.42:.86,.5,car.soft?.3:.22,1.1,0,.5);}}
        if(car.dmg>70&&(smokeT-=dt)<0){const bad=clamp((car.dmg-70)/30,0,1);smokeT=.16-bad*.1;const k=car.len*.36;puff(car.x+Math.sin(car.h)*k,car.y+1,car.z-Math.cos(car.h)*k,.8-bad*.62,.35+bad*.35,.22+bad*.3,1.6+bad,Math.sin(car.h)*car.v*.5,1.1+bad*.6,-Math.cos(car.h)*car.v*.5);}
        if(car.bump>1.2){snd&&(car.bump>3?snd.crash(car.bump):snd.thud(.22));if(car.bump>4)sparks(car,car.bump);}
      }
      for(let i=0;i<NP;i++){const p=puffs[i];if(p.t<p.l){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=1-dt;p.vz*=1-dt;const u=p.t/p.l;pp.set([p.x,p.y,p.z],i*3);pc.set([p.k,p.k,p.k,p.a*(1-u)*Math.min(1,u*7)],i*4);ps[i]=p.s*(1+u*2.6);}else pc[i*4+3]=0;}
      pg.attributes.position.needsUpdate=pg.attributes.tone.needsUpdate=pg.attributes.size.needsUpdate=true;cloud.material.uniforms.H.value=innerHeight*.8*E.renderer.getPixelRatio();
      if(!snd){was=car;return;}
      if(car!==was){was=car;g0=1;}
      if(car&&running){const sp=Math.abs(car.v),[g,rpm]=gear(sp*(car.type==='bus'?1.5:car.T.mass>1.5?.82:1)),gas=inp.gas>0&&car.v>=0||inp.gas<0&&car.v<=0?1:0,dead=false;if(g!==g0){if(g>g0)car.shift=.16;g0=g;}
        const slipR=car.skid>.5&&sp<6?1500:0,miss=car.dmg>80&&Math.sin(clock*23)>.6?.4:1;snd.mine(dead?0:(.16+gas*.13+rpm/4400*.09)*miss,dead?300:(car.shift>0?rpm*.8:rpm)+slipR+gas*150,gas*(.4+rpm/6000),car.type==='bus');
        snd.road(Math.min(.16,sp*.0062),car.soft?230:300+sp*14);snd.wind(Math.max(0,sp-12)*.0028,600+sp*22);const q=car.soft?0:car.skid>.3?Math.min(.3,car.skid*.26):0;snd.skid(q,1050+sp*16);snd.skid2(q*.55,1700+sp*21);
      }else{snd.mine(0,850,0,0);snd.road(0);snd.wind(0);snd.skid(0);snd.skid2(0);}
      let b=null,bd=55;if(running&&!E.room)for(const o of cars.traffic)if(o!==car&&o.type!=='bike'){const d=dist(o.x,o.z,cam.x,cam.z);if(d<bd){bd=d;b=o;}}
      if(b){const dir=E.camera.getWorldDirection(new THREE.Vector3()),dx=(b.x-cam.x)/Math.max(bd,1),dz=(b.z-cam.z)/Math.max(bd,1),away=(Math.sin(b.h)*dx-Math.cos(b.h)*dz)*b.v,[,rpm]=gear(Math.abs(b.v));snd.other(.13*Math.pow(1-bd/55,2),(rpm+100)*(1-away/340*1.5),.25,b.type==='bus',clamp(-dir.z*dx+dir.x*dz,-1,1)*.8);}else snd.other(0,850,0,0);
    }};
}
