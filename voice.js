// Talking aloud. Sound goes straight from one player's device to the other's (WebRTC) and is never recorded; the game's
// own road only introduces the two. Everybody hears everybody who has switched his microphone on, wherever he is; near voices
// are louder. The own microphone is opened only by the player's own press. Two players are joined only while one of them speaks.
import {T} from './texts.js?v=f2e68338';
import {later as setTimeout,every as setInterval} from './realm.js?v=f2e68338';
const NEAR=5,LOUD=45,FARV=.5,MOST=window.__touch?12:24,KEY='varosh-deaf';
const deaf=()=>{try{return localStorage.getItem(KEY)==='1';}catch{return false;}};
let mode=deaf()?0:1,heardAt=-1e9,mic=null,AC=null,hinted=false,busy=false;const V={}; // mode: 0 off, 1 only listening, 2 microphone on; it outlives the drive to another town
export function createVoice({N,ICE,me,here,post,shout,toast,muted,btn}){
  const links=new Map(),fails=new Map();let level=0,ear=null;
  const track=()=>mode===2?mic?.getAudioTracks()[0]||null:null;
  const close=id=>{const l=links.get(id);if(!l)return;links.delete(id);clearTimeout(l.t);try{l.pc.close();}catch{}l.src?.disconnect();l.gain?.disconnect();if(l.el)l.el.srcObject=null;N.players.get(id)?.tag.classList.remove('talk');};
  const reset=()=>{for(const id of [...links.keys()])close(id);fails.clear();};
  const failed=id=>{close(id);const f=fails.get(id)||{n:0};f.n++;f.at=performance.now()+6000*f.n;fails.set(id,f);if(f.n===3&&N.players.has(id))toast(T.voice.wall.replace('@',N.players.get(id).name),5);};
  function link(id,c){
    close(id);const pc=new RTCPeerConnection(ICE),l={pc,c,up:false};links.set(id,l);l.t=setTimeout(()=>links.get(id)===l&&!l.up&&failed(id),14000);
    pc.onconnectionstatechange=()=>{if(links.get(id)!==l)return;if(pc.connectionState==='connected'){l.up=true;fails.delete(id);}else if(pc.connectionState==='failed')failed(id);};
    pc.ontrack=e=>{const s=new MediaStream([e.track]);l.el=new Audio();l.el.muted=true;l.el.srcObject=s;l.el.play?.().catch(()=>{}); // Chrome lets the sound through only when an element holds it too
      if(!ear4())return;l.src=AC.createMediaStreamSource(s);l.gain=AC.createGain();l.gain.gain.value=0;l.an=AC.createAnalyser();l.an.fftSize=512;l.src.connect(l.an);l.src.connect(l.gain);l.gain.connect(AC.destination);};
    return l;
  }
  const ear4=()=>{try{AC??=new (window.AudioContext||window.webkitAudioContext)();}catch{}return AC;},wake=()=>{if(mode&&ear4()?.state==='suspended')AC.resume?.();};for(const n of ['pointerup','keydown'])addEventListener(n,wake); // phones let the sound out only after a touch
  const ready=pc=>pc.iceGatheringState==='complete'?0:new Promise(ok=>{const t=setTimeout(ok,1800);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);ok();}});});
  const thin=s=>{try{const p=s.getParameters();if(p.encodings?.[0]){p.encodings[0].maxBitrate=28000;s.setParameters(p).catch(()=>{});}}catch{}};
  async function call(id){const l=link(id,Math.random().toString(36).slice(2,10)),pc=l.pc;try{const x=pc.addTransceiver('audio',{direction:'sendrecv'});l.out=x.sender;await l.out.replaceTrack(track());await pc.setLocalDescription(await pc.createOffer());await ready(pc);if(links.get(id)===l)post(id,{o:1,c:l.c,s:pc.localDescription.sdp});}catch{if(links.get(id)===l)failed(id);}}
  async function hear(from,m){ // an offer or an answer has come
    const p=N.players.get(from),s=typeof m.s==='string'&&m.s.length<9000?m.s:'',c=String(m.c||'').slice(0,12);if(!mode||!p||!s||muted.has(p.name))return;
    if(m.o){if(links.size>=MOST+4&&!links.has(from))return;const l=link(from,c),pc=l.pc;try{await pc.setRemoteDescription({type:'offer',sdp:s});const x=pc.getTransceivers()[0];if(!x)return close(from);x.direction='sendrecv';l.out=x.sender;await l.out.replaceTrack(track());await pc.setLocalDescription(await pc.createAnswer());await ready(pc);if(links.get(from)===l){post(from,{o:0,c,s:pc.localDescription.sdp});thin(l.out);}}catch{if(links.get(from)===l)failed(from);}}
    else{const l=links.get(from);if(l?.c!==c||l.pc.signalingState!=='have-local-offer')return;try{await l.pc.setRemoteDescription({type:'answer',sdp:s});thin(l.out);}catch{if(links.get(from)===l)failed(from);}}
  }
  const far=p=>{const h=here();return p.to?Math.hypot(p.to.x-h.x,p.to.y-h.y,p.to.z-h.z):1e9;};
  const buf=new Uint8Array(512),loud=an=>{an.getByteTimeDomainData(buf);let s=0;for(const v of buf)s+=(v-128)*(v-128);return Math.sqrt(s/buf.length)/128;};
  function tick(){
    if(N.state!=='on'){if(links.size)reset();return;}
    const now=performance.now();
    if(!mode){let near=false;for(const p of N.players.values())if(p.voice===2&&far(p)<LOUD&&!muted.has(p.name)){near=true;if(!hinted){hinted=true;toast(p.name+' '+T.voice.hint,7);}}btn.classList.toggle('new',near);return;}
    const want=[...N.players.values()].filter(p=>p.voice&&(mode===2||p.voice===2)&&!muted.has(p.name)).map(p=>[far(p),p]).sort((a,b)=>a[0]-b[0]).slice(0,MOST);
    for(const [,p] of want)if(!links.has(p.id)&&me()<p.id&&!(fails.get(p.id)?.at>now)&&!(fails.get(p.id)?.n>=5))call(p.id);
    for(const [id,l] of links){const p=N.players.get(id);if(!p||!p.voice||muted.has(p.name)){close(id);continue;}
      if(mode===2||p.voice===2)l.idle=0;else if(now-(l.idle||=now)>15000){close(id);continue;}
      if(!l.gain)continue;const d=far(p),same=(p.room||'')===here().room,g=Math.max(FARV,Math.min(1,Math.pow(Math.max(0,1-Math.max(0,d-NEAR)/(LOUD-NEAR)),1.6)))*(same?1:.7),says=p.voice===2&&loud(l.an)>.02;if(says)heardAt=now;l.gain.gain.setTargetAtTime(g*1.25,AC.currentTime,.12);p.tag.classList.toggle('talk',says);}
    if(mode===2&&ear)level=loud(ear)>.025?5:Math.max(0,level-1);btn.classList.toggle('talk',mode===2&&level>0);if(mode===2&&level>0)heardAt=now;
  }
  const listenSelf=()=>{ear=null;if(mic&&AC){try{const s=AC.createMediaStreamSource(mic);ear=AC.createAnalyser();ear.fftSize=512;s.connect(ear);}catch{ear=null;}}};
  const hush=()=>{for(const t of mic?.getTracks()||[])t.stop();mic=null;ear=null;};
  const paint=()=>{btn.textContent=[T.voice.off,T.voice.listen,T.voice.on][mode];btn.classList.toggle('on',mode===2);btn.classList.toggle('half',mode===1);if(!mode)btn.classList.remove('talk');};
  function set(v,quiet){mode=v;try{localStorage.setItem(KEY,v?'0':'1');}catch{}if(v!==2)hush();if(!v)reset();for(const l of links.values())l.out?.replaceTrack(track()).catch(()=>{});paint();shout(v);if(!quiet)toast(T.voice.said[v],4);}
  async function toggle(){ // only ever by the player's own press
    if(busy)return;if(mode===2)return set(1);
    if(N.state!=='on')return toast(T.voice.net,4);
    busy=true;try{AC??=new (window.AudioContext||window.webkitAudioContext)();AC.resume?.();if(!navigator.mediaDevices?.getUserMedia)throw 0;
      const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});mic=s;s.getAudioTracks()[0].addEventListener('ended',()=>{if(mic===s&&mode===2)V.now?.(1);});listenSelf();set(2);}
    catch{if(AC&&!mode)set(1,true);toast(T.voice.denied,6);}finally{busy=false;}
  }
  const sleep=()=>{if(mic)for(const t of mic.getAudioTracks())t.enabled=!document.hidden;if(!document.hidden)AC?.resume?.();}; // nobody is overheard while the game is not on the screen
  document.addEventListener('visibilitychange',sleep);V.now=set;btn.addEventListener('click',()=>{btn.blur();toggle();});setInterval(tick,150);listenSelf();paint();
  return {hear,toggle,reset,close,get mode(){return mode;},get talking(){return performance.now()-heardAt<1300;},deafen(){set(mode?0:1);},get links(){return links;},stat:()=>[...links].map(([id,l])=>({id,s:l.pc.connectionState,g:l.gain?.gain.value,v:l.an?loud(l.an):0}))};
}
