// Playing together. Browsers talk to each other directly (WebRTC, PeerJS library, MIT licence); the free PeerJS
// server only introduces them. There is one world for everybody: the first one in holds it, and when he leaves (or his
// phone goes to sleep) another player takes over. A full world opens a second copy. `?world=name` is a separate world for tests. Sent: movement, set phrases, quest progress and the chat (plain text, short, never stored).
import * as THREE from 'three';
import {looks,POSE} from './people.js?v=42c4f4de';
import {wrap,TYPES} from './vehicles.js?v=42c4f4de';
import * as Props from './props.js?v=42c4f4de';
import {T} from './texts.js?v=42c4f4de';
import {LOC} from './towns.js?v=42c4f4de';
import {lookOf,kindOf} from './look.js?v=42c4f4de';
import {room,line as relayLine} from './relay.js?v=42c4f4de';
import {createVoice} from './voice.js?v=42c4f4de';
import {townAt} from './world.js?v=42c4f4de';
import {account} from './account.js?v=42c4f4de';
import {device} from './mail.js?v=42c4f4de';
const $=s=>document.querySelector(s),dist=(a,b,c,d)=>Math.hypot(a-c,b-d),num=(v,a=-1e4,b=1e4,d=0)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):d,str=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f<>]/g,'').slice(0,n):'';
const PRE='se-mij-varosh-',MAX=30,FAR=220,QUIET=12000;
const seeded=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);h=(h>>>0)%2147483646+1;return ()=>(h=h*16807%2147483647)/2147483647;};
export function createNet(E,{people,cars,S,st,hero,P,params,api}){
  const {body,scene,camera}=E,N={state:'off',code:'',id:'',host:false,peer:null,conns:new Map(),up:null,players:new Map(),g:null,err:''};let me=0,ids=1,sendT=0,last='',tries=0,token=0,copy=1,wanted=false,heard=0,quiet=false;
  const WORLD='svit2-'+(str(params.get('world'),12).replace(/[^a-z0-9]/gi,'').toLowerCase()||'1'),touch=!!window.__touch,named=()=>S.name=str(S.name,14).trim()||T.net.names[Math.floor(Math.random()*T.net.names.length)];
  // One world for all towns: on the wire places are counted in the axes of the whole world, here in those of the town one is in.
  const W=E.home.at,PLACED={s:1,w:1},wire=m=>PLACED[m?.k]?{...m,x:+(m.x+W[0]).toFixed(2),y:+(m.y+W[1]).toFixed(2),z:+(m.z+W[2]).toFixed(2)}:m,local=m=>PLACED[m?.k]&&typeof m.x==='number'&&typeof m.y==='number'&&typeof m.z==='number'?{...m,x:m.x-W[0],y:m.y-W[1],z:m.z-W[2]}:m;
  const lib=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='./peerjs.min.js';s.onload=ok;s.onerror=()=>no(new Error('peerjs'));document.head.append(s);});
  const hello=()=>({k:'hi',d:device,v:voice?.mode||0,n:named(),l:S.look||S.lookKind||'boy',f:touch?1:0,h:Object.entries(S.homes||{}).filter(([k])=>!k.startsWith('f:')).slice(0,6).map(([k,v])=>[k,v.up])});
  // ---- connection
  let voice=null,hub=null,pid='',since=0,pinged=0;const mine4=Math.random().toString(36).slice(2,12),ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun.cloudflare.com:3478']}]},onlyRelay=params.has('relay'); // ?relay tests the road through the server
  function cut(){voice?.reset();for(const c of N.conns.values())try{c.close();}catch{}N.conns.clear();const u=N.up;N.up=null;try{u?.close();}catch{}try{N.peer?.destroy();}catch{}N.peer=null;hub?.leave();hub=null;N.host=false;}
  function drop(quiet){token++;wanted=false;cut();for(const id of [...N.players.keys()])gone(id,true);N.g=null;clearG();N.state='off';if(!quiet)api.toast(T.net.left);draw();}
  function gone(id,quiet){const p=N.players.get(id);if(!p)return;voice?.close(id);people.remove(p.person);api.arms().remove(p.person);if(p.car)cars.remove(p.car);p.tag.remove();N.players.delete(id);if(st.ride===id)api.leaveRide();if(!quiet)api.toast(p.name+' '+T.net.bye);draw();}
  // The holder answers on the notice board (hub). Newcomers try a direct link first and take the road through the server when it does not open.
  let answer=null;const ping=()=>{pinged=performance.now();hub?.send({host:mine4,n:N.players.size,age:Math.round((performance.now()-since)/1000)});};
  const knock=()=>new Promise(ok=>{const t=setTimeout(()=>{answer=null;ok(null);},2600);answer=m=>{clearTimeout(t);answer=null;ok(m);};const ask=()=>answer&&hub?.send({q:mine4});ask();setTimeout(ask,1100);});
  function board(m,code){
    if(!m||typeof m!=='object')return;
    if(m.a===mine4)return answer?.({hid:str(m.hid,12),pid:str(m.pid,60)});
    if(!N.host||N.state!=='on')return;
    if(typeof m.q==='string')hub.send({a:str(m.q,12),hid:mine4,pid});
    else if(typeof m.r==='string'&&m.hid===mine4){const now=performance.now();if(now-(N.last5||0)<120||N.conns.size>=MAX+2)return;N.last5=now;accept(relayLine('w-'+code+'-'+str(m.r,24),true),token);}
    else if(typeof m.host==='string'&&m.host!==mine4){ // two holders of one world: the smaller, then the younger one gives way
      const n=num(m.n,0,MAX),age=num(m.age,0,1e7),my=Math.round((performance.now()-since)/1000),lose=n!==N.players.size?n>N.players.size:Math.abs(age-my)>3?age>my:m.host>mine4;
      if(!lose){if(performance.now()-pinged>900)ping();return;}all({k:'move'});const t=token;setTimeout(()=>t===token&&open(code,false),250);}
  }
  function accept(c,my){
    if(N.conns.size>=MAX-1){c.on('open',()=>{c.send({k:'full'});setTimeout(()=>c.close(),400);});return;}
    const id=++ids;let room=60,at=performance.now();c.on('open',()=>{if(my!==token)return c.close();N.conns.set(id,c);});c.on('data',d=>{const now=performance.now();room=Math.min(60,room+(now-at)*.03);at=now;if(my===token&&--room>0)fromClient(id,d);});const bye=()=>{if(my===token&&N.conns.delete(id)){all({k:'bye',i:id});gone(id);if(N.g)step();}};c.on('close',bye);c.on('error',bye);
    const watch=setInterval(()=>{if(my!==token)return clearInterval(watch);const p=N.players.get(id);if(performance.now()-(p?.seen??at)>25000){clearInterval(watch);try{c.close();}catch{}bye();}},5000);
  }
  const direct=(to,my,ms)=>new Promise(ok=>{let c=null,done=false;const end=v=>{if(done)return;done=true;clearTimeout(t);if(!v)try{c?.close();}catch{}ok(v);},t=setTimeout(()=>end(null),ms);
    const peer=N.peer=new window.Peer({debug:0,config:ICE});peer.on('error',()=>end(null));peer.on('open',()=>{if(my!==token||done)return end(null);c=peer.connect(to,{reliable:true,serialization:'json'});c.on('open',()=>end(c));c.on('error',()=>end(null));});});
  function attach(c,my){
    N.up=c;N.host=false;heard=performance.now();c.on('data',d=>{if(my===token&&N.up===c){heard=performance.now();fromHost(d);}});c.on('close',()=>{if(my===token&&N.up===c&&N.state==='on')heir();});c.send(hello());hub?.leave();hub=null;
    setTimeout(()=>{if(my===token&&N.state==='wait')open(N.code,false);},9000); // connected, but no answer
  }
  async function open(code,asHost){
    const my=++token;cut();for(const id of [...N.players.keys()])gone(id,true);if(N.g){N.g=null;clearG();}N.state='wait';N.code=code;draw();
    const retry=(host,ms)=>{if(my!==token)return;if(++tries===8){N.err=T.net.fail;draw();}setTimeout(()=>my===token&&open(code,host),Math.min(9000,ms*(1+tries/6)));};
    const h=hub=room('w-'+code,m=>{if(my===token)board(m,code);}),[haveLib,haveHub]=await Promise.all([lib().then(()=>true,()=>false),h.ready]);if(my!==token)return;
    if(!haveLib&&!haveHub){N.err=T.net.fail;draw();return retry(asHost,4000);}
    if(!asHost){
      const held=haveHub?await knock():null;if(my!==token)return;
      const to=held?held.pid:PRE+code,c=haveLib&&to&&!onlyRelay?await direct(to,my,held?6000:8000):null;if(my!==token){try{c?.close();}catch{}return;}
      if(c)return attach(c,my);
      if(held){const key=mine4+Math.random().toString(36).slice(2,8),l=relayLine('w-'+code+'-'+key,false);let ok=false;l.on('open',()=>{if(ok)return;ok=true;if(my!==token)return l.close();attach(l,my);});await l.ready;if(my!==token)return l.close();h.send({r:key,hid:held.hid});setTimeout(()=>{if(!ok){ok=true;l.close();retry(false,300);}},6000);return;}
      try{N.peer?.destroy();}catch{}N.peer=null;
    }
    const hold=()=>{if(my!==token||N.state==='on')return;tries=0;N.err='';N.host=true;N.sid=Math.random().toString(36).slice(2,14)+mine4;N.state='on';me=1;claim();ids=1;since=performance.now();api.toast(T.net.open,5);ping();const t=setInterval(()=>my===token?ping():clearInterval(t),10000);draw();};
    if(!haveLib){pid='';return hold();}
    const stand=name=>{const peer=N.peer=name?new window.Peer(name,{debug:0,config:ICE}):new window.Peer({debug:0,config:ICE});
      peer.on('open',v=>{if(my!==token)return peer.destroy();pid=v;hold();});peer.on('connection',c=>accept(c,my));
      peer.on('error',async e=>{if(my!==token||N.state==='on')return;
        if(e.type==='unavailable-id'){if(!haveHub)return retry(false,1200+Math.random()*1500);const held=await knock();if(my!==token)return;return held?open(code,false):stand('');} // the name is taken by somebody nobody can reach
        if(['network','server-error','socket-error','socket-closed','browser-incompatible','ssl-unavailable'].includes(e.type)){if(haveHub){pid='';hold();}else retry(true,2500);}});
      peer.on('disconnected',()=>{if(my===token&&N.state==='on')setTimeout(()=>{if(my===token&&!peer.destroyed)try{peer.reconnect();}catch{}},3000);});}; // the introduction server may vanish; friends stay connected
    stand(PRE+code);
  }
  // The holder of the world has gone. Everybody knows the same list, so everybody picks the same heir: computers before phones, then who came first.
  function heir(){const mine=(touch?1e7:0)+me,first=[...N.players.values()].every(p=>p.id===1||(p.touch?1e7:0)+p.id>mine),my=token,code=N.code;api.toast(T.net.moved);N.state='wait';draw();setTimeout(()=>my===token&&open(code,first),first?300:2200+Math.random()*900);}
  const shut=()=>{try{return +sessionStorage.getItem('varosh-out')>Date.now();}catch{return false;}};
  const enter=()=>{if(shut()){api.toast(T.net.shut,8);S.solo=false;return;}account.rpc('banned',{d:device}).then(v=>{if(v){drop(true);api.toast(T.net.banned+new Date(v).toLocaleDateString('uk'),12);}}).catch(()=>{});wanted=true;named();tries=0;N.err='';open(WORLD+(copy>1?'-'+copy:''),false);};
  setInterval(()=>{if(N.state==='on'&&!N.host&&!document.hidden&&performance.now()-heard>QUIET)heir();},2000);
  document.addEventListener('visibilitychange',()=>{if(!wanted)return;
    if(document.hidden){if(touch&&N.host){token++;cut();N.state='wait';quiet=true;}} // a sleeping phone would freeze the world for all: let it go
    else if(quiet||N.state==='wait'){quiet=false;enter();}else heard=Math.max(heard,performance.now()-QUIET+5000);});
  // A far neighbour needs only one message a second.
  function relay(m,but){const now=performance.now();for(const [id,c] of N.conns){if(id===but||!c.open)continue;const r=N.players.get(id);if(!r)continue;r.fwd??=new Map();if(r.to&&dist(m.x,m.z,r.to.x,r.to.z)>FAR&&now-(r.fwd.get(m.i)||0)<950)continue;r.fwd.set(m.i,now);try{c.send(wire(m));}catch{}}}
  const clean=(d,i)=>({k:'s',i,x:num(d.x,-6e4,6e4),y:num(d.y,-900,3e3),z:num(d.z,-6e4,6e4),h:num(d.h,-7,7),m:str(d.m,5),r:str(d.r,60),...(d.o?{o:num(d.o,0,1e6)}:{}),...(d.b?{b:num(d.b,0,5)|0}:{}),...(d.q?{q:1}:{}),...(d.w?{w:num(d.w,0,5)|0}:{}),...(d.j?{j:1}:{}),...(TYPES[d.c]?{c:d.c,p:num(d.p,0,0xffffff,0xffffff),a:num(d.a,-7,7),t:num(d.t,-1.5,1.5),l:num(d.l,-1.5,1.5),v:num(d.v,-40,90)}:{})});
  const single=n=>{n=str(n,14).trim()||'?';if(/adm[iі1]n|адм[іиi]н/i.test(n))n='Ґазда';const has=v=>v===S.name||[...N.players.values()].some(p=>p.name===v);let v=n;for(let i=2;has(v);i++)v=n.slice(0,11)+' '+i;return v;};
  const all=(m,but)=>{for(const [id,c] of N.conns)if(id!==but&&c.open)try{c.send(wire(m));}catch{}},send=m=>{if(N.host)all(m);else if(N.up?.open)try{N.up.send(wire(m));}catch{}};
  function fromClient(id,d){
    if(!d||typeof d!=='object')return;d=local(d);const c=N.conns.get(id);
    if(d.k==='hi'){if(N.players.has(id))return;const m={k:'join',i:id,n:single(d.n),l:str(d.l,8),h:homes(d.h),f:d.f?1:0,v:num(d.v,0,2)|0},dev=str(d.d,40);if(out.has(dev)){c?.send({k:'z',a:'kick',i:1});return void setTimeout(()=>c?.close(),300);}if(/^[a-z0-9]{16,32}$/.test(dev))account.rpc('banned',{d:dev}).then(v=>{if(v)throwOut(id,dev);}).catch(()=>{});c?.send({k:'you',i:id,s:N.sid,p:[{i:1,...hello(),d:undefined,z:chief?.isAdmin()?1:0},...[...N.players.values()].map(p=>({i:p.id,z:p.adm?1:0,n:p.name,l:p.code,h:p.homes,f:p.touch?1:0,v:p.voice}))],g:N.g});join(m);{const p=N.players.get(id);if(p)p.dev=dev;}all(m,id);}
    else if(d.k==='s'){const m=clean(d,id);state(m);relay(m,id);}else if(d.k==='e'){const m={k:'e',i:id,e:num(d.e,0,99)|0};emote(m);all(m,id);}
    else if(d.k==='h'){const p=N.players.get(id);if(p)p.homes=homes(d.h);all({k:'h',i:id,h:homes(d.h)},id);}else if(d.k==='l'){const m={k:'l',i:id,l:str(d.l,8)};relook(m);all(m,id);}else if(d.k==='m'){const p=N.players.get(id),m={k:'m',i:id,v:num(d.v,0,2)|0};if(p)p.voice=m.v;all(m,id);}else if(d.k==='r')pass(id,d);else if(d.k==='q')ask(id,d);else if(d.k==='z')command(id,d);else if(d.k==='a')arrested(id,d);else if(d.k==='w'||d.k==='f'||d.k==='x')fight(id,d);
    else if(d.k==='c'){const s=words(d.t),p=N.players.get(id);if(!s||!p)return;const now=performance.now();p.room4=Math.min(4,(p.room4??4)+(now-(p.last4||now))/2500);p.last4=now;if(p.room4<1)return;p.room4--;const m={k:'c',i:id,t:s};heardChat(m);all(m,id);}
  }
  function fromHost(d){
    if(!d||typeof d!=='object')return;d=local(d);
    if(d.k==='you'){me=num(d.i,1,1e6)|0;tries=0;N.err='';N.state='on';N.sid=str(d.s,40);claim();for(const p of (Array.isArray(d.p)?d.p:[]).slice(0,MAX))join(p,true);setG(d.g);api.toast(T.net.joined+count(),5);draw();}
    else if(d.k==='m'){const p=N.players.get(num(d.i));if(p)p.voice=num(d.v,0,2)|0;}else if(d.k==='r')voice.hear(num(d.i),d);else if(d.k==='move'){const t=token;setTimeout(()=>t===token&&open(N.code,false),700);}else if(d.k==='full'){copy=copy%5+1;enter();}else if(d.k==='join')join(d);else if(d.k==='bye')gone(num(d.i));else if(d.k==='s')state(d);else if(d.k==='w')api.arms().remoteShot(shotOf(d,num(d.i)));else if(d.k==='f')struck(num(d.i),d);else if(d.k==='x')fell4(d);else if(d.k==='z')obey(num(d.i),d);else if(d.k==='zd')chief?.banned(str(d.d,40),str(d.n,14),num(d.h,1,876000,24));else if(d.k==='a')api.arrested?.(N.players.get(num(d.i))?.name);else if(d.k==='l')relook(d);else if(d.k==='e')emote(d);else if(d.k==='c')heardChat(d);else if(d.k==='h'){const p=N.players.get(num(d.i));if(p)p.homes=homes(d.h);}else if(d.k==='g')setG(d.g);
  }
  // ---- the administrator: a sign on the name and commands, both believed only after the server has confirmed this very player of this very world
  let chief=null;const out=new Set(),ORDERS=['heal','god','cash','kick','ban','bring','say'];
  function claim(){if(!chief?.isAdmin()||N.state!=='on'||!N.sid)return;const i=me,s=N.sid;account.rpc('stamp',{k:s+':'+i}).then(v=>{if(v===true&&N.state==='on'&&me===i&&N.sid===s)send({k:'z',a:'me',i});}).catch(()=>{});}
  function verify(id){const p=N.players.get(id),s=N.sid;if(!p||p.adm||p.asked>performance.now())return Promise.resolve(!!p?.adm);p.asked=performance.now()+4000;return account.rpc('stamped',{k:s+':'+id}).then(v=>{if(v===true&&N.sid===s&&N.players.get(id)===p){p.adm=true;retag(p);draw();}return v===true;}).catch(()=>false);}
  function throwOut(id,dev){if(dev)out.add(dev);const c=N.conns.get(id);try{c?.send({k:'z',a:'kick',i:1});}catch{}setTimeout(()=>{try{c?.close();}catch{}},400);}
  function obey(i,d){if(d.a==='me')return void verify(i);const p=N.players.get(i);if(d.a==='kick'&&i===1&&!p?.adm){chief?.obey({a:'kick'});return;}if(p?.adm&&ORDERS.includes(d.a))chief?.obey({a:d.a,v:d.v?1:0,x:num(d.x,-6e4,6e4),z:num(d.z,-6e4,6e4),s:str(d.s,140)});}
  function command(id,d){ // the holder of the world passes them on
    const a=str(d.a,6);if(a==='me'){verify(id).then(v=>v&&all({k:'z',a:'me',i:id},id));return;}const from=id===1?chief?.isAdmin():N.players.get(id)?.adm;if(!from||!ORDERS.includes(a))return;
    const t=num(d.t,0,1e6)|0,m={k:'z',i:id,a,v:d.v?1:0,x:num(d.x,-6e4,6e4),z:num(d.z,-6e4,6e4),s:str(d.s,140)},to=N.players.get(t);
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
  const V=v=>num(v,-60,60),shotOf=(d,i)=>({k:'w',i,w:num(d.w,1,5)|0,x:num(d.x,-6e4,6e4),y:num(d.y,-900,3e3),z:num(d.z,-6e4,6e4),vx:V(d.vx),vy:V(d.vy),vz:V(d.vz)});
  const struck=(i,d)=>{const p=N.players.get(i);if(p)api.arms().hurt(num(d.d,0,40),'net',p.name);},fell4=d=>{if(str(d.t,14)===S.name){api.pay(25);api.toast(api.arms().won+str(d.n,14)+' +25',5);}};
  function fight(id,d){const p=N.players.get(id);if(!p)return;const now=performance.now();p.room5=Math.min(10,(p.room5??10)+(now-(p.last5||now))/140);p.last5=now;if(p.room5<1)return;p.room5--;
    if(d.k==='w'){const m=shotOf(d,id);api.arms().remoteShot(m);all(m,id);}else if(d.k==='x'){const m={k:'x',i:id,n:p.name,t:str(d.t,14)};fell4(m);all(m,id);}
    else{const t=num(d.t,1,1e6)|0,m={k:'f',i:id,d:num(d.d,0,40)};if(t===1)struck(id,m);else try{N.conns.get(t)?.send(m);}catch{}}}
  const fighting={shot(w,x,y,z,vx,vy,vz){if(N.state!=='on')return;const r=v=>+v.toFixed(2),m={k:'w',i:me,w,x:r(x),y:r(y),z:r(z),vx:r(vx),vy:r(vy),vz:r(vz)};send(m);},hit(t,d){if(N.state!=='on')return;const m={k:'f',i:me,t,d};if(N.host)try{N.conns.get(t)?.send(m);}catch{}else send(m);},died(t){if(N.state==='on')send({k:'x',i:me,n:S.name,t});}};
  const homes=h=>(Array.isArray(h)?h:[]).slice(0,6).map(q=>[str(q?.[0],50),(Array.isArray(q?.[1])?q[1]:[]).slice(0,9).map(u=>str(u,12))]);
  // ---- the others on my screen
  function join(m,quiet){const id=num(m.i,1,1e6)|0;if(!id||id===me||N.players.has(id)||N.players.size>=MAX)return;const code=str(m.l,8),kind=kindOf(code)||(['boy','girl','man','woman','granny','grandpa'].includes(m.l)?m.l:'boy'),name=str(m.n,14)||'?',tag=document.createElement('div');tag.className='nametag';tag.hidden=true;$('#bubbles').append(tag);
    const person=Object.assign(people.add(lookOf(code)||looks[kind](seeded(name+id)),0,-500,0,0),{kind,name,own:1,remote:id,hidden:true,ph:0});N.players.set(id,{id,name,kind,code:code||kind,touch:!!m.f,voice:num(m.v,0,2)|0,homes:homes(m.h),person,tag,car:null,seen:performance.now(),to:null,x:0,y:0,z:0,yaw:0,vx:0,vy:0,vz:0,room:'',mode:'foot'});retag(N.players.get(id));if(m.z)verify(id);if(!quiet){api.toast(name+' '+T.net.came);api.beep([[660,.07],[880,.1]]);}draw();}
  function state(m){const p=N.players.get(num(m.i,0,1e6)|0);if(!p)return;const now=performance.now(),dt=Math.max(.05,Math.min(1.6,(now-p.seen)/1000)),x=num(m.x,-5e4,5e4),y=num(m.y,-500,3e3),z=num(m.z,-5e4,5e4);p.seen=now;
    const jump=!p.to||dist(x,z,p.to.x,p.to.z)>40||Math.abs(y-p.to.y)>25;p.gap=dt;p.vx=jump?0:(x-p.to.x)/dt;p.vy=jump?0:(y-p.to.y)/dt;p.vz=jump?0:(z-p.to.z)/dt;p.to={x,y,z,yaw:num(m.h,-7,7),t:now};if(jump)Object.assign(p,{x,y,z,yaw:p.to.yaw});
    p.mode=['foot','jet','car','bike','ride'].includes(m.m)?m.m:'foot';p.person.arm=num(m.b,0,5)|0;p.down=!!m.q;p.w=num(m.w,0,5)|0;p.j=m.j?1:0;retag(p);p.room=str(m.r,60);p.ride=num(m.o,0,1e6)|0;
    const type=TYPES[m.c]?m.c:null;if(p.car&&(p.car.type!==type)){cars.remove(p.car);p.car=null;}
    if(type&&!p.car){for(const v of cars.list)if(v.type===type&&v.parked&&!v.net&&v!==st.car&&dist(v.x,v.z,x,z)<4){cars.remove(v);break;}const set=cars.sets[type];if(set.used>=set.cap)for(const v of cars.list)if(v.type===type&&v.parked&&!v.net&&v!==st.car&&dist(v.x,v.z,body.x,body.z)>150){cars.remove(v);break;}
      p.car=cars.add(type,x,z,num(m.a,-7,7),new THREE.Color(num(m.p,0,0xffffff,0xffffff)|0));if(p.car){p.car.net=id0(p);p.car.moved=true;p.car.parked=false;}}
    if(p.car){p.ca=num(m.a,-7,7);p.cp=num(m.t,-1.5,1.5);p.cr=num(m.l,-1.5,1.5);p.cv=num(m.v,-40,90);const n=str(m.n,8);if(n!==(p.bent||'')||p.car.from!==id0(p)){p.bent=n;p.car.from=id0(p);cars.bent(p.car,n);}}
  }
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
    if(N.state==='on'&&(sendT+=dt)>.1){sendT=0;const v=st.car,own=v&&!st.ride,m={k:'s',x:+body.x.toFixed(2),y:+body.y.toFixed(2),z:+body.z.toFixed(2),h:+hero.yaw.toFixed(2),m:st.ride?'ride':st.mode,r:E.room?(E.room.key||'atb'):'',...(hero.arm?{b:hero.arm}:{}),...(api.arms().dead?{q:1}:{}),...(api.law?.()?.P.stars?{w:api.law().P.stars}:{}),...(api.law?.()?.duty?{j:1}:{}),...(st.ride?{o:st.ride}:{}),...(own?{c:v.type,p:v.color.getHex(),a:+v.h.toFixed(3),t:+v.pitch.toFixed(3),l:+v.roll.toFixed(3),v:+v.v.toFixed(1),...(cars.code(v)?{n:cars.code(v)}:{})}:{})},j=JSON.stringify(m);
      m.i=1;if(j!==last||(N.beat=(N.beat||0)+1)>10){N.beat=0;last=j;N.host?relay(m):send(m);}}
    const room=E.room?(E.room.key||'atb'):'';
    for(const p of N.players.values()){
      if(!p.to)continue;const age=Math.min(p.gap>.2?.55:.25,(performance.now()-p.to.t)/1000),k=Math.min(1,dt*9),ox=p.x,oz=p.z;p.x+=(p.to.x+p.vx*age-p.x)*k;p.y+=(p.to.y+p.vy*age-p.y)*k;p.z+=(p.to.z+p.vz*age-p.z)*k;p.yaw=wrap(p.yaw+wrap(p.to.yaw-p.yaw)*k);
      const q=p.person,sp=Math.hypot(p.x-ox,p.z-oz)/Math.max(dt,.001),v=p.car;p.sp=(p.sp||0)+(sp-(p.sp||0))*Math.min(1,dt*8);q.x=p.x;q.z=p.z;q.y=p.y-.12;q.yaw=p.yaw;q.pitch=q.roll=0;q.ph+=dt*Math.min(p.sp>12?14:11.5,p.sp*(p.sp>4?3:5.1));
      if(v){v.x=p.x;v.z=p.z;v.v=p.cv;v.h=wrap(v.h+wrap(p.ca-v.h)*k);v.pitch+=(p.cp-v.pitch)*k;v.roll+=(p.cr-v.roll)*k;v.siren=!!p.j&&v.type==='police';if(v.T.air)v.y=p.y-.12;else{v.y=E.groundAt(v.x,v.z)-(v.type==='bike'?.14:.21);cars.settle(v,true);}v.pitch=p.cp;cars.place(v);}
      q.pose=p.down?POSE.fallen():p.mode==='foot'&&!room&&p.y>E.groundAt(p.x,p.z)+.35&&Math.abs(p.vy)>1.2?POSE.air(Math.max(-1,Math.min(1,p.vy/6))):p.mode==='bike'?{...POSE.bike(t*Math.max(0,p.cv||0)*1.4,0),bob:.07}:p.mode==='jet'?POSE.jet(t,Math.min(1,p.sp/45)):p.dance>performance.now()?POSE.dance(t,p.id):p.sp>12?POSE.sprint(q.ph):p.sp>4?POSE.run(q.ph):p.sp>.4?POSE.walk(q.ph):POSE.idle(t,p.id);
      if(p.mode==='bike'&&v){q.yaw=v.h;q.x=v.x-Math.sin(v.h)*.3;q.z=v.z+Math.cos(v.h)*.3;q.y=v.y;}
      q.hidden=p.room!==room||p.mode==='car'||p.mode==='ride';const vis=p.room===room&&dist(p.x,p.z,body.x,body.z)<(room?30:180);
      v3.set(p.x,p.y+(p.mode==='car'?2.3:2.15),p.z).project(camera);p.tag.hidden=!vis||v3.z>=1;if(!p.tag.hidden)p.tag.style.transform=`translate(${(v3.x*.5+.5)*innerWidth}px,${(-v3.y*.5+.5)*innerHeight}px) translate(-50%,-100%)`;
    }
    if(st.ride){const p=N.players.get(st.ride);if(!p||!p.car)api.leaveRide();else{body.set(p.car.x,p.car.T.air?p.car.y+.12:E.groundAt(p.car.x,p.car.z),p.car.z);}}
    group(dt,t);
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
        el('ul',{},el('li',{textContent:(chief?.isAdmin()?'Admin · ':'')+S.name+' '+N_.you}),...[...N.players.values()].map(p=>el('li',{},(p.adm?'Admin · ':'')+p.name+(p.to?' · '+N_.towns[townAt(p.x+W[0],p.z+W[2]).id]:'')+' ',el('button',{className:'small',textContent:N_.go2,onclick(){if(p.to&&!p.room){toggle(false);api.go(p.x+2,p.z+2);}else api.toast(N_.inside);}}),p.voice?el('button',{className:'small',textContent:muted.has(p.name)?T.chat.unmute:T.chat.mute,onclick(){muted.has(p.name)?muted.delete(p.name):muted.add(p.name);draw();}}):''))),el('p',{className:'note',textContent:T.voice.note}));
      L.push(el('h3',{textContent:N_.quests}));if(N.g){L.push(el('p',{textContent:N_.q[N.g.q].title}));if(N.g.by===me||(N.g.by!==1&&!N.players.has(N.g.by)))L.push(el('button',{textContent:N_.stop,onclick(){want({a:'stop'});}}));}else for(const k in N_.q)L.push(el('button',{textContent:N_.q[k].title,onclick(){if(count()<2)return api.toast(N_.alone,5);toggle(false);{const e=KIND[k].end?.();want({a:'start',q:k,tn:E.town||'v',e:e&&[e[0]+W[0],e[1]+W[2]]});}}}));
      L.push(el('h3',{textContent:N_.talk}),el('div',{className:'phr'},...N_.say.map((s,i)=>el('button',{className:'small',textContent:s,onclick(){send({k:'e',e:i,i:1});api.bubble(hero,s,5);toggle(false);}})),el('button',{className:'small',textContent:N_.dance,onclick(){send({k:'e',e:50,i:1});api.dance();toggle(false);}})),el('button',{textContent:N_.leave,onclick:()=>{S.solo=true;api.save();drop();}}));}
    if(N.err)L.push(el('p',{className:'err',textContent:N.err}));b.replaceChildren(...L);const n=$('#netbtn');n.textContent=N.state==='on'?'● '+count():N_.button;n.classList.toggle('on',N.state==='on');
  }
  function toggle(v=box.hidden){box.hidden=!v;if(v){draw();try{document.exitPointerLock();}catch{}}api.menu(v);}
  $('#netbtn').addEventListener('click',()=>toggle());$('#netclose').addEventListener('click',()=>toggle(false));draw();addEventListener('pagehide',()=>{token++;cut();quiet=wanted;N.state=wanted?'wait':'off';});addEventListener('pageshow',e=>{if(e.persisted&&quiet){quiet=false;enter();}});
  return {claim,guard(c){chief=c;claim();},command(d){if(N.state!=='on')return;if(N.host)command(1,d);else send({k:'z',i:me,...d});},arrest(t){if(N.state!=='on')return;if(N.host)arrested(1,{t});else send({k:'a',i:me,t});},wanted(){return [...N.players.values()].filter(p=>p.w&&p.to&&!p.room).map(p=>({id:p.id,name:p.name,x:p.x,z:p.z,sp:p.sp||0}));},fighting,N,voice,update,toggle,chatOpen,say:say4,chat,open,drop,want,count,get shown(){return !box.hidden;},auto(){if(!S.solo&&(!params.has('play')||params.has('world')))enter();},looked(){if(N.state==='on')send({k:'l',l:S.look,i:1});},changed(){if(N.state==='on')send({k:'h',h:hello().h,i:1});},
    friendHome(key){for(const p of N.players.values()){const h=p.homes.find(q=>q[0]===key);if(h)return {name:p.name,up:h[1]};}return null;},
    ride(){if(st.car||E.room)return null;for(const p of N.players.values())if(p.car&&p.car.type!=='bike'&&Math.abs(p.cv||0)<4&&dist(p.car.x,p.car.z,body.x,body.z)<4.2)return {label:T.use.ride+' · '+p.name,run:()=>api.enterRide(p.id,p.car)};return null;},
    dots(){return [...N.players.values()].filter(p=>p.to).map(p=>[p.x,p.z,p.name]);}};
}
