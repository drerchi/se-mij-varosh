// The body of «Шаркань-2», the administrator's flying motorcycle: our own drawing. Black lacquer, long beak, swept blades, red light in the seams.
// The skins are lofts: rounded cross-sections strung along a line. Forward is +x; seat, bars and pegs stand where the rider's pose expects them.
import * as THREE from 'three';
const K=0x060607,C=0x141416,M=0x5d6166,TAU=Math.PI*2;
const paint=(g,hex)=>{const c=new THREE.Color(hex),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g;};
function join(L){ // one geometry out of many
  const P=[],N=[],C_=[];for(const g0 of L){const g=g0.index?g0.toNonIndexed():g0;P.push(g.attributes.position.array);N.push(g.attributes.normal.array);C_.push(g.attributes.color.array);}
  const cat=A=>{const o=new Float32Array(A.reduce((s,a)=>s+a.length,0));let i=0;for(const a of A){o.set(a,i);i+=a.length;}return o;},g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(cat(P),3));g.setAttribute('normal',new THREE.BufferAttribute(cat(N),3));g.setAttribute('color',new THREE.BufferAttribute(cat(C_),3));return g;
}
const smooth=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
// S: [x, middle y, middle z, half width, up, down, sharpness (1 = diamond, 2 = round)]
function loft(S,hex,steps=6,n=20){
  const R=[];for(let i=0;i<S.length-1;i++)for(let k=0;k<steps;k++){const t=k/steps,a=S[Math.max(0,i-1)],b=S[i],c=S[i+1],d=S[Math.min(S.length-1,i+2)];R.push(b.map((_,j)=>j===0?b[0]+(c[0]-b[0])*t:j>2?Math.max(.002,smooth(a[j],b[j],c[j],d[j],t)):smooth(a[j],b[j],c[j],d[j],t)));}R.push(S.at(-1));
  const P=[],ix=[];for(const [x,y,z,w,u,l,e] of R)for(let i=0;i<n;i++){const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a),p=2/e;P.push(x,y+Math.sign(s)*Math.pow(Math.abs(s),p)*(s>0?u:l),z+Math.sign(c)*Math.pow(Math.abs(c),p)*w);}
  for(let r=0;r<R.length-1;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n,c=a+n,d=b+n;ix.push(a,b,c,b,d,c);}
  for(const [r,f] of [[0,0],[R.length-1,1]]){const o=P.length/3;P.push(R[r][0],R[r][1],R[r][2]);for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n;f?ix.push(o,a,b):ix.push(o,b,a);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();return paint(g,hex);
}
// A thin blade: outline [x,z] at the root plane, height by z, thicker in the middle.
function blade(L,y,rise,th,hex){
  const P=[],n=L.length,cx=L.reduce((s,p)=>s+p[0],0)/n,cz=L.reduce((s,p)=>s+p[1],0)/n,Y=z=>y+rise*(Math.abs(z)-Math.abs(L[0][1])),ix=[];
  for(const [x,z] of L)P.push(x,Y(z),z);P.push(cx,Y(cz)+th,cz,cx,Y(cz)-th,cz);for(let i=0;i<n;i++){const j=(i+1)%n;ix.push(n,i,j,n+1,j,i);}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(ix);g=g.toNonIndexed();g.computeVertexNormals();return paint(g,hex);
}
const rod=(a,b,r,hex,r2=r,s=12)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),l=d.length(),g=new THREE.CylinderGeometry(r2,r,l,s,1).translate(0,l/2,0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())).translate(...a);return paint(g,hex);};
const ring=(r,t,x,y,z,hex)=>paint(new THREE.TorusGeometry(r,t,10,28).rotateY(Math.PI/2).translate(x,y,z),hex),disc=(r,x,y,z,hex)=>paint(new THREE.CylinderGeometry(r,r,.012,24).rotateZ(Math.PI/2).translate(x,y,z),hex);
export const NOZZLE=[-1.36,.52,.37];
// {gloss, dull, glow}: three skins, three materials
export function dragon(){
  const gloss=[],dull=[],glow=[];
  // the spine: beak, hump of the tank, saddle, tail like a stinger
  gloss.push(loft([[2.02,.5,0,.012,.01,.01,1.5],[1.72,.55,0,.07,.045,.04,1.5],[1.3,.64,0,.145,.105,.085,1.55],[.85,.75,0,.2,.17,.15,1.6],[.42,.8,0,.215,.2,.2,1.65],[.1,.78,0,.19,.17,.21,1.7],[-.2,.72,0,.15,.11,.2,1.8],[-.55,.76,0,.15,.12,.17,1.75],[-.95,.9,0,.12,.09,.12,1.6],[-1.4,1.05,0,.05,.045,.05,1.5],[-1.72,1.15,0,.008,.01,.01,1.5]],K,7,24));
  // the belly keel and the lower jaw
  dull.push(loft([[1.5,.46,0,.03,.03,.02,1.5],[1.05,.5,0,.1,.09,.06,1.6],[.5,.48,0,.15,.14,.13,1.7],[-.1,.46,0,.15,.15,.14,1.7],[-.7,.5,0,.12,.12,.1,1.6],[-1.15,.56,0,.03,.04,.03,1.5]],C,5,18));
  dull.push(loft([[-.02,.9,0,.07,.03,.05,2],[-.22,.88,0,.135,.05,.05,2.1],[-.48,.9,0,.14,.05,.05,2.1],[-.75,.98,0,.09,.05,.05,2]],0x0b0b0c,5,18)); // saddle
  gloss.push(loft([[1.12,.84,0,.02,.015,.03,1.3],[.8,.97,0,.1,.035,.08,1.35],[.5,1.09,0,.13,.035,.1,1.4],[.34,1.17,0,.115,.012,.05,1.5]],0x020203,6,18)); // the visor, a wedge rising towards the rider
  gloss.push(blade([[1.35,0],[.95,.045],[.6,.02],[.95,-.045]],.775,0,.05,C)); // a ridge down the forehead
  for(const s of [-1,1]){
    // cheeks: two fangs beside the beak, with the light between them
    gloss.push(loft([[1.86,.44,s*.1,.01,.01,.01,1.4],[1.5,.5,s*.16,.035,.06,.035,1.5],[1.05,.58,s*.25,.05,.115,.08,1.5],[.6,.62,s*.31,.055,.14,.13,1.6],[.15,.6,s*.33,.045,.1,.13,1.6],[-.1,.58,s*.31,.01,.03,.04,1.5]],K,6,16));
    glow.push(rod([1.05,.755,s*.19],[.35,.93,s*.2],.0065,0xff2415,.0065,6));glow.push(rod([-.75,.82,s*.135],[-1.5,1.085,s*.035],.007,0xff2415,.005,6));
    // narrow eyes under heavy brows
    glow.push(loft([[1.6,.6,s*.075,.004,.004,.004,1.4],[1.47,.632,s*.105,.012,.02,.014,1.4],[1.3,.675,s*.142,.012,.022,.012,1.4],[1.2,.705,s*.16,.003,.004,.004,1.4]],0xff3018,4,10));
    gloss.push(loft([[1.68,.592,s*.05,.008,.006,.006,1.3],[1.45,.672,s*.1,.03,.018,.014,1.3],[1.2,.745,s*.155,.036,.026,.018,1.3],[.98,.84,s*.21,.02,.03,.012,1.3],[.8,.93,s*.25,.004,.006,.006,1.3]],K,5,12));
    // guns in the jaw, scales on the flank, intake slats
    dull.push(rod([.9,.5,s*.115],[1.72,.475,s*.115],.014,M,.012),rod([1.6,.478,s*.115],[1.76,.474,s*.115],.021,0x1d1e20,.021,10));
    for(let i=0;i<4;i++)gloss.push(blade([[.34-i*.2,s*.2],[.12-i*.2,s*(.3-.012*i)],[-.02-i*.2,s*.2]],.79-i*.012,-.75,.016,C));
    for(let i=0;i<4;i++)dull.push(rod([.318,NOZZLE[1]-.08+i*.053,s*NOZZLE[2]-.085],[.318,NOZZLE[1]-.08+i*.053,s*NOZZLE[2]+.085],.006,0x2b2c2f,.006,6));
    // engines: long shells, open mouths, bright throats
    const z=s*NOZZLE[2],y=NOZZLE[1];
    gloss.push(loft([[.3,y,z,.115,.115,.115,2],[.1,y+.005,z,.142,.15,.145,2],[-.35,y+.01,z,.158,.172,.158,2],[-.85,y,z,.145,.152,.148,2],[-1.18,y,z,.12,.12,.12,2]],K,6,22));
    dull.push(ring(.108,.018,.31,y,z,M),disc(.1,.315,y,z,0x020202),loft([[.42,y,z,.004,.004,.004,2],[.33,y,z,.04,.04,.04,2]],M,3,12),ring(.112,.02,-1.2,y,z,M),rod([-1.18,y,z],[-1.36,y,z],.118,0x2b2c2f,.088,24),ring(.088,.01,-1.36,y,z,0x8b8176));for(let i=0;i<5;i++)dull.push(ring(.1475-.006*i,.006,-.8-i*.075,y,z,0x26272a));glow.push(disc(.08,-1.35,y,z,0xff5a1c));glow.push(rod([.14,y+.02,z+s*.146],[-.8,y+.02,z+s*.15],.006,0xff2415,.006,6));
    // blades: swept wings with a kink, small canards at the beak, twin fins
    gloss.push(blade([[.1,s*.48],[-.42,s*1.02],[-1.02,s*1.3],[-.98,s*1.02],[-.86,s*.5]],.56,-.16,.022,K));gloss.push(blade([[-.5,s*.9],[-1.02,s*1.3],[-1.3,s*1.34],[-1.0,s*1.0]],.5,.5,.012,C));glow.push(rod([-.43,.472,s*1.025],[-1.02,.427,s*1.302],.006,0xff2415,.006,6));
    gloss.push(blade([[1.28,s*.14],[1.0,s*.46],[.82,s*.5],[.92,s*.2]],.6,-.12,.014,K));
    {const g=blade([[-.72,0],[-1.28,.34],[-1.5,.36],[-1.18,0]],0,0,.012,K);g.rotateX(-Math.PI/2);g.rotateX(s*.42);g.translate(0,.62,s*.4);gloss.push(g);}
    // launchers tucked under the cheeks
    dull.push(rod([.02,.36,s*.27],[.86,.37,s*.27],.062,0x101012,.055,16));for(const [a,b] of [[.024,.024],[-.024,.024],[.024,-.024],[-.024,-.024]])dull.push(rod([.85,.37+a,s*.27+b],[.885,.37+a,s*.27+b],.017,0x000000,.017,8));
    // bars, pegs, skids
    dull.push(rod([.42,.96,s*.08],[.31,1.08,s*.13],.014,M),rod([.31,1.08,s*.12],[.29,1.085,s*.33],.013,0x222325),rod([.303,1.082,s*.19],[.288,1.086,s*.335],.019,0x050505),rod([-.1,.33,s*.13],[-.1,.32,s*.26],.013,M),rod([.55,.36,s*.12],[.5,.06,s*.24],.013,M),rod([-.65,.4,s*.12],[-.7,.06,s*.24],.013,M),rod([.86,.13,s*.24],[.66,.06,s*.24],.014,C),rod([.66,.06,s*.24],[-.98,.06,s*.24],.014,C),rod([-.98,.06,s*.24],[-1.14,.12,s*.24],.014,C));
  }
  // plates along the tail, like the crest of a dragon
  for(let i=0;i<5;i++){const x=-.72-i*.17,y=.93+i*.055,h=.1-.012*i;const g=blade([[x+.1,0],[x-.12,h*1.35],[x-.1,0]],0,0,.012,C);g.rotateX(-Math.PI/2).translate(0,y,0);gloss.push(g);}
  return {gloss:join(gloss),dull:join(dull),glow:join(glow)};
}
