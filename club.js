// JJ — the club in the yard between «Київстар» and the jewellery factory: an arch with a golden crest over the lane,
// a terrace with red umbrellas, and behind the door a disco with lights that follow the music and a dancing contest.
// The music is original and is made on the spot (see Speakers in life.js). What stands inside is invented.
import * as THREE from 'three';
import {tint,merge,untangle,looks,POSE} from './people.js?v=f2e68338';
import {Speakers} from './life.js?v=f2e68338';
import {T} from './texts.js?v=f2e68338';
const box=(w,h,d,x,y,z,c)=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c),cyl=(a,b,h,x,y,z,c,s=14)=>tint(new THREE.CylinderGeometry(a,b,h,s).translate(x,y+h/2,z),c),ball=(r,x,y,z,c,n=12)=>tint(new THREE.SphereGeometry(r,n,n-3).translate(x,y,z),c);
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d),pick=a=>a[Math.floor(Math.random()*a.length)];
const DOOR=[-95,-43.1],R={x0:-105,x1:-85,z0:-38,z1:-20,y:-12,h:4.7},CX=-95,CZ=-30,BPM=126;
const HUES=[[1,.12,.45],[.15,.55,1],[.6,.15,1],[1,.55,.08],[.1,1,.55]];
function paint(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
const glow=(col,k=1.6,o={})=>{const m=new THREE.MeshBasicMaterial({color:col,...o});m.color.multiplyScalar(k);return m;};
// The crest: JJ in a wreath, gold on dark, with the arch of words under it.
function crest(){return paint(1536,900,(g,w,h)=>{
  g.clearRect(0,0,w,h);const cx=w/2,gold=g.createLinearGradient(0,0,0,h);gold.addColorStop(0,'#ffe9a8');gold.addColorStop(.45,'#d79a2c');gold.addColorStop(.55,'#8f5c12');gold.addColorStop(1,'#f3c867');
  g.fillStyle='#171013';g.beginPath();g.moveTo(30,h);g.lineTo(30,520);g.bezierCurveTo(60,300,430,250,520,150);g.bezierCurveTo(620,20,w-620,20,w-520,150);g.bezierCurveTo(w-430,250,w-60,300,w-30,520);g.lineTo(w-30,h);g.bezierCurveTo(w-260,690,260,690,30,h);g.fill();g.lineWidth=16;g.strokeStyle=gold;g.stroke();
  g.fillStyle=gold;g.font='italic 700 330px Georgia,serif';g.textAlign='center';g.fillText('J',cx-62,430);g.fillText('J',cx+72,430);
  g.lineWidth=9;for(const s of [-1,1]){for(let i=0;i<9;i++){const a=.35+i*.27,x=cx+s*Math.sin(a)*235,y=330+Math.cos(a)*205;g.save();g.translate(x,y);g.rotate(s*(1.9-a));g.beginPath();g.ellipse(0,0,34,12,0,0,7);g.fill();g.restore();}g.beginPath();g.moveTo(cx+s*290,470);g.bezierCurveTo(cx+s*430,380,cx+s*520,560,cx+s*640,470);g.bezierCurveTo(cx+s*690,420,cx+s*650,380,cx+s*610,410);g.stroke();}
  g.beginPath();for(let i=0;i<5;i++){const x=cx-80+i*40;g.lineTo(x-20,70);g.lineTo(x,30+(i-2)**2*5);}g.lineTo(cx+100,70);g.lineTo(cx+80,100);g.lineTo(cx-80,100);g.fill();
  g.font='700 66px Georgia,serif';const text='РЕСТОРАН · ПІЦЕРІЯ · КАРАОКЕ · ТЕРАСА',Q=1130,tot=[...text].reduce((q,k)=>q+g.measureText(k).width+2,0);let u=-tot/2;for(const k of text){const kw=g.measureText(k).width+2,a=(u+kw/2)/Q;g.save();g.translate(cx+Math.sin(a)*Q,650+Q-Math.cos(a)*Q);g.rotate(a);g.fillText(k,0,0);g.restore();u+=kw;}
});}
const neonJJ=()=>paint(1024,640,(g,w,h)=>{g.clearRect(0,0,w,h);g.lineJoin=g.lineCap='round';g.textAlign='center';for(const [c,b,l] of [['#ff2f7a',46,16],['#ff7fb0',18,12],['#fff',4,6]]){g.shadowColor='#ff2f7a';g.shadowBlur=b;g.strokeStyle=c;g.lineWidth=l;g.font='italic 700 400px Georgia,serif';g.strokeText('JJ',w/2,400);}for(const [c,b,l] of [['#2fd0ff',36,9],['#fff',4,3]]){g.shadowColor='#2fd0ff';g.shadowBlur=b;g.strokeStyle=c;g.lineWidth=l;g.font='700 104px "Trebuchet MS",sans-serif';g.strokeText('НІЧНИЙ КЛУБ',w/2,575);}});

class Sound extends Speakers{ // two more tunes of our own besides the one the car plays
  constructor(){super();this.track=0;}
  play(t,i){
    if(this.track===0)return super.play(t,i);const A=this.AC,s=i%16,bar=Math.floor(i/16)%8,m=k=>440*2**((k-69)/12),B=this.track===2;
    if(s%4===0||(bar%4===3&&s===14)){const o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(165,t);o.frequency.exponentialRampToValueAtTime(41,t+.11);g.gain.setValueAtTime(1,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g).connect(this.bus);o.start(t);o.stop(t+.3);}
    if(s%8===4)this.hit(t,1500,.2,.6);this.hit(t,8500,s%4===2?.11:.03,s%4===2?.26:.12);if(B&&(s===7||s===10))this.hit(t,2600,.05,.35);
    const root=(B?[40,40,43,43,45,45,47,47]:[41,41,36,36,38,38,34,34])[bar],minor=(B?[1,1,0,0,1,1,1,1]:[1,1,0,0,1,1,0,0])[bar],ch=[0,minor?3:4,7,12];
    if(s%4)this.tone(t,m(root-(s%2?0:12)),.13,'sawtooth',.42,560+(bar%4)*240);
    if(B?[0,3,6,10,13].includes(s):[2,5,8,11,14].includes(s))for(const q of ch)this.tone(t,m(root+24+q),.19,'sawtooth',.075,2400+Math.sin(i*.05)*900);
    const L=B?[0,7,12,7,15,12,7,10]:[12,0,15,12,19,15,12,10];if(bar>1&&s%2===0)this.tone(t,m(root+36+L[(s/2+bar)%8]),.2,'square',.085,3600,s%8===0);
    if(bar===7&&s>7)this.hit(t,3000+s*250,.06,.1+(s-8)*.04);
  }
  at(t){return this.AC&&this.out&&this.AC.state==='running'?this.step-(this.next-this.AC.currentTime)/(60/BPM/4):t*BPM/15;} // the sixteenth now sounding
  drive(AC,level,cut){if(!AC)return;if(!this.out){if(level<=0)return;this.start(AC);}this.out.gain.setTargetAtTime(level,AC.currentTime,.12);this.lp.frequency.setTargetAtTime(cut,AC.currentTime,.12);if(level<=0){this.next=AC.currentTime+.05;return;}if(this.next<AC.currentTime-.2)this.next=AC.currentTime+.05;const b=60/BPM/4;while(this.next<AC.currentTime+.18){this.play(this.next,this.step++);this.next+=b;}}
}
const TONE='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
export function createClub(E,{people,api,rnd}){
  const y0=(x,z)=>E.groundAt(x,z)-.12,std=o=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,...o}),mesh=(g,m,s=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=s;E.scene.add(o);return o;},wall=(a,b,c,d,top)=>E.dynamicWalls.push([a,b,c,d,top]);
  const out=[],Y=y0(-95,-50);
  const put=(k,x,z,h,o={},L=null)=>{const p=people.add(L||looks[k](rnd('jj'+x+z)),x,o.y??y0(x,z),z,h);Object.assign(p,{kind:k,name:T.names[k]||T.club.dancer,own:1,...o});out.push(p);return p;};
  // ---------- the lane, the arch and the terrace
  {const pos=[],col=[],ix=[];for(const [a,b,c,d,k] of [[-90.02,-71.2,-87.42,-63.2,1],[-93,-63.2,-87.4,-59.2,0],[-103.2,-59.3,-87.8,-42.1,0]]){const nx=Math.ceil((c-a)/4),nz=Math.ceil((d-b)/4);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const n=pos.length/3,X=[a+(c-a)*i/nx,a+(c-a)*(i+1)/nx],Z=[b+(d-b)*j/nz,b+(d-b)*(j+1)/nz];for(const [x,z] of [[X[0],Z[0]],[X[1],Z[0]],[X[1],Z[1]],[X[0],Z[1]]]){pos.push(x,y0(x,z)+.055,z);col.push(...(k?[176,150,128]:[184,170,152]),255);}ix.push(n,n+2,n+1,n,n+3,n+2);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Uint8BufferAttribute(col,4,true));g.setIndex(ix);const m=mesh(g,E.districtMaterial(3),false);m.receiveShadow=true;(E.paved=E.paved||[]).push([-103.3,-71,-87.4,-42]);}
  const L=[],zA=-69.7;for(const x of [-89.86,-87.55])L.push(box(.3,3.3,.42,x,Y+1.65,zA,0x3a2226),box(.4,.12,.52,x,Y+3.32,zA,0xc79a3c),box(.4,.3,.52,x,Y+.15,zA,0x57484a));
  const map=crest(),sg=new THREE.Mesh(new THREE.PlaneGeometry(4.3,2.52),new THREE.MeshStandardMaterial({map,emissiveMap:map,alphaTest:.4,side:THREE.DoubleSide,roughness:.32,metalness:.35,emissive:0xffffff,emissiveIntensity:.3}));sg.position.set(-88.7,Y+4.3,zA-.26);sg.rotation.y=Math.PI;sg.castShadow=true;E.scene.add(sg);
  // terrace: round tables, chairs, red umbrellas, flower tubs
  const TB=[[-101,-56.6],[-96.9,-57],[-101.2,-51.8],[-101,-46.8],[-90.2,-56.2],[-89.9,-51.4],[-90,-46.6]],seats=[];
  for(const [i,[x,z]] of TB.entries()){const y=y0(x,z)+.055;L.push(cyl(.46,.46,.035,x,y+.72,z,0xe9e3d6,22),cyl(.035,.035,.72,x,y,z,0x3a3a3c),cyl(.26,.3,.05,x,y,z,0x3a3a3c),cyl(.03,.03,2.6,x,y,z,0xdedede,8));
    for(let k=0;k<8;k++){const a=k/8*6.2832,b=(k+1)/8*6.2832,q=new THREE.BufferGeometry(),p=[x,y+2.72,z],A=[x+Math.cos(a)*1.55,y+2.2,z+Math.sin(a)*1.55],B=[x+Math.cos(b)*1.55,y+2.2,z+Math.sin(b)*1.55],lo=v=>[v[0],v[1]-.2,v[2]];q.setAttribute('position',new THREE.Float32BufferAttribute([...p,...B,...A,...A,...B,...lo(B),...A,...lo(B),...lo(A)],3));q.computeVertexNormals();L.push(tint(q,k%2?0xb81f2b:0xd02a35));}
    for(let k=0;k<3;k++){const a=k*2.094+i,X=x+Math.cos(a)*.92,Z=z+Math.sin(a)*.92,h=Math.atan2(x-X,-(z-Z)),M=new THREE.Matrix4().makeRotationY(Math.PI-h).setPosition(X,y,Z);const c=[box(.44,.04,.42,0,.45,0,0x7a4a2a),box(.44,.4,.035,0,.74,-.21,0x7a4a2a)];for(const s of [-.19,.19])for(const q of [-.18,.18])c.push(box(.035,.45,.035,s,.225,q,0x2b2b2d));L.push(merge(c).applyMatrix4(M));if((i*3+k)%5<2)seats.push([X,Z,h,y]);}
    wall(x-.4,z-.4,x+.4,z+.4,y+.8);wall(x+.4,z-.4,x-.4,z+.4,y+.8);L.push(cyl(.05,.035,.12,x+.18,y+.755,z+.05,[0xd2452a,0xe0b040,0x7a2140][i%3],10),cyl(.05,.035,.12,x-.15,y+.755,z-.12,0xf2ead8,10));}
  for(const [x,z] of [[-98.6,-43.3],[-91.4,-43.3],[-102.4,-58.6],[-92.4,-62.4],[-88.6,-43.2]]){const y=y0(x,z);L.push(cyl(.34,.26,.5,x,y,z,0x8a4a2e,16));for(let k=0;k<26;k++){const a=k*2.4,q=.3*Math.sqrt(k/26);L.push(ball(.075,x+Math.cos(a)*q,y+.6+(1-q*2.4)*.16,z+Math.sin(a)*q,[0xd9345a,0xf0c23a,0xf4f0ea,0x4d7a34,0x4d7a34][k%5],7));}}
  // front of the club on the south wall
  const zF=-42.2;L.push(box(9.6,4.3,.36,CX,Y+2.15,zF,0x17121a),box(9.9,.16,.6,CX,Y+4.36,zF-.06,0xc79a3c),box(2.7,2.75,.16,CX,Y+1.4,zF-.2,0x2a1f26),box(3,.07,3.2,CX,Y+.07,zF-1.7,0x8a1722));
  for(const s of [-1,1]){L.push(box(1.16,2.3,.06,CX+s*.62,Y+1.2,zF-.3,0x0d0b10),cyl(.018,.018,.9,CX+s*.16,Y+.75,zF-.37,0xd8b25a,8));for(const d of [1.1,2.9])L.push(cyl(.03,.03,.95,CX+s*1.65,Y+.06,zF-d,0xd8b25a),cyl(.15,.17,.04,CX+s*1.65,Y+.06,zF-d,0xd8b25a),ball(.05,CX+s*1.65,Y+1.05,zF-d,0xd8b25a));L.push(tint(new THREE.TorusGeometry(.9,.03,6,14,Math.PI).rotateZ(Math.PI).scale(1,.3,1).rotateY(Math.PI/2).translate(CX+s*1.65,Y+.95,zF-2),0x9a1626));}
  mesh(merge(L),std({side:THREE.DoubleSide}));wall(-99.8,zF-.2,-90.2,zF-.2,Y+4.4);
  const jj=new THREE.Mesh(new THREE.PlaneGeometry(3.4,2.1),glow(0xffffff,1.7,{map:neonJJ(),transparent:true,depthWrite:false}));jj.position.set(CX-2.95,Y+2.6,zF-.24);jj.rotation.y=Math.PI;E.scene.add(jj);const jj2=jj.clone();jj2.position.x=CX+2.95;E.scene.add(jj2);
  const poster=paint(700,120,(g,w,h)=>{g.fillStyle='#17121a';g.fillRect(0,0,w,h);g.fillStyle='#ffd257';g.font='700 46px Georgia,serif';g.textAlign='center';g.fillText(T.club.poster,w/2,76);}),ps=new THREE.Mesh(new THREE.PlaneGeometry(3.6,.62),glow(0xffffff,1.1,{map:poster}));ps.position.set(CX,Y+3.4,zF-.24);ps.rotation.y=Math.PI;E.scene.add(ps);
  const tubes=[],tube=(x,y,z,w,h)=>tubes.push(tint(new THREE.BoxGeometry(w,h,.05).translate(x,y,z),0xffffff));tube(CX,Y+2.86,zF-.32,2.9,.05);for(const s of [-1,1]){tube(CX+s*1.45,Y+1.45,zF-.32,.05,2.85);tube(CX+s*4.7,Y+2.1,zF-.22,.05,4);}tube(CX,Y+4.15,zF-.22,9.4,.05);const neon=new THREE.Mesh(merge(tubes),glow(0xff2f7a,1.8));E.scene.add(neon);
  // strings of bulbs over the yard and the lane
  const bulbs=[],wires=[],string=(a,b,c,d,n)=>{let last=null;for(let i=0;i<=n;i++){const u=i/n,p=[a+(c-a)*u,Y+4.5-Math.sin(u*Math.PI)*.75,b+(d-b)*u];if(i&&i<n)bulbs.push(p);if(last)wires.push(...last,...p);last=p;}};
  for(let i=0;i<6;i++)string(-103.2,-58+i*2.9,-88,-57+i*2.7,20);for(const z of [-68,-65.5])string(-90,z,-87.4,z+.6,5);
  const bm=new THREE.InstancedMesh(new THREE.SphereGeometry(.06,8,6),glow(0xffc873,2.4),bulbs.length),M=new THREE.Matrix4();bulbs.forEach((p,i)=>bm.setMatrixAt(i,M.makeTranslation(...p)));E.scene.add(bm);const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wires,3));E.scene.add(new THREE.LineSegments(wg,new THREE.LineBasicMaterial({color:0x1a1a1a})));
  // two searchlights: the club can be found from anywhere in the centre
  const beamMat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color(1,.6,.8)},k:{value:.12},t:E.time},vertexShader:'varying vec2 u;varying vec3 n,v,w;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying vec3 n,v,w;uniform vec3 c;uniform float k,t;void main(){float e=pow(abs(dot(normalize(n),normalize(v))),1.6),s=.75+.25*sin(w.x*3.+w.y*2.+t*1.3)*sin(w.z*2.6-t);gl_FragColor=vec4(c*k*e*u.y*u.y*s,1.);}'});
  const cone=(r0,r1,h)=>new THREE.CylinderGeometry(r0,r1,h,20,1,true).translate(0,-h/2,0); // hangs down from its narrow top, where uv.y is 1
  const sky=[-1,1].map(s=>{const m=new THREE.Mesh(cone(.25,5,75),beamMat());m.position.set(CX+s*4.2,Y+4.6,zF);m.frustumCulled=false;E.scene.add(m);return m;});
  seats.forEach(([x,z,h,y],i)=>{const k=['girl','boy','woman','man'][i%4],lk=looks[k](rnd('jt'+i));if(i%2)lk.cola=0x3a1510;put(k,x,z,h,{y,sit:true,act:i%2?'cola':'talk'},lk);});
  put('man',CX-1.9,zF-1.3,0,{act:'idle',name:T.club.guard},{model:'Male_Adult_10',scale:1.07,wide:1.16});put('girl',-94,-46.4,2.8,{act:'chat'});put('boy',-93.3,-45.7,-1.2,{act:'chat'});put('woman',-97.5,-50.5,1,{act:'idle',name:T.club.waiter});

  // ---------- the hall
  const hall=new THREE.Group();hall.visible=false;E.scene.add(hall);const inside=[],{x0,x1,z0,z1,y,h}=R,f1=v=>v.toFixed(1),U={t:E.time,b:{value:0},p:{value:0},c1:{value:new THREE.Color()},c2:{value:new THREE.Color()}};
  const lit=`vec3 light(vec3 w){vec3 d=w-vec3(${f1(CX)},${f1(y+h-1)},${f1(CZ+1)});float r=length(d);d/=r;float a=t*.35;d.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*d.xz;float el=asin(clamp(d.y,-1.,1.));vec2 g=vec2(atan(d.z,d.x)*9.*max(.25,cos(floor(el*13.)/13.)),el*13.);
    vec2 q=fract(g)-.5,id=floor(g);float s=smoothstep(.17,.09,length(q))*(.4+.6*fract(sin(dot(id,vec2(12.98,78.2)))*43758.5));vec3 L=mix(vec3(1.,.95,.85),c1,.45)*s*2.2;
    L+=c1*.42*(.35+.65*b)*exp(-abs(w.x-(${f1(x0)}))*.22)+c2*.42*(.35+.65*b)*exp(-abs(w.x-(${f1(x1)}))*.22)+mix(c2,c1,.5)*.55*exp(-abs(w.z-(${f1(z1)}))*.28)+vec3(.05,.045,.07);return L;}`;
  const hm=new THREE.ShaderMaterial({vertexColors:true,side:THREE.DoubleSide,uniforms:U,vertexShader:'varying vec3 w,k;void main(){w=(modelMatrix*vec4(position,1.)).xyz;k=color;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:`varying vec3 w,k;uniform float t,b,p;uniform vec3 c1,c2;${lit}void main(){gl_FragColor=vec4(k*light(w)*2.2,1.);${TONE}`});
  const W=x1-x0,D=z1-z0,F=[],B=(w,H,d,x,Y1,z,c)=>F.push(box(w,H,d,x,y+Y1,z,c));
  B(W,.1,D,CX,-.05,(z0+z1)/2,0x5a4038);B(W,.1,D,CX,h+.05,(z0+z1)/2,0x2a2630);
  { // brick walls
    let s=3;const r=()=>(s=s*16807%2147483647)/2147483647;for(const [a,b,c,d] of [[x0,z0,x1,z0],[x0,z1,x1,z1],[x0,z0,x0,z1],[x1,z0,x1,z1]]){const flat=b===d,len=flat?W:D;B(flat?W:.1,h,flat?.1:D,(a+c)/2,h/2,(b+d)/2,0x2c2026);for(let j=0;j<Math.floor(h/.24);j++)for(let i=0;i<Math.floor(len/.62);i++){const u=(i+.5+(j%2)*.5)*.62;if(u>len-.3)continue;const v=90+r()*50|0,cc=(v+40<<16)|((v*.62|0)<<8)|(v*.55|0);flat?B(.585,.205,.03,x0+u,.12+j*.24,b===z0?z0+.06:z1-.06,cc):B(.03,.205,.585,a===x0?x0+.06:x1-.06,.12+j*.24,z0+u,cc);}}}
  // bar on the east side with a lit shelf of bottles
  B(.7,1.1,8,x1-3,.55,-31,0x4a2c1e);B(.95,.06,8.2,x1-3,1.13,-31,0xb98a4a);B(.35,2.9,7.6,x1-.3,1.5,-31,0x2c1c16);const bottles=[],BC=[0x3f8f4a,0xc97a22,0x9a2430,0xe8dcae,0x3a6aa8,0x7a3a8f];for(let s=0;s<3;s++){B(.34,.03,7.4,x1-.62,1.13+s*.62,-31,0x8a5f38);for(let i=0;i<34;i++){const z=-34.5+i*.21,Y1=1.15+s*.62,c=BC[(i*7+s*3)%6];bottles.push(cyl(.045,.05,.22,x1-.62,y+Y1,z,c,8),cyl(.016,.03,.1,x1-.62,y+Y1+.22,z,c,6));}}
  for(let i=0;i<6;i++){const z=-34.3+i*1.3;B(.36,.06,.36,x1-3.85,.78,z,0x8a1722);F.push(cyl(.03,.03,.76,x1-3.85,y,z,0xb8b8bc,8),cyl(.2,.22,.03,x1-3.85,y,z,0xb8b8bc,12));}
  // sofas along the west side
  for(const z of [-35.2,-31.6,-28]){B(.95,.42,2.7,x0+.75,.21,z,0x7a1626);B(.3,1.0,2.7,x0+.25,.5,z,0x8a1a2c);for(const s of [-1,1])B(.95,.62,.2,x0+.75,.31,z+s*1.4,0x8a1a2c);F.push(cyl(.4,.4,.04,x0+2.1,y+.55,z,0xd8c8a8,18),cyl(.04,.04,.55,x0+2.1,y,z,0x9a9a9e,8),cyl(.05,.04,.13,x0+2.2,y+.59,z+.1,0xd2452a,8),cyl(.05,.04,.13,x0+2,y+.59,z-.14,0xe0b040,8));}
  // stage with the desk, speakers, truss
  B(10,.45,3,CX,.225,z1-1.6,0x3a3038);B(3,1.05,.8,CX,.97,z1-2.1,0x2a2430);B(3.2,.05,.95,CX,1.52,z1-2.1,0xc8c8cc);for(const s of [-1,1]){F.push(cyl(.17,.17,.03,CX+s*.75,y+1.55,z1-2.1,0x151515,22),cyl(.03,.03,.02,CX+s*.75,y+1.58,z1-2.1,0xe8e8e8,8));for(const q of [0,1]){B(1.05,1.25,.85,CX+s*4.1,1.08+q*1.28,z1-1.3,0x201c22);for(const e of [.95,1.38])F.push(tint(new THREE.CylinderGeometry(e<1?.34:.12,e<1?.3:.1,.06,20).rotateX(Math.PI/2).translate(CX+s*4.1,y+q*1.28+e,z1-1.75),0x6a666e));}}
  for(const z of [-33.5,-26.5]){for(const [q,e] of [[0,0],[.26,0],[0,.26],[.26,.26]])B(15,.045,.045,CX,h-.55+q,z+e,0xb4b4ba);for(let i=0;i<=25;i++){B(.03,.03,.3,CX-7.5+i*.6,h-.55,z+.13,0xa4a4aa);F.push(tint(new THREE.BoxGeometry(.03,.4,.03).rotateZ(i%2?.95:-.95).translate(CX-7.2+i*.6,y+h-.42,z),0xa4a4aa));}}
  B(2.4,2.7,.14,CX,1.35,z0+.1,0x3a2e3a);B(.06,.9,.06,CX+.1,1.2,z0+.2,0xd8b25a);
  const add=o=>{hall.add(o);o.frustumCulled=false;return o;};add(new THREE.Mesh(merge(untangle(F)),hm));add(new THREE.Mesh(merge(bottles),new THREE.MeshBasicMaterial({vertexColors:true})));
  const UVV='varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  add(new THREE.Mesh(new THREE.PlaneGeometry(7.4,2.2).rotateY(-Math.PI/2).translate(x1-.47,y+1.9,-31),new THREE.ShaderMaterial({uniforms:U,vertexShader:UVV,fragmentShader:'varying vec2 u;uniform vec3 c2;void main(){gl_FragColor=vec4(mix(vec3(1.,.62,.25),c2,.35)*(.25+.6*pow(fract(1.-u.y*3.),2.)),1.);'+TONE})));
  // dance floor of light: every tile listens to the music
  const DF={x0:CX-5,x1:CX+5,z0:-35,z1:-25};add(new THREE.Mesh(new THREE.PlaneGeometry(10,10).rotateX(-Math.PI/2).translate(CX,y+.012,-30),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 w;uniform float t,b,p;uniform vec3 c1,c2;${lit}float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 g=w.xz+vec2(200.),i=floor(g),f=abs(fract(g)-.5);float beat=mod(floor(p/4.),512.),m=mod(floor(beat/16.),3.),r=length(i+.5-vec2(${f1(CX+200)},170.)),on=m<1.?step(.5,h(i+beat*.37)):m<2.?step(.55,.5+.5*sin(r*1.6-p*.785)):mod(i.x+i.y+beat,2.);
      vec3 hue=.5+.5*cos(6.283*(h(i+floor(beat/4.))+vec3(0.,.33,.67)));vec3 c=mix(hue,mix(c1,c2,h(i)),.45)*(.10+on*(.45+.75*b));float e=smoothstep(.5,.455,max(f.x,f.y));c*=e*(.65+.35*smoothstep(.5,.1,length(f)));c+=light(w)*.10;gl_FragColor=vec4(c*1.25,1.);${TONE}`})));
  // wall of light behind the desk
  const logo=paint(512,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='italic 700 230px Georgia,serif';g.textAlign='center';g.fillText('JJ',w/2,205);});add(new THREE.Mesh(new THREE.PlaneGeometry(9.4,3).rotateY(Math.PI).translate(CX,y+2.95,z1-.12),new THREE.ShaderMaterial({uniforms:{...U,m:{value:logo}},vertexShader:UVV,
    fragmentShader:`varying vec2 u;uniform float t,b,p;uniform vec3 c1,c2;uniform sampler2D m;float h(float q){return fract(sin(q*91.7)*43758.5);}void main(){vec2 G=vec2(94.,30.),q=(floor(u*G)+.5)/G;float bar=floor(q.x*24.),H=.15+.8*pow(h(bar+mod(floor(p/2.),997.)),1.5)*(.35+.65*b),eq=step(q.y,H*.75);vec3 c=mix(c2,c1,q.y/.7)*eq*.55;float s=mod(floor(p/64.),2.);vec2 z=(q-.5)*(1.18-.18*b)+.5;float L=texture2D(m,z).r,ring=smoothstep(.06,.0,abs(length((q-.5)*vec2(3.1,1.))-fract(p/16.)*1.8));
      c=mix(c,vec3(1.,.93,.8)*(.8+.7*b),L*mix(1.,.25+.75*step(.4,b),s))+ring*c1*.8*s;vec2 f=abs(fract(u*G)-.5);c*=smoothstep(.5,.3,max(f.x,f.y));gl_FragColor=vec4(c*1.5+.006,1.);${TONE}`})));
  // mirror ball, moving heads, lasers, haze
  const bg=new THREE.SphereGeometry(.48,34,20).toNonIndexed(),bc=new Float32Array(bg.attributes.position.count*3);for(let i=0;i<bc.length;i+=18){const v=.12+Math.random()**2.5*2.4;bc.fill(v,i,i+18);}bg.setAttribute('color',new THREE.BufferAttribute(bc,3));const mb=add(new THREE.Mesh(bg,new THREE.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:.2,flatShading:true,envMap:E.envTex,envMapIntensity:2.6})));mb.position.set(CX,y+h-1,CZ+1);add(new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.6,6).translate(CX,y+h-.3,CZ+1),new THREE.MeshBasicMaterial({color:0x222222})));
  const heads=Array.from({length:10},(_,i)=>{const m=add(new THREE.Mesh(cone(.07,.75,6),beamMat()));m.position.set(CX-6.6+(i%5)*3.3,y+h-.62,i<5?-33.37:-26.37);m.renderOrder=2;return m;});
  const laser=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(CX+s*3.2,y+3.4,z1-.4);for(let i=0;i<7;i++){const q=new THREE.Mesh(new THREE.BoxGeometry(.018,.018,19).translate(0,0,-9.5),new THREE.MeshBasicMaterial({color:new THREE.Color(.1,2.2,.5),transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false}));q.rotation.y=(i-3)*.13;q.frustumCulled=false;g.add(q);}add(g);return g;});
  const puff=paint(128,128,g=>{const q=g.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);}),haze=Array.from({length:api.lite?6:14},(_,i)=>{const s=add(new THREE.Sprite(new THREE.SpriteMaterial({map:puff,transparent:true,depthWrite:false,opacity:.1,blending:THREE.AdditiveBlending})));s.userData={x:CX-8+i*37%17,z:z0+2+i*53%14,s:4+i%3*1.6,k:i};return s;});
  // ---------- the people inside
  const go=(k,x,z,h,o={},L=null)=>{const p=put(k,x,z,h,{y:y+(o.up||0),hidden:true,...o},L);inside.push(p);return p;},dj=go('boy',CX,z1-1.35,0,{up:.45,act:'talk',name:T.club.dj,dj:1},{model:'Male_Adult_07',cap:0x20262d});
  go('girl',x1-1.7,-31,-Math.PI/2,{act:'talk',name:T.club.barman},looks.cashier(rnd('jjb')));
  for(let i=0;i<(api.lite?7:16);i++){const a=i*2.4,q=1.2+Math.sqrt(i/16)*3.6,x=CX+Math.cos(a)*q,z=CZ+Math.sin(a)*q*.95;go(i%2?'boy':'girl',x,z,Math.atan2(CX+Math.cos(a+2)*2-x,-(CZ-z)),{act:'dance',seed:i*1.7,name:T.club.dancer});}
  for(const [i,z] of [-35.7,-34.7,-31.9,-28.4,-27.6].entries()){const L=looks[i%2?'boy':'girl'](rnd('jjs'+i));if(i%2)L.cola=0x3a1510;go(i%2?'boy':'girl',x0+.95,z,Math.PI/2,{act:i%2?'cola':'talk',sit:true},L);}for(const [i,z] of [-33.8,-28.6].entries())go(i?'woman':'man',x1-4.1,z,Math.PI/2,{act:'cola'},Object.assign(looks[i?'woman':'man'](rnd('jjq'+i)),{cola:0x3a1510}));
  const walls=[[x0+.1,z0,x0+.1,z1],[x1-.1,z0,x1-.1,z1],[x0,z0+.1,x1,z0+.1],[x0,z1-.1,x1,z1-.1],[x1-3.4,-35.1,x1-3.4,-26.9],[x1-3.4,-35.1,x1,-35.1],[x1-3.4,-26.9,x1,-26.9],[CX-5,z1-3.1,CX+5,z1-3.1],[CX-5,z1-3.1,CX-5,z1],[CX+5,z1-3.1,CX+5,z1],[x0+1.25,-36.7,x0+1.25,-26.5]].map(q=>[...q,y+3]);
  // ---------- sound, light, doors
  const snd=new Sound(),club={on:false,at:DOOR,near:0,inside};let ph=0,busy=0,game=null;const col=new THREE.Color(),fade=document.querySelector('#fade');
  const swap=f=>{busy=1;fade.classList.add('on');setTimeout(()=>{f();busy=0;fade.classList.remove('on');},420);};
  club.enter=()=>{if(busy)return;swap(()=>{club.on=true;hall.visible=true;for(const p of inside)p.hidden=false;E.room={...R,hide:true,walls,key:'jj'};api.place(CX,z0+1.5,y,Math.PI);E.shadowsChanged();api.toast(T.club.hello,5);});};
  club.leave=quiet=>{if(!club.on)return;stop(true);club.on=false;hall.visible=false;for(const p of inside)p.hidden=true;E.room=null;E.lightsOut();E.shadowsChanged();if(!quiet)api.place(DOOR[0],DOOR[1]-1,null,0);};
  club.door=b=>dist(b.x,b.z,DOOR[0],DOOR[1]-.3)<2.3?{label:T.club.enter,run:club.enter}:null;
  club.option=b=>{
    if(game||busy)return null;const near=(x,z,r)=>dist(b.x,b.z,x,z)<r;if(near(CX,z0+.6,1.7))return {label:T.club.exit,run:()=>swap(()=>club.leave())};
    if(near(x1-3.9,Math.max(-35,Math.min(-27,b.z)),1.5)){const [n,c,j,e]=T.club.bar[Math.floor(E.time.value/6)%T.club.bar.length];return {label:`${T.use.buy} · ${n} ${c}`,run(){if(api.money()<c)return api.toast(T.poor);api.pay(-c);api.energy(e);api.toast(`${n}: ${j}`,4);}};}
    if(near(CX,z1-3.3,1.9))return {label:T.club.song,run(){if(api.money()<5)return api.toast(T.poor);api.pay(-5);snd.track=(snd.track+1)%3;api.say(dj,T.club.tracks[snd.track],5);}};
    if(b.x>DF.x0-.3&&b.x<DF.x1+.3&&b.z>DF.z0-.3&&b.z<DF.z1+.3)return {label:T.club.dance,run:contest};
    let p=null,d=2;for(const q of inside){const k=dist(q.x,q.z,b.x,b.z);if(k<d){d=k;p=q;}}return p?{label:T.use.talk+' · '+p.name,run(){api.say(p,pick(p.dj?T.club.djSays:T.club.says),4);}}:null;};
  // ---------- the contest: press the arrow when it reaches the line
  const ui=document.createElement('div'),SIGNS='←↓↑→';ui.id='jjgame';ui.hidden=true;ui.innerHTML='<b class="s">0</b><i class="c"></i><div class="lanes">'+[...SIGNS].map(a=>`<div class="lane"><span class="goal">${a}</span></div>`).join('')+'</div><button class="x" aria-label="Заперти">✕</button>';document.querySelector('#hud').append(ui);
  const lanes=[...ui.querySelectorAll('.lane')],hud=document.querySelector('#hud'),KEYS={ArrowLeft:0,KeyA:0,ArrowDown:1,KeyS:1,ArrowUp:2,KeyW:2,ArrowRight:3,KeyD:3};
  function contest(){const b0=Math.ceil(ph/4)+4,notes=[],r=Math.random;let lane=0;for(let i=0;i<44;i++)for(const s of i<16?[0]:[0,.5]){if(s&&r()<.6)continue;lane=(lane+1+Math.floor(r()*3))%4;notes.push({at:b0+i+s,lane,el:null,hit:0});}
    for(const e of ui.querySelectorAll('.note'))e.remove();ui.querySelector('.s').textContent='0';game={notes,score:0,combo:0,good:0,end:b0+46};ui.hidden=false;api.menu(true);api.toast(window.__touch?T.club.howTouch:T.club.how,5);hud.classList.add('dancing');}
  const text=s=>{ui.querySelector('.c').textContent=game?.combo>2?`${s} ×${game.combo}`:s;};
  function press(i){if(!game)return;const now=ph/4;let b=null,d=.42;for(const n of game.notes)if(!n.hit&&n.lane===i&&Math.abs(n.at-now)<d){d=Math.abs(n.at-now);b=n;}lanes[i].classList.remove('ok','no');void lanes[i].offsetWidth;if(!b){game.combo=0;lanes[i].classList.add('no');return text('');}b.hit=1;b.el?.remove();game.good++;game.combo++;game.score+=(d<.17?100:50)+Math.min(100,game.combo*5);lanes[i].classList.add('ok');text(d<.17?T.club.perfect:T.club.good);ui.querySelector('.s').textContent=game.score;}
  function stop(quiet){if(!game)return;const g=game;game=null;ui.hidden=true;text('');hud.classList.remove('dancing');api.menu(false);if(quiet)return;const share=g.good/g.notes.length,m=share<.3?0:Math.round(share*share*60);if(m)api.pay(m);api.big(share>.85?T.club.king:share>.5?T.club.fine:T.club.poorly,`${Math.round(share*100)} %  ·  ${g.score}`+(m?`  ·  +${m} ${T.money}`:''),share>.5?'win':'lose');}
  addEventListener('keydown',e=>{if(!game)return;e.stopImmediatePropagation();e.preventDefault();if(e.repeat)return;if(e.code==='Escape')return stop();if(e.code in KEYS)press(KEYS[e.code]);},true);
  lanes.forEach((l,i)=>l.addEventListener('pointerdown',e=>{e.preventDefault();press(i);}));ui.querySelector('.x').addEventListener('click',()=>stop());
  function play(dt){const now=ph/4,H=lanes[0].clientHeight;for(const n of game.notes){if(n.hit)continue;const u=(n.at-now)/4;if(u<-.12){n.hit=2;n.el?.remove();game.combo=0;continue;}if(u<1&&!n.el){n.el=document.createElement('span');n.el.className='note';n.el.textContent=SIGNS[n.lane];lanes[n.lane].append(n.el);}if(n.el)n.el.style.transform=`translateY(${(1-u)*(H-70)}px)`;}api.dance();const v=api.view();v.h+=dt*.16;v.t=.1;if(now>game.end)stop();}
  // ---------- every frame
  club.update=(dt,t,AC,body,mute)=>{
    const d=dist(body.x,body.z,...DOOR);club.near=club.on?1:Math.max(0,1-d/60);if(d>260&&!club.on)return;
    if(!mute)snd.drive(AC,club.on?.62:d<55&&!E.room?.34*(1-d/55)**2:0,club.on?17000:170+Math.max(0,1-d/14)*420);
    ph=snd.at(t);const beat=Math.exp(-(((ph%4)+4)%4/4)*3.4),bar=Math.floor(ph/16),hue=i=>HUES[((i%5)+5)%5];U.b.value=beat;U.p.value=ph;U.c1.value.setRGB(...hue(bar));U.c2.value.setRGB(...hue(bar+2));
    if(!club.on){const f=Math.sin(t*31)>.97&&Math.sin(t*1.3)>.8?.25:1;for(const j of [jj,jj2])j.material.color.setScalar(1.3*f*(.75+.4*beat));neon.material.color.copy(U.c1.value).multiplyScalar(1.2+beat);sky.forEach((m,i)=>{m.visible=!E.room;m.rotation.set(Math.PI+Math.sin(t*.35+i*2)*.42,0,Math.cos(t*.28+i*3)*.4);m.material.uniforms.c.value.copy(i?U.c1.value:U.c2.value);m.material.uniforms.k.value=.16;});if(d>70)return;}
    else{ // people take the colour of the lamps
      E.hemi.intensity=1.25+beat*1.2;E.hemi.color.copy(U.c1.value).lerp(col.setRGB(1,.9,.95),.45);E.hemi.groundColor.copy(U.c2.value).lerp(col.setRGB(.6,.5,.7),.3);E.sun.intensity=1.5+2*beat;E.sun.color.copy(U.c2.value).lerp(col.setRGB(1,1,1),.35);E.scene.environmentIntensity=.06;sky.forEach(m=>m.visible=false);
      mb.rotation.y=t*.35;heads.forEach((m,i)=>{const a=t*(.8+i%3*.2)+i*1.7;m.rotation.set(Math.sin(a)*.55+(i<5?-.25:.25),0,Math.cos(a*.83)*.6);m.material.uniforms.c.value.copy(i%2?U.c1.value:U.c2.value);m.material.uniforms.k.value=.10+.38*beat*((Math.floor(ph/8)+i)%2?1:.35);});
      const l=Math.floor(ph/32)%2===1;laser.forEach((g,i)=>{g.visible=l;g.rotation.set(-.05-.16*(1+Math.sin(t*1.7+i)),Math.sin(t*1.1+i*2)*.5,t*.6*(i?1:-1));});for(const s of haze){const u=s.userData;s.position.set(u.x+Math.sin(t*.13+u.k)*1.5,y+.7+u.k%4*.7,u.z+Math.cos(t*.11+u.k)*1.5);s.scale.set(u.s,u.s*.6,1);s.material.color.copy(u.k%2?U.c1.value:U.c2.value);s.material.opacity=.05+.05*beat;}
      if(game)play(dt);if(Math.random()<dt*.12){const p=pick(inside);if(!p.dj&&dist(p.x,p.z,body.x,body.z)<9)api.say(p,pick(T.club.says),3);}}
    for(const p of out)if(!p.hidden)p.pose=p.act==='dance'?POSE.dance(t*1.08,p.seed):p.act==='talk'?(p.sit?POSE.sit(t,p.seed):POSE.talk(t,p.seed)):p.act==='cola'?(p.sit?POSE.sitSip(t,p.seed):POSE.sip(t,p.seed)):p.act==='chat'?POSE.talk(t,p.seed):POSE.idle(t,p.seed);
  };
  Object.defineProperties(club,{game:{get:()=>game},beat:{get:()=>ph/4}});return Object.assign(club,{contest,press,stop,snd});
}
