// вулиця Соборності, house by house: each of the 55 street houses with its own windows, roof, fence, gate, arbour and garden.
// The list is soborna.json (citytools/soborna.py, after street panoramas); surfaces and the mesh builder are in soborna-kit.js.
import * as THREE from 'three';
import {rng,mix,hx,Bin,LEAF,KINDS,materials,toMeshes,shadeHex} from './soborna-kit.js?v=f2e68338';
import {yard36} from './yard.js?v=f2e68338';
const clamp=(v,l)=>v<0?0:v>l?l:v,GATE=/^([dw])(corr|iron|bars|mesh|sheet)$/;
const BASE={conc:['concrete',0xa39e92,.38],stone:['stone',0x8a7f74,.5],pink:['stone',0xd0a0a4,.46],brick:['brick',0xb06a50,.45],block:['brick',0x9a9b9c,.45],blue:['concrete',0xa9c4d0,.4],brickstone:['stone',0xb09a88,.3]};
export function createSoborna(E,data){
  const lite=E.lite,mat=materials(E,lite),R=rng(77),blocks=[];
  // ---------- parts of a house, in its own frame: x to the right as seen from outside, y up, z outwards; the wall is z=0. B: always drawn, D: close by only
  // wall from p to q (left to right from outside) with holes; darker by the ground and under the eaves
  function wall(B,k,c,p,q,y0,y1,holes=[]){
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.05)return;const dx=(q[0]-p[0])/l,dz=(q[1]-p[1])/l,at=(t,y)=>[p[0]+dx*t,y,p[1]+dz*t],along=[dx,0,dz],shade=v=>v[1]<.12?.72:v[1]<.63?.9:v[1]>y1-.05?.88:1;
    const xs=[...new Set([0,l,...holes.flatMap(h=>[clamp(h.x0,l),clamp(h.x1,l)])])].sort((a,b)=>a-b),cuts=[.1,.62,y1-.35].filter(v=>v>y0&&v<y1);
    for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1];if(b-a<.004)continue;let y=y0;
      const run=(u,v)=>{if(v-u<.004)return;const ys=[u,...cuts.filter(t=>t>u+.01&&t<v-.01),v];for(let j=0;j<ys.length-1;j++)B.poly(k,[at(a,ys[j]),at(b,ys[j]),at(b,ys[j+1]),at(a,ys[j+1])],c,{shade,along});};
      for(const h of holes.filter(h=>h.x0<b-.002&&h.x1>a+.002).sort((u,v)=>u.y0-v.y0)){run(y,h.y0);y=h.y1;}run(y,y1);}
  }
  // frame standing on a wall p -> q for both bins, moved out by dz
  function on(B,D,p,q,f,dz=0){const {o,U,O}=B,l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l],w=(a,b)=>[U[0]*a+O[0]*b,0,U[2]*a+O[2]*b],P=B.pt([p[0]-d[1]*dz,0,p[1]+d[0]*dz]),nU=w(d[0],d[1]),nO=w(-d[1],d[0]);for(const m of [B,D])m.set(P,nU,nO);f(l);for(const m of [B,D])m.set(o,U,O);}
  const reveal=(B,a,b,y,t,z,c,floor=1)=>{B.poly('plaster',[[a,y,0],[a,y,z],[a,t,z],[a,t,0]],c,{shade:()=>.8});B.poly('plaster',[[b,y,z],[b,y,0],[b,t,0],[b,t,z]],c,{shade:()=>.8});B.poly('plaster',[[a,t,z],[b,t,z],[b,t,0],[a,t,0]],c,{shade:()=>.6});if(floor)B.poly('plaster',[[a,y,0],[b,y,0],[b,y,z],[a,y,z]],c);};
  const quoin=(B,x,y0,y1,s,c)=>{let i=0;for(let y=y0;y<y1-.05;y+=.2,i++){const w=i%2?.2:.31;B.box('stone',s>0?x:x-w,y,0,s>0?x+w:x,Math.min(y+.185,y1),.03,c,'flrt');}};
  function windowAt(B,D,e,wc,o={}){
    const {u,y,w,h,n=2,f='f2f2ee'}=e,a=u-w/2,b=u+w/2,t=y+h,z=-.13,F=hx(f),wood=F!==0xf2f2ee,s=.065;reveal(B,a,b,y,t,z,e.t||wc);
    const cell=e.c??Math.floor(R()*4),m=.004;B.poly('glass',[[a,y,z+.012],[b,y,z+.012],[b,t,z+.012],[a,t,z+.012]],0xffffff,{uv:[[cell/4+m,0],[(cell+1)/4-m,0],[(cell+1)/4-m,1],[cell/4+m,1]]});
    const fr=(x0,y0,x1,y1,d=.06)=>B.box('white',x0,y0,z,x1,y1,z+d,F,'flrtd');fr(a,y,a+s,t);fr(b-s,y,b,t);fr(a+s,y,b-s,y+s);fr(a+s,t-s,b-s,t);
    const W=w-2*s;for(let i=1;i<n;i++){const x=a+s+W*i/n;fr(x-.05,y+s,x+.05,t-s,.055);}
    for(let i=0;i<n;i++){const x0=a+s+W*i/n+(i?.05:0),x1=a+s+W*(i+1)/n-(i<n-1?.05:0);
      if(i%2===0){fr(x0,y+s,x0+.045,t-s,.075);fr(x1-.045,y+s,x1,t-s,.075);fr(x0+.045,y+s,x1-.045,y+s+.045,.075);fr(x0+.045,t-s-.045,x1-.045,t-s,.075);D.box('white',x1-.03,y+h*.48,z+.075,x1-.012,y+h*.48+.12,z+.1,wood?0x8a8a86:0xe8e8e4);}
      if(wood&&h>1.1)fr(x0,y+h*.7,x1,y+h*.7+.05,.06);}
    B.box('metal',a-.07,y-.045,z,b+.07,y,.09,o.sill||0xdadcd8,'flrtd');
    if(e.sh){ // roller shutter: box, slats, guides
      const c=t-h*e.sh,k=Math.min(n,2),q=(b-a)/k;B.box('white',a+.01,t-.17,z+.05,b-.01,t,.025,0xf0f0ec,'flrd');
      for(let i=0;i<k;i++){const y0=i&&e.sh<.9?Math.min(t-.2,c+h*.18):c,x0=a+q*i,x1=x0+q;B.poly('corr',[[x0+.03,y0,-.03],[x1-.03,y0,-.03],[x1-.03,t-.17,-.03],[x0+.03,t-.17,-.03]],0xf4f4f0,{uv:[[y0*2.4,0],[y0*2.4,1],[t*2.4,1],[t*2.4,0]]});D.box('white',x0+.03,y0-.035,-.045,x1-.03,y0,-.015,0xe4e4e0,'flrd');for(const x of [x0,x1-.035])D.box('white',x,y,-.05,x+.035,t-.17,-.005,0xe8e8e4,'flr');}}
    const tc=e.t;
    if(o.tk==='quoin'){quoin(B,a-.02,y-.1,t+.1,-1,'efece2');quoin(B,b+.02,y-.1,t+.1,1,'efece2');for(let x=a-.1,i=0;x<b+.05;x+=.23,i++)B.box('stone',x,t+.01,0,x+.215,t+(i%2?.2:.3),.03,'efece2','flrtd');}
    else if(o.tk==='side'){for(const s of [-1,1])for(let i=0;i<5;i++)B.box('stone',s<0?a-.33:b+.05,y+.02+i*h/5,0,s<0?a-.05:b+.33,y-.02+(i+1)*h/5,.045,'e8e6de','flrt');}
    else if(tc){const g=o.hood===1?.17:.14,T=t+(o.hood?.1:g);for(const s of [-1,1])B.box('plaster',s<0?a-g:b,y-.02,0,s<0?a:b+g,T,.04,tc,'flrt');B.box('plaster',a,t,0,b,T,.04,tc,'ftd');B.box('plaster',a-g-.03,y-.15,0,b+g+.03,y-.045,.055,tc,'flrtd');
      if(o.hood){B.box('plaster',a-g-.06,t+.1,0,b+g+.06,t+.2,.08,tc,'flrtd');B.box('plaster',a-g-.12,t+.2,0,b+g+.12,t+.26,.13,tc,'flrtd');}if(o.hood===2)for(const s of [-1,1])B.box('plaster',s<0?a-g-.06:b+g-.1,t+.02,0,s<0?a-g+.1:b+g+.06,t+.26,.09,tc,'flrt');}
    if(o.hood===3){const W=0xf4f3ee;for(const s of [-1,1]){const p=s<0?a-.2:b+.06,q=p+.14;B.box('white',p,y-.02,0,q,t+.04,.05,W,'flrt');for(let i=0;i<3;i++)D.box('white',p+.025+i*.038,y+.04,.05,p+.045+i*.038,t-.06,.062,0xd9d8d2,'flr');for(const [v,k] of [[t+.0,.02],[t-.05,.01],[y-.04,.03]])D.box('white',p-k,v,0,q+k,v+.045,.075,W,'flrtd');}
      for(const [y0,y1,k,d] of [[t+.04,t+.12,.24,.06],[t+.12,t+.17,.28,.1],[t+.17,t+.24,.33,.15]])B.box('white',a-k,y0,0,b+k,y1,d,W,'flrtd');D.box('white',(a+b)/2-.09,t+.02,0,(a+b)/2+.09,t+.24,.17,W,'flrtd');B.box('white',a-.24,y-.1,0,b+.24,y-.03,.12,W,'flrtd');}
    else if(o.line)for(const g of [.09,.17,.25]){for(const s of [-1,1])D.box('plaster',(s<0?a-g:b+g)-.012,y-g,0,(s<0?a-g:b+g)+.012,t+g,.012,0xe8e2d8,'f');for(const q of [y-g,t+g])D.box('plaster',a-g,q-.012,0,b+g,q+.012,.012,0xe8e2d8,'f');}
  }
  const hole=e=>({x0:e.u-e.w/2,x1:e.u+e.w/2,y0:e.y,y1:e.y+e.h});
  function door(B,D,x,w,h,c,wc){ // yard door with a step and a little roof
    const z=-.1,a=x-w/2,b=x+w/2;reveal(B,a,b,0,h,z,wc,0);B.poly('wood',[[a,.05,z],[b,.05,z],[b,h,z],[a,h,z]],c);for(const y of [.2,h*.52])D.box('wood',a+.12,y,z,b-.12,y+h*.38,z+.02,c);D.box('metal',b-.16,h*.47,z+.02,b-.1,h*.47+.14,z+.07,0xb9b5a8);
    B.box('concrete',a-.25,-.4,0,b+.25,.12,.9,0xa8a49a);D.box('metal',a-.35,h+.22,0,b+.35,h+.26,1.05,0x7a4a3e,'flrtd');for(const q of [a-.25,b+.25])D.rod([q,h-.25,.02],[q,h+.21,.9],.014,0x3a3a3a,5);
  }
  // roof over x0..x1, z0 (street) .. z1 (yard). Returns its height at (x,z)
  function roof(B,D,H,o){
    const {x0,x1,z1,h,rise,kind,m,rc,wall:wc}=o,z0=o.z0??0,w=x1-x0,d=z0-z1,ov=o.ov??.45,tr=o.trim||(H.barge?hx(H.barge):0x5a4a3e),cx=(x0+x1)/2,cz=(z0+z1)/2,wavy=m==='slate',cap=wavy?0x9a978e:hx(rc);
    const P=p=>B.poly(m,p,rc,{shade:v=>v[1]<h?.92:1}),ridge=(a,b)=>D.rod(a,b,m==='clay'?.1:.075,cap,6,m==='clay'?'plaster':'metal'),soffit=(...p)=>B.poly('wood',p,tr,{shade:()=>.6}),gc=H.pipe?hx(H.pipe):0xa9acaa;
    const eave=(a,b,out)=>{ // gutter from a to b, the wavy edge of the sheets above it
      const y=a[1]-.07;for(let i=0;i<4;i++){const f=t=>[-Math.cos(t)*.065+.05,-Math.sin(t)*.065],A=f(i/4*Math.PI),C=f((i+1)/4*Math.PI),q=(p,g)=>[p[0]+out[0]*g[0],y+g[1]+p[1]-a[1],p[2]+out[1]*g[0]];D.poly('metal',[q(a,A),q(b,A),q(b,C),q(a,C)],gc);}
      if(wavy||m==='clay'){const l=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.round(l/.07),dx=(b[0]-a[0])/l,dz=(b[2]-a[2])/l,pt=(i,q)=>{const s=i*l/n;return [a[0]+dx*s+out[0]*.02,a[1]+(wavy?(i%2?-.026:.026):i%4<2?.012:-.012)+q,a[2]+dz*s+out[1]*.02];};for(let i=0;i<n;i++)D.poly('concrete',[pt(i,-.035),pt(i+1,-.035),pt(i+1,.02),pt(i,.02)],wavy?0x8d8a82:rc);}};
    const pipe=(x,z,sx,sz)=>{const y=h-.12,a=x+sx*.09,b=z+sz*.09;D.rod([x+sx*ov,y,z+sz*(ov+.02)],[a,y-.4,b],.05,gc,7);D.rod([a,y-.4,b],[a,.25,b],.05,gc,7);D.rod([a,.25,b],[a,.12,z+sz*.35],.05,gc,7);for(const q of [1,2.4])D.box('metal',a-.06,q,b-.06,a+.06,q+.04,b+.06,0x7f8280);};
    if(kind==='parapet'){B.box('plaster',x0-.06,h-.2,z1-.06,x1+.06,h+.12,z0+.06,wc,'fblr');B.poly('metal',[[x0-.08,h+.1,z0+.08],[x1+.08,h+.1,z0+.08],[x1+.08,h-.2,z1-.08],[x0-.08,h-.2,z1-.08]],rc);D.box('metal',x0-.1,h+.1,z0-.02,x1+.1,h+.15,z0+.12,rc,'flrtd');pipe(x1,z0,-.6,1);return ()=>h;}
    if(kind==='hipped'){
      const al=w>=d,half=Math.min(w,d)/2,s=rise/half,e=h-ov*s,X0=x0-ov,X1=x1+ov,Z0=z0+ov,Z1=z1-ov,ry=h+rise,r0=al?[x0+half,ry,cz]:[cx,ry,z0-half],r1=al?[x1-half,ry,cz]:[cx,ry,z1+half],c=[[X0,e,Z0],[X1,e,Z0],[X1,e,Z1],[X0,e,Z1]];
      if(al){P([c[0],c[1],r1,r0]);P([c[2],c[3],r0,r1]);P([c[3],c[0],r0]);P([c[1],c[2],r1]);}else{P([c[0],c[1],r0]);P([c[2],c[3],r1]);P([c[3],c[0],r0,r1]);P([c[1],c[2],r1,r0]);}
      c.forEach((p,i)=>ridge(p,al?(i===0||i===3?r0:r1):(i<2?r0:r1)));ridge(r0,r1);const y=e-.02;
      soffit([X0,y,z0],[X1,y,z0],[X1,y,Z0],[X0,y,Z0]);soffit([X0,y,Z1],[x0,y,Z1],[x0,y,z0],[X0,y,z0]);soffit([x1,y,Z1],[X1,y,Z1],[X1,y,z0],[x1,y,z0]);soffit([x0,y,Z1],[x1,y,Z1],[x1,y,z1],[x0,y,z1]);
      for(const [a,b,n] of [[c[0],c[1],[0,1]],[c[1],c[2],[1,0]],[c[3],c[0],[-1,0]]]){B.poly('wood',[[a[0],a[1]-.13,a[2]],[b[0],b[1]-.13,b[2]],[b[0],b[1]+.01,b[2]],[a[0],a[1]+.01,a[2]]],tr);eave(a,b,n);}
      pipe(x0,z0,-1,1);pipe(x1,z0,1,1);return (x,z)=>Math.min(ry,h+s*Math.min(x-x0,x1-x,z0-z,z-z1));
    }
    const og=o.og??.28,ry=h+rise;
    if(kind==='front'){ // gable to the street, on some houses with its top clipped back
      const half=w/2,s=rise/half,e=h-ov*s,g0=z0+og,g1=z1-og,X0=x0-ov,X1=x1+ov,c=H.half&&!o.wing?half*.42:0,q=c*s,k=[cx,ry,c?z0-c:g0];
      if(c){const u=[cx-c,ry-q,g0],v=[cx+c,ry-q,g0];P([[X0,e,g1],[X0,e,g0],u,k,[cx,ry,g1]]);P([[X1,e,g0],[X1,e,g1],[cx,ry,g1],k,v]);const a=[u[0]-.05,u[1]-.05,g0+.05],b=[v[0]+.05,v[1]-.05,g0+.05];P([a,b,k]);ridge(u,k);ridge(v,k);eave(a,b,[0,1]);}
      else{P([[X0,e,g1],[X0,e,g0],[cx,ry,g0],[cx,ry,g1]]);P([[X1,e,g0],[X1,e,g1],[cx,ry,g1],[cx,ry,g0]]);}
      ridge(k,[cx,ry,g1]);
      if(o.gable!==0)B.poly(o.gk||'plaster',c?[[x0,h,z0],[x1,h,z0],[cx+c,ry-q,z0],[cx-c,ry-q,z0]]:[[x0,h,z0],[x1,h,z0],[cx,ry-.04,z0]],wc,{along:[1,0,0]});B.poly(o.gk||'plaster',[[x1,h,z1],[x0,h,z1],[cx,ry-.04,z1]],wc,{along:[-1,0,0]});
      for(const S of [-1,1]){const xe=S<0?X0:X1,xw=S<0?x0:x1,b=[cx+S*c,ry-q];B.poly('wood',[[xe,e-.15,g0],[b[0],b[1]-.17,g0],[b[0],b[1]+.02,g0],[xe,e+.02,g0]],tr);B.poly('wood',[[xe,e-.02,g0],[xe,e-.02,z0],[b[0],b[1]-.02,z0],[b[0],b[1]-.02,g0]],tr,{shade:()=>.6});
        soffit([Math.min(xe,xw),e-.02,g1],[Math.max(xe,xw),e-.02,g1],[Math.max(xe,xw),e-.02,g0],[Math.min(xe,xw),e-.02,g0]);S<0?eave([xe,e,g1],[xe,e,g0],[-1,0]):eave([xe,e,g0],[xe,e,g1],[1,0]);if(!o.wing)pipe(xw,z0,S*.99,.2);}
      return (x,z)=>ry-s*Math.abs(x-cx);
    }
    const s=rise/(d/2),e=h-ov*s,a=x0-og,b=x1+og,Z0=z0+ov,Z1=z1-ov;P([[a,e,Z0],[b,e,Z0],[b,ry,cz],[a,ry,cz]]);P([[b,e,Z1],[a,e,Z1],[a,ry,cz],[b,ry,cz]]);ridge([a,ry,cz],[b,ry,cz]);
    for(const S of [-1,1]){const x=S<0?x0:x1,g=S<0?a:b;B.poly('plaster',S<0?[[x,h,z1],[x,h,z0],[x,ry-.04,cz]]:[[x,h,z0],[x,h,z1],[x,ry-.04,cz]],H.adobe?0x9a5a44:wc,{along:[0,0,-S]});
      for(const Z of [Z0,Z1]){B.poly('wood',[[g,e-.15,Z],[g,e+.02,Z],[g,ry+.02,cz],[g,ry-.17,cz]],tr);B.poly('wood',[[x,e-.02,Z],[g,e-.02,Z],[g,ry-.02,cz],[x,ry-.02,cz]],tr,{shade:()=>.6});}
      for(const q of [-.32,.2])D.box('concrete',S<0?x-.03:x,h+rise*.42,cz+q,S<0?x:x+.03,h+rise*.42+.22,cz+q+.12,0x26221e,S<0?'l':'r');}
    soffit([a,e-.02,z0],[b,e-.02,z0],[b,e-.02,Z0],[a,e-.02,Z0]);B.poly('wood',[[a,e-.13,Z0],[b,e-.13,Z0],[b,e+.01,Z0],[a,e+.01,Z0]],tr);eave([a,e,Z0],[b,e,Z0],[0,1]);pipe(R()<.5?x0+.12:x1-.12,z0,0,1);
    return (x,z)=>ry-s*Math.abs(z-cz);
  }
  function chimney(B,x,y,z,kind){const w=.24,c=kind==='white'?0xdedbd4:kind==='round'?0xb0aca4:0x9a5a44;B.box('brick',x-w,y-1,z-w,x+w,y+.75,z+w,c,'fblr');B.box('concrete',x-w-.06,y+.75,z-w-.06,x+w+.06,y+.84,z+w+.06,0x8d8981);
    if(kind==='round')for(let i=0;i<5;i++){const f=(t,q)=>[x-Math.cos(t)*w*1.1,y+.84+Math.sin(t)*.34,z+q],a=i/5*Math.PI,b=(i+1)/5*Math.PI;B.poly('metal',[f(a,w),f(b,w),f(b,-w),f(a,-w)],0x8f8b84);}
    else if(kind==='white'){for(const s of [-1,1]){B.poly('clay',[[x+s*(w+.1),y+1,z-w],[x+s*(w+.1),y+1,z+w],[x,y+1.28,z+w],[x,y+1.28,z-w]],0x9a5038);for(const t of [-1,1])B.box('brick',x+s*w*.8-.05,y+.84,z+t*w*.8-.05,x+s*w*.8+.05,y+1.05,z+t*w*.8+.05,c);}}
    else B.box('concrete',x-w*.6,y+.84,z-w*.6,x+w*.6,y+.92,z+w*.6,0x2a2624);}
  function antenna(D,x,y,z,h){D.rod([x,y-.3,z],[x,y+h,z],.022,0x6a5a50,5);for(const [q,n,l] of [[h-.1,7,.9],[h-1,5,1.4]]){D.rod([x,y+q,z-.7],[x,y+q,z+.8],.012,0xa9acaa,4);for(let i=0;i<n;i++){const t=-.65+i*1.4/n,k=l/2*(1-i*.06);D.rod([x-k,y+q,z+t],[x+k,y+q,z+t],.007,0xb4b7b5,3);}}for(const [a,b] of [[.9,.5],[-.9,.4],[.1,-1]])D.rod([x,y+h*.62,z],[x+a,y-.1,z+b],.005,0x5a5a58,3);}
  function dish(D,x,y,z,r=.45){D.rod([x,y-.7,z-.1],[x,y+.05,z-.1],.025,0x8a8d8b,6);const n=14,P=(q,a)=>[x+Math.cos(a)*r*q,y+.12+Math.sin(a)*r*q*.95,z+.1-(1-q*q)*.14+.05*Math.sin(a)*q];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2;D.poly('metal',[P(0,0),P(.5,a),P(.5,b)],0xe9eaea);D.poly('metal',[P(.5,a),P(1,a),P(1,b),P(.5,b)],0xe9eaea);}D.rod([x,y-.3,z+.1],[x+.03,y+.05,z+.52],.012,0xc0c3c2,4);D.box('metal',x-.03,y+.02,z+.48,x+.1,y+.1,z+.58,0x3a3d40);}
  function bracket(D,x,y,z,wires){D.rod([x,y-1.3,z+.12],[x,y+1.15,z+.12],.03,0x6a4438,6);D.rod([x-.42,y+1,z+.12],[x+.42,y+1,z+.12],.022,0x6a4438,5);for(const s of [-.38,-.14,.14,.38])D.rod([x+s,y+1.01,z+.12],[x+s,y+1.12,z+.12],.032,0xe8e8e4,6);wires.push(D.pt([x-.38,y+1.12,z+.12]),D.pt([x+.38,y+1.12,z+.12]));}
  const patch=(B,x,y,r,c,k='plaster')=>{const n=13,q=rng(x*991+y*37|0),P=[],Q=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,v=r*(.6+q()*.55);P.push([x+Math.cos(a)*v*1.2,Math.max(.05,y+Math.sin(a)*v*.8),.012]);Q.push([x+Math.cos(a)*v*1.26,Math.max(.03,y+Math.sin(a)*v*.86),.006]);}B.poly('plaster',Q,0x8f8378,{along:[1,0,0]});B.poly(k,P,c,{along:[1,0,0]});};
  // ---------- leaves
  const card=(B,k,p,w,h,a,t,c=0xffffff)=>{const i=LEAF[k],u=i%4/4,v=i>>2?0:.5,ca=Math.cos(a)*w/2,sa=Math.sin(a)*w/2,tx=-Math.sin(a)*Math.sin(t)*h,tz=Math.cos(a)*Math.sin(t)*h,y=p[1]+Math.cos(t)*h;B.poly('leaf',[[p[0]-ca,p[1],p[2]-sa],[p[0]+ca,p[1],p[2]+sa],[p[0]+ca+tx,y,p[2]+sa+tz],[p[0]-ca+tx,y,p[2]-sa+tz]],c,{uv:[[u,v],[u+.25,v],[u+.25,v+.5],[u,v+.5]]});};
  const tint=()=>{const v=170+R()*85|0;return v<<16|Math.min(255,v+R()*14|0)<<8|(v*.86|0);};
  const bush=(B,k,x,y,z,s)=>{for(let i=0;i<3;i++)card(B,k,[x,y-.05,z],s*(1+R()*.3),s*(.9+R()*.3),i*1.05+R()*.4,(R()-.5)*.4,tint());};
  function arbour(D,x0,x1,z0,z1,y,steel){ // pipes over the gate and a green roof with grapes
    for(const x of [x0,x1]){for(const z of [z0,(z0+z1)/2,z1])D.rod([x,-.3,z],[x,y,z],.035,steel,6);D.rod([x,y,z0+.1],[x,y,z1-.1],.03,steel,5);}const n=Math.max(2,Math.round((z0-z1)/1.1));for(let i=0;i<=n;i++){const z=z0+(z1-z0)*i/n;D.rod([x0-.15,y+.04,z],[x1+.15,y+.04,z],.016,steel,4);}
    const N=Math.round((x1-x0)*(z0-z1)*(lite?3:4.6));for(let i=0;i<N;i++)card(D,R()<.2?'grape':'vine',[x0-.2+R()*(x1-x0+.4),y-.12+R()*.16-(R()<.25?.3:0),z1-.2+R()*(z0-z1+.2)],.8+R()*.45,.75+R()*.35,R()*6.3,1.1+(R()-.5)*1.1,tint());
    for(let i=0;i<(x1-x0)*3.2;i++)card(D,i%3?'vine':'grape',[x0+R()*(x1-x0),y-.55-R()*.15,z0+.05+R()*.2],.75+R()*.3,.75,(R()-.5)*.9,(R()-.5)*.5,tint()); // the fringe towards the street
    for(const x of [x0,x1]){D.rod([x+.08,-.1,z1+.4],[x+.02,y,z1+.6],.045,0x5f4c3c,5,'wood');for(let i=0;i<6;i++)card(D,'vine',[x+(R()-.5)*.4,.7+i*.33,z1+.4+R()*.4],.7,.6,R()*6,.3,tint());}
  }
  // ---------- fences: x from left to right, z to the street. One panel between two posts
  function panel(B,D,kind,c,w,y0,o,gate,H){
    const C=hx(c),dk=shadeHex(c,.45),bot=gate?.1:y0,fr=(x0,y,x1,Y,t=.022,cc=C)=>B.box('metal',x0,y,-t,x1,Y,t,cc,'fblrt'),mid=w/2;
    if(kind==='corr'){B.poly('corr',[[.02,bot+.04,0],[w-.02,bot+.04,0],[w-.02,H,0],[.02,H,0]],C);const e=gate?dk:0x3a3d40;fr(.02,H-.04,w-.02,H,.03,e);fr(.02,bot+.02,w-.02,bot+.07,.03,e);if(gate){fr(.02,bot,.08,H,.03,e);fr(w-.08,bot,w-.02,H,.03,e);const y=bot+(H-bot)*.35;fr(.02,y,w-.02,y+.05,.03,e);if(o==='gold')for(const q of [bot+.3,H-.35])D.poly('forge',[[.08,q-.12,.035],[.5,q-.12,.035],[.5,q+.12,.035],[.08,q+.12,.035]],0xb08a3a,{uv:[[0,0],[1,0],[1,1],[0,1]]});}}
    else if(kind==='sheet'){B.poly(o==='shiny'?'shiny':o==='rust'?'rust':'metal',[[.03,bot+.04,0],[w-.03,bot+.04,0],[w-.03,H-.03,0],[.03,H-.03,0]],C);const e=o==='shiny'||o==='rust'?0x8d9092:dk;fr(.02,H-.05,w-.02,H,.025,e);fr(.02,bot,w-.02,bot+.05,.025,e);fr(.02,bot,.06,H,.025,e);fr(w-.06,bot,w-.02,H,.025,e);if(gate)fr(.05,bot+.55,w-.05,bot+.59,.025,e);if(o==='diamond'){const y=(bot+H)/2+.1,p=[[mid,y-.45],[mid+w*.3,y],[mid,y+.45],[mid-w*.3,y]];p.forEach((a,i)=>{const q=p[(i+1)%4];D.rod([a[0],a[1],.02],[q[0],q[1],.02],.016,dk,4);});}}
    else if(kind==='mesh'){const y=gate?bot+.42:bot+.06;fr(.02,H-.04,w-.02,H);fr(.02,bot,w-.02,bot+.04);fr(.02,bot,.055,H);fr(w-.055,bot,w-.02,H);if(gate){B.box('metal',.05,bot+.03,-.006,w-.05,bot+.4,.006,C,'fb');fr(.05,bot+.4,w-.05,bot+.44);}D.poly('link',[[.04,y,0],[w-.04,y,0],[w-.04,H-.03,0],[.04,H-.03,0]],C,{uv:[[0,0],[w/.26,0],[w/.26,(H-y)/.26],[0,(H-y)/.26]]});
      if(o==='rings')for(let i=0;i<9;i++){const t=(i+.5)/9,x=w*t,r=.05,Y=H+.05+.09*Math.sin(t*Math.PI);for(let k=0;k<8;k++){const p=k*.785,q=p+.785;D.rod([x+Math.cos(p)*r,Y+Math.sin(p)*r,0],[x+Math.cos(q)*r,Y+Math.sin(q)*r,0],.007,C,3);}}}
    else{const arch=kind==='iron',top=x=>arch?H-.32+.34*Math.sin(x/w*Math.PI):H-.1,n=Math.max(3,Math.round(w/.125)),tip=o==='gold'?0xc09a48:C;fr(.02,bot+.04,w-.02,bot+.075,.016);
      if(!arch)fr(.02,H-.22,w-.02,H-.19,.016);else for(let i=0;i<8;i++){const p=w*i/8,q=w*(i+1)/8;B.rod([p,top(p)-.06,0],[q,top(q)-.06,0],.018,C,4);D.rod([p,top(p)-.2,0],[q,top(q)-.2,0],.012,C,4);}
      fr(.02,bot,.06,top(0)+.02,.02);fr(w-.06,bot,w-.02,top(w)+.02,.02);for(let i=1;i<n;i++){const x=w*i/n,t=top(x);D.box('metal',x-.0085,bot+.05,-.0085,x+.0085,t,.0085,C,'fblr');D.poly('metal',[[x-.02,t,0],[x+.02,t,0],[x,t+.1,0]],tip);}
      if(o==='sheet'||gate&&arch)B.poly('metal',[[.05,bot+.05,-.02],[w-.05,bot+.05,-.02],[w-.05,H-.42,-.02],[.05,H-.42,-.02]],o==='sheet'?C:o==='gold'?0x4a3a26:0x55524a);
      if(arch){const s=Math.min(w*.5,.8)/2,y=bot+(H-bot)*.42;D.poly('forge',[[mid-s,y-.42,.025],[mid+s,y-.42,.025],[mid+s,y+.42,.025],[mid-s,y+.42,.025]],o==='sheet'?0xc07a3a:tip,{uv:[[0,0],[1,0],[1,1],[0,1]]});}
      if(o==='diamond'){const y=(bot+H)/2-.05;for(const r of [.32,.2]){const p=[[mid,y-r],[mid+r*1.5,y],[mid,y+r],[mid-r*1.5,y]];p.forEach((a,i)=>{const q=p[(i+1)%4];D.rod([a[0],a[1],.015],[q[0],q[1],.015],.014,C,4);});}}}
  }
  function post(B,x,H,kind,c){const h=H+.08;
    if(kind==='white'||kind==='blue'){B.box(kind==='blue'?'brick':'plaster',x-.17,-.4,-.17,x+.17,h+.12,.17,kind==='white'?0xe6e4dc:0xa9c4d0);B.box('concrete',x-.23,h+.12,-.23,x+.23,h+.17,.23,0xeeeeea);const t=[x,h+.34,0],q=[[x-.23,h+.17,.23],[x+.23,h+.17,.23],[x+.23,h+.17,-.23],[x-.23,h+.17,-.23]];q.forEach((p,i)=>B.poly('concrete',[p,q[(i+1)%4],t],0xf2f2ee));}
    else B.box('metal',x-.035,-.4,-.035,x+.035,h,.035,c);}
  // pieces of fence between two points of the street; closed ones stop the player, wickets stand open
  function line(L,B,D,p,q,pieces,o){
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.5)return [];const U=[(q[0]-p[0])/l,0,(q[1]-p[1])/l],out=[-U[2],0,U[0]],flex=pieces.filter(e=>!e[2]).length,fix=pieces.reduce((a,e)=>a+(e[2]||0),0);let k=1,fl=flex?(l-fix)/flex:0;if(!flex||fl<.4){fl=flex?.4:0;k=(l-fl*flex)/fix;}
    const at=t=>[p[0]+U[0]*t,p[1]+U[2]*t],G=t=>E.groundAt(...at(t))-.12,gates=[];let x=0;
    for(const e of pieces){const w=e[2]?e[2]*k:fl,a=x,b=x+=w,gm=GATE.exec(e[0]),g=gm?gm[1]==='d'?2:1:0,kind=gm?gm[2]:e[0];if(kind==='open'||w<.12)continue;
      const H=({corr:1.75,sheet:1.62,mesh:1.45,bars:1.5,iron:1.75,brick:1.9})[kind]+(g&&kind!=='iron'?.12:0),pk=o.post2&&g?o.post2:o.post,bs=BASE[o.base||'conc'],n=g||Math.max(1,Math.round(w/2.5)),pc=g||kind!=='mesh'?0x4a4d50:hx(e[1]);
      for(let j=0;j<n;j++){const u=a+w*j/n,v=a+w*(j+1)/n,y=(G(u)+G(v))/2,h=at(u),W=v-u,set=(an=0)=>{const c=Math.cos(an),s=Math.sin(an);for(const m of [B,D])m.set([h[0],y,h[1]],[U[0]*c-out[0]*s,0,U[2]*c-out[2]*s],[out[0]*c+U[0]*s,0,out[2]*c+U[2]*s]);};set();
        if(kind==='brick'){B.box('stone',0,-.5,-.12,W,.45,.14,0x9a9080,'fbt');B.box('brick',0,.45,-.09,W,H,.1,e[1],'fb');B.box('concrete',-.02,H,-.15,W+.02,H+.07,.16,0xb0aa9c);}
        else{const y0=bs[2];if(!g){B.box(bs[0],0,-.5,-.11,W,y0,.11,bs[1],'fblrt');B.box('concrete',0,y0,-.14,W,y0+.05,.14,0xb0aca2);}
          if(g===1)set(.95);panel(B,D,kind,e[1],W,y0+.05,e[3],g,H);if(g===1||g===2&&j){const X=g===1?W-.1:.1;D.box('metal',X-.03,1,.02,X+.03,1.14,.045,0x2b2d2f);D.box('metal',g===1?X-.12:X,1.05,.05,g===1?X:X+.12,1.08,.075,0xb9bcba);}
          set();if(!(g===2&&j))post(B,0,H,pk,pc);if(j===n-1)post(B,W,H,pk,pc);}
        if(g!==1){const c=at(v);L.push([h[0],h[1],c[0],c[1],y+H]);}}
      if(!g&&o.grow&&w>3&&(kind==='mesh'||kind==='bars'||kind==='sheet'))for(let i=0;i<w*2.2;i++){const t=a+.4+R()*(w-.8),d=.5+R()*4.5,h=at(t),X=h[0]-out[0]*d,Z=h[1]-out[2]*d;D.set([X,E.groundAt(X,Z)-.12,Z],U,out);bush(D,R()<.62?'shrub':['mix','red','pink','hosta','iris'][R()*5|0],0,0,0,.6+R()*(d>1.5?1.1:.5));}
      if(g)gates.push({a:at(a),b:at(b),g,w});}
    return gates;
  }
  // ---------- one house
  function house(H,S,B,D,T){
    const o=H.o,U=[H.U[0],0,H.U[1]],O=[-H.U[1],0,H.U[0]],[x0,x1]=H.w,cx=(x0+x1)/2,y=E.groundAt(o[0]+U[0]*cx,o[1]+U[2]*cx)-.12;for(const m of [B,D])m.set([o[0],y,o[1]],U,O);
    const M={sl:'slate',cl:'clay',mt:H.rust?'rust':'mtile'}[H.m],rc=H.moss?'93a070':H.rust?'86604f':H.rc,wc=hx(H.wall),yc=H.adobe?0xb59a78:wc,wk=H.block?'block':'plaster',h=H.h,dep=H.dep,low=-.9,wf=H.win[0]?.f,W=H.win.map(e=>({...e,u:e.u-x0})),freeL=(S.gapL.get(H)??3)>1.6,freeR=(S.gapR.get(H)??3)>1.6,rs=[],wh=Math.max(2.7,h-(h>5?1.2:.45));
    if(H.garage)garage(B,D,x1,h,wc);
    else{wall(B,wk,wc,[x0,0],[x1,0],low,h,[...W.filter(e=>e.y+e.h<h).map(hole),...(H.loggia?[{x0:.55,x1:x1-x0-.55,y0:3.62,y1:h}]:[])]);
      on(B,D,[x0,0],[x1,0],l=>{
        for(const e of W)if(e.y+e.h<h&&!(H.loggia&&e.y>3))windowAt(B,D,e,wc,{tk:H.tk,hood:H.hood,line:H.line,sill:H.loggia?0x8a3a34:0});
        if(H.plinth){const [k,p,c]=H.plinth;
          if(H.wavy)for(let i=0;i<24;i++){const a=l*i/24,b=l*(i+1)/24,f=t=>p+.22*Math.sin(t*1.1+.6);B.poly('stone',[[a,low,.06],[b,low,.06],[b,f(b),.06],[a,f(a),.06]],c,{along:[1,0,0]});B.poly('stone',[[a,f(a),.06],[b,f(b),.06],[b,f(b),0],[a,f(a),0]],c);}
          else B.box(k,-.06,low,-.02,l+.06,p,.07,c,'flrt');
          if(H.no==='20'){const e=W[0];B.poly('stone',[[e.u-e.w/2-.35,p,.05],[e.u+e.w/2+.35,p,.05],[e.u+e.w/2,e.y-.05,.05],[e.u-e.w/2,e.y-.05,.05]],c);}}
        if(H.bands){const c=H.bands;for(const x of [0,l-.32])B.box('plaster',x,.1,0,x+.32,h-.1,.03,c,'flr');B.box('plaster',.32,h-.42,0,l-.32,h-.1,.03,c,'fd');B.box('plaster',.32,.62,0,l-.32,.78,.03,c,'ftd');}
        if(H.groove)for(const e of W)for(const s of [-1,1])for(let i=0;i<4;i++){const x=e.u+s*(e.w/2+.16+i*.075);D.box('plaster',x-.018,e.y-.05,0,x+.018,e.y+e.h+.05,.016,shadeHex(wc,.7),'flr');}
        for(const q of H.patch||[])patch(B,Math.min(l-.4,q[0]),q[1],q[2],q[3],q[4]);
        if(H.no==='1')B.box('plaster',0,2.75,0,l,2.87,.05,0xeeeae0,'flrtd');if(H.loggia)loggia(B,D,l,h,W,wc);
        if(H.br){D.box('metal',l-1,1.5,0,l-.8,1.8,.09,0xc9ccca);D.rod([l-.9,1.8,.05],[l-.9,h-1.3,.1],.012,0x2a2a2a,4);}});
      if(H.roof==='front')on(B,D,[x0,0],[x1,0],()=>{for(const e of W)if(e.y+e.h>=h)windowAt(B,D,e,wc);},.14);}
    const spec=(len,n,y)=>Array.from({length:n},(_,i)=>({u:len*(i+.5)/n,y,w:1.05,h:1.25,n:2,f:wf,c:i%4}));
    const side=(p,q,see)=>{const len=Math.hypot(q[0]-p[0],q[1]-p[1]),n=len>9?2:1,es=(see&&len>4&&!H.garage?[...spec(len,n,1.35),...(h>5?spec(len,n,3.9):[])]:[]).filter(e=>e.y+e.h<h-.3);wall(B,wk,yc,p,q,low,h,es.map(hole));on(B,D,p,q,l=>{for(const e of es)windowAt(B,D,e,wc);if(H.plinth)B.box(H.plinth[0],0,low,0,l,H.plinth[1]*.8,.05,H.plinth[2],'ft');});};
    side([x0,-dep],[x0,0],freeL);side([x1,0],[x1,-dep],freeR);wall(B,wk,yc,[x1,-dep],[x0,-dep],low,h);
    const hf=roof(B,D,H,{x0:H.tower?x0+4.4:x0,x1,z1:-dep,h,rise:H.rise,kind:H.roof,m:M,rc,wall:yc,gk:H.block?'block':0,trim:H.no==='36'?0xb0562f:H.loggia||H.barge?0xf0eee8:H.pipe?hx(H.pipe):0});rs.push({x0:x0-.4,x1:x1+.4,z0:.4,z1:-dep-.4,f:hf});
    if(H.half)on(B,D,[x0,0],[x1,0],l=>{for(const s of [-.45,.45])D.box('concrete',l/2+s-.07,h+H.rise*.4,0,l/2+s+.07,h+H.rise*.4+.24,.02,0x26221e,'f');});
    // wings along the yard: the side that looks into it gets the door and most windows
    let prev=dep;for(const [a,b,v0,v1] of H.wings){const w=b-a,rise=Math.min(1.9,w*.32),yard=cx>(a+b)/2+.4?1:cx<(a+b)/2-.4?-1:freeR?1:-1,mk=(len,d)=>{const n=Math.max(1,Math.floor(len/3)),L=[];for(let i=0;i<n;i++){const u=len*(i+.5)/n;if(d&&i===n>>1)L.push({door:1,u,y:0,w:.95,h:2.1});else if(d||i%2===0)L.push({u,y:1.05,w:1.1,h:1.2,n:2,f:wf,c:i*3%4});}return L;};
      for(const [p,q,d] of [[[a,-v1],[a,-v0],yard<0],[[b,-v0],[b,-v1],yard>0]]){const es=mk(v1-v0,d);wall(B,wk,wc,p,q,low,wh,es.map(hole));on(B,D,p,q,()=>{for(const e of es)e.door?door(B,D,e.u,e.w,e.h,0x8a5a36,wc):windowAt(B,D,e,wc);});}
      wall(B,wk,wc,[b,-v1],[a,-v1],low,wh);const over=H.roof==='parapet'?.1:Math.max(.1,Math.min(prev*.55,(wh+rise-h+.5)/Math.max(.2,H.rise/(Math.min(x1-x0,dep)/2))+.3));
      const f=roof(B,D,{...H,half:0},{x0:a,x1:b,z0:-v0+over,z1:-v1,h:wh,rise,kind:'front',m:M,rc,wall:wc,wing:1,gable:0,og:.2,ov:.35});rs.push({x0:a-.3,x1:b+.3,z0:-v0,z1:-v1-.2,f});prev=v1-v0;}
    if(H.tower)tower(B,D,H,x0,M,rc,wc,h);if(H.dormer)dormer(B,D,cx,h,H,M,rc,wc);
    const top=(x,z,f)=>f(x,hf(x,z),z);if(H.ch)top(cx+(x1-x0)*.06,-dep/2,(...p)=>chimney(B,...p,H.ch));else if(H.roof!=='parapet'&&!H.garage)top(cx-(x1-x0)*.2,-dep*.62,(...p)=>chimney(B,...p,R()<.5?'brick':'white'));if(H.ch2)chimney(B,x0+1.6,h+.7,-dep+1.2,'white');
    if(H.an)top(x0+1.4,-dep*.7,(...p)=>antenna(D,...p,3.4));if(H.dish)H.no==='36'?dish(D,x1+.28,h+.85,-.9,.52):dish(D,x0+.5,h+.2,.4);if(H.br)bracket(D,x1-.9,h,.3,T.drops);
    // front garden, beds, vines on the wall
    const fk=H.fl||'mix',gd=(H.d||0)-.45,wd=x1-x0;
    if(gd>.3)for(let i=0,n=Math.round(wd*(gd>5?3.4:gd>1?3:2));i<n;i++)bush(D,R()<.5?fk:R()<.5?'shrub':['mix','hosta','iris','pink'][i%4],x0+.3+(wd-.6)*(i+R()*.6)/n,0,.35+R()*(gd-.3),.55+R()*.65);
    if(H.bed||gd<0&&H.fl)for(let i=0;i<wd*1.7;i++)bush(D,i%3?fk==='red'||fk==='pink'?'mix':fk:'hosta',x0+.3+R()*(wd-.6),0,.35+R()*.35,.32+R()*.22);
    if(H.bed)B.box('stone',x0+.1,-.4,.9,x1-.1,.07,1,0x9a9488);if(H.rose)for(let i=0;i<9;i++)card(D,'red',[2.6+(R()-.5)*1.3,.2+R()*1.5,.25],1,1,(R()-.5)*.6,0,tint());
    if(H.vine){for(let x=x0+.6;x<x1;x+=2.2)D.rod([x,-.1,1.1],[x,2.5,1],.02,0x7a6a5a,5);D.rod([x0+.5,2.45,1],[x1-.4,2.45,1],.016,0x7a6a5a,4);for(let i=0;i<wd*5;i++)card(D,R()<.25?'grape':'vine',[x0+.4+R()*(wd-.8),.75+R()*1.4,.95+R()*.3],.75+R()*.35,.7,(R()-.5)*1.4,(R()-.5)*.6,tint());}
    if(H.pave)B.poly('pave',[[x0-2.5,.04,1.6],[x1+.2,.04,1.6],[x1+.2,.04,.05],[x0-2.5,.04,.05]],0xb98a80);
    const w=(x,z)=>[o[0]+U[0]*x+O[0]*z,o[1]+U[2]*x+O[2]*z],ring=(a,b,z0,z1,t)=>{const q=[w(a,z0),w(b,z0),w(b,z1),w(a,z1)];q.forEach((p,i)=>{const r=q[(i+1)%4];T.walls.push([p[0],p[1],r[0],r[1],y+t]);});};ring(x0,x1,0,-dep,h);for(const [a,b,v0,v1] of H.wings)ring(a,b,-v0,-v1,wh);
    if(H.no==='36')yard36(E,{B,D,T,H,o,U,O,y,X:x1,R,card,tint,rs});
    T.roofs.push({o,U,O,y,rs});
  }
  function loggia(B,D,l,h,W,wc){ // No 18: a deep balcony under the gable with flower boxes on the parapet
    const z=-1.5,a=.55,b=l-.55,y0=3.62,es=W.filter(e=>e.y>3).map(e=>({...e,u:e.u-a,n:3}));reveal(B,a,b,y0,h,z,wc);B.poly('white',[[a,h-.01,z],[b,h-.01,z],[b,h-.01,0],[a,h-.01,0]],0xe6e2d8);wall(B,'plaster',wc,[a,z],[b,z],y0,h,es.map(hole));on(B,D,[a,z],[b,z],()=>{for(const e of es)windowAt(B,D,e,wc,{sill:0x8a3a34});});
    B.box('plaster',l/2-.16,y0,z,l/2+.16,h,0,wc,'flr');B.box('concrete',a-.1,y0-.06,-.1,b+.1,y0+.03,.1,0xb0aca4);for(let i=0;i<8;i++){const x=a+.5+i*(b-a-1)/7;D.box('wood',x-.35,y0+.03,-.05,x+.35,y0+.19,.13,0xa04a30);for(let k=0;k<3;k++)card(D,k%2?'red':'pink',[x+(k-1)*.22,y0+.15,.05],.42,.4,(R()-.5)*.7,.3,tint());}
  }
  function garage(B,D,l,h,wc){const a=.75,b=l-.75,t=3.35;wall(B,'plaster',wc,[0,0],[l,0],-.9,h,[{x0:a,x1:b,y0:-.9,y1:t}]);reveal(B,a,b,-.9,t,-.3,wc,0);B.poly('corr',[[a,-.1,-.28],[b,-.1,-.28],[b,t,-.28],[a,t,-.28]],0xb5662c,{uv:[[0,0],[0,1],[t*2.6,1],[t*2.6,0]]});B.box('metal',a-.1,t-.05,-.02,b+.1,t+.32,.14,0x5a3f34,'flrtd');B.box('metal',a-.2,t+.75,0,b+.2,t+.79,1,0x9aa0a4,'flrtd');for(const [p,q] of [[0,a],[b,l]])B.box('brick',p,-.9,0,q,.5,.06,0x8b8c8e,'flrt');}
  function tower(B,D,H,x0,M,rc,wc,h){ // No 10: the front window under its own gable
    const a=x0,b=x0+4.4,t=h+1.9,z=-H.dep,e={u:2.3,y:4.75,w:1.3,h:.8,n:2,t:'b0643e'};wall(B,'plaster',wc,[a,.01],[b,.01],h-.1,t,[hole(e)]);on(B,D,[a,.01],[b,.01],()=>{windowAt(B,D,e,wc,{hood:1});for(const x of [0,4.1])B.box('plaster',x,h-.1,0,x+.3,t,.03,H.bands,'flr');B.box('plaster',.3,h-.1,0,4.1,h+.12,.035,H.bands,'ftd');});wall(B,'plaster',wc,[a,z],[a,0],h-.1,t);wall(B,'plaster',wc,[b,0],[b,z],h-.1,t);
    wall(B,'plaster',wc,[b,z],[a,z],h-.1,t);roof(B,D,{...H,half:0},{x0:a,x1:b,z1:z,h:t,rise:1.45,kind:'front',m:M,rc,wall:0xf0efe8,wing:1,og:.55,ov:.4,trim:0xf2f1ec,gk:'wood'});}
  function dormer(B,D,m,h,H,M,rc,wc){ // No 21: the brown timber gable with a balcony cut into the wall
    const a=m-1.9,b=m+1.9,t=h+1.75,z=-1.3,Y=h-.65;B.poly('plaster',[[a,Y,.02],[b,Y,.02],[b,Y,z],[a,Y,z]],0x8f8b82);wall(B,'plaster',wc,[a,z],[b,z],Y,t,[{x0:.3,x1:1.5,y0:Y+.75,y1:t-.25},{x0:2.4,x1:3.3,y0:Y+.05,y1:t-.25}]);on(B,D,[a,z],[b,z],()=>{windowAt(B,D,{u:.9,y:Y+.75,w:1.2,h:t-Y-1,n:2},wc);windowAt(B,D,{u:2.85,y:Y+.05,w:.9,h:t-Y-.3,n:1},wc);});
    for(const x of [a,b])B.box('plaster',x-.12,Y,z-2.5,x+.12,t,0,wc,'flrb');B.box('plaster',a,h-.7,-.12,b,h+.2,.03,wc,'fbt');roof(B,D,{...H,half:0},{x0:a-.1,x1:b+.1,z0:.15,z1:-H.dep/2-.8,h:t,rise:1.9,kind:'front',m:M,rc,wall:0x8a5a42,wing:1,og:.35,trim:0x8a5a42,gk:'wood'});}
  // ---------- the street, in blocks of five houses
  const street=data.street,centre=x=>{let i=0;while(i<street.length-2&&x>street[i+1][0])i++;const [a,b]=[street[i],street[i+1]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);};
  const units=[],pt=(H,x,d)=>[H.o[0]+H.U[0]*x-H.U[1]*d,H.o[1]+H.U[1]*x+H.U[0]*d];
  for(const L of [data.north,data.south]){const S={gapL:new Map(),gapR:new Map()};L.forEach((H,i)=>{const n=L[i+1];if(n){const p=pt(H,H.w[1],0),g=Math.hypot(n.o[0]-p[0],n.o[1]-p[1]);S.gapR.set(H,g);S.gapL.set(n,g);}units.push({H,n,S});});}
  units.sort((a,b)=>a.H.o[0]-b.H.o[0]);for(let i=0;i<units.length;i+=5){const u=units.slice(i,i+5),x=u.reduce((a,q)=>a+q.H.o[0],0)/u.length;blocks.push({u,x,z:centre(x)});}
  const roofs=[],drops=[],addWalls=W=>{const s={x0:1e9,z0:1e9,x1:-1e9,z1:-1e9,list:W};for(const w of W){s.x0=Math.min(s.x0,w[0],w[2]);s.x1=Math.max(s.x1,w[0],w[2]);s.z0=Math.min(s.z0,w[1],w[3]);s.z1=Math.max(s.z1,w[1],w[3]);}E.wallSets.push(s);};
  function build(b){
    const B=new Bin(),D=new Bin(),T={walls:[],roofs,drops,extra:[]};
    for(const {H,n,S} of b.u){house(H,S,B,D,T);const d=H.d||0,A=pt(H,H.w[0],d),C=pt(H,H.w[1],d);
      if(d&&H.ff)line(T.walls,B,D,A,C,[[H.ff[0],H.ff[1],0,H.ff[2]||(H.rings?'rings':0)]],{base:H.fb,post:H.post});
      const q=n?pt(n,n.w[0],n.d||0):pt(H,H.w[1]+(H.gap[0]?.[2]||4),d),gates=H.gap.length?line(T.walls,B,D,C,q,H.gap,{base:H.gb||H.fb,post:H.post,post2:H.post2,grow:1}):[];
      for(const G of gates)if(G.g===2){ // a concrete drive from the gate to the road
        const m=[(G.a[0]+G.b[0])/2,(G.a[1]+G.b[1])/2],cz=centre(m[0]),s=Math.sign(cz-m[1]),len=Math.abs(cz-m[1])-3.3,w=Math.min(G.w,3.4)/2;if(len<.6)continue;B.set([m[0],0,m[1]],[s,0,0],[0,0,s]);const k=Math.max(1,Math.round(len/1.2)),P=(x,z)=>[x,E.groundAt(m[0]+s*x,m[1]+s*z)-.085,z];for(let i=0;i<k;i++){const z0=len*i/k,z1=len*(i+1)/k;B.poly(H.no==='46'||H.no==='70'?'pave':'concrete',[P(-w,z1),P(w,z1),P(w,z0),P(-w,z0)],0xb4b0a6);}}
      if(H.ab&&gates.length){const a=gates[0].a,c=gates.at(-1).b,l=Math.hypot(c[0]-a[0],c[1]-a[1]),U=[(c[0]-a[0])/l,0,(c[1]-a[1])/l];if(l>2){D.set([a[0],E.groundAt(...a)-.12,a[1]],U,[-U[2],0,U[0]]);const st=H.ab===2?0xeceeec:[0x6a4a40,0x3f6a5a,0x7a7f82][R()*3|0];arbour(D,.1,l-.1,-.35,-5.4,2.75,st);if(H.ab===2)for(const s of [-1,1])D.rod([l/2+s*(l/2-.05),2.75,-.1],[l/2,3.25,-.1],.03,st,5);}}
      if(H.thuja&&n){const a=pt(n,n.w[0]-1.4,-1);D.set([a[0],E.groundAt(...a)-.12,a[1]],[1,0,0],[0,0,1]);for(let i=0;i<26;i++){const t=i/26;card(D,'shrub',[(R()-.5)*.35*(1-t),t*2.4,(R()-.5)*.35*(1-t)],1-t*.75,.8,R()*6,0,0x6a8a5a);}}}
    b.shell=toMeshes(B,mat,new THREE.Group());b.det=toMeshes(D,mat,new THREE.Group());for(const m of T.extra)b.det.add(m);b.tick=T.tick;for(const q of [b.shell,b.det])E.scene.add(q);b.det.visible=false;addWalls(T.walls);b.tris=[B.tri(),D.tri()];
  }
  // ---------- poles along both sides, wires between them and to the brackets of the houses
  const POLES=[[-1226,1],[-1181,-1],[-1178,1,1],[-1148,1],[-1137,-1],[-1123,1],[-1106,-1,1],[-1089,1,1],[-1054,-1],[-1052,1],[-1003.4,1],[-973,1],[-961.5,-1],[-941,1,1],[-901,1],[-875.5,-1],[-868,1],[-836,-1],[-833,1],[-796,1,1],[-793,-1],[-762,1]],G0=new THREE.Group();let wires=null,wireMesh=null,done=0,used=0,warm=0;
  function poles(){
    const B=new Bin(),W=[],tops=[[],[]],V=[];
    for(const [x,s,bx] of POLES){const z=centre(x)+(s>0?6.2:x>-930?-4.8:-5.6),y=E.groundAt(x,z)-.12,wood=Math.abs(x*7|0)%3===0,c=wood?0x6a5444:0xb0aa9c,k=wood?'wood':'concrete',X=x+.12*Math.sin(x);if(E.surfaceAt(x,z)==='house')continue;B.rod([x,y-.5,z],[x,y+1.6,z],.15,0xe9e6de,8,'concrete');B.rod([x,y+1.6,z],[X,y+8.2,z],.125,c,8,k);
      for(const q of [7.7,7.1]){B.box('wood',X-.06,y+q,z-.75,X+.06,y+q+.1,z+.75,0x5a4a3c,'fblrtd');for(const p of [-.65,-.25,.25,.65])B.rod([X,y+q+.1,z+p],[X,y+q+.24,z+p],.035,0xe6e8e4,6);}
      if(bx){B.box('metal',x-.2,y+4.4,z-.32,x+.2,y+5.1,z-.12,0xb9bec0);B.rod([x+.1,y+5.1,z-.2],[X,y+7,z-.13],.015,0x222222,4);}
      tops[s>0?0:1].push([X,y,z]);W.push([x-.14,z,x+.14,z,y+8],[x,z-.14,x,z+.14,y+8]);}
    addWalls(W);toMeshes(B,mat,G0);E.scene.add(G0);
    const span=(a,b,sag)=>{let p=a;for(let i=1;i<=10;i++){const t=i/10,q=[mix(a[0],b[0],t),mix(a[1],b[1],t)-sag*4*t*(1-t),mix(a[2],b[2],t)];V.push(...p,...q);p=q;}};
    for(const L of tops){L.sort((a,b)=>a[0]-b[0]);for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];if(b[0]-a[0]>70)continue;for(const [q,k] of [[7.95,-.65],[7.95,-.25],[7.95,.25],[7.95,.65],[7.35,-.25],[7.35,.65]])span([a[0],a[1]+q,a[2]+k],[b[0],b[1]+q,b[2]+k],.35+k*.12);span([a[0],a[1]+6.6,a[2]],[b[0],b[1]+6.6,b[2]],.7);}}
    wires={V,span,tops:tops.flat()};
  }
  function drawWires(){for(;used<drops.length;used++){const p=drops[used],q=wires.tops.reduce((a,b)=>Math.hypot(b[0]-p[0],b[2]-p[2])<Math.hypot(a[0]-p[0],a[2]-p[2])?b:a);wires.span([q[0],q[1]+7.3,q[2]],p,.4);}
    if(wireMesh){wireMesh.geometry.dispose();E.scene.remove(wireMesh);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(wires.V,3));wireMesh=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x1d1f21,transparent:true,opacity:.75}));E.scene.add(wireMesh);}
  (E.canopies||=[]).push((X,Z)=>{let best=-1e9;if(X<-1250||X>-740||Z<-710||Z>-590)return best;for(const q of roofs){const dx=X-q.o[0],dz=Z-q.o[1],x=dx*q.U[0]+dz*q.U[2],z=dx*q.O[0]+dz*q.O[2];if(Math.abs(x)>16||z>1||z<-40)continue;for(const r of q.rs)if(x>r.x0&&x<r.x1&&z<r.z0&&z>r.z1)best=Math.max(best,q.y+r.f(x,z));}return best;});
  const near=lite?85:170,far=lite?620:1250;let age=0;
  return {blocks,get built(){return done===blocks.length;},update(c){
    const all=done===blocks.length;if(++age%4&&all)return;let todo=null,bd=far+150;const hide=!!E.room?.hide;
    for(const b of blocks){const d=Math.max(0,Math.hypot(b.x-c.x,b.z-c.z)-30);if(!b.shell){if(d<bd){bd=d;todo=b;}continue;}b.shell.visible=!hide&&d<far;b.det.visible=!hide&&d<near*(b.det.visible?1.08:1);if(b.tick&&b.det.visible)b.tick(age);}
    if(todo){if(warm<KINDS.length)mat(KINDS[warm++]);else if(!wires)poles();else{build(todo);if(++done===blocks.length||done%4===0)drawWires();}} // one surface or one block per frame
    if(wires){const d=Math.max(0,Math.abs(c.x+980)-240,Math.abs(c.z+650)-10);G0.visible=!hide&&d<far*.5;if(wireMesh)wireMesh.visible=!hide&&d<near*1.5;}
  }};
}
