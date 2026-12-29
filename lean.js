// Phones have little memory: Safari closes a page that takes too much. This file keeps the game small there.
// 1. Normals and colours of still things take 4 bytes instead of 12.  2. What the graphics chip already holds is not kept twice.
import * as THREE from 'three';
const NONE=new Float32Array(0),done=new WeakSet();
const pack=(a,T,k)=>{const n=a.count,b=new T(n*4),m=a.itemSize;for(let i=0;i<n;i++){b[i*4]=Math.round(a.getX(i)*k);b[i*4+1]=Math.round(a.getY(i)*k);b[i*4+2]=Math.round(a.getZ(i)*k);}return new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(b,4),m,0,true);};
export const forget=a=>{const d=a.isInterleavedBufferAttribute?a.data:a;d.onUpload(function(){this.array=NONE;});};
export function slim(o){
  const g=o.geometry;if(!g||done.has(g)||!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh)return;const A=g.attributes,p=A.position;if(!p||p.count<400||g.isInstancedBufferGeometry||Object.keys(g.morphAttributes).length)return;if(!(p.data||p).array.length)return; // already only on the graphics chip
  for(const a of Object.values(A))if(a.usage!==THREE.StaticDrawUsage&&!a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute)return;
  done.add(g);if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingBox)g.computeBoundingBox();
  if(A.normal?.array instanceof Float32Array)g.setAttribute('normal',pack(A.normal,Int8Array,127));
  const c=A.color;if(c?.array instanceof Float32Array&&c.itemSize===3){let top=0;for(const v of c.array)if(v>top)top=v;if(top<=1.001)g.setAttribute('color',pack(c,Uint8Array,254.9));}
  if(g.index&&g.index.array instanceof Uint32Array&&p.count<65536)g.setIndex(new THREE.BufferAttribute(new Uint16Array(g.index.array),1));
}
// After a picture is on the graphics chip its canvas is only a second copy. Called every few seconds; a picture is let go
// when it was seen uploaded and unchanged twice.
const seen=new WeakMap(),MAPS=['map','normalMap','emissiveMap','alphaMap','roughnessMap'];
export function letGo(scene,renderer){
  const L=new Map();scene.traverse(o=>{const m=o.material;if(!m)return;for(const q of Array.isArray(m)?m:[m])for(const k of MAPS){const t=q[k];if(t?.image)L.has(t.source)?L.get(t.source).add(t):L.set(t.source,new Set([t]));}});let n=0;
  for(const [s,T] of L){const i=s.data,cv=i instanceof HTMLCanvasElement,im=i instanceof HTMLImageElement;if(!cv&&!im)continue;let ok=true;for(const t of T)if(renderer.properties.get(t).__version!==t.version||t.version===0)ok=false;
    if(!ok){seen.delete(s);continue;}const v=[...T].reduce((a,t)=>a+t.version,s.version);if(seen.get(s)!==v){seen.set(s,v);continue;}
    s.data={width:i.width||i.naturalWidth,height:i.height||i.naturalHeight};if(cv)i.width=i.height=0;n++;}
  return n;
}
