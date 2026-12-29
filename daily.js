// The master's life («Ґазда»): three jobs for every day with a streak, grapes → press → barrels → own stall at the bazaars,
// levels with skills, a used-car market and own cars. Everything is kept in S.eco of the save. All words are in texts.js (T.eco).
import {FX} from './fx.js?v=f2e68338';
import * as THREE from 'three';
import * as Props from './props.js?v=f2e68338';
import {tint,merge,looks,POSE} from './people.js?v=f2e68338';
import {TYPES} from './vehicles.js?v=f2e68338';
import {OLD} from './carkit.js?v=f2e68338';
import {T} from './texts.js?v=f2e68338';
const $=s=>document.querySelector(s),dist=(a,b,c,d)=>Math.hypot(a-c,b-d),pick=a=>a[Math.floor(Math.random()*a.length)];
const box=(w,h,d,x,y,z,c)=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c),cyl=(a,b,h,x,y,z,c,s=14)=>tint(new THREE.CylinderGeometry(a,b,h,s).translate(x,y+h/2,z),c);
const seeded=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);h=(h>>>0)%2147483646+1;for(let i=0;i<3;i++)h=h*16807%2147483647;return ()=>(h=h*16807%2147483647)/2147483647;};
const inPoly=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c;};
const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
export const BASKET=[[12,0],[25,180],[45,480],[80,1100]],PRICES=Object.fromEntries(Object.entries(TYPES).map(([k,t])=>[k,t.price||0])),SKILLS=['legs','hands','wine','tongue'],RIPE=180e3,LOT=[131,-1398];
// kind of work: [how much], pay
const JOBS={grape:[[15,25],70],press:[[9,15],80],sell:[[9,15],110],taxi:[[2,3],110],bike:[[1200,1800],70],run:[[900,1400],60],fly:[[2000,3500],60],drive:[[2500,4000],60],dog:[[2,3],50],talk:[[5,8],50],eat:[[2,3],70],buy:[[3,4],60],visit:[[1,1],80]};
const PLACES=['kankiv','rail','mishko','kostel','culture','bus','poli','pitch','tsum','ildika'];

export function createDaily(E,{people,cars,S,P,api,st,malyi,velykyi,where}){
  const {body,scene}=E,D=T.eco,FRESH=()=>({xp:0,skill:{},basket:0,grapes:0,must:[],cars:{},day:'',jobs:[],streak:0,last:''}),X=S.eco={...FRESH(),...(S.eco||{})};let n0=0;
  const renew=()=>{for(const o of [X.cars,X.hurt])if(o)for(const k in OLD)if(o[k]!==undefined){o[OLD[k]]??=o[k];delete o[k];}};renew(); // cars bought before the real ones came
  const num=v=>Math.max(0,Math.round((+v||0)*10)/10),lvl=()=>Math.floor(Math.sqrt((X.xp||0)/60))+1,need=l=>60*(l-1)**2,sk=k=>X.skill[k]||0,points=()=>lvl()-1-SKILLS.reduce((a,k)=>a+sk(k),0),cap=()=>BASKET[X.basket][0];
  const homes=()=>Object.keys(S.homes||{}).length,room=()=>30+60*homes(),stored=()=>num(X.must.reduce((a,b)=>a+b.l,0));
  const ready=b=>Date.now()-b.at>=RIPE,age=b=>Math.max(0,(Date.now()-b.at)/864e5),quality=b=>1+Math.min(1,age(b)*.12),market=k=>.8+.5*seeded(dayKey()+k)();
  const litre=(k,b)=>Math.round(22*market(k)*quality(b)*(1+.08*sk('wine'))),ripe=()=>X.must.filter(ready).sort((a,b)=>a.at-b.at);
  function xp(n){const a=lvl();X.xp=Math.round((X.xp||0)+n);const b=lvl();if(b>a){api.big(D.level+' '+b,title(b)+' · '+D.point,'win');api.beep([[523,.1],[659,.1],[784,.1],[1046,.25]]);badge();}}
  const title=l=>D.titles[Math.min(D.titles.length-1,Math.floor((l-1)/2))];

  // ---------- Three jobs a day ----------
  const yesterday=k=>{const [y,m,d]=k.split('-').map(Number);return dayKey(new Date(y,m-1,d-1));};
  function today(){
    const k=dayKey();if(X.day===k)return false;if(X.last&&X.last!==yesterday(k)&&X.last!==k)X.streak=0;X.day=k;X.paid=0;
    const r=seeded('varosh'+k),pool=Object.keys(JOBS).filter(j=>!['grape','press','sell'].includes(j)),take=()=>pool.splice(Math.floor(r()*pool.length),1)[0],ks=[['grape','press','sell'][Math.floor(r()*3)],take(),take()];
    X.jobs=ks.map(j=>({j,n:JOBS[j][0][r()<.5?0:1],d:0,...(j==='visit'?{p:PLACES.filter(where)[Math.floor(r()*PLACES.filter(where).length)]}:{})}));return true;
  }
  const jobText=o=>o.j==='visit'?D.jobs.visit+' '+T.area[o.p]:D.jobs[o.j],pay=o=>Math.round(JOBS[o.j][1]*(1+.05*(lvl()-1))),done=o=>o.d>=o.n,left=()=>X.jobs.filter(done).length;
  function ev(j,n=1,what){
    today();let hit=false;for(const o of X.jobs)if(o.j===j&&!done(o)&&(j!=='visit'||o.p===what)){o.d=Math.min(o.n,o.d+n);if(done(o)){hit=true;const m=pay(o);api.pay(m);xp(40);api.big(D.jobDone,jobText(o)+'  +'+m+' '+T.money,'win');badge();}}
    if(hit&&left()===X.jobs.length&&!X.paid){X.paid=1;X.streak=(X.streak||0)+1;X.last=X.day;const m=100+50*Math.min(7,X.streak);setTimeout(()=>{api.pay(m);xp(60);api.big(D.allDone,`${D.streak} ${X.streak}  +${m} ${T.money}`,'win');badge();},4300);}
  }

  // ---------- Grapes: bunches ripen among the vines around you ----------
  const bunches=[],gone=new Map(),yards=P.vineyards||[];let gT=0,full=0;
  const cell=(x,z)=>Math.round(x/3)+','+Math.round(z/3);
  function vines(dt,t,busy){
    if((gT-=dt)<0){gT=.6;const v=!E.room&&!busy&&yards.find(v=>inPoly(body.x,body.z,v)||v.some(p=>dist(p[0],p[1],body.x,body.z)<25));
      for(let i=bunches.length-1;i>=0;i--){const b=bunches[i];if(!v||dist(b.x,b.z,body.x,body.z)>38){scene.remove(b.m);bunches.splice(i,1);}}
      if(v)for(let k=0;k<60&&bunches.length<14;k++){const a=Math.random()*6.283,r=4+Math.random()*17,x=body.x+Math.cos(a)*r,z=body.z+Math.sin(a)*r,c=cell(x,z);if(!inPoly(x,z,v)||(gone.get(c)||0)>Date.now()||bunches.some(b=>dist(b.x,b.z,x,z)<4))continue;const m=Props.bunch();m.scale.setScalar(1.9);m.position.set(x,E.groundAt(x,z)+.5,z);scene.add(m);bunches.push({x,z,m,c,s:Math.random()*6});}}
    for(let i=bunches.length-1;i>=0;i--){const b=bunches[i];b.m.rotation.y=t*1.3+b.s;b.m.position.y=E.groundAt(b.x,b.z)+.75+Math.sin(t*2+b.s)*.08;
      if(st.mode!=='foot'||dist(b.x,b.z,body.x,body.z)>1.8||Math.abs(body.y-E.groundAt(b.x,b.z))>2.5)continue;
      if(X.grapes>=cap()){if(full<t){full=t+6;api.toast(D.full,4);}continue;}
      const kg=Math.min(cap()-X.grapes,num(1+.25*sk('hands')));X.grapes=num(X.grapes+kg);gone.set(b.c,Date.now()+12e5);scene.remove(b.m);bunches.splice(i,1);FX.play('coin',.35);api.toast(`${D.grapes}: ${X.grapes} / ${cap()} ${D.kg}`,1.6);xp(1);ev('grape',kg);badge();}
  }

  // ---------- The press of Мішко-бачі ----------
  function press(turn){ // returns what E does by the press, or null when there is nothing to press
    if(X.grapes<4||dist(body.x,body.z,...P.mishko)>4||st.mode!=='foot')return null;
    return {label:`${D.press} · ${X.grapes} ${D.kg}`,run(){if(stored()+3>room())return api.toast(D.noRoom,5);turn();X.grapes=num(X.grapes-4);const b=X.must.at(-1);if(b&&Date.now()-b.at<6e5&&!ready(b))b.l=num(b.l+3);else X.must.push({l:3,at:Date.now()});xp(3);ev('press',3);api.toast(`${D.must}: ${stored()} ${D.l}. ${X.grapes<4?D.wait:''}`,X.grapes<4?6:2);api.save();badge();}};
  }

  // ---------- Own stall at both bazaars ----------
  const stalls=[],sign=(t,w,h,W=512,H=128)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#5a1f2a';g.fillRect(0,0,W,H);g.strokeStyle='#e8c98a';g.lineWidth=6;g.strokeRect(8,8,W-16,H-16);g.fillStyle='#fdf3dc';g.font=`italic 700 ${H*.5}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,W/2,H/2+4,W-40);const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=8;const o=new THREE.Group(),m=new THREE.MeshStandardMaterial({map:x,roughness:.7});for(const s of [0,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.rotation.y=s*Math.PI;q.position.z=s?-.02:.02;o.add(q);}return o;};
  const std=()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,side:THREE.DoubleSide});
  for(const [key,m,dx,dz] of [['malyi',malyi,-15,5],['velykyi',velykyi,-26,6]]){
    const [x,z]=E.freeSpot(m.x+dx,m.z+dz,s=>s!=='house'&&s!=='road'),y=E.groundAt(x,z)-.1,L=[box(2.2,.06,.9,0,.82,0,0x8a6a48),box(2.24,.5,.03,0,.6,.45,0x7a2438),box(2.26,.014,.94,0,.86,0,0xf2ead6)];
    for(const a of [-1,1])for(const b of [-.38,.38])L.push(box(.06,.82,.06,a*1.02,.41,b,0x6b4f35));
    for(let i=0;i<7;i++){const c=[0x3a1420,0xb98a3a,0x7a2140][i%3];L.push(cyl(.045,.045,.22,-.85+i*.17,.87,-.1+(i%2)*.2,c,10),cyl(.016,.02,.1,-.85+i*.17,1.09,-.1+(i%2)*.2,c,8));}
    for(let i=0;i<4;i++)L.push(cyl(.035,.028,.1,.5+i*.12,.87,.2,0xe6e2da,10));
    L.push(tint(new THREE.CylinderGeometry(.3,.3,.75,18).rotateZ(Math.PI/2).translate(.55,1.2,-.2),0x7a4a28));for(const u of [.28,.55,.82])L.push(tint(new THREE.TorusGeometry(.305,.018,6,20).rotateY(Math.PI/2).translate(u,1.2,-.2),0x3a3632));
    for(const a of [-1.15,1.15])L.push(cyl(.03,.03,2.35,a,0,-.42,0x6b4f35,8));const g=new THREE.Group(),me=new THREE.Mesh(merge(L),std());me.castShadow=me.receiveShadow=true;const s=sign(D.stallSign,2.4,.55);s.position.set(0,2.2,-.42);g.add(me,s);g.position.set(x,y,z);scene.add(g);
    E.dynamicWalls.push([x-1.1,z-.4,x+1.1,z-.4,y+1.2],[x+1.1,z-.4,x+1.1,z+.4,y+1.2],[x+1.1,z+.4,x-1.1,z+.4,y+1.2],[x-1.1,z+.4,x-1.1,z-.4,y+1.2]);
    const kind=key==='malyi'?'man':'grandpa',p=people.add(looks[kind](seeded('buyer'+key)),x+1.7,E.groundAt(x+1.7,z+1.2)-.12,z+1.2,-2.3);Object.assign(p,{kind,name:D.buyer,own:1});stalls.push({key,x,z,p});
  }
  const stallAt=()=>st.mode==='foot'&&!E.room&&stalls.find(s=>dist(s.x,s.z,body.x,body.z)<2.6);
  function sell(){
    const s=stallAt();if(!s)return null;const b=ripe()[0];
    if(b){const c=litre(s.key,b);return {label:`${D.sell} · ${c} ${T.money}/${D.l} · ${num(ripe().reduce((a,q)=>a+q.l,0))} ${D.l}`,run(){let l=Math.min(3,b.l),m=Math.round(l*c);b.l=num(b.l-l);if(b.l<=0)X.must.splice(X.must.indexOf(b),1);api.pay(m);xp(m/10);ev('sell',l);api.bubble(s.p,pick(age(b)>2?D.old:D.say),4);badge();}};}
    if(X.grapes>=1)return {label:`${D.sellGrapes} · ${X.grapes} ${D.kg}`,run(){const m=Math.round(X.grapes*5*market(s.key));X.grapes=0;api.pay(m);xp(m/12);api.bubble(s.p,pick(D.sayGrapes),4);badge();}};
    return {label:D.stall,run(){api.bubble(s.p,X.must.length?D.young:D.empty,5);}};
  }

  // ---------- The used-car market on Комунальна ----------
  const LOT_=P.lot?.x!==undefined&&window.__town?[P.lot.x,P.lot.z]:LOT,sale=[],[lx,lz]=LOT_;let dealer=null;
  {
    const row=[['vaz7',0xf1f1ee],['nexia',0x2f6da8],['golf',0x15171a],['superb',0xc9cdd0],['bus',0xf0ede4],['gls',0x15171a],['p911',0x15171a]];let x=lx-16.5;const L=[],y=(a,b)=>E.groundAt(a,b)-.12;
    for(const [t,c] of row){const w=t==='bus'?4.4:3.6;x+=w/2;for(const v of cars.list.filter(v=>v.parked&&dist(v.x,v.z,x,lz)<4))cars.remove(v);const v=cars.add(t,x,lz,0,new THREE.Color(c),true);if(v){v.sale=PRICES[t];sale.push(v);const s=sign(PRICES[t]+' '+T.money,1.5,.4,384,104);s.position.set(x,y(x,lz)+TYPES[t].h+.42,lz-1.2);s.rotation.y=Math.PI;scene.add(s);}x+=w/2+1;}
    const z0=lz-8.5,g=sign(D.lot,7,1.1,900,140);g.position.set(lx,y(lx,z0)+3.6,z0);g.rotation.y=Math.PI;scene.add(g);for(const a of [-3.6,3.6])L.push(cyl(.08,.08,4.2,lx+a,y(lx+a,z0),z0,0x4a4f54));
    for(let i=0;i<18;i++){const a=lx-15+i*30/17;L.push(cyl(.03,.03,2.6,a,y(a,lz+5),lz+5,0xd0d3d5,6));if(i<17)for(let k=0;k<4;k++)L.push(tint(new THREE.ConeGeometry(.13,.28,3).rotateX(Math.PI).translate(a+(k+.5)*.44,y(a,lz+5)+2.42-Math.sin((k+.5)/4*Math.PI)*.18,lz+5),[0xc62f34,0xffc53a,0x2f6da8,0x3c8a4a][k]));}
    const m=new THREE.Mesh(merge(L),std());m.castShadow=true;scene.add(m);dealer=people.add(looks.man(seeded('dealer')),lx+1.5,y(lx+1.5,lz-4.6),lz-4.6,0);Object.assign(dealer,{kind:'man',name:D.dealer,own:1});
  }
  function buyCar(){
    if(st.mode!=='foot'||E.room)return null;const v=sale.find(v=>cars.circles(v).some(([x,z])=>dist(x,z,body.x,body.z)<v.wid/2+1.5));
    if(v)return {label:`${T.use.buy} ${v.name} · ${v.sale}`,run(){if(X.cars[v.type])return api.bubble(dealer,D.have,4);if(S.money<v.sale)return api.toast(T.poor);api.pay(-v.sale);X.cars[v.type]=v.color.getHex()||1;xp(v.sale/20);api.big(D.bought,v.name,'win');api.bubble(dealer,pick(D.dealerSay),5);bring(v.type);api.save();}};
    if(dist(dealer.x,dealer.z,body.x,body.z)<2.6)return {label:T.use.talk+' · '+D.dealer,run(){api.bubble(dealer,pick(D.dealerCry),5);}};return null;
  }
  const mine={},adopt=v=>{v.mine=true;v.moved=true;mine[v.type]=v;};
  cars.onState=v=>{if(!v.mine)return;const c=cars.code(v);(X.hurt??={})[v.type]=c;if(!c)delete X.hurt[v.type];};
  function bring(type){
    if(st.car||E.room)return api.toast(D.outside);let b=null,bd=1e9;for(const [i,j] of cars.edges){const A=cars.nodes[i],B=cars.nodes[j],dx=B[0]-A[0],dz=B[1]-A[1],t=Math.max(0,Math.min(1,((body.x-A[0])*dx+(body.z-A[1])*dz)/(dx*dx+dz*dz||1))),x=A[0]+dx*t,z=A[1]+dz*t,d=dist(x,z,body.x,body.z);if(d<bd){bd=d;b=[x,z,Math.atan2(dx,-dz)];}}
    if(!b||bd>60)return api.toast(D.noRoad,4);const old=mine[type];if(old&&cars.list.includes(old))cars.remove(old);let [x,z,h]=b;x+=Math.cos(h)*2;z+=Math.sin(h)*2;for(let k=0;k<12&&cars.list.some(v=>dist(v.x,v.z,x,z)<5);k++){x+=Math.sin(h)*3;z-=Math.cos(h)*3;}
    const v=cars.add(type,x,z,h,new THREE.Color(X.cars[type]===1?0x15171a:X.cars[type]),true);if(!v)return api.toast(D.noRoad);v.mine=true;v.moved=true;mine[type]=v;cars.bent(v,X.hurt?.[type]);E.shadowsChanged();api.toast(D.brought+' '+TYPES[type].name,4);api.beep([[392,.12],[392,.2]],'square',.04);
  }

  // ---------- The panel ----------
  const pan=$('#gz'),btn=$('#gzbtn'),el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e;};
  function badge(){btn.textContent=`${D.button} ${left()}/${X.jobs.length}`;if(!pan.hidden)draw();}
  const dur=()=>{const e=new Date();e.setHours(24,0,0,0);const m=Math.floor((e-Date.now())/6e4);return Math.floor(m/60)+' '+D.h+' '+m%60+' '+D.min;};
  function draw(){
    const l=lvl(),a=need(l),b=need(l+1),L=[],bar=(k,c='')=>el('div',{className:'bar '+c},Object.assign(el('i'),{style:`width:${Math.max(0,Math.min(100,k*100))}%`}));
    L.push(el('h2',{textContent:`${title(l)} · ${D.level.toLowerCase()} ${l}`}),bar((X.xp-a)/(b-a)),el('h3',{textContent:D.today}),el('p',{className:'note',textContent:`${D.streak} ${X.streak||0} · ${D.next} ${dur()}`}));
    for(const o of X.jobs)L.push(el('div',{className:'job'+(done(o)?' ok':'')},el('span',{textContent:jobText(o)}),el('b',{textContent:done(o)?'✓':`${Math.floor(o.d)} / ${o.n}`}),el('em',{textContent:'+'+pay(o)}),bar(o.d/o.n)));
    L.push(el('p',{className:'note',textContent:`${D.bonus}: +${100+50*Math.min(7,(X.streak||0)+(X.paid?0:1))}`}),el('h3',{textContent:D.wineH}),el('p',{textContent:`${D.grapes}: ${X.grapes} / ${cap()} ${D.kg}`}));
    if(X.basket<BASKET.length-1){const [c,p]=BASKET[X.basket+1];L.push(el('button',{textContent:`${D.basket} ${c} ${D.kg} — ${p}`,onclick(){if(S.money<p)return api.toast(T.poor);api.pay(-p);X.basket++;badge();}}));}
    L.push(el('p',{textContent:`${D.barrels}: ${stored()} / ${room()} ${D.l}`}));for(const q of X.must)L.push(el('p',{className:'note',textContent:`${q.l} ${D.l} — ${ready(q)?`${D.ripe}, ×${quality(q).toFixed(2)}`:D.ferment+' '+Math.ceil((RIPE-(Date.now()-q.at))/1e3)+' с'}`}));
    L.push(el('p',{className:'note',textContent:`${D.prices}: ${T.area.malyi} ${Math.round(22*market('malyi')*(1+.08*sk('wine')))}, ${T.area.velykyi} ${Math.round(22*market('velykyi')*(1+.08*sk('wine')))}`}),el('p',{className:'note',textContent:D.how}));
    L.push(el('h3',{textContent:`${D.skills} · ${D.points} ${points()}`}));for(const k of SKILLS)L.push(el('button',{disabled:points()<1||sk(k)>=5,textContent:`${D.sk[k]}  ${'●'.repeat(sk(k))}${'○'.repeat(5-sk(k))}`,onclick(){if(points()<1||sk(k)>=5)return;X.skill[k]=sk(k)+1;api.save();draw();}}));
    L.push(el('h3',{textContent:D.garage}));const own=Object.keys(X.cars).filter(t=>TYPES[t]);if(!own.length)L.push(el('p',{className:'note',textContent:D.noCars}));for(const t of own)L.push(el('button',{textContent:`${D.bring} ${TYPES[t].name}`,onclick(){toggle(false);bring(t);}}));
    for(const t of own)if(!TYPES[t])delete X.cars[t];if(!X.cars.bike)L.push(el('button',{textContent:`${T.use.buy.replace('E — ','')} ${TYPES.bike.name} — ${PRICES.bike}`,onclick(){if(S.money<PRICES.bike)return api.toast(T.poor);api.pay(-PRICES.bike);X.cars.bike=0xb5332c;draw();}}));
    L.push(...(api.rows?.(()=>toggle(false))||[]));$('#gzbody').replaceChildren(...L);
  }
  function toggle(v=pan.hidden){pan.hidden=!v;if(v){today();draw();try{document.exitPointerLock();}catch{}}api.menu(v);}
  btn.addEventListener('click',()=>toggle());$('#gzclose').addEventListener('click',()=>toggle(false));
  const last={x:body.x,z:body.z};let dT=0;
  function update(dt,t,busy,zone){
    if(zone&&zone!==n0){ev('visit',1,zone);}n0=zone;
    const d=dist(body.x,body.z,last.x,last.z);last.x=body.x;last.z=body.z;if(d<8&&d>0&&!E.room&&!st.ride){const k=st.mode==='bike'?'bike':st.mode==='jet'?'fly':st.mode==='car'?'drive':'run',o=X.jobs.find(o=>o.j===k&&!done(o));if(o)ev(k,d);}
    vines(dt,t,busy);for(const s of stalls)if(dist(s.x,s.z,body.x,body.z)<60)s.p.pose=POSE.idle(t,s.p.seed);dealer.pose=POSE.talk(t,2);
    if((dT+=dt)>1){dT=0;if(today()&&left()===0){api.toast(D.newDay,6);badge();}if(!pan.hidden&&X.must.some(b=>!ready(b)))draw();}
  }
  today();badge();
  const reload=()=>{const q=S.eco===X?{}:S.eco||{};for(const k of Object.keys(X))delete X[k];Object.assign(X,FRESH(),q);S.eco=X;renew();today();badge();}; // another save has been put into S
  return {adopt,update,reload,ev,xp,press,sell,buyCar,bring,toggle,today,X,stalls,sale,lot:LOT_,level:lvl,get shown(){return !pan.hidden;},speed:()=>1+.05*sk('legs'),tongue:()=>1+.08*sk('tongue'),hello(){const f=today();if(left()<X.jobs.length)api.toast(`${D.hello} ${X.jobs.filter(o=>!done(o)).map(jobText).join(' · ')}`,8);badge();},
    goal(){const o=X.jobs.find(o=>!done(o)&&o.j==='visit');return o&&where(o.p);}};
}
