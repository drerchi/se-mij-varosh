// Every tree of the town, grown here from a list (Trees.bin): real crowns with thousands of leaves near the player,
// lighter copies further off. Kinds: 0 broad crown, 1 street maple clipped to a ball, 2 fruit tree, 3 birch, 4 spruce,
// 5 the great oak of the square, 6 cherry in bloom, 7 thuja, 8 blue spruce, 9 weeping crown, 10 box and hedges, 11 loose bush, 12 bush in flower.
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),seeded=s=>()=>(s=s*16807%2147483647)/2147483647;
const canvas=S=>{const c=document.createElement('canvas');c.width=c.height=S;return [c,c.getContext('2d')];};
const picture=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
// A twig thick with double cherry blossom, seen from the side of the flowers.
function blossomTexture(){
  const S=512,[c,g]=canvas(S),r=seeded(77);
  g.strokeStyle='#5b3d38';g.lineCap='round';for(let i=0;i<9;i++){const a=r()*6.28;g.lineWidth=2+r()*3;g.beginPath();g.moveTo(S/2,S/2);g.quadraticCurveTo(S/2+Math.cos(a)*100,S/2+Math.sin(a)*100,S/2+Math.cos(a+.4)*205,S/2+Math.sin(a+.4)*205);g.stroke();}
  for(let i=0;i<26;i++){const a=r()*6.28,d=60+r()*160;g.save();g.translate(S/2+Math.cos(a)*d,S/2+Math.sin(a)*d);g.rotate(a+r()-.5);g.fillStyle=r()<.5?'#8f9a55':'#a5805a';g.beginPath();g.ellipse(10,0,13,5,0,0,7);g.fill();g.restore();}
  const puffs=[];for(let i=0;i<34;i++){const a=r()*6.28,d=Math.sqrt(r())*188;puffs.push([S/2+Math.cos(a)*d,S/2+Math.sin(a)*d]);}
  for(const pass of [0,1])for(const [px,py] of puffs)for(let i=0;i<(pass?7:9);i++){
    const a=r()*6.28,d=r()*(pass?24:36),x=px+Math.cos(a)*d,y=py+Math.sin(a)*d,k=11+r()*7;g.save();g.translate(x,y);g.rotate(r()*6.28);g.scale(1,.62+r()*.38);
    for(const [ring,n] of [[1,6],[.6,5]])for(let p=0;p<n;p++){g.rotate(6.2832/n);const l=pass?r():r()*.55;g.fillStyle=`hsl(${342+r()*9},${72-l*18}%,${(ring===1?79:85)+l*10-(pass?0:7)}%)`;g.beginPath();g.ellipse(k*.6*ring,0,k*.58*ring,k*.42*ring,0,0,7);g.fill();g.strokeStyle='rgba(214,110,146,.28)';g.lineWidth=1;g.stroke();}
    g.fillStyle='#d56a8c';g.beginPath();g.arc(0,0,k*.13,0,7);g.fill();g.fillStyle='#f3d77a';for(let q=0;q<5;q++){g.beginPath();g.arc(Math.cos(q*1.26)*k*.2,Math.sin(q*1.26)*k*.2,1.3,0,7);g.fill();}g.restore();}
  return picture(c);
}
// A flat spray of spruce: a main shoot, side shoots, needles.
function needleTexture(){
  const S=256,[c,g]=canvas(S),r=seeded(5);
  const shoot=(x,y,a,l,w)=>{const n=Math.floor(l/2.2);g.strokeStyle='#5a4632';g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();
    for(let i=0;i<n;i++){const u=i/n,X=x+Math.cos(a)*l*u,Y=y+Math.sin(a)*l*u;for(const s of [-1,1]){const b=a+s*(.75+r()*.35),q=(9+r()*6)*(1-u*.35);g.strokeStyle=['#2f5136','#3f6a45','#4d7a52','#274530'][Math.floor(r()*4)];g.lineWidth=1.7;g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(b)*q,Y+Math.sin(b)*q);g.stroke();}}};
  for(let i=11;i>=1;i--){const y=S-8-i*20,l=(1-i/13)*118+14;for(const s of [-1,1])shoot(S/2,y+6,-Math.PI/2+s*(1.05+r()*.15),l,2);}shoot(S/2,S-4,-Math.PI/2,S-14,4);
  return picture(c);
}
// ---- wood: tapered, slightly crooked limbs in one buffer
function limbs(list,color){
  const pos=[],col=[],ix=[];
  for(const {pts,sides:n,white} of list){const base=pos.length/3;
    pts.forEach(([p,r],i)=>{const d=(pts[Math.min(pts.length-1,i+1)][0].clone().sub(pts[Math.max(0,i-1)][0])).normalize(),u=V(0,0,1).cross(d);if(u.lengthSq()<.01)u.set(1,0,0);u.normalize();const w=V(0,0,0).crossVectors(d,u);
      for(let k=0;k<n;k++){const a=k/n*6.2832,q=p.clone().addScaledVector(u,Math.cos(a)*r).addScaledVector(w,Math.sin(a)*r);pos.push(q.x,q.y,q.z);const c=white&&p.y<white?[232,229,220]:color;col.push(...c,255);}
      if(i)for(let k=0;k<n;k++){const a=base+(i-1)*n+k,b=base+(i-1)*n+(k+1)%n;ix.push(a,b,b+n,a,b+n,a+n);}});}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Uint8BufferAttribute(col,4,true));g.setIndex(ix);return g;
}
// Shapes are drawn 1 high with a crown 1 wide in radius; trees scale them by (r, h, r).
const FORM={
  0:{r:3,h:9,trunk:.075,fork:.3,cy:.64,ry:.36,puffs:19,card:.27,n:520,bark:[112,98,84],tint:[.92,1,.72]},
  1:{r:1.75,h:5,trunk:.085,fork:.42,cy:.71,ry:.3,puffs:16,card:.3,n:460,bark:[98,84,70],white:.26,tint:[.86,1,.62],ball:1},
  2:{r:2,h:4.4,trunk:.075,fork:.3,cy:.62,ry:.37,puffs:14,card:.27,n:360,bark:[112,98,84],white:.2,tint:[.95,1.04,.7]},
  3:{r:2.2,h:12,trunk:.06,fork:.3,cy:.62,ry:.38,puffs:22,card:.25,n:460,bark:[222,220,212],tint:[1.15,1.16,.66],droop:1},
  4:{r:2.4,h:12,trunk:.07,cone:1,n:330,bark:[108,90,76],tint:[1.15,.95,1.1]},
  5:{r:8.6,h:15,trunk:.09,fork:.2,cy:.6,ry:.4,puffs:46,card:.135,n:2600,bark:[104,92,80],tint:[.86,.98,.62]},
  7:{r:.42,h:2.4,trunk:.05,cone:1,col:1,n:700,bark:[108,90,76],tint:[1.5,1.5,.75]}, // thuja column
  8:{r:1.1,h:2.6,trunk:.05,cone:1,n:460,bark:[108,90,76],tint:[1.5,1.42,1.62]}, // blue spruce
  9:{r:1.35,h:4.3,trunk:.045,fork:.66,cy:.78,ry:.16,puffs:15,card:.24,n:420,bark:[214,208,196],white:.2,tint:[1.12,1.22,.62],ball:1,weep:.9}, // grafted weeping crown
  10:{r:.5,h:1,trunk:.03,fork:.12,cy:.52,ry:.46,puffs:12,card:.34,n:210,bark:[90,74,60],tint:[.72,1,.6],ball:1}, // clipped box, hedge
  11:{r:1.1,h:1.8,trunk:.03,fork:.1,cy:.5,ry:.48,puffs:13,card:.3,n:190,bark:[96,82,66],tint:[.84,1,.66]}, // lilac, hazel, elder
  12:{r:.7,h:1.4,trunk:.03,fork:.1,cy:.52,ry:.46,puffs:12,card:.25,n:170,bark:[96,82,66],tint:[1,.94,.96]}, // roses, hydrangeas, weigela
  6:{r:4,h:7,trunk:.055,fork:.24,cy:.66,ry:.3,puffs:34,card:.15,n:1250,bark:[116,100,94],tint:[1,1,1],umbrella:1},
};
const bloom=k=>k===6||k===12;
const needle=k=>k===4||k===7||k===8;
const SHARE=[1,.3,.075],SIZE=[1,1.75,3.1];
function grow(kind,lod,seed){
  const F=FORM[kind],r=seeded(1000+kind*97+seed*13),asp=F.h/F.r,W=[],pos=[],nor=[],uv=[],ao=[],ix=[],N=Math.max(18,Math.round(F.n*SHARE[lod])),sides=lod===0?8:lod===1?5:3; // asp: metres of height per metre of width
  const P=(x,y,z)=>V(x,y*asp,z); // work in units of the crown radius, squash back at the end
  const card=(p,n,s,up,shade)=>{const a=r()*6.283,t=V(Math.cos(a),r()*.9-.45,Math.sin(a)).normalize(),w=up?t:V().crossVectors(t,V(r()-.5,r()-.2,r()-.5).normalize()).normalize(),u=up||V().crossVectors(w,t).normalize(),b=pos.length/3;
    CUT.forEach(([i,j])=>{pos.push(p.x+t.x*s*i+u.x*s*j,(p.y+t.y*s*i+u.y*s*j),p.z+t.z*s*i+u.z*s*j);nor.push(n.x,n.y,n.z);uv.push((i+1)/2,(j+1)/2);ao.push(shade);});for(let k=1;k<CUT.length-1;k++)ix.push(b,b+k,b+k+1);};
  const X=bloom(kind)?1:.87,Y=X-.5,CUT=lod?[[-X,-X],[X,-X],[X,X],[-X,X]]:[[-Y,-X],[Y,-X],[X,-Y],[X,Y],[Y,X],[-Y,X],[-X,Y],[-X,-Y]]; // the empty rim of the picture is not drawn
  const lean=V((r()-.5)*.12,0,(r()-.5)*.12);
  if(F.cone){
    W.push({pts:[[P(0,-.03,0),F.trunk*1.3],[P(0,.4,0),F.trunk*.75],[P(0,.97,0),F.trunk*.12]],sides});
    for(let i=0;i<N;i++){const v=Math.pow(i/N,.8),y=.1+v*.88,R=F.col?Math.sqrt(Math.max(.02,1-v*v*v))*Math.min(1,.62+v*2.4)*.92:((1-v)*.98+.03)*(.78+r()*.34),a=i*2.399,s=(.26+.22*(1-v))*(lod?SIZE[lod]*.8:1),d=V(Math.cos(a),-.34*(1-v*.8),Math.sin(a)).normalize(),p=P(0,y,0).addScaledVector(d,R*.62),n=V(Math.cos(a)*.8,.6,Math.sin(a)*.8).normalize(),t=V(-Math.sin(a),(r()-.5)*.5,Math.cos(a)).normalize(),b=pos.length/3,L=R*.62;
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([q,j],k)=>{pos.push(p.x+t.x*s*q+d.x*L*j,p.y+t.y*s*q+d.y*L*j,p.z+t.z*s*q+d.z*L*j);nor.push(n.x,n.y,n.z);uv.push(k===1||k===2?1:0,k>1?1:0);ao.push(k>1?1:.42);});ix.push(b,b+1,b+2,b,b+2,b+3);}
  }else{
    const f=P(lean.x,F.fork,lean.z),wh=F.white?F.white*asp:0,puffs=[];
    W.push({pts:[[P(0,-.03,0),F.trunk*(kind===5?1.45:1.75)],[P(lean.x*.1,.035,lean.z*.1),F.trunk*1.12],[P(lean.x*.6,F.white||F.fork*.55,lean.z*.6),F.trunk],[f,F.trunk*.86]],sides,white:wh});
    if(!F.umbrella)W.push({pts:[[f,F.trunk*.7],[P(lean.x*1.5+.04,F.cy,lean.z*1.5),F.trunk*.42],[P(lean.x*2,F.cy+F.ry*.7,lean.z*2),F.trunk*.1]],sides:Math.max(3,sides-2)});
    for(let i=0;i<F.puffs;i++){const a=i*2.399+r()*.5,v=F.umbrella?.25+.75*Math.pow(r(),.6):1-2*(i+.5)/F.puffs,w=F.umbrella?Math.sqrt((i+.5)/F.puffs)*.74:Math.sqrt(Math.max(0,1-v*v))*(F.ball?.62:.58+r()*.16);
      const top=F.umbrella?Math.sqrt(Math.max(.02,1-w*w))*(.62+r()*.38):v*(F.ball?.62:.66);puffs.push({c:P(Math.cos(a)*w,F.cy+F.ry*(F.umbrella?top*1.0-.32:top),Math.sin(a)*w),R:(F.ball?.4:F.umbrella?.25:.33)*(.85+r()*.35)*(kind===5?.68:1)});}
    if(F.ball||F.puffs<14){if(lod<2)puffs.forEach((q,i)=>{if(i%(lod?4:2))return;const m=f.clone().lerp(q.c,.5);m.y+=(q.c.y-f.y)*.12;m.x+=(r()-.5)*.1;m.z+=(r()-.5)*.1;W.push({pts:[[f.clone().add(V(0,-.03*asp,0)),F.trunk*.5],[m,F.trunk*.3],[q.c,F.trunk*.07]],sides:Math.max(3,sides-3)});});}
    else if(lod<2){ // a few big limbs, and from each of them the thin branches to the tufts nearby
      const K=kind===5?9:F.umbrella?6:5,big=[];for(let k=0;k<K;k++){const a=k/K*6.283+r()*.7,w=.3+r()*.2,lo=(k%2?.05:-.02)*asp,b=V(Math.cos(a)*w+lean.x,f.y+(F.cy*asp-f.y)*(F.umbrella?.62:.45+r()*.75),Math.sin(a)*w+lean.z),m=f.clone().lerp(b,.5);m.x+=Math.cos(a)*.05;m.z+=Math.sin(a)*.05;m.y-=.02*asp;const o=f.clone();o.y+=lo;W.push({pts:[[o,F.trunk*.62],[m,F.trunk*.46],[b,F.trunk*.3]],sides:Math.max(4,sides-2)});big.push(b);}
      puffs.forEach((q,i)=>{if(lod&&i%3)return;const b=big.reduce((u,v)=>v.distanceToSquared(q.c)<u.distanceToSquared(q.c)?v:u),m=b.clone().lerp(q.c,.5);m.x+=(r()-.5)*.09;m.z+=(r()-.5)*.09;m.y+=(r()-.35)*.05*asp;W.push({pts:[[b,F.trunk*.24],[m,F.trunk*.15],[q.c,F.trunk*.045]],sides:Math.max(3,sides-4)});});}
    const C=P(0,F.cy-F.ry*.25,0);
    for(let i=0;i<N;i++){const q=puffs[i%puffs.length],a=r()*6.283,b=Math.acos(1-2*Math.pow(r(),F.droop?1:.8)),d=q.R*(.45+.55*Math.sqrt(r())),n=V(Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)),p=q.c.clone().addScaledVector(n,d);if(F.droop&&r()<.4)p.y-=r()*.35;if(F.weep&&r()<.72){const k=r();p.y-=k*F.weep;p.x*=1+k*.12;p.z*=1+k*.12;}
      const o=p.clone().sub(C);o.y/=F.ry*asp;const out=Math.min(1,o.length()),big=p.clone().sub(C).normalize();n.multiplyScalar(.55).addScaledVector(big,.75).add(V(0,.18,0)).normalize();
      card(p,n,F.card*(.8+r()*.45)*SIZE[lod]*(lod===2&&F.ball?.85:1),null,Math.min(1,.3+.72*out*(.62+.38*Math.max(0,n.y+.45))));}
  }
  for(let i=1;i<pos.length;i+=3)pos[i]/=asp;for(const v of new Set(W.flatMap(l=>l.pts.map(q=>q[0]))))v.y/=asp;for(const l of W)if(l.white)l.white/=asp;for(let i=0;i<nor.length;i+=3){const n=V(nor[i],nor[i+1]*1,nor[i+2]).normalize();nor[i]=n.x;nor[i+1]=n.y;nor[i+2]=n.z;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('ao',new THREE.Float32BufferAttribute(ao,1));g.setIndex(ix);
  return {wood:limbs(W,F.bark),leaf:g};
}
export function createForest(E,{leaves,bark,time,sunDir,lite,amb}){
  const fields=[],CELL=48,maps={},sunV={value:new THREE.Vector3()},Q={near:lite?13:26,mid:lite?55:110,far:lite?300:520,shadow:75};
  // Leaves and wood between the camera and the hero give way, so that he never gets lost behind a tree. xyz: where he is, w: how wide the opening is (0: none).
  const see={value:new THREE.Vector4()},SEE=`{vec3 H_=(viewMatrix*vec4(uSee.xyz,1.)).xyz,Q_=-vViewPosition;float L_=max(length(H_),.01),t_=dot(Q_,H_)/L_,d_=length(Q_-H_/L_*t_)/max(.01,uSee.w);
      if(uSee.w>0.&&t_<L_-.15&&(d_<1.||length(Q_)<.9)&&fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))>=smoothstep(.62,1.,length(Q_)<.9?0.:d_)*.999)discard;}`,
    open4=s=>{s.uniforms.uSee=see;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 uSee;').replace('void main() {','void main() {\n'+SEE);};
  {const own=bark.onBeforeCompile;bark.onBeforeCompile=s=>{own(s);open4(s);};bark.customProgramCacheKey=()=>'bark-see';}
  const map=k=>maps[k]??=needle(k)?needleTexture():k===12?maps[6]??=blossomTexture():k===6?blossomTexture():leaves;
  const wind=s=>{s.uniforms.uTime=time;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime;').replace('#include <begin_vertex>',`vec3 transformed=position;
      {vec3 ip=instanceMatrix[3].xyz;float w=sin(uTime*1.1+ip.x*.13+ip.z*.09)*.5+sin(uTime*2.3+ip.x*.31+position.x*3.)*.3,f=sin(uTime*5.+position.x*19.+position.y*23.+position.z*17.+ip.x);transformed.xz+=vec2(w,w*.6)*.018*position.y*position.y+vec2(f,-f)*.007;transformed.y+=f*.0025;}`);};
  const leafMat=k=>{
    const m=new THREE.MeshLambertMaterial({map:map(k),alphaTest:bloom(k)?.4:.36,alphaToCoverage:true,side:THREE.DoubleSide});
    m.onBeforeCompile=s=>{wind(s);s.uniforms.uSun=sunV;s.uniforms.uAmb=amb;s.uniforms.uTint={value:new THREE.Vector3(...FORM[k].tint.map((v,i)=>v*(bloom(k)||needle(k)?1:[.26,.36,.14][i])))};
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float ao;varying float vAo;').replace('#include <uv_vertex>','#include <uv_vertex>\nvAo=ao;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vAo;uniform vec3 uSun,uTint;uniform float uAmb;')
        .replace('#include <color_fragment>',`#include <color_fragment>
          diffuseColor.rgb*=uTint*${bloom(k)?'mix(vec3(.80,.62,.70),vec3(1.06,1.02,1.03),vAo)':'mix(.34,1.22,vAo)'};`)
        .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')
        .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          {float back=pow(max(0.,dot(-normalize(vViewPosition),uSun)),3.);totalEmissiveRadiance+=diffuseColor.rgb*(uAmb*vec3(.92,1.,1.14)*(.4+.6*vAo)+${bloom(k)?'.10':'.02'}+vAo*back*${bloom(k)?'.7':'.95'});}`);open4(s);};
    m.customProgramCacheKey=()=>'crown'+(bloom(k)?6:needle(k)?4:0);return m;};
  const depth=k=>{const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:map(k),alphaTest:.4,side:THREE.DoubleSide});return m;};
  const sets=new Map();
  function set(kind,lod,v){
    const key=kind+'/'+lod+'/'+v;if(sets.has(key))return sets.get(key);const g=grow(kind,lod,v),cap=kind===5?2:lod===0?(kind>6?220:96):lod===1?420:2600,mats=set.m??={},md=set.d??={};
    const leaf=new THREE.InstancedMesh(g.leaf,mats[kind]??=leafMat(kind),cap),wood=new THREE.InstancedMesh(g.wood,bark,cap);leaf.customDepthMaterial=md[kind]??=depth(kind);
    for(const m of [leaf,wood]){m.count=0;m.frustumCulled=false;m.castShadow=lod<2;m.receiveShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);E.land.add(m);}leaf.setColorAt(0,new THREE.Color(1,1,1));
    leaf.userData.lod=wood.userData.lod=lod;const q={leaf,wood,cap,n:0};sets.set(key,q);return q;
  }
  // Every map brings its own field of trees, counted from its own origin; F.at is where that origin lies now.
  function add(F,x,y,z,h,r,kind){const t={x,y,z,h,r,kind,a:(x*12.9898+z*78.233)%6.283,v:Math.abs(Math.floor(x*3+z*7))%2,c:Math.abs(Math.sin(x*3.7+z*1.9))},k=Math.floor(x/CELL)+','+Math.floor(z/CELL);F.trees.push(t);if(!F.grid.has(k))F.grid.set(k,[]);F.grid.get(k).push(t);return t;}
  // The measured crowns lie packed by cells; a cell turns into trees when somebody comes near it.
  function cell(F,i,j){const k=i+','+j,span=F.packs.get(k),{pack,grid}=F;if(span){F.packs.delete(k);const L=grid.get(k)||[],own=L.slice();for(let n=span[0];n<span[1];n++){const o=n*6,x=pack.getUint16(o,true)*.15-4000,z=pack.getUint16(o+2,true)*.15-5600,h=pack.getUint8(o+4)*.12,b=pack.getUint8(o+5),kind=b&15,r=h*(.15+(b>>4)*.05);if(!F.owns(x,z)||own.some(t=>Math.hypot(t.x-x,t.z-z)<Math.max(1.4,Math.min(t.r,r)*.8)))continue;add(F,x,F.ground(x,z)-.16,z,h,r,kind);}}return grid.get(k);}
  // Far woods: one bumpy green sheet over the hills, from where single trees end.
  const uFrom={value:300},NX=480,NZ=455;let woodMat=null;
  function canopy(F,buf){F.h=new Uint8Array(buf);for(let i=0;i<NX;i+=30)for(let j=0;j<NZ;j+=35)F.todo.push([i,j]);if(woodMat)return;
    woodMat=new THREE.MeshLambertMaterial({color:0xffffff});woodMat.onBeforeCompile=s=>{s.uniforms.uFrom=uFrom;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
        varying vec3 vW;uniform float uFrom;float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
        float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`)
        .replace('#include <color_fragment>',`#include <color_fragment>
        float far_=distance(vW.xz,cameraPosition.xz);if(far_<uFrom*(.86+.12*hh(floor(vW.xz*1.3))))discard;
        float crown=vn(vW.xz*.23),big=vn(vW.xz*.021),k=mix(crown,.5,smoothstep(500.,2200.,far_));diffuseColor.rgb=mix(vec3(.022,.040,.012),vec3(.085,.125,.036),k*.75+big*.25)*mix(vec3(1.),vec3(1.18,1.04,.8),vn(vW.xz*.05+9.));`)
        .replace('#include <fog_fragment>','gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*vec3(.80,.86,.90),.84*(1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth)));')
        .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
        {float e=1.6,a=vn(vW.xz*.23),dx=vn((vW.xz+vec2(e,0.))*.23)-a,dz=vn((vW.xz+vec2(0.,e))*.23)-a;normal=normalize(normal-(viewMatrix*vec4(dx,0.,dz,0.)).xyz*1.5*(1.-smoothstep(600.,2000.,far_)));}`);};}
  function woodPiece(F){const [I,J]=F.todo.pop(),W=31,D=36,H=(i,j)=>i<0||j<0||i>=NX||j>=NZ||!F.owns(i*20-3990,j*20-5590)?0:F.h[j*NX+i]/8,pos=[],ix=[],id=new Map();
    const node=(i,j)=>{const k=i*1000+j;if(id.has(k))return id.get(k);const a=[H(i-1,j-1),H(i,j-1),H(i-1,j),H(i,j)],x=i*20-4000,z=j*20-5600,n=Math.abs(Math.sin(i*12.9+j*78.2)*43758.5)%1;pos.push(x,F.ground(x,z)+(Math.min(...a)>0?(a[0]+a[1]+a[2]+a[3])/4*(.74+n*.22):-.6),z);id.set(k,pos.length/3-1);return pos.length/3-1;};
    for(let i=I;i<Math.min(NX,I+30);i++)for(let j=J;j<Math.min(NZ,J+35);j++)if(H(i,j)>0){const a=node(i,j),b=node(i+1,j),c=node(i+1,j+1),d=node(i,j+1);ix.push(a,d,c,a,c,b);}
    if(!ix.length)return;const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setIndex(ix);G.computeVertexNormals();const m=new THREE.Mesh(G,woodMat);m.position.set(...F.at);m.matrixAutoUpdate=false;m.updateMatrix();m.visible=last.on;F.set.push(m);E.land.add(m);}
  const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),s=new THREE.Vector3(),c=new THREE.Color(),dir=new THREE.Vector3(),last={x:1e9,z:0,d:new THREE.Vector3(),on:true,age:0};
  function rebuild(high){
    for(const o of sets.values())o.n=0;const cam=E.camera.position,K=api.scale,qn=Q.near*K,qm=Q.mid*K,far=(high?Q.far*1.9:Q.far)*K,low=far*(high?.2:.34),R=Math.ceil(far/CELL),hl=Math.hypot(dir.x,dir.z)||1,fx=dir.x/hl,fz=dir.z/hl,near=[],wide=Math.abs(dir.y)>.75;
    for(const F of fields){const [ox,oy,oz]=F.at,X=cam.x-ox,Y=cam.y-oy,Z=cam.z-oz;if(X<-4000-far||X>5700+far||Z<-5700-far||Z>3600+far)continue;const ci=Math.floor(X/CELL),cj=Math.floor(Z/CELL);
    for(let i=ci-R;i<=ci+R;i++)for(let j=cj-R;j<=cj+R;j++){
      const cx=(i+.5)*CELL-X,cz=(j+.5)*CELL-Z,D=Math.hypot(cx,cz);if(D>far+40)continue;if(D>Q.shadow+40&&!wide&&(cx*fx+cz*fz)<D*.35)continue;const L=cell(F,i,j);if(!L)continue;
      for(const t of L){const dx=t.x-X,dz=t.z-Z,d=Math.hypot(dx,dz,(t.y+t.h*.5-Y)*.7)/(t.kind===5?3:t.kind===6?1.35:1);if(d>(t.kind>9?low:far))continue;near.push([d,t,F.at]);}
    }}
    // nearest first: what stands behind a crown is then rejected before it is shaded
    near.sort((a,b)=>a[0]-b[0]);let reach=far;{
      for(const [d,t,at] of near){const lod=t.kind===5?(d<Q.mid?0:1):d<qn?0:d<qm?1:2;let o=set(t.kind,lod,lod===2||t.kind===5?0:t.v);if(o.n>=o.cap){if(lod===2){if(!t.kind)reach=Math.min(reach,d);continue;}o=set(t.kind,lod+1,lod===1?0:t.v);if(o.n>=o.cap)continue;}
        e.set(0,t.a,0);M.compose(p.set(t.x+at[0],t.y+at[1],t.z+at[2]),q.setFromEuler(e),s.set(t.r,t.h,t.r));M.toArray(o.leaf.instanceMatrix.array,o.n*16);const k=.84+t.c*.3;t.kind===6?c.setRGB(1,.9+t.c*.12,.93+t.c*.09):c.setRGB(k*(.92+t.c*.22),k,k*.92);o.leaf.setColorAt(o.n,c);o.n++;}
    }
    uFrom.value=reach;
    for(const o of sets.values()){for(const m of [o.leaf,o.wood]){m.count=o.n;m.visible=o.n>0;}if(!o.n)continue;o.wood.instanceMatrix.array.set(o.leaf.instanceMatrix.array.subarray(0,o.n*16));for(const m of [o.leaf,o.wood]){m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,o.n*16);m.instanceMatrix.needsUpdate=true;}o.leaf.instanceColor.clearUpdateRanges();o.leaf.instanceColor.addUpdateRange(0,o.n*3);o.leaf.instanceColor.needsUpdate=true;}
  }
  let home=null;
  const field=(at,ground,owns)=>{const F={at,ground,owns,trees:[],grid:new Map(),packs:new Map(),pack:null,h:null,todo:[],set:[],
    load(buf){const f=new Float32Array(buf);for(let i=0;i+5<f.length;i+=6)if(owns(f[i],f[i+2]))add(F,f[i],f[i+1],f[i+2],f[i+3],f[i+4],f[i+5]);last.dirty=true;},
    loadCrowns(buf){const {packs}=F,pack=F.pack=new DataView(buf),n=buf.byteLength/6;let from=0,was='';for(let i=0;i<=n;i++){const k=i<n?Math.floor((pack.getUint16(i*6,true)*.15-4000)/CELL)+','+Math.floor((pack.getUint16(i*6+2,true)*.15-5600)/CELL):null;if(k!==was){if(i)packs.set(was,packs.has(was)?[Math.min(packs.get(was)[0],from),i]:[from,i]);from=i;was=k;}}last.dirty=true;},
    canopy:buf=>canopy(F,buf),
    move(a){F.at=a;for(const m of F.set){m.position.set(...a);m.updateMatrix();}last.dirty=true;},
    drop(){for(const m of F.set){E.land.remove(m);m.geometry.dispose();}const i=fields.indexOf(F);if(i>=0)fields.splice(i,1);last.dirty=true;}};fields.push(F);return F;};
  const api={see,get trees(){return home.trees;},Q,scale:1,field,home(F){home=F;},
    // Trees planted by the game itself; they go when the player moves on to another town.
    add(...a){const t=add(home,...a);t.game=1;last.dirty=true;return t;},
    clearGame(){home.trees=home.trees.filter(t=>!t.game);for(const [k,L] of home.grid)if(L.some(t=>t.game))home.grid.set(k,L.filter(t=>!t.game));last.dirty=true;},
    // Trunks stop walkers and cars like any wall.
    walls(ax,az,bx,bz,f){if(bx-ax>400||bz-az>400)return;for(const F of fields){const [ox,oy,oz]=F.at;if(bx-ox<-4000||ax-ox>5700||bz-oz<-5700||az-oz>3600)continue;for(let i=Math.floor((ax-ox-1)/CELL);i<=Math.floor((bx-ox+1)/CELL);i++)for(let j=Math.floor((az-oz-1)/CELL);j<=Math.floor((bz-oz+1)/CELL);j++)for(const t of cell(F,i,j)||[]){const w=Math.min(.75,t.r*FORM[t.kind].trunk*1.05),x=t.x+ox,z=t.z+oz,y=t.y+oy+t.h*.5;if(x-w>bx||x+w<ax||z-w>bz||z+w<az)continue;f(x-w,z-w,x+w,z+w,y);f(x+w,z-w,x-w,z+w,y);}}},
    update(dt,high,hide){
      last.age+=dt;if(hide){if(last.on){last.on=false;for(const o of sets.values())o.leaf.visible=o.wood.visible=false;for(const F of fields)for(const m of F.set)m.visible=false;}return;}
      {let n=2;for(const F of fields)while(n&&F.todo.length){n--;woodPiece(F);}}if(!last.on)for(const F of fields)for(const m of F.set)m.visible=true;
      E.camera.getWorldDirection(dir);const cp=E.camera.position,step=high?14:4;if(last.on&&last.age<.12)return;
      if(!last.on||Math.hypot(cp.x-last.x,cp.z-last.z)>step||dir.dot(last.d)<.982||last.dirty){last.on=true;last.dirty=false;last.age=0;last.x=cp.x;last.z=cp.z;last.d.copy(dir);rebuild(high);}
      sunV.value.copy(sunDir).transformDirection(E.camera.matrixWorldInverse);},
    dirty(){last.dirty=true;},clear(x,z,d){return home.trees.every(t=>Math.hypot(t.x-x,t.z-z)>d);}};
  return api;
}
