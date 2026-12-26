// What the soles really touch. The town's asphalt, pavements and slabs lie a few centimetres above the bare ground that
// walking is counted on; here every paving close to the player becomes a small height map, and people.js puts the feet on it.
const FLAT=new Set([2,3]),STEP=new Set([0,1]); // pavings; steps, porches and low slabs that belong to houses
export function makeFeet({groundAt,lite}){
  const cell=lite?.5:.25,sheets=[],still=[];let near=[],age=0;
  // Triangles lying flat close above the ground -> heights over the ground in units of 2 mm, 0 = nothing there.
  function sheet(P,st,I,n,sx,sy,sz,ox,oy,oz){
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const count=I?I.length:n,at=i=>(I?I[i]:i)*st;
    for(let i=0;i<count;i++){const a=at(i),x=P[a]*sx+ox,z=P[a+2]*sz+oz;if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;}
    const W=Math.ceil((x1-x0)/cell)+1,H=Math.ceil((z1-z0)/cell)+1;if(!(W>0&&H>0)||W*H>4e6)return null;const g=new Uint8Array(W*H);let used=0;
    for(let i=0;i+2<count;i+=3){
      const a=at(i),b=at(i+1),c=at(i+2),ax=P[a]*sx+ox,ay=P[a+1]*sy+oy,az=P[a+2]*sz+oz,bx=P[b]*sx+ox,by=P[b+1]*sy+oy,bz=P[b+2]*sz+oz,cx=P[c]*sx+ox,cy=P[c+1]*sy+oy,cz=P[c+2]*sz+oz;
      const den=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(den)<1e-4)continue;
      const top=Math.max(ay,by,cy),low=Math.min(ay,by,cy),wide=Math.max(Math.abs(ax-bx),Math.abs(bx-cx),Math.abs(ax-cx),Math.abs(az-bz),Math.abs(bz-cz),Math.abs(az-cz));if(top-low>wide*.6)continue;
      const base=groundAt((ax+bx+cx)/3,(az+bz+cz)/3)-.12;if(low>base+3||top<base-3)continue; // a flat roof
      const i0=Math.max(0,Math.ceil((Math.min(ax,bx,cx)-x0)/cell-.5)),i1=Math.min(W-1,Math.floor((Math.max(ax,bx,cx)-x0)/cell-.5)),j0=Math.max(0,Math.ceil((Math.min(az,bz,cz)-z0)/cell-.5)),j1=Math.min(H-1,Math.floor((Math.max(az,bz,cz)-z0)/cell-.5));
      for(let j=j0;j<=j1;j++)for(let q=i0;q<=i1;q++){const x=x0+(q+.5)*cell,z=z0+(j+.5)*cell,u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/den,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/den;if(u<-.001||v<-.001||u+v>1.001)continue;
        const h=u*ay+v*by+(1-u-v)*cy-groundAt(x,z)+.12;if(h<.01||h>.5)continue;const k=Math.min(255,Math.round(h*500)),o=j*W+q;if(k>g[o]){g[o]=k;used++;}}
    }
    return used?{x0,z0,x1,z1,W,H,g}:null;
  }
  const flat=t=>(FLAT.has(t.kind)||STEP.has(t.kind))&&!t.layer;
  return {
    // Phones forget the triangles after upload, so there the map is made at once; elsewhere when the player comes near.
    tile(t,pos,ix){if(!flat(t))return;if(lite&&FLAT.has(t.kind))t.feet=sheet(pos,4,ix,0,t.s,t.s,t.s,t.x,t.y,t.z);else{t.feet=undefined;t.feetSrc=[pos,ix];}sheets.push(t);},
    drop(t){if(!flat(t))return;const i=sheets.indexOf(t);if(i>=0)sheets.splice(i,1);t.feet=t.feetSrc=null;age=0;},
    // The whole world is counted from another origin now.
    shift(dx,dy,dz){for(const s of [...sheets.map(t=>t.feet),...still])if(s&&!s.moved){s.moved=1;s.x0+=dx;s.x1+=dx;s.z0+=dz;s.z1+=dz;}for(const s of sheets)if(s.feet)delete s.feet.moved;for(const s of still)delete s.moved;age=0;},
    clearGame(){still.length=0;near=[];age=0;},
    // Pavings laid by the game itself.
    mesh(m){const k=m.material?.defines?.KIND,g=m.geometry;if(!FLAT.has(k)||m.userData.tile||m.userData.feet||m.isInstancedMesh||!g?.attributes.position?.array?.length)return;m.userData.feet=1;m.updateWorldMatrix(true,false);const e=m.matrixWorld.elements;if(Math.abs(e[2])+Math.abs(e[8])+Math.abs(e[1])>1e-3)return;
      const p=g.attributes.position,s=sheet(p.array,p.itemSize,g.index?.array,p.count,e[0],e[5],e[10],e[12],e[13],e[14]);if(s)still.push(s);},
    update(dt,x,z){if((age-=dt)>0)return;age=.35;near=[];const R=70,ok=s=>s.x0-R<x&&s.x1+R>x&&s.z0-R<z&&s.z1+R>z;let work=0;
      for(const t of sheets){if(t.feet===null)continue;const d=Math.hypot(t.x-x,t.z-z);if(d>t.r+R)continue;if(t.feet===undefined){if(work>2){age=0;continue;}work++;const [p,i]=t.feetSrc;t.feet=sheet(p,4,i,0,t.s,t.s,t.s,t.x,t.y,t.z);t.feetSrc=null;}if(t.feet&&ok(t.feet))near.push(t.feet);}
      for(const s of still)if(ok(s))near.push(s);},
    // Height of the paving over the bare ground; 0 on grass or far from the player.
    over(x,z){let k=0;for(const s of near){if(x<s.x0||x>s.x1||z<s.z0||z>s.z1)continue;const v=s.g[Math.min(s.H-1,(z-s.z0)/cell|0)*s.W+Math.min(s.W-1,(x-s.x0)/cell|0)];if(v>k)k=v;}return k/500;},
    get size(){return [near.length,sheets.length,still.length];},
  };
}
