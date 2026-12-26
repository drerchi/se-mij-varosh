// Surfaces and mesh builder for soborna.js. Everything is drawn here: plaster, wavy slate, clay tiles, profile sheet, stone, chain link, lace curtains, leaves.
import * as THREE from 'three';
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
export const mix=(a,b,t)=>a+(b-a)*t,hx=c=>typeof c==='number'?c:parseInt(c,16);
const st=(a,b,x)=>{let t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t);};
// ---------- noise that tiles
const cells=new Map(),lat=(per,seed)=>{const k=per+seed*4096;let a=cells.get(k);if(!a){const r=rng(seed*977+per);a=Float32Array.from({length:per*per},r);cells.set(k,a);}return a;};
const vn=(x,y,per,seed)=>{const a=lat(per,seed);x*=per;y*=per;const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),i0=(i%per+per)%per,j0=((j%per+per)%per)*per,i1=(i0+1)%per,j1=(((j+1)%per+per)%per)*per;return mix(mix(a[j0+i0],a[j0+i1],u),mix(a[j1+i0],a[j1+i1],u),v);};
const fb=(x,y,per,s)=>vn(x,y,per,s)*.5+vn(x,y,per*2,s+1)*.3+vn(x,y,per*4,s+2)*.2;
function voronoi(x,y,n,seed){x*=n;y*=n;const i=Math.floor(x),j=Math.floor(y),A=lat(n,seed),B=lat(n,seed+5);let a=9,b=9,id=0;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const k=((j+q+n)%n)*n+(i+p+n)%n,d=Math.hypot(i+p+.15+.7*A[k]-x,j+q+.15+.7*B[k]-y);if(d<a){b=a;a=d;id=k;}else if(d<b)b=d;}return [b-a,A[id],B[id]];}
export const SURF={ // [metres across, metres up, relief, roughness, f(x,y in 0..1) -> r,g,b,height, small]
  plaster:[2.4,2.4,.95,.93,(x,y)=>{const g=vn(x,y,128,1),m=fb(x,y,6,3),c=vn(x,y,64,9),k=.84+.1*g+.1*(m-.5)+.06*(c-.5);return [k,k*.995,k*.985,g*.55+c*.45];}],
  slate:[2.24,3.3,6,.95,(x,y)=>{const w=.5+.5*Math.cos(x*16*2*Math.PI),r=y*2,j=Math.floor(r),f=r-j,sx=x*2+(j%2)*.5,lap=st(.045,0,f),edge=st(.012,0,sx%1),d=fb(x,y,8,21),str=vn(x,y,32,25),l=st(.62,.8,vn(x,y,32,33))*st(.4,.7,fb(x,y,5,31)),k=(.74+.22*w)*(.76+.42*d)*(.84+.28*str)*(1-.5*lap)*(1-.35*edge)*(1+.1*(lat(2,40)[(j%2)*2+(Math.floor(sx)&1)]-.5));return [k*(1.03-.1*l),k*(.98-.03*l),k*(.92-.22*l),w*.55+(1-f)*.12+.12*vn(x,y,128,5)];}],
  clay:[2.1,2.31,5,.9,(x,y)=>{const r=y*7,j=Math.floor(r),f=r-j,c=x*10+(j%2)*.5,i=Math.floor(c),u=c-i,q=lat(16,50)[(j%7)*16+(i%10)],q2=lat(16,53)[(j%7)*16+(i%10)],lip=st(.1,0,f),gap=st(.05,0,Math.min(u,1-u)),wv=.5+.5*Math.sin(u*Math.PI*2),k=(.8+.2*q)*(1-.62*lip)*(1-.38*gap)*(.86+.2*wv)*(.86+.24*fb(x,y,10,55)),b=st(.84,.93,q2)*.35;return [k*(1.04-b),k*(1-b*.7),k*(.96-b*.5),(1-f)*.6+wv*.3-gap*.4+.08*vn(x,y,128,7)];}],
  mtile:[2.2,2.1,4,.42,(x,y)=>{const f=(y*6)%1,w=.5+.5*Math.cos(x*24*Math.PI),lip=st(.12,0,f),k=(.78+.22*w)*(1-.38*lip)*(.94+.1*fb(x,y,6,61));return [k,k,k,w*.6+(1-f)*.45];},1],
  rust:[2.4,2.4,2.5,.8,(x,y)=>{const n=fb(x,y,7,71),s=vn(x,y,32,73),r=st(.42,.62,n*.7+s*.3),fx=(x*4)%1,seam=st(.03,0,Math.min(fx,1-fx)),k=(.78+.3*n)*(1-.35*seam)*(1-.3*st(.02,0,y));return [k*mix(.98,1.25,r),k*mix(1,.92,r),k*mix(1,.74,r),seam*.9+n*.2];}],
  stone:[2,2,7,.9,(x,y)=>{const [d,a,b]=voronoi(x+.02*vn(x,y,16,82),y+.02*vn(x,y,16,83),7,81),m=st(.1,.03,d),k=(.62+.42*a)*(.82+.3*fb(x,y,20,84));return m>.5?[.8+.1*vn(x,y,64,86),.78,.74,0]:[k*(1+.1*b),k,k*(1-.1*b),.45+.4*st(.1,.3,d)+.2*vn(x,y,48,87)];}],
  brick:[1,1,4,.92,(x,y)=>{const r=y*13,j=Math.floor(r),f=r-j,c=x*4+(j%2)*.5,i=Math.floor(c),u=c-i,q=lat(16,90)[(j%13)*16+(i%4)],m=Math.max(st(.1,.05,Math.min(f,1-f)),st(.03,.015,Math.min(u,1-u))),k=m>.5?.62:(.76+.26*q)*(.88+.2*vn(x,y,64,92));return [k,k*.985,k*.96,m>.5?0:.8+.2*vn(x,y,96,93)];}],
  block:[2.4,2.6,2.5,.95,(x,y)=>{const r=y*13,j=Math.floor(r),f=r-j,c=x*4+(j%2)*.5,i=Math.floor(c),u=c-i,q=lat(16,190)[(j%13)*16+(i%4)],m=Math.max(st(.09,.04,Math.min(f,1-f)),st(.035,.015,Math.min(u,1-u)))*(.5+.5*lat(16,192)[(j%13)*16+(i%4)]),k=(.86+.12*q)*(1-.3*m)*(.92+.12*vn(x,y,64,194));return [k,k*.985,k*.95,1-m];}],
  corr:[1.2,1.2,6,.45,(x,y)=>{const u=(x*8)%1,w=st(.1,.22,u)*st(.72,.6,u),e=st(.06,0,Math.abs(u-.16))+st(.06,0,Math.abs(u-.66)),k=(.8+.2*w-.2*e)*(.95+.08*fb(x,y,4,95));return [k,k,k,w];},1],
  metal:[1.6,1.6,1.2,.5,(x,y)=>{const k=.86+.16*fb(x,y,5,97)+.06*vn(x,y,40,98);return [k,k,k,k];},1],
  wood:[1,1,3,.8,(x,y)=>{const u=x*8,i=Math.floor(u),f=u-i,g=(vn(x,y*.0+.3,64,101)+vn(x,y,64,102))/2,s=st(.05,0,Math.min(f,1-f)),k=(.72+.2*lat(8,103)[i%8]+.2*g)*(1-.5*s);return [k,k*.98,k*.95,g*.4+1-s];},1],
  pave:[2,2,5,.95,(x,y)=>{const r=y*10,j=Math.floor(r),f=r-j,c=x*10+(j%2)*.5,i=Math.floor(c),u=c-i,q=lat(16,110)[(j%10)*16+(i%10)],m=Math.min(f,1-f,u,1-u),g=st(.12,.04,m)>.5,k=g?.42:(.66+.3*q)*(.85+.25*vn(x,y,64,112));return [k,k*(g?1.02:.98),k*.94,st(.02,.3,m)];},1],
  concrete:[3,3,1.6,.95,(x,y)=>{const n=fb(x,y,6,120),g=vn(x,y,128,122),s=st(.008,0,Math.min((x*2)%1,(y*2)%1)),k=(.76+.18*n+.1*g)*(1-.5*s);return [k,k*.99,k*.96,g*.4+n*.4-s];},1],
};
export function surface(name,n,relief){
  const [,,amp,,f,small]=SURF[name];if(small)n=Math.min(n,256);const a=new Uint8ClampedArray(n*n*4),H=new Float32Array(n*n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=f((i+.5)/n,1-(j+.5)/n),k=(j*n+i)*4;a[k]=q[0]*255;a[k+1]=q[1]*255;a[k+2]=q[2]*255;a[k+3]=255;H[j*n+i]=q[3];}
  const T=(b,srgb)=>{const c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').putImageData(new ImageData(b,n,n),0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;},o={map:T(a,true)};
  if(relief){const b=new Uint8ClampedArray(n*n*4),s=amp*n/512;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(H[j*n+(i+1)%n]-H[j*n+(i+n-1)%n])*s,y=(H[((j+n-1)%n)*n+i]-H[((j+1)%n)*n+i])*s,l=1/Math.hypot(x,y,1),k=(j*n+i)*4;b[k]=127.5-x*l*127.5;b[k+1]=127.5-y*l*127.5;b[k+2]=127.5+l*127.5;b[k+3]=255;}o.normalMap=T(b);}
  return o;
}
const canvas=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
export const linkTex=()=>canvas(128,128,(g,n)=>{g.lineWidth=5;for(const [c,o] of [['#8a8a8a',1.5],['#ffffff',0]]){g.strokeStyle=c;for(let k=-5;k<5;k++){g.beginPath();g.moveTo(k*32-8+o,-8);g.lineTo(k*32+n+8+o,n+8);g.moveTo(k*32+n+8+o,-8);g.lineTo(k*32-8+o,n+8);g.stroke();}}},true);
// four rooms behind the glass: tulle, blinds, lace with flower pots, dark with drapes
export const roomTex=()=>canvas(1024,256,g=>{const r=rng(5);
  const base=(x,a,b)=>{const q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(x,0,256,256);};
  base(0,'#39434a','#1b2023');for(let i=0;i<64;i++){const v=.5+.5*Math.sin(i*1.1+Math.sin(i*.37)*2);g.fillStyle=`rgba(${190+v*50|0},${196+v*46|0},${196+v*42|0},${.55+v*.3})`;g.fillRect(i*4,0,4,256-(i%16)*.8);}g.strokeStyle='rgba(255,255,255,.35)';for(let y=200;y<250;y+=12)for(let x=6;x<256;x+=16){g.beginPath();g.arc(x,y,5,0,7);g.stroke();}
  base(256,'#30383c','#14181a');for(let y=0;y<256;y+=9){g.fillStyle=`rgb(${176+y%27},${180+y%27},${178+y%18})`;g.fillRect(256,y,256,5.5);g.fillStyle='rgba(60,66,70,.8)';g.fillRect(256,y+5.5,256,1);}
  base(512,'#2c3539','#121618');g.save();g.beginPath();g.rect(512,0,256,256);g.clip();for(let i=0;i<64;i++){const v=.5+.5*Math.sin(i*.9);g.fillStyle=`rgba(${205+v*40|0},${206+v*38|0},${198+v*36|0},${.4+v*.35})`;g.fillRect(512+i*4,0,4,196-34*Math.sin(i/63*Math.PI));g.globalAlpha=.4;g.fillRect(512+i*4,150,4,106);g.globalAlpha=1;}
  for(let k=0;k<4;k++){const x=545+k*62;g.fillStyle='#8a4a30';g.fillRect(x-11,232,22,24);for(let i=0;i<26;i++){g.fillStyle=['#3f6a34','#56803e','#2f5428'][i%3];g.beginPath();g.ellipse(x+(r()-.5)*42,214+(r()-.5)*36,8,4,r()*3,0,7);g.fill();}for(let i=0;i<9;i++){g.fillStyle=k%2?'#d8405a':'#f0dce2';g.beginPath();g.arc(x+(r()-.5)*36,206+(r()-.5)*28,3.6,0,7);g.fill();}}g.restore();
  base(768,'#262d31','#101315');for(const s of [0,1])for(let i=0;i<16;i++){const v=.5+.5*Math.sin(i*1.3);g.fillStyle=`rgba(${150+v*50|0},${120+v*44|0},${86+v*36|0},.95)`;g.fillRect(768+(s?192+i*4:i*4),0,4,256);}for(let i=16;i<48;i++){const v=.5+.5*Math.sin(i*1.7);g.fillStyle=`rgba(200,206,206,${.12+v*.2})`;g.fillRect(768+i*4,0,4,256);}
  for(let k=0;k<4;k++){const q=g.createLinearGradient(k*256,0,k*256+200,256);q.addColorStop(0,'rgba(170,196,214,.34)');q.addColorStop(.42,'rgba(150,178,196,.12)');q.addColorStop(.44,'rgba(150,178,196,0)');g.fillStyle=q;g.fillRect(k*256,0,256,256);}});
// forged panel: a pair of lyres and rings
export const forgeTex=()=>canvas(256,256,g=>{g.lineCap='round';for(const [c,w,o] of [['#6a6a6a',11,1.5],['#ffffff',8,0]]){g.strokeStyle=c;g.lineWidth=w;const S=(cx,cy,r,a,d)=>{g.beginPath();for(let i=0;i<=40;i++){const t=i/40,q=a+d*t*7.5,R=r*(1-t*.82),x=cx+Math.cos(q)*R+o,y=cy+Math.sin(q)*R+o;i?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();};for(const s of [-1,1]){S(128+s*46,70,36,s>0?Math.PI:0,s);S(128+s*46,186,36,s>0?Math.PI:0,-s);S(128+s*24,128,20,Math.PI/2,-s);g.beginPath();g.moveTo(128+s*10,70);g.quadraticCurveTo(128+s*44,128,128+s*10,186);g.stroke();}g.beginPath();g.moveTo(128+o,20);g.lineTo(128+o,236);g.stroke();g.beginPath();g.arc(128+o,128,13,0,7);g.stroke();}});
// leaves, 4 x 2: vine, vine with grapes, shrub, red roses | pink roses, mixed bed, hosta, iris
export const LEAF={vine:0,grape:1,shrub:2,red:3,pink:4,mix:5,hosta:6,iris:7};
export const leafTex=()=>canvas(1024,512,g=>{const r=rng(31);
  const leaf=(x,y,s,a,h,l,lobes)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();if(lobes)for(let i=0;i<=30;i++){const t=i/30*Math.PI*2,R=s*(.68+.32*Math.abs(Math.cos(t*2.5)))*(1-.35*st(.55,0,Math.abs(t-Math.PI)));i?g.lineTo(Math.cos(t)*R,Math.sin(t)*R):g.moveTo(R,0);}else g.ellipse(0,0,s,s*.48,0,0,7);const q=g.createLinearGradient(-s,-s,s,s);q.addColorStop(0,`hsl(${h-8},32%,${l+13}%)`);q.addColorStop(1,`hsl(${h},36%,${l-3}%)`);g.fillStyle=q;g.fill();g.strokeStyle=`hsla(${h-12},45%,${l+20}%,.6)`;g.lineWidth=1.4;g.beginPath();for(const b of lobes?[-1,-.5,0,.5,1]:[0]){g.moveTo(-s*.5,0);g.lineTo(-s*.5+Math.cos(b)*s*1.2,Math.sin(b)*s*.95);}g.stroke();g.restore();};
  const cell=(k,f)=>{g.save();const x=k%4*256,y=(k>>2)*256;g.beginPath();g.rect(x+3,y+3,250,250);g.clip();f(x+128,y+128);g.restore();},disc=R=>{const a=r()*7,d=Math.sqrt(r())*R;return [Math.cos(a)*d,Math.sin(a)*d];};
  cell(0,(x,y)=>{for(let i=0;i<78;i++){const [a,b]=disc(104);leaf(x+a,y+b,15+r()*9,r()*7,82+r()*22,24+i*.26+r()*8,1);}});
  cell(1,(x,y)=>{for(let i=0;i<56;i++){const [a,b]=disc(98);leaf(x+a,y+b*.72-24,15+r()*9,r()*7,80+r()*22,24+i*.3+r()*8,1);}for(const [u,v,c] of [[-42,30,275],[34,46,95]])for(let i=0;i<46;i++){const t=i/46,w=(1-t)*24,X=x+u+(r()-.5)*2*w,Y=y+v+t*64;g.fillStyle=`hsl(${c+r()*14},${c>200?36:46}%,${c>200?20+r()*16:46+r()*14}%)`;g.beginPath();g.arc(X,Y,6.4,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(X-1,Y-2,1.5,0,7);g.fill();}});
  const bush=(x,y,n,h)=>{for(let i=0;i<n;i++){const [a,b]=disc(112);leaf(x+a,y+b,9+r()*8,r()*7,h+r()*22,20+i/n*20+r()*8,0);}};
  cell(2,(x,y)=>bush(x,y,260,92));
  const rose=(x,y,s,h,l)=>{for(let i=5;i>0;i--){g.fillStyle=`hsl(${h+r()*8},72%,${l+(5-i)*3-(i===5?9:0)}%)`;g.beginPath();g.arc(x+(r()-.5)*s*.3,y+(r()-.5)*s*.3,s*i/5,0,7);g.fill();}};
  cell(3,(x,y)=>{bush(x,y,210,100);for(let i=0;i<34;i++){const [a,b]=disc(104);rose(x+a,y+b,7+r()*5,346,36);}});cell(4,(x,y)=>{bush(x,y,210,100);for(let i=0;i<30;i++){const [a,b]=disc(104);rose(x+a,y+b,7+r()*5,i%5?338:350,i%5?72:88);}});
  cell(5,(x,y)=>{for(let i=0;i<190;i++)leaf(x+(r()-.5)*230,y+60+(r()-.2)*66,8+r()*8,r()*7,88+r()*26,22+r()*20,0);for(let i=0;i<70;i++){const h=[348,28,46,285,320,0][i%6];g.fillStyle=`hsl(${h},${i%6===5?0:78}%,${i%6===5?92:56}%)`;const u=x+(r()-.5)*226,v=y+34+r()*74;for(let k=0;k<5;k++){g.beginPath();g.arc(u+Math.cos(k*1.257)*4,v+Math.sin(k*1.257)*4,3.6,0,7);g.fill();}g.fillStyle='#e8c040';g.beginPath();g.arc(u,v,2.4,0,7);g.fill();}});
  cell(6,(x,y)=>{for(let i=0;i<46;i++){const a=-Math.PI/2+(r()-.5)*2.7;leaf(x+Math.cos(a)*70*r(),y+96+Math.sin(a)*90*r(),34+r()*16,a,96+r()*18,28+r()*20,0);}});
  cell(7,(x,y)=>{for(let i=0;i<60;i++){const u=x+(r()-.5)*150,b=(r()-.5)*90;g.strokeStyle=`hsl(${90+r()*22},42%,${26+r()*22}%)`;g.lineWidth=6;g.beginPath();g.moveTo(u,y+126);g.quadraticCurveTo(u+b*.2,y+20,u+b,y-90+r()*90);g.stroke();}for(let i=0;i<9;i++){const u=x+(r()-.5)*190,v=y-60+r()*60;g.fillStyle=i%3?'#e88a2a':'#e8d040';for(let k=0;k<6;k++){g.beginPath();g.ellipse(u+Math.cos(k)*8,v+Math.sin(k)*8,9,4,k,0,7);g.fill();}}});
});
// ---------- mesh builder: one bucket per surface; points are given in a frame (origin, x axis, z axis)
const K=new THREE.Color(),sub=(a,d)=>[a[0]-d[0],a[1]-d[1],a[2]-d[2]],cr=(a,d)=>[a[1]*d[2]-a[2]*d[1],a[2]*d[0]-a[0]*d[2],a[0]*d[1]-a[1]*d[0]],nr=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},dt=(a,d)=>a[0]*d[0]+a[1]*d[1]+a[2]*d[2];
export const shadeHex=(c,k)=>K.set(hx(c)).multiplyScalar(k).getHex();
export class Bin{
  constructor(){this.b={};this.set([0,0,0],[1,0,0],[0,0,1]);}
  set(o,U,O){this.o=o;this.U=U;this.O=O;this.flip=U[0]*O[2]-U[2]*O[0]<0;return this;}
  pt(p){const {o,U,O}=this;return [o[0]+U[0]*p[0]+O[0]*p[2],o[1]+p[1],o[2]+U[2]*p[0]+O[2]*p[2]];}
  // polygon, counter-clockwise from its front. shade(p) darkens corners, uv gives explicit coordinates, along the direction of the pattern
  poly(k,P,c,{uv,shade,along}={}){
    const b=this.b[k]??={P:[],N:[],T:[],C:[],I:[]};let n=[0,0,0];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];n[0]+=(p[1]-q[1])*(p[2]+q[2]);n[1]+=(p[2]-q[2])*(p[0]+q[0]);n[2]+=(p[0]-q[0])*(p[1]+q[1]);}n=nr(n);
    const a=along||nr(sub(P[1],P[0])),v=cr(n,a),s=SURF[k]||[1,1],{U,O}=this,i0=b.P.length/3;K.set(hx(c));const r=K.r,g=K.g,l=K.b;
    for(let i=0;i<P.length;i++){const p=P[i],w=this.pt(p),m=shade?shade(p):1;b.P.push(w[0],w[1],w[2]);b.N.push(U[0]*n[0]+O[0]*n[2],n[1],U[2]*n[0]+O[2]*n[2]);uv?b.T.push(uv[i][0],uv[i][1]):b.T.push(dt(p,a)/s[0],dt(p,v)/s[1]);b.C.push(r*m,g*m,l*m);}
    for(let i=1;i<P.length-1;i++)this.flip?b.I.push(i0,i0+i+1,i0+i):b.I.push(i0,i0+i,i0+i+1);
  }
  // box between two corners; F: which faces are drawn (front back left right top down)
  box(k,x0,y0,z0,x1,y1,z1,c,F='fblrt',o){const q=(f,...p)=>F.includes(f)&&this.poly(k,p,c,o);q('f',[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]);q('b',[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]);q('l',[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]);q('r',[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]);q('t',[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]);q('d',[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]);}
  rod(p,q,r,c,n=6,k='metal'){const d=sub(q,p),l=Math.hypot(...d);if(l<1e-4)return;const D=nr(d),A=nr(cr(Math.abs(D[1])>.9?[1,0,0]:[0,1,0],D)),B=cr(D,A),R=(o,i)=>{const a=i/n*Math.PI*2,x=Math.cos(a)*r,y=Math.sin(a)*r;return [o[0]+A[0]*x+B[0]*y,o[1]+A[1]*x+B[1]*y,o[2]+A[2]*x+B[2]*y];};for(let i=0;i<n;i++)this.poly(k,[R(p,i),R(p,i+1),R(q,i+1),R(q,i)],c);}
  tri(){let n=0;for(const k in this.b)n+=this.b[k].I.length/3;return n;}
}
// Colours are stored as square roots in 8 bits; the shader squares them again.
const undo=m=>{if(m.userData.sq)return;m.userData.sq=1;m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nvColor*=vColor;');};m.customProgramCacheKey=()=>'sq';};
export const KINDS=[...Object.keys(SURF),'white','shiny','glass','link','forge','leaf'];
export function materials(E,lite){
  const res=lite?256:512,mats={};
  return k=>{if(mats[k])return mats[k];const base={vertexColors:true,envMap:E.envTex,envMapIntensity:.5,side:THREE.DoubleSide},M=o=>new THREE.MeshStandardMaterial({...base,...o});
    const m=SURF[k]?M({...surface(k,res,!lite),roughness:SURF[k][3]}):k==='white'?M({roughness:.35}):k==='shiny'?M({...surface('metal',256,!lite),roughness:.28,metalness:.75,envMapIntensity:1}):k==='glass'?M({map:roomTex(),roughness:.09,envMapIntensity:.75}):k==='link'?M({map:linkTex(),transparent:true,opacity:.8,depthWrite:false,roughness:.6}):k==='forge'?M({map:forgeTex(),alphaTest:.4,roughness:.5}):M({map:leafTex(),alphaTest:.42,roughness:.75,envMapIntensity:.25});
    if(SURF[k])m.color.setScalar(k==='plaster'?1.08:1.25);else if(k==='leaf')m.color.setScalar(1.15);undo(m);return mats[k]=m;};
}
const SHADOW=new Set(['plaster','slate','clay','mtile','rust','corr','leaf','stone','brick','block']);
export function toMeshes(bin,mat,G){
  for(const k in bin.b){const b=bin.b[k],n=b.P.length/3;if(!b.I.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(b.P),3));g.setAttribute('normal',new THREE.BufferAttribute(Int8Array.from(b.N,v=>Math.round(v*127)),3,true));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(b.T),2));g.setAttribute('color',new THREE.BufferAttribute(Uint8Array.from(b.C,v=>Math.min(255,Math.sqrt(v)*255)),3,true));g.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(b.I):new Uint16Array(b.I),1));g.computeBoundingSphere();const m=new THREE.Mesh(g,mat(k));m.castShadow=SHADOW.has(k);m.receiveShadow=true;m.matrixAutoUpdate=false;G.add(m);}
  return G;
}
