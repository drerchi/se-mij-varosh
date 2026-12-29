// Playing together. Browsers talk to each other directly (WebRTC, PeerJS library, MIT licence); the free PeerJS
// server only introduces them. There is one world for everybody: the first one in holds it, and when he leaves (or his
// phone goes to sleep) another player takes over. A full world opens a second copy. `?world=name` is a separate world for tests. Sent: movement, set phrases, quest progress and the chat (plain text, short, never stored).
import * as THREE from 'three';
import {looks,POSE} from './people.js?v=f2e68338';
import {wrap,TYPES} from './vehicles.js?v=f2e68338';
import * as Props from './props.js?v=f2e68338';
import {T} from './texts.js?v=f2e68338';
import {LOC} from './towns.js?v=f2e68338';
import {lookOf,kindOf} from './look.js?v=f2e68338';
import {room,warm,line as relayLine} from './relay.js?v=f2e68338';
import {createVoice} from './voice.js?v=f2e68338';
import {townAt} from './world.js?v=f2e68338';
import {account} from './account.js?v=f2e68338';
import {device} from './mail.js?v=f2e68338';
import {later as setTimeout,every as setInterval,aside} from './realm.js?v=f2e68338'; // the connection outlives a town, and so do its clocks
const $=s=>document.querySelector(s),dist=(a,b,c,d)=>Math.hypot(a-c,b-d),num=(v,a=-1e4,b=1e4,d=0)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):d,str=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f<>]/g,'').slice(0,n):'';
const PRE='se-mij-varosh-',MAX=30,FAR=220,QUIET=9000,GRACE=9000;
const LOTS=new Map(); // vehicles that somebody has put or left somewhere: one list for the whole world, places in the axes of the world
const seeded=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);h=(h>>>0)%2147483646+1;return ()=>(h=h*16807%2147483647)/2147483647;};
// One connection for the whole journey: when the hero drives over into another town, the new town's game takes it over as it is.
let LIVE=null;
export function createNet(E,d){return LIVE?LIVE.arrive(d):LIVE=aside(()=>makeNet(E,d));}
const VER=new URL(import.meta.url).searchParams.get('v')||'dev'; // which edition of the game this page runs
function makeNet(E,{people,cars,S,st,hero,P,params,api}){
  const {body,scene,camera}=E,N={state:'off',code:'',id:'',host:false,peer:null,conns:new Map(),up:null,players:new Map(),g:null,err:''};let me=0,ids=1,sendT=0,last='',tries=0,token=0,copy=1,wanted=false,heard=0,quiet=false;
  const WORLD='svit2-'+(str(params.get('world'),12).replace(/[^a-z0-9]/gi,'').toLowerCase()||'1'),touch=!!window.__touch,named=()=>S.name=str(S.name,14).trim()||T.net.names[Math.floor(Math.random()*T.net.names.length)];
  // One world for all towns: on the wire places are counted in the axes of the whole world, here in those of the town one is in.
  let W=E.home.at;const PLACED={s:1,w:1},wire=m=>PLACED[m?.k]?{...m,x:+(m.x+W[0]).toFixed(2),y:+(m.y+W[1]).toFixed(2),z:+(m.z+W[2]).toFixed(2)}:m,local=m=>PLACED[m?.k]&&typeof m.x==='number'&&typeof m.y==='number'&&typeof m.z==='number'?{...m,x:m.x-W[0],y:m.y-W[1],z:m.z-W[2]}:m;
  const lib=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{fetch('./peerjs.min.js').then(r=>{if(!r.ok)throw new Error('peerjs');return r.text();}).then(s=>{new Function('setTimeout','setInterval',s).call(window,setTimeout,setInterval);window.Peer?ok():no(new Error('peerjs'));}).catch(no);}); // the library gets the same lasting clocks
  const hello=()=>({k:'hi',b:VER,u:mine4.slice(0,8),d:device,v:voice?.mode||0,n:named(),l:S.look||S.lookKind||'boy',f:touch?1:0,h:Object.entries(S.homes||{}).filter(([k])=>!k.startsWith('f:')).slice(0,6).map(([k,v])=>[k,v.up])});
  // ---- connection
  let voice=null,hub=null,pid='',since=0,pinged=0;const mine4=Math.random().toString(36).slice(2,12),ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun.cloudflare.com:3478']}]},onlyRelay=params.has('relay'); // ?relay tests the road through the server
  function cut(){voice?.reset();for(const c of N.conns.values())try{c.close();}catch{}N.conns.clear();const u=N.up;N.up=null;try{u?.close();}catch{}try{N.peer?.destroy();}catch{}N.peer=null;hub?.leave();hub=null;N.host=false;}
  // The world changes hands without a word: everybody stays where he stood (a negative number), and when the new holder names him again he simply goes on.
  let shades=0;const keys=new Map();
  function rekey(p,id){const was=p.id;N.players.delete(was);p.id=id;p.person.remote=id;N.players.set(id,p);if(st.ride===was)st.ride=id;}
  function shade(){for(const p of [...N.players.values()])if(p.id>0){p.shade=performance.now();p.vx=p.vy=p.vz=0;rekey(p,-(++shades));}}
  setInterval(()=>{const now=performance.now();for(const p of [...N.players.values()])if(p.id<0&&now-p.shade>(N.state==='on'?GRACE:25000))gone(p.id,true);},1000);
  function drop(quiet){token++;wanted=false;cut();for(const id of [...N.players.keys()])gone(id,true);N.g=null;clearG();N.state='off';if(!quiet)api.toast(T.net.left);draw();}
  function gone(id,quiet){const p=N.players.get(id);if(!p)return;voice?.close(id);if(!parted){people.remove(p.person);api.arms().remove(p.person);if(p.car)cars.remove(p.car);}p.tag.remove();N.players.delete(id);if(p.u)for(const m of [...LOTS.values()])if(m.b===p.u||m.w===p.u)dropLot(m.g);if(!parted&&st.ride===id)api.leaveRide();if(!quiet&&!parted)api.toast(p.name+' '+T.net.bye);draw();}
  // The holder answers on the notice board (hub). Newcomers try a direct link first and take the road through the server when it does not open.
  let answer=null;const ping=()=>{pinged=performance.now();hub?.send({host:mine4,n:N.conns.size,age:Math.round((performance.now()-since)/1000)});};
  const knock=()=>new Promise(ok=>{const t=setTimeout(()=>{answer=null;ok(null);},1900);answer=m=>{clearTimeout(t);answer=null;ok(m);};const ask=()=>answer&&hub?.send({q:mine4});ask();setTimeout(ask,450);setTimeout(ask,1100);});
  function board(m,code){
    if(!m||typeof m!=='object')return;
    if(m.a===mine4)return answer?.({hid:str(m.hid,12),pid:str(m.pid,60)});
    if(!N.host||N.state!=='on')return;
    if(typeof m.q==='string'){const h=hub,q=str(m.q,12),tell=()=>N.host&&h.send({a:q,hid:mine4,pid});pid||performance.now()-since>4000?tell():setTimeout(tell,650);}
    else if(typeof m.r==='string'&&m.hid===mine4){const now=performance.now();if(now-(N.last5||0)<25||N.conns.size>=MAX+2)return;N.last5=now;accept(relayLine('w-'+code+'-'+str(m.r,24),true),token);}
    else if(typeof m.host==='string'&&m.host!==mine4){ // two holders of one world: the smaller, then the younger one gives way
      const n=num(m.n,0,MAX),age=num(m.age,0,1e7),my=Math.round((performance.now()-since)/1000),lose=n!==N.conns.size?n>N.conns.size:Math.abs(age-my)>3?age>my:m.host>mine4;
      if(!lose){if(performance.now()-pinged>900)ping();return;}all({k:'move'});const t=token;setTimeout(()=>t===token&&open(code,false),250);}
  }
  function accept(c,my){
    if(N.conns.size>=MAX-1){c.on('open',()=>{c.send({k:'full'});setTimeout(()=>c.close(),400);});return;}
    let id=++ids,room=60,at=performance.now();c.on('open',()=>{if(my!==token)return c.close();N.conns.set(id,c);});c.on('data',d=>{const now=performance.now();room=Math.min(60,room+(now-at)*.03);at=now;if(my!==token||--room<=0)return;
      if(d?.k==='re'&&!N.players.has(id)){const to=num(d.i,1,1e6)|0,old=N.conns.get(to);if(!old||keys.get(to)!==d.s)return c.close();N.conns.delete(id);id=to;N.conns.set(id,c);c.send({k:'re'});setTimeout(()=>{try{old.close();}catch{}},1500);return;} // the same player has found a shorter road
      fromClient(id,d);});const bye=()=>{if(my===token&&N.conns.get(id)===c){N.conns.delete(id);all({k:'bye',i:id});gone(id);if(N.g)step();}};c.on('close',bye);c.on('error',bye);
    const watch=setInterval(()=>{if(my!==token||c.open&&N.conns.get(id)!==c)return clearInterval(watch);const p=N.players.get(id);if(performance.now()-(p?.seen??at)>25000){clearInterval(watch);try{c.close();}catch{}bye();}},5000);
  }
  const direct=(to,my,ms)=>new Promise(ok=>{let c=null,done=false;const end=v=>{if(done)return;done=true;clearTimeout(t);if(!v)try{c?.close();}catch{}ok(v);},t=setTimeout(()=>end(null),ms);
    const peer=N.peer=new window.Peer({debug:0,config:ICE});peer.on('error',()=>end(null));peer.on('open',()=>{if(my!==token||done)return end(null);c=peer.connect(to,{reliable:true,serialization:'json'});c.on('open',()=>end(c));c.on('error',()=>end(null));});});
  function attach(c,my){
    N.up=c;N.host=false;heard=performance.now();c.on('data',d=>{if(my===token&&(N.up===c||performance.now()<c.late)){heard=performance.now();fromHost(d);}});c.on('close',()=>{if(my===token&&N.up===c&&N.state==='on')heir();});c.send(hello());hub?.leave();hub=null;
    setTimeout(()=>{if(my===token&&N.state==='wait')open(N.code,false);},9000); // connected, but no answer
  }
  // Through the server one is in at once; meanwhile the direct road opens, and then everything moves over to it.
  function shorter(c,my){
    if(my!==token||!c.open)return void c.close();if(N.state!=='on')return void setTimeout(()=>shorter(c,my),200);if(!N.key||!N.up?.relay)return void c.close();
    c.on('data',d=>{if(my!==token)return;if(d?.k==='re'){const o=N.up;o.late=performance.now()+2000;N.up=c;heard=performance.now();setTimeout(()=>{try{o.close();}catch{}},2000);}else if(N.up===c){heard=performance.now();fromHost(d);}});
    c.on('close',()=>{if(my===token&&N.up===c&&N.state==='on')heir();});c.send({k:'re',i:me,s:N.key});
  }
  async function open(code,asHost){
    const my=++token;cut();N.key='';shade();if(N.g){N.g=null;clearG();}N.state='wait';N.code=code;draw();
    const retry=(host,ms)=>{if(my!==token)return;if(++tries===8){N.err=T.net.fail;draw();}setTimeout(()=>my===token&&open(code,host),Math.min(9000,ms*(1+tries/6)));};
    const h=hub=room('w-'+code,m=>{if(my===token)board(m,code);}),libP=lib().then(()=>true,()=>false),haveHub=await h.ready;if(my!==token)return;const haveLib=haveHub||await libP;if(my!==token)return; // the road through the server is enough to begin with
    if(!haveLib&&!haveHub){N.err=T.net.fail;draw();return retry(asHost,4000);}
    if(!asHost){
      const held=haveHub?await knock():null;if(my!==token)return;
      if(held){
        const key=mine4+Math.random().toString(36).slice(2,8),l=relayLine('w-'+code+'-'+key,false);let ok=false;
        if(held.pid&&!onlyRelay)libP.then(v=>v&&my===token?direct(held.pid,my,12000):null).then(c=>{if(!c)return;if(my!==token)return void c.close();if(ok)return shorter(c,my);ok=true;l.close();attach(c,my);});
        l.on('open',()=>{if(ok)return;ok=true;if(my!==token)return l.close();attach(l,my);});await l.ready;if(my!==token)return l.close();if(ok)return;const ask=()=>!ok&&my===token&&h.send({r:key,hid:held.hid});ask();setTimeout(ask,900);
        setTimeout(()=>{if(!ok&&my===token){ok=true;l.close();retry(false,300);}},7000);return;}
      const c=haveLib&&!onlyRelay&&!haveHub?await direct(PRE+code,my,8000):null;if(my!==token){try{c?.close();}catch{}return;}
      if(c)return attach(c,my);
      try{N.peer?.destroy();}catch{}N.peer=null;
    }
    const hold=()=>{if(my!==token||N.state==='on')return;tries=0;N.err='';N.host=true;N.sid=Math.random().toString(36).slice(2,14)+mine4;N.state='on';me=1;claim();ids=1;since=performance.now();warm(false);if(!N.greeted){N.greeted=1;api.toast(T.net.open,5);}ping();const t=setInterval(()=>my===token?ping():clearInterval(t),10000);draw();};
    pid='';if(haveHub)hold();if(!await libP){if(my===token)hold();return;}if(my!==token)return;
    const stand=name=>{const peer=N.peer=name?new window.Peer(name,{debug:0,config:ICE}):new window.Peer({debug:0,config:ICE});
      peer.on('open',v=>{if(my!==token)return peer.destroy();pid=v;hold();ping();});peer.on('connection',c=>accept(c,my));
      peer.on('error',async e=>{if(my!==token)return;if(N.state==='on'){if(e.type==='unavailable-id'&&name)stand('');return;}
        if(e.type==='unavailable-id'){if(!haveHub)return retry(false,1200+Math.random()*1500);const held=await knock();if(my!==token)return;return held?open(code,false):stand('');} // the name is taken by somebody nobody can reach
        if(['network','server-error','socket-error','socket-closed','browser-incompatible','ssl-unavailable'].includes(e.type)){if(haveHub){pid='';hold();}else retry(true,2500);}});
      peer.on('disconnected',()=>{if(my===token&&N.state==='on')setTimeout(()=>{if(my===token&&!peer.destroyed)try{peer.reconnect();}catch{}},3000);});}; // the introduction server may vanish; friends stay connected
    stand(asHost&&haveHub?'':PRE+code);
  }
  // The holder of the world has gone. Everybody knows the same list, so everybody picks the same heir: computers before phones, then who came first.
  function heir(){const mine=(touch?1e7:0)+me,first=[...N.players.values()].every(p=>p.id<2||(p.touch?1e7:0)+p.id>mine),my=token,code=N.code;N.state='wait';draw();setTimeout(()=>my===token&&open(code,first),first?60:700+Math.random()*700);}
  const shut=()=>{try{return +sessionStorage.getItem('varosh-out')>Date.now();}catch{return false;}};
  const enter=()=>{if(shut()){api.toast(T.net.shut,8);S.solo=false;return;}account.rpc('banned',{d:device}).then(v=>{if(v){drop(true);api.toast(T.net.banned+new Date(v).toLocaleDateString('uk'),12);}}).catch(()=>{});wanted=true;named();tries=0;N.err='';open(WORLD+(copy>1?'-'+copy:''),false);};
  if(!S.solo&&!shut()){warm(true);setTimeout(()=>warm(false),180000);} // while the start page is open
  setInterval(()=>{if(N.state==='on'&&!N.host&&!document.hidden&&performance.now()-heard>QUIET)heir();},2000);
  document.addEventListener('visibilitychange',()=>{if(!wanted)return;
    if(document.hidden){if(touch&&N.host){token++;cut();N.state='wait';quiet=true;}} // a sleeping phone would freeze the world for all: let it go
    else if(quiet||N.state==='wait'){quiet=false;enter();}else heard=Math.max(heard,performance.now()-QUIET+5000);});
  // A far neighbour needs only one message a second.
  function relay(m,but){const now=performance.now();for(const [id,c] of N.conns){if(id===but||!c.open)continue;const r=N.players.get(id);if(!r)continue;r.fwd??=new Map();if(r.to&&dist(m.x,m.z,r.to.x,r.to.z)>FAR&&now-(r.fwd.get(m.i)||0)<950)continue;r.fwd.set(m.i,now);try{c.send(wire(m));}catch{}}}
  const clean=(d,i)=>({k:'s',i,x:num(d.x,-6e4,6e4),y:num(d.y,-900,3e3),z:num(d.z,-6e4,6e4),h:num(d.h,-7,7),m:str(d.m,5),r:str(d.r,60),...(d.o?{o:num(d.o,0,1e6)}:{}),...(d.b?{b:num(d.b,0,5)|0}:{}),...(d.q?{q:1}:{}),...(d.w?{w:num(d.w,0,5)|0}:{}),...(d.j?{j:1}:{}),...(TYPES[d.c]?{c:d.c,p:num(d.p,0,0xffffff,0xffffff),a:num(d.a,-7,7),t:num(d.t,-1.5,1.5),l:num(d.l,-1.5,1.5),v:num(d.v,-40,90)}:{})});
  const single=n=>{n=str(n,14).trim()||'?';if(/adm[iі1]n|адм[іиi]н/i.test(n))n='Ґазда';const has=v=>v===S.name||[...N.players.values()].some(p=>p.id>0&&p.name===v);let v=n;for(let i=2;has(v);i++)v=n.slice(0,11)+' '+i;return v;};
  const all=(m,but)=>{for(const [id,c] of N.conns)if(id!==but&&c.open)try{c.send(wire(m));}catch{}},send=m=>{if(N.host)all(m);else if(N.up?.open)try{N.up.send(wire(m));}catch{}};
  // On the way between two towns there is nobody to show the others to: movement is only passed on, the rest waits for the new town.
  let parted=false,waiting=[];const later4=(f,d)=>{if(!parted||d.k==='r'||d.k==='m')return false;if(d.k!=='s'&&waiting.length<200)waiting.push(f);return true;};
  setInterval(()=>{if(parted&&N.state==='on'&&last){const m=JSON.parse(last);m.i=1;N.host?relay(m):send(m);}},900);
  function depart(){if(parted)return;parted=true;clearG();N.goal=null;for(const p of N.players.values()){p.tag.hidden=true;p.car=null;}if(!box.hidden)box.hidden=true;$('#chat').hidden=true;}
  function arrive(d){
    ({people,cars,S,st,hero,P,params,api}=d);return LIVE;
  }
  function landed(){ // the first picture of the new town
    const A=E.home.at,D=[W[0]-A[0],W[1]-A[1],W[2]-A[2]];W=A;last='';lotT=0;own4.clear();N.shown='';N.at=null;scene.add(beacon);
    for(const p of N.players.values()){for(const q of [p,p.to])if(q){q.x+=D[0];q.y+=D[1];q.z+=D[2];}p.car=null;$('#bubbles').append(p.tag);p.person=Object.assign(people.add(lookOf(p.code)||looks[p.kind](seeded(p.name+p.id)),p.x,p.y,p.z,p.yaw),{kind:p.kind,name:p.name,own:1,remote:p.id,hidden:true,ph:0});}
    parted=false;for(const f of waiting.splice(0))f();if(N.g){const g=N.g;N.g=null;setG(g);}drawChat();draw();
  }
  function fromClient(id,d){
    if(!d||typeof d!=='object')return;if(later4(()=>N.conns.has(id)&&fromClient(id,d),d)){const p=N.players.get(id);if(p&&d.k==='s'){p.seen=performance.now();relay(clean(local(d),id),id);}return;}
    d=local(d);const c=N.conns.get(id);
    if(d.k==='hi'){if(N.players.has(id))return;const m={k:'join',i:id,b:str(d.b,8),u:str(d.u,8),n:single(d.n),l:str(d.l,8),h:homes(d.h),f:d.f?1:0,v:num(d.v,0,2)|0},dev=str(d.d,40);if(out.has(dev)){c?.send({k:'z',a:'kick',i:1});return void setTimeout(()=>c?.close(),300);}if(/^[a-z0-9]{16,32}$/.test(dev))account.rpc('banned',{d:dev}).then(v=>{if(v)throwOut(id,dev);}).catch(()=>{});{const k=Math.random().toString(36).slice(2,14);keys.set(id,k);c?.send({k:'you',i:id,t:k,s:N.sid,v:[...LOTS.values()],p:[{i:1,...hello(),d:undefined,z:chief?.isAdmin()?1:0},...[...N.players.values()].filter(p=>p.id>0).map(p=>({i:p.id,u:p.u,b:p.b,z:p.adm?1:0,n:p.name,l:p.code,h:p.homes,f:p.touch?1:0,v:p.voice}))],g:N.g});}join(m);{const p=N.players.get(id);if(p)p.dev=dev;}all(m,id);}
    else if(d.k==='s'){const m=clean(d,id);state(m);relay(m,id);}else if(d.k==='v'||d.k==='vx'){const p=N.players.get(id),now=performance.now();if(!p)return;p.room5=Math.min(8,(p.room5??8)+(now-(p.last5||now))/1200);p.last5=now;if(d.k==='v'){const m=lot(d);if(!m||p.room5<1)return;p.room5--;m.b=p.u;keepLot(m);all({k:'v',...m},id);}else{const g=str(d.g,10);const was=LOTS.get(g);if(!was)return;if(TYPES[was.c].only&&(was.b===mine4.slice(0,8)&&chief?.isAdmin()||[...N.players.values()].some(q=>q.adm&&q.u===was.b)))p.may=now;dropLot(g);all({k:'vx',g},id);}}else if(d.k==='u'){const m={k:'u',i:id,f:str(d.f,80),s:num(d.s,0,7200)};tuned(m);all(m,id);}else if(d.k==='e'){const m={k:'e',i:id,e:num(d.e,0,99)|0};emote(m);all(m,id);}
    else if(d.k==='h'){const p=N.players.get(id);if(p)p.homes=homes(d.h);all({k:'h',i:id,h:homes(d.h)},id);}else if(d.k==='l'){const m={k:'l',i:id,l:str(d.l,8)};relook(m);all(m,id);}else if(d.k==='m'){const p=N.players.get(id),m={k:'m',i:id,v:num(d.v,0,2)|0};if(p)p.voice=m.v;all(m,id);}else if(d.k==='r')pass(id,d);else if(d.k==='q')ask(id,d);else if(d.k==='z')command(id,d);else if(d.k==='a')arrested(id,d);else if(d.k==='w'||d.k==='f'||d.k==='x')fight(id,d);
    else if(d.k==='c'){const s=words(d.t),p=N.players.get(id);if(!s||!p)return;const now=performance.now();p.room4=Math.min(4,(p.room4??4)+(now-(p.last4||now))/2500);p.last4=now;if(p.room4<1)return;p.room4--;const m={k:'c',i:id,t:s};heardChat(m);all(m,id);}
  }
  function fromHost(d){
    if(!d||typeof d!=='object')return;if(later4(()=>fromHost(d),d)){const p=d.k==='s'&&N.players.get(num(d.i));if(p)p.seen=performance.now();return;}d=local(d);
    if(d.k==='you'){me=num(d.i,1,1e6)|0;tries=0;N.err='';N.state='on';N.sid=str(d.s,40);N.key=str(d.t,14);warm(false);claim();for(const p of (Array.isArray(d.p)?d.p:[]).slice(0,MAX))join(p,true);setG(d.g);{const their=new Map((Array.isArray(d.v)?d.v:[]).slice(0,80).map(lot).filter(Boolean).map(m=>[m.g,m]));for(const m of [...LOTS.values()])if(!their.has(m.g)){if(m.b===mine4.slice(0,8))lotMsg('v',m);else dropLot(m.g);}for(const m of their.values())if(!LOTS.has(m.g))LOTS.set(m.g,m);}if(!N.greeted){N.greeted=1;api.toast(T.net.joined+count(),5);}draw();}
    else if(d.k==='m'){const p=N.players.get(num(d.i));if(p)p.voice=num(d.v,0,2)|0;}else if(d.k==='r')voice.hear(num(d.i),d);else if(d.k==='move'){const t=token;setTimeout(()=>t===token&&open(N.code,false),700);}else if(d.k==='full'){copy=copy%5+1;enter();}else if(d.k==='join')join(d);else if(d.k==='bye')gone(num(d.i));else if(d.k==='s')state(d);else if(d.k==='v'){const m=lot(d);m&&keepLot(m);}else if(d.k==='vx')dropLot(str(d.g,10));else if(d.k==='w'){const m=shotOf(d,num(d.i)),p=N.players.get(m.i);if(m.w>5&&!p?.adm&&!p?.car?.T.only)verify(m.i);else api.arms().remoteShot(m,p?.name);}else if(d.k==='f')struck(num(d.i),d);else if(d.k==='x')fell4(d);else if(d.k==='u')tuned(d);else if(d.k==='z')obey(num(d.i),d);else if(d.k==='zd')chief?.banned(str(d.d,40),str(d.n,14),num(d.h,1,876000,24));else if(d.k==='a')api.arrested?.(N.players.get(num(d.i))?.name);else if(d.k==='l')relook(d);else if(d.k==='e')emote(d);else if(d.k==='c')heardChat(d);else if(d.k==='h'){const p=N.players.get(num(d.i));if(p)p.homes=homes(d.h);}else if(d.k==='g')setG(d.g);
  }
  // ---- the administrator: a sign on the name and commands, both believed only after the server has confirmed this very player of this very world
  let chief=null;const out=new Set(),ORDERS=['heal','god','cash','kick','ban','bring','say','seat'];
  let sealed='',sealing=null; // the player of the world for whom the server has confirmed the administrator
  function claim(again=0){if(!chief?.isAdmin()||N.state!=='on'||!N.sid)return Promise.resolve(false);const i=me,s=N.sid,k=s+':'+i;if(sealing?.k===k)return sealing.p;
    const p=account.rpc('stamp',{k}).then(v=>{if(v!==true)throw new Error('stamp');if(N.state!=='on'||me!==i||N.sid!==s)return false;sealed=k;send({k:'z',a:'me',i});return true;}).catch(()=>{if(again<6&&N.sid===s&&me===i)setTimeout(()=>sealed!==k&&claim(again+1),2500*(again+1));return false;}).finally(()=>{if(sealing?.k===k)sealing=null;});sealing={k,p};return p;}
  function verify(id){const p=N.players.get(id),s=N.sid;if(!p||p.adm)return Promise.resolve(!!p?.adm);if(p.asking)return p.asking;if(p.asked>performance.now())return Promise.resolve(false);p.asked=performance.now()+1200;return p.asking=account.rpc('stamped',{k:s+':'+id}).then(v=>{if(v===true&&N.sid===s&&N.players.get(id)===p){p.adm=true;retag(p);draw();}return v===true;}).catch(()=>false).finally(()=>{p.asking=null;});}
  // An order from somebody not yet confirmed is not lost: the server is asked, a few times if need be.
  async function sure(id,n=4){const p=N.players.get(id);if(!p)return false;if((p.doubt||0)>3&&!p.adm)return false;p.doubt=(p.doubt||0)+1;try{for(;n>0;n--){if(await verify(id))return true;if(N.players.get(id)!==p)return false;await new Promise(r=>setTimeout(r,1400));}return false;}finally{p.doubt--;}}
  function throwOut(id,dev){if(dev)out.add(dev);const c=N.conns.get(id);try{c?.send({k:'z',a:'kick',i:1});}catch{}setTimeout(()=>{try{c?.close();}catch{}},400);}
  function obey(i,d){if(d.a==='me')return void verify(i);const p=N.players.get(i);if(d.a==='kick'&&i===1&&!p?.adm){chief?.obey({a:'kick'});return;}if(d.a==='ok'){if(p&&chief?.isAdmin())chief.answered?.(i,num(d.v,0,2)|0);return;}if(!p||!ORDERS.includes(d.a))return;if(!p.adm)return void sure(i).then(v=>v&&N.players.get(i)===p&&obey(i,d));chief?.obey({a:d.a,ok:v=>report(i,v),c:TYPES[d.c]?d.c:'',v:d.v?1:0,x:num(d.x,-6e4,6e4),z:num(d.z,-6e4,6e4),s:str(d.s,140)});}
  const report=(t,v)=>{if(N.state!=='on')return;if(N.host)try{N.conns.get(t)?.send({k:'z',i:1,a:'ok',v});}catch{}else send({k:'z',i:me,t,a:'ok',v});}; // to the administrator: done or not
  function command(id,d){ // the holder of the world passes them on
    const a=str(d.a,6);if(a==='me'){verify(id).then(v=>v&&all({k:'z',a:'me',i:id},id));return;}if(a==='ok'){const t=num(d.t,1,1e6)|0,v=num(d.v,0,2)|0;if(t===1)obey(id,{a,v});else if(N.players.get(t)?.adm)try{N.conns.get(t)?.send({k:'z',i:id,a,v});}catch{}return;}if(!ORDERS.includes(a))return;if(id===1?!chief?.isAdmin():!N.players.get(id)?.adm){if(id!==1)sure(id).then(v=>v&&command(id,d));return;}
    const t=num(d.t,0,1e6)|0,m={k:'z',i:id,a,...(a==='seat'&&TYPES[d.c]?{c:d.c}:{}),v:d.v?1:0,x:num(d.x,-6e4,6e4),z:num(d.z,-6e4,6e4),s:str(d.s,140)},to=N.players.get(t);if(a==='seat'&&TYPES[d.c]?.only)for(const p of t?[to]:N.players.values())if(p)p.may=performance.now();
    if(t===1){if(id!==1)obey(id,m);if(a==='ban'&&id!==1)try{N.conns.get(id)?.send({k:'zd',d:device,n:S.name,h:num(d.h,1,876000,24)});}catch{}return;}if(!t){all(m,id);if(id!==1)obey(id,m);return;}
    try{N.conns.get(t)?.send(m);}catch{}if(a==='ban'&&to?.dev){const h=num(d.h,1,876000,24);if(id===1)chief.banned(to.dev,to.name,h);else try{N.conns.get(id)?.send({k:'zd',d:to.dev,n:to.name,h});}catch{}}if(a==='kick'||a==='ban')setTimeout(()=>throwOut(t,to?.dev),500);
  }
  // ---- players in the police stop those who have stars
  function arrested(id,d){const c=N.players.get(id),t=num(d.t,1,1e6)|0;if(id!==1&&!c?.j)return;const at=id===1?body:c,q=t===1?body:N.players.get(t);if(!q||dist(at.x,at.z,q.x,q.z)>16)return;if(t===1)api.arrested?.(c.name);else try{N.conns.get(t)?.send({k:'a',i:id});}catch{}}
  function retag(p){const k=(p.adm?1:0)+'|'+(p.w||0)+'|'+(p.j?1:0)+p.name;if(p.tagged===k)return;p.tagged=k;p.tag.replaceChildren(...(p.adm?[Object.assign(document.createElement('i'),{textContent:'Admin'})]:[]),p.name+(p.j?' · Поліція':''),...(p.w?[Object.assign(document.createElement('u'),{textContent:' '+'★'.repeat(p.w)})]:[]));p.tag.classList.toggle('cop',!!p.j);}
  // ---- voices: the holder only hands over the two short letters by which two players find each other
  function pass(id,d){const p=N.players.get(id),s=typeof d.s==='string'&&d.s.length<9000?d.s:'';if(!p||!p.voice||!s)return;const now=performance.now();p.room6=Math.min(16,(p.room6??16)+(now-(p.last6||now))/700);p.last6=now;if(p.room6<1)return;p.room6--;
    const t=num(d.t,1,1e6)|0,m={k:'r',i:id,o:d.o?1:0,c:str(d.c,12),s};if(t===1)voice.hear(id,m);else if(N.players.get(t)?.voice)try{N.conns.get(t)?.send(m);}catch{}}
  // ---- grapes, slippers and pitchforks between players: the one who is hit counts it himself
  const V=v=>num(v,-60,60),shotOf=(d,i)=>({k:'w',i,w:num(d.w,1,7)|0,...(d.q?{q:1}:{}),x:num(d.x,-6e4,6e4),y:num(d.y,-900,3e3),z:num(d.z,-6e4,6e4),vx:V(d.vx),vy:V(d.vy),vz:V(d.vz)});
  const struck=(i,d)=>{const p=N.players.get(i);if(p)api.arms().hurt(num(d.d,0,40),'net',p.name);},fell4=d=>{if(str(d.t,14)===S.name){api.pay(25);api.toast(api.arms().won+str(d.n,14)+' +25',5);}};
  function fight(id,d){const p=N.players.get(id);if(!p)return;const now=performance.now();p.room5=Math.min(10,(p.room5??10)+(now-(p.last5||now))/140);p.last5=now;if(p.room5<1)return;p.room5--;
    if(d.k==='w'){const m=shotOf(d,id);if(m.w>5&&!p.adm&&!(p.may&&p.car?.T.only))return void verify(id);api.arms().remoteShot(m,p.name);all(m,id);}else if(d.k==='x'){const m={k:'x',i:id,n:p.name,t:str(d.t,14)};fell4(m);all(m,id);}
    else{const t=num(d.t,1,1e6)|0,m={k:'f',i:id,d:num(d.d,0,40)};if(t===1)struck(id,m);else try{N.conns.get(t)?.send(m);}catch{}}}
  const fighting={shot(w,x,y,z,vx,vy,vz,q){if(N.state!=='on')return;const r=v=>+v.toFixed(2),m={k:'w',i:me,w,x:r(x),y:r(y),z:r(z),vx:r(vx),vy:r(vy),vz:r(vz),...(q?{q:1}:{})};send(m);},hit(t,d){if(N.state!=='on')return;const m={k:'f',i:me,t,d};if(N.host)try{N.conns.get(t)?.send(m);}catch{}else send(m);},died(t){if(N.state==='on')send({k:'x',i:me,n:S.name,t});}};
  const homes=h=>(Array.isArray(h)?h:[]).slice(0,6).map(q=>[str(q?.[0],50),(Array.isArray(q?.[1])?q[1]:[]).slice(0,9).map(u=>str(u,12))]);
  // ---- vehicles without a driver: whatever a player leaves or the administrator puts down stands there for everybody, also for those who come later
  const lot=d=>{const g=str(d?.g,10);return g&&TYPES[d.c]?{g,c:d.c,x:num(d.x,-6e4,6e4),y:num(d.y,-900,3e3),z:num(d.z,-6e4,6e4),a:num(d.a,-7,7),p:num(d.p,0,0xffffff,0xffffff)|0,o:num(d.o,0,2)|0,n:str(d.n,8),b:str(d.b,8),w:str(d.w,8)}:null;},own4=new Map();let lotT=0;
  const lotMsg=(k,m)=>send({k,i:1,...m});
  function keepLot(m){LOTS.delete(m.g);LOTS.set(m.g,m);const his=[...LOTS.values()].filter(q=>q.b===m.b);if(his.length>12)dropLot(his[0].g);while(LOTS.size>70)dropLot(LOTS.keys().next().value);}
  function dropLot(g){LOTS.delete(g);const v=own4.get(g);own4.delete(g);if(v&&v!==st.car&&cars.list.includes(v)){cars.remove(v);E.shadowsChanged();}}
  function putCar(v,free){ // mine: now it stands here
    if(!v||v.sale||v.duty||v.net&&!v.gid)return;if(v.gid)takeCar(v);const g=Math.random().toString(36).slice(2,11),m={g,c:v.type,x:+(v.x+W[0]).toFixed(2),y:+(v.y+W[1]).toFixed(2),z:+(v.z+W[2]).toFixed(2),a:+wrap(v.h).toFixed(3),p:v.color.getHex(),o:free||v.all4?1:v.mine?2:v.open?1:0,n:cars.code(v)||'',b:mine4.slice(0,8),w:free?mine4.slice(0,8):v.by4||''};
    if(free){v.all4=true;v.by4=m.w;}else if(v.all4)setTimeout(()=>{if(LOTS.has(g)){dropLot(g);if(N.state==='on')lotMsg('vx',{g});}},30000); // the administrator's car: once used and left it goes away by itself
    v.gid=g;own4.set(g,v);keepLot(m);if(N.state==='on')lotMsg('v',m);}
  function takeCar(v){const g=v?.gid;if(!g)return;v.gid=null;own4.delete(g);LOTS.delete(g);if(N.state==='on')lotMsg('vx',{g});}
  function room5(type){const set=cars.sets[type];if(!set)return false;for(const far of [150,45]){if(set.used<set.cap)return true;const v=cars.list.find(v=>v.type===type&&v.parked&&!v.net&&!v.gid&&!v.mine&&v!==st.car&&dist(v.x,v.z,body.x,body.z)>far);if(v)cars.remove(v);}return set.used<set.cap;}
  function lots(dt){if((lotT+=dt)<.5)return;lotT=0;
    for(const m of [...LOTS.values()]){const x=m.x-W[0],z=m.z-W[2],d=dist(x,z,body.x,body.z);let v=own4.get(m.g);
      if(v&&!cars.list.includes(v)){own4.delete(m.g);if(m.b===mine4.slice(0,8)&&d<500){LOTS.delete(m.g);if(N.state==='on')lotMsg('vx',{g:m.g});continue;}v=null;}
      if(v&&d>650&&v!==st.car){own4.delete(m.g);if(cars.list.includes(v))cars.remove(v);continue;}
      if(!v&&d<420){const twin=cars.list.find(q=>q.type===m.c&&q.parked&&!q.net&&!q.gid&&!q.mine&&q!==st.car&&dist(q.x,q.z,x,z)<3);if(twin)cars.remove(twin);if(!room5(m.c))continue;v=cars.add(m.c,x,z,m.a,new THREE.Color(m.p),true);if(!v)continue;
        v.gid=m.g;v.moved=true;v.open=m.o===1;v.all4=m.o===1;v.by4=m.w;if(m.o===2&&m.b!==mine4.slice(0,8))v.net='lot';if(m.n)cars.bent(v,m.n);if(v.T.air&&m.y-W[1]>v.y+1.5){v.y=m.y-W[1];cars.place(v);}own4.set(m.g,v);E.shadowsChanged();}}
  }
  // ---- the others on my screen
  function join(m,quiet){const id=num(m.i,1,1e6)|0,u=str(m.u,8);if(!id||id===me||N.players.has(id))return;
    const old=u&&[...N.players.values()].find(p=>p.id<0&&p.u===u);if(old){rekey(old,id);Object.assign(old,{shade:0,b:str(m.b,8),seen:performance.now(),name:str(m.n,14)||old.name,touch:!!m.f,voice:num(m.v,0,2)|0,homes:homes(m.h),adm:false,asked:0});old.person.name=old.name;relook({i:id,l:m.l});retag(old);if(m.z)verify(id);draw();return;}
    if(N.players.size>=MAX)return;const code=str(m.l,8),kind=kindOf(code)||(['boy','girl','man','woman','granny','grandpa'].includes(m.l)?m.l:'boy'),name=str(m.n,14)||'?',tag=document.createElement('div');tag.className='nametag';tag.hidden=true;$('#bubbles').append(tag);
    const person=Object.assign(people.add(lookOf(code)||looks[kind](seeded(name+id)),0,-500,0,0),{kind,name,own:1,remote:id,hidden:true,ph:0});N.players.set(id,{id,u,b:str(m.b,8),name,kind,code:code||kind,touch:!!m.f,voice:num(m.v,0,2)|0,homes:homes(m.h),person,tag,car:null,seen:performance.now(),to:null,x:0,y:0,z:0,yaw:0,vx:0,vy:0,vz:0,room:'',mode:'foot'});retag(N.players.get(id));if(m.z)verify(id);if(!quiet){api.toast(name+' '+T.net.came);api.beep([[660,.07],[880,.1]]);}draw();}
  function state(m){const p=N.players.get(num(m.i,0,1e6)|0);if(!p)return;const now=performance.now(),dt=Math.max(.05,Math.min(1.6,(now-p.seen)/1000)),x=num(m.x,-5e4,5e4),y=num(m.y,-500,3e3),z=num(m.z,-5e4,5e4);p.seen=now;
    const jump=!p.to||dist(x,z,p.to.x,p.to.z)>40||Math.abs(y-p.to.y)>25;p.gap=dt;p.vx=jump?0:(x-p.to.x)/dt;p.vy=jump?0:(y-p.to.y)/dt;p.vz=jump?0:(z-p.to.z)/dt;p.to={x,y,z,yaw:num(m.h,-7,7),t:now};if(jump)Object.assign(p,{x,y,z,yaw:p.to.yaw});
    p.mode=['foot','jet','car','bike','ride'].includes(m.m)?m.m:'foot';p.person.arm=num(m.b,0,5)|0;p.down=!!m.q;p.w=num(m.w,0,5)|0;p.j=m.j?1:0;retag(p);p.room=str(m.r,60);p.ride=num(m.o,0,1e6)|0;
    const type=TYPES[m.c]?m.c:null;if(p.car&&(p.car.type!==type)){cars.remove(p.car);p.car=null;}
    if(type&&!p.car){for(const v of cars.list)if(v.type===type&&v.parked&&!v.net&&!v.gid&&v!==st.car&&dist(v.x,v.z,x,z)<4){cars.remove(v);break;}const set=cars.sets[type];if(set.used>=set.cap)for(const v of cars.list)if(v.type===type&&v.parked&&!v.net&&!v.gid&&v!==st.car&&dist(v.x,v.z,body.x,body.z)>150){cars.remove(v);break;}
      p.car=cars.add(type,x,z,num(m.a,-7,7),new THREE.Color(num(m.p,0,0xffffff,0xffffff)|0));if(p.car){p.car.net=id0(p);p.car.moved=true;p.car.parked=false;}}
    if(p.car){p.ca=num(m.a,-7,7);p.cp=num(m.t,-1.5,1.5);p.cr=num(m.l,-1.5,1.5);p.cv=num(m.v,-40,90);const n=str(m.n,8);if(n!==(p.bent||'')||p.car.from!==id0(p)){p.bent=n;p.car.from=id0(p);cars.bent(p.car,n);}}
  }
  // What plays in his car: the name of the song and how far it is.
  function tuned(m){const p=N.players.get(num(m.i,0,1e6)|0);if(p)p.tune={f:str(m.f,80),s:num(m.s,0,7200),at:performance.now()};}
  function relook(m){const p=N.players.get(num(m.i,0,1e6)|0),c=str(m.l,8),L=lookOf(c);if(p&&L){p.code=c;p.kind=p.person.kind=kindOf(c);p.person.look=L;}}
  const id0=p=>p.id;
  function emote(m){const p=N.players.get(num(m.i));if(!p)return;const i=num(m.e,0,99)|0;if(i===50)p.dance=performance.now()+7000;else if(T.net.say[i])api.bubble(p.person,T.net.say[i],5);}
  // ---- chat: plain text for everybody in the world, never kept anywhere
  const words=v=>str(v,140).replace(/(https?:\/\/|www\.)\S+/gi,'…').replace(/\s+/g,' ').trim(),chat=[],muted=new Set(),cbox=$('#chat'),clog=$('#chatlog'),cbtn=$('#chatbtn');let tokens=4,tokT=performance.now(),unread=0;
  function heardChat(m){const p=N.players.get(num(m.i,0,1e6)|0),s=words(m.t);if(!p||!s||muted.has(p.name))return;line(p.name,s);api.bubble(p.person,s,7);api.beep([[880,.04],[1180,.05]]);if(cbox.hidden){unread++;badge4();}}
  function line(who,text,mine){if(mine?chief?.isAdmin():[...N.players.values()].some(p=>p.adm&&p.name===who))who='Admin · '+who;chat.unshift({who,text,mine});chat.length=Math.min(chat.length,60);const e=document.createElement('p');e.append(Object.assign(document.createElement('b'),{textContent:who+': '}),text);clog.append(e);while(clog.children.length>4)clog.firstChild.remove();setTimeout(()=>e.remove(),14000);if(!cbox.hidden)drawChat();}
  const badge4=()=>{cbtn.textContent=T.chat.button+(unread?' '+unread:'');cbtn.classList.toggle('new',unread>0);};
  function drawChat(){$('#chatall').replaceChildren(...(chat.length?chat.map(m=>{const e=document.createElement('p');e.className=m.mine?'mine':'';e.append(Object.assign(document.createElement('b'),{textContent:m.who+': '}),m.text);if(!m.mine){const b=Object.assign(document.createElement('button'),{type:'button',textContent:muted.has(m.who)?T.chat.unmute:T.chat.mute});b.onclick=()=>{muted.has(m.who)?muted.delete(m.who):muted.add(m.who);drawChat();};e.append(b);}return e;}):[Object.assign(document.createElement('p'),{textContent:N.state!=='on'?T.chat.off:N.players.size?T.chat.none:T.chat.alone})]));}
  function say4(v){const s=words(v);if(!s)return true;if(N.state!=='on'){api.toast(T.chat.off,4);return false;}const now=performance.now();tokens=Math.min(4,tokens+(now-tokT)/2500);tokT=now;if(tokens<1){api.toast(T.chat.fast);return false;}tokens--;send({k:'c',i:1,t:s});line(S.name,s,true);api.bubble(hero,s,7);api.said?.();return true;}
  function chatOpen(v=cbox.hidden){cbox.hidden=!v;if(v){unread=0;badge4();drawChat();try{document.exitPointerLock();}catch{}}else $('#chatin').blur();api.menu(v);if(v)$('#chatin').focus();}
  voice=createVoice({N,ICE,me:()=>me,here:()=>({x:body.x,y:body.y,z:body.z,room:E.room?(E.room.key||'atb'):''}),toast:(...a)=>api.toast(...a),muted,btn:$('#micbtn'),
    post(id,m){if(N.state!=='on')return;m={k:'r',i:me,t:id,...m};if(N.host)try{N.conns.get(id)?.send(m);}catch{}else send(m);},shout(v){if(N.state==='on')send({k:'m',i:me,v});if(!box.hidden)draw();}});
  $('#chattitle').textContent=T.chat.title;$('#chatnote').textContent=T.chat.note;$('#chatin').placeholder=T.chat.ph;$('#chatsend').textContent=T.chat.send;badge4();
  $('#chatform').addEventListener('submit',e=>{e.preventDefault();const i=$('#chatin');if(!i.value.trim())return chatOpen(false);if(say4(i.value)){i.value='';if(!touch)chatOpen(false);}});
  $('#chatin').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')chatOpen(false);});cbtn.addEventListener('click',()=>chatOpen());$('#chatclose').addEventListener('click',()=>chatOpen(false));
  setInterval(()=>{if(N.state==='on'&&last&&document.hidden){const m=JSON.parse(last);m.i=1;N.host?relay(m):send(m);}},4000); // a hidden tab still says it is here
  const v3=new THREE.Vector3();
  function update(dt,t){
    if(parted)landed();if(N.state==='on'&&(sendT+=dt)>.1){sendT=0;const v=st.car,own=v&&!st.ride,m={k:'s',x:+body.x.toFixed(2),y:+body.y.toFixed(2),z:+body.z.toFixed(2),h:+hero.yaw.toFixed(2),m:st.ride?'ride':st.mode,r:E.room?(E.room.key||'atb'):'',...(hero.arm?{b:hero.arm}:{}),...(api.arms().dead?{q:1}:{}),...(api.law?.()?.P.stars?{w:api.law().P.stars}:{}),...(api.law?.()?.duty?{j:1}:{}),...(st.ride?{o:st.ride}:{}),...(own?{c:v.type,p:v.color.getHex(),a:+v.h.toFixed(3),t:+v.pitch.toFixed(3),l:+v.roll.toFixed(3),v:+v.v.toFixed(1),...(cars.code(v)?{n:cars.code(v)}:{})}:{})},j=JSON.stringify(m);
      m.i=1;if(j!==last||(N.beat=(N.beat||0)+1)>10){N.beat=0;last=j;N.host?relay(m):send(m);}}
    const room=E.room?(E.room.key||'atb'):'';
    for(const p of N.players.values()){
      if(!p.to)continue;const age=Math.min(p.gap>.2?.55:.25,(performance.now()-p.to.t)/1000),k=Math.min(1,dt*9),ox=p.x,oz=p.z;p.x+=(p.to.x+p.vx*age-p.x)*k;p.y+=(p.to.y+p.vy*age-p.y)*k;p.z+=(p.to.z+p.vz*age-p.z)*k;p.yaw=wrap(p.yaw+wrap(p.to.yaw-p.yaw)*k);
      const q=p.person,sp=Math.hypot(p.x-ox,p.z-oz)/Math.max(dt,.001),v=p.car;p.sp=(p.sp||0)+(sp-(p.sp||0))*Math.min(1,dt*8);q.x=p.x;q.z=p.z;q.y=p.y-.12;q.yaw=p.yaw;q.pitch=q.roll=0;q.ph+=dt*Math.min(p.sp>12?14:11.5,p.sp*(p.sp>4?3:5.1));
      if(v){v.x=p.x;v.z=p.z;v.v=p.cv;v.h=wrap(v.h+wrap(p.ca-v.h)*k);v.pitch+=(p.cp-v.pitch)*k;v.roll+=(p.cr-v.roll)*k;v.siren=!!p.j&&v.type==='police';if(v.T.air)v.y=p.y-.12;else{v.y=E.groundAt(v.x,v.z)-(v.type==='bike'?.14:.21);cars.settle(v,true);}v.pitch=p.cp;cars.place(v);}
      q.pose=p.down?POSE.fallen():p.mode==='foot'&&!room&&p.y>E.groundAt(p.x,p.z)+.35&&Math.abs(p.vy)>1.2?POSE.air(Math.max(-1,Math.min(1,p.vy/6))):p.mode==='bike'&&p.car?.T?.ride?{...POSE.fly(0),bob:.07}:p.mode==='bike'?{...POSE.bike(t*Math.max(0,p.cv||0)*1.4,0),bob:.07}:p.mode==='jet'?POSE.jet(t,Math.min(1,p.sp/45)):p.dance>performance.now()?POSE.dance(t,p.id):p.sp>12?POSE.sprint(q.ph):p.sp>4?POSE.run(q.ph):p.sp>.4?POSE.walk(q.ph):POSE.idle(t,p.id);
      if(p.mode==='bike'&&v){q.yaw=v.h;q.x=v.x-Math.sin(v.h)*.3;q.z=v.z+Math.cos(v.h)*.3;q.y=v.y;}
      q.hidden=p.room!==room||p.mode==='car'||p.mode==='ride';q.jet=p.mode==='jet'&&!q.hidden;q.push=Math.min(1,.45+Math.max(0,p.vy||0)*.08+(p.sp||0)/60);const vis=p.room===room&&dist(p.x,p.z,body.x,body.z)<(room?30:180);
      v3.set(p.x,p.y+(p.mode==='car'?2.3:2.15),p.z).project(camera);p.tag.hidden=!vis||v3.z>=1;if(!p.tag.hidden)p.tag.style.transform=`translate(${(v3.x*.5+.5)*innerWidth}px,${(-v3.y*.5+.5)*innerHeight}px) translate(-50%,-100%)`;
    }
    if(st.ride){const p=N.players.get(st.ride);if(!p||!p.car)api.leaveRide();else{body.set(p.car.x,p.car.T.air?p.car.y+.12:E.groundAt(p.car.x,p.car.z),p.car.z);}}
    lots(dt);group(dt,t);
  }
  // ---- quests for several players: the host keeps the score, everybody sees the same places
  const beacon=Props.beacon(),items=[];beacon.visible=false;scene.add(beacon);let itemKey='',prog=0,taken=0;
  const inside=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c;};
  const KIND={
    toloka:{need:n=>8+n*6,places(g){const v=P.poliPoly,r=seeded('t'+g.seed),xs=v.map(p=>p[0]),zs=v.map(p=>p[1]),x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,d=Math.max(...zs)-z0,o=[];for(const gap of [4,1])for(let i=0;i<4000&&o.length<g.need+4;i++){const x=x0+r()*w,z=z0+r()*d;if(inside(x,z,v)&&dist(x,z,...P.poliAt)<230&&o.every(q=>dist(q[0],q[1],x,z)>gap))o.push([x,z]);}return o;},mesh:()=>Props.bunch(),reach:1.9,end:()=>P.poliAt},
    svalba:{need:()=>4,places:()=>[E.town?LOC.bags[0]:[-96,-86],[P.mishko[0]+3,P.mishko[1]+3],[P.bus.x+6,P.bus.z+9],E.town?LOC.bags[1]:[146.5,-91]],mesh:i=>i===3?Props.suitcase(0x20242a):Props.suitcase([0xd9345a,0x6b2436,0xe8d9a8][i]),reach:3,end:()=>[P.kostel[0]+0,P.kostel[1]+0]},
    race:{need:()=>8,places(g){const r=seeded('r'+g.seed),n=cars.nodes,o=[];let a=E.town?LOC.race[0]:[170,-62];const C=E.town?LOC.race[1]:[-250,-80];for(let i=0;i<8;i++){let b=null;for(let k=0;k<900&&!b;k++){const q=n[Math.floor(r()*n.length)],d=dist(q[0],q[1],a[0],a[1]);if(d>150&&d<330&&Math.abs(q[0]-C[0])<950&&Math.abs(q[1]-C[1])<(E.town?700:480)&&o.every(p=>dist(p[0],p[1],q[0],q[1])>110))b=[q[0],q[1]];}b??=[a[0]-120,a[1]];o.push(b);a=b;}return o;},reach:11},
  };
  const count=()=>N.players.size+1,near=(at,r)=>[[1,body.x,body.z,E.room],...[...N.players.values()].map(p=>[p.id,p.x,p.z,p.room])].filter(q=>!q[3]&&dist(q[1],q[2],...at)<r).map(q=>q[0]);
  function ask(id,d){ // only the host decides
    const g=N.g;
    if(d.a==='start'&&KIND[d.q]&&!g){if(count()<2)return;N.g={tn:str(d.tn,12),e:Array.isArray(d.e)?[num(d.e[0],-6e4,6e4),num(d.e[1],-6e4,6e4)]:null,q:d.q,seed:Math.floor(Math.random()*1e6),step:0,by:id,need:KIND[d.q].need(Math.min(4,count())),got:[],pos:{},place:[],n:count(),t0:0};N.age=0;if(d.q==='race')N.left=8;push();}
    else if(d.a==='take'&&g&&!g.step&&g.q!=='race'){const i=num(d.i,0,199)|0;if(!g.got.includes(i)){g.got.push(i);if(g.got.length>=g.need)g.step=1;push();}}
    else if(d.a==='pass'&&g?.q==='race'&&g.step===1){const n=num(d.i,0,8)|0;if(n===(g.pos[id]||0)+1){g.pos[id]=n;if(n>=g.need&&!g.place.includes(id)){g.place.push(id);if(g.place.length===1)N.left=75;}push();step();}}
    else if(d.a==='stop'&&g&&(id===g.by||(g.by!==1&&!N.players.has(g.by)))){N.g=null;all({k:'g',g:null});setG(null);}
  }
  const push=()=>{all({k:'g',g:N.g});setG(N.g);},want=m=>{if(N.host)ask(1,m);else send({k:'q',...m});};
  function step(){const g=N.g;if(!g||!N.host)return;if(g.q==='race'&&g.step===1&&g.place.length>=count()){g.step=9;push();N.left=6;}}
  function hostTick(dt){const g=N.g;if(!g)return;
    if((N.age=(N.age||0)+dt)>900){N.g=null;all({k:'g',g:null});return setG(null);} // nobody finished in a quarter of an hour
    if(g.step===9){if((N.left-=dt)<0){N.g=null;all({k:'g',g:null});setG(null);}return;}
    if(g.q==='race'){if(g.step===0){const w=Math.ceil(N.left);if((N.left-=dt)<=0){g.step=1;N.left=1e9;push();}else if(Math.ceil(N.left)!==w){g.t0=Math.ceil(N.left);push();}}else if(g.place.length&&(N.left-=dt)<0){g.step=9;push();N.left=6;}return;}
    if(g.step===1){const at=g.e?[g.e[0]-W[0],g.e[1]-W[2]]:KIND[g.q].end(),here=near(at,16).length,need=2;if(here!==g.here){g.here=here;push();}if(here>=need&&here>1){g.step=9;push();N.left=6;}}
  }
  function clearG(){for(const m of items)if(m)scene.remove(m);items.length=0;itemKey='';beacon.visible=false;$('#gtask').hidden=true;}
  function setG(g){
    if(!g||!KIND[g.q]){const was=N.g||itemKey;N.g=null;clearG();if(was)draw();return;}
    const fresh=!N.shown||N.shown!==g.q+g.seed;N.g=g={tn:str(g.tn,12),e:Array.isArray(g.e)?[num(g.e[0],-6e4,6e4),num(g.e[1],-6e4,6e4)]:null,q:g.q,by:num(g.by,0,1e6)|0,seed:num(g.seed,0,1e7),step:num(g.step,0,9)|0,need:num(g.need,1,99)|0,got:(Array.isArray(g.got)?g.got:[]).slice(0,99).map(v=>num(v,0,199)|0),pos:g.pos&&typeof g.pos==='object'?g.pos:{},place:(Array.isArray(g.place)?g.place:[]).slice(0,MAX).map(v=>num(v)|0),n:num(g.n,1,MAX)|0,t0:num(g.t0,0,99)|0,here:num(g.here,0,MAX)|0};
    if(g.tn&&g.tn!==(E.town||'v')){clearG();N.shown='';draw();return;} // played in another town
    if(fresh){N.shown=g.q+g.seed;prog=0;N.paid=false;clearG();N.at=KIND[g.q].places(g);api.big(T.newQuest,T.net.q[g.q].title);api.say2(T.net.q[g.q].intro);if(KIND[g.q].mesh)N.at.forEach((p,i)=>{const m=KIND[g.q].mesh(i);m.position.set(p[0],E.groundAt(...p)+(g.q==='toloka'?.55:-.1),p[1]);scene.add(m);items[i]=m;});itemKey=N.shown;draw();}
    for(const i of g.got)if(items[i]){scene.remove(items[i]);items[i]=null;}
    if(g.got.length!==taken){if(g.got.length>taken)api.beep([[600+g.got.length*25,.06],[980,.08]]);taken=g.got.length;}
    if(g.q==='race'&&!g.step&&g.t0)api.big(String(g.t0),T.net.q.race.title);if(g.q==='race'&&g.step===1&&!N.go){N.go=1;api.big(T.net.go,'');api.beep([[880,.3]]);}if(g.step!==1)N.go=0;
    if(g.step===9&&!N.paid){N.paid=true;const i=g.place.indexOf(me),here=g.q==='race'?prog>0||i>=0:!E.room&&dist(body.x,body.z,...KIND[g.q].end())<45,r=!here?0:g.q==='race'?(i<0?40:[260,170,120,90][Math.min(3,i)]):T.net.q[g.q].reward;if(r)api.pay(r);if(r)api.big(g.q==='race'?(i===0?T.net.first:T.net.placed+(i<0?'—':i+1)):T.done,T.net.q[g.q].title+'  +'+r+' '+T.money,'win');if(r)api.say2(T.net.q[g.q].out);items.forEach((m,j)=>{if(m)scene.remove(m);items[j]=null;});}
  }
  function group(dt,t){
    const g=N.g,box=$('#gtask');if(N.host)hostTick(dt);if(!g||g.tn&&g.tn!==(E.town||'v')){return;}const K=KIND[g.q],X=T.net.q[g.q];let goal=null,text='';
    if(g.q==='race'){goal=g.step===1&&prog<g.need?N.at[prog]:null;text=g.step===0?X.s[0]:prog<g.need?`${X.s[1]} · ${prog} / ${g.need}`:X.s[2];
      if(goal&&st.mode!=='jet'&&dist(...goal,body.x,body.z)<K.reach){prog++;want({a:'pass',i:prog});api.beep([[700+prog*60,.08],[1100+prog*60,.12]]);}}
    else if(g.step===0){let bd=1e9;N.at.forEach((p,i)=>{if(!items[i])return;const d=dist(...p,body.x,body.z);if(g.q==='toloka'){items[i].rotation.y=t*1.4+i;}if(d<bd){bd=d;goal=p;}if(d<K.reach&&st.mode!=='jet'&&!E.room){scene.remove(items[i]);items[i]=null;want({a:'take',i});}});text=`${X.s[0]} · ${g.got.length} / ${g.need}`;}
    else if(g.step===1){goal=K.end();text=`${X.s[1]} · ${g.here||0} / 2`;}else text=X.s[2];
    box.hidden=false;const h=X.title,d=goal?Math.round(dist(...goal,body.x,body.z))+' м':'';if(box.dataset.v!==h+text+d){box.dataset.v=h+text+d;box.children[0].textContent=h;box.children[1].textContent=text;box.children[2].textContent=d;}
    beacon.visible=!!goal&&!E.room;if(goal){const u=beacon.userData,d2=dist(...goal,body.x,body.z);beacon.position.set(goal[0],E.groundAt(...goal)-.1,goal[1]);u.m.uniforms.t.value=t;u.m.uniforms.c.value.setHex(0x3aa0ff);u.near.visible=d2>2.6;u.far.visible=d2>35;}N.goal=goal;
  }
  // ---- the panel
  const box=$('#net'),el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e;};
  function draw(){
    const b=$('#netbody');if(!b)return;const N_=T.net,L=[];
    if(N.state==='off'){
      const name=el('input',{value:S.name,maxLength:14,onchange(){S.name=str(this.value,14)||S.name;api.save();}});
      L.push(el('label',{},N_.name,name),el('button',{textContent:T.look.change,onclick(){toggle(false);api.look();}}),el('button',{textContent:N_.create,className:'main',onclick(){S.solo=false;api.save();enter();}}),el('p',{className:'note',textContent:N_.note}));
    }else if(N.state==='wait')L.push(el('p',{textContent:N_.wait}),el('button',{textContent:N_.cancel,onclick:()=>{S.solo=true;api.save();drop(true);}}));
    else{
      const url=location.href.split(/[?#]/)[0];L.push(el('p',{},N_.room,el('b',{textContent:String(count())})),el('button',{className:'main',textContent:N_.copy,onclick(){const done=()=>api.toast(N_.copied);if(navigator.share&&window.__touch)navigator.share({title:'Се мій варош',url}).catch(()=>{});else navigator.clipboard?.writeText(url).then(done,()=>prompt(N_.copy,url))??prompt(N_.copy,url);}}),
        el('ul',{},el('li',{textContent:(chief?.isAdmin()?'Admin · ':'')+S.name+' '+N_.you}),...[...N.players.values()].map(p=>el('li',{},(p.adm?'Admin · ':'')+p.name+(p.to?' · '+N_.towns[townAt(p.x+W[0],p.z+W[2]).id]:'')+' ',el('button',{className:'small',textContent:N_.go2,onclick(){if(p.to&&!p.room){toggle(false);api.go(p.x+2,p.z+2);}else api.toast(N_.inside);}}),p.voice?el('button',{className:'small',textContent:muted.has(p.name)?T.chat.unmute:T.chat.mute,onclick(){muted.has(p.name)?muted.delete(p.name):muted.add(p.name);draw();}}):''))),el('p',{className:'note',textContent:T.voice.note}),el('button',{textContent:voice.mode?T.voice.deafen:T.voice.undeaf,onclick(){voice.deafen();draw();}}));
      L.push(el('h3',{textContent:N_.quests}));if(N.g){L.push(el('p',{textContent:N_.q[N.g.q].title}));if(N.g.by===me||(N.g.by!==1&&!N.players.has(N.g.by)))L.push(el('button',{textContent:N_.stop,onclick(){want({a:'stop'});}}));}else for(const k in N_.q)L.push(el('button',{textContent:N_.q[k].title,onclick(){if(count()<2)return api.toast(N_.alone,5);toggle(false);{const e=KIND[k].end?.();want({a:'start',q:k,tn:E.town||'v',e:e&&[e[0]+W[0],e[1]+W[2]]});}}}));
      L.push(el('h3',{textContent:N_.talk}),el('div',{className:'phr'},...N_.say.map((s,i)=>el('button',{className:'small',textContent:s,onclick(){send({k:'e',e:i,i:1});api.bubble(hero,s,5);toggle(false);}})),el('button',{className:'small',textContent:N_.dance,onclick(){send({k:'e',e:50,i:1});api.dance();toggle(false);}})),el('button',{textContent:N_.leave,onclick:()=>{S.solo=true;api.save();drop();}}));}
    if(N.err)L.push(el('p',{className:'err',textContent:N.err}));b.replaceChildren(...L);const n=$('#netbtn');const live=N.state==='on'||N.state==='wait'&&N.players.size>0;n.textContent=live?'● '+count():N_.button;n.classList.toggle('on',live);
  }
  function toggle(v=box.hidden){box.hidden=!v;if(v){draw();try{document.exitPointerLock();}catch{}}api.menu(v);}
  $('#netbtn').addEventListener('click',()=>toggle());$('#netclose').addEventListener('click',()=>toggle(false));draw();addEventListener('pagehide',()=>{token++;cut();quiet=wanted;N.state=wanted?'wait':'off';});addEventListener('pageshow',e=>{if(e.persisted&&quiet){quiet=false;enter();}});
  return {arrive,depart,putCar,takeCar,lots:LOTS,ver:VER,room5,tune:id=>{const p=N.players.get(id);return p?.car?p.tune:null;},sendTune(f,s){if(N.state==='on')send({k:'u',i:me,f,s:+s.toFixed(2)});},claim,guard(c){chief=c;claim();},async command(d){if(N.state!=='on')return false;if(sealed!==N.sid+':'+me&&!await claim()&&!await claim(9))return false;if(N.host)command(1,d);else send({k:'z',i:me,...d});return true;},arrest(t){if(N.state!=='on')return;if(N.host)arrested(1,{t});else send({k:'a',i:me,t});},wanted(){return [...N.players.values()].filter(p=>p.w&&p.to&&!p.room).map(p=>({id:p.id,name:p.name,x:p.x,z:p.z,sp:p.sp||0}));},fighting,N,voice,update,toggle,chatOpen,say:say4,chat,open,drop,want,count,get shown(){return !box.hidden;},auto(){if(N.state!=='off'&&wanted)return;if(!S.solo&&(!params.has('play')||params.has('world')))enter();},looked(){if(N.state==='on')send({k:'l',l:S.look,i:1});},changed(){if(N.state==='on')send({k:'h',h:hello().h,i:1});},
    friendHome(key){for(const p of N.players.values()){const h=p.homes.find(q=>q[0]===key);if(h)return {name:p.name,up:h[1]};}return null;},
    ride(){if(st.car||E.room)return null;for(const p of N.players.values())if(p.car&&p.car.type!=='bike'&&!p.car.T.only&&Math.abs(p.cv||0)<4&&dist(p.car.x,p.car.z,body.x,body.z)<4.2)return {label:T.use.ride+' · '+p.name,run:()=>api.enterRide(p.id,p.car)};return null;},
    dots(){return [...N.players.values()].filter(p=>p.to).map(p=>[p.x,p.z,p.name]);}};
}
