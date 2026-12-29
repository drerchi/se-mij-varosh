// «Шаркань-2», the administrator's flying motorcycle, and its rockets. Шаркань is the dragon of the Carpathian tales. The machine is drawn in dragon.js,
// not taken from anywhere. A rocket is seen by everybody; where it bursts is told by the one who fired. Others believe only a confirmed administrator (net.js).
import * as THREE from 'three';
import {tint,merge} from './people.js?v=f2e68338';
import {FX} from './fx.js?v=f2e68338';
import {createHoles} from './holes.js?v=f2e68338';
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),SPEED=95,BLAST=8.5;
const cone=(r,l,x,c)=>tint(new THREE.ConeGeometry(r,l,10).rotateZ(-Math.PI/2).translate(x,0,0),c),rod=(r,l,x,c)=>tint(new THREE.CylinderGeometry(r,r,l,10).rotateZ(-Math.PI/2).translate(x,0,0),c);
function rocketGeo(){const L=[rod(.05,.62,0,0x101113),cone(.05,.2,.41,0xc22a1c),rod(.052,.03,.2,0xc22a1c)];for(let i=0;i<4;i++){const g=new THREE.BoxGeometry(.16,.12,.01).translate(-.25,.09,0).rotateX(i*Math.PI/2);L.push(tint(g,0xb8322c));}return merge(L);}
// Fire, smoke and dust in one cloud of soft points.
function cloud(E,N){
  const P=new Float32Array(N*3),C=new Float32Array(N*4),S=new Float32Array(N),L=Array.from({length:N},()=>({t:0})),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('tone',new THREE.BufferAttribute(C,4));g.setAttribute('size',new THREE.BufferAttribute(S,1));for(const k in g.attributes)g.attributes[k].setUsage(THREE.DynamicDrawUsage);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{h:{value:500}},vertexShader:'attribute vec4 tone;attribute float size;uniform float h;varying vec4 c;void main(){c=tone;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=size*h*projectionMatrix[1][1]/max(.3,-p.z);}',
    fragmentShader:'varying vec4 c;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;float a=smoothstep(1.,.15,r+.07*sin(atan(q.y,q.x)*5.+c.a*9.));if(a<.01)discard;float fire=step(1.,c.a),k=fract(min(c.a,1.999));gl_FragColor=vec4(c.rgb*a*k,a*k*(1.-fire*.85));}'});
  const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=4;o.visible=false;E.scene.add(o);let i=0;const s=new THREE.Vector2();
  return {put(x,y,z,vx,vy,vz,life,size,grow,r,gg,b,alpha,fire,up=0){Object.assign(L[i],{x,y,z,vx,vy,vz,t:life,T:life,size,grow,r,g:gg,b,a:alpha,fire,up});i=(i+1)%N;},
    update(dt){let any=false;for(let j=0;j<N;j++){const p=L[j];if(p.t<=0){if(S[j]){S[j]=0;C[j*4+3]=0;}continue;}any=true;p.t-=dt;const f=Math.exp(-dt*1.9);p.vx*=f;p.vz*=f;p.vy=p.vy*f+p.up*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.size+=p.grow*dt;const u=clamp(p.t/p.T,0,1),e=p.fire?.35+.65*u:1;P[j*3]=p.x;P[j*3+1]=p.y;P[j*3+2]=p.z;S[j]=p.t>0?p.size:0;C[j*4]=p.r*e;C[j*4+1]=p.g*e*e;C[j*4+2]=p.b*e*e;C[j*4+3]=(p.fire?1:0)+Math.min(.98,p.a*Math.min(1,u*2.2));}
      o.visible=any;if(any){for(const k in g.attributes)g.attributes[k].needsUpdate=true;m.uniforms.h.value=E.renderer.getDrawingBufferSize(s).y/2;}}};
}
export function createRockets(E,{people,cars,S,st,view,hero,api,arms,net}){
  const {scene,body,camera,groundAt}=E,fog=cloud(E,E.lite?220:420),mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.3,envMap:E.envTex}),geo=rocketGeo(),live=[],fires=[],R=Math.random,A={shots:0};let cool=0,side=1,shake=0;
  const puff=(x,y,z)=>fog.put(x,y,z,(R()-.5)*1.5,.4+R(),(R()-.5)*1.5,1.6,.7,1.1,.62,.57,.5,.35,0,.2),holes=createHoles(E,{puff});
  // bricks and splinters that fly
  const N=E.lite?40:90,bits=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.6,.8),new THREE.MeshStandardMaterial({roughness:1}),N),B=Array.from({length:N},()=>({t:0,y:-500})),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),eu=new THREE.Euler(),v3=new THREE.Vector3(),sc=new THREE.Vector3(),col=new THREE.Color();bits.frustumCulled=false;bits.visible=false;bits.setColorAt(0,col);scene.add(bits);let bi=0;
  const mine=()=>!!st.car?.T.only&&!st.ride;
  // ---------- where to ----------
  const dir=new THREE.Vector3(),cross=document.querySelector('#cross');
  function target(){ // what the middle of the picture shows, drawn a little towards a living thing or a car
    camera.getWorldDirection(dir);const c=camera.position,touch=!!window.__touch;let far=260;
    const g=groundAt;for(let d=6;d<far;d+=4)if(c.y+dir.y*d<g(c.x+dir.x*d,c.z+dir.z*d)-.1){far=d;break;}
    const k=E.wallHit(c.x,c.z,c.x+dir.x*far,c.z+dir.z*far,c.y,c.y+dir.y*far);far=Math.max(14,far*k);
    let best=null,bs=touch?.16:.085;const look=(x,y,z,o,w)=>{const dx=x-c.x,dy=y-c.y,dz=z-c.z,D=Math.hypot(dx,dy,dz);if(D<8||D>240||dist(x,z,body.x,body.z)<5)return;const a=Math.acos(clamp((dx*dir.x+dy*dir.y+dz*dir.z)/D,-1,1))*w;if(a<bs+.8/D&&E.wallHit(body.x,body.z,x,z,body.y+1,y)>=.97){bs=a;best=o;}};
    for(const p of people.list)if(p!==hero&&!p.gone&&!p.inShop&&!(p.fall>0)&&!(p.hidden&&!p.remote)&&p.kind!=='kid'&&p.kind!=='romKid')look(p.x,(p.y||0)+1,p.z,p,p.remote?.7:1);for(const v of cars.list)if(v!==st.car&&dist(v.x,v.z,body.x,body.z)<200)look(v.x,v.y+.7,v.z,v,1.15);
    return {o:best,x:c.x+dir.x*far,y:c.y+dir.y*far,z:c.z+dir.z*far};
  }
  function fly(x,y,z,vx,vy,vz,own,o,by){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);scene.add(m);if(live.length>14)gone(0);live.push({m,x,y,z,vx,vy,vz,t:0,own,o,by,y0:y});const n=clamp(1-dist(x,z,body.x,body.z)/160,0,1);FX.play('jet',.55*n,1.7,0,0,.2,1.3);FX.play('pop',.7*n,.45);}
  const gone=i=>{scene.remove(live[i].m);live.splice(i,1);};
  function fire(){
    if(!mine()||cool>0||arms.dead||!api.playing())return false;cool=.42;side=-side;const v=st.car,T=target(),fx=Math.sin(v.h),fz=-Math.cos(v.h),x=v.x+fx*1.5-fz*side*.3,y=v.y+.5,z=v.z+fz*1.5+fx*side*.3,tx=T.o?T.o.x:T.x,ty=T.o?(T.o.y||0)+.9:T.y,tz=T.o?T.o.z:T.z,l=Math.hypot(tx-x,ty-y,tz-z)||1,a=[(tx-x)/l,(ty-y)/l,(tz-z)/l];
    A.shots++;fly(x,y,z,a[0]*SPEED,a[1]*SPEED,a[2]*SPEED,true,T.o);net.fighting.shot(6,x,y,z,a[0]*50,a[1]*50,a[2]*50);view.idle=0;return true;
  }
  // ---------- the burst ----------
  function burst(x,y,z,nx,ny,nz,wall,own,by){ // everywhere the same picture; everybody counts what it does to himself and to the passers-by on his own screen
    const d=Math.hypot(x-body.x,y-body.y,z-body.z),near=clamp(1-d/260,0,1),late=d/343;FX.play('crash',near,.42,0,late);FX.play('bump',near,.4,0,late);FX.play('crash',near*.5,.24,0,late+.05);if(wall)FX.play('glass',near*.6,.8,0,late+.08);shake=Math.max(shake,.75*clamp(1-d/70,0,1));
    const n=E.lite?.5:1;for(let i=0;i<20*n;i++){const a=R()*6.283,u=R()*2-1,s=3+R()*8;fog.put(x+nx*.6,y+ny*.6+.2,z+nz*.6,Math.cos(a)*s+nx*5,u*s*.7+2.5,Math.sin(a)*s+nz*5,.45+R()*.5,1.1+R()*1.4,3.4,1.9,.85+R()*.4,.22,.95,1);}
    for(let i=0;i<26*n;i++){const a=R()*6.283,s=1.5+R()*5;fog.put(x+nx,y+R(),z+nz,Math.cos(a)*s+nx*3,1+R()*3,Math.sin(a)*s+nz*3,2.2+R()*2.4,1.6+R(),1.3,.17+R()*.1,.155,.14,.6,0,.9);}
    for(let i=0;i<(wall?30:16)*n;i++){const b=B[bi];bi=(bi+1)%N;const a=R()*6.283,s=2+R()*8;Object.assign(b,{t:3.5+R()*2,x:x+nx*.4,y:y+ny*.4,z:z+nz*.4,vx:Math.cos(a)*s*.6+nx*s,vy:2+R()*8,vz:Math.sin(a)*s*.6+nz*s,a:R()*6,w:(R()-.5)*18,s:.08+R()*.24});bits.setColorAt(B.indexOf(b),col.setHex(wall?[0x8a4a32,0x7a3b28,0xb8ad98,0x5c5650][i%4]:[0x5b5144,0x77706a,0x3e3a34][i%3]));}bits.instanceColor.needsUpdate=true;
    if(wall){const real=holes.wall(x+nx*2.2,y+ny*2.2,z+nz*2.2,-nx,-ny,-nz,4.4);const h=real?holes.add(real.x,real.y,real.z,real.nx,real.ny,real.nz,true):holes.add(x,y,z,nx,ny,nz,false);fires.push({x:h.x+h.nx*.2,y:h.y-.6,z:h.z+h.nz*.2,t:24});}else fires.push({x,y,z,t:7});if(fires.length>9)fires.shift();
    for(const p of [...people.list]){if(p===hero||p.remote||p.hidden||p.gone||p.inShop)continue;const D=Math.hypot(p.x-x,(p.y||0)+.9-y,p.z-z);if(D<BLAST)arms.blow(p,p.x-x,p.z-z,1-D/BLAST,own);}
    for(const v of [...cars.list]){if(v.net||v.sale||v.lifted||v.duty===2)continue;const D=Math.hypot(v.x-x,v.y+.5-y,v.z-z)-v.wid/2;if(D>BLAST-1||v===st.car&&st.ride||v.T.tough||own&&v===st.car)continue;const k=1-Math.max(0,D)/(BLAST-1),l=dist(v.x,v.z,x,z)||1,ax=(v.x-x)/l,az=(v.z-z)/l;cars.hurt(v,8+k*26,ax,az);v.dmg=Math.min(100,v.dmg+k*75);
      if(v.T.air){if(v.vel){v.vel.x+=ax*k*6;v.vel.z+=az*k*6;}}else if(v.type!=='train'){if(!v.sl){v.sl={x:0,z:0,w:0};cars.loose.push(v);}v.sl.x+=ax*k*11;v.sl.z+=az*k*11;v.sl.w=clamp(v.sl.w+(R()-.5)*k*5,-2.6,2.6);v.stun=3;}cars.onState?.(v);}
    if(d<BLAST&&!(own&&mine()&&d<3)){const k=1-d/BLAST;arms.hurt(Math.round(own?25*k:20+130*k),own?'hit':'net',by||'');if(st.mode==='foot'){st.vy=Math.max(st.vy||0,2+4*k);st.ground=false;const l=dist(body.x,body.z,x,z)||1;st.v.x+=(body.x-x)/l*9*k;st.v.z+=(body.z-z)/l*9*k;}}
  }
  function explode(s,x,y,z,nx,ny,nz,wall){if(!s.own)return;burst(x,y,z,nx,ny,nz,wall,true);net.fighting.shot(7,x,y,z,nx*50,ny*50,nz*50,wall);}
  // The direction a wall looks to at a point, from the collision lines.
  function facing(s){const l=Math.hypot(s.vx,s.vz)||1;let bx=-s.vx/l,bz=-s.vz/l;const P={x:s.x,y:s.y-.4,z:s.z};if(E.collide(P,1.1)){const a=P.x-s.x,b=P.z-s.z,k=Math.hypot(a,b);if(k>.02&&a*s.vx+b*s.vz<0){bx=a/k;bz=b/k;}}return [bx,bz];}
  function update(dt,t){
    cool-=dt;if(mine())holes.prepare();if(cross)cross.hidden=!mine()||!api.playing();
    for(let i=live.length-1;i>=0;i--){const s=live[i];s.t+=dt;let done=s.t>4;
      if(s.o&&!s.o.gone&&s.t>.08){const x=s.o.x-s.x,y=(s.o.y||0)+.8-s.y,z=s.o.z-s.z,l=Math.hypot(x,y,z)||1,k=Math.min(1,dt*7);s.vx+=(x/l*SPEED-s.vx)*k;s.vy+=(y/l*SPEED-s.vy)*k;s.vz+=(z/l*SPEED-s.vz)*k;}
      const n=Math.max(1,Math.ceil(SPEED*dt/1.2));for(let j=0;j<n&&!done;j++){const e=dt/n,x=s.x+s.vx*e,y=s.y+s.vy*e,z=s.z+s.vz*e,k=E.wallHit(s.x,s.z,x,z,s.y,y),g=groundAt(x,z)-.1;
        if(k<1){s.x+=s.vx*e*Math.max(0,k-.05);s.y+=s.vy*e*k;s.z+=s.vz*e*Math.max(0,k-.05);const [a,b]=facing(s);explode(s,s.x,s.y,s.z,a,0,b,true);done=true;break;}
        if(y<g){explode(s,x,g+.1,z,0,1,0,false);done=true;break;}
        if(j%4===0&&E.surfaceAt(x,z)==='house'){const h=E.roofAt(x,z,s.y+.3);if(h>g+1.5&&y<h+.1){explode(s,x,h,z,0,1,0,true);done=true;break;}}
        if(s.own){for(const p of people.list)if(p!==hero&&!p.gone&&!p.inShop&&(!p.hidden||p.remote)&&Math.hypot(p.x-x,(p.y||0)+1-y,p.z-z)<1.25){done=true;break;}if(!done)for(const v of cars.list)if(v!==st.car&&Math.abs(v.y+.7-y)<1.5&&dist(v.x,v.z,x,z)<v.wid/2+.7){done=true;break;}if(done){explode(s,x,y,z,0,1,0,false);break;}}
        s.x=x;s.y=y;s.z=z;}
      if(done){gone(i);continue;}
      s.m.position.set(s.x,s.y,s.z);s.m.quaternion.setFromUnitVectors(v3.set(1,0,0),dir.set(s.vx,s.vy,s.vz).normalize());
      fog.put(s.x-s.vx*.006,s.y-s.vy*.006,s.z-s.vz*.006,0,0,0,.16,.42,.4,2,1,.3,.9,1);fog.put(s.x-s.vx*.01,s.y-s.vy*.01,s.z-s.vz*.01,(R()-.5),(R()-.5),(R()-.5),1.1,.4,.9,.75,.74,.72,.34,0);}
    for(let i=fires.length-1;i>=0;i--){const f=fires[i];f.t-=dt;if(f.t<0){fires.splice(i,1);continue;}if(dist(f.x,f.z,body.x,body.z)>260)continue;const k=Math.min(1,f.t/8);if(R()<dt*16*k)fog.put(f.x+(R()-.5)*1.6,f.y+(R()-.3)*1.2,f.z+(R()-.5)*1.6,0,1.1+R(),0,.5+R()*.35,.5+R()*.5,.5,1.6,.72,.16,.8,1,1.4);if(R()<dt*7)fog.put(f.x,f.y+1,f.z,(R()-.5)*.6+.5,1.4,(R()-.5)*.6,4.5,.9,1,.13,.125,.12,.42*k,0,.7);}
    fog.update(dt);let any=false;for(let i=0;i<N;i++){const b=B[i];if(b.t<=0&&!b.s)continue;any=true;b.t-=dt;b.vy-=13*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.a+=b.w*dt;const g=groundAt(b.x,b.z)-.05;if(b.y<g){b.y=g;b.vy=b.vy<-3?-b.vy*.28:0;b.vx*=.5;b.vz*=.5;b.w*=.4;}if(b.t<=0)b.s=0;const s=b.s*Math.min(1,Math.max(0,b.t));bits.setMatrixAt(i,m4.compose(v3.set(b.x,b.y,b.z),q.setFromEuler(eu.set(b.a,b.a*.7,b.a*.3)),sc.setScalar(Math.max(1e-4,s))));}bits.visible=any;if(any)bits.instanceMatrix.needsUpdate=true;
    holes.update(dt);
  }
  for(let i=0;i<N;i++)bits.setMatrixAt(i,m4.makeScale(1e-4,1e-4,1e-4).setPosition(0,-500,0));
  function remote(m,by){const l=Math.hypot(m.vx,m.vy,m.vz)||1,a=[m.vx/l,m.vy/l,m.vz/l];if(m.w===6){if(dist(m.x,m.z,body.x,body.z)<700)fly(m.x,m.y,m.z,a[0]*SPEED,a[1]*SPEED,a[2]*SPEED,false,null,by);return;}
    for(let i=live.length-1;i>=0;i--)if(!live[i].own&&Math.hypot(live[i].x-m.x,live[i].y-m.y,live[i].z-m.z)<60)gone(i);if(dist(m.x,m.z,body.x,body.z)<700)burst(m.x,m.y,m.z,a[0],a[1],a[2],!!m.q,false,by);}
  return {fire,update,remote,mine,holes,A,burst,get shake(){return shake;},eat(){const s=shake;shake=0;return s;}};
}
