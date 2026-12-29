// The game of one town, from its first line to its last: everything it hangs on the page, on the clock and into the scene is written down,
// so that it can be taken away in one go when the player drives over to the next town.
const L=[],timers=new Set(),loops=new Set(),nodes=[],ends=[];let on=false,before=null,eye=null;
const add=EventTarget.prototype.addEventListener,T=window.setTimeout.bind(window),I=window.setInterval.bind(window);
export const every=(f,ms)=>I(f,ms);
export const later=(f,ms)=>T(f,ms); // the engine's own clock: not swept away with a town
EventTarget.prototype.addEventListener=function(type,fn,o){const me=this??window;if(on&&(me===window||me===document||me instanceof Element))L.push([me,type,fn,o]);return add.call(me,type,fn,o);};
window.setTimeout=(f,ms,...a)=>{if(!on||typeof f!=='function')return T(f,ms,...a);const id=T(()=>{timers.delete(id);f(...a);},ms);timers.add(id);return id;};
window.setInterval=(...a)=>{const id=I(...a);if(on)loops.add(id);return id;};
let page=null; // what stood on the page from the start is only moved about, never thrown away
const note=M=>{for(const m of M)for(const n of m.addedNodes)if(n.nodeType===1&&n.tagName!=='SCRIPT'&&!page.has(n))nodes.push(n);};
export function open(scene){page??=new WeakSet(document.querySelectorAll('*'));before=new Set(scene.children);eye=new MutationObserver(note);eye.observe(document.body,{childList:true,subtree:true});on=true;}
// What is made inside f outlives the town: the connection with the other players, for one.
export function aside(f){const was=on;if(was)note(eye.takeRecords());on=false;try{return f();}finally{if(was)eye.takeRecords();on=was;}}
export const atEnd=f=>{if(on)ends.push(f);}; // called when the town is left
export function shut(scene,bin){
  on=false;note(eye.takeRecords());eye.disconnect();
  for(const [t,type,fn,o] of L.splice(0))t.removeEventListener(type,fn,o);
  for(const id of timers)clearTimeout(id);timers.clear();for(const id of loops)clearInterval(id);loops.clear();for(const f of ends.splice(0))f();
  for(const n of nodes.splice(0))if(n.isConnected)n.remove();
  for(const o of scene.children.slice())if(!before.has(o)){scene.remove(o);bin(o);}
}
