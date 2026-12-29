// A road for players whose networks cannot reach each other directly (mobile internet mostly): short messages through
// Supabase Realtime. Nothing is stored there. It is also the notice board where the holder of a world is found.
import {CLOUD} from './cloud.js?v=f2e68338';
import {later as setTimeout,every as setInterval} from './realm.js?v=f2e68338'; // these clocks go on while the player drives to another town
let ws=null,ref=0,beat=0,wait=1000,keep=false;const rooms=new Map();
const raw=(topic,event,payload)=>{if(ws?.readyState!==1)return false;ws.send(JSON.stringify({topic,event,payload,ref:String(++ref)}));return true;};
const enter=r=>raw(r.topic,'phx_join',{config:{broadcast:{self:false,ack:false},presence:{key:''},private:false}});
function connect(){
  if(ws||!rooms.size&&!keep)return;const s=ws=new WebSocket(CLOUD.url.replace(/^http/,'ws')+'/realtime/v1/websocket?vsn=1.0.0&apikey='+encodeURIComponent(CLOUD.key));
  s.onopen=()=>{wait=1000;for(const r of rooms.values())enter(r);clearInterval(beat);beat=setInterval(()=>raw('phoenix','heartbeat',{}),25000);};
  s.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch{return;}const r=rooms.get(m.topic);if(!r)return;
    if(m.event==='phx_reply'&&m.payload?.status==='ok'&&!r.on){r.on=true;r.ok(true);}else if(m.event==='broadcast'&&m.payload?.payload)r.hear(m.payload.payload);
    else if(m.event==='phx_error'||m.event==='phx_reply'&&m.payload?.status==='error'){r.on=false;setTimeout(()=>rooms.get(m.topic)===r&&!r.on&&enter(r),3000);}};
  s.onclose=()=>{if(ws!==s)return;ws=null;clearInterval(beat);for(const r of rooms.values())r.on=false;setTimeout(connect,wait);wait=Math.min(20000,wait*2);};
}
// Opens the road before it is needed (the start page), so that the way into the common world is short.
export function warm(v){keep=v;if(v)connect();}
// A room: {send, leave, ready → true when joined, false when the service does not answer}
export function room(name,hear){
  const topic='realtime:'+name;rooms.get(topic)?.leave();const r={topic,hear,on:false,ok:null};r.ready=Promise.race([new Promise(ok=>r.ok=ok),new Promise(ok=>setTimeout(()=>ok(false),5000))]);
  r.send=m=>r.on&&raw(topic,'broadcast',{type:'broadcast',event:'m',payload:m});
  r.leave=()=>{if(rooms.get(topic)!==r)return;raw(topic,'phx_leave',{});rooms.delete(topic);if(!rooms.size&&!keep&&ws){const s=ws;ws=null;clearInterval(beat);setTimeout(()=>s.close(),200);}};
  rooms.set(topic,r);if(ws?.readyState===1)enter(r);else connect();return r;
}
// Looks like a PeerJS connection. Movement is sent three times a second, only the newest place of each player.
export function line(name,asHost){
  const on={},c={open:false,relay:true},emit=(k,v)=>{for(const f of on[k]||[])f(v);};let q=[],timer=0,shut=false;c.on=(k,f)=>{(on[k]??=[]).push(f);};
  const up=()=>{if(!c.open&&!shut){c.open=true;emit('open');}},end=()=>{if(shut)return;shut=true;c.open=false;clearTimeout(timer);setTimeout(()=>r.leave(),150);emit('close');};
  const r=room(name,m=>{if(shut||m.h===(asHost?1:0))return;if(m.x)return end();up();if(Array.isArray(m.b))for(const d of m.b.slice(0,80))emit('data',d);});
  const flush=()=>{timer=0;if(!q.length||shut)return;r.send({h:asHost?1:0,b:q});q=[];};
  c.send=d=>{if(shut)return;if(d.k==='s'){const i=q.findIndex(o=>o.k==='s'&&o.i===d.i);if(i>=0)q.splice(i,1);}q.push(d);if(q.length>120)q.splice(0,q.length-120);timer||=setTimeout(flush,d.k==='s'?330:60);};
  c.close=()=>{if(shut)return;flush();r.send({h:asHost?1:0,x:1});end();};
  c.ready=r.ready.then(ok=>{if(ok&&asHost){r.send({h:1,b:[]});up();}return ok;});return c;
}
