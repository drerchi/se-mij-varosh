// Shadows of moving vehicles, worked out from the sun and a few boxes instead of the shadow map: they never lag behind and cost one small draw call.
import * as THREE from 'three';
const N=48;
export function createCast(E){
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,-1,-1,0,1,1,0,1,1,0,-1]),3));g.setIndex([0,1,2,0,2,3]);
  const at=n=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4).setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a;},A=at('aAt'),S=at('aSize'),Y=at('aY'),K=at('aKind');g.instanceCount=0;
  const sun={value:new THREE.Vector3(.5,.6,.6)},m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{sun},
    vertexShader:`attribute vec4 aAt,aSize,aY,aKind;uniform vec3 sun;varying vec2 p;varying vec2 o;varying vec4 z;varying vec2 q;
    void main(){vec2 f=vec2(sin(aAt.w),-cos(aAt.w)),r=vec2(cos(aAt.w),sin(aAt.w));o=vec2(dot(sun.xz,f),dot(sun.xz,r))/sun.y;o+=vec2(1e-4)*(step(vec2(0.),o)*2.-1.);
      float lift=aKind.y;vec2 half_=aSize.xy*.5+abs(o)*aSize.z*.5+.5+lift*.03;p=position.xz*half_-o*(aSize.z*.5+lift);z=aSize;q=aKind.xy;
      vec2 c=aAt.xz+f*p.x+r*p.y;float y=mix(mix(aY.x,aY.y,position.z*.5+.5),mix(aY.w,aY.z,position.z*.5+.5),position.x*.5+.5);
      vec4 w=viewMatrix*vec4(c.x,y,c.y,1.);gl_Position=projectionMatrix*w;
      vec4 n=projectionMatrix*vec4(w.xyz*(1.-min(.3,.25*length(w.xyz))/length(w.xyz)),1.);gl_Position.z=n.z/n.w*gl_Position.w;} // a hand's breadth nearer in depth: kerbs do not cut it
    `,
    fragmentShader:`varying vec2 p,o,q;varying vec4 z;
    float box(vec2 c,vec2 h,float lo,float hi){vec2 d=p-c,a=(-h-d)/o,b=(h-d)/o,u=min(a,b),v=max(a,b);float s=.05+q.y*.03;return smoothstep(-s,s,min(min(v.x,v.y),hi+q.y)-max(max(u.x,u.y),lo+q.y));}
    void main(){float L=z.x,W=z.y,H=z.z,k;
      if(q.x<.5)k=max(box(vec2(0.),vec2(L*.485,W*.46),.16,H*.58),box(vec2(-L*.07,0.),vec2(L*.27,W*.38),H*.5,H*.97)); // a car: body and cabin
      else if(q.x<1.5)k=box(vec2(0.),vec2(L*.49,W*.47),.2,H*.97); // a bus
      else if(q.x<2.5)k=max(box(vec2(-.53,0.),vec2(.3,.035),.02,.7),max(box(vec2(.54,0.),vec2(.3,.035),.02,.7),box(vec2(0.),vec2(.5,.03),.35,.8))); // a bicycle
      else if(q.x<3.5)k=max(box(vec2(-L*.08,0.),vec2(L*.42,.6),.5,1.7),max(box(vec2(L*.08,0.),vec2(.8,W*.5),1.9,2.1),box(vec2(-L*.42,0.),vec2(.5,1.7),1.,1.2))); // a plane
      else k=max(box(vec2(L*.16,0.),vec2(L*.24,.9),.4,2.3),box(vec2(-L*.24,0.),vec2(L*.24,.2),1.3,1.9)); // a helicopter
      gl_FragColor=vec4(.02,.03,.055,k*z.w);}`});
  const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=1;E.scene.add(mesh);
  const KIND={bus:1,bike:2},SIZE={plane:[8.3,11,2.6],heli:[12,2.4,3],hover:[2.7,.9,1.2]};let n=0,now=0;
  const O={tick:0,mesh,
    begin(){n=0;now=performance.now();if(E.sun)sun.value.copy(E.sun.position).sub(E.sun.target.position).normalize();},
    // Only the first `count` of the set stand still: the shadow map gets those alone.
    still(mesh,count){mesh.userData.still=count;if(mesh.userData.cast)return;mesh.userData.cast=1;mesh.onBeforeShadow=()=>{O.tick=performance.now();mesh.userData.all=mesh.count;if(!E.live)mesh.count=Math.min(mesh.count,mesh.userData.still);};mesh.onAfterShadow=()=>{mesh.count=mesh.userData.all;};},
    add(v,d2){
      if(n>=N||d2>95*95||sun.value.y<.1)return;const s=sun.value,air=v.T.air,[L,W,H]=air?SIZE[air]:[v.len,v.wid,v.T.h||1.5],i=n;
      // Under a house or beside it the sun is already gone: there is nothing to darken twice.
      if(!(now-(v.sunT||0)<140)){v.sunT=now;const l=Math.hypot(s.x,s.z)||1,R=45,y=v.y+.9;v.lit=E.wallHit(v.x,v.z,v.x+s.x/l*R,v.z+s.z/l*R,y,y+R*s.y/l)<1?0:1;}
      v.sunK=v.sunK===undefined?v.lit:v.sunK+(v.lit-v.sunK)*.18;
      const base=E.groundAt(v.x,v.z)-.1,lift=air?Math.max(0,v.y-base-.1):0;if(lift>45||v.sunK<.02)return;
      const ox=s.x/s.y,oz=s.z/s.y,k=H/2+lift,cx=v.x-ox*k,cz=v.z-oz*k,fx=Math.sin(v.h),fz=-Math.cos(v.h),rx=-fz,rz=fx,a=L/2+Math.abs(ox*fx+oz*fz)*H/2+.5+lift*.03,b=W/2+Math.abs(ox*rx+oz*rz)*H/2+.5+lift*.03,y=(p,q)=>E.groundAt(cx+fx*a*p+rx*b*q,cz+fz*a*p+rz*b*q)-.07;
      A.setXYZW(i,v.x,v.y,v.z,v.h);S.setXYZW(i,L,W,H,.56*v.sunK*Math.min(1,(95-Math.sqrt(d2))/25)*(1-lift/45));Y.setXYZW(i,y(-1,-1),y(-1,1),y(1,1),y(1,-1));K.setXYZW(i,air&&air!=='hover'?(air==='plane'?3:4):KIND[v.type]||0,lift,0,0);n++;},
    end(){g.instanceCount=n;mesh.visible=n>0;if(n)for(const a of [A,S,Y,K])a.needsUpdate=true;}};
  return O;
}
