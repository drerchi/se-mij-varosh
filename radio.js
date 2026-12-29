// The car radio: live stations first, then the songs of the folder «music». Who sits down with a driver hears the driver's song at the same place of it.
// The list comes from the server (./music/list.json); the public page has only what is allowed to be published there (music/public.json).
import {CLOUD} from './cloud.js?v=f2e68338';
import {FX} from './fx.js?v=f2e68338';
const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),L={off:'Радіо вимкнене',open:'Показати радіо',guest:'Музику выбират водій',next:'Дальша станція',prev:'Попередня станція',stop:'Вимкнути або ввімкнути',dead:'Радіо не ловит. Перевір інтернет',none:'Такої пісні ту не є: '};
// Live stations of Ukraine, from their own open streams: nothing is copied, the player's phone listens to the station itself.
const LIVE=[['hit','Хіт FM','https://online.hitfm.ua/HitFM'],['kissua','Kiss FM Ukrainian','https://online.kissfm.ua/KissFM_Ukr'],['friday','Радіо П’ятниця','https://cast.mediaonline.net.ua/radiopyatnica'],['melodia','Мелодія FM','https://online.melodiafm.ua/MelodiaFM'],['roks','Radio ROKS','https://online.radioroks.ua/RadioROKS'],
  ['nashe','Наше Радіо','https://online.nasheradio.ua/NasheRadio'],['guliay','Гуляй Радіо','https://online.radioplayer.ua/GuliayRadio'],['kiss','Kiss FM','https://online.kissfm.ua/KissFM'],['lounge','Lounge FM','https://cast.mediaonline.net.ua/loungefm']].map(([k,n,u])=>({f:'live:'+k,n:n+' · наживо',u,live:1}));
let KEPT=null; // the set itself plays on while the player drives over into another town
export function createRadio({S,st,api,net,muted}){
  const box=$('#tune'),name=box.querySelector('span'),R={list:[...LIVE],i:0,on:S.radio!==0,cur:null};const kept={};let el=KEPT?.el||null,vol=KEPT?.vol||0,ready=!!KEPT?.ready,shown='',sentT=0,told='',bad=0,waitT=0,playing=!!KEPT?.playing,soft=1;const add1=q=>{if(!R.list.some(o=>o.f===q.f))R.list.push(q);};if(KEPT?.q){R.cur=KEPT.cur;add1(KEPT.q);}KEPT=null;
  const choose=()=>{const i=R.list.findIndex(q=>q.f===S.song);R.i=i<0?0:i;};choose();if(!S.song)R.i=Math.floor(Math.random()*4);
  fetch('./music/list.json').then(r=>r.ok?r.json():[]).then(l=>{for(const q of Array.isArray(l)?l:[])if(q?.f&&q?.n)add1(q);if(S.song)choose();}).catch(()=>{});
  // Закарпаття FM sends only plain http, which an https page may not play: there it comes through our own bridge (supabase/radio.ts), and only once that bridge answers.
  {const add=u=>{R.list=R.list.filter(q=>q.f!=='live:zak');R.list.unshift({f:'live:zak',n:'Закарпаття FM · наживо',u,live:1});if(S.song)choose();else R.i=0;};
    if(location.protocol==='http:')add('http://195.234.148.51:8000/stream');else{const u=CLOUD.url+'/functions/v1/radio';fetch(u,{method:'HEAD'}).then(r=>{if(r.ok)add(u);}).catch(()=>{});}}
  // Phones let a page play only what was first started by a finger: a moment of silence opens the way.
  const quiet=()=>{const n=800,b=new DataView(new ArrayBuffer(44+n)),t=(o,s)=>[...s].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));t(0,'RIFF');b.setUint32(4,36+n,true);t(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,8000,true);b.setUint32(28,8000,true);b.setUint16(32,1,true);b.setUint16(34,8,true);t(36,'data');b.setUint32(40,n,true);for(let i=0;i<n;i++)b.setUint8(44+i,128);return URL.createObjectURL(new Blob([b.buffer],{type:'audio/wav'}));};
  const wake=()=>{if(muted||ready)return;ready=true;el??=make();if(playing)return;el.src=quiet();R.cur=null;el.play().catch(e=>{if(e?.name==='NotAllowedError')ready=false;});};
  const hook=a=>{a.onended=()=>{if(!R.cur||!playing)return;if(R.cur.startsWith('live:')){playing=false;R.cur=null;}else if(!guest())step(1,true);};a.onerror=()=>{if(R.cur&&playing)fail();};a.onplaying=()=>{if(R.cur){bad=0;waitT=0;}};return a;},make=()=>{const a=new Audio();a.preload='none';return hook(a);};if(el)hook(el);
  // A station that does not answer: the next one, but not for ever.
  function fail(){playing=false;R.cur=null;waitT=0;if(guest())return;if(++bad<R.list.length)step(1,true);else{R.on=false;bad=0;api.toast(L.dead,4);}}
  for(const n of ['pointerup','click','keydown'])addEventListener(n,wake);
  const guest=()=>!!st.ride,inCar=()=>st.car?st.car.type!=='bike':st.mode==='jet';
  function tune(q,at=0){if(!el)return;R.cur=q.f;waitT=0;el.src=q.u;if(at&&!q.live)el.addEventListener('loadedmetadata',()=>{if(R.cur===q.f)el.currentTime=Math.min(at,el.duration-1);},{once:true});playing=true;el.play().catch(e=>{if(e?.name==='NotAllowedError'){playing=false;R.cur=null;ready=false;waitT=-1;}});}
  function step(d,self){if(!R.list.length)return;if(guest())return api.toast(L.guest,2.5);show();R.on=true;R.i=(R.i+d+R.list.length)%R.list.length;S.song=R.list[R.i].f;S.radio=1;sentT=0;if(!self)bad=0;if(ready&&el&&inCar())tune(R.list[R.i]);api.toast('♪ '+R.list[R.i].n,2.5);}
  function flip(){if(guest())return api.toast(L.guest,2.5);show();R.on=!R.on;S.radio=R.on?1:0;sentT=0;bad=0;if(!R.on)api.toast(L.off,2);}
  const [prev,stop,next]=box.querySelectorAll('button:not(.note)');let openT=0;const show=()=>{openT=4;};box.querySelector('.note')?.remove();const note=box.appendChild(Object.assign(document.createElement('button'),{type:'button',className:'note',textContent:'♪',title:L.open,onclick:show}));note.setAttribute('aria-label',L.open);box.onpointerdown=show; // the panel folds into one small note by itself
  for(const [b,f,t] of [[prev,()=>step(-1),L.prev],[stop,flip,L.stop],[next,()=>step(1),L.next]]){b.title=t;b.setAttribute('aria-label',t);b.onclick=f;}
  function update(dt,loud){
    const car=inCar()&&api.started(),g=guest(),T=g?net.tune(st.ride):null,q=g?R.list.find(q=>q.f===T?.f):R.list[R.i],want=!!(car&&!muted&&el&&ready&&q&&!loud&&(g||R.on));
    if(g&&T?.f&&!q&&told!==T.f){told=T.f;api.toast(L.none+T.f.replace(/\.mp3$/,''),4);}
    const at=g&&T?T.s+(performance.now()-T.at)/1000:0;
    if(want&&waitT>=0&&(!playing||R.cur!==q.f)){vol=0;tune(q,g?at:q.live?0:kept[q.f]||0);}else if(waitT<0)waitT=Math.min(0,waitT+dt*.5);
    if(playing&&!q?.live&&g&&el.readyState>2&&Math.abs(el.currentTime-at)>.7&&at<(el.duration||1e9))el.currentTime=at;
    if(playing&&el.readyState<3){if((waitT+=dt)>14)fail();}
    const talk=!!net.voice?.talking,goal=want?talk?.06:.42:0; // somebody speaks: the radio steps back
    vol=clamp(vol+Math.sign(goal-vol)*Math.min(Math.abs(goal-vol),dt*(talk?2.2:.8)),0,1);if(el){el.volume=vol;if(vol>.01&&vol<.99)soft=Math.abs(el.volume-vol)<.02;const hush=!soft&&talk&&want;if(el.muted!==hush)el.muted=hush; // an iPhone has no volume for pages: there it falls silent instead
      if(!want&&playing&&vol<.01){const c=R.list.find(q=>q.f===R.cur);if(c&&!c.live)kept[c.f]=el.currentTime;playing=false;R.cur=null;el.pause();el.removeAttribute('src');el.load();}} // a live stream is let go, so it costs no traffic
    FX.duck(want&&playing&&!!el&&el.readyState>2&&!el.paused);
    if(car&&!g&&R.list.length&&(sentT-=dt)<0){sentT=4;net.sendTune(R.on&&playing?R.cur:'',el?.currentTime||0);if(R.on&&!playing)sentT=.3;}
    const k=car&&R.list.length?(g?1:0)+(g?!!T?.f:R.on?1:0)+'|'+(q?.n||''):'';if(k!==shown){shown=k;show();box.hidden=!k;name.textContent=(g?T?.f:R.on)&&q?'♪ '+q.n:L.off;stop.textContent=R.on?'❚❚':'▶';for(const b of [prev,stop,next])b.hidden=g;}
    openT-=dt;const small=openT<=0;if(box.classList.contains('small')!==small)box.classList.toggle('small',small);note.classList.toggle('off',!g&&!R.on);
  }
  return {R,step,flip,update,close(){FX.duck(false);KEPT={el,ready,playing,cur:R.cur,vol,q:R.list.find(q=>q.f===R.cur)};el=null;playing=false;box.hidden=true;for(const n of ['pointerup','click','keydown'])removeEventListener(n,wake);},get el(){return el;}};
}
