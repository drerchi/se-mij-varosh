import {createCast} from './cast.js?v=f2e68338';
import {weather} from './fx.js?v=f2e68338';
// Cars, minibuses and bicycles: drawing, driving, street traffic. Vehicle forward is local +x;
// heading h uses the same convention as the player: forward = (sin h, 0, -cos h).
import * as THREE from 'three';
import {tint,merge} from './people.js?v=f2e68338';
import {carParts} from './cars.js?v=f2e68338';
import {SPECS,Fleet,kindAt} from './carkit.js?v=f2e68338';
import {createAir} from './air.js?v=f2e68338';
const box=(w,h,d,x,y,z,c)=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c);
const cyl=(r,l,x,y,z,c,axis='z',seg=16)=>{const g=new THREE.CylinderGeometry(r,r,l,seg);if(axis==='z')g.rotateX(Math.PI/2);if(axis==='x')g.rotateZ(Math.PI/2);return tint(g.translate(x,y,z),c);};
export const tube=(a,b,r,c,seg=7)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),l=d.length();return tint(new THREE.CylinderGeometry(r,r,l,seg).translate(0,l/2,0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())).translate(...a),c);};
export function wheel(r=.34){const L=[tint(new THREE.TorusGeometry(r,.021,7,26),0x17181a),tint(new THREE.TorusGeometry(r-.022,.009,5,26),0xc9ced0),cyl(.024,.08,0,0,0,0x8a8f92)];for(let i=0;i<10;i++){const a=i/10*Math.PI*2;L.push(tube([0,0,0],[Math.cos(a)*(r-.02),Math.sin(a)*(r-.02),0],.0022,0xc9ced0,3));}return merge(L);}
export const BIKE={rear:[-.53,.35,0],front:[.54,.35,0]};
function bikeFrame(){
  const w=0xffffff,k=0x1d1b1a,m=0xb9bec1,L=[];const bb=[-.08,.29,0],seat=[-.24,.8,0],head=[.36,.86,0],headLo=[.4,.7,0],r=BIKE.rear,f=BIKE.front;
  L.push(tube(bb,seat,.016,w),tube(seat,head,.016,w),tube(bb,headLo,.019,w),tube(headLo,[.33,.98,0],.018,w));
  for(const s of [-.045,.045])L.push(tube([bb[0],bb[1],s*.6],[r[0],r[1],s],.009,w),tube([seat[0],seat[1]-.03,s*.5],[r[0],r[1],s],.008,w),tube([headLo[0],headLo[1],s],[f[0],f[1],s],.012,w));
  L.push(tube(seat,[-.27,.95,0],.013,m),tint(new THREE.SphereGeometry(.1,12,8).scale(1.45,.34,.85).translate(-.29,.975,0),k),tube([.33,.98,0],[.31,1.08,0],.013,m),
    tube([.31,1.08,-.27],[.31,1.08,.27],.012,m),tube([.31,1.08,.27],[.17,1.06,.3],.015,k),tube([.31,1.08,-.27],[.17,1.06,-.3],.015,k),
    tint(new THREE.TorusGeometry(.375,.017,5,14,2.1).scale(1,1,1.8).rotateZ(.75).translate(...r),w),tint(new THREE.TorusGeometry(.375,.017,5,14,1.5).scale(1,1,1.8).rotateZ(.8).translate(...f),w),
    box(.34,.015,.15,-.55,.77,0,m),cyl(.095,.012,bb[0],bb[1],.05,m),box(.1,.02,.08,-.08,.13,.12,k),box(.1,.02,.08,-.08,.45,-.12,k),cyl(.05,.05,.47,.83,0,0xf5edc9,'x',12),box(.02,.05,.05,-.71,.72,0,0xb3261b));
  return merge(L);
}
export const TYPES={...SPECS,bus:{name:'Маршрутка',len:7,wid:2.24,h:2.7,max:25,acc:4.5,price:3200,mass:3.2,seat:[2.4,-.5],cam:10.5},bike:{name:'Біціглі',len:1.8,wid:.6,h:1.1,max:11.5,acc:5,price:150,mass:.12,cam:4.6},
  shark:{name:'Шаркань-2',len:2.7,wid:.95,h:1.3,max:75,acc:22,price:120000,mass:.6,cam:6.4,air:'hover',dear:1,only:1,ride:1,tough:1}}; // only: for the administrator (rockets.js)
// As on the streets there: mostly black and white, then grey, some blue, now and then a red one.
const PAINT=['15171A','F1F1EE','8D9297','101114','E8E8E4','22395F','1B1D21','F1F1EE','B9BEC1','15171A','ECECE8','101114','F1F1EE','5C6268','1B1D21','E8E8E4','2C4A75','15171A','F1F1EE','8A2A27'].map(h=>new THREE.Color('#'+h)),BIKEP=[0x2f6da8,0xb5332c,0x2f7d4f,0xd8a52f,0x1f2326,0xe7e3d8,0x7a3f8c].map(h=>new THREE.Color(h));
// Dents: every car carries four numbers (front, rear, right, left); the metal folds in the vertex shader, the paint gets scratched.
const cap1=(v,a)=>Math.max(-a,Math.min(a,v));
const bend=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
    attribute vec4 aDent;varying float vDent;varying vec3 vCar;float dn(vec3 p){return sin(p.x*7.3+p.y*11.1)*.5+sin(p.z*9.7-p.y*6.3+p.x*3.1)*.5;}`)
   .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
    vec4 dz_=vec4(smoothstep(.7,2.15,position.x),smoothstep(.7,2.15,-position.x),smoothstep(.36,.8,position.z)*(1.-.5*abs(position.x)/2.4),smoothstep(.36,.8,-position.z)*(1.-.5*abs(position.x)/2.4))*aDent*smoothstep(.16,.55,position.y);
    float dk_=dz_.x+dz_.y+dz_.z+dz_.w,dq_=dn(position);objectNormal=normalize(objectNormal+vec3(sin(position.z*5.3+position.y*8.),dq_,sin(position.x*4.7+position.y*6.))*min(dk_,1.)*.42);`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    vDent=dk_;vCar=position;transformed.x+=(dz_.y-dz_.x)*(.20+.17*dq_);transformed.z+=(dz_.w-dz_.z)*(.10+.09*dq_);transformed.y+=(dz_.x+dz_.y)*(.05+.10*dn(position*1.7))*smoothstep(.5,.9,position.y);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vDent;varying vec3 vCar;float ch(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}\nfloat cn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z);}')
   .replace('#include <color_fragment>',`#include <color_fragment>
    {float q=cn(vCar*vec3(5.,9.,5.))*.6+cn(vCar*vec3(9.,46.,9.)+7.)*.4,w=smoothstep(.80-.42*min(vDent,1.),.92-.3*min(vDent,1.),q)*smoothstep(.05,.3,vDent);diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.28*min(vDent,1.)),vec3(.17,.155,.14),w*.8);}`);},dents=m=>{m.onBeforeCompile=bend;return m;};
const m4=new THREE.Matrix4(),e=new THREE.Euler(0,0,0,'YZX'),q=new THREE.Quaternion(),p3=new THREE.Vector3(),one=new THREE.Vector3(1,1,1);
export const wrap=a=>{a%=Math.PI*2;return a>Math.PI?a-Math.PI*2:a<-Math.PI?a+Math.PI*2:a;};
export class Vehicles{
  constructor(E){
    this.E=E;this.list=[];this.sets={};this.old={};for(const k in TYPES)this.sets[k]={cap:k==='bus'?16:k==='bike'?130:320,used:0};this.fleet=new Fleet(E,E.scene,bend);this.air=createAir(E,this.fleet);this.cast=createCast(E);const {scene}=E,A=E.assets;
    const set=(name,parts,cap)=>{const dent=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);dent.setUsage(THREE.DynamicDrawUsage);this.old[name]={cap,dent,meshes:parts.map(([g,mat,painted])=>{const m=new THREE.InstancedMesh(g,mat,cap);m.castShadow=m.receiveShadow=!mat.shade;m.frustumCulled=false;m.painted=painted;m.count=0;if(name!=='bike'&&!mat.shade)m.geometry.setAttribute('aDent',dent);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(painted)m.setColorAt(0,PAINT[0]);scene.add(m);return m;})};};
    const M=(o,C=THREE.MeshStandardMaterial)=>dents(new C({vertexColors:true,envMap:E.envTex,shadowSide:THREE.DoubleSide,...o}));
    const near={paint:M({roughness:.42,clearcoat:1,clearcoatRoughness:.07,envMapIntensity:.45},THREE.MeshPhysicalMaterial),glass:M({roughness:.06,metalness:.3,envMapIntensity:.8}),chrome:M({roughness:.2,metalness:1,envMapIntensity:.6}),trim:M({roughness:.6,envMapIntensity:.3})},
      far={...near,paint:M({roughness:.24,envMapIntensity:.4})};
    // Soft dark patch under each body: daylight does not reach there, even in the shade of houses.
    const cv=document.createElement('canvas');cv.width=128;cv.height=64;const g2=cv.getContext('2d');g2.filter='blur(5px)';g2.fillStyle='rgba(0,0,0,.96)';g2.fillRect(11,11,106,42);
    const under=new THREE.MeshBasicMaterial({color:0,map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});under.shade=true;
    // Full detail for the cars around the player, a light version of the same body further away.
    // The plain bodies stand in for the real cars (carkit.js) until those have come over the net.
    for(const [n,cap,k,mats,full] of [['bus',16,'',near,true],['bus',16,'~',far,false],['saloon',90,'~',far,false],['liftback',90,'~',far,false]])set(n+k,Object.entries(carParts(n,full)).map(([p,g])=>[g,mats[p],p==='paint']),cap);
    this.under=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(0,.025,0),under,320);this.under.frustumCulled=false;this.under.count=0;this.under.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(this.under);
    // The lamps on the roof of the patrol car: blue on both halves, by turns.
    this.lamps=[-1,1].map(s=>{const m=new THREE.InstancedMesh(new THREE.BoxGeometry(.24,.12,.52).translate(0,0,s*.29),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),12);m.frustumCulled=false;m.count=0;m.setColorAt(0,PAINT[0]);scene.add(m);return m;});
    const bw=wheel(),bm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.35});
    set('bike',[[bikeFrame(),bm,true],[bw.clone().translate(...BIKE.rear),bm,false],[bw.clone().translate(...BIKE.front),bm,false]],130);
    const main=A.game.main||[],onMain=(x,z)=>main.some(l=>l.some((a,i)=>{const b=l[i+1];if(!b)return false;const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z)<6.5;}));
    // Angled rows on the left of the one-way main streets, as in the street photographs.
    (A.game.angled||[]).forEach(([x,z,h],i)=>this.add((i*7)%5<2?'saloon':'liftback',x,z,h,PAINT[(i*7+Math.floor(i/3))%20],true));
    A.parking.cars.forEach((c,i)=>!onMain(c.x,-c.z)&&this.add(i%2?'liftback':'saloon',c.x,-c.z,(c.yaw+90)*Math.PI/180,PAINT[(i*7+Math.floor(i/5))%20],true)); // Parking.json is in Unity axes
    A.game.bikes.forEach(([x,z,h],i)=>this.add('bike',x,z,h,BIKEP[i%BIKEP.length],true));
    // Street graph for traffic and walkers
    const G=A.game;this.nodes=G.nodes;this.adj=G.nodes.map(()=>[]);this.edges=G.edges;
    G.edges.forEach(([a,b,w,one])=>{this.adj[a].push([b,w]);if(!one)this.adj[b].push([a,w]);});
    this.traffic=[];this.loose=[];this.timer=0;
  }
  add(type,x,z,h,color,parked=false){
    type=kindAt(type,x,z);const s=this.sets[type];if(!s||s.used>=s.cap)return null;s.used++;
    const v={type,...TYPES[type],T:TYPES[type],m:new THREE.Matrix4(),x,z,h,y:this.E.groundAt(x,z)-.1,v:0,pitch:0,roll:0,steer:0,parked,color,spin:0,vy:0,s:0,w:0,dive:0,rv:0,dv:0,dmg:0,dent:null};
    this.list.push(v);this.settle(v,true);this.place(v);return v;
  }
  remove(v){if(!this.list.includes(v))return;const l=this.loose.indexOf(v);if(l>=0)this.loose.splice(l,1);this.sets[v.type].used--;this.list.splice(this.list.indexOf(v),1);}
  place(v){
    e.set(0,Math.PI/2-v.h,v.pitch+(v.dive||0));q.setFromEuler(e);if(v.roll)q.multiply(new THREE.Quaternion().setFromAxisAngle(p3.set(1,0,0),v.roll));
    v.m.compose(p3.set(v.x,v.y,v.z),q,one);
  }
  // Fills the instance buffers with the vehicles worth drawing: everything close by (they cast shadows), further ones only in front of the camera.
  // The town's shadow map is redrawn only now and then, so whatever moves is left out of it and gets its own shadow (cast.js), fresh in every picture.
  draw(cam,dir,lite){
    const E=this.E,live=E.live,me=E.game?.st?.car,C=this.cast;C.begin(cam);
    const O=this.old,F=this.fleet,t0=performance.now()/1000;for(const k in O)O[k].n=0;for(const k in F.sets){const s=F.sets[k];if(s.near)s.near.n=s.mid.n=s.far.n=0;}let un=0,ln=0;
    for(const v of this.list){const go=!live&&(v===me||!!v.net||!!v.route||Math.abs(v.v)>.25||!!v.vel&&!v.grounded);if(go!==!!v.go){v.go=go;v.flip=performance.now();if(!live)E.shadowsChanged();}}
    // The hero's own car first, and always a few places kept for what moves: it must never be the one that finds no room.
    const L4=this.list.includes(me)?[me,...this.list.filter(v=>v!==me)]:this.list,room=(s,pass)=>s.n<s.cap-(pass?0:Math.min(10,s.cap>>2));
    for(const pass of [0,1]){for(const v of L4){if(!!v.go!==!!pass)continue;
      const dx=v.x-cam.x,dz=v.z-cam.z,dy=v.y-cam.y,d2=dx*dx+dz*dz+dy*dy,far=(v.type==='bike'?75:v.type==='bus'?320:v.T.air?900:v.T.sign?300:210)*(lite?.6:1);
      if(d2>far*far||(d2>45*45&&dx*dir.x+dz*dir.z<0))continue;if(!live&&(C.tick>(v.flip||0)?v.go:!v.go&&v.flip))C.add(v,d2);if(v.T.air){v.seen=t0;continue;}
      const near=lite?12:26,mid=lite?38:85,K=v.T.kit&&F.get(v.type,v.T);let s;if(K)s=d2<near*near&&room(K.near,pass||v===me)?K.near:d2<mid*mid&&room(K.mid,pass||v===me)?K.mid:K.far;else s=O[v.type==='bike'?'bike':v.type==='bus'?(d2>near*near?'bus~':'bus'):(v.T.old||'liftback')+'~'];
      if(!s||!room(s,pass||v===me))continue;const i=s.n++,A=s.dent.array,D=v.dent;for(let k=0;k<4;k++)A[i*4+k]=D?D[k]:0;
      if(s.motion){
        const dt=Math.max(.001,Math.min(.1,t0-(v.wheelTime??t0)));
        const braking=(v.braking&&v===this.E.game?.st?.car)||((v.lastSpeed??0)-Math.abs(v.v))/dt>2;
        v.travel=((v.travel||0)+v.v*dt)%10000;
        v.lastSpeed=Math.abs(v.v);v.wheelTime=t0;
        const lights=v.parked&&Math.abs(v.v)<.1&&v!==this.E.game?.st?.car?0:.32+weather.dusk.value*.39+weather.rain.value*.6;
        s.motion.setXYZW(i,v.travel,v.steer*.53/(1+.075*Math.abs(v.v)),braking?1:0,lights);
      }
      if(s.m){v.m.toArray(s.m.instanceMatrix.array,i*16);v.color.toArray(s.m.instanceColor.array,i*3);}else for(const m of s.meshes){v.m.toArray(m.instanceMatrix.array,i*16);if(m.painted)v.color.toArray(m.instanceColor.array,i*3);}
      if(v.type!=='bike'&&un<320&&!v.lifted){const U=this.under.instanceMatrix.array,a=v.m.elements,o=un++*16,l=v.len+.6,w=v.wid+.8;for(let k=0;k<4;k++){U[o+k]=a[k]*l;U[o+4+k]=a[4+k];U[o+8+k]=a[8+k]*w;U[o+12+k]=a[12+k];}}
      if(v.T.bar&&ln<12){const f=Math.floor(t0*7)%4,on=v.siren;this.lamps.forEach((m,j)=>{m4.makeTranslation(v.T.bar[1],v.T.bar[0]+.02,0).premultiply(v.m).toArray(m.instanceMatrix.array,ln*16);const h=on&&(f>>1)===j&&f%2===0;m.instanceColor.array.set(h?[1.2,1.8,6]:[.03,.07,.35],ln*3);});ln++;}
    }if(!pass){for(const k in O){const s=O[k];for(const m of s.meshes)C.still(m,s.n);}for(const k in F.sets){const q=F.sets[k];if(q.near)for(const s of [q.near,q.mid,q.far])C.still(s.m,s.n);}}}
    C.end();
    const put=(m,n)=>{m.count=n;if(n){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}};
    for(const k in O){const s=O[k];if(s.n)s.dent.needsUpdate=true;for(const m of s.meshes)put(m,s.n);}
    for(const k in F.sets){const q=F.sets[k];if(q.near)for(const s of [q.near,q.mid,q.far]){if(s.n){s.dent.needsUpdate=true;if(s.motion)s.motion.needsUpdate=true;}put(s.m,s.n);}}
    put(this.under,un);for(const m of this.lamps)put(m,ln);this.air.draw(this.list,cam,t0);
  }
  settle(v,snap,dt=.016){ if(v.T.air)return this.air.rest(v); // sit on the ground: height and pitch from under both axles
    const g=this.E.groundAt,s=Math.sin(v.h),c=-Math.cos(v.h),k=v.len*.32,a=g(v.x+s*k,v.z+c*k),b=g(v.x-s*k,v.z-c*k),y=(a+b)/2-(v.type==='bike'?.02:.09),pt=Math.atan2(a-b,k*2);
    if(snap){v.y=y;v.pitch=pt;return;}
    v.vy-=18*dt;v.y+=v.vy*dt;if(v.y<=y){v.vy=Math.max(0,(y-v.y)/dt*.25);if(v.vy<2)v.vy=0;v.y=y;}v.pitch+=(pt-v.pitch)*Math.min(1,dt*9);
  }
  circles(v){const s=Math.sin(v.h),c=-Math.cos(v.h),k=v.len/2-v.wid/2;return v.type==='bike'?[[v.x,v.z]]:v.type==='bus'?[[v.x+s*k,v.z+c*k],[v.x,v.z],[v.x-s*k,v.z-c*k]]:[[v.x+s*k,v.z+c*k],[v.x-s*k,v.z-c*k]];}
  // Player driving. input: gas -1..1, steer -1..1, brake (hand brake: the tail lets go)
  // v.v — speed along the car, v.s — sideways (to the right), v.w — turning. Tyres hold only so much: beyond that the car slides.
  drive(v,inp,dt){
    v.braking=!!inp.brake||inp.gas*v.v<-.2;
    if(v.T.air)return this.air.fly(v,inp,dt,this);
    if(v.sl){v.v+=v.sl.x*Math.sin(v.h)-v.sl.z*Math.cos(v.h);v.s+=v.sl.x*Math.cos(v.h)+v.sl.z*Math.sin(v.h);v.sl=null;const l=this.loose.indexOf(v);if(l>=0)this.loose.splice(l,1);}
    const soft=this.E.surfaceAt(v.x,v.z)==='green',bike=v.type==='bike',off=soft?.62:1,sick=bike?1:1-.55*v.dmg/100,max=v.max*(inp.boost||1)*off*(sick||.3),was=v.v;v.soft=soft;
    v.shift=Math.max(0,(v.shift||0)-dt);const pull=v.shift>0?.25:1;
    if(inp.gas>0&&sick)v.v+=v.acc*inp.gas*pull*sick*dt*(1-Math.max(0,v.v)/max)*(v.v<0?3:1.35)*(inp.boost||1);
    else if(inp.gas<0)v.v+=(v.v>.5?-13*(soft?.6:1):-(sick?v.acc*.7:0)*(1+Math.min(0,v.v)/(bike?2.5:9)))*dt;
    v.v-=v.v*(inp.gas?.014:.3)*dt+v.v*Math.abs(v.v)*.0004*dt+Math.sign(v.v)*Math.min(Math.abs(v.v),(off<1?2.2:.5)*dt);
    if(inp.brake)v.v-=Math.sign(v.v)*Math.min(Math.abs(v.v),(bike?22:Math.abs(inp.steer)>.3&&Math.abs(v.v)>6?5.5:12)*dt);
    v.v-=Math.sin(v.pitch)*(bike?7:4)*dt;
    const bent=!bike&&v.dent?(v.dent[2]-v.dent[3])*.025:0;
    v.steer+=(inp.steer+bent-v.steer)*Math.min(1,dt*(bike?7:inp.steer?5/(1+Math.abs(v.v)*.03):9));
    const sp=Math.abs(v.v);let hit=0;v.skid=0;
    if(bike){const turn=v.steer*1.9*Math.min(1,sp/6)/(1+sp*.05);v.h=wrap(v.h+turn*Math.sign(v.v||1)*dt);v.roll+=(turn*sp*.055-v.roll)*Math.min(1,dt*8);v.s=0;v.w=0;}
    else{
      const bus=v.type==='bus',hand=inp.brake&&sp>5,G=(soft?7.5:bus?9.5:13.5),hold=hand?.34:1;
      const lim=G*(hand?1.9:.72)/Math.max(sp,3),want=cap1(v.v*Math.tan(cap1(v.steer,1)*(bus?.62:.64)/(1+sp*.075))/(v.len*.58),lim);
      v.w+=(want-v.w)*Math.min(1,dt*(hand||Math.abs(v.s)>3?4.5:10));const a=v.w*dt,c=Math.cos(a),n=Math.sin(a);v.h=wrap(v.h+a);
      [v.v,v.s]=[v.v*c+v.s*n,v.s*c-v.v*n];v.slip=Math.abs(v.s);v.s-=Math.sign(v.s)*Math.min(Math.abs(v.s),G*hold*dt);
      if(Math.abs(v.s)>4)v.v-=Math.sign(v.v)*Math.min(Math.abs(v.v),2.6*dt);
      const locked=inp.gas<0&&was>9||inp.brake&&sp>4,spin=inp.gas>0&&sp<5&&(inp.boost||1)>1.2&&sick;v.skid=Math.min(1,Math.max(Math.abs(v.s)>1.1?Math.abs(v.s)/5:0,locked?.55:0,spin?.6:0))*(soft?.35:1);
      // body on its springs: nose down under the brakes, leaning out of the bend
      const acc=(v.v-was)/dt;v.dv+=((cap1(acc,14)*.0036-v.dive)*95-v.dv*9)*dt;v.dive+=v.dv*dt;
      v.rv+=((-cap1(v.w*v.v,11)*.0068-v.roll)*80-v.rv*7.5)*dt;v.roll+=v.rv*dt;
    }
    const F=()=>[Math.sin(v.h),-Math.cos(v.h)],n=Math.max(1,Math.ceil(Math.hypot(sp,v.s)*dt/.3)),P={x:0,y:v.y,z:0};
    for(let i=0;i<n;i++){
      let [fx,fz]=F();v.x+=(fx*v.v-fz*v.s)*dt/n;v.z+=(fz*v.v+fx*v.s)*dt/n;
      const cs=this.circles(v);cs.forEach(([x,z],k)=>{P.x=x;P.z=z;const d=this.E.collide(P,v.wid*.5);if(!d)return;const px=P.x-x,pz=P.z-z,l=Math.hypot(px,pz);v.x+=px*.95;v.z+=pz*.95;if(l<1e-4)return;
        if(cs.length>1&&k!==1){const side=(px*Math.cos(v.h)+pz*Math.sin(v.h))*(k===0?1:-1);v.h+=side*.1;}
        const nx=px/l,nz=pz/l;[fx,fz]=F();let X=fx*v.v-fz*v.s,Z=fz*v.v+fx*v.s;const vn=X*nx+Z*nz;if(vn>=0)return;const imp=-vn;X-=nx*vn*1.2;Z-=nz*vn*1.2;const rub=1-Math.min(.35,imp*.03);X*=rub;Z*=rub;
        v.v=X*fx+Z*fz;v.s=-X*fz+Z*fx;if(!bike)v.w=cap1(v.w+(-(z-v.z)*nx+(x-v.x)*nz)*imp*.09,2.4);else v.s=0;hit=Math.max(hit,imp);this.hurt(v,imp,nx,nz);});
    }
    v.bump=hit;
    for(const o of this.list)if(o!==v&&Math.abs(o.x-v.x)<8&&Math.abs(o.z-v.z)<8&&Math.abs(o.y-v.y)<2)this.push(v,o);
    const air=v.vy;this.settle(v,false,dt);if(air<-6&&v.vy>=0&&!bike){v.dv-=.5;this.hurt(v,-air*.6,0,0);v.bump=Math.max(v.bump,-air*.5);}
    v.spin+=v.v*dt/.34;this.place(v);
  }
  // n — which way the blow pushes the car (world). Slow touches only knock, fast ones fold the metal.
  hurt(v,imp,nx,nz){
    if(v.type==='bike'||v.sale||v.net||v.T.tough||imp<5)return;const k=(imp-4.4)/(12+v.T.mass*2.4);v.dent??=new Float32Array(4);
    const f=-(nx*Math.sin(v.h)-nz*Math.cos(v.h)),r=-(nx*Math.cos(v.h)+nz*Math.sin(v.h)),D=v.dent,add=(i,a)=>{if(a>.35)D[i]=Math.min(1,D[i]+a*k*.5);};add(0,f);add(1,-f);add(2,r);add(3,-r);
    v.dmg=Math.min(100,v.dmg+.4*Math.pow(imp-4,1.35)*(v.T.price>7000?1.5:v.type==='bus'?1.2:2));this.onHurt?.(v,imp);this.onState?.(v);
  }
  mend(v){v.dmg=0;v.dent=null;this.onState?.(v);}
  // The state of the body in a few characters, for the saved game and for other players: damage and four dents of 0-9.
  code(v){return v.dmg>1||v.dent?Math.round(v.dmg)+'.'+Array.from(v.dent||[0,0,0,0],a=>Math.round(a*9)).join(''):'';}
  bent(v,c){const m=/^(\d{1,3})\.(\d{4})$/.exec(typeof c==='string'?c:'');if(!m){v.dmg=0;v.dent=null;return;}v.dmg=Math.min(100,+m[1]);v.dent=Float32Array.from(m[2],a=>a/9);}
  // Two vehicles meet: an exchange of momentum along the line between them.
  push(a,b){if(b.lifted||a.lifted)return;for(const [x,z] of this.circles(a))for(const [u,w] of this.circles(b)){
    const dx=u-x,dz=w-z,d=Math.hypot(dx,dz)||.01,r=(a.wid+b.wid)*.48;if(d>=r)continue;const nx=dx/d,nz=dz/d,ma=a.T.mass||1,mb=b.T.mass||1,share=ma/(ma+mb),k=r-d;
    b.x+=nx*k*share;b.z+=nz*k*share;a.x-=nx*k*(1-share);a.z-=nz*k*(1-share);
    const fx=Math.sin(a.h),fz=-Math.cos(a.h),gx=Math.sin(b.h),gz=-Math.cos(b.h);let X=fx*a.v-fz*(a.s||0),Z=fz*a.v+fx*(a.s||0),U=b.sl?b.sl.x:gx*b.v,W=b.sl?b.sl.z:gz*b.v;const rel=(X-U)*nx+(Z-W)*nz;
    if(rel>.2){const J=1.22*rel/(1/ma+1/mb);X-=nx*J/ma;Z-=nz*J/ma;U+=nx*J/mb;W+=nz*J/mb;a.v=X*fx+Z*fz;a.s=a.type==='bike'?0:-X*fz+Z*fx;a.w=cap1((a.w||0)-(-(z-a.z)*nx+(x-a.x)*nz)*rel*.05*mb/(ma+mb)*2,2.2);
      if(!b.net){if(!b.sl){b.sl={x:0,z:0,w:0};this.loose.push(b);}b.sl.x=U;b.sl.z=W;b.sl.w=cap1(b.sl.w+(-(w-b.z)*nx+(u-b.x)*nz)*rel*.07*share*2,2.6);b.v=0;b.stun=Math.max(b.stun||0,1.2+rel*.25);}
      if(b.type!=='bike'){a.bump=Math.max(a.bump||0,rel);this.hurt(a,rel*2*(1-share),-nx,-nz);}this.hurt(b,rel*2*share,nx,nz);if(rel>4)this.onCrash?.(a,b,rel);}
    const P={x:b.x,y:b.y,z:b.z};this.E.collide(P,b.wid*.5);b.x=P.x;b.z=P.z;this.settle(b,true);this.place(b);b.parked&&(b.moved=true);
  }}
  // Cars that were hit slide on their locked wheels, turn and come to rest.
  slide(dt){
    for(let i=this.loose.length-1;i>=0;i--){const b=this.loose[i],q=b.sl;if(!q){this.loose.splice(i,1);continue;}
      const fx=Math.sin(b.h),fz=-Math.cos(b.h);let f=q.x*fx+q.z*fz,s=-q.x*fz+q.z*fx;const slow=(v,a)=>v-Math.sign(v)*Math.min(Math.abs(v),a*dt);f=slow(f,b.type==='bike'?5:3.6);s=slow(s,b.type==='bike'?6:9.5);q.x=f*fx-s*fz;q.z=f*fz+s*fx;q.w=slow(q.w,3.2);b.h=wrap(b.h+q.w*dt);b.x+=q.x*dt;b.z+=q.z*dt;
      for(const [x,z] of this.circles(b)){const P={x,y:b.y,z};if(!this.E.collide(P,b.wid*.5))continue;const px=P.x-x,pz=P.z-z,l=Math.hypot(px,pz);b.x+=px;b.z+=pz;if(l<1e-4)continue;const vn=(q.x*px+q.z*pz)/l;if(vn<0){q.x-=px/l*vn*1.2;q.z-=pz/l*vn*1.2;this.hurt(b,-vn,px/l,pz/l);}}
      this.settle(b,true);this.place(b);if(Math.hypot(q.x,q.z)<.08&&Math.abs(q.w)<.05){b.sl=null;this.loose.splice(i,1);}}
  }
  near(x,z,r,f){let best=null,bd=r;for(const v of this.list){if(f&&!f(v))continue;for(const [a,b] of this.circles(v)){const d=Math.hypot(a-x,b-z)-v.wid/2;if(d<bd){bd=d;best=v;}}}return best;}
  // ---- street traffic: a dozen or so cars live around the player and follow the real streets
  randomEdge(x,z,rmin,rmax){
    for(let i=0;i<60;i++){const k=Math.floor(Math.random()*this.edges.length),[a,b,w]=this.edges[k],A=this.nodes[a],B=this.nodes[b],mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2,d=Math.hypot(mx-x,mz-z);if(d>rmin&&d<rmax)return [a,b,w];}
    const near=this.edges.filter(([a,b])=>{const A=this.nodes[a],d=Math.hypot(A[0]-x,A[1]-z);return d>rmin&&d<rmax;});return near.length?near[Math.floor(Math.random()*near.length)]:null;
  }
  spawnTraffic(x,z,rmin=90){
    const g=this.randomEdge(x,z,rmin,210);if(!g)return;let [a,b,w]=g;if(!this.adj[a].some(q=>q[0]===b))[a,b]=[b,a];
    const A=this.nodes[a],B=this.nodes[b],t=Math.random(),h=Math.atan2(B[0]-A[0],-(B[1]-A[1])),px=A[0]+(B[0]-A[0])*t,pz=A[1]+(B[1]-A[1])*t;
    if(this.list.some(v=>Math.hypot(v.x-px,v.z-pz)<9))return;
    const type=Math.random()<.1?'bus':Math.random()<.07?'gle':Math.random()<.5?'saloon':'liftback',v=this.add(type,px,pz,h,type==='bus'?new THREE.Color([0xe8c33a,0xf0ede4,0x4a86b8][Math.floor(Math.random()*3)]):PAINT[Math.floor(Math.random()*20)]);
    if(!v)return;v.cab=v.T.dear;v.route=[a,b,w];v.cruise=(w>7?12.5:8.5)*(.8+Math.random()*.35);v.v=v.cruise*.6;v.honk=0;this.traffic.push(v);
  }
  updateTraffic(dt,player,obstacles,want=14){
    this.slide(Math.min(dt,.05));
    this.clock=(this.clock||0)+dt;this.timer+=dt;if(this.timer>.35){this.timer=0;if(this.traffic.length<want)this.spawnTraffic(player.x,player.z,this.traffic.length<4?45:90);}
    for(let i=this.traffic.length-1;i>=0;i--){
      const v=this.traffic[i];if(Math.hypot(v.x-player.x,v.z-player.z)>270){this.traffic.splice(i,1);this.remove(v);continue;}
      if(v.sl)continue;let [a,b,w]=v.route,A=this.nodes[a],B=this.nodes[b],dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;
      const s=(v.x-A[0])*dx+(v.z-A[1])*dz;
      if(s>L-Math.min(4,L*.4)){
        let next=this.adj[b].filter(q=>q[0]!==a);if(!next.length)next=this.adj[b];if(!next.length){this.traffic.splice(i,1);this.remove(v);continue;}
        const straight=next.map(n=>{const N=this.nodes[n[0]],ax=N[0]-B[0],az=N[1]-B[1],l=Math.hypot(ax,az)||1;return [(ax*dx+az*dz)/l+Math.random()*1.1,n];}).sort((p,q)=>q[0]-p[0])[0][1];
        v.route=[b,straight[0],straight[1]];continue;
      }
      // Aim at a point ahead in the right-hand lane.
      const lane=Math.min(w*.25,2.1),t=Math.min(L,Math.max(0,s)+5+v.v*.45),tx=A[0]+dx*t-dz*lane,tz=A[1]+dz*t+dx*lane;
      const da=wrap(Math.atan2(tx-v.x,-(tz-v.z))-v.h);let goal=v.cruise*Math.max(.32,1-Math.abs(da)*1.1);
      // Brake for whatever is ahead.
      const fx=Math.sin(v.h),fz=-Math.cos(v.h),look=5+Math.abs(v.v)*1.15;let blocked=false;
      const test=(x,z,r)=>{const ox=x-v.x,oz=z-v.z,f=ox*fx+oz*fz,l=Math.abs(ox*fz-oz*fx);if(f>0&&f<look+v.len/2+r&&l<v.wid/2+r+.25){goal=Math.min(goal,Math.max(0,(f-v.len/2-r-2)*.9));if(f<v.len/2+r+4)blocked=true;}};
      for(const o of this.list)if(o!==v&&Math.abs(o.y-v.y)<4&&Math.abs(o.x-v.x)<30&&Math.abs(o.z-v.z)<30&&!(o.parked&&!o.moved))for(const [x,z] of this.circles(o))test(x,z,o.wid/2);
      for(const o of obstacles)test(o.x,o.z,.45);
      const stop=this.lights?this.lights.stop(v,this.clock):1e9;if(stop<1e8){goal=Math.min(goal,stop<.4?0:Math.sqrt(2*5*stop));if(stop<3)v.stuck=0;}
      if(v.stun>0){v.stun-=dt;goal=0;}
      v.v+=Math.max(-14*dt,Math.min(5*dt,goal-v.v));v.h=wrap(v.h+Math.max(-1.7*dt,Math.min(1.7*dt,da*3*dt))*Math.min(1,Math.abs(v.v)/2.5));
      v.x+=fx*v.v*dt;v.z+=fz*v.v*dt;v.stuck=v.v<.4?(v.stuck||0)+dt:0;if(blocked&&v.stuck>2.5&&(v.honk-=dt)<=0){v.honk=5+Math.random()*4;this.onHonk?.(v);}
      if(v.stuck>25&&Math.hypot(v.x-player.x,v.z-player.z)>40){this.traffic.splice(i,1);this.remove(v);continue;}
      this.settle(v,true);this.place(v);
    }
  }
  release(v){const i=this.traffic.indexOf(v);if(i>=0)this.traffic.splice(i,1);v.route=null;v.parked=true;v.moved=true;}
}
