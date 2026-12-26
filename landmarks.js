// Monuments of Vynohradiv after photographs (Wikimedia Commons, town library): Хмельницький (1954), Бела Барток and Жігмонд Перені (1999),
// Архангел Михаїл (2003), the stones for the victims of the camps and of the ghetto, partisans' plaque, Шевченко, the founding stone, bears and
// the open-air cinema of the palace park, the palace gate, the little чумак at the castle, bicycles by «Промінь», flower tubs on Комунальна.
import * as THREE from 'three';
import {sculpt,figure,tint,merge} from './people.js?v=42c4f4de';
import {V,join,box,cyl,ball,torus,lathe,skin,limb,rough,place,cast,bronze,fist,openHand,mid,mix,ease,ringWall} from './statues.js?v=42c4f4de';
const lite=!!window.__touch,TAU=Math.PI*2,rand=s=>()=>(s=s*16807%2147483647)/2147483647;
// where the monuments look (rotation of local +z), and the walls with plaques: [x, z, rotation]
const HM=0,SH=0,AN=0,ST=0,GH=0,FO=0,ARC=0,CI=0,PART=[78,-10.1,Math.PI],ROG=[84,-10.1,Math.PI],SAB=[371.9,27.35,Math.PI],BIC=[-83.5,-114.6,0];
const c=(g,k)=>tint(g,k),std=o=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide,...o});
const stone=(col,a=.72,b=.5,sc=5)=>cast({color:col,roughness:.88,metalness:0},`{float q=fb(vO*${sc.toFixed(1)}),w=fb(vO*vec3(20.,4.,20.));diffuseColor.rgb*=${a.toFixed(2)}+${b.toFixed(2)}*q;diffuseColor.rgb*=1.-.35*smoothstep(.55,.85,w)*step(vNo.y,.6);}`,'fb(vO*40.)*.004');
const granite=(col,shine=.25)=>cast({color:col,roughness:shine,metalness:.05,envMapIntensity:.9},`{float q=h3(floor(vO*170.)),w=fb(vO*30.);diffuseColor.rgb*=.72+.34*q+.24*w;}`,'0.');
const rock=col=>cast({color:col,roughness:.95,metalness:0},`{float q=h3(floor(vO*120.)),w=fb(vO*7.);diffuseColor.rgb*=.62+.3*q+.45*w;}`,'fb(vO*16.)*.02+fb(vO*60.)*.004');
const pink=()=>cast({color:0xc49a8c,roughness:.95,metalness:0},'{float q=h3(floor(vO*90.)),w=fb(vO*6.);diffuseColor.rgb*=.66+.3*q+.36*w;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.3,.28),smoothstep(.62,.85,fb(vO*3.))*.35);}','fb(vO*14.)*.03+fb(vO*50.)*.006');
const fur=()=>cast({color:0x3a2520,roughness:.35,metalness:.05,envMapIntensity:1.1},'{diffuseColor.rgb*=.75+.5*fb(vO*9.);}','fb(vO*vec3(40.,16.,40.))*.012');
const label=(w,h,f,o={})=>{const q=document.createElement('canvas');q.width=w;q.height=h;f(q.getContext('2d'),w,h);const t=new THREE.CanvasTexture(q);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.MeshStandardMaterial({map:t,roughness:.55,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,...o});};
const words=(L,fg,bg,font,step,top=0)=>(g,w,h)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h);}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';L.forEach((t,i)=>{g.font=Array.isArray(font)?font[Math.min(i,font.length-1)]:font;g.fillText(t,w/2,top+step*(i+.5),w*.94);});};
// ---- a head with its shoulders for the busts
function bust(model,more){
  const {head,J}=sculpt(model,{}),H=J.Head.p,o=J.Neck.p.clone(),L=[head],w=[.1,.17,.205,.2,.115,.066],d=[.09,.11,.125,.115,.085,.064];
  L.push(skin((u,v)=>{const a=u*TAU,k=v*5,i=Math.min(4,Math.floor(k)),f=ease(k-i);return V(Math.cos(a)*mix(w[i],w[i+1],f),o.y-.27+v*.29,o.z+Math.sin(a)*mix(d[i],d[i+1],f)+.004*Math.sin(v*22+a*3));},36,20));
  for(const s of [-1,1])L.push(limb([V(s*.02,o.y-.25,o.z+.118),V(s*.05,o.y-.12,o.z+.112),V(s*.075,o.y-.02,o.z+.04)],[.012,.022,.014],8,14));
  more?.(L,(x,y,z)=>H.clone().add(V(x,y,z)));return join(L).translate(0,.27-o.y,-o.z);
}
const tache=(L,h,w=.05,t=.007)=>{for(const s of [-1,1])for(let i=0;i<4;i++)L.push(limb([h(s*.003,.04-i*.002,.107),h(s*w*.5,.034-i*.004,.106),h(s*w,.02-i*.005,.086)],[t*.6,t,.0025],7,9));};
const slabs=(R,sq)=>{const L=[],r=rand(77);for(let i=-R;i<R;i+=.5)for(let j=-R;j<R;j+=.5){if(!sq&&Math.hypot(i+.25,j+.25)>R)continue;L.push(c(new THREE.BoxGeometry(.485,.06,.485).translate(i+.25,.045+r()*.006,j+.25),new THREE.Color(0xa39e94).multiplyScalar(.86+r()*.2)));}return merge(L);};
function bench(L,x,z,a,wood=0x9a6a3c){
  const g=[],k0=0x1d1e20;for(let k=0;k<4;k++)g.push(c(new THREE.BoxGeometry(1.7,.04,.1).translate(0,.46,-.17+k*.115),wood));for(let k=0;k<3;k++)g.push(c(new THREE.BoxGeometry(1.7,.1,.035).rotateX(-.18).translate(0,.62+k*.13,-.25-k*.024),wood));
  for(const s of [-.78,.78])g.push(c(limb([V(s,.02,.24),V(s,.24,.2),V(s,.44,.2),V(s,.46,-.2),V(s,.95,-.32)],[.02,.018,.018,.018,.014],6,16),k0),c(limb([V(s,.02,-.3),V(s,.25,-.2),V(s,.44,-.19)],.018,6,8),k0),c(limb([V(s,.44,.2),V(s,.66,.22),V(s,.7,.1),V(s,.66,-.24)],.016,6,12),k0));
  for(const q of g)L.push(q.rotateY(a).translate(x,0,z));
}
function lumps(w,h,d,nx,ny,r,mortar=.05,taper=0){ // rough-faced masonry round a square core
  const L=[];for(let j=0;j<ny;j++){const y=(j+.5)*h/ny,k=1-taper*y/h;for(let f=0;f<4;f++){const W=(f%2?d:w)*k,D=(f%2?w:d)*k;let x=-W/2;
    for(let i=0;i<nx;i++){const e=i===nx-1?W/2-x:Math.min(W/2-x,W/nx*(.75+r()*.5)),ex=(e-mortar)/2,ey=(h/ny-mortar)/2;if(ex<.03)break;const g=ball(1,0,0,0,ex*1.75,ey*1.8,.075+r()*.05,9),p=g.attributes.position;for(let q=0;q<p.count;q++){p.setX(q,Math.max(-ex,Math.min(ex,p.getX(q))));p.setY(q,Math.max(-ey,Math.min(ey,p.getY(q))));}g.computeVertexNormals();L.push(g.translate(x+e/2,y+(r()-.5)*.02,D/2).rotateY(f*Math.PI/2));x+=e;}}}
  return join(L);
}
const boulder=(w,h,d,s)=>rough(rough(skin((u,v)=>{const a=u*TAU,k=Math.pow(Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),-.8),t=1-.14*v-(v>.93?(v-.93)*3:0);return V(Math.cos(a)*w/2*k*t,v*h+(v>.6?.09*Math.cos(a)*(v-.6)*2.5:0),Math.sin(a)*d/2*k*t);},40,26),.05,2.6+s),.018,11);
const profile=R=>v=>{const k=v*(R.length-1),i=Math.min(R.length-2,Math.floor(k)),f=ease(k-i);return R[i].map((q,j)=>mix(q,R[i+1][j],f));};

// ---- the hetman: long coat with a sash, cloak from the shoulders to the heels, wide trousers, boots, fur cap, right hand at the chest
function hetman(){
  const {head,J}=sculpt('Male_Adult_05',{nod:.02,look:-.1},{handR:[V(-.03,1.2,.24),V(-.9,-.35,.1)],handL:[V(.3,1.0,.1),V(.7,-.4,-.7)],footR:[V(-.15,.1,-.03),V(-.2,0,1)],footL:[V(.17,.1,.1),V(.3,0,1)]});
  const p=k=>J[k].p.clone(),M=[head],hy=p('Pelvis').y,nk=p('Neck'),sh=nk.y-.07,zc=nk.z*.4;
  const lv=profile([[.55,.275,.2],[.75,.25,.185],[hy+.02,.205,.155],[hy+.16,.178,.138],[sh-.2,.215,.155],[sh-.05,.225,.14],[nk.y-.02,.13,.095],[nk.y+.035,.066,.06]]);
  M.push(skin((u,v)=>{const a=u*TAU,[y,w,d]=lv(v),low=Math.max(0,1-v*2.6),f=low*(.016*Math.sin(a*8+1)+.008*Math.sin(a*17))+(Math.abs(Math.cos(a))<.05&&Math.sin(a)>0?-.006:0);return V(Math.cos(a)*(w+f),y,zc+Math.sin(a)*(d+f));},lite?36:90,lite?24:60));
  for(let k=0;k<4;k++)M.push(limb(Array.from({length:25},(_,i)=>{const a=i/24*TAU;return V(Math.cos(a)*.186,hy+.11+k*.021+.006*Math.sin(a*3+k),zc+Math.sin(a)*.147);}),[.014,.017,.014],8,40));
  M.push(limb([V(-.12,hy+.12,.13),V(-.15,hy,.16),V(-.165,hy-.13,.17)],[.02,.026,.012],8,12));
  for(let i=0;i<5;i++)for(const s of [-1,1])M.push(limb([V(s*.01,sh-.03-i*.052,.142+i*.003),V(s*.075,sh-.02-i*.052,.128+i*.003)],[.009,.006],6,6),ball(.011,s*.078,sh-.02-i*.052,.128,1,1,.7,7));
  // cloak: open in front, collar with a clasp
  M.push(skin((u,v)=>{const a=mix(-.62,Math.PI+.62,u)+Math.PI,top=ease(Math.min(1,v*5)),w=mix(.12,.3+.1*v,top),d=mix(.1,.2+.12*v,top),f=v*(.022*Math.sin(u*34)+.014*Math.sin(u*61+v*3));return V(Math.cos(a)*(w+f)*1.02,mix(nk.y+.01,.03,v),zc-.02+Math.sin(a)*(d+f)-v*.05);},lite?40:100,lite?20:46,false));
  M.push(limb(Array.from({length:17},(_,i)=>{const a=-.4+i/16*(Math.PI+.8)+Math.PI;return V(Math.cos(a)*.125,nk.y+.012*Math.cos(a*2),zc+Math.sin(a)*.1);}),[.012,.026,.026,.012],10,30),ball(.022,0,nk.y-.055,.125,1,1,.6));
  for(const s of ['R_','L_']){const a=p(s+'UpperArm'),b=p(s+'Forearm'),h=p(s+'Hand');
    M.push(limb([a.clone().add(V(0,.012,0)),mid(a,b,.5),b],[.088,.08,.073],18,22,(u,v)=>.05*Math.sin(v*17+Math.sin(u*TAU)*2)),limb([mid(a,b,.86),b.clone(),mid(b,h,.5),mid(b,h,.9)],[.07,.075,.06,.066],18,22,(u,v)=>.07*Math.sin(v*23+Math.sin(u*TAU)*1.6)),limb([mid(b,h,.8),h],[.036,.031],10,6));}
  const h=p('R_Hand'),l=p('L_Hand');M.push(openHand(h,V(.75,.12,.18),V(0,-.35,-1),1.15,.55),ball(.036,.05,h.y-.035,h.z+.02),limb([V(.045,h.y-.03,h.z+.01),V(.02,h.y-.12,h.z-.03)],[.014,.012],8,6),openHand(l,V(-.05,-1,.25),V(-1,0,.1),1.15,.8));
  for(const s of ['R_','L_']){const k=p(s+'Calf'),f=p(s+'Foot'),t=p(s+'Thigh'),d=s==='R_'?V(-.3,0,.95):V(.38,0,.92),q=f.clone().setY(0),on=(e,y)=>q.clone().addScaledVector(d,e).setY(y);
    M.push(limb([mid(t,k,.35),mid(t,k,.8),k.clone().add(V(0,-.05,0)),mid(k,f,.32)],[.11,.13,.128,.082],20,22,(u,v)=>.05*Math.sin(u*TAU*5+v*6)),limb([mid(k,f,.25),mid(k,f,.6),f.clone().add(V(0,.02,0)),f.clone().add(V(0,-.05,0))],[.078,.07,.058,.06],18,22,(u,v)=>.045*Math.sin(v*24+Math.sin(u*TAU)*1.5)),
      limb([on(-.06,.045),on(.04,.06),on(.14,.045),on(.23,.03)],[.045,.055,.05,.02],16,18),limb([on(-.07,.01),on(.2,.01)],[.045,.04],10,8));}
  const H=[];tache(H,V,.062,.009);for(const s of [-1,1])H.push(limb([V(s*.05,.03,.085),V(s*.062,0,.075),V(s*.06,-.03,.07)],[.007,.006,.002],6,8));for(let i=0;i<7;i++)H.push(limb([V((i-3)*.007,.012,.1),V((i-3)*.006,-.02,.102),V((i-3)*.003,-.05,.09)],[.006,.006,.002],6,7));
  H.push(limb(Array.from({length:19},(_,i)=>{const a=i/18*TAU;return V(Math.cos(a)*.088,.118+.006*Math.sin(a*5),.008+Math.sin(a)*.105);}),.026,10,40,(u,v)=>.12*Math.sin(v*90+u*20)),lathe([[.095,.12],[.106,.15],[.1,.19],[.05,.205],[0,.2]],28).scale(.95,1,1.12).translate(0,0,.005));M.push(place(join(H),J.Head.p,J.Head.q));
  return rough(join(M),.0025,15);
}
// ---- the archangel: robe with a cloak across the breast, torch in the right hand, shield with the arms in the left, wings behind
function angel(){
  const {head,J}=sculpt('Female_Adult_01',{look:.08,nod:.04},{handR:[V(-.3,1.32,.16),V(-.8,-.5,-.1)],handL:[V(.33,1.02,.2),V(.8,-.3,-.4)]}),p=k=>J[k].p.clone(),nk=p('Neck'),M=[head],hy=p('Pelvis').y,zc=nk.z*.5;
  const lv=profile([[.02,.25,.19],[.12,.225,.175],[.5,.19,.15],[hy,.18,.14],[hy+.14,.145,.115],[nk.y-.2,.178,.135],[nk.y-.06,.17,.105],[nk.y+.01,.062,.058]]);
  M.push(skin((u,v)=>{const a=u*TAU,[y,w,d]=lv(v),f=(1-v*.8)*(.018*Math.sin(a*9+v*9)+.01*Math.sin(a*19-v*5))+.006*Math.sin(v*30+a*4);return V(Math.cos(a)*(w+f),y,zc+Math.sin(a)*(d+f));},lite?40:110,lite?24:64));
  for(let k=0;k<7;k++)M.push(limb([V(.17,nk.y-.06-k*.01,-.02),V(.1,nk.y-.16-k*.03,.13),V(-.06,hy+.2-k*.05,.155),V(-.18,hy-.02-k*.07,.09),V(-.2,hy-.12-k*.08,-.02)],[.016,.02,.022,.018,.01],8,24));
  for(const s of ['R_','L_']){const a=p(s+'UpperArm'),b=p(s+'Forearm'),h=p(s+'Hand');M.push(limb([a,mid(a,b,.6),b.clone()],[.066,.07,.075],14,16,(u,v)=>.07*Math.sin(v*16+u*9)),limb([b,mid(b,h,.5),h],[.04,.038,.027],12,12));for(let k=0;k<4;k++)M.push(limb([b.clone().add(V((k-1.5)*.03,0,0)),b.clone().add(V((k-1.5)*.04,-.16,-.02)),b.clone().add(V((k-1.5)*.035,-.3+k*.03,-.03))],[.03,.028,.01],8,10));}
  const h=p('R_Hand'),l=p('L_Hand'),up=(x,y,z)=>h.clone().add(V(x,y,z));
  M.push(fist(up(0,.03,.02),V(0,1,0),V(-.3,0,-1),.018,1.1),limb([up(0,-.62,.03),up(0,.16,.02)],[.013,.018],10,10));for(let i=0;i<7;i++){const a=i*.9;M.push(limb([up(0,.14,.02),up(Math.cos(a)*.035,.22+i*.012,.02+Math.sin(a)*.035),up(Math.cos(a+.8)*.012,.34+i*.022,.02+Math.sin(a+.8)*.012)],[.02,.022,.003],8,12));}
  M.push(openHand(l,V(-.1,-1,.3),V(-.4,0,1),1.05,.6),skin((u,v)=>{const a=u*TAU,q=v*2-1,sx=Math.pow(Math.abs(Math.cos(a)),.6)*Math.sign(Math.cos(a)),sy=Math.sin(a);return V(l.x+.02+sx*.15*(sy<0?Math.sqrt(1-sy*sy*.75):1),l.y-.17+sy*.19,l.z+.09+q*.016+.03*(1-sx*sx));},30,4));
  {const s=(P,r=.007)=>limb(P.map(([x,y])=>V(l.x+.02+x,l.y-.16+y,l.z+.14)),r,6,14);M.push(s([[0,.11],[0,-.1]]),s([[-.06,.09],[-.06,-.03],[0,-.05],[.06,-.03],[.06,.09]]),s([[-.06,.09],[-.03,.04],[-.028,-.01],[0,-.09]]),s([[.06,.09],[.03,.04],[.028,-.01],[0,-.09]]));}
  const feather=(o,e,b,w)=>skin((u,v)=>{const q=u*TAU,z=Math.sin(v*Math.PI*.93+.2);return o.clone().lerp(e,v).add(V(b*Math.sin(v*Math.PI)*.12+Math.cos(q)*w*z,Math.cos(q)*w*.2*z,Math.sin(q)*.012));},8,8);
  for(const s of [-1,1]){M.push(limb([V(s*.06,nk.y-.12,-.1),V(s*.17,nk.y+.02,-.21),V(s*.28,nk.y+.14,-.22),V(s*.36,nk.y+.05,-.21)],[.05,.055,.045,.02],12,18));for(let row=0;row<3;row++)for(let i=0;i<9;i++){const t=i/8,x=s*(.07+t*.3),y=nk.y+Math.sin(t*2.3)*.13-row*.04,len=[.95,.55,.28][row]*(1-.28*Math.abs(t-.35));M.push(feather(V(x,y,-.18+row*.012),V(x+s*(.02+t*.05),y-len,-.19+row*.02),s*.4,.05));}}
  const H=[];for(let i=0;i<40;i++){const a=i*2.4,k=i/40,q=Math.sqrt(1-k*k*.8),x=Math.cos(a)*.088*q,z=-.01+Math.sin(a)*.1*q;if(z>.055&&k<.62)continue;H.push(ball(.023,x,.05+k*.165,z,1.2,1,1.2,7));}H.push(torus(.093,.008,0,.15,.01,28));M.push(place(join(H),J.Head.p,J.Head.q));
  for(const s of [-1,1])M.push(limb([V(s*.09-.02,.04,.1),V(s*.1-.02,.035,.2),V(s*.1-.02,.02,.26)],[.04,.036,.014],10,10));
  return rough(join(M),.002,16);
}
function bears(){
  const M=[];M.push(limb([V(.45,.95,-.05),V(.42,1.35,0),V(.2,1.85,.1),V(-.1,2.25,.2)],[.42,.5,.42,.27],26,30),ball(.27,-.28,2.38,.28,1,.92,1,22),limb([V(-.3,2.34,.36),V(-.42,2.27,.52),V(-.47,2.22,.6)],[.17,.12,.085],16,12),ball(.035,-.485,2.24,.66),ball(.09,-.1,2.6,.2,1,1,.5,12),ball(.09,-.46,2.56,.12,1,1,.5,12));
  for(const P of [[V(-.05,2.0,.36),V(-.3,1.72,.62),V(-.62,1.62,.55),V(-.8,1.52,.5)],[V(.1,1.95,-.2),V(-.25,1.7,-.4),V(-.5,1.45,-.35),V(-.62,1.3,-.25)],[V(.35,1.1,.3),V(.05,.95,.5),V(0,.8,.5),V(-.2,.74,.55)],[V(.4,1.1,-.3),V(.15,.95,-.5),V(.1,.8,-.5),V(-.1,.74,-.52)]])M.push(limb(P,[.2,.17,.12,.13],16,18));
  const cub=(x,y,z,ry,rz,s)=>join([limb([V(0,.2,0),V(0,.45,.02),V(0,.68,.06)],[.17,.2,.13],16,14),ball(.15,0,.82,.12,1,.95,1,14),limb([V(0,.8,.22),V(0,.77,.32)],[.08,.05],10,6),ball(.05,.1,.94,.08,1,1,.5,8),ball(.05,-.1,.94,.08,1,1,.5,8),...[-1,1].flatMap(q=>[limb([V(q*.12,.6,.08),V(q*.17,.62,.26),V(q*.12,.7,.38)],[.075,.06,.055],10,10),limb([V(q*.1,.25,0),V(q*.13,.1,.06),V(q*.13,.03,.12)],[.09,.075,.06],10,10)])]).rotateZ(rz).rotateY(ry).scale(s,s,s).translate(x,y,z);
  M.push(cub(1.0,.72,.25,-1.9,0,1.15),cub(-.62,.7,.1,1.2,.1,.95),cub(-.15,.72,.62,2.8,-.9,.8));return rough(join(M),.022,9);
}

export function createLandmarks(E){
  const y0=(x,z)=>E.groundAt(x,z)-.12,wall=(a,b,d,e,t)=>E.dynamicWalls.push([a,b,d,e,t]),paint=std(),all=[];
  const block=(x,z,w,d,h,yaw=0)=>{const q=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)]),y=y0(x,z)+h;q.forEach((a,i)=>wall(...a,...q[(i+1)%4],y));};
  const seat=(X,Z,x,z,a,yaw)=>block(X+x*Math.cos(yaw)+z*Math.sin(yaw),Z-x*Math.sin(yaw)+z*Math.cos(yaw),.85,.25,.7,a+yaw);
  // everything of one monument stands in a group whose +z looks along yaw
  const spot=(x,z,yaw,f)=>{const G=new THREE.Group();G.position.set(x,y0(x,z),z);G.rotation.y=yaw;E.scene.add(G);const add=(g,m,o={})=>{const q=new THREE.Mesh(g,m);q.castShadow=o.cast!==false;q.receiveShadow=true;if(o.at)q.position.set(...o.at);if(o.rx)q.rotation.x=o.rx;G.add(q);return q;};f(add);all.push([G,x,z]);};

  // ---------- Богдан Хмельницький in the little park ----------
  spot(427,12,HM,add=>{
    add(slabs(4.2,true),paint,{cast:false});add(box(2.5,.46,2.5,0,.3,0),stone(0x8f8b80));add(box(1.62,2.3,1.62,0,1.68,0),stone(0x8a8672));add(rough(lumps(1.74,2.3,1.74,5,9,rand(11)).translate(0,.53,0),.012,9),rock(0x34312f));add(box(1.26,.42,1.26,0,3.04,0),stone(0x9a968a));
    add(new THREE.PlaneGeometry(.95,.18),label(512,96,words(['Б. ХМЕЛЬНИЦЬКИЙ'],'#8d8878','#d9d6cc','700 50px Georgia,serif',96)),{at:[0,1.95,1.0]});
    add(hetman().scale(1.62,1.62,1.62).translate(0,3.25,-.05),cast({color:0xbfc0bc,roughness:.9,metalness:0},`{float q=fb(vO*3.),w=fb(vO*vec3(11.,2.4,11.)),t=smoothstep(.55,1.,vNo.y);diffuseColor.rgb*=.7+.45*q;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.2,.18),smoothstep(.56,.8,w)*.5+t*.45);}`,'fb(vO*40.)*.004'));
    const L=[];for(const [x,z,a] of [[-5.4,2.6,Math.PI/2],[5.4,2.6,-Math.PI/2],[-5.4,-2.2,Math.PI/2],[5.4,-2.2,-Math.PI/2]]){bench(L,x,z,a);seat(427,12,x,z,a,HM);}
    L.push(c(cyl(.17,.14,.62,-5.4,.02,4.3,12),0x2a2c2e),c(cyl(.19,.19,.04,-5.4,.62,4.3,12),0x1a1b1c));for(const [w,d,x,z] of [[8.6,.12,0,-4.28],[.12,8.5,-4.28,0],[.12,8.5,4.28,0]])L.push(c(box(w,.14,d,x,.05,z),0x9a958a));add(merge(L),paint);
  });block(427,12,1.3,1.3,3.2,HM);

  // ---------- busts on pillars ----------
  spot(-706,-12,0,add=>{
    add(box(1.5,.2,1.3,0,.1,0),granite(0x5a5c60,.3));add(box(.95,.14,.85,0,.27,0),granite(0x3a3c40));add(new THREE.CylinderGeometry(.47,.53,1.95,4).rotateY(Math.PI/4).scale(1,1,.86).translate(0,1.3,0),granite(0x34363a,.2));
    add(new THREE.PlaneGeometry(.56,1.1),label(300,590,words(['БЕЛА','БАРТОК','','BARTÓK','BÉLA','1881 – 1945'],'#b9b5a6',null,['600 54px Georgia,serif','600 54px Georgia,serif','10px serif','600 54px Georgia,serif','600 54px Georgia,serif','italic 38px Georgia,serif'],82,40),{transparent:true}),{at:[0,1.42,.32],rx:-.02});
    add(rough(bust('Business_Male_04',(L,h)=>{for(let i=0;i<26;i++){const a=-1.9+(i%13)/12*3.8,k=i>12?.04:0;L.push(limb([h(Math.sin(a)*.05,.2,-.02-Math.cos(a)*.03),h(Math.sin(a)*.088,.15-k,-.02-Math.cos(a)*.08),h(Math.sin(a)*.088,.09-k,-.025-Math.cos(a)*.085)],[.012,.014,.004],6,8));}}),.002,20).scale(1.25,1.25,1.25).translate(0,2.27,0),bronze(.35));
  });block(-706,-12,.75,.65,2.2);
  spot(-669,-23,0,add=>{
    add(box(1.7,.24,1.7,0,.12,0),stone(0x6a665e));add(box(.92,2.7,.92,0,1.58,0),stone(0xb3ada0));add(rough(lumps(1.12,2.7,1.12,4,14,rand(23),.035,.16).translate(0,.24,0),.006,10),rock(0x4a4644));add(box(1.0,.12,1.0,0,3.0,0),stone(0x7a766e));
    add(new THREE.PlaneGeometry(.62,.5),label(400,320,words(['ЖІГМОНД','ПЕРЕНІ','PERÉNYI','ZSIGMOND'],'#e0d2a8','#33302c','600 54px Georgia,serif',76,8),{metalness:.3}),{at:[0,2.1,.65]});
    add(rough(bust('Male_Adult_13',(L,h)=>{tache(L,h,.055,.008);for(let i=0;i<9;i++)L.push(limb([h((i-4)*.012,.004,.09),h((i-4)*.011,-.035,.094),h((i-4)*.006,-.075,.08)],[.009,.009,.002],6,8));}),.002,20).scale(1.45,1.45,1.45).translate(0,3.05,0),bronze(.55));
  });block(-669,-23,.8,.8,3);
  spot(65,-99,SH,add=>{
    add(box(1.5,.18,1.5,0,.09,0),granite(0x7a7470,.4));add(new THREE.CylinderGeometry(.42,.52,1.75,4).rotateY(Math.PI/4).translate(0,1.05,0),granite(0x8a4a42,.25));add(new THREE.PlaneGeometry(.5,.2),label(400,160,words(['ТАРАС','ШЕВЧЕНКО'],'#e8d8a8',null,'600 62px Georgia,serif',76,4),{transparent:true}),{at:[0,1.3,.345],rx:-.04});
    add(rough(bust('Male_Adult_13',(L,h)=>{tache(L,h,.068,.0125);for(const s of [-1,1])for(let i=0;i<4;i++)L.push(limb([h(s*.058,.035-i*.004,.085),h(s*(.066+i*.003),.004,.072),h(s*.062,-.03,.066)],[.01,.008,.002],6,8));}),.002,20).scale(1.4,1.4,1.4).translate(0,1.92,0),bronze(.3));
  });block(65,-99,.6,.6,2);

  // ---------- Архангел Михаїл before the district council ----------
  spot(176,-98,AN,add=>{
    const n=26,P=[],I=[];for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const x=-7+i*14/n,z=-5+j*7/n,a=Math.abs(x);P.push(x,.02+1.15*Math.exp(a>1.6?-((a-1.6)*(a-1.6))/6.5:0)*Math.min(1,Math.max(0,(2-z)/2.6))*Math.min(1,Math.max(0,(z+5)/2.2)),z);}
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;I.push(a,a+1,b,b,a+1,b+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
    add(g,cast({color:0x6f8a3c,roughness:1,metalness:0},'{float q=fb(vO*3.),w=fb(vO*24.);diffuseColor.rgb*=.6+.35*q+.5*w;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.36,.16),smoothstep(.62,.8,q)*.5);}','fb(vO*30.)*.03'),{cast:false});
    for(const s of [-1,1])add(box(5.9,.3,.14,s*4,.15,2.06),granite(0x3a3a3c,.4));add(box(1.9,.36,.7,0,.18,2.0),stone(0xb8b4a6));add(box(1.75,.2,.6,0,.44,1.8),stone(0xc4c0b2));
    {const Q=[[-.86,.5,1.95],[.86,.5,1.95],[.55,1.95,.55],[-.55,1.95,.55],[-.55,1.95,-.6],[.55,1.95,-.6],[.8,.1,-1],[-.8,.1,-1]],f=[[0,1,2],[0,2,3],[3,2,5],[3,5,4],[1,6,5],[1,5,2],[7,0,3],[7,3,4]],s=new THREE.BufferGeometry();s.setAttribute('position',new THREE.Float32BufferAttribute(f.flat().flatMap(i=>Q[i]),3));s.computeVertexNormals();add(s,granite(0x5f6a74,.12));}
    add(angel().scale(1.32,1.32,1.32).translate(0,1.95,-.02),cast({color:0x6e5c42,roughness:.52,metalness:.62,envMapIntensity:2.2},'{float q=fb(vO*5.);diffuseColor.rgb=mix(diffuseColor.rgb*(.7+.6*fb(vO*18.)),vec3(.22,.27,.21),smoothstep(.55,.8,q)*.55);}','fb(vO*42.)*.004'));
    const F=[c(cyl(.045,.06,9,-1.1,0,-2.6,10),0xd8dadb)];for(const [h,col] of [[.25,0x0a57b8],[-.25,0xffd400]]){const q=new THREE.PlaneGeometry(1.5,.5,14,1).toNonIndexed(),p=q.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.1*Math.sin(p.getX(i)*5+.6)*(p.getX(i)+.75));q.computeVertexNormals();F.push(c(q.translate(-.32,8.4+h,-2.6),col));}add(merge(F),paint);
  });block(176+Math.sin(AN)*.6,-98+Math.cos(AN)*.6,.95,1.5,2,AN);
  {const s=Math.sin(AN),k=Math.cos(AN);for(const [u,v,h,r] of [[-5.6,-1.8,5.2,1.7],[-3.1,-2.8,5.6,1.8],[2.9,-2.9,4.6,1.5],[5.2,-1.6,7.4,2.2],[6.7,-2.4,7.8,2.2],[-7.6,-2.2,4.8,1.6]])E.forest.add(176+u*k+v*s,y0(176,-98),-98-u*s+v*k,h,r,8);}

  // ---------- pink granite stones ----------
  const sill=(add,text)=>{add(boulder(1.15,.85,.9,0).translate(0,.02,0),pink());add(new THREE.CylinderGeometry(.98,.98,.2,40).scale(1,1,.78).translate(0,.93,0),granite(0x4a4a4c,.3));add(new THREE.CylinderGeometry(.99,.99,.15,40,1,true,-.72,1.44).scale(1,1,.79).translate(0,.93,0),label(1024,110,words([text],'#f0d8a0','#7a5636','700 58px Georgia,serif',110),{metalness:.6,roughness:.4}));add(boulder(1.05,1.75,.72,1.3).translate(0,1.0,0),pink());};
  spot(464,16,ST,add=>{sill(add,'ЗА ВЧИНЕНОЄ СЯ ТРЕБА ПОКАЯТИ');add(slabs(5),paint,{cast:false});
    add(new THREE.PlaneGeometry(.9,.42).rotateX(-.95),label(640,300,words(['ПАМНЯТАЙМЕ','жертвы свого файного варошу,','погнаных до нацистськых таборув','','„…за вчиненоє ся треба покаяти”'],'#e8cc94','#5a4630',['700 44px Georgia,serif','32px Georgia,serif'],54,12),{metalness:.5}),{at:[0,.5,.9]});add(box(1.0,.36,.45,0,.18,.86),granite(0x3a3a3c));
    const L=[];for(const a of [.6,1.5,2.4,3.6,4.5,5.4]){const x=Math.sin(a)*5.6,z=Math.cos(a)*5.6;bench(L,x,z,a+Math.PI,0xa9713c);seat(464,16,x,z,a+Math.PI,ST);}add(merge(L),paint);});block(464,16,.95,.75,2.7,ST);
  spot(105,-133,GH,add=>{sill(add,'ЖЕРТВАМ СЕВЛЮСЬКОГО ҐЕТТО · 1944');add(slabs(2),paint,{cast:false});});block(105,-133,.95,.75,2.7,GH);
  spot(87,-51,FO,add=>{add(boulder(1.5,1.35,.8,2.1),rock(0x8a8680));add(box(2.2,.16,1.5,0,.08,0),stone(0x7f7b72));add(new THREE.PlaneGeometry(.95,.62),label(560,366,words(['ВИНОГРАДІВ','з IX сторіччя – слов’янське','поселення, з 1262 року – місто'],'#ead9a8','#2f2b28',['700 62px Georgia,serif','38px Georgia,serif'],92,46),{metalness:.4}),{at:[0,.78,.5],rx:-.07});});block(87,-51,.8,.45,1.3,FO);
  spot(-726,-1206,-Math.PI/2,add=>{add(boulder(1.2,1.5,.7,.7),granite(0x6a3030,.5));add(box(1.9,.18,1.3,0,.09,0),stone(0x8a867c));add(new THREE.PlaneGeometry(.8,.4),label(480,240,words(['ПОЖЕЖНИКАМ'],'#f0d8a0','#2a2220','700 58px Georgia,serif',240),{metalness:.4}),{at:[0,.95,.46],rx:-.06});});block(-726,-1206,.65,.4,1.4,-Math.PI/2);

  // ---------- partisans' plaque on the white wall, two smaller plaques ----------
  // the white house of the partisans' plaque is gone: the relief and the plaque of Анна Рогач stand here on their own walls
  spot(...PART,add=>{add(box(2,3.9,.3,0,1.95,-.16),stone(0xe6e4dc,.86,.2));add(box(2.1,.7,.36,0,.35,-.16),stone(0x6f6c66));
    add(skin((u,v)=>{const a=u*TAU,k=1/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));return V(Math.cos(a)*.52*k*(1+(v>.86?.1*Math.sin(a*2+1)*(v-.86)*7:0)),.95+v*2.6+(v>.85?.1*Math.sin(Math.cos(a)*3):0),.02+Math.max(0,Math.sin(a))*.07);},36,20),bronze(.25));
    const L=[];for(let i=0;i<8;i++){const x=-.24+(i%3)*.23+(i>5?.12:0),y=2.75-Math.floor(i/3)*.34;L.push(ball(.095,x,y,.1,.8,1.15,.75,16),ball(.024,x,y-.005,.175,.7,1.3,.9,8),ball(.06,x,y+.075,.1,1.35,.55,1.1,12),limb([V(x-.05,y+.025,.165),V(x,y+.03,.175),V(x+.05,y+.025,.165)],.008,6,8),limb([V(x-.03,y-.05,.165),V(x+.03,y-.05,.165)],.007,6,5));}
    for(let i=0;i<9;i++)L.push(limb([V(-.5+i*.05,3.5-i*.02,.08),V(-.2+i*.06,3.25+Math.sin(i)*.04,.13),V(.2+i*.03,3.2+i*.02,.12),V(.5,3.3+i*.025,.09)],[.02,.03,.025,.012],8,18));for(let i=0;i<8;i++)L.push(box(.72,.018,.012,0,1.85-i*.09,.095));add(join(L),bronze(.22));
    add(merge([c(cyl(.06,.06,.16,-.2,0,.45,10),0x2a2a2c),c(cyl(.06,.06,.16,.1,0,.5,10),0x8a1f22),c(cyl(.03,.05,.06,-.2,.16,.45,10),0xc9a84a),c(cyl(.03,.05,.06,.1,.16,.5,10),0xc9a84a)]),paint);});
  const plaque=(at,L,w=.7,h=.5)=>spot(...at,add=>{add(box(w,h,.03,0,1.95,.03),granite(0x3a3026));const H=Math.round(560*h/w);add(new THREE.PlaneGeometry(w-.03,h-.03),label(560,H,words(L,'#ecd9a6','#3a3026',['700 40px Georgia,serif','28px Georgia,serif'],(H-20)/L.length,10),{metalness:.4}),{at:[0,1.95,.047]});});
  spot(...ROG,add=>{add(box(1,2.5,.24,0,1.25,-.12),granite(0x4a4a4e,.3));});block(78,-10,1,.25,3.8);block(84,-10,.5,.2,2.4);
  plaque(ROG,['АННА РОГАЧ','На цьому місці стояв корпус Української','Державної Вчительської Семинарії,','в якій у 1938–39 рр. навчалася','українська патріотка, розстріляна','21.02.1942 в Бабиному Яру']);
  plaque(SAB,['САБОВ ЄВМЕНІЙ ІВАНОВИЧ','01.X.1859 — 01.XI.1934','В цьому будинку жив священик,','просвітитель, публіцист, письменник,','відомий русинський діяч']);

  // ---------- the arch with the trident on the green by the square ----------
  spot(195,-44,ARC,add=>{
    const L=[],W=0xe9ebec;for(const o of [-.16,.16]){L.push(c(limb(Array.from({length:21},(_,i)=>{const a=i/20*Math.PI;return V(Math.cos(a)*1.75,2.1+Math.sin(a)*1.35,o);}),.035,8,40),W));for(const s of [-1,1])L.push(c(cyl(.035,.035,2.12,s*1.75,0,o,8),W));}
    for(let i=0;i<=16;i++){const a=i/16*Math.PI;L.push(c(box(.02,.02,.32,Math.cos(a)*1.75,2.1+Math.sin(a)*1.35,0),W));}for(const s of [-1,1])for(let k=0;k<7;k++)L.push(c(box(.02,.02,.32,s*1.75,.25+k*.3,0),W));
    for(const q of [[[0,3.05],[0,2.2]],[[-.34,2.95],[-.34,2.42],[0,2.34],[.34,2.42],[.34,2.95]],[[-.34,2.95],[-.2,2.8],[-.16,2.58],[0,2.2]],[[.34,2.95],[.2,2.8],[.16,2.58],[0,2.2]]])L.push(c(limb(q.map(([x,y])=>V(x,y,0)),.035,8,20),0xf2c62e));add(merge(L),std({roughness:.4,metalness:.4}));});
  for(const s of [-1,1]){const X=195+Math.cos(ARC)*s*1.75,Z=-44-Math.sin(ARC)*s*1.75;wall(X-.1,Z,X+.1,Z,y0(X,Z)+2);}

  // ---------- palace park: bears, the gate, benches of the open-air cinema ----------
  spot(740,97,.5,add=>{add(box(2.3,.5,2.0,0,.25,0),stone(0x6e6b74,.85,.3));add(rough(join([box(1.7,.24,1.45,0,.6,0),ball(.75,.1,.72,0,1,.45,.85,20)]),.03,5),fur());add(bears(),fur());});block(740,97,1.15,1,2.4,.5);
  spot(755,267,CI,add=>{const L=[];for(let r=0;r<(lite?11:16);r++)for(const s of [-1,1]){const z=4+r*1.25,W=7.2;L.push(c(box(W,.055,.3,s*4.5,.44,z),[0x5a3b30,0x4f342b,0x644336][r%3]));for(const k of [-.42,0,.42])L.push(c(box(.1,.4,.24,s*4.5+k*W,.2,z),0x6f6a62));}
    L.push(c(box(11,.5,4,0,.25,-4),0x8a867e),c(box(9.2,5.2,.25,0,3.1,-5.6),0xefeee8),c(box(9.8,.25,.5,0,5.8,-5.6),0x6a6660));for(const s of [-1,1])L.push(c(box(.35,5.8,.5,s*4.8,2.9,-5.6),0x8d8a82));add(merge(L),paint);});
  {const y=y0(726,48),L=[],K=0x1f2123;for(const [x,w,h] of [[722.6,1.1,3.1],[729.6,1.1,3.1],[720,.7,2.1],[732.4,.7,2.1]]){L.push(c(box(w,h,w,x,y+h/2,48),0xe9e6da),c(box(w+.16,.14,w+.16,x,y+h+.05,48),0xc9c5b8),c(box(w+.06,.5,w+.06,x,y+.25,48),0x9a968c));wall(x-w/2,48,x+w/2,48,y+h);}
    for(const [x0,d] of [[723.2,1],[729,-1]])for(let k=0;k<15;k++){const X=j=>x0+j*.085*d,Z=j=>48+j*.162,h=2.3+Math.sin(k/14*Math.PI*.5)*.35;L.push(c(cyl(.014,.014,h,X(k),y+.12,Z(k),6),K));if(k%2)L.push(c(torus(.07,.008,0,0,0,14).rotateZ(Math.PI/2).translate(X(k),y+1.5,Z(k)),K));if(k<14)for(const q of [.2,1.35,1.65,2.3])L.push(c(limb([V(X(k),y+q,Z(k)),V(X(k+1),y+q,Z(k+1))],.015,5,2),K));}
    const m=new THREE.Mesh(merge(L),paint);m.castShadow=m.receiveShadow=true;E.scene.add(m);all.push([m,726,48]);}

  // ---------- the tiny чумак on his sacks at the castle ----------
  spot(1188,-110,2.4,add=>{add(rough(cyl(.3,.33,.85,0,0,0,20),.01,8),stone(0x9a9890));const S=[];
    for(const [y,a,k] of [[.9,0,1],[1.0,.5,.86]])S.push(skin((u,v)=>{const q=u*TAU,z=Math.pow(Math.sin(v*Math.PI),.35),e=Math.pow(Math.max(Math.abs(Math.cos(q)),Math.abs(Math.sin(q))),-.7);return V((v-.5)*.5*k,y+Math.sin(q)*.05*z*e,Math.cos(q)*.145*k*z*e).applyAxisAngle(V(0,1,0),a);},26,16));add(rough(join(S),.004,22),bronze(.6));
    add(figure({model:'Male_Adult_05',hat:1},{bob:-.46,lean:.12,nod:.05,armR:[.75,.1,.75],armL:[.8,.1,.7],legR:[1.35,1.0,.1],legL:[1.5,1.3,.14]}).scale(.25,.25,.25).translate(0,.955,0),bronze(.55));});block(1188,-110,.3,.3,1);

  // ---------- a red penny-farthing and a green little bicycle by «Промінь» ----------
  spot(...BIC,add=>{
    const L=[],R=0xc8202c,G=0x2a9a72,wheel=(x,y,r,col,z=0)=>{L.push(c(new THREE.TorusGeometry(r,.018,8,40).translate(x,y,z),col),c(cyl(.03,.03,.1,0,-.05,0,10).rotateX(Math.PI/2).translate(x,y,z),col));for(let i=0;i<10;i++){const a=i/10*TAU;L.push(c(limb([V(x,y,z),V(x+Math.cos(a)*r,y+Math.sin(a)*r,z)],.005,4,2),col));}},tb=(P,r,col)=>L.push(c(limb(P.map(q=>V(...q)),r,7,18),col));
    wheel(0,.85,.8,R);wheel(1.15,.3,.26,R);tb([[0,.85,.07],[-.03,1.75,.07],[-.03,1.85,0]],.018,R);tb([[-.03,1.78,0],[.35,1.75,0],[.85,1.2,0],[1.15,.3,0]],.022,R);tb([[-.05,1.85,-.3],[-.12,1.9,0],[-.05,1.85,.3]],.015,R);L.push(c(ball(.12,.28,1.86,0,1.5,.35,.8),R));tb([[0,.85,.05],[.05,.7,.16]],.012,R);
    wheel(-1.6,.42,.4,G,.6);wheel(-.75,.22,.2,G,.6);tb([[-1.6,.42,.66],[-1.62,.95,.62],[-1.62,1.0,.6]],.014,G);tb([[-1.62,.95,.6],[-1.3,.92,.6],[-.95,.6,.6],[-.75,.22,.6]],.016,G);tb([[-1.62,1.0,.4],[-1.68,1.03,.6],[-1.62,1.0,.8]],.012,G);L.push(c(ball(.08,-1.35,.99,.6,1.5,.35,.8),G));
    for(let i=0;i<9;i++)tb([[2+i*.4,.02,0],[2+i*.4,.75,0],[2.2+i*.4,.75,0],[2.2+i*.4,.02,0]],.014,0xc9ced0);add(merge(L),std({roughness:.4,metalness:.3}));});block(BIC[0],BIC[1],1.7,.3,1.5,BIC[2]);

  // ---------- «Кадуби»: concrete tubs with flowers along вулиця Комунальна ----------
  {const L=[],r=rand(3),FL=[0xd9345a,0xf4d35e,0xf6f2ea,0xb05ac8,0xe8702a];for(const [x,z] of [[-733,-1307],[-733,-1332],[-735,-1354],[-715,-1372],[-671,-1375],[-639,-1377],[-551,-1383],[-524,-1384],[-506,-1385],[-483,-1387],[-441,-1390]]){const y=y0(x,z);
    L.push(c(lathe([[0,0],[.42,0],[.52,.18],[.55,.42],[.5,.68],[.47,.7],[.42,.6],[0,.58]],22).translate(x,y,z),0xb0aca2));for(const h of [.16,.52])L.push(c(torus(h<.3?.525:.545,.022,x,y+h,z,26),0x7a6a58));
    for(let i=0;i<30;i++){const a=i*2.4,q=.42*Math.sqrt(i/30);L.push(c(ball(.07,x+Math.cos(a)*q,y+.68+r()*.1,z+Math.sin(a)*q,1,.8,1,6),i%3?[0x4f7a34,0x5f8f3c][i%2]:FL[Math.floor(r()*5)]));}ringWall(E,x,z,.55,.8,6);}
   const m=new THREE.Mesh(merge(L),paint);m.castShadow=m.receiveShadow=true;E.scene.add(m);all.push([m,-600,-1360,500]);}
  return {update(cam){for(const [G,x,z,R=lite?170:280] of all){const v=Math.hypot(cam.x-x,cam.z-z)<R;if(G.visible!==v)G.visible=v;}}};
}
