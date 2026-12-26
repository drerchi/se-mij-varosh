// Reasons to come back, and the offer to tie the progress to an account: only after the first job, never instead of playing.
import {account} from './account.js?v=42c4f4de';
import {T} from './texts.js?v=42c4f4de';
const $=s=>document.querySelector(s),TG='https://t.me/+WnMUxL7p0xNhYTg0',L={title:'Збережи свій прогрес',text:'Перша робота готова! Привяжи гру до пошти — и гроші, авта и хати ся не стратят, навіть кідь зміниш телефон.',gift:'За привязку: +500 гроші',news:'Хочу діставати новини гри на пошту (мож вимкнути ту само в любий час)',later:'Пак, іду грати',close:'Заперти',btn:'Зберегти прогрес · +500',saved:'Прогрес привязаний: ',thanks:'Прогрес збережений!',
  day:'Подарок за день',row:'день подряд',next:'Приходь завтра: +',best:'Май файні ґаздове тижня',you:'Твоє за тиждень',exp:'досвіду',ev:'Субота 20:00 — Вечірка на площі!',evNow:'Вечірка на площі ЙДЕ! Кожна хвилина на площі: +25, а кідь танцюєш — +50.',evIn:'Ждеме тя на площі у Виноградові. Кожна хвилина: +25 гроші, танцюєш — +50.',go:'Іти на площу',in:'через',tg:'Наша група в Телеграмі',ph:'д',hh:'год',mm:'хв'};
const store={get(k){try{return localStorage.getItem(k);}catch{return null;}},set(k,v){try{localStorage.setItem(k,v);}catch{}}};
export const device=(()=>{let d=store.get('varosh-dev');if(!/^[a-z0-9]{16,32}$/.test(d||'')){d=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');store.set('varosh-dev',d);}return d;})();
const kyiv=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Europe/Kiev',weekday:'short',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(q=>[q.type,q.value]));return {w:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),day:`${p.year}-${p.month}-${p.day}`,m:+p.hour*60+ +p.minute};};
const yesterday=k=>new Date(Date.parse(k+'T12:00:00Z')-864e5).toISOString().slice(0,10),monday=(k,w)=>new Date(Date.parse(k+'T12:00:00Z')-((w+6)%7)*864e5).toISOString().slice(0,10);
export function createMail(E,{S,st,api,xpNow}){
  const {body}=E,box=$('#mail'),hold=$('#mailhold'),el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e;};let top=null,topT=0,secT=0,here=0,told='',offered=false,party=false;
  const SQ=[168,-42],square=()=>[SQ[0]-E.home.at[0],SQ[1]-E.home.at[2]];
  const news=$('#newsbox');news.onchange=()=>{S.news=news.checked;api.save();account.push().catch(()=>{});};
  function open(first){hold.append($('#acct'));$('#mailtitle').textContent=L.title;$('#mailtext').textContent=account.on?L.saved+account.name:first?L.text:L.text.replace(/^.*?! /,'');$('#mailgift').textContent=S.linked?'':L.gift;news.checked=!!S.news;$('#newslabel').textContent=L.news;$('#mailclose').textContent=account.on?L.close:L.later;$('#mailtg').textContent=L.tg;$('#mailtg').href=TG;box.hidden=false;try{document.exitPointerLock();}catch{}api.menu(true);api.save();}
  function close(){box.hidden=true;api.menu(false);}
  $('#mailclose').onclick=close;
  function linked(){if(!account.on||!api.started())return;if(!S.linked){S.linked=1;api.pay(500);api.big(L.thanks,'+500 '+T.money,'win');api.save();account.push().catch(()=>{});}if(!box.hidden){$('#mailtext').textContent=L.saved+account.name;$('#mailgift').textContent='';$('#mailclose').textContent=L.close;}}
  account.onLogin(linked);
  // A present for every day, bigger when the days follow each other.
  function daily(){const {day}=kyiv(),v=S.visit||{};if(v.d===day)return;const n=v.d===yesterday(day)?Math.min(99,(v.n||0)+1):1;S.visit={d:day,n};const g=30+20*Math.min(7,n);setTimeout(()=>{if(!api.started())return;api.pay(g);api.big(L.day,`${n} ${L.row}  +${g} ${T.money}`,'win');api.toast(L.next+(30+20*Math.min(7,n+1))+' '+T.money,6);},9000);}
  const week=()=>{const {day,w}=kyiv(),k=monday(day,w);if(S.week?.k!==k)S.week={k,from:xpNow()};return Math.max(0,Math.round(xpNow()-S.week.from));};
  async function table(){topT=performance.now();const p=week();try{if(p>0&&S.name&&!S.solo)await account.rpc('score',{d:device,n:S.name.slice(0,14),p});top=await account.rpc('top');}catch{top=null;}}
  const left=()=>{const {w,m}=kyiv();let d=((6-w+7)%7)*1440+1200-m;if(d<=-60)d+=10080;return d;},isOn=()=>{const {w,m}=kyiv();return w===6&&m>=1200&&m<1260;};
  function update(dt,dancing){
    if(!api.started()||(secT+=dt)<1)return;const s=secT;secT=0;const on=isOn();if(on&&!party){party=true;api.big(L.ev,'','win');api.toast(L.evNow,9);}else if(!on)party=false;
    const m=left();if(!on&&(m===10||m===1)&&told!==String(m)){told=String(m);api.toast(`${L.ev} ${L.in} ${m} ${L.mm}`,8);}
    if(on&&!E.room){const [x,z]=square();if(Math.hypot(body.x-x,body.z-z)<45){here+=s;if(here>=60){here=0;api.pay(dancing()?50:25);api.xp(10);}}}
    if(performance.now()-topT>(top?3e5:9e5)&&(S.play||0)>60)table();
  }
  // The lines in the panel «Ниська».
  function rows(shut){
    const R=[],m=left(),on=isOn();R.push(el('h3',{textContent:L.ev}),el('p',{className:'note',textContent:on?L.evNow:`${L.in} ${m>=1440?Math.floor(m/1440)+' '+L.ph+' ':''}${Math.floor(m%1440/60)} ${L.hh} ${m%60} ${L.mm}. ${L.evIn}`}));if(on)R.push(el('button',{type:'button',textContent:L.go,onclick(){shut();const [x,z]=square();api.go(x,z);}}));
    if(top?.length){R.push(el('h3',{textContent:L.best}));top.forEach((q,i)=>R.push(el('p',{className:'note',textContent:`${i+1}. ${String(q.n).slice(0,14)} — ${q.p|0} ${L.exp}`})));}R.push(el('p',{className:'note',textContent:`${L.you}: ${week()} ${L.exp}`}));
    R.push(el('button',{type:'button',textContent:account.on?L.saved+account.name:S.linked?L.title:L.btn,onclick(){shut();open();}}),el('a',{className:'tgb',href:TG,target:'_blank',rel:'noopener',textContent:L.tg}));return R;
  }
  return {open,close,rows,update,table,start(){daily();week();linked();setTimeout(table,20000);},first(){if(offered||account.on||S.linked||S.asked)return;offered=true;S.asked=1;setTimeout(()=>{if(api.started()&&!api.busy())open(true);},5200);},get shown(){return !box.hidden;}};
}
