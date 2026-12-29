// Which town is alive now and what of it the game needs: places, doors, people's spots, words, jobs. Vynohradiv is what the texts and lists say
// by themselves; the other towns put their own over them, and setTown() first takes the last town's away again.
import * as irshava from './irshava.js?v=f2e68338';
import * as kopani from './kopani.js?v=f2e68338';
import * as khust from './khust.js?v=f2e68338';
import * as pidvyn from './pidvyn.js?v=f2e68338';
import {T,NPC,Q,ORDER} from './texts.js?v=f2e68338';
import {STATIONS} from './fuel.js?v=f2e68338';
import {SERVICES} from './autos.js?v=f2e68338';
const MOD={irshava,kopani,khust,pidvyn},LISTS=[T,NPC,Q,ORDER,STATIONS,SERVICES];
const plain=o=>o&&typeof o==='object'&&(Array.isArray(o)||Object.getPrototypeOf(o)===Object.prototype),copy=o=>!plain(o)?o:Array.isArray(o)?o.map(copy):Object.fromEntries(Object.entries(o).map(([k,v])=>[k,copy(v)]));
const FIRST=LISTS.map(copy);
export const ALL=['vynohradiv','pidvyn','kopani','khust','irshava'];
export let TOWN='',IR=false,WIDE=false,PL,DOOR,VAN,HOSPITAL,SPAWN,LINES,LOC,STUB=irshava.STUB,preset,press;
export function setTown(t){
  LISTS.forEach((o,i)=>{const c=copy(FIRST[i]);if(Array.isArray(o))o.splice(0,o.length,...c);else{for(const k of Object.keys(o))delete o[k];Object.assign(o,c);}});
  TOWN=MOD[t]?t:'';window.__town=TOWN;IR=!!TOWN;WIDE=TOWN==='kopani'||TOWN==='pidvyn';const m=MOD[TOWN]||irshava;({PL,DOOR,VAN,HOSPITAL,SPAWN,LINES,LOC,preset,press}=m);STUB=irshava.STUB;m===irshava&&!IR||m.apply();
  try{localStorage.setItem('varosh-town',TOWN||'vynohradiv');}catch{}
}
