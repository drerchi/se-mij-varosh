// The game of one town, from its first line to its last: everything it hangs on the page, on the clock and into the scene is written down,
// so that it can be taken away in one go when the player drives over to the next town.
const L=[],timers=new Set(),loops=new Set(),nodes=[];let on=false,before=null,eye=null;
const add=EventTarget.prototype.addEventListener,T=window.setTimeout.bind(window),I=window.setInterval.bind(window);
export const later=(f,ms)=>T(f,ms); // the engine's own clock: not swept away with a town
EventTarget.prototype.addEventListener=function(type,fn,o){if(on&&(this===window||this===document||this instanceof Element))L.push([this,type,fn,o]);return add.call(this,type,fn,o);};
window.setTimeout=(f,ms,...a)=>{if(!on||typeof f!=='function')return T(f,ms,...a);const id=T(()=>{timers.delete(id);f(...a);},ms);timers.add(id);return id;};
window.setInterval=(...a)=>{const id=I(...a);if(on)loops.add(id);return id;};
const note=M=>{for(const m of M)for(const n of m.addedNodes)if(n.nodeType===1&&n.tagName!=='SCRIPT')nodes.push(n);};
export function open(scene){before=new Set(scene.children);eye=new MutationObserver(note);eye.observe(document.body,{childList:true,subtree:true});on=true;}
export function shut(scene,bin){
  on=false;note(eye.takeRecords());eye.disconnect();
  for(const [t,type,fn,o] of L.splice(0))t.removeEventListener(type,fn,o);
  for(const id of timers)clearTimeout(id);timers.clear();for(const id of loops)clearInterval(id);loops.clear();
  for(const n of nodes.splice(0))if(n.isConnected)n.remove();
  for(const o of scene.children.slice())if(!before.has(o)){scene.remove(o);bin(o);}
}
