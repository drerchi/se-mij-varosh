// The six filling stations of the town, after street photographs: outlines of shops and canopies from the map, own signs of every network,
// pumps with hoses, price towers. Signs are drawn here as vector shapes.
import * as THREE from 'three';
import {tint,merge} from './people.js?v=f2e68338';
import {shell} from './places.js?v=f2e68338';
const box=(w,h,d,x,y,z,c)=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c),cyl=(a,b,h,x,y,z,c,s=14)=>tint(new THREE.CylinderGeometry(a,b,h,s).translate(x,y+h/2,z),c);
const BLUE=0x1557a8,GREEN=0x3aa935,CREAM=0xe9e2d0,WHITE=0xf2f3f1,STEEL=0xb4babd;
// island: [x, z, dx, dz (direction of the lane), length, pumps]
export const STATIONS=[
 {id:'okko',at:[-140,-1460],shop:{p:[[-165.3,-1464.6],[-150.2,-1465],[-150,-1456.9],[-149.9,-1451.8],[-165,-1451.4],[-165.2,-1462.6]],h:4.1,c:0xaab0b3,door:[-149.95,-1455.4,1,0],glass:[[-149.92,-1454.4,1,.02,5],[-155,-1451.55,.02,1,8]]},
  roofs:[{p:[[-140.6,-1457.1],[-140.4,-1448],[-130.4,-1448.2],[-131,-1470.8],[-140.9,-1470.6]],h:4.9,t:.75,c:WHITE,line:GREEN}],arch:[-150,-1465,-140.6,-1457],
  isl:[[-135.7,-1455.8,1,0,6,2],[-135.7,-1463.9,1,0,6,2]],bands:[['okkoB',-135.4,-1447.75,0,1,7],['okkoB',-130.1,-1459.5,1,0,7]],logos:[[-140.95,-1450.2,-1,0,1.3]],totem:[-122.6,-1440,.35,1,7.8],
  pave:[[-181,-1482,-112,-1440]],car:[['saloon',-138.5,-1452.4,Math.PI/2],['liftback',-157,-1447.6,Math.PI/2]],pump:GREEN},
 {id:'ukr',at:[-755,-1952],shop:{p:[[-743.2,-1956.9],[-738,-1956.9],[-738,-1946.8],[-743.1,-1946.8]],h:4.2,c:0xc3cad0,door:[-743.2,-1951.8,-1,0],glass:[[-743.2,-1949.2,-1,0,3.4],[-743.2,-1954.6,-1,0,3.2]]},
  roofs:[{p:[[-743.1,-1946.8],[-767.4,-1946.7],[-767.4,-1956.8],[-743.2,-1956.9]],h:4.75,t:1.05,c:BLUE,round:1,funnel:[.94,.3,.5]}],
  isl:[[-761.6,-1951.8,1,0,4.4,1],[-754.8,-1951.8,1,0,4.4,1],[-748.4,-1951.8,1,0,4.4,1]],bands:[['ukrB',-756,-1946.3,0,1,8.4],['ukrB',-756,-1957.3,0,-1,8.4],['prosymo',-767.85,-1951.8,-1,0,5.6]],logos:[[-767.9,-1948,-1,0,.95],[-767.9,-1955.6,-1,0,.95]],totem:[-770.2,-1952.6,0,1,8.2],flags:[[-746,-1938],[-748.4,-1937],[-750.8,-1936]],
  pave:[[-771,-1977,-737,-1920]],car:[['liftback',-752,-1948.9,-Math.PI/2]],pump:BLUE},
 {id:'sun',at:[-780,-2256],shop:{p:[[-768.3,-2262.4],[-771.1,-2266.5],[-766.9,-2269.3],[-762.7,-2263],[-759,-2263.5],[-758,-2255],[-767.3,-2253.9]],h:3.7,c:0xdadfe2,door:[-767.8,-2258.2,-1,.1],glass:[[-767.65,-2255.6,-1,.1,2.4],[-768.05,-2260.7,-1,.1,2.2]]},
  roofs:[{p:[[-794.9,-2278.6],[-788.4,-2279.1],[-787.4,-2267.1],[-794,-2266.6]],h:4.6,t:.8,c:0x2456b8,line:0xf2f3f1},{p:[[-782.3,-2237.2],[-787.3,-2242.2],[-781.8,-2247.7],[-788.1,-2254.1],[-778.7,-2263.4],[-773.9,-2258.6],[-780.2,-2252.3],[-773.7,-2245.7]],h:4.6,t:.8,c:0x2456b8,line:0xf2f3f1}],
  isl:[[-791.2,-2272.8,.08,-1,4.6,1],[-780.6,-2242.6,.7,-.72,4,1],[-781,-2257.6,.7,.72,4.4,1]],bands:[['sunB',-794.8,-2272.6,-1,.05,5],['sunB',-785.25,-2239.3,-.71,.71,4.4]],logos:[],totem:[-807,-2233.4,.8,.6,10.6],
  pave:[[-804,-2284,-770,-2236]],car:[['gle',-776.6,-2254.6,2.35]],pump:0x2456b8},
 {id:'ukr',at:[1066,-3020],shop:{p:[[1068,-3013.9],[1072.1,-3019.6],[1079.3,-3014.4],[1075.2,-3008.7]],h:3.6,c:0xe4e6e4,door:[1070,-3016.8,-.81,-.59],glass:[[1071.4,-3018.7,-.81,-.59,1.8],[1068.8,-3015,-.81,-.59,1.6]]},
  roofs:[{p:[[1066.3,-3011.5],[1074.4,-3022.7],[1063.6,-3030.4],[1055.6,-3019.2]],h:6.1,t:.6,c:BLUE,round:1,funnel:[.9,.22,2]}],
  isl:[[1064.9,-3020.9,.633,-.774,7.4,2]],bands:[],logos:[],totem:[1058.6,-3028.4,.72,.69,8.4],flags:[[1049,-3012],[1046.6,-3010.4],[1044.2,-3008.8]],
  pave:[[1040,-3036,1080,-3002]],car:[['saloon',1061.6,-3018.4,2.46],['bus',1069.6,-3004.6,1.2]],pump:BLUE},
 {id:'elita',at:[-2836,78],roofs:[{p:[[-2821.2,72.5],[-2828.6,64],[-2843.7,64.6],[-2859.2,80.9],[-2843.9,96.6]],h:5.3,t:.85,c:WHITE,line:0x3f9a4a}],isl:[[-2838.4,74.6,.72,.7,5,1],[-2845.6,82.6,.72,.7,5,1],[-2833.6,81.6,.72,.7,5,1]],
  bands:[['elitaB',-2836.2,63.95,.04,-1,7],['elitaB',-2851.6,72.5,-.72,-.69,7]],logos:[],totem:[-2868,51.5,.2,-1,7],pave:[[-2862,58,-2798,64],[-2866,64,-2831,100],[-2831,64,-2816,72]],car:[['saloon',-2838.6,79.6,2.35],['bus',-2822.5,60.6,Math.PI/2]],pump:0x3f9a4a},
 {id:'koleso',at:[2384,910],roofs:[{p:[[2378.7,919.5],[2394.5,917.4],[2392.2,902.5],[2376.6,904.7]],h:5,t:.9,c:0xe0b63c,line:0xf2f3f1}],isl:[[2385.6,911.9,.99,-.13,6,2]],bands:[['kolesoB',2384.5,903.3,-.14,-.99,7],['kolesoB',2377.4,912,-.99,.14,6]],logos:[],
  totem:[2369.5,897.6,.3,-1,6.2],wall:[2341,926,2354,938],pave:[[2347,894,2397,920]],car:[['saloon',2388,907.6,-1.7],['liftback',2362,915.6,.2]],pump:0xc8982a}];
// ---- signs
const CELL={},RR=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();};
const griffin=(g,x,y,s,c)=>{ // the winged lion of ОККО
  g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=c;const P=q=>{g.beginPath();q.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fill();};
  P([[8,34],[14,27],[22,25],[27,30],[33,38],[48,42],[62,41],[72,44],[80,50],[84,60],[94,66],[92,72],[80,69],[74,62],[70,64],[66,74],[74,86],[66,88],[56,74],[54,63],[42,63],[38,72],[28,80],[26,92],[17,92],[20,76],[30,66],[28,56],[20,50],[17,42],[10,41]]);
  for(let i=0;i<5;i++)P([[30+i*2,37],[24+i*7,5+i*3.2],[31+i*7.4,8+i*3.4],[40+i*3.4,38]]); // feathers
  g.strokeStyle=c;g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(80,50);g.bezierCurveTo(98,46,82,34,94,26);g.stroke();g.fillStyle='#2f9a2b';g.beginPath();g.arc(17,33,1.8,0,7);g.fill();g.restore();};
const text=(g,t,x,y,font,c,max,st)=>{g.font=font;g.textAlign='center';g.textBaseline='middle';if(st){g.strokeStyle=st;g.lineWidth=8;g.strokeText(t,x,y,max);}g.fillStyle=c;g.fillText(t,x,y,max);};
const LOGO={
  okko(g){const q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,'#5cc13a');q.addColorStop(1,'#1f8f2c');g.fillStyle='#f4f5f2';g.fillRect(0,0,512,512);RR(g,26,26,460,460,60,q);griffin(g,86,22,3.5,'#fff');text(g,'ОККО',256,412,'900 118px "Arial Black",Arial,sans-serif','#fff',380);},
  ukr(g){g.fillStyle='#123f86';g.fillRect(0,0,512,512);RR(g,40,24,432,352,44,'#f2b04a');g.strokeStyle='#16305e';g.lineWidth=30;g.beginPath();g.ellipse(256,200,158,112,0,0,7);g.stroke();g.lineWidth=36;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(178,130);g.quadraticCurveTo(196,214,262,210);g.moveTo(336,128);g.quadraticCurveTo(312,236,214,282);g.stroke();text(g,'УКРНАФТА',256,440,'900 80px "Arial Black",Arial,sans-serif','#fff',440);},
  sun(g){g.fillStyle='#d8262c';g.fillRect(0,0,512,330);g.fillStyle='#f28a22';g.fillRect(0,330,512,182);g.fillStyle='#fff';g.beginPath();g.moveTo(256,18);g.bezierCurveTo(350,110,372,170,340,236);g.bezierCurveTo(312,308,200,308,172,236);g.bezierCurveTo(140,170,162,110,256,18);g.fill();g.strokeStyle='#d8262c';g.lineWidth=24;g.lineCap='round';for(const [a,b,c] of [[206,190,140],[238,178,108],[270,178,108],[302,190,140]]){g.beginPath();g.moveTo(a+(256-a)*.25,232);g.lineTo(a,c+20);g.stroke();}g.fillStyle='#d8262c';g.beginPath();g.ellipse(256,238,44,34,0,0,7);g.fill();text(g,'SUN OIL',256,424,'italic 900 118px Arial,sans-serif','#fff',460,'#2a1a10');},
  elita(g){g.fillStyle='#f4f6f2';g.fillRect(0,0,512,512);RR(g,30,30,452,452,40,'#3f9a4a');g.fillStyle='#f4c534';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?44:108;g.lineTo(256+Math.cos(a)*r,180+Math.sin(a)*r);}g.fill();text(g,'ЕЛІТА',256,386,'900 124px Arial,sans-serif','#fff',410);},
  koleso(g){g.fillStyle='#e8bd3e';g.fillRect(0,0,512,512);g.lineWidth=46;g.strokeStyle='#1d1e20';g.beginPath();g.arc(256,190,118,0,7);g.stroke();g.lineWidth=16;g.strokeStyle='#8f969a';for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(256,190);g.lineTo(256+Math.cos(a)*94,190+Math.sin(a)*94);g.stroke();}g.fillStyle='#c9ced0';g.beginPath();g.arc(256,190,26,0,7);g.fill();text(g,'КОЛЕСО',256,418,'900 108px Arial,sans-serif','#1d1e20',450);}};
function atlas(){
  const W=2048,c=document.createElement('canvas');c.width=c.height=window.__touch?1280:W;const g=c.getContext('2d');g.scale(c.width/W,c.width/W);const cell=(n,x,y,w,h,f)=>{CELL[n]=[x/W,1-(y+h)/W,w/W,h/W];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f(g);g.restore();};
  LOGO.koleso=KOLESO;const upg=window.__town==='kopani',wog=window.__town==='khust';if(wog)LOGO.koleso=g=>{g.fillStyle='#f4f5f2';g.fillRect(0,0,512,512);RR(g,26,100,460,312,60,'#1d8a3c');text(g,'WOG',256,262,'900 180px "Arial Black",Arial,sans-serif','#fff',400);};
  else if(upg)LOGO.koleso=g=>{g.fillStyle='#f4f5f2';g.fillRect(0,0,512,512);RR(g,26,100,460,312,60,'#0c8a45');text(g,'UPG',256,262,'italic 900 200px "Arial Black",Arial,sans-serif','#fff',400);};
  else if(window.__town)LOGO.koleso=g=>{g.fillStyle='#f4f5f2';g.fillRect(0,0,512,512);RR(g,26,60,460,392,46,'#c8322c');text(g,'М',256,222,'900 250px "Arial Black",Arial,sans-serif','#fff',380);text(g,'МАРКЕТ',256,390,'900 92px Arial,sans-serif','#fff',420);};
  const names=['okko','ukr','sun','elita','koleso'];names.forEach((n,i)=>cell(n,i*400,0,400,400,g=>{g.scale(400/512,400/512);LOGO[n](g);}));
  const P={okko:['PULLS 95','А-95','ДП','ГАЗ'],ukr:['ENERGY 95','А-95','А-92','ДП'],sun:['95','92','ДП','ГАЗ'],elita:['А-95','А-92','ДП','ГАЗ'],koleso:['А-95','А-92','ДП','ГАЗ']},B={okko:'#12522a',ukr:'#123f86',sun:'#f2f3f1',elita:'#2f7a3a',koleso:'#23262a'};
  names.forEach((n,i)=>cell(n+'T',i*300,410,300,1100,g=>{g.fillStyle=B[n];g.fillRect(0,0,300,1100);g.save();g.scale(300/512,300/512);LOGO[n](g);g.restore();const dark=n==='sun';P[n].forEach((t,k)=>{const y=340+k*138;text(g,t,150,y+20,'800 34px Arial,sans-serif',dark?'#1d4f9a':'#fff',270);g.fillStyle='#0c0e10';g.fillRect(34,y+44,232,72);g.font='700 60px "Courier New",monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle=n==='okko'?'#8ff06a':'#ffcf5a';g.fillText(['62.90','59.90','58.50','34.90'][k],150,y+82);});text(g,n==='ukr'?'ENERGY':n==='okko'?'КАВИЛЬ · ХОТ-ДОҐ':'24 / 7',150,960,'italic 900 34px Arial,sans-serif',dark?'#d8262c':'#f2b04a',280);text(g,'МАГАЗИН',150,1030,'800 34px Arial,sans-serif',dark?'#1d4f9a':'#fff',270);}));
  const band=(n,i,bg,t,col,font='900 84px "Arial Black",Arial,sans-serif')=>cell(n,(i%2)*1020,1520+Math.floor(i/2)*128,1016,124,g=>{g.fillStyle=bg;g.fillRect(0,0,1016,124);text(g,t,508,66,font,col,980);});
  band('okkoB',0,'#2f9a2b','ОККО','#ffffff');band('ukrB',1,'#1557a8','УКРНАФТА','#ffffff');band('prosymo',2,'#1557a8','Ласкаво просимо!','#ffffff','800 82px Arial,sans-serif');band('sunB',3,'#2456b8','SUN OIL','#ffffff','italic 900 92px Arial,sans-serif');band('elitaB',4,'#f2f3f1','ЕЛІТА','#2f7a3a');band('kolesoB',5,upg?'#0c8a45':wog?'#1d8a3c':window.__town?'#c8322c':'#e0b63c',upg?'UPG':wog?'WOG':window.__town?'МАРКЕТ':'КОЛЕСО',window.__town?'#ffffff':'#1d1e20');band('shop',6,'#1f2a33','МАГАЗИН','#ffffff','800 80px Arial,sans-serif');band('fire',7,'#f0efea','ВОГНЕНЕБЕЗПЕЧНО!','#c8242a','900 82px Arial,sans-serif');
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
const KOLESO=LOGO.koleso;
const board=(n,w,h,x,y,z,nx,nz)=>{const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv,[a,b,c,d]=CELL[n];for(let i=0;i<4;i++)u.setXY(i,a+u.getX(i)*c,b+u.getY(i)*d);return g.rotateY(Math.atan2(nx,nz)).translate(x,y,z);};
export function createFuel(E,{people,cars,looks,rnd,names}){
  const tex=atlas(),lite=!!window.__touch,signs=[],glass=[],lamps=[],doors=[],bays=[],std=o=>new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,...o}),solid=std({roughness:.62,metalness:.08});
  const ring=(P,top)=>P.forEach((a,i)=>{const b=P[(i+1)%P.length];E.dynamicWalls.push([a[0],a[1],b[0],b[1],top]);}),rot=(L,dx,dz,x,y,z)=>L.map(g=>g.rotateY(Math.atan2(-dz,dx)).translate(x,y,z));
  STATIONS.forEach((s,si)=>{
    const L=[],g=(x,z)=>E.groundAt(x,z)-.12,y0=g(...s.at);
    // canopies: a band around, a pale ceiling with lamps, for Укрнафта a funnel that runs down to the columns
    for(const r of s.roofs){
      const y=y0+r.h,c=r.p.reduce((a,p)=>[a[0]+p[0]/r.p.length,a[1]+p[1]/r.p.length],[0,0]),area=r.p.reduce((a,p,i)=>{const q=r.p[(i+1)%r.p.length];return a+p[0]*q[1]-q[0]*p[1];},0),P=area<0?r.p:[...r.p].reverse(),shp=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1])));
      L.push(tint(new THREE.ExtrudeGeometry(shp,{depth:r.t-(r.round?.6:0),bevelEnabled:!!r.round,bevelSize:.34,bevelThickness:.3,bevelSegments:4}).rotateX(-Math.PI/2).translate(0,y+(r.round?.3:0),0),r.c));
      if(r.line)P.forEach((a,i)=>{const b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);L.push(tint(new THREE.BoxGeometry(l+.06,.14,.06).rotateY(Math.atan2(-(b[1]-a[1]),b[0]-a[0])).translate((a[0]+b[0])/2,y+.12,(a[1]+b[1])/2),r.line));});
      const ins=(k,h)=>P.map(p=>[c[0]+(p[0]-c[0])*k,h,c[1]+(p[1]-c[1])*k]),quad=(A,B,col)=>{const v=[];A.forEach((a,i)=>{const j=(i+1)%A.length;v.push(...a,...B[i],...A[j],...A[j],...B[i],...B[j]);});const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(v,3));q.computeVertexNormals();return tint(q,col);},cap=(k,h,col)=>tint(new THREE.ShapeGeometry(new THREE.Shape(ins(k,h).map(p=>new THREE.Vector2(p[0],-p[2])))).rotateX(-Math.PI/2).translate(0,h,0),col);
      if(r.funnel){const [a,b,d]=r.funnel;L.push(cap(.999,y-.005,CREAM),quad(ins(a,y-.02),ins(b,y-d),CREAM),cap(b,y-d,CREAM));}else L.push(cap(.985,y-.02,CREAM));
      for(const k of [.35,.72])P.forEach((p,i)=>{const q=P[(i+1)%P.length],m=[(p[0]+q[0])/2,(p[1]+q[1])/2],d=r.funnel?r.funnel[2]*Math.max(0,(r.funnel[0]-k)/(r.funnel[0]-r.funnel[1])):0;lamps.push(new THREE.BoxGeometry(.6,.05,.6).translate(c[0]+(m[0]-c[0])*k,y-d-.06,c[1]+(m[1]-c[1])*k));});
      const inside=(x,z)=>{let o=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>z)!==(P[j][1]>z)&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])o=!o;return o;};(E.canopies||=[]).push((x,z)=>inside(x,z)?y+r.t:-1e9);
    }
    if(s.arch){ // the vaulted glass roof between shop and canopy
      const [x0,z0,x1,z1]=s.arch,w=x1-x0,xm=(x0+x1)/2,v=[],A=12;for(let i=0;i<=A;i++){const a=Math.PI*i/A;v.push([xm-Math.cos(a)*w/2,y0+4.5+Math.sin(a)*2.5]);}
      for(let z=z0;z<=z1+.01;z+=(z1-z0)/6)for(let i=0;i<A;i++){const [a,b]=v[i],[c,d]=v[i+1],l=Math.hypot(c-a,d-b);L.push(tint(new THREE.BoxGeometry(l,.09,.07).rotateZ(Math.atan2(d-b,c-a)).translate((a+c)/2,(b+d)/2,z),WHITE));}
      const q=[];for(let i=0;i<A;i++){const [a,b]=v[i],[c,d]=v[i+1];q.push(a,b,z0,a,b,z1,c,d,z0,c,d,z0,a,b,z1,c,d,z1);}const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(q,3));gg.computeVertexNormals();const m=new THREE.Mesh(gg,new THREE.MeshStandardMaterial({color:0xe6eef0,transparent:true,opacity:.42,roughness:.25,side:THREE.DoubleSide,depthWrite:false}));E.scene.add(m);
    }
    // the shop: panels, glass front with frames, a sign over the door
    if(s.shop){const S=s.shop,ys=Math.min(...S.p.map(p=>g(...p)));L.push(shell(S.p,ys-.3,S.h+.3,S.c,0x8d9294,.02),shell(S.p,ys+S.h,.3,S.c,0x8d9294,.1));ring(S.p,ys+S.h+.3);
      S.p.forEach((a,i)=>{const b=S.p[(i+1)%S.p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(l/1.2);for(let k=1;k<n;k++)L.push(box(.03,S.h-.1,.03,a[0]+(b[0]-a[0])*k/n,ys+S.h/2,a[1]+(b[1]-a[1])*k/n,0x868d90));});
      for(const [x,z,nx,nz,w] of S.glass){const q=Math.atan2(nx,nz),place=o=>o.rotateY(q).translate(x+nx*.06,ys,z+nz*.06);glass.push(place(new THREE.BoxGeometry(w,2.3,.05).translate(0,1.55,0)));for(let k=0;k<=Math.round(w/1.2);k++)L.push(place(box(.07,2.4,.09,-w/2+k*w/Math.round(w/1.2),1.55,.02,WHITE)));L.push(place(box(w,.08,.09,0,.38,.02,WHITE)),place(box(w,.08,.09,0,2.72,.02,WHITE)));}
      {const [x,z,nx,nz]=S.door,q=Math.atan2(nx,nz),place=o=>o.rotateY(q).translate(x+nx*.09,ys,z+nz*.09);glass.push(place(new THREE.BoxGeometry(1.5,2.25,.06).translate(0,1.14,0)));for(const k of [-.78,0,.78])L.push(place(box(.07,2.35,.11,k,1.17,.02,0xe3e6e6)));L.push(place(box(1.64,.08,.11,0,2.34,.02,0xe3e6e6)),place(box(.03,.5,.05,.12,1.1,.08,STEEL)),place(box(1.9,.02,1.1,0,.02,.6,0x3a3d40)),place(box(3.4,.1,1.2,0,2.78,.5,s.pump)));
        signs.push(board('shop',3.2,.42,x+nx*.16,ys+3.16,z+nz*.16,nx,nz));for(let k=0;k<2;k++)L.push(place(box(.5,1.5,.45,1.55+k*.6,.75,.35,[0xc8242a,0x1f6fc0][k])),place(box(.42,1.1,.02,1.55+k*.6,.85,.59,0xdfe8ec)));
        doors.push({x:x+nx*1.5,z:z+nz*1.5,s});const p=people.add(looks.cashier(rnd('fuel'+si)),x+nx*.95-nz*1.3,ys,z+nz*.95+nx*1.3,Math.atan2(nx,-nz));Object.assign(p,{kind:'woman',name:names.cashier,sell:1,fuel:1});}}
    // pump islands
    for(const [x,z,dx,dz,l,n] of s.isl){const y=g(x,z),G=[box(l,.18,1.25,0,.09,0,0xc9c6bd),box(l+.04,.1,1.3,0,.05,0,0xf2f2ee)],bay=s.roofs.map(r=>r).sort((a,b)=>Math.hypot(a.p[0][0]-x,a.p[0][1]-z)-Math.hypot(b.p[0][0]-x,b.p[0][1]-z))[0],top=bay.h-(bay.funnel?.[2]||0)-.02;
      for(const k of l>5?[-l*.22,l*.22]:[0]){G.push(cyl(.2,.2,top,k,0,0,0xe6e7e4,18),cyl(.3,.34,.35,k,.16,0,0xd3d4d0,18));for(const f of [-1,1])for(const o of [0])signs.push(...rot([board(s.id,.95,.95,k+o,2.95,f*.27,0,f)],dx,dz,x,y,z));G.push(box(1,1.25,.5,k,2.95,0,s.pump));}
      for(let i=0;i<n;i++){const u=n>1?(i?1:-1)*l*.4:l*.33;G.push(box(.86,1.7,.52,u,1.03,0,0xe9ebea),box(.88,.34,.54,u,1.72,0,s.pump),box(.88,.12,.54,u,.26,0,0x3a3d40));for(const f of [-1,1]){G.push(box(.6,.32,.02,u,1.36,f*.27,0x101416),box(.5,.05,.022,u,1.42,f*.272,0x9ff07a),box(.38,.05,.022,u,1.32,f*.272,0x9ff07a));
          for(let q=0;q<3;q++){const a=u-.28+q*.28,col=[0x2f9a2b,0x1d56a5,0x1c1d1f][q];G.push(box(.07,.2,.1,a,1.02,f*.3,col),box(.04,.13,.05,a,.9,f*.34,0x9a9fa2));if(!lite)G.push(tint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(a,.95,f*.34),new THREE.Vector3(a+.03,.45,f*.44),new THREE.Vector3(a+.1,.5,f*.4),new THREE.Vector3(a+.12,1.5,f*.29)]),14,.014,5),0x17181a));}}}
      G.push(cyl(.17,.14,.7,-l*.46,.18,0,0x3f6f4a),cyl(.07,.07,.5,l*.47,.2,.35,0xc8242a,10));for(const e of [-1,1])G.push(tint(new THREE.TorusGeometry(.5,.045,7,16,Math.PI).rotateY(Math.PI/2).translate(e*(l/2-.08),.15,0),0xe8c02e));
      L.push(...rot(G,dx,dz,x,y,z));const w=.68;ring([[-l/2,-w],[l/2,-w],[l/2,w],[-l/2,w]].map(([a,b])=>[x+dx*a-dz*b,z+dz*a+dx*b]),y+2);for(const f of [-1,1])bays.push({x:x-dz*f*2.4,z:z+dx*f*2.4,s});}
    for(const [n,x,z,nx,nz,w] of s.bands){const r=s.roofs[0],q=Math.hypot(nx,nz);signs.push(board(n,w,Math.min(r.t*.78,w*.124),x+nx/q*.1,y0+r.h+r.t*.55,z+nz/q*.1,nx/q,nz/q));}
    for(const [x,z,nx,nz,w] of s.logos)signs.push(board(s.id,w,w,x+nx*.06,y0+s.roofs[0].h+s.roofs[0].t*.5,z+nz*.06,nx,nz));
    { // the price tower
      const [x,z,nx,nz,h]=s.totem,q=Math.hypot(nx,nz),ax=nx/q,az=nz/q,y=g(x,z),w=(h-.7)*300/1100,G=[box(w+.12,h-.5,.3,0,.6+(h-.5)/2,0,0xdfe2e2),cyl(.13,.13,h+.25,-w/2-.17,0,0,STEEL,16),cyl(.13,.13,h+.25,w/2+.17,0,0,STEEL,16),box(w+1,.4,.95,0,.2,0,0xb9b7b0)];
      L.push(...G.map(o=>o.rotateY(Math.atan2(ax,az)).translate(x,y,z)));for(const f of [-1,1])signs.push(board(s.id+'T',w,h-.7,x+ax*.17*f,y+.7+(h-.7)/2,z+az*.17*f,ax*f,az*f));ring([[-w/2-.4,-.4],[w/2+.4,-.4],[w/2+.4,.4],[-w/2-.4,.4]].map(([a,b])=>[x+az*a+ax*b,z-ax*a+az*b]),y+h);}
    for(const [k,[x,z]] of (s.flags||[]).entries()){const y=g(x,z);L.push(cyl(.045,.07,8,x,y,z,0xd8dcdd,10));const c=k===1?[0x1f6fc0,0xf4c534]:[0xf2b04a,0xf2b04a];for(let j=0;j<2;j++)L.push(tint(new THREE.PlaneGeometry(1.6,.5,8,1).translate(.85,0,0),c[j]).translate(x,y+7.5-j*.5,z));}
    if(s.wall){const [a,b,c,d]=s.wall,l=Math.hypot(c-a,d-b),y=g(a,b),q=Math.atan2(-(d-b),c-a);L.push(box(l,1.5,.25,0,.75,0,0xf0efea).rotateY(q).translate((a+c)/2,y,(b+d)/2));const nx=(d-b)/l,nz=-(c-a)/l;signs.push(board('fire',l*.8,l*.1,(a+c)/2+nx*.14,y+.85,(b+d)/2+nz*.14,nx,nz));E.dynamicWalls.push([a,b,c,d,y+1.5]);}
    const m=new THREE.Mesh(merge(L),solid);m.castShadow=m.receiveShadow=true;E.scene.add(m);
    for(const [type,x,z,h] of s.car)cars.add(type,x,z,h,new THREE.Color([0x15171a,0x22395f,0xf1f1ee,0x1b1d21,0xe8e8e4][(si+type.length)%5]),true);
    if(!lite){const [x,z,dx,dz]=s.isl[0],p=people.add(looks.man(rnd('pumpman'+si)),x-dz*1.5+dx*1.8,g(x,z),z+dx*1.5+dz*1.8,Math.random()*6);Object.assign(p,{kind:'man',name:names.pump,sell:1,fuel:1});}
  });
  if(!STATIONS.length)return {list:[],pave:[],near:()=>null};
  const flat=A=>merge(A.map(q=>tint(q,0xffffff))),gm=new THREE.Mesh(flat(glass),new THREE.MeshStandardMaterial({color:0x2a3a44,roughness:.08,metalness:.35,envMap:E.envTex,envMapIntensity:1.4}));E.scene.add(gm);
  E.scene.add(new THREE.Mesh(flat(lamps),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff4dc,emissiveIntensity:.8})));
  {const n=signs.length,P=new Float32Array(n*12),N=new Float32Array(n*12),U=new Float32Array(n*8),I=[];signs.forEach((q,i)=>{P.set(q.attributes.position.array,i*12);N.set(q.attributes.normal.array,i*12);U.set(q.attributes.uv.array,i*8);for(const k of q.index.array)I.push(k+i*4);});const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(P,3));q.setAttribute('normal',new THREE.BufferAttribute(N,3));q.setAttribute('uv',new THREE.BufferAttribute(U,2));q.setIndex(I);E.scene.add(new THREE.Mesh(q,new THREE.MeshStandardMaterial({map:tex,roughness:.45,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.18,polygonOffset:true,polygonOffsetFactor:-1})));}
  return {list:STATIONS,pave:STATIONS.flatMap(s=>s.pave),
    near(x,z,car){let b=null,d=car?3.6:2.2;for(const q of car?bays:doors){const e=Math.hypot(q.x-x,q.z-z);if(e<d){d=e;b=q;}}return b;}};
}
