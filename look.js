// The player chooses who he is: a person, a build and a height. Everybody online sees the choice.
import {looks} from './people.js?v=42c4f4de';
import {T} from './texts.js?v=42c4f4de';
// The place in this list is what travels to the others and into the saves: only add at the end. heroes.webp has the same order.
export const HEROES=['Hero','Male_Adult_01','Male_Adult_06','Male_Adult_09','Male_Adult_10','Male_Adult_17','Male_Adult_20','Gardener_Male_01','Male_Adult_05','Male_Adult_03','Female_Adult_01','Female_Adult_08','Female_Adult_05','Female_Adult_07','Female_Adult_15','Female_Adult_11','Female_Adult_02','Baba_1'];
const WIDE=[.88,1,1.17],TALL=[.92,1,1.07],pack=c=>'v'+String(c[0]).padStart(2,'0')+c[1]+c[2],$=s=>document.querySelector(s);
const parse=v=>{const m=/^v(\d\d)([012])([012])$/.exec(v||'');return m&&+m[1]<HEROES.length?[+m[1],+m[2],+m[3]]:null;};
export const lookOf=v=>{const c=parse(v);return c?{model:HEROES[c[0]],wide:WIDE[c[1]],scale:TALL[c[2]]}:null;};
export const kindOf=v=>{const c=parse(v);return c?/Female/.test(HEROES[c[0]])?'girl':HEROES[c[0]]==='Baba_1'?'granny':'boy':null;};
export function createLook({S,hero,save,menu,changed}){
  const box=$('#look'),L=T.look,pick=()=>parse(S.look)||[0,1,1],art=(e,c)=>{e.style.backgroundPosition=c[0]/(HEROES.length-1)*100+'% 0';};
  const apply=()=>{hero.look=lookOf(S.look)||looks.hero();const c=pick();art($('#lookpic'),c);art($('#lookbig'),c);$('#lookbig').style.transform=`scale(${WIDE[c[1]]*TALL[c[2]]},${TALL[c[2]]})`;
    for(const b of $('#lookgrid').children)b.setAttribute('aria-pressed',+b.dataset.i===c[0]);for(const b of box.querySelectorAll('[data-row]'))b.setAttribute('aria-pressed',c[b.dataset.row]===+b.dataset.v);};
  const set=(i,v)=>{const c=pick();c[i]=v;S.look=pack(c);apply();save();changed();};
  const button=(i,v,text)=>{const b=Object.assign(document.createElement('button'),{type:'button',textContent:text});b.dataset.row=i;b.dataset.v=v;b.onclick=()=>set(i,v);return b;};
  HEROES.forEach((m,i)=>{const b=document.createElement('button');b.type='button';b.dataset.i=i;b.className='heroart';b.setAttribute('aria-label',L.person+' '+(i+1));art(b,[i]);b.onclick=()=>set(0,i);$('#lookgrid').append(b);});
  $('#lookwide').append(...L.wide.map((t,i)=>button(1,i,t)));$('#looktall').append(...L.tall.map((t,i)=>button(2,i,t)));
  const toggle=(v=box.hidden)=>{box.hidden=!v;menu(v);if(v){apply();try{document.exitPointerLock();}catch{}}};
  $('#lookbtn').onclick=()=>toggle(true);$('#lookclose').onclick=()=>toggle(false);$('#setlook').onclick=()=>{$('#setclose').click();toggle(true);};apply();
  return {apply,toggle,get shown(){return !box.hidden;}};
}
