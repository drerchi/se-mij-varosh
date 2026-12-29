// One world out of several maps. Every map (region) is built round its own origin; here stands where that origin lies in the axes of Vynohradiv
// (metres east, metres up, metres south; from citytools/world_seams.py, so that the main roads run on without a step) and which land it draws.
export const REG={
  v:{town:'vynohradiv',dir:'',at:[0,0,0],own:[[-3050,-5590,2700,3490],[2700,-2350,5590,3490],[-3990,-5590,-3050,-1500],[-3990,2200,-3050,3490]],box:[-3990,-5590,5590,3490]},
  p:{town:'pidvyn',dir:'pidvyn',at:[-4700,-9.35,50],own:[[-7000,-1500,-3050,2200]],box:[-7000,-1500,-3050,2200]},
  k:{town:'kopani',dir:'kopani',at:[6311.94,51.17,-5732.98],own:[[2700,-10700,11700,-2350],[2400,-10700,2700,-5540]],box:[2400,-10700,11700,-2350]},
  h:{town:'khust',dir:'khust',at:[15490.92,16.46,-4600],own:[[11700,-10140,21030,-1160]],box:[11700,-10140,21030,-1160]},
  m:{town:null,dir:'mizh',at:[2397.84,56.19,-13400],own:[[-1540,-15700,7940,-10700]],box:[-1540,-15700,7940,-10700]},
  i:{town:'irshava',dir:'irshava',at:[436.66,.07,-19116.87],own:[[-3540,-24650,6020,-15700]],box:[-3540,-24650,6020,-15700]},
};
for(const [id,r] of Object.entries(REG))r.id=id;
const ORDER=[REG.p,REG.k,REG.h,REG.m,REG.i,REG.v],hit=(b,x,z,m)=>x>b[0]-m&&x<b[2]+m&&z>b[1]-m&&z<b[3]+m;
export const ALL=Object.values(REG),byTown=t=>ALL.find(r=>r.town===(t||'vynohradiv'));
// Whose land a point of the world is; null: nobody has drawn it.
export function owner(x,z){for(const r of ORDER)for(const b of r.own)if(hit(b,x,z,0))return r;return null;}
// The nearest point that somebody has drawn, a little inside the edge.
export function inside(x,z,m=25){let best=null,D=1e18;for(const r of ORDER)for(const b of r.own){const X=Math.max(b[0]+m,Math.min(b[2]-m,x)),Z=Math.max(b[1]+m,Math.min(b[3]-m,z)),d=Math.hypot(X-x,Z-z);if(d<D){D=d;best=[X,Z];}}return best;}
export const owns=(r,x,z,m=0)=>owner(x,z)===r||m>0&&(owner(x+m,z)===r||owner(x-m,z)===r||owner(x,z+m)===r||owner(x,z-m)===r);
export const away=(r,x,z)=>Math.min(...r.own.map(b=>Math.hypot(Math.max(b[0]-x,0,x-b[2]),Math.max(b[1]-z,0,z-b[3]))));
// Which town's people, shops and jobs are alive there. The road in the middle belongs half to Kopani, half to Irshava.
const life=(x,z)=>x<-3050&&owner(x,z)===REG.p?REG.p:x>11700?REG.h:z<-13200?REG.i:owner(x,z)===REG.k||z<-9900?REG.k:REG.v;
export function townAt(x,z,now){const n=life(x,z);if(!now||n===now)return n;for(const [i,j] of [[150,0],[-150,0],[0,150],[0,-150]])if(life(x+i,z+j)===now)return now;return n;}
export const BOX=[-7000,-24650,21030,3490]; // the whole world, for the map
