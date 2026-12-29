// Funny arms and the hero's health: grapes, a pitchfork, a jar of чаламада, granny's slipper that flies back, an angry rooster.
// People who were hit get angry and answer; the hero can run out of health and wakes up in the hospital. No blood: juice, feathers and cabbage.
import {FX} from './fx.js?v=f2e68338';
import * as THREE from 'three';
import {tint,merge,POSE} from './people.js?v=f2e68338';
import * as Props from './props.js?v=f2e68338';
import {T} from './texts.js?v=f2e68338';
const $=s=>document.querySelector(s),dist=(a,b,c,d)=>Math.hypot(a-c,b-d),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const box=(w,h,d,x,y,z,c)=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c),cyl=(a,b,h,x,y,z,c,s=12)=>tint(new THREE.CylinderGeometry(a,b,h,s).translate(x,y+h/2,z),c),ball=(r,x,y,z,c,sx=1,sy=1,sz=1)=>tint(new THREE.SphereGeometry(r,9,7).scale(sx,sy,sz).translate(x,y,z),c);
export const WORDS={
  names:['Порожні руки','Виноград','Вили','Чаламада','Бабин тапок','Лютий когут'],
  hint:['','Кидай ґронами!','Дюгай, лем не в себе!','Баняк летит — усі в капусті!','Тапок усе ся вертат. Як карма.','Когут сам найде, кого дзьобати.'],
  ouch:['Йой! Та ти ци здурів?!','Айя! Мамко моя!','Ци тя мамка не вчила?!','Мій новий светер!','Но чекай, жіване!','Люди добрі, та він ся бє!'],
  grape:['Йой, та то була Ізабелла!','Лем не в очі!','Шкода винограду, фрасе!','Кисле!'],fork:['Йой, мої ґаті!','Дюгнув ня вилами!','Я ти не сіно!'],jar:['Я цілий у капусті!','Морква у вусі!','Мало соли, бабо!'],slipper:['Точно як моя баба…','За што, мамко?!','Сорок третій розмір!'],cock:['Заберіт го з мене!','Не дзьобай!','На дзяму тя, на дзяму!'],
  down:['Всьо, лягаю…','Кличте швидку. И палинку.','Повіджте жоні, што я голоден…'],up:['Но, уже ми лекше.','Дай ми спокій, лічу зорі.','Де мій капелюх?'],
  answer:['На ти, жіване!','Я ти покажу, як ся кидати!','Ади, маш!','Чекай, я ще тапок найду!'],calm:['Но, доста. Йду домів.','Байка, прощаву ти.','Другий раз — вилами!'],kid:['Не попав, не попав!','Ги-ги, ще раз!'],seller:['Я ту торгуву, а не бю ся!','Купи дашто, та пак кидай!','Йой, мій товар!'],
  hurt:['Йой!','Болит, фрасе!','Айя-яй!','Та што то є?!'],low:'Кусь ти зле. З’їж дашто або випий кавилю!',dead:'Йой, цімборе…',how:{car:'Авто було май тверде',fall:'Земля ся не посунула',hit:'Тя побили чесно',net:'Тя переміг '},
  back:['Дохтор повів: жити буде. Лем най менше ся бє.','Тя зашили червенов ниткою. Файно!','Сестричка повіла, што такого ще не виділа.'],bill:'Лікарня взяла ',fine:'Громада пише штраф: −',puppet:'Опудало',puppetDown:['Опудало лягло!','Ще єдно опудало!','Ворони ти дякувут!'],won:'Тя ся боят! Ти переміг: ',sel:'Зброя'};
const K=[null,
  {d:9,cool:.32,v:19,up:3.2,g:13},{d:34,cool:.62,reach:2.9},{d:30,cool:1.15,v:14,up:5,g:14,blast:3.7},{d:16,cool:.95,v:17,up:1.2,g:1.5,back:1},{d:7,cool:5,v:9,up:4,g:14,cock:1}];
function forkGeo(){const L=[cyl(.017,.02,1.45,0,-.62,0,0xa9793f,8),box(.27,.03,.03,0,.84,0,0x55595c)];for(const x of [-.12,-.04,.04,.12])L.push(cyl(.004,.011,.36,x,.85,0,0x8d9296,6));return merge(L);}
function jarGeo(){const L=[cyl(.085,.085,.2,0,-.1,0,0xc9d8a8,16),cyl(.07,.085,.03,0,.1,0,0xdfe8d8,16),cyl(.078,.078,.03,0,.13,0,0xc8322c,16)];for(let i=0;i<14;i++)L.push(ball(.028,Math.cos(i*2.4)*.07,-.06+(i%5)*.034,Math.sin(i*2.4)*.07,[0xe07424,0x7fa83a,0xf0e8c0,0xc8322c][i%4]));return merge(L);}
function slipperGeo(){const L=[ball(.1,0,0,0,0xb03a5a,.55,.16,1.35),ball(.075,0,.035,.055,0xd8567a,.72,.62,.9),ball(.03,0,.085,.07,0xf4f0e6)];return merge(L);}
function scarecrowGeo(){
  const L=[cyl(.035,.045,1.9,0,0,0,0x7a5a3a,8),tint(new THREE.CylinderGeometry(.03,.03,1.5,8).rotateZ(Math.PI/2).translate(0,1.3,0),0x7a5a3a),box(.5,.62,.24,0,1.12,0,0x9a3a2c),box(.52,.05,.26,0,.95,0,0x3a4a6a),box(.42,.14,.17,-.44,1.3,0,0x9a3a2c),box(.42,.14,.17,.44,1.3,0,0x9a3a2c),ball(.17,0,1.66,0,0xe8d6a0,1,1.1,1),cyl(.3,.32,.02,0,1.8,0,0xc9a85a,18),cyl(.13,.17,.18,0,1.81,0,0xc9a85a,16),box(.035,.035,.02,-.06,1.7,.165,0x1c1c1e),box(.035,.035,.02,.06,1.7,.165,0x1c1c1e),tint(new THREE.ConeGeometry(.03,.16,8).rotateX(Math.PI/2).translate(0,1.65,.23),0xe07424),box(.12,.015,.02,0,1.58,.165,0x8a2a22)];
  for(let i=0;i<16;i++)L.push(box(.012,.16,.012,(i<8?-1:1)*(.62+(i%4)*.03),1.24+(i%3)*.04,-.05+(i%8)*.015,0xd8b860),box(.012,.2,.012,-.2+i*.026,.74,(i%3)*.05-.05,0xd8b860));return merge(L);}

export function createArms(E,{people,cars,S,st,hero,view,ped,api,looks,rnd}){
  const {scene,body,groundAt}=E,mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}),W=WORDS,touch=!!window.__touch,A={hp:100,arm:0,dead:0,safe:0,ko:0};
  const GEO=[null,null,forkGeo(),jarGeo(),slipperGeo(),null],make=k=>{if(k===1)return Props.bunch();if(k===5){const g=Props.rooster();g.scale.setScalar(.85);return g;}return new THREE.Mesh(GEO[k],mat);};
  let cool=[0,0,0,0,0,0],swing=0,swingK=0,calm=9,shots=[],cocks=[],lastBy='',net=null,flash=0,lowT=0;
  // ---------- held in the hand: mine and those of the players around ----------
  const held=new Map(),HOLD=[null,[0,-.36,.03,0,0,0,.55],[0,-.08,.05,1.45,0,0,1],[0,-.16,.05,0,0,0,1],[0,-.14,.05,.5,0,0,1],[0,-.42,.02,0,0,0,.6]],hm=new THREE.Matrix4(),hq=new THREE.Quaternion(),he=new THREE.Euler();
  function hold(p,k,show){
    let h=held.get(p);if(!k||!show){if(h)h.m.visible=false;return;}
    if(!h||h.k!==k){if(h)scene.remove(h.m);const m=make(k);m.matrixAutoUpdate=false;m.frustumCulled=false;m.castShadow=false;scene.add(m);held.set(p,h={k,m});}
    const [x,y,z,a,b,c,s]=HOLD[k];h.m.visible=!!p.hand&&!p.hidden;if(p.hand){hm.compose(new THREE.Vector3(x,y,z),hq.setFromEuler(he.set(a,b,c)),new THREE.Vector3(s,s,s));h.m.matrix.copy(p.hand).multiply(hm);h.m.matrixWorldNeedsUpdate=true;}
  }
  // ---------- juice, feathers, cabbage ----------
  const N=90,bits=new THREE.InstancedMesh(new THREE.SphereGeometry(.05,6,5),new THREE.MeshStandardMaterial({roughness:.4}),N),B=[];bits.frustumCulled=false;bits.setColorAt(0,new THREE.Color(1,1,1));scene.add(bits);let bi=0;const bc=new THREE.Color();
  for(let i=0;i<N;i++)B.push({t:0,x:0,y:-500,z:0,vx:0,vy:0,vz:0,s:0});
  function splash(x,y,z,k,n=12){const C=[[0xffffff],[0x5a2766,0x7a3a8a,0x3a1a4a],[0xd8b860,0xf0e8d0],[0xe07424,0x7fa83a,0xf0e8c0,0xc8322c],[0xd8567a,0xf4f0e6],[0x8a3a1c,0xd8902c,0x2a2a2c]][k]||[0xffffff];
    for(let i=0;i<n;i++){const b=B[bi];b.t=1.1+Math.random()*.9;b.x=x;b.y=y;b.z=z;const a=Math.random()*6.283,v=1+Math.random()*3.2;b.vx=Math.cos(a)*v;b.vz=Math.sin(a)*v;b.vy=1.5+Math.random()*3.4;b.s=k===5?.5+Math.random()*.8:.6+Math.random()*1.2;bits.setColorAt(bi,bc.setHex(pick(C)));bi=(bi+1)%N;}bits.instanceColor.needsUpdate=true;}
  const bm=new THREE.Matrix4();function dust(dt){let any=false;for(let i=0;i<N;i++){const b=B[i];if(b.t<=0&&b.s===0)continue;any=true;b.t-=dt;b.vy-=12*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const g=groundAt(b.x,b.z)-.08;if(b.y<g){b.y=g;b.vx=b.vz=b.vy=0;}if(b.t<=0)b.s=0;const s=b.s*Math.min(1,Math.max(0,b.t)*2);bm.makeScale(s,b.vy===0?s*.35:s,s).setPosition(b.x,b.y,b.z);bits.setMatrixAt(i,bm);}bits.visible=any;if(any)bits.instanceMatrix.needsUpdate=true;}
  // ---------- scarecrows to practise on ----------
  const straw=[],sg=scarecrowGeo();
  function scarecrows(list){for(const [x0,z0] of list){const [x,z]=E.freeSpot(x0,z0,s=>s!=='house'&&s!=='road'),m=new THREE.Mesh(sg,mat);m.castShadow=true;m.position.set(x,groundAt(x,z)-.12,z);m.rotation.y=Math.random()*6;scene.add(m);straw.push({x,z,y:groundAt(x,z)-.12,m,hp:60,down:0,puppet:1});}}
  // ---------- hitting ----------
  const child=p=>p.kind==='kid'||p.kind==='romKid';
  function targets(){return [...straw.filter(q=>!q.down),...people.list.filter(p=>p!==hero&&!p.hidden&&!p.gone&&!(p.fall>0)&&!p.inShop)];}
  function hit(p,d,k,dx,dz,by){ // by: mine unless a neighbour threw it
    const word=[null,W.grape,W.fork,W.jar,W.slipper,W.cock][k];splash(p.x,(p.y||0)+1.25,p.z,k,k===3?22:12);FX.play(k===1||k===3?'splat':'punch',.55,.92+Math.random()*.2);
    if(p.puppet){p.hp-=d;p.m.rotation.z=.25*(Math.random()<.5?-1:1);if(p.hp<=0){p.down=22;p.m.rotation.x=-1.45;api.pay(5);api.toast(pick(W.puppetDown)+' +5 '+T.money,2.5);api.xp(2);}return;}
    if(p.remote){net?.hit(p.remote,d,k);return;}
    if(child(p))return api.bubble(p,pick(W.kid),3);
    if(p.kind==='cop')api.crime?.('cop');if(p.sell||p.key||!p.ped){if(!(p.ow>performance.now())){p.ow=performance.now()+2500;api.bubble(p,pick(p.sell?W.seller:word),3.2);if(!p.kidding&&Math.random()<.6)setTimeout(()=>throwAt(p,4,5),700);}return;}
    p.taxi=0;p.chat=0;p.flinch=.4;p.hp=(p.hp??70)-d;const l=Math.hypot(dx,dz)||1;p.x+=dx/l*Math.min(.9,d*.03);p.z+=dz/l*Math.min(.9,d*.03);
    if(p.hp<=0){p.hp=70;p.fall=6;p.foe=0;A.ko++;api.bubble(p,pick(W.down),4.5);const f=Math.min(15,api.money());if(f){api.pay(-f);api.toast(W.fine+f+' '+T.money,2.6);}api.crime?.('fight');return;}
    api.bubble(p,pick(Math.random()<.65?word:W.ouch),3);p.foe=13;p.foeT=.8+Math.random();
  }
  // A rocket has burst near him: he flies aside and lies for a while. Children are only frightened.
  function blow(p,dx,dz,k,own){
    if(child(p)){api.bubble(p,'Ма-а-амо!',3);return;}if(p.sell||p.key||!p.ped){api.bubble(p,pick(W.seller),3);return;}
    const l=Math.hypot(dx,dz)||1,q={x:p.x+dx/l*3.2*k,y:p.y,z:p.z+dz/l*3.2*k};E.collide(q,.3);p.x=q.x;p.z=q.z;p.taxi=p.chat=p.foe=0;p.hp=70;p.fall=12+k*8;if(own)A.ko++;api.bubble(p,pick(W.down),4.5);
  }
  function boom(x,y,z,d,mine){splash(x,y+.3,z,3,34);{const n=Math.max(0,1-dist(x,z,body.x,body.z)/80);FX.play('glass',.8*n,1.05);FX.play('splat',.6*n,.8);}if(mine)for(const p of targets()){const q=dist(p.x,p.z,x,z);if(q<K[3].blast&&Math.abs(p.y-y)<3)hit(p,Math.round(d*(1-q/K[3].blast*.6)),3,p.x-x,p.z-z);}
    const me=dist(body.x,body.z,x,z);if(me<2&&Math.abs(body.y-y)<2.5)hurt(mine?8:Math.round(d*(1-me/4)),mine?'hit':lastBy||'hit');}
  // ---------- throwing ----------
  function shoot(k,x,y,z,vx,vy,vz,o={}){const m=make(k);m.position.set(x,y,z);if(k===1)m.scale.setScalar(.6);scene.add(m);if(shots.length>26){scene.remove(shots[0].m);shots.shift();}shots.push({k,m,x,y,z,vx,vy,vz,t:0,...o});}
  function throwAt(p,k,d){ // a townsman answers
    if(A.dead||p.gone||p.hidden||E.room)return;const D=dist(p.x,p.z,body.x,body.z);if(D>26||D<.4)return;const v=13,t=D/v,y=p.y+1.45;shoot(k,p.x,y,p.z,(body.x+st.v.x*t*.55-p.x)/t,(body.y+1-y)/t+.5*6*t,(body.z+st.v.z*t*.55-p.z)/t,{foe:1,d,g:6,who:p});api.bubble(p,pick(W.answer),2.4);}
  function aim(){ // the camera's direction, gently pulled to the closest person in front
    let h=view.h,best=null,bs=1e9;for(const p of targets()){const D=dist(p.x,p.z,body.x,body.z);if(D>30||D<.3)continue;const a=Math.atan2(p.x-body.x,-(p.z-body.z)),w=Math.abs(Math.atan2(Math.sin(a-h),Math.cos(a-h)));if(w<(touch?.6:.3)+.5/D&&w*22+D*.35<bs){bs=w*22+D*.35;best=[a,D,p];}}return best?{h:best[0],D:best[1],p:best[2]}:{h,D:0,p:null};}
  function attack(){
    const k=A.arm,w=K[k];if(!w||cool[k]>0||A.dead||E.room||st.mode!=='foot'||!api.playing())return false;cool[k]=w.cool;const a=aim(),sx=Math.sin(a.h),sz=-Math.cos(a.h);hero.yaw=a.h;swing=.38;swingK=k;
    if(k===2){FX.play('pop',.25,.5);let n=0;for(const p of targets()){const dx=p.x-body.x,dz=p.z-body.z,D=Math.hypot(dx,dz);if(D<w.reach&&(dx*sx+dz*sz)>D*.55&&Math.abs(p.y-body.y)<2){hit(p,w.d,2,dx,dz);if(++n>1)break;}}net?.shot(2,body.x,body.y+1.2,body.z,sx,0,sz);return true;}
    const x=body.x+sx*.5+Math.cos(a.h)*.28,y=body.y+1.5,z=body.z+sz*.5+Math.sin(a.h)*.28,rise=clamp(-view.t*w.v*.9,-6,12);let v=w.v,up=w.up+rise;
    if(a.p){const t=Math.max(.12,a.D/v);up=((a.p.y||0)+1.1-y)/t+.5*w.g*t;}
    const vx=sx*v+st.v.x*.3,vz=sz*v+st.v.z*.3;shoot(k,x,y,z,vx,up,vz,{mine:1,d:w.d,g:w.g,aim:a.p});net?.shot(k,x,y,z,vx,up,vz);FX.play('pop',.35,.8+Math.random()*.2);return true;
  }
  const drop=i=>{scene.remove(shots[i].m);shots.splice(i,1);};
  function fly(dt,t){
    for(let i=shots.length-1;i>=0;i--){
      const s=shots[i];s.t+=dt;if(s.t>5){drop(i);continue;}
      if(s.back){const dx=body.x-s.x,dy=body.y+1.2-s.y,dz=body.z-s.z,D=Math.hypot(dx,dy,dz)||1;s.x+=dx/D*17*dt;s.y+=dy/D*17*dt;s.z+=dz/D*17*dt;s.m.position.set(s.x,s.y,s.z);s.m.rotation.y+=dt*18;if(D<.8||s.t>4)drop(i);continue;}
      const n=Math.max(1,Math.ceil(Math.hypot(s.vx,s.vy,s.vz)*dt/.45));let done=false;
      for(let j=0;j<n&&!done;j++){const e=dt/n,x=s.x+s.vx*e,y=s.y+s.vy*e,z=s.z+s.vz*e;s.vy-=s.g*e;
        if(!s.ghost&&(s.foe||s.net)&&!A.dead&&!E.room&&dist(x,z,body.x,body.z)<.55&&y>body.y-.1&&y<body.y+2){if(s.foe){hurt(s.d,'hit');splash(x,y,z,s.k,8);}done=true;break;}
        if(s.mine)for(const p of targets())if(dist(x,z,p.x,p.z)<.6&&y>p.y-.1&&y<p.y+2.05){if(s.k===3)boom(x,y,z,s.d,true);else if(s.k===5)rooster(x,z,p);else hit(p,s.d,s.k,s.vx,s.vz);done=true;break;}
        if(done)break;
        const g=groundAt(x,z)-.1;if(y<g||E.wallHit(s.x,s.z,x,z,s.y,y)<1){if(s.k===3)boom(s.x,Math.max(s.y,g),s.z,s.d,s.mine);else if(s.k===5&&s.mine)rooster(s.x,s.z,s.aim);else splash(s.x,Math.max(s.y,g+.05),s.z,s.k,s.k===4?3:9);done=true;break;}
        s.x=x;s.y=y;s.z=z;}
      if(!done){s.m.position.set(s.x,s.y,s.z);s.m.rotation.x+=dt*(s.k===4?16:7);if(s.k===4&&s.mine&&s.t>1.1)done=true;}
      if(done){if(s.k===4&&s.mine){s.back=1;s.t=0;}else drop(i);}
    }
  }
  // ---------- the rooster finds somebody himself and pecks ----------
  function rooster(x,z,p){const m=make(5);scene.add(m);cocks.push({m,x,z,p:p?.puppet?null:p,t:7,peck:.3});api.beep([[900,.07],[1200,.07],[800,.16]],'sawtooth',.05);}
  function flock(dt,t){for(let i=cocks.length-1;i>=0;i--){const c=cocks[i];c.t-=dt;if(c.t<0){splash(c.x,groundAt(c.x,c.z)+.3,c.z,5,8);scene.remove(c.m);cocks.splice(i,1);continue;}
      if(!c.p||c.p.gone||c.p.fall>0||c.p.down){let b=null,bd=16;for(const p of targets())if(!child(p)){const d=dist(p.x,p.z,c.x,c.z);if(d<bd){bd=d;b=p;}}c.p=b;}
      let h=t*2+i,sp=1.6;if(c.p){const dx=c.p.x-c.x,dz=c.p.z-c.z,D=Math.hypot(dx,dz);h=Math.atan2(dx,-dz);sp=D>.7?7.5:0;if(D<1&&(c.peck-=dt)<0){c.peck=.75;hit(c.p,K[5].d,5,dx,dz);}}
      const q={x:c.x+Math.sin(h)*sp*dt,y:groundAt(c.x,c.z),z:c.z-Math.cos(h)*sp*dt};E.collide(q,.2);c.x=q.x;c.z=q.z;c.m.position.set(c.x,E.surfaceY(c.x,c.z)+Math.abs(Math.sin(t*19))*.14,c.z);c.m.rotation.y=Math.PI-h;}}
  // ---------- angry people: called for every walker from game.js; true = it has moved him ----------
  function foe(p,dt,t,turn){
    if(!(p.foe>0))return false;const D=dist(p.x,p.z,body.x,body.z);p.foe-=dt;if(A.dead||D>42||E.room||p.foe<=0){p.foe=0;api.bubble(p,pick(W.calm),3);return false;}
    const h=Math.atan2(body.x-p.x,-(body.z-p.z)),close=p.kind==='man'||p.kind==='rom',want=close?1.25:8;turn(p,h,dt*8);p.foeT-=dt;
    if(D>want){const sp=close?3.9:2.9;p.x+=Math.sin(h)*sp*dt;p.z-=Math.cos(h)*sp*dt;E.collide(p,.28);p.y=groundAt(p.x,p.z)-.12;p.ph=(p.ph||0)+sp*dt*3;p.pose=POSE.run(p.ph);}else p.pose=p.foeT<.25?POSE.throwing(p.foeT/.25):POSE.shout(t);
    if(p.foeT<0){p.foeT=1.7+Math.random()*1.3;if(close){if(D<1.9&&Math.abs(body.y-p.y)<1.6){hurt(9,'hit');api.bubble(p,pick(W.answer),2.2);}}else if(D<20)throwAt(p,p.kind==='granny'?4:Math.random()<.5?1:4,p.kind==='granny'?11:7);}
    return true;
  }
  // ---------- health ----------
  const bar=$('#hp i'),num=$('#hp b'),red=$('#hurt'),label=$('#arm');let shownHp=-1,shownArm=-1;
  function hurt(d,why='hit',who=''){
    if(A.dead||A.god||A.safe>0||!api.playing()||E.room||st.train||!(d>0))return;A.hp=Math.max(0,A.hp-d);calm=0;if(d>3){hero.flinch=.4;FX.play('punch',.6,.95);}flash=Math.min(1,.35+d/60);lastBy=who;
    if(A.hp<=0)return die(why,who);if(d>5&&Math.random()<.5)api.bubble(hero,pick(W.hurt),1.8);if(A.hp<30&&lowT<=0){lowT=20;api.toast(W.low,4);}
  }
  function die(why,who){
    A.dead=4.6;S.deaths=(S.deaths||0)+1;if(st.car)api.leaveCar();api.freeze(true);A.pose=1;api.big(W.dead,why==='net'?W.how.net+who:W.how[why]||W.how.hit,'lose');api.beep([[392,.2],[349,.2],[311,.2],[262,.5]],'triangle',.09);if(why==='net')net?.died(who);
  }
  function wake(){const [x,z]=api.hospital();A.hp=100;A.safe=5;A.dead=0;api.freeze(false);api.toHospital(x,z);const f=Math.min(60,Math.round(api.money()*.1));if(f>0)api.pay(-f);api.toast(pick(W.back)+(f?' '+W.bill+f+' '+T.money:''),6);setTimeout(()=>$('#fade').classList.remove('on'),350);}
  function heal(n){if(A.hp<100&&!A.dead){A.hp=Math.min(100,A.hp+n);api.beep([[523,.05],[784,.08]],'sine',.05);}}
  function select(k,quiet){k=((k%6)+6)%6;if(k===A.arm&&!quiet)k=0;A.arm=S.arm=k;hero.arm=k;if(!quiet){api.toast(W.names[k]+(W.hint[k]?'. '+W.hint[k]:''),2.4);api.beep([[660,.04],[880,.05]],'sine',.04);}}
  function update(dt,t){
    for(let i=1;i<6;i++)cool[i]-=dt;lowT-=dt;A.safe=Math.max(0,A.safe-dt);calm+=dt;if(calm>7&&A.hp<100&&!A.dead)A.hp=Math.min(100,A.hp+dt*4);
    if(A.dead>0){const a=A.dead;A.dead-=dt;if(a>1.1&&A.dead<=1.1)$('#fade').classList.add('on');if(A.dead<=0){A.dead=0;wake();}}
    if(swing>0)swing-=dt;const on=st.mode==='foot'&&!E.room&&!st.train&&!st.ride;
    if(A.dead)hero.pose=POSE.fallen();else if(on&&swing>0)hero.pose=swingK===2?POSE.stab(1-swing/.38):POSE.throwing(swing/.38);
    for(const q of straw)if(q.down>0){q.down-=dt;if(q.down<=0){q.down=0;q.hp=60;q.m.rotation.x=q.m.rotation.z=0;}}else if(q.m.rotation.z)q.m.rotation.z*=1-Math.min(1,dt*6);
    fly(dt,t);flock(dt,t);dust(dt);
    hero.arm=on&&!A.dead&&!(swing>.05&&swing<.25&&A.arm!==2)?A.arm:0;
    flash=Math.max(0,flash-dt*1.6);const low=A.hp<30&&!A.dead?.18+.12*Math.sin(t*5):0;red.style.opacity=Math.max(flash*.7,low).toFixed(2);
    const h=Math.ceil(A.hp);if(h!==shownHp){shownHp=h;bar.style.width=h+'%';bar.style.background=h>60?'#5fae4a':h>30?'#e0a02c':'#d8322c';num.textContent=h;}
    if(A.arm!==shownArm){shownArm=A.arm;label.textContent=A.arm?W.names[A.arm]:'';label.hidden=!A.arm;{const q=$('#btns .b-arm span');if(q)q.textContent=A.arm?W.names[A.arm]:'Зброя';}$('#btns').classList.toggle('armed',!!A.arm);}
  }
  function drawHeld(){hold(hero,hero.arm,!hero.hidden);for(const p of people.list)if(p.remote)hold(p,p.arm,!p.hidden);for(const [p,h] of held)if(p!==hero&&p.gone){scene.remove(h.m);held.delete(p);}}
  function remove(p){const h=held.get(p);if(h){scene.remove(h.m);held.delete(p);}}
  // ---- from the network
  function remoteShot(m,by){if(m.w>5)return api.rockets?.()?.remote(m,by);const k=clamp(m.w|0,1,5);if(dist(m.x,m.z,body.x,body.z)>90)return;if(k===2)return FX.play('pop',.15,.5);shoot(k===5?5:k,m.x,m.y,m.z,m.vx,m.vy,m.vz,{net:1,g:K[k].g,d:0});}
  select(S.arm||0,true);
  return {A,update,drawHeld,attack,select,next:()=>select(A.arm+1>5?0:A.arm+1,false),hurt,heal,foe,scarecrows,remove,remoteShot,link(n){net=n;},blow,fell(v){if(v>15.5)hurt(Math.round((v-14.5)*4.4),'fall');},straw,won:WORDS.won,get dead(){return !!A.dead;}};
}
