// Accounts and saved games in Supabase, by plain requests: Google first, or a login with a password. Playing without an account stays possible.
import {atEnd} from './realm.js?v=f2e68338';
import {CLOUD} from './cloud.js?v=f2e68338';
import {T} from './texts.js?v=f2e68338';
const SAVE='se-mij-varosh',ACC=SAVE+'-acc',WHO=SAVE+'-who',GUEST=SAVE+'-guest',PKCE=SAVE+'-pkce',SYNC=SAVE+'-sync',$=s=>document.querySelector(s),L=T.acc;
const mock=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).get('cloud'),URL0=mock||CLOUD.url; // ?cloud=http://127.0.0.1:… only for tests at home
const get=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}},put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));}catch{}};
let pulled=false,session=get(ACC),apply=null,sent='',busy=false,can={google:false,login:false};
async function call(path,{method='GET',body,token,headers={},keepalive=false}={}){
  const r=await fetch(URL0+path,{method,keepalive,signal:keepalive?undefined:AbortSignal.timeout(12000),headers:{apikey:CLOUD.key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...headers},body:body&&JSON.stringify(body)});
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null;}catch{}if(!r.ok)throw Object.assign(new Error(j?.msg||j?.message||j?.error_description||'HTTP '+r.status),{status:r.status,code:j?.error_code||j?.code});return j;
}
const rpc=async(name,args={})=>{let a=null;try{a=await token();}catch{}return call('/rest/v1/rpc/'+name,{method:'POST',body:args,token:a});}; // functions on the server: supabase/admin.sql
const keep=j=>{const u=j.user||{},mail=u.email||'';session={a:j.access_token,r:j.refresh_token,t:Date.now()+(j.expires_in||3600)*1000,id:u.id||session?.id,name:mail.endsWith('@'+CLOUD.mail)?mail.split('@')[0]:mail||session?.name||''};put(ACC,session);setTimeout(()=>logins.forEach(f=>f()),900);return session;},logins=[];
let refreshing=null;
async function token(){
  if(!session)return null;if(session.t-Date.now()>60000)return session.a;
  refreshing??=call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.r}}).then(keep).catch(e=>{if(e.status>=400&&e.status<500){session=null;put(ACC,null);show();}throw e;}).finally(()=>refreshing=null);await refreshing;return session?.a;
}
async function push(last=false){
  if(!session||!pulled)return;const raw=localStorage.getItem(SAVE);if(!raw||raw===sent||localStorage.getItem(WHO)!==JSON.stringify(session.id))return;
  const a=last?session.a:await token();if(!a)return;await call('/rest/v1/saves?on_conflict=user_id',{method:'POST',token:a,keepalive:last,headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:{user_id:session.id,data:JSON.parse(raw),updated_at:new Date().toISOString()}});sent=raw;put(SYNC,JSON.parse(raw).at||0);
}
// Which game goes on: the account's one, unless nobody changed it since this device last wrote it. Nothing is written before this was settled once.
async function pull(){
  const a=await token();if(!a)return;const rows=await call('/rest/v1/saves?select=data&user_id=eq.'+session.id,{token:a}),cloud=rows?.[0]?.data,mine=get(SAVE),who=get(WHO);let data=mine;
  if(cloud){if(who===session.id&&mine&&get(SYNC)===(cloud.at||0))data=mine;else{if(!who&&mine)put(GUEST,mine);data=cloud;}}
  else if(who&&who!==session.id)data=null; // somebody else's game is not carried over
  if(data!==mine&&apply&&!document.querySelector('#hud').hidden)return; // already playing: the newer game of the account waits for the next start
  put(WHO,session.id);put(SAVE,data);if(data!==mine){put(SYNC,data?.at||0);apply?.(data);}pulled=true;await push();
}
const say=(t,bad)=>{const e=$('#accmsg');e.textContent=t||'';e.classList.toggle('bad',!!bad);};
const why=e=>e.code==='invalid_credentials'?L.wrong:e.code==='user_already_exists'||e.code==='email_exists'?L.taken:e.code==='weak_password'?L.weak:e.status===429?L.slow:e.code==='PGRST205'||e.code==='42P01'?L.table:e.status?L.fail+' ('+(e.code||e.status)+')':L.net;
function show(){
  const on=!!session,box=$('#acct');if(!box)return;box.hidden=!on&&!can.google&&!can.login;$('#accin').hidden=!on;$('#accout').hidden=on;$('#gbtn').hidden=!can.google;$('#accform').hidden=!can.login;$('#accor').hidden=!can.google||!can.login;if(on)$('#accname').textContent=session.name;
  $('#savenote').textContent=on?L.noteCloud:L.noteLocal;
}
async function enter(f){if(busy)return;busy=true;say(L.wait);try{await f();show();say('');try{await pull();say(L.synced);}catch(e){say(why(e),1);}}catch(e){say(why(e),1);}finally{busy=false;show();}}
const address=v=>{v=v.trim().toLowerCase();return v.includes('@')?v:/^[a-z0-9_.-]{3,20}$/.test(v)&&!/^\.|\.$|\.\./.test(v)?v+'@'+CLOUD.mail:null;};
function byPassword(fresh){
  const mail=address($('#login').value),password=$('#pass').value;if(!mail)return say(L.badLogin,1);if(password.length<8)return say(L.weak,1);
  enter(async()=>{const j=await call(fresh?'/auth/v1/signup':'/auth/v1/token?grant_type=password',{method:'POST',body:{email:mail,password}});if(!j.access_token)throw {status:400,code:'confirm'};keep(j);$('#pass').value='';});
}
async function byGoogle(){
  const b=n=>btoa(String.fromCharCode(...n)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');if(!crypto.subtle)return say(L.https,1);
  const v=b(crypto.getRandomValues(new Uint8Array(48)));put(PKCE,v);const c=b(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))));
  location.href=URL0+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(location.origin+location.pathname)+'&code_challenge='+c+'&code_challenge_method=s256';
}
async function out(){
  try{await push();}catch{say(L.unsent,1);if(!confirm(L.outAnyway))return;}
  const a=session?.a;session=null;pulled=false;put(SYNC,null);put(ACC,null);if(a)call('/auth/v1/logout?scope=local',{method:'POST',token:a}).catch(()=>{});const g=get(GUEST);put(GUEST,null);put(WHO,null);put(SAVE,g);sent='';apply?.(g);show();say('');
}
async function boot(){
  $('#gbtn').onclick=byGoogle;$('#accform').onsubmit=e=>{e.preventDefault();byPassword(false);};$('#accnew').onclick=()=>byPassword(true);$('#accbye').onclick=out;for(const i of ['#login','#pass'])$(i).addEventListener('keydown',e=>e.stopPropagation());
  const q=new URLSearchParams(location.search),code=q.get('code'),err=q.get('error_description')||q.get('error');show();
  if(code||err){for(const k of ['code','error','error_code','error_description'])q.delete(k);history.replaceState(null,'',location.pathname+(q.size?'?'+q:''));}
  const caps=call('/auth/v1/settings').then(s=>{can={google:!!s.external?.google,login:!!s.external?.email&&!!s.mailer_autoconfirm&&!s.disable_signup};show();}).catch(()=>{});
  if(err)say(L.fail+': '+err,1);else if(code){const v=get(PKCE);put(PKCE,null);if(v)await enter(async()=>keep(await call('/auth/v1/token?grant_type=pkce',{method:'POST',body:{auth_code:code,code_verifier:v}})));}
  else if(session)await enter(async()=>{await token();});
  setInterval(()=>(session&&!pulled?pull():push()).catch(()=>{}),20000);document.addEventListener('visibilitychange',()=>{if(document.hidden)push(true).catch(()=>{});});await caps;
}
const booted=boot().catch(()=>{});
// The game waits a moment for the account's save, but never for long.
export const account={ready:Promise.race([booted,new Promise(r=>setTimeout(r,9000))]),onData(f){apply=f;},onLogin(f){logins.push(f);atEnd(()=>{const i=logins.indexOf(f);if(i>=0)logins.splice(i,1);});},rpc,push,get name(){return session?.name||'';},get on(){return !!session;}};
