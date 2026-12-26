// The administrator's panel. Whether somebody is the administrator is decided only by the server (table admins in Supabase): this file gives no rights
// by itself. The others ask the server too before they believe the sign «Admin» or obey a command.
import {account} from './account.js?v=42c4f4de';
import {TYPES} from './vehicles.js?v=42c4f4de';
import {T} from './texts.js?v=42c4f4de';
const $=s=>document.querySelector(s),L={btn:'Admin',title:'Адмін-панель',me:'Я',god:'Безсмертя',on:'увімкнено',off:'вимкнено',heal:'Додати здоров’я',cash:'+1000 гроші',free:'Усі авто відкриті',stars:'Зняти зірки',spawn:'Поставити машину біля мене',put:'Поставити',who:'Гравці онлайн',none:'Поки що ти сам онлайн. Або онлайн вимкнений.',go:'До нього',bring:'Сюди',life:'Здоров’я',imm:'Безсмертя',money:'+500',kick:'Вигнати',ban:'Бан',hours:[['1 година',1],['1 день',24],['7 днів',168],['Назавжди',876000]],say:'Оголошення всім',send:'Надіслати',bans:'Забанені',unban:'Зняти бан',sure:'Точно забанити гравця ',done:'Зроблено',fail:'Не вийшло: ',till:'до',
  got:{heal:'Адмін дав ти здоровля!',god:'Адмін дав ти безсмертя!',ungod:'Безсмертя ся скончило.',cash:'Адмін дав ти гроші!',bring:'Адмін покликав тя до себе.',kick:'Адмін вигнав тя з онлайну.',ban:'Адмін забанив тя. Онлайн заперто.'}};
export function createAdmin(E,{cars,S,st,api,arms,net}){
  const {body}=E,box=$('#admin'),btn=$('#admbtn'),A={on:false,god:false},el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e;};let type='gls',bans=null;
  async function check(){try{A.on=!!account.on&&await account.rpc('am_admin')===true;}catch{A.on=false;}btn.hidden=!A.on;if(A.on)net.claim();}
  function spawn(k){const d=(TYPES[k].len||4)/2+3.5,h=api.view().h;let x=body.x+Math.sin(h)*d,z=body.z-Math.cos(h)*d;if(E.surfaceAt(x,z)==='house'||E.wallHit(body.x,body.z,x,z,body.y+1,body.y+1)<1)[x,z]=E.freeSpot(x,z,s=>s==='road'||s==='green');const v=cars.add(k,x,z,h+Math.PI/2,new E.THREE.Color([0x15171a,0xc9cdd0,0x8a1c22,0x24405f,0xe8e4da][Math.floor(Math.random()*5)]),true);if(!v)return api.toast(L.fail+'забагато машин');if(TYPES[k].sign||TYPES[k].air)v.color.set(k==='tck'?'#4c5a3a':'#ffffff');v.open=true;v.moved=true;E.shadowsChanged();}
  const god=v=>{A.god=v;arms.A.god=v;};
  // What an administrator's command does here. Called by net.js only after the server has confirmed the sender.
  function obey(d){const G=L.got;if(d.a==='heal'){arms.heal(100);api.toast(G.heal,5);}else if(d.a==='god'){god(!!d.v);api.toast(d.v?G.god:G.ungod,5);}else if(d.a==='cash'){api.pay(500);api.toast(G.cash,5);}else if(d.a==='bring'){api.toast(G.bring,5);api.goWorld(d.x,d.z);}else if(d.a==='say'){api.big('Admin',String(d.s||'').slice(0,140),'');api.toast(String(d.s||'').slice(0,140),10);}
    else if(d.a==='kick'||d.a==='ban'){api.toast(d.a==='ban'?G.ban:G.kick,12);try{sessionStorage.setItem('varosh-out',Date.now()+(d.a==='ban'?36e5:6e5));}catch{}net.drop(true);}}
  const act=(t,a,o={})=>{net.command({t,a,...o});api.toast(L.done,1.5);};
  function draw(){
    const b=(t,f,c='')=>el('button',{type:'button',textContent:t,className:c,onclick:f}),R=[el('h2',{textContent:L.title}),el('h3',{textContent:L.me})];
    R.push(el('div',{className:'phr'},b(`${L.god}: ${A.god?L.on:L.off}`,()=>{god(!A.god);draw();},A.god?'main':''),b(L.heal,()=>{arms.A.hp=100;}),b(L.cash,()=>api.pay(1000)),b(`${L.free}: ${api.isFree()?L.on:L.off}`,()=>{api.free(!api.isFree());draw();},api.isFree()?'main':''),b(L.stars,()=>api.law().clear())));
    const sel=el('select',{onchange(){type=this.value;}},...Object.entries(TYPES).map(([k,t])=>el('option',{value:k,textContent:t.name,selected:k===type})));R.push(el('h3',{textContent:L.spawn}),el('div',{className:'row'},sel,b(L.put,()=>{toggle(false);spawn(type);},'main')));
    R.push(el('h3',{textContent:L.who}));const P=[...net.N.players.values()];if(!P.length)R.push(el('p',{className:'note',textContent:L.none}));
    for(const p of P){const h=el('select',{},...L.hours.map(([n,v])=>el('option',{value:v,textContent:n,selected:v===24})));R.push(el('div',{className:'adp'},el('b',{textContent:p.name+(p.adm?' · Admin':'')}),el('div',{className:'phr'},b(L.go,()=>{toggle(false);if(p.to)api.go(p.x+2,p.z+2);}),b(L.bring,()=>act(p.id,'bring',{x:+(body.x+E.home.at[0]+2).toFixed(1),z:+(body.z+E.home.at[2]+2).toFixed(1)})),b(L.life,()=>act(p.id,'heal')),b(L.imm+(p.god?' ✓':''),()=>{p.god=!p.god;act(p.id,'god',{v:p.god?1:0});draw();}),b(L.money,()=>act(p.id,'cash')),b(L.kick,()=>act(p.id,'kick')),h,b(L.ban,()=>{if(confirm(L.sure+p.name+'?'))act(p.id,'ban',{h:+h.value,n:p.name});},'main'))));}
    const i=el('input',{maxLength:140,placeholder:L.say});i.addEventListener('keydown',e=>e.stopPropagation());R.push(el('h3',{textContent:L.say}),el('div',{className:'row'},i,b(L.send,()=>{if(i.value.trim()){act(0,'say',{s:i.value.trim()});i.value='';}},'main')));
    if(bans?.length){R.push(el('h3',{textContent:L.bans}));for(const q of bans)R.push(el('div',{className:'row'},el('span',{textContent:`${q.n||'?'} · ${L.till} ${new Date(q.till).toLocaleDateString('uk')}`}),b(L.unban,async()=>{try{await account.rpc('unban',{d:q.d});bans=bans.filter(v=>v!==q);draw();}catch(e){api.toast(L.fail+e.message,5);}})));}
    $('#admbody').replaceChildren(...R);
  }
  async function list(){try{bans=await account.rpc('banlist');if(!box.hidden)draw();}catch{}}
  function toggle(v=box.hidden){if(v&&!A.on)return;box.hidden=!v;if(v){draw();list();try{document.exitPointerLock();}catch{}}api.menu(v);}
  btn.onclick=()=>toggle();$('#admclose').onclick=()=>toggle(false);
  net.guard({obey,isAdmin:()=>A.on,async banned(d,n,h){try{await account.rpc('ban',{d,n,hours:h});list();}catch(e){api.toast(L.fail+e.message,6);}}});
  account.onLogin(check);check();
  return {A,check,toggle,spawn,obey,get shown(){return !box.hidden;},update(){if(A.god){arms.A.hp=100;const v=st.car;if(v&&!st.ride&&v.dmg){cars.mend(v);}}}};
}
