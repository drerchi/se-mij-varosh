import {streetSound,weather,headlamps} from './fx.js?v=f2e68338';
// «Се мій варош» — the game: hero, camera, driving, flying, townspeople, quests, HUD.
import * as THREE from 'three';
import {FX} from './fx.js?v=f2e68338';
import {People,POSE,looks,loadAvatars} from './people.js?v=f2e68338';
import {createLook} from './look.js?v=f2e68338';
import {Vehicles,wrap,TYPES} from './vehicles.js?v=f2e68338';
import * as Props from './props.js?v=f2e68338';
import * as Places from './places.js?v=f2e68338';
import {T,NPC,Q,ORDER} from './texts.js?v=f2e68338';
import {createLife} from './life.js?v=f2e68338';
import {createHomes} from './homes.js?v=f2e68338';
import {createNet} from './net.js?v=f2e68338';
import {createRockets} from './rockets.js?v=f2e68338';
import {createClub} from './club.js?v=f2e68338';
import {createCafes} from './cafes.js?v=f2e68338';
import * as Statues from './statues.js?v=f2e68338';
import * as Atb from './atb.js?v=f2e68338';
import {createFuel} from './fuel.js?v=f2e68338';
import {createBazaar} from './bazaar.js?v=f2e68338';
import {createSquare} from './square.js?v=f2e68338';
import {account} from './account.js?v=f2e68338';
import {createDaily} from './daily.js?v=f2e68338';
import {createKomun,PAVE} from './komun.js?v=f2e68338';
import {createRails} from './rails.js?v=f2e68338';
import {createAutos} from './autos.js?v=f2e68338';
import {createStores,DOORS,KIOSKS} from './stores.js?v=f2e68338';
import {createPoshta} from './poshta.js?v=f2e68338';
import {createSoborna} from './soborna.js?v=f2e68338';
import {createLandmarks} from './landmarks.js?v=f2e68338';
import {createArms} from './arms.js?v=f2e68338';
import {createPolice} from './police.js?v=f2e68338';
import {createAdmin} from './admin.js?v=f2e68338';
import {createMail} from './mail.js?v=f2e68338';
import {createRadio} from './radio.js?v=f2e68338';
import {REG,ALL as REGIONS,BOX,owner as ownerOf,townAt,byTown} from './world.js?v=f2e68338';
import {IR,TOWN,ALL,PL,DOOR,VAN,HOSPITAL as IR_HOSPITAL,SPAWN,LINES,STUB,LOC,WIDE,preset,press} from './towns.js?v=f2e68338';
const $=s=>document.querySelector(s),pick=a=>a[Math.floor(Math.random()*a.length)],dist=(a,b,c,d)=>Math.hypot(a-c,b-d),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const SAVE='se-mij-varosh';
// Where the aircraft stand: a flat meadow with room to take off [x, z, heading].
const FIELD={pidvyn:[-560,-420,1.571],v:[101,888,1.963],kopani:[261,688,3.142],khust:[3218,1242,4.32],irshava:[733,127,1.571]};
// Repeatable random numbers from a name, so the same granny always wears the same kerchief.
function rnd(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=Math.imul(h^(h>>>15),2246822519)+0x9E3779B9|0;return ((h^(h>>>13))>>>0)/4294967296;};}
const face=(x,z,tx,tz)=>Math.atan2(tx-x,-(tz-z));
const area=p=>{let s=0;p.forEach((a,i)=>{const b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1];});return Math.abs(s/2);};
const inside=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c;};

export async function createGame(E){
  const {scene,camera,body,canvas,groundAt,floorAt,params}=E,P=E.assets.game.places,keys=new Set();
  if(IR)preset(P);const HOSPITAL=IR?IR_HOSPITAL:[-981,220];let arms=null,closed=false,law=null,rockets=null,admin=null,mail=null;
  const S={money:50,done:{},pos:null,coffee:0,taxi:0,homes:{},play:0};
  await account.ready;try{Object.assign(S,JSON.parse(localStorage.getItem(SAVE))||{});}catch{}
  // The streets around the place where the player will stand are fetched while the rest is being built.
  if(E.streets&&!E.entry){const p=!params.has('fresh')&&((S.town||'')===TOWN?S.pos:S.towns?.[TOWN||'v']?.pos)||(IR?SPAWN:P.ildika);if(p){body.set(p[0],groundAt(p[0],p[1]),p[1]);E.streets();}}
  // One purse, one level, one garage for both towns; jobs done, houses and the place on the map belong to each town.
  function forTown(){const now=TOWN,was=S.town||'';if(now===was)return;(S.towns??={})[was||'v']={done:S.done,pos:S.pos,homes:S.homes};const q=S.towns[now||'v']||{};S.done=q.done||{};S.pos=q.pos||null;S.homes=q.homes||{};S.town=now;for(const o of S.eco?.jobs||[])if(o.j==='visit'&&!(o.d>=o.n))o.p='rail';}
  forTown();
  const keep=()=>{const p=S.pos;save();if(E.room||st.mode==='jet')S.pos=p;};
  const save=()=>{try{S.at=Date.now();S.pos=[body.x,body.z,view.h];localStorage.setItem(SAVE,JSON.stringify(S));}catch{}};

  // ---------- The town's people and things ----------
  await loadAvatars();
  const people=new People(scene,220),cars=new Vehicles(E),ped=[],fixed={};
  if(IR)P.mishko=E.freeSpot(...P.mishko,s=>s==='green'||s==='path');const mishko=IR?press(E,...P.mishko):Statues.mishko(E,...P.mishko);if(!IR)Statues.ildika(E,...P.ildika);if(P.memorial)Props.memorial(E,P.memorial);Props.fences(E,P.yards);
  if(IR&&LOC.twins)for(const [i,[kind,x,z]] of LOC.twins.entries()){const q=E.freeSpot(x,z,s=>s!=='house'&&s!=='road');for(const k of [-1,1]){const X=q[0]+k*.62,p=people.add(looks[kind](rnd('twin'+i)),X,groundAt(X,q[1])-.12,q[1],-k*Math.PI/2);Object.assign(p,{kind,name:T.names[kind],twin:1,talks:k>0});}}
  const malyi=Props.market(E,P.malyi,1),velykyi=Props.market(E,P.velykyi,2,7),bays=Props.busStation(E,P.bus),train=IR?STUB.train:new Props.Train(E,P.platforms);
  if(!IR)Props.marketGate(E,{x:-78,z:-112,tx:1,tz:0,side:1,w:5.2,d:-2.4},'МАЛИЙ БАЗАР');Props.marketGate(E,P.velykyi,IR?'БАЗАР':'ОПТОВИЙ БАЗАР');
  // The real supermarket and department store, the minibus stop, traffic lights.
  await E.breath(.08);
  const FAR=[1e6,1e6],atb=IR?{door:FAR}:Atb.atb(E,P.shells.atb),shop=Atb.shopFloor(E),store=IR?{x:LOC.store[0],z:LOC.store[1]}:Places.tsum(E,P.shells.tsum),lights=Places.trafficLights(E,P.lights),stop=IR?null:Places.busStop(E,-104,-86.2),trade=IR&&!P.ground?.length?STUB.trade:Places.tradePoints(E,P.fronts||[],P.ground);Places.shopSigns(E,P.signs);const fuel=createFuel(E,{people,cars,looks,rnd,names:{cashier:T.names.cashier,pump:T.names.pump}});const bazaar=IR?STUB.bazaar:createBazaar(E,{people,cars,looks,rnd,T});Places.paveMarkets(E,IR?fuel.pave:[...fuel.pave,...PAVE,[-170,-326,-152,-300],[-165,-300,-141,-206],[-141,-314,-83,-206],[-192,-276,-185,-214],[-157,-206,-57,-112],[-157,-112,-129.5,-84.5],[-74,-1652,97,-1423]]);const rails=createRails(E,{people,cars,rnd,T,...(IR?{rails:LINES,bazaar:false,stop:LOC.stop,wide:WIDE}:{}),honk:d=>{const k=Math.max(0,1-d/380)**1.5;FX.play('train',.9*k,.92);FX.play('train',.9*k,.92,0,2.3);}});const landmarks=IR?STUB.landmarks:createLandmarks(E);cars.lights=lights;
  const van={home:IR?VAN:[-112.5,-82.2,-Math.PI/2],v:null,n:0,away:0,color:new THREE.Color(0xf0ede4)};
  const parkVan=()=>{for(const v of cars.list.filter(v=>v.type!=='bus'&&dist(v.x,v.z,van.home[0],van.home[1])<6.5))cars.remove(v);van.v=cars.add('bus',...van.home,van.color,true);van.n=0;van.away=0;};parkVan();
  bays.forEach((b,i)=>cars.add('bus',b.bus[0],b.bus[1],b.h,new THREE.Color([0xe8c33a,0xf0ede4,0x4a86b8][i]),true));
  const beacon=Props.beacon();beacon.visible=false;scene.add(beacon);
  const offRoad=s=>s!=='house'&&s!=='road';
  function place(key,x,z,yaw){const [name,kind]=NPC[key],p=people.add(looks[kind](rnd(key)),x,groundAt(x,z)-.12,z,yaw);Object.assign(p,{key,name,kind,home:[x,z]});return fixed[key]=p;}
  {
    const [ix,iz]=P.ildika,[mx,mz]=P.mishko;
    place('mitso',...(IR?LOC.mitso:[ix+1.5,iz+4.8]),face(0,0,0,5));place('ivanko',ix-5,iz+1.5,face(ix-5,iz+1.5,ix,iz));place('yosyp',mx-3.4,mz+1.6,face(0,0,3,4));
    let q=E.freeSpot(...(IR?LOC.yulka.slice(0,2):[-166,-67]),offRoad);place('yulka',...q,face(...q,...(IR?LOC.yulka.slice(2):[-169,-79])));
    // Полі-бачі looks after the closest big vineyard on Chorna Hora.
    const V=P.vineyards.map(v=>({v,c:v.reduce((a,p)=>[a[0]+p[0]/v.length,a[1]+p[1]/v.length],[0,0])})).sort((a,b)=>dist(...a.c,0,-100)-dist(...b.c,0,-100)),best=V.find(o=>area(o.v)>8000)||V[0];
    P.poli=best.c;P.poliPoly=best.v;const edge=best.v.reduce((a,p)=>dist(...p,0,-100)<dist(...a,0,-100)?p:a);
    q=E.freeSpot(...edge,offRoad);P.poliAt=q;place('poli',...q,face(...q,0,-100));
    q=E.freeSpot(330,60,offRoad);place('shandor',...q,face(...q,q[0]-5,q[1]-5));
    const b=bays[1];place('marhita',b.x+b.nx*2.4-b.nz*4.2,b.z+b.nz*2.4+b.nx*4.2,Math.atan2(b.nx,-b.nz));
    // Sellers: a granny (now and then a grandpa) behind every stall.
    const named={malyi:IR?{0:'eva',1:'marka',2:'kosyts'}:{1:'eva',3:'marka',5:'kosyts'},velykyi:{2:'hafa',6:'fitsa'}};
    for(const [name,m] of [['malyi',malyi],['velykyi',velykyi]])m.stalls.forEach((s,i)=>{
      const key=named[name][i],walksUp=key==='hafa'||key==='fitsa';
      if(walksUp){const p=place(key,s.buy[0],s.buy[1],s.yaw);p.y=s.y;}
      if(key&&!walksUp){const p=place(key,s.seat[0],s.seat[1],s.yaw);Object.assign(p,{y:s.y,sell:1});return;}
      const kind=i%5===4?'grandpa':'granny',p=people.add(looks[kind](rnd(name+i)),s.seat[0],s.y,s.seat[1],s.yaw);Object.assign(p,{kind,name:T.names.seller,sell:1,sit:i%3!==1});
    });
    // Milk, cream and curd straight from the ground, beside the grannies' yard.
    if(!IR)Places.groundRow(E,-128.5,[-186.2,-183.8,-181.4,-179]).forEach((s,i)=>Object.assign(people.add(looks[i===4?'grandpa':'granny'](rnd('milk'+i)),s.x,s.y,s.z,s.yaw),{kind:'granny',name:T.names.seller,sell:1,sit:i%4!==2,low:i%4!==2,milk:1}));
    place('vasya',...(IR?[VAN[0]-2.7,VAN[1]-2.6]:[-115.2,-84.9]),Math.PI*.8);
    if(stop)for(let k=0;k<3;k++)Object.assign(people.add(looks[['granny','man','woman'][k]](rnd('stop'+k)),-105.6+k*1.1,stop.y+.1,-86.7,Math.PI),{kind:['granny','man','woman'][k],name:T.names.passenger,sit:true,bench:1});
    // Neighbours from Pidvynohradiv on their market day, talking in a circle.
    for(const [c,x,z,kinds] of [['a',...(IR?[malyi.x+malyi.nx*7,malyi.z+malyi.nz*7]:[-119.5,-103]),['romni','rom','romni','romKid']],['b',velykyi.x+velykyi.nx*9-6,velykyi.z+velykyi.nz*9,['romni','romni','rom','romKid','romKid']]])kinds.forEach((kind,i)=>{const a=i/kinds.length*6.283,X=x+Math.sin(a)*1.05,Z=z+Math.cos(a)*1.05;Object.assign(people.add(looks[kind](rnd(c+kind+i)),X,groundAt(X,Z)-.12,Z,face(X,Z,x,z)),{kind,name:T.names[kind],talks:i%2===0});});
    // People behind the goods: on the ground of the wholesale market and at some of the fronts.
    trade.ground.forEach((s,i)=>{const kind=['rom','man','woman','grandpa','man','romni','granny'][i%7],sit=i%3!==0;Object.assign(people.add(looks[kind](rnd('gr'+i)),...[s.seat[0],s.y,s.seat[1]],s.h),{kind,name:T.names[['tech','sneakers','oldtools','clothheap','radio','toyheap'][s.k]]||T.names.seller,sell:1,low:sit,trade:s});});
    trade.fronts.filter((s,i)=>i%(s.z>-300?8:32)===3&&!(s.z>-116&&s.z<-78&&s.x>-140&&s.x<-60)&&dist(s.x,s.z,P.bus.x,P.bus.z)>90).forEach((s,i)=>{const kind=['woman','granny','man','romni','grandpa'][i%5],a=s.h+Math.PI/2;Object.assign(people.add(looks[kind](rnd('fr'+i)),s.x+Math.sin(s.h)*1.0+Math.sin(a)*1.75,s.y,s.z-Math.cos(s.h)*1.0-Math.cos(a)*1.75,s.h),{kind,name:T.names.seller,sell:1,trade:s});});
    // Shoppers and cashiers inside.
    shop.people=[...shop.cashiers.map((q,i)=>Object.assign(people.add(looks.cashier(rnd('till'+i)),q[0],Places.SHOP.y,q[1],-Math.PI/2),{kind:'woman',name:T.names.cashier,cashier:1})),...shop.shoppers.map((q,i)=>Object.assign(people.add(looks[['woman','grandpa','granny','man'][i]](rnd('buy'+i)),q[0],Places.SHOP.y,q[1],i<3?0:Math.PI),{kind:['woman','grandpa','granny','man'][i],name:T.names[['woman','grandpa','granny','man'][i]]}))];
    for(const p of shop.people)Object.assign(p,{hidden:true,inShop:1});
    // Passengers on the bus-stop benches and the platform.
    bays.forEach((b,i)=>{for(let k=0;k<3;k++){const kind=['granny','man','woman','grandpa'][(i*2+k)%4],u=-1.7+k*1.1,x=b.x-b.nz*u-b.nx*.62,z=b.z+b.nx*u-b.nz*.62;Object.assign(people.add(looks[kind](rnd('bus'+i+k)),x,groundAt(x,z)+.06,z,Math.atan2(b.nx,-b.nz)),{kind,name:T.names.passenger,sit:true,bench:1});}});
    const pl=P.platforms[0];for(let k=0;k<6;k++){const j=k%(pl.length-1),a=pl[j],c=pl[j+1],t=.2+.6*((k*37%10)/10),x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t,kind=['granny','man','woman','granny','kid','grandpa'][k];
      const g=people.add(looks[kind](rnd('rail'+k)),x,groundAt(x,z)-.12,z,Math.PI);if(kind==='granny')g.look.basket=0x9a6f42;Object.assign(g,{kind,name:T.names.passenger});}
  }

  // The square, dogs, plates, the loud car, the pitch; homes and flats; friends over the network.
  await E.breath(.2);
  const life=createLife(E,{people,cars,P,params,rnd,talk:()=>talk});
  let danceT=0;const api={lite:params.has('lite')||!!window.__touch,say:(p,s,k=4)=>bubble(p,s,k),bubble:(p,s,k)=>bubble(p,s,k),toast:(s,k)=>toast(s,k),big:(a,b,c)=>big(a,b,c),pay:n=>pay(n),beep:(...a)=>beep(...a),save,yaw:()=>hero.yaw,
    say2:s=>toast(s,7),dance(){danceT=9;},look:()=>look.toggle(true),teleport:(x,z)=>teleport(x,z),go:(x,z)=>goWorld(x+E.home.at[0],z+E.home.at[2]),menu(v){keys.clear();st.menu=v;},
    place(x,z,y,h){setMode('foot');setBody(x,z,y??undefined);view.h=h;view.t=.12;view.d=y==null?4.4:2.7;view.dist=y==null?4.4:1.6;hero.yaw=h;E.cullNow();E.shadowsChanged();if(y==null)E.moved();},
    enterRide(id,v){st.ride=id;st.car=v;setMode('car');view.d=v.cam;view.idle=9;toast(T.net.riding);},leaveRide(){if(st.ride)leave();},
    arms:()=>arms,xp:n=>daily?.xp(n),playing:()=>playing(),started:()=>started,leaveCar(){leave();},freeze(v){st.frozen=v;keys.clear();},hospital:()=>HOSPITAL,toHospital(x,z){const q=E.freeSpot(x,z,s=>s==='path',45);teleport(q[0],q[1]);view.h=Math.atan2(q[0]-x,-(q[1]-z))||0;view.t=.12;},
    law:()=>law,rockets:()=>rockets,ride4:v=>enter(v),
    // The administrator puts the player straight into a vehicle.
    seat(type){if(arms.dead||st.frozen||talk||E.moving)return false;const back=st.car;if(homes.current||club.on||E.room||st.train||back||st.mode!=='foot')teleport(body.x,body.z);const q=E.freeSpot(body.x,body.z,s=>s==='road'||s==='green',60),v=cars.add(type,q[0],q[1],view.h,new THREE.Color([0x15171a,0xc9cdd0,0x24405f][Math.floor(Math.random()*3)]),true);if(!v)return null;if(TYPES[type].sign||TYPES[type].air&&!TYPES[type].only)v.color.set(type==='tck'?'#4c5a3a':'#ffffff');v.open=v.all4=v.moved=true;v.by4='admin';enter(v);return st.car===v?v:null;},crime:k=>law?.crime(k),arrested:who=>law?.caught(null,who),duty(v){duty=v;},free(v){free4=v;},isFree:()=>free4,level:()=>daily.level(),busy:()=>!!(st.menu||talk||mapOpen||club.game),goWorld:(X,Z)=>goWorld(X,Z),rows:shut=>[...(law?[law.S4(shut)]:[]),...(mail?.rows(shut)||[])],
    // A question with answers: buttons, or the keys 1, 2, 3.
    ask({who='',text='',node=null,opts}){const b=$('#ask'),B=$('#askbtns');b.querySelector('b').textContent=who;b.querySelector('p').textContent=text;$('#asknode').replaceChildren(...(node?[node]:[]));const end=i=>{if(b.hidden)return;removeEventListener('keydown',key,true);b.hidden=true;st.menu=false;keys.clear();opts[i][1]?.();},key=e=>{const i=e.code==='Enter'||e.code==='KeyE'&&opts.length===1?0:e.code==='Escape'?opts.length-1:/^(Digit|Numpad)[1-9]$/.test(e.code)?+e.code.at(-1)-1:-1;if(i<0)return;e.preventDefault();e.stopImmediatePropagation();if(i<opts.length&&!e.repeat)end(i);};
      B.replaceChildren(...opts.map(([t],i)=>{const q=Object.assign(document.createElement('button'),{type:'button',textContent:(touch||opts.length<2?'':(i+1)+' — ')+t});q.onclick=()=>end(i);return q;}));b.hidden=false;keys.clear();st.menu=true;try{document.exitPointerLock();}catch{}addEventListener('keydown',key,true);beep([[520,.05],[660,.07]],'sine',.04);},
    money:()=>S.money,energy(s){S.coffee=Math.max(S.coffee||0,s);},view:()=>view,friendHome:k=>net.friendHome(k),changed(){net.changed();}};
  await E.breath(.26);
  life.say=api.say;if(!IR)createKomun(E,{cars});const homes=createHomes(E,{people,S,P,api});let net=null;const club=IR?STUB.club:createClub(E,{people,api,rnd}),cafes=IR?STUB.cafes:createCafes(E,{people,rnd}),square=IR?STUB.square:createSquare(E,{people,cars,rnd,T});

  // Three jobs a day, wine, levels, the car market.
  const spots={ildika:P.ildika,mishko:P.mishko,tsum:[store.x,store.z],bus:[P.bus.x,P.bus.z],rail:P.rail,poli:P.poliAt,kostel:P.kostel,culture:IR?LOC.culture:[150,-92],kankiv:P.castle&&[P.castle.x,P.castle.z],pitch:life.pitch&&[life.pitch.x,life.pitch.z]};let daily=null;

  // ---------- Shopping ----------
  const bag=[];
  await E.breath(.33);
  const GRAND=IR?DOOR.map(q=>[...E.freeSpot(q[0],q[1]),q[2],q[3]]):[[-288.5,59.95,-Math.PI/2],[634.05,-1420,Math.PI],[DOORS.spar[0]-1.3,DOORS.spar[1],-Math.PI/2,'spar'],[-717.1,-425.7,Math.PI/2,'hermes'],[DOORS.atb2[0]-.05,DOORS.atb2[1]-1.3,.04,'atb2']];const autos=createAutos(E,{cars,people,looks,rnd,T}),stores=createStores(E,{people,looks,rnd,T,P}),poshta=createPoshta(E,P.poshta||[],T);stores.more(poshta.near);let soborna=null;if(!IR)fetch('./soborna.json?v=2904de79').then(r=>r.json()).then(d=>{if(!closed)soborna=E.soborna=createSoborna(E,d);}).catch(e=>console.error('soborna',e));let shopDoor=null;
  function enterShop(g){shopDoor=Array.isArray(g)?g:null;E.room={...Places.SHOP,...(shopDoor?{key:'grand'+GRAND.indexOf(g)}:{})};shop.show(true);for(const p of shop.people)p.hidden=false;E.hemi.intensity=2.6;setMode('foot');setBody(-119,-119.9,Places.SHOP.y);view.h=0;view.t=.12;view.d=2.9;view.dist=2;hero.yaw=0;toast(shopDoor?.[3]?T.shop[shopDoor[3]]:shopDoor?T.shop.grand:T.shop.hello);beep([[1046,.08],[1318,.14]],'sine',.05);}
  const cost=()=>bag.reduce((a,k)=>a+T.shop.goods[k][1],0);
  function exitShop(){if(bag.length){const c=Math.min(S.money,cost());pay(-c);toast(T.shop.thief+c+' '+T.money,4.5);consume();}E.room=null;shop.show(false);for(const p of shop.people)p.hidden=true;E.hemi.intensity=E.hemiOut;if(shopDoor)setBody(shopDoor[0],shopDoor[1]);else setBody(atb.door[0],atb.door[1]+.8);view.h=shopDoor?shopDoor[2]:Math.PI;view.d=4.4;hero.yaw=view.h;}
  function consume(){if(bag.length)arms.heal(bag.length*20);let f=0;for(const k of bag){const e=T.shop.goods[k][2];if(e===2)drink();else f+=e;}if(f&&!(S.coffee>40)){S.coffee=40;setTimeout(()=>toast(T.shop.full),2600);}bag.length=0;}
  function shopOption(){
    const near=([x,z],r)=>dist(x,z,body.x,body.z)<r;if(near(shop.exit,1.7))return {label:T.use.shopOut,run:exitShop};
    if(near(shop.till,2.6))return {label:T.use.till+(bag.length?' · '+cost():''),run(){if(!bag.length)return toast(T.shop.empty);const c=cost();if(S.money<c)return toast(T.poor);pay(-c);toast(T.shop.paid+c+' '+T.money);bubble(shop.people[0],pick(T.cashier));consume();}};
    let b=null,bd=2.1;for(const [k,x,z] of shop.spots){const d=Math.max(0,Math.abs(x-body.x)-(k==='veg'?2:4.6))+Math.abs(z-body.z);if(d<bd){bd=d;b=k;}}
    if(b){const [n,c]=T.shop.goods[b];return {label:`${T.use.take} · ${n} ${c}`,run(){bag.push(b);FX.play('scan',.35);toast(T.shop.took+bag.map(k=>T.shop.goods[k][0]).join(', ')+' = '+cost());}};}
    const p=shop.people.find(p=>dist(p.x,p.z,body.x,body.z)<1.8);return p?{label:T.use.talk+' · '+p.name,run:()=>chat(p)}:null;
  }
  // Uncle Vasya leaves only with a full minibus; after a while he is back, waiting again.
  function minibus(dt){
    if(van.away>0){van.away-=dt;if(van.away<=0&&dist(...van.home,body.x,body.z)>30||van.away<-90){if(van.v&&cars.list.includes(van.v)&&van.v!==st.car){const i=cars.traffic.indexOf(van.v);if(i>=0)cars.traffic.splice(i,1);cars.remove(van.v);}parkVan();fixed.vasya.hidden=false;}else if(van.away<=0)van.away=.5;}
    const p=fixed.vasya,d=dist(p.x,p.z,body.x,body.z);if(!p.hidden&&d<16&&!talk&&!(p.cry>t)){p.cry=t+9+Math.random()*9;bubble(p,pick(T.vasya),4.5);}
    for(const q of ped)if(q.toVan&&van.v){const tx=van.home[0]+1.5,tz=van.home[1]-1.9;q.chat=0;turn(q,face(q.x,q.z,tx,tz),dt*6);const D=dist(q.x,q.z,tx,tz),sp=Math.min(D,2.2*dt);q.x+=Math.sin(q.yaw)*sp;q.z-=Math.cos(q.yaw)*sp;q.y=groundAt(q.x,q.z)-.12;q.ph+=sp*4.8;q.pose=POSE.walk(q.ph);if(D<1){q.gone=true;van.n++;beep([[520,.07],[660,.1]]);}}
  }
  function vanLeaves(){const v=van.v;if(!v)return;fixed.vasya.hidden=true;van.away=75;let b=null,bd=1e9;cars.edges.forEach(([a,c,w])=>{for(const [i,j] of [[a,c],[c,a]]){if(!cars.adj[i].some(q=>q[0]===j))continue;const A=cars.nodes[i],B=cars.nodes[j],k=dist((A[0]+B[0])/2,(A[1]+B[1])/2,v.x,v.z);if(B[0]<A[0]&&k<bd){bd=k;b=[i,j,w];}}});v.parked=false;v.route=b;v.cruise=8;v.honk=0;cars.traffic.push(v);honk(v);}

  // ---------- Hero ----------
  const hero=people.add(looks.hero(),0,0,0,0);people.hero=hero;hero.own=1;people.surface=E.surfaceY;
  const pack=Props.jetpack(),PACK=new THREE.Matrix4().makeTranslation(0,.12,-.2);pack.traverse(o=>o.frustumCulled=false);pack.visible=false;scene.add(pack);
  const spawn=IR?[SPAWN[0]+(Math.random()-.5)*4,SPAWN[1]+(Math.random()-.5)*4]:[P.ildika[0]+(Math.random()-.5)*2.4,P.ildika[1]+9.5+Math.random()*4],view={h:-.25,t:.12,d:4.4,dist:4.4,idle:9};
  const st={mode:'foot',v:new THREE.Vector3(),vy:0,ground:true,phase:0,car:null,power:0,roof:-1e9,roofT:0,frozen:false};
  function setBody(x,z,y){body.set(x,y??floorAt(x,z),z);st.vy=0;st.v.set(0,0,0);st.roof=-1e9;}
  if(S.pos&&!params.has('fresh')){setBody(...E.freeSpot(S.pos[0],S.pos[1]));view.h=S.pos[2]||0;}else setBody(...spawn);
  // Where one may arrive: not in a fountain or another ring of low walls, not in a car, and with room for the look from behind.
  const shut4=(x,z)=>{const y=groundAt(x,z)+.4;for(let a=0;a<12;a++){const c=Math.cos(a*.5236)*7,s=Math.sin(a*.5236)*7;if(E.wallHit(x,z,x+c,z+s,y,y)>=1)return false;}return true;},
    clear4=(x,z,h)=>{const y=groundAt(x,z)+1.5,X=x-Math.sin(h)*4.9,Z=z+Math.cos(h)*4.9;return E.wallHit(x,z,X,Z,y,y+.6)>=1&&E.surfaceAt(X,Z)!=='house';};
  function landing(x,z){let first=null;for(let d=0;d<40;d+=3)for(let a=0,n=d?Math.ceil(d*1.2):1;a<n;a++){const q=E.freeSpot(x+Math.cos(a/n*6.283)*d,z+Math.sin(a/n*6.283)*d);first??=q;if(shut4(q[0],q[1])||cars.list.some(v=>Math.abs(v.x-q[0])<9&&Math.abs(v.z-q[1])<9&&dist(v.x,v.z,q[0],q[1])<v.len*.5+.7))continue;
      for(let i=0;i<8;i++){const h=view.h+(i%2?1:-1)*Math.ceil(i/2)*.785;if(clear4(q[0],q[1],h)){view.h=wrap(h);hero.yaw=view.h;return q;}}}return first;}
  function teleport(x,z,y){if(homes.current)homes.leave(true);if(club.on)club.leave(true);if(E.room)exitShop();if(st.train){rails.off();st.train=0;view.d=4.4;}if(st.car)leave();setMode(y?'jet':'foot');const q=y?[x,z]:landing(x,z);setBody(q[0],q[1],y?groundAt(x,z)+y:undefined);E.moved();}

  // ---------- Input ----------
  let started=false,mapOpen=false,talk=null;const playing=()=>started&&!mapOpen&&!st.frozen&&!st.menu;
  const touch=!!window.__touch,stick={x:0,y:0};
  const lock=()=>{if(touch)return;try{canvas.requestPointerLock()?.catch?.(()=>{});}catch{}};
  addEventListener('mousemove',e=>{if(document.pointerLockElement!==canvas)return;view.h=wrap(view.h+e.movementX*.0023);view.t=clamp(view.t+e.movementY*.0019,-.9,1.25);view.idle=0;});
  canvas.addEventListener('click',()=>{if(talk)return next();if(started&&!mapOpen){if(document.pointerLockElement===canvas)strike();else lock();}});
  addEventListener('wheel',e=>{if(playing())view.d=clamp(view.d*(e.deltaY>0?1.12:.89),2.2,16);},{passive:true});
  addEventListener('blur',()=>keys.clear());addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('keydown',e=>{
    if(!started||/INPUT|SELECT/.test(e.target?.tagName||''))return;if(st.menu){if(['Escape','KeyO','KeyI'].includes(e.code)){if(net.shown)net.toggle(false);if(daily.shown)daily.toggle(false);if(admin.shown)admin.toggle(false);if(mail.shown)mail.close();if(!$('#chat').hidden)net.chatOpen(false);if(look.shown)look.toggle(false);}return;}if(!e.repeat&&!mapOpen&&!talk&&!club.game){if(e.code==='KeyI')return daily.toggle(true);if(e.code==='KeyP'&&admin.A.on)return admin.toggle(true);if(e.code==='KeyT'){e.preventDefault();return net.chatOpen(true);}}if(e.code==='KeyO'&&!mapOpen&&!talk&&!e.repeat)return net.toggle(true);if(['Space','ArrowUp','ArrowDown','Tab'].includes(e.code)||(e.ctrlKey&&['KeyS','KeyD','KeyE','KeyF','KeyH','KeyJ'].includes(e.code)))e.preventDefault();
    if(e.repeat)return; // holding a key must not toggle things over and over
    keys.add(e.code);audio();
    if(arms.dead)return;if(e.code==='KeyM')return toggleMap();
    if(mapOpen){if(['Escape','KeyM'].includes(e.code))toggleMap();else if(/^(Equal|NumpadAdd)$/.test(e.code))zoomMap(1.5);else if(/^(Minus|NumpadSubtract)$/.test(e.code))zoomMap(1/1.5);return;}
    if(talk){if(['KeyE','Space','Enter'].includes(e.code))next();return;}
    if(e.code==='KeyX')strike();else if(e.code==='KeyQ')arms.next();else if(/^Digit[0-5]$/.test(e.code))arms.select(+e.code[5]);else if(e.code==='KeyE')interact();else if(e.code==='KeyB'&&!e.repeat)serve();else if(e.code==='KeyN'){if(st.car||st.mode==='jet')radio?.step(e.shiftKey?-1:1);}else if(e.code==='KeyL'){if(st.car||st.mode==='jet')radio?.flip();}else if(e.code==='KeyJ')toggleJet();else if(e.code==='KeyH')honk();else if(e.code==='KeyV'&&!e.repeat)net.voice.toggle();else if(e.code==='KeyR'){if(!E.room)unstick();}
  });
  // Phone: left thumb on the stick, any other finger looks around.
  if(touch){
    const pad=$('#stick'),knob=pad.firstElementChild;let id=null,look=null,lx=0,ly=0;
    const move=e=>{if(e.pointerId!==id)return;const r=pad.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=1-(e.clientY-r.top)/r.height*2;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}knob.style.transform=`translate(${x*42}px,${-y*42}px)`;Object.assign(stick,l<.16?{x:0,y:0}:{x,y});};
    pad.addEventListener('pointerdown',e=>{id=e.pointerId;pad.setPointerCapture(id);move(e);audio();});pad.addEventListener('pointermove',move);
    const up=e=>{if(e.pointerId===id){id=null;stick.x=stick.y=0;knob.style.transform='';}};pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);
    canvas.addEventListener('pointerdown',e=>{if(look===null){look=e.pointerId;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(look);}});
    canvas.addEventListener('pointermove',e=>{if(e.pointerId!==look)return;view.h=wrap(view.h+(e.clientX-lx)*.006);view.t=clamp(view.t+(e.clientY-ly)*.0045,-.9,1.25);lx=e.clientX;ly=e.clientY;view.idle=0;});
    const end=e=>{if(e.pointerId===look)look=null;};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
    for(const b of document.querySelectorAll('#btns button')){const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');dispatchEvent(new KeyboardEvent('keydown',{code:k}));});for(const n of ['pointerup','pointercancel'])b.addEventListener(n,()=>{b.classList.remove('on');dispatchEvent(new KeyboardEvent('keyup',{code:k}));});}
    $('#mini').addEventListener('click',()=>toggleMap());addEventListener('contextmenu',e=>e.preventDefault());
  }
  $('#talk').addEventListener('click',()=>next());$('#prompt').addEventListener('click',()=>{if(playing()&&!talk)interact();});$('#prompt2').addEventListener('click',()=>{if(playing()&&!talk)serve();});
  const ax=(a,b,c,d)=>(keys.has(a)||keys.has(b)?1:0)-(keys.has(c)||keys.has(d)?1:0),fwd=()=>stick.y||ax('KeyW','ArrowUp','KeyS','ArrowDown'),side=()=>stick.x||ax('KeyD','ArrowRight','KeyA','ArrowLeft'),shift=()=>Math.hypot(stick.x,stick.y)>.93||keys.has('ShiftLeft')||keys.has('ShiftRight');
  function unstick(){const v=st.car;if(v){const q=E.freeSpot(v.x,v.z,s=>s==='road');v.x=q[0];v.z=q[1];v.v=0;cars.settle(v,true);cars.place(v);}else{const q=E.freeSpot(body.x,body.z);setMode('foot');setBody(q[0],q[1]);}toast(T.stuck);}

  // ---------- Sound: small synthesised noises ----------
  let AC=null,noise=null;
  const strike=()=>rockets?.mine()?rockets.fire():arms.attack();
  function audio(){
    if(AC?.state==='suspended')AC.resume();if(AC||params.has('mute'))return;try{AC=new AudioContext();}catch{return;}
    const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    FX.load(AC);const n=AC.createBufferSource();n.buffer=b;n.loop=true;const nf=AC.createBiquadFilter();nf.type='bandpass';nf.frequency.value=300;nf.Q.value=.6;const ng=AC.createGain();ng.gain.value=0;n.connect(nf).connect(ng).connect(AC.destination);n.start();noise={g:ng,f:nf};
  }
  function beep(list,type='triangle',vol=.09){if(!AC||vol<=0)return;let t=AC.currentTime;for(const [f,d] of list){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+d*1.5);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d*1.6);t+=d;}}
  function honk(at){const v=at||st.car;if(!v)return;if(!at&&v.T.bar)return law.siren(v);const d=dist(v.x,v.z,body.x,body.z),bell=v.type==='bike';if(d<60){const k=(at?.55:.75)*Math.pow(1-d/60,1.4);if(bell)FX.play('bell',k);else{v.voice??=[Math.floor(Math.random()*3),.9+Math.random()*.2];const big=v.type==='bus'||v.T.mass>1.95&&/ucato|tck/.test(v.type+v.T.kit);FX.play(big?'truck':['horn','horn2','horn3'][v.voice[0]],k,big?1:v.voice[1]);}}if(!at)for(const p of ped)if(dist(p.x,p.z,v.x,v.z)<14)p.flee=1.6;}
  cars.onHonk=honk;
  // The song of the start page fades out when play begins; in the car the radio takes over (radio.js).
  const song=window.__song;let radio=null;
  function music(dt){if(song&&!song.paused){song.volume=Math.max(0,song.volume-dt*.35);if(song.volume<.01||touch)song.pause();}radio?.update(dt,life.deck.near>.15||club.near>.3);}
  // Cars sound in autos.js; here the jet pack, birds of the town, a dog that barks now and then.
  const soundscape=streetSound(E);
  let jetS=null,birds=null,barkT=9;
  function engineSound(dt){
    if(!AC||!FX.ready)return;jetS??=FX.loop('jet');birds??=FX.loop('birds');const on=started&&E.running,jet=on&&st.mode==='jet';jetS?.set(jet?.16+st.power*.22:0,.75+st.power*.4,.1);
    birds?.set(!on||E.room?0:(st.car?.05:.2)*(1-.9*weather.rain.value),.97,.8);
    if((barkT-=dt)<0){barkT=9+Math.random()*22;const o=on&&!E.room&&life.dogs?.list.map(o=>[dist(o.x,o.z,body.x,body.z),o]).sort((a,b)=>a[0]-b[0])[0];if(o&&o[0]<32){const k=.5*(1-o[0]/36),r=1.25-o[1].size*.25;for(let i=0;i<1+Math.floor(Math.random()*3);i++)FX.play('dog',k,r,0,i*.48);}}
  }

  // ---------- HUD ----------
  const ui={money:$('#money b'),task:$('#task'),prompt:$('#prompt'),prompt2:$('#prompt2'),talk:$('#talk'),big:$('#big'),toast:$('#toast'),speed:$('#speed'),zone:$('#zone'),fps:$('#fps')},mg=$('#mini').getContext('2d');
  const taskTitle=ui.task.querySelector('b'),taskText=ui.task.querySelector('p'),taskTime=ui.task.querySelector('i'),taskDist=ui.task.querySelector('small');
  let toastT=0,bigT=0,shown=S.money,miniT=0;
  function toast(t,s=3.2){ui.toast.textContent=t;ui.toast.classList.add('on');toastT=s;}
  function big(a,b,cls=''){ui.big.className=cls+' on';ui.big.replaceChildren(Object.assign(document.createElement('b'),{textContent:a}),Object.assign(document.createElement('span'),{textContent:b}));bigT=4;}
  function pay(n){S.money=Math.max(0,S.money+n);save();if(FX.ready)FX.play(n>0?'cash':'coin',n>0?.4:.5);else beep(n>0?[[784,.08],[1046,.1],[1318,.18]]:[[330,.1],[247,.2]]);const e=document.createElement('em');e.textContent=(n>0?'+':'')+n;e.className=n>0?'plus':'minus';$('#money').append(e);setTimeout(()=>e.remove(),1500);}
  function say(lines,then){talk={lines,i:0,then};st.frozen=true;keys.clear();showLine();}
  function showLine(){const [who,t]=talk.lines[talk.i],mine=who===T.hero;ui.talk.hidden=false;ui.talk.querySelector('b').textContent=mine?T.hero:NPC[who][0];ui.talk.classList.toggle('me',mine);ui.talk.querySelector('p').textContent=t;beep([[mine?300:240,.05],[mine?340:290,.05]],'sine',.04);}
  function next(){if(!talk)return;if(++talk.i<talk.lines.length)return showLine();const f=talk.then;talk=null;ui.talk.hidden=true;st.frozen=false;keys.clear();f?.();}
  const bubbles=[];
  function bubble(p,text,t=3.6){const i=bubbles.findIndex(b=>b.p===p);if(i>=0){bubbles[i].el.remove();bubbles.splice(i,1);}if(bubbles.length>4)bubbles.shift().el.remove();const el=document.createElement('div');el.className='bubble';el.textContent=text;$('#bubbles').append(el);bubbles.push({p,el,t});}
  const v3=new THREE.Vector3();
  function hud(dt){
    if(shown!==S.money)shown+=Math.sign(S.money-shown)*Math.min(Math.abs(S.money-shown),Math.ceil(Math.abs(S.money-shown)*dt*6));ui.money.textContent=shown.toLocaleString('uk');
    if(toastT>0&&(toastT-=dt)<=0)ui.toast.classList.remove('on');if(bigT>0&&(bigT-=dt)<=0)ui.big.classList.remove('on');
    for(let i=bubbles.length-1;i>=0;i--){const b=bubbles[i];b.t-=dt;if(b.t<=0||b.p.gone||dist(b.p.x,b.p.z,body.x,body.z)>70){b.el.remove();bubbles.splice(i,1);continue;}
      v3.set(b.p.x,b.p.y+(b.p.sit?1.6:2.05)*(b.p.look.scale||1),b.p.z).project(camera);b.el.style.display=v3.z<1?'':'none';b.el.style.transform=`translate(${(v3.x*.5+.5)*innerWidth}px,${(-v3.y*.5+.5)*innerHeight}px) translate(-50%,-100%)`;}
    const v=st.car,jet=st.mode==='jet';ui.speed.hidden=!v&&!jet;if(v||jet){const [n,u,s]=v?[Math.abs(v.v)*3.6,'км/г',v.name+(v.T.air?` · ${T.air.high} ${Math.max(0,Math.round(v.y-groundAt(v.x,v.z)))} м`+(v.T.air==='plane'?` · ${T.air.thr} ${Math.round((v.thr||0)*100)}%`:''):'')+(v.dmg>2?` · ${T.auto.state} ${Math.round(100-v.dmg)}%`:'')]:[body.y-groundAt(body.x,body.z),'м','над варошом'];ui.speed.firstElementChild.textContent=Math.round(n);ui.speed.children[1].textContent=u;ui.speed.lastElementChild.textContent=s;}
    ui.fps.textContent=Math.round(E.perf.fps)+' fps'+(E.pendingNear(150)>3?' · варош ся вантажит…':'');
  }
  function minimap(){
    const R=92,s=st.mode==='jet'?.2:st.car?.32:.5,img=E.assets.mapImage,I=E.mapInfo,co=Math.cos(-view.h),si=Math.sin(-view.h);
    mg.setTransform(2,0,0,2,0,0);mg.clearRect(0,0,184,184);mg.save();mg.beginPath();mg.arc(R,R,88,0,7);mg.clip();mg.fillStyle='#c4cca9';mg.fillRect(0,0,184,184);
    mg.translate(R,R);mg.rotate(-view.h);for(const r of E.open)if(r!==E.home&&r.info){const p=r.mini??=Object.assign(new Image(),{src:E.mapOf(r)});if(p.complete&&p.naturalWidth)mg.drawImage(p,(r.info.x0+r.off[0]-body.x)*s,(r.info.z0+r.off[2]-body.z)*s,(r.info.x1-r.info.x0)*s,(r.info.z1-r.info.z0)*s);}
    mg.save();for(const b of E.home.own){mg.beginPath();for(const q of E.home.own)mg.rect((q[0]-E.home.at[0]-body.x)*s,(q[1]-E.home.at[2]-body.z)*s,(q[2]-q[0])*s,(q[3]-q[1])*s);}if(E.home.own.length)mg.clip();mg.drawImage(img,(I.x0-body.x)*s,(I.z0-body.z)*s,(I.x1-I.x0)*s,(I.z1-I.z0)*s);mg.restore();mg.restore();
    const dot=(x,z,c,r,edge,t)=>{const dx=(x-body.x)*s,dz=(z-body.z)*s;let X=dx*co-dz*si,Y=dx*si+dz*co;const l=Math.hypot(X,Y);if(l>82){if(!edge)return;X*=82/l;Y*=82/l;}mg.fillStyle=c;mg.strokeStyle='#2a1a14';mg.lineWidth=1.4;mg.beginPath();mg.arc(R+X,R+Y,r,0,7);mg.fill();mg.stroke();if(t){mg.fillStyle='#2a1a14';mg.font='700 10px system-ui';mg.textAlign='center';mg.fillText(t,R+X,R+Y+3.5);}};
    for(const h of Object.values(S.homes))if(h.x!==undefined)dot(h.x,h.z,'#7fbf5a',5);for(const [x,z] of net.dots())dot(x,z,'#3aa0ff',6,true);if(net.N.goal)dot(net.N.goal[0],net.N.goal[1],'#3aa0ff',7,true);
    dot(...P.ildika,'#7fd0dc',4);dot(...P.mishko,'#b98a45',4);if(!IR)dot(-95,-50,'#ff2f7a',5);{const d=!quest&&daily.goal();if(d)dot(d[0],d[1],'#7cf0a4',6,true);for(const s of daily.stalls)dot(s.x,s.z,'#8a2f5a',4);}
    for(const q of law.dots())dot(...q);{const f=FIELD[TOWN||'v'];if(f&&!st.car?.T.air)dot(f[0],f[1],'#ffffff',7,true,'✈');}if(!quest)for(const id of ORDER)if(open(id)){const p=fixed[Q[id].giver];dot(p.x,p.z,'#ffd23f',7,true,'!');}const g=goal();if(g)dot(g[0],g[1],'#e23b2e',7,true);
    const ny=R-co*80;mg.fillStyle='#8f1d22';mg.beginPath();mg.arc(R+Math.sin(-view.h)*80,ny,8,0,7);mg.fill();mg.fillStyle='#fff';mg.font='700 10px system-ui';mg.textAlign='center';mg.fillText('П',R+Math.sin(-view.h)*80,ny+3.6);
    mg.save();mg.translate(R,R);mg.rotate((st.car?st.car.h:hero.yaw)-view.h);mg.fillStyle='#fff';mg.strokeStyle='#8f1d22';mg.lineWidth=2;mg.beginPath();mg.moveTo(0,-8);mg.lineTo(6,7);mg.lineTo(0,3.5);mg.lineTo(-6,7);mg.closePath();mg.fill();mg.stroke();mg.restore();
  }
  // Full map: click to travel.
  // One map of the whole world: every region's picture lies where its land lies, cut along the seams.
  const mapBox=$('#map'),mapIn=$('#mapin'),pins=$('#pins'),[WX0,WZ0,WX1,WZ1]=BOX;
  if(!mapIn.querySelector('.land')){const pc=(v,a,b)=>(v-a)/(b-a)*100+'%';mapIn.style.aspectRatio=`${WX1-WX0} / ${WZ1-WZ0}`;
    for(const r of REGIONS)for(const b of r.own){const d=document.createElement('div'),i=document.createElement('img'),k=(9600)/(b[2]-b[0]);d.className='land';Object.assign(d.style,{left:pc(b[0],WX0,WX1),top:pc(b[1],WZ0,WZ1),width:(b[2]-b[0])/(WX1-WX0)*100+'%',height:(b[3]-b[1])/(WZ1-WZ0)*100+'%'});
      i.alt='';i.loading='lazy';i.src=E.mapOf(r);Object.assign(i.style,{width:k*100+'%',left:(r.at[0]-4000-b[0])/(b[2]-b[0])*100+'%',top:(r.at[2]-5600-b[1])/(b[3]-b[1])*100+'%'});d.append(i);pins.before(d);}}
  function toggleMap(){
    mapOpen=!mapOpen;mapBox.hidden=!mapOpen;keys.clear();if(!mapOpen)return;try{document.exitPointerLock();}catch{}pins.replaceChildren();const [hx,,hz]=E.home.at;
    const add=(x,z,c,t,tip='')=>{const e=document.createElement('span');e.className=c;e.textContent=t;e.title=tip;e.style.left=(x+hx-WX0)/(WX1-WX0)*100+'%';e.style.top=(z+hz-WZ0)/(WZ1-WZ0)*100+'%';pins.append(e);return e;};
    if(IR){for(const [k,x,z] of PL)add(x,z,'pl',T.area[k]);add(malyi.x,malyi.z,'pl',T.area.malyi);add(velykyi.x,velykyi.z,'pl',T.area.velykyi);add(...P.mishko,'pl',T.area.mishko);add(...P.rail,'pl',T.area.rail);add(P.bus.x,P.bus.z,'pl',T.area.bus);add(...P.poli,'pl',T.area.poli);add(...daily.lot,'pl',T.area.auto);{const q=rails.trainAt();add(q.x,q.z,'pl friend',T.rails.pin);}for(const q of GRAND)add(q[0],q[1],'pl friend',T.area.market);for(const [x,z,n] of poshta.pins)add(x,z,'pl',T.area.poshta+n);for(const q of autos.SERVICES)add(q.bx,q.bz,'pl friend',q.name);for(const q of daily.stalls)add(q.x,q.z+14,'pl friend',T.eco.stallSign);for(const h of Object.values(S.homes))if(h.x!==undefined)add(h.x,h.z,'home','⌂',h.name);for(const [x,z,n] of net.dots())add(x,z,'pl friend',n);if(life.pitch)add(life.pitch.x,life.pitch.z,'pl',T.area.pitch);}else{
    add(...P.ildika,'pl',T.area.ildika);add(...P.mishko,'pl',T.area.mishko);add(malyi.x,malyi.z,'pl',T.area.malyi);add(velykyi.x,velykyi.z,'pl',T.area.velykyi);add(rails.x,rails.z,'pl',T.area.rails);{const q=rails.trainAt();add(q.x,q.z,'pl friend',T.rails.pin);}add(P.bus.x,P.bus.z,'pl',T.area.bus);add(-106,-128,'pl',T.area.atb);for(const q of GRAND)add(q[0],q[1],'pl',q[3]?T.area[q[3]]:T.area.grand);add(...DOORS.tysiacha.slice(0,2),'pl',T.area.tysiacha);add(KIOSKS[0].x,KIOSKS[0].z,'pl',T.area.romka);for(const [x,z,n] of poshta.pins)add(x,z,'pl',T.area.poshta+n);for(const s of autos.SERVICES)add(s.bx,s.bz,'pl friend',s.name);add(133,-231,'pl',T.area.synagogue);add(732,138,'pl',T.area.palace);add(427,12,'pl',T.area.khmel);add(store.x,store.z,'pl',T.area.tsum);add(...P.rail,'pl',T.area.rail);add(168,-42,'pl',T.area.square);add(128,-106,'pl',T.area.culture);add(-95,-50,'pl jj',T.area.jj);add(...daily.lot,'pl',T.area.auto);add(207,-1404,'pl',T.area.salve);add(200,-1460,'pl',T.area.shef);for(const s of daily.stalls)add(s.x,s.z+14,'pl friend',T.eco.stallSign);if(P.castle)add(P.castle.x,P.castle.z,'pl',T.area.kankiv);if(life.pitch)add(life.pitch.x,life.pitch.z,'pl',T.area.pitch);for(const h of Object.values(S.homes))if(h.x!==undefined)add(h.x,h.z,'home','⌂',h.name);for(const [x,z,n] of net.dots())add(x,z,'pl friend',n);add(...P.poli,'pl',T.area.poli);}
    for(const [x,z,n] of law.pins())add(x,z,'pl friend',n);{const f=FIELD[TOWN||'v'];if(f)add(f[0],f[1],'pl friend','Літак и вертоліт');}
    if(!quest)for(const id of ORDER)if(open(id)){const p=fixed[Q[id].giver];add(p.x,p.z,'q','!',Q[id].title);}const g=goal();if(g)add(g[0],g[1],'g','●');
    for(const [id,x,z,n] of [['v',0,0,'Виноградів'],['p',0,0,'Підвиноградів'],['k',0,0,'Велика Копаня'],['i',0,0,'Іршава'],['h',3532,500,'Хуст']]){const r=REGIONS.find(r=>r.id===id);if(r)add(r.at[0]+x-hx,r.at[2]+z-hz,'town',n);}
    if(!mapW)zoomMap(touch?1.3:1);
    const m=add(body.x,body.z,'me','▲');m.style.transform=`translate(-50%,-50%) rotate(${view.h}rad)`;m.scrollIntoView({block:'center',inline:'center'});
  }
  // Nearer and farther: the wheel, two fingers, the buttons or + and −; the place under the pointer stays where it is.
  const mapS=$('#mapscroll'),least=()=>Math.min(mapS.clientWidth,mapS.clientHeight*(WX1-WX0)/(WZ1-WZ0)),most=touch?11000:16000;let mapW=0,held=null,pinch=null;
  function zoomMap(k,cx,cy){const r=mapS.getBoundingClientRect(),a=mapIn.getBoundingClientRect(),w=clamp((mapW||4400)*k,least(),most);cx??=r.left+r.width/2;cy??=r.top+r.height/2;const u=(cx-a.left)/a.width,v=(cy-a.top)/a.height;mapW=w;mapIn.style.width=w+'px';mapIn.classList.toggle('far',w<3000);mapIn.classList.toggle('whole',w<1700);
    const b=mapIn.getBoundingClientRect();mapS.scrollLeft+=b.left+u*b.width-cx;mapS.scrollTop+=b.top+v*b.height-cy;}
  $('#mapplus').onclick=()=>zoomMap(1.5);$('#mapminus').onclick=()=>zoomMap(1/1.5);
  mapS.addEventListener('wheel',e=>{e.preventDefault();zoomMap(Math.exp(-clamp(e.deltaY*(e.deltaMode?30:1),-240,240)*.0016),e.clientX,e.clientY);},{passive:false});
  mapS.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&!e.button)held={x:e.clientX,y:e.clientY,l:mapS.scrollLeft,t:mapS.scrollTop,far:0};});
  addEventListener('pointermove',e=>{if(!held||!mapOpen||e.pointerType!=='mouse')return;const x=e.clientX-held.x,y=e.clientY-held.y;held.far=Math.max(held.far,Math.hypot(x,y));if(held.far>6){mapS.classList.add('drag');mapS.scrollLeft=held.l-x;mapS.scrollTop=held.t-y;}});
  let dragged=0;addEventListener('pointerup',()=>{if(held?.far>6)dragged=performance.now();held=null;mapS.classList.remove('drag');});
  const two=e=>{const [a,b]=e.touches;return [Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2];};
  mapS.addEventListener('touchstart',e=>{if(e.touches.length===2){pinch=two(e);e.preventDefault();}},{passive:false});
  mapS.addEventListener('touchmove',e=>{if(!pinch||e.touches.length!==2)return;e.preventDefault();const q=two(e);mapS.scrollLeft-=q[1]-pinch[1];mapS.scrollTop-=q[2]-pinch[2];zoomMap(q[0]/Math.max(20,pinch[0]),q[1],q[2]);pinch=q;},{passive:false});
  mapS.addEventListener('touchend',e=>{if(pinch&&e.touches.length<2){pinch=null;dragged=performance.now();}});
  mapIn.addEventListener('click',e=>{if(performance.now()-dragged<350)return;const r=mapIn.getBoundingClientRect(),X=WX0+(e.clientX-r.left)/r.width*(WX1-WX0),Z=WZ0+(e.clientY-r.top)/r.height*(WZ1-WZ0);if(!ownerOf(X,Z))return;toggleMap();goWorld(X,Z);});
  // To any point of the world: inside this town a hop, further away the other town wakes up first.
  function goWorld(X,Z,more){if(E.moving)return;if(townAt(X,Z)===E.home)return teleport(X-E.home.at[0],Z-E.home.at[2]);if(homes.current||club.on||E.room||st.train||st.ride)return toast(T.eco.outside);if(st.car)leave();$('#fade').classList.add('on');toast(T.travel.road,20);E.jump(X,Z,more);}
  $('#mapclose').onclick=()=>toggleMap();for(const to of ALL){const here=to===(TOWN||'vynohradiv'),b=document.createElement('button'),short=T.travel.map[to].replace(/^Їхати [ву] /,'').replace('Іршаву','Іршава').replace('Копаню','Копаня');b.type='button';b.textContent=here?'● '+short:touch?short:T.travel.map[to];if(here)b.className='here';b.onclick=()=>{if(here)return pins.querySelector('.me')?.scrollIntoView({block:'center',inline:'center'});toggleMap();travel(to,true);};$('#maptown').append(b,' ');}

  // ---------- Getting in, out and up ----------
  // The other players fly with a jet pack too.
  const packs=new Map();function flyers(){for(const p of people.list)if(p.jet&&p!==hero&&!packs.has(p)){const g=Props.jetpack(pack);scene.add(g);packs.set(p,g);}
    for(const [p,g] of packs){const on=p.jet&&people.list.includes(p);if(!on){scene.remove(g);g.userData.mat.dispose();packs.delete(p);continue;}if(!(g.visible=p.seen===t&&!!p.torso))continue;g.matrix.copy(p.torso).multiply(PACK);g.matrixWorldNeedsUpdate=true;const u=g.userData;u.mat.uniforms.p.value=p.push;u.mat.uniforms.t.value=t;for(const f of u.flames)f.scale.set(1,.25+p.push*.75,1);}}
  function setMode(m){st.mode=m;pack.visible=m==='jet';hero.noShadow=m==='car';}
  function toggleJet(){if(st.car||E.room||st.train)return;const on=st.mode!=='jet';if(on){setMode('jet');st.v.y=5;st.ground=false;toast(touch?'Ранець гурчит! Тисни «Вгору» і «Вниз».':T.jetOn);}else{setMode('foot');st.vy=st.v.y;}beep([[180,.1],[on?320:120,.2]],'sawtooth',.05);}
  // Dear cars and aircraft are locked: pay to have one opened, or buy it for good.
  const fee=v=>Math.max(80,Math.round(v.T.price*.02/10)*10),shut=v=>v.T.dear&&!v.mine&&!v.open&&!free4;let free4=false;
  const poor4=()=>{toast(pick(T.lock.poor),5);beep([[220,.12],[165,.2]],'square',.05);};
  function unlock(v){const c=fee(v);if(S.money<c)return poor4();pay(-c);v.open=true;beep([[1200,.06],[1500,.09]],'sine',.06);toast(T.lock.opened,4);enter(v);}
  function own(v){const c=v.T.price;if(S.money<c)return poor4();pay(-c);daily.X.cars[v.type]=v.color.getHex()||1;daily.adopt(v);v.open=true;daily.xp(c/20);big(T.eco.bought,v.name,'win');save();}
  function dearNear(){if(st.car||st.mode!=='foot'||E.room)return null;const v=cars.near(body.x,body.z,1.7);return v&&v.T.price&&!v.T.only&&!v.T.sign&&!v.net&&!v.sale&&!v.mine&&!cars.traffic.includes(v)&&v.type!=='bus'&&!(daily.X.cars[v.type])?v:null;}
  function enter(v){
    if(v.net||v.sale||v.duty===2||v.duty&&!duty)return;if(v.T.only&&!admin?.A.on&&!E.entry&&!v.all4)return toast(T.air.only,4);if(v.T.air){v.perch=undefined;toast(touch?T.air.howTouch[v.T.air]:T.air.how[v.T.air],9);}
    if(cars.traffic.includes(v)){ // the driver gets out and tells you what he thinks
      cars.release(v);const x=v.x-Math.cos(v.h)*(v.wid/2+.8),z=v.z-Math.sin(v.h)*(v.wid/2+.8),g=cars.randomEdge(x,z,0,60),p=spawnPed(Math.random()<.5?'man':'woman',x,z,g&&{a:g[0],b:g[1],w:g[2],side:1});p.angry=5;bubble(p,pick(T.carjack),4.8);law.crime('jack');}
    net.takeCar(v);v.parked=true;v.moved=true;st.car=v;setMode(v.type==='bike'||v.T.ride?'bike':'car');view.d=v.cam;view.idle=9;E.shadowsChanged();if(v.type==='bike')beep([[140,.06],[90,.1]],'square',.05);else autos.start(v);
  }
  function leave(){
    const v=st.car;if(!v)return;st.car=null;if(v.T.air&&!st.ride){v.v=0;const h=v.perch;autos.door();cars.settle(v,true);cars.place(v);net.putCar(v,!!v.T.only&&!!admin?.A.on);const x=v.x-Math.cos(v.h)*2.2,z=v.z-Math.sin(v.h)*2.2;setMode('foot');if(h!==undefined)setBody(x,z,h+.15);else{const q=E.freeSpot(x,z);setBody(q[0],q[1]);}view.d=4.4;hero.yaw=v.h;E.shadowsChanged();return;}if(st.ride){st.ride=null;const q=E.freeSpot(v.x+Math.cos(v.h)*2,v.z+Math.sin(v.h)*2);setBody(q[0],q[1]);setMode('foot');view.d=4.4;return;}v.v=v.s=v.w=0;v.roll=v.dive=0;autos.door();cars.settle(v,true);cars.place(v);if(v!==van.v)net.putCar(v);let q=null;
    for(const s of [-1,1]){const x=v.x+Math.cos(v.h)*s*(v.wid/2+.6),z=v.z+Math.sin(v.h)*s*(v.wid/2+.6);if(E.wallHit(v.x,v.z,x,z,v.y+.7,v.y+.7)>=1&&E.surfaceAt(x,z)!=='house'){q=[x,z];break;}}
    q??=E.freeSpot(v.x,v.z);setBody(q[0],q[1]);setMode('foot');view.d=4.4;hero.yaw=v.h;E.shadowsChanged();
  }

  // ---------- Townspeople ----------
  const walkerCount=E.tiny?6:params.has('lite')?10:24;let pedT=0;
  function spawnPed(kind,x,z,edge){const p=people.add(looks[kind](Math.random),x,groundAt(x,z)-.12,z,Math.random()*6);Object.assign(p,{kind,name:T.names[kind],ped:true,edge,speed:{granny:.95,grandpa:.9,man:1.45,woman:1.35,kid:1.9,romni:1.3,rom:1.4,romKid:1.9}[kind]*(.9+Math.random()*.25),ph:Math.random()*6});if((kind==='granny'?.6:kind==='woman'?.35:0)>Math.random())p.look.basket=0xa07845;ped.push(p);return p;}
  const turn=(p,yaw,k)=>{p.yaw=wrap(p.yaw+wrap(yaw-p.yaw)*Math.min(1,k));};
  function walkers(dt,t){
    pedT+=dt;if(pedT>.12&&ped.length<walkerCount){pedT=0;const g=cars.randomEdge(body.x,body.z,ped.length<8?8:35,95);
      if(g){const [a,b,w]=g,A=cars.nodes[a],B=cars.nodes[b],u=Math.random(),side=Math.random()<.5?1:-1,L=dist(...A,...B)||1,x=A[0]+(B[0]-A[0])*u-(B[1]-A[1])/L*side*(w/2+1.1),z=A[1]+(B[1]-A[1])*u+(B[0]-A[0])/L*side*(w/2+1.1);
        if(E.surfaceAt(x,z)!=='house')spawnPed(pick(['granny','granny','man','man','woman','woman','grandpa','kid','romni','rom']),x,z,{a,b,w,side});}}
    const v=st.car,vs=v?Math.abs(v.v):0,rings=v?cars.circles(v):[];
    for(let i=ped.length-1;i>=0;i--){
      const p=ped[i],d=dist(p.x,p.z,body.x,body.z);if(p.toVan&&!p.gone&&d<125)continue;if(d>125||p.gone){p.gone=true;people.remove(p);ped.splice(i,1);continue;}
      if(p.fall>0){p.fall-=dt;p.pose=POSE.fallen(p.fall);if(p.fall<=0)p.angry=2.5;continue;}
      if(p.foe>0&&arms.foe(p,dt,t,turn))continue;
      if(vs>3&&rings.some(([x,z])=>dist(x,z,p.x,p.z)<v.wid/2+.35)){ // knocked over: sits up, complains, sends the bill
        p.fall=2.4;p.x+=Math.sin(v.h)*1.1;p.z-=Math.cos(v.h)*1.1;p.taxi=0;bubble(p,pick(T.hit),4.5);v.v*=.6;FX.play('bump',.6,.7);if(v.type!=='bike')law.crime('hit');continue;}
      if(p.angry>0){p.angry-=dt;p.pose=POSE.shout(t);turn(p,face(p.x,p.z,body.x,body.z),dt*8);continue;}
      if(p.taxi){p.pose=d<45?POSE.wave(t):POSE.idle(t,p.seed);turn(p,face(p.x,p.z,body.x,body.z),dt*6);continue;}
      if(p.chat>0){p.chat-=dt;p.pose=POSE.idle(t,p.seed);turn(p,face(p.x,p.z,body.x,body.z),dt*6);continue;}
      const e=p.edge;if(!e){p.pose=POSE.idle(t,p.seed);continue;}
      const A=cars.nodes[e.a],B=cars.nodes[e.b],L=dist(...A,...B)||1,dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L,s=(p.x-A[0])*dx+(p.z-A[1])*dz,off=(e.w/2+1.1)*e.side,at=Math.min(L,s+2.5),tx=A[0]+dx*at-dz*off,tz=A[1]+dz*at+dx*off;
      if(s>L-.6){const n=cars.adj[e.b].filter(q=>q[0]!==e.a);if(n.length){const q=pick(n);p.edge={a:e.b,b:q[0],w:q[1],side:e.side};}else p.edge={a:e.b,b:e.a,w:e.w,side:-e.side};continue;}
      if(vs>6&&d<12&&!(p.flee>0)){const f=(p.x-v.x)*Math.sin(v.h)-(p.z-v.z)*Math.cos(v.h);if(f>0&&Math.abs((p.x-v.x)*Math.cos(v.h)+(p.z-v.z)*Math.sin(v.h))<2)p.flee=1;}
      let sp=p.speed;if(p.flee>0){p.flee-=dt;sp*=2.6;}
      turn(p,face(p.x,p.z,tx,tz),dt*4);const ox=p.x,oz=p.z;p.x+=Math.sin(p.yaw)*sp*dt;p.z-=Math.cos(p.yaw)*sp*dt;p.y=groundAt(p.x,p.z);
      if(d<45&&E.collide(p,.28)>0){p.block=(p.block||0)+dt;if(p.block>1.2){p.block=0;p.edge={a:e.b,b:e.a,w:e.w,side:-e.side};}}else p.block=Math.max(0,(p.block||0)-dt*.5);
      p.y=groundAt(p.x,p.z)-.12;p.ph+=dist(p.x,p.z,ox,oz)*(sp>2.6?3:p.kind==='kid'?6:4.8)/(p.look.scale||1);p.pose=sp>2.6?POSE.run(p.ph):p.kind==='granny'||p.kind==='grandpa'?POSE.stroll(p.ph):POSE.walk(p.ph);
      if(d<1.1&&st.mode==='foot'&&!(p.hush>t)){p.hush=t+8;p.chat=1;bubble(p,pick(T.bump),2.2);}
    }
    for(const p of people.list){
      if(p.ped||p===hero||p.hidden||p.own)continue;if(p.inShop||p.talks!==undefined){p.pose=p.cashier||p.talks?POSE.talk(t,p.seed):POSE.idle(t,p.seed);continue;}const d=dist(p.x,p.z,body.x,body.z);if(d>140)continue;
      p.pose=p.low?POSE.sit(t,p.seed):p.sell?POSE.sell(t,p.seed):p.key&&!quest&&d<25&&d>4&&ORDER.some(id=>Q[id].giver===p.key&&open(id))?POSE.wave(t):POSE.idle(t,p.seed);
      if(!p.sell&&!p.sit&&p.key&&d<7)turn(p,face(p.x,p.z,body.x,body.z),dt*4);
      if(p.sell&&d<9&&!talk&&!(p.cry>t)){p.cry=t+7+Math.random()*16;if(Math.random()<.35)bubble(p,pick(p.milk?T.milk:T.sellers));}
    }
  }

  // ---------- Quests ----------
  let quest=null,duty=false;const open=id=>!S.done[id]&&(id==='kavyl'||!!S.done.kavyl);
  const goal=()=>quest&&(quest.taxi?quest.to:SCRIPT[quest.id].goal(quest.step));
  function item(mesh,x,z,o={}){mesh.position.set(x,o.y??groundAt(x,z)-.12,z);scene.add(mesh);const it={mesh,x,z,...o};quest.items.push(it);return it;}
  function begin(id,step=0){clear();quest={id,step,q:Q[id],items:[],n:0,time:0};SCRIPT[id].enter?.[step]?.();task();}
  function clear(){for(const i of quest?.items||[])scene.remove(i.mesh);if(quest)quest.items=[];}
  function advance(){clear();quest.step++;quest.n=0;quest.time=0;SCRIPT[quest.id].enter?.[quest.step]?.();beep([[523,.08],[659,.12]]);task();}
  function finish(){const {id,q}=quest,m=Math.round(q.reward*daily.tongue());clear();quest=null;S.done[id]=1;pay(m);daily.xp(m/3);big(T.done,`${q.title}  +${m} ${T.money}`,'win');task();mail.first();}
  function fail(){const id=quest.id;SCRIPT[id].reset?.();clear();quest=null;big(T.failed,Q[id].title,'lose');beep([[300,.15],[220,.3]],'sawtooth',.05);task();}
  function task(){ui.task.hidden=!quest;if(!quest)return;taskTitle.textContent=quest.q.title;const n=!quest.taxi&&quest.step===0&&quest.q.n;taskText.textContent=quest.q.s[quest.step]+(n?` · ${quest.n} / ${n}`:'');}
  const G=k=>[fixed[k].x,fixed[k].z],hand=(k,lines,f)=>({npc:k,run:()=>say(lines,f)}),spend=n=>pay(-Math.min(n,S.money));
  function collect(r,on){for(let i=quest.items.length-1;i>=0;i--){const o=quest.items[i];if(dist(o.x,o.z,body.x,body.z)<r&&body.y-groundAt(o.x,o.z)<3){scene.remove(o.mesh);quest.items.splice(i,1);quest.n++;beep([[660+quest.n*30,.06],[990,.09]]);on?.(o);task();}}}
  function nearest(){let b=null,d=1e9;for(const o of quest.items){const k=dist(o.x,o.z,body.x,body.z);if(k<d){d=k;b=o;}}return b&&[b.x,b.z];}
  const turnPress=()=>{mishko.goal=(mishko.goal||0)+Math.PI/5;beep([[95,.09],[70,.08]],'sawtooth',.05);};
  // Each quest: goal(step) = where the beacon stands, act(step) = what E does there, tick(step) = things to check each frame.
  const SCRIPT={
    kavyl:{goal:s=>G(['eva','marka','mitso'][s]),act:s=>[hand('eva',Q.kavyl.eva,()=>{drink();advance();}),hand('marka',Q.kavyl.marka,()=>{spend(Q.kavyl.price);advance();}),hand('mitso',Q.kavyl.out,finish)][s]},
    vasya:{enter:[()=>{for(let i=0;i<Q.vasya.n+3;i++){const q=IR?E.freeSpot(VAN[0]-16+i*4.4,VAN[1]+(i%3===0?-14:i%3===1?12:-8),offRoad):E.freeSpot(-122+i*4.4,i%3===0?-108:i%3===1?-89:-100,offRoad),p=spawnPed(['granny','man','romni','woman','grandpa','kid','granny','woman','man'][i],...q);p.fare=1;quest.fares=(quest.fares||[]).concat(p);}}],
      goal:s=>{if(s)return G('vasya');let b=null,d=1e9;for(const p of quest.fares||[]){if(p.toVan||p.gone)continue;const k=dist(p.x,p.z,body.x,body.z);if(k<d){d=k;b=p;}}return b?[b.x,b.z]:G('vasya');},
      act:s=>s&&hand('vasya',Q.vasya.out,()=>{finish();vanLeaves();}),reset(){for(const p of quest.fares||[])p.gone=true;},tick(s){if(s)return;const n=quest.fares.filter(p=>p.toVan&&p.gone).length;if(n!==quest.n){quest.n=n;task();}if(n>=Q.vasya.n){for(const p of quest.fares)if(!p.toVan)p.fare=0;advance();}
        if(!quest.fares.some(p=>!p.gone&&!p.toVan)&&!quest.fares.some(p=>p.toVan&&!p.gone)&&n<Q.vasya.n){const q=E.freeSpot(...(IR?[VAN[0]+8,VAN[1]-12]:[-110,-98]),offRoad),p=spawnPed('man',...q);p.fare=1;quest.fares.push(p);}}},
    press:{goal:s=>s?G('yosyp'):P.mishko,act:s=>s?hand('yosyp',Q.press.out,finish):{at:P.mishko,r:4,label:T.use.press,run:()=>{turnPress();quest.n++;task();if(quest.n>=Q.press.n)advance();}}},
    flower:{goal:s=>[G('kosyts'),P.ildika,G('ivanko')][s],act:s=>[hand('kosyts',Q.flower.kosyts,()=>{spend(Q.flower.price);advance();}),
      {at:P.ildika,r:4.8,label:T.use.flower,run:()=>say(Q.flower.put,()=>{const a=Math.atan2(body.x-P.ildika[0],body.z-P.ildika[1]),f=new THREE.Mesh(new THREE.SphereGeometry(.08,10,8).scale(1,.7,1),new THREE.MeshStandardMaterial({color:0xd9345a}));f.position.set(P.ildika[0]+Math.sin(a)*2.85,groundAt(...P.ildika)+(IR?LOC.wreath:.92),P.ildika[1]+Math.cos(a)*2.85);scene.add(f);advance();})},hand('ivanko',Q.flower.out,finish)][s]},
    cock:{enter:[()=>{const q=E.freeSpot(velykyi.x+velykyi.nx*13,velykyi.z+velykyi.nz*13);item(Props.rooster(),...q,{h:0,home:q,tired:0});}],goal:s=>s?G('fitsa'):nearest(),act:s=>s&&hand('fitsa',Q.cock.out,finish),
      tick(s,dt,t){const c=quest.items[0];if(s||!c)return;const d=dist(c.x,c.z,body.x,body.z);let sp=0;
        if(d<8){const far=dist(c.x,c.z,...c.home)>28,to=far?face(c.x,c.z,...c.home):face(body.x,body.z,c.x,c.z);c.h=wrap(c.h+wrap(to+Math.sin(t*3.1)*.9-c.h)*Math.min(1,dt*9));c.tired+=dt;sp=Math.max(2.6,7.6-c.tired*.33);}else c.tired=Math.max(0,c.tired-dt*.4);
        const q={x:c.x+Math.sin(c.h)*sp*dt,y:groundAt(c.x,c.z),z:c.z-Math.cos(c.h)*sp*dt};E.collide(q,.25);c.x=q.x;c.z=q.z;c.mesh.position.set(c.x,groundAt(c.x,c.z)-.12+(sp?Math.abs(Math.sin(t*19))*.09:0),c.z);c.mesh.rotation.y=Math.PI-c.h;
        if(d<1.15&&st.mode==='foot'){beep([[900,.07],[1200,.07],[800,.16]],'sawtooth',.05);advance();}}},
    lekvar:{enter:[()=>{let last=G('yulka');for(let i=0;i<Q.lekvar.n;i++){let g=null;for(let k=0;k<40&&!g;k++){const e=cars.randomEdge(...last,90,230);if(!e)break;const A=cars.nodes[e[0]],q=E.freeSpot(A[0]+4,A[1]+4,offRoad);if(quest.items.every(o=>dist(o.x,o.z,...q)>70))g=q;}
        g??=E.freeSpot(last[0]+80,last[1]);const b=Props.beacon();b.userData.far.visible=false;item(b,...g);last=g;}}],
      limit:s=>s?0:Q.lekvar.limit,goal:s=>s?G('yulka'):nearest(),act:s=>s&&hand('yulka',Q.lekvar.out,finish),tick(s){if(s)return;if(st.mode==='bike')collect(3.2,()=>toast('«'+pick(Q.lekvar.drop)+'»'));if(quest.n>=Q.lekvar.n)advance();}},
    grape:{enter:[()=>{const v=P.poliPoly,xs=v.map(p=>p[0]),zs=v.map(p=>p[1]),x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,d=Math.max(...zs)-z0;
        for(const [near,gap] of [[90,6],[200,3],[1e9,1]])for(let i=0;i<3000&&quest.items.length<Q.grape.n+4;i++){const x=x0+Math.random()*w,z=z0+Math.random()*d;if(inside(x,z,v)&&dist(x,z,...P.poliAt)<near&&quest.items.every(o=>dist(o.x,o.z,x,z)>gap))item(Props.bunch(),x,z,{spin:quest.items.length+1});}}],
      goal:s=>s?G('poli'):nearest(),act:s=>s&&hand('poli',Q.grape.out,finish),tick(s){if(s)return;collect(1.7);if(quest.n>=Q.grape.n)advance();}},
    train:{goal:s=>s?P.rail:G('hafa'),limit:s=>s?Q.train.limit:0,reset(){fixed.hafa.hidden=false;},
      tick(s){const v=st.car,p=fixed.hafa;if(!v||v.type==='bike'||Math.abs(v.v)>2)return;if(!s&&dist(v.x,v.z,p.x,p.z)<13){p.hidden=true;advance();}
        else if(s&&dist(v.x,v.z,...P.rail)<18){const q=E.freeSpot(P.rail[0]+2,P.rail[1]+3);Object.assign(p,{hidden:false,x:q[0],z:q[1],y:groundAt(...q)-.12});say(Q.train.out,()=>{finish();setTimeout(()=>Object.assign(p,{x:p.home[0],z:p.home[1],y:groundAt(...p.home)-.12}),25000);});}}},
    bags:{enter:[()=>{const b=bays[2];[[b.x+b.nx*2.8,b.z+b.nz*2.8],P.bag?E.freeSpot(...P.bag,offRoad):P.rail,[P.ildika[0]-4.6,P.ildika[1]-2]].forEach((q,i)=>item(Props.suitcase([0x8a5530,0x3f5a78,0x6b2f3a][i]),...q));}],
      goal:s=>s?G('marhita'):nearest(),act:s=>s&&hand('marhita',Q.bags.out,finish),tick(s){if(s)return;if(!st.car)collect(1.7);if(quest.n>=Q.bags.n)advance();}},
    jet:{enter:[()=>{for(let i=0;i<Q.jet.n;i++){const u=i/(Q.jet.n-1),x=560+u*1500+Math.sin(u*5)*140,z=-120+Math.sin(u*6.3)*330,y=groundAt(x,z)+26+Math.sin(u*9)*9,h=Props.hoop();h.rotation.y=Math.PI/2-Math.atan2(Math.cos(u*6.3)*2079,1500+Math.cos(u*5)*700);item(h,x,z,{y});}}],
      goal:s=>s?G('shandor'):quest.items[0]&&[quest.items[0].x,quest.items[0].z],act:s=>s&&hand('shandor',Q.jet.out,finish),
      tick(s){const o=quest.items[0];if(s||!o)return;quest.items.forEach((q,i)=>q.mesh.scale.setScalar(i?.75:1));if(Math.hypot(o.x-body.x,o.y-body.y-1,o.z-body.z)<6){scene.remove(o.mesh);quest.items.shift();quest.n++;beep([[700+quest.n*70,.08],[1100+quest.n*70,.12]]);task();if(quest.n>=Q.jet.n)advance();}}},
  };
  // The bus to the other town: the same game, another map.
  const FARE=20,BUSES=IR?LOC.lines:['kopani','irshava','khust'];
  function travel(to,free){if(homes.current||club.on||E.room||st.train)return toast(T.eco.outside);if(st.car)leave();if(!free)pay(-FARE);const r=byTown(to);goWorld(r.at[0],r.at[2],{bus:1});}
  function busTo(){for(const [i,b] of bays.entries())if(dist(b.x+b.nx*2.4,b.z+b.nz*2.4,body.x,body.z)<3.6){const to=BUSES[i];return to?{label:`${T.travel[to]} · ${FARE}`,run(){if(S.money<FARE)return toast(T.poor);travel(to);}}:{label:T.travel.none,run(){toast(T.travel.late,5);}};}return null;}
  function drink(){S.coffee=70;arms.heal(35);toast(T.coffee[0]);beep([[440,.08],[554,.08],[659,.14]]);}
  // Taxi: while you drive without a job, passers-by wave you down.
  let taxiT=6;
  const fares=()=>IR?[[T.area.malyi,malyi.x,malyi.z],[T.area.velykyi,velykyi.x,velykyi.z],...PL.filter(q=>q[0]!=='park').map(q=>[T.area[q[0]],q[1],q[2]])]:[[T.area.malyi,malyi.x,malyi.z],[T.area.velykyi,velykyi.x,velykyi.z],[T.area.rails,-640,612],[T.area.rail,...P.rail],[T.area.bus,P.bus.x,P.bus.z],[T.area.ildika,...P.ildika],[T.area.kostel,...P.kostel],[T.area.atb,-106,-106],[T.area.tsum,store.x,store.z]];
  function taxi(dt){
    const v=st.car;if(st.mode!=='car'||!S.done.kavyl||(quest&&!quest.taxi))return;
    if(quest){if(dist(v.x,v.z,...quest.to)<13&&Math.abs(v.v)<1.5){const m=Math.round(quest.pay*daily.tongue()*(v.mine?1.5:1));quest=null;S.taxi++;pay(m);daily.xp(m/4);daily.ev('taxi');toast(pick(T.taxi.thanks),4.5);task();}return;}
    if((taxiT-=dt)<0&&!ped.some(p=>p.taxi)){taxiT=14;const c=ped.filter(p=>{const d=dist(p.x,p.z,body.x,body.z);return d>18&&d<75&&!(p.fall>0)&&p.edge;});if(c.length){const p=pick(c);p.taxi=1;bubble(p,pick(T.taxi.ask),6);}}
    const p=ped.find(p=>p.taxi&&dist(p.x,p.z,v.x,v.z)<7);if(!p||Math.abs(v.v)>1.5)return;
    const to=pick(fares().filter(q=>dist(q[1],q[2],v.x,v.z)>150)),r=cars.randomEdge(to[1],to[2],0,70),n=r?cars.nodes[r[0]]:[to[1],to[2]];p.gone=true;
    quest={taxi:1,id:'taxi',step:0,n:0,items:[],time:0,to:n,pay:Math.round(25+dist(...n,v.x,v.z)*.09),q:{title:T.taxi.name,s:[T.taxi.to+to[0]]}};beep([[523,.08],[659,.12]]);task();
  }

  // ---------- What E does right now ----------
  // What a car can get where it stands: petrol, a repair, a tow. It has a key of its own, so that getting out always works.
  function service(){
    if(!started||talk||arms.dead||E.room||st.ride)return null;const dn=dearNear();if(dn)return {label:`${T.lock.buy} ${dn.name} · ${dn.T.price}`,run:()=>own(dn)};if(!st.car)return null;
    if(st.car.T.air){const v=st.car;if(v.dmg>2&&v.grounded){const c=autos.price(v);return {label:`${T.air.fix} · ${c}`,run(){const p=Math.min(c,S.money);pay(-p);cars.mend(v);autos.wrench();toast(T.auto.ready+p+' '+T.money,4);}};}return null;}
    if(st.car&&st.car.type!=='bike'&&Math.abs(st.car.v)<3&&!(S.tank>100)&&fuel.near(body.x,body.z,true))return {label:T.fuel.fill,run(){if(S.money<40)return toast(T.poor);pay(-40);S.tank=180;toast(pick(T.fuel.full),4.2);beep([[220,.2],[247,.2],[262,.3]]);}};
    if(st.car&&st.car.dmg>2&&!st.ride&&Math.abs(st.car.v)<3){const v=st.car,s=autos.near(v.x,v.z);if(s){const c=autos.price(v);return {label:`${T.auto.fix} · ${c}`,run(){if(S.money<c&&v.dmg<60)return toast(T.poor);const paid=Math.min(c,S.money);pay(-paid);cars.mend(v);v.v=v.s=0;autos.wrench();bubble(s.man,pick(paid<c?T.auto.debt:T.auto.done),5);toast(T.auto.ready+paid+' '+T.money,4);daily.ev('buy');}};}
      if(v.dmg>=70){const c=Math.min(40,S.money),s=autos.closest(v.x,v.z);return {label:`${T.auto.tow} · ${c}`,run(){pay(-c);v.x=s.bx;v.z=s.bz;v.v=v.s=v.w=0;v.sl=null;cars.settle(v,true);cars.place(v);body.set(v.x,groundAt(v.x,v.z),v.z);E.cullNow();E.moved?.();toast(T.auto.towed+s.name,5);}};}}
    return null;
  }
  function option(){
    if(talk||arms.dead)return null;if(homes.current)return homes.inside();if(club.on)return club.option(body);if(E.room)return shopOption();if(st.train)return {label:T.rails.off,run:offTrain};const act=quest&&!quest.taxi&&SCRIPT[quest.id].act?.(quest.step);
    if(act&&st.mode!=='car'&&st.mode!=='jet'){if(act.npc){const p=fixed[act.npc];if(!p.hidden&&dist(body.x,body.z,p.x,p.z)<(p.sell?3.8:3))return {label:T.use.talk+' · '+p.name,run:act.run};}else if(st.mode==='foot'&&dist(body.x,body.z,...act.at)<act.r)return {label:act.label,run:act.run};}
    if(st.car?.T.air&&!st.ride)return st.car.grounded&&Math.abs(st.car.v)<4?{label:T.use.out,run:leave}:null;
    if(st.car)return {label:T.use.out,quiet:Math.abs(st.car.v)>1,run:()=>{if(Math.abs(st.car.v)<9)leave();}};
    if(st.mode==='jet')return null;const eco=daily.press(turnPress)||daily.sell()||daily.buyCar();if(eco)return eco;
    let best=null,bd=3;for(const p of people.list){if(p===hero||p.hidden||p.fall>0||p.gone||p.remote||p.role==='x'||p.role==='thief'||p.role==='chase'||Math.abs(p.y-body.y)>4)continue;const d=dist(p.x,p.z,body.x,body.z)-(p.sell?.8:0)-(p.key?(ORDER.some(id=>Q[id].giver===p.key&&open(id))?2:.5):0);if(d<bd){bd=d;best=p;}}
    if(best?.fare&&!best.toVan&&quest?.id==='vasya'&&!quest.step){const p=best;return {label:T.use.board+' · '+p.name,run(){p.toVan=1;bubble(p,pick(T.boarding));}};}
    const bt=st.mode==='foot'&&(!best||!best.key)&&busTo();if(bt)return bt;const rd=net.ride();if(rd)return rd;if(st.mode==='foot'&&rails.board(body.x,body.z)&&(!best||bd>1||!best.key))return {label:T.rails.on,run(){st.train=rails.board(body.x,body.z);if(!st.train)return;rails.ride(st.train);st.v.set(0,0,0);view.t=.42;view.d=12;view.idle=9;toast(T.rails.ride,4);}};const jd=club.door(body);if(jd)return jd;const hm=homes.outside();if(hm&&!hm.weak&&(!best||bd>1.2||!best.key))return hm;
    if(dist(body.x,body.z,...atb.door)<2.2)return {label:T.use.shopIn,run:enterShop};const gd=GRAND.find(q=>dist(body.x,body.z,q[0],q[1])<2.4);if(gd)return {label:gd[3]?T.use[gd[3]+'In']:T.use.grandIn,run:()=>enterShop(gd)};
    const v=cars.near(body.x,body.z,1.7),ride=v&&!v.sale&&!v.net&&!(v.duty===2||v.duty&&!duty)&&(shut(v)?cars.traffic.includes(v)?{label:T.lock.busy,run(){toast(T.lock.driver,4);beep([[1500,.05],[1500,.05]],'square',.03);}}:{label:`${T.lock.open} ${v.name} · ${fee(v)}`,run:()=>unlock(v)}:{label:T.use[v.T.air||(v.type==='bike'?'bike':v.type==='bus'?'bus':'car')],run:()=>enter(v)});
    if(ride&&(!best||(!best.key&&cars.near(body.x,body.z,.9))))return ride;
    const fs=(!best||best.fuel)&&fuel.near(body.x,body.z);if(fs){const L=T.fuel.shop,[n,c,j]=L[Math.floor(t/5)%L.length];return {label:`${T.use.buy} · ${n} ${c}`,run(){if(S.money<c)return toast(T.poor);pay(-c);if(!(S.coffee>40))S.coffee=40;toast(`${n}: ${j}`,4.2);arms.heal(40);daily.ev('eat');}};}
    const sh=(!best||best.sell&&!best.milk&&!best.key)&&stores.near(body.x,body.z);if(sh){const [n,c,j]=sh.items[Math.floor(t/5)%sh.items.length];return {label:`${T.use.buy} · ${n} ${c}`,run(){if(S.money<c)return toast(T.poor);pay(-c);S.stuff=(S.stuff||0)+1;daily.ev('buy');beep([[880,.06],[1174,.09]],'sine',.05);toast(`${sh.n}: ${n}. ${j}`,4.2);}};}
    const bz=(!best||best.baz)&&bazaar.near(body.x,body.z);if(bz){const [n,c,j]=bz[Math.floor(t/5)%bz.length];return {label:`${T.use.buy} · ${n} ${c}`,run(){if(S.money<c)return toast(T.poor);pay(-c);S.stuff=(S.stuff||0)+1;daily.ev('buy');toast(`${n}: ${j}`,4.2);}};}
    const tp=(!best||best.sell&&!best.milk&&!best.key)&&(trade.near(body.x,body.z)||rails.near(body.x,body.z));
    if(tp){const k=typeof tp.k==='string'?tp.k:(tp.gr?Places.GROUND:Places.TRADE)[tp.k],L=T.trade[k],[n,c,j]=L[Math.floor(t/6)%L.length];return {label:`${T.use.buy} · ${n} ${c}`,run(){if(S.money<c)return toast(T.poor);pay(-c);S.stuff=(S.stuff||0)+1;daily.ev('buy');toast(`${n}: ${j}`,4.2);}};}
    const cf=(!best||!best.key)&&cafes.near(body.x,body.z);
    if(cf){const L=cf.m,[n,c,j]=L[Math.floor(t/5)%L.length];return {label:`E — ${cf.n}: ${n} · ${c}`,run(){if(S.money<c)return toast(T.poor);pay(-c);if(!(S.coffee>40))S.coffee=40;S.fed=(S.fed||0)+1;arms.heal(40);daily.ev('eat');toast(`${n}: ${j}`,4.2);}};}
    if(best)return {label:T.use.talk+' · '+best.name,run:()=>chat(best)};
    if(dist(body.x,body.z,...P.mishko)<3.4)return {label:T.use.help,run:turnPress};
    const pet=life.pet();return hm||pet&&{...pet,run(){pet.run();daily.ev('dog');}};
  }
  function chat(p){
    if(p.law)return law.talk(p);    if(p.cashier)return bubble(p,pick(T.cashier));if(p.mech)return bubble(p,pick(T.auto.mech),5);if(p.milk&&S.money>=20){pay(-20);daily.ev('buy');bubble(p,pick(T.bought));if(!(S.coffee>30))S.coffee=30;return toast('Сметана, молоко, творог — −20 '+T.money);}if(p.key==='vasya'&&!open('vasya'))return bubble(p,pick(T.vasya),4.5);
    const id=p.key&&ORDER.find(i=>Q[i].giver===p.key&&open(i));
    if(id){if(quest)return bubble(p,T.busy);return say(Q[id].intro,()=>{big(T.newQuest,Q[id].title);begin(id);});}
    if(p.key==='eva'&&S.done.kavyl){if(S.money<15)return bubble(p,T.poor);pay(-15);return drink();}
    if(!(p.met>t)){p.met=t+90;daily.ev('talk');}p.chat=3;bubble(p,pick(p.twin?T.twins:p.sell?T.sellers:T.passer[p.kind]||T.passer.man));
  }
  function offTrain(){if(!st.train)return;const [x,z]=rails.off();st.train=0;setBody(x,z);view.d=4.4;}
  function interact(){option()?.run();}
  function serve(){service()?.run();}

  // ---------- Hero movement ----------
  function show(dt,floor){hero.pitch=hero.roll=0;hero.x=body.x;hero.y=body.y-.12;hero.z=body.z;hero.groundY=floor-.12;hero.hidden=false;}
  function foot(dt,t){
    const iz=fwd(),ix=side(),can=playing(),m=can&&(ix||iz),sp=m?(homes.current||club.on?(shift()?5.4:3.2):shift()?17:7.5)*(S.coffee>0?1.35:1)*daily.speed():0,h=view.h+Math.atan2(ix,iz),k=Math.min(1,dt*(st.ground?13:3.5));
    st.v.x+=((m?Math.sin(h)*sp:0)-st.v.x)*k;st.v.z+=((m?-Math.cos(h)*sp:0)-st.v.z)*k;const real=Math.hypot(st.v.x,st.v.z);if(m)turn(hero,h,dt*12);
    const n=Math.max(1,Math.ceil(real*dt/.2)),around=cars.list.filter(v=>v.type!=='bike'&&Math.abs(v.x-body.x)<6&&Math.abs(v.z-body.z)<6&&body.y<v.y+1.3);
    for(let i=0;i<n;i++){body.x+=st.v.x*dt/n;body.z+=st.v.z*dt/n;E.collide(body,.32);
      for(const v of around)for(const [x,z] of cars.circles(v)){const dx=body.x-x,dz=body.z-z,d=Math.hypot(dx,dz)||.01,r=v.wid*.5+.3;if(d<r){body.x+=dx/d*(r-d);body.z+=dz/d*(r-d);}}}
    // Standing height: the street, or a roof when we came from above.
    const g=floorAt(body.x,body.z);st.roofT-=dt;if(body.y>g+1.2&&!E.room){if(st.roofT<0){st.roofT=.07;st.roof=E.roofAt(body.x,body.z,body.y);}}else{let h=-1e9;if(!E.room)for(const f of E.steps||[]){const v=f(body.x,body.z);if(v>h&&v<=body.y+.55)h=v;}st.roof=h;} // stairs and low decks
    const floor=Math.max(g,st.roof);if(can&&keys.has('Space')&&st.ground){st.vy=6.6;st.ground=false;}
    st.vy=Math.max(-40,st.vy-17*dt);body.y+=st.vy*dt;
    if(body.y<=floor||(st.ground&&st.vy<=0&&body.y-floor<.5)){if(st.vy<-14)beep([[70,.12]],'square',.07);arms.fell(-st.vy);if(st.vy<-3)hero.squat=Math.min(.34,-st.vy*.032);body.y=floor;st.vy=0;st.ground=true;}else st.ground=false;
    if(danceT>0){danceT-=dt;if(real>.6)danceT=0;}
    st.phase+=dt*Math.min(real>12?14:11.5,real*(real>4?3:5.1));hero.style=arms.hp<35?'hurt':'';hero.pose=!st.ground&&body.y>floor+.25?POSE.air(clamp(st.vy/6.6,-1,1)):real>12?POSE.sprint(st.phase):real>4?POSE.run(st.phase):real>.3?POSE.walk(st.phase):danceT>0?POSE.dance(t,1):POSE.idle(t,1);show(dt,floor);
  }
  function jet(dt,t){
    const can=playing(),iz=fwd(),ix=side(),m=can&&(ix||iz),fast=shift(),sp=m?(fast?62:26):0,h=view.h+Math.atan2(ix,iz),up=can?(keys.has('Space')?1:0)-(keys.has('ControlLeft')||keys.has('KeyC')?1:0):0,k=Math.min(1,dt*2.2);
    st.v.x+=(Math.sin(h)*sp-st.v.x)*k;st.v.z+=(-Math.cos(h)*sp-st.v.z)*k;st.v.y+=(up*(fast?26:13)+Math.sin(t*2)*.25-st.v.y)*Math.min(1,dt*3);
    const n=Math.max(1,Math.ceil(Math.hypot(st.v.x,st.v.z)*dt/.25));for(let i=0;i<n;i++){body.x+=st.v.x*dt/n;body.z+=st.v.z*dt/n;E.collide(body,.4);}
    const g=groundAt(body.x,body.z);st.roofT-=dt;if(st.roofT<0){st.roofT=.08;st.roof=E.roofAt(body.x,body.z,body.y);}const floor=Math.max(g,st.roof);
    // the ceiling: from here up the edge of the loaded town would show
    {const top=g+(E.lite?110:160),room=top-body.y;if(st.v.y>0)st.v.y=Math.min(st.v.y,Math.max(0,room)*1.6);if(room<-.5)st.v.y=Math.max(-30,Math.min(st.v.y,room*1.6));else if(room<4&&up>0&&!(st.topT>t)){st.topT=t+25;toast(T.jetTop,3);}}
    body.y+=st.v.y*dt;if(body.y<=floor){body.y=floor;if(up<0||st.v.y<-1){setMode('foot');st.ground=true;st.vy=0;toast(T.jetOff,1.8);}st.v.y=Math.max(0,st.v.y);}
    if(m)turn(hero,h,dt*6);hero.pose=POSE.jet(t,Math.min(1,Math.hypot(st.v.x,st.v.z)/45));show(dt,floor);st.power+=((.55+(up>0?.45:0)+Math.min(.35,Math.hypot(st.v.x,st.v.z)/130))-st.power)*Math.min(1,dt*8);
  }
  const wheel=()=>{const x=side();if(!touch||!stick.x||st.car.type==='bike'||st.car.T.air)return x;const a=Math.max(0,Math.abs(x)-.1)/.9;return Math.sign(x)*(a*.35+a*a*.65);};
  const inpNow={gas:0};let shake=0;
  function drive(dt){
    if(S.tank>0)S.tank=Math.max(0,S.tank-dt);
    const v=st.car,can=playing(),bike=v.type==='bike';let gas=can?fwd():0,turn;
    if(v.T.ride){ // it goes where one looks; the stick or A and D lead it aside, the camera follows
      const x=can?side():0;if(touch&&gas>-.35&&Math.hypot(gas,x)>.12)gas=Math.min(1,Math.max(gas,Math.hypot(gas,x)*(Math.abs(x)>.8&&gas<.25?.55:1)));
      turn=gas>.05?clamp(wrap(view.h+x*1.05-v.h)*3.4,-2.9,2.9):x*2.2;if(view.idle<1.1&&!x&&can)turn=clamp(wrap(view.h-v.h)*3.4,-2.9,2.9);if(x&&view.idle>.25)view.h=wrap(view.h+wrap(v.h-view.h)*Math.min(1,dt*(gas>.05?1.6:5)));}
    cars.drive(v,{gas,turn,steer:can?wheel():0,lift:v.T.air&&can?(keys.has('Space')?1:0)-(keys.has('ControlLeft')||keys.has('KeyC')?1:0):0,brake:v.T.air?false:can?keys.has('Space'):true,boost:(shift()?(touch?1.1:1.3):1)*(S.coffee>0&&bike?1.3:1)*(S.tank>0&&!bike?1.18:1)},dt);inpNow.gas=gas;if(v.T.air){if(v.dmg>=100&&!v.told){v.told=1;toast(T.air.dead,6);}if(v.dmg<50)v.told=0;if(v.high&&!(st.topT>t)){st.topT=t+30;toast(T.jetTop,3);}if(v.stall&&!v.grounded&&!(st.stallT>t)){st.stallT=t+6;toast(T.air.stall,3);beep([[620,.25],[620,.25]],'square',.04);}}else if(!bike&&v.dmg>=100&&!(v.told)){v.told=1;toast(T.auto.dead,6);}else if(!bike&&v.dmg>70&&!(v.told2)){v.told2=1;toast(T.auto.bad+autos.closest(v.x,v.z).name,6);}if(v.dmg<5)v.told=v.told2=0;if(v.bump>7&&!bike)shake=Math.min(.5,v.bump*.03);if(v.bump>16&&!v.T.tough)arms.hurt(Math.min(35,(v.bump-15)*1.8),'car');if(bike&&v.bump>4)beep([[90,.06],[60,.12]],'square',Math.min(.12,v.bump*.01));
    body.set(v.x,v.T.air?v.y+.12:groundAt(v.x,v.z),v.z);hero.hidden=!bike&&!v.T.ride;if(v.T.ride){const s=v.steer=clamp((v.w||0)*.5,-1,1);hero.pose={...POSE.fly(s),bob:.07};hero.yaw=v.h;hero.pitch=-v.pitch;hero.roll=v.roll;hero.x=v.x-Math.sin(v.h)*.3;hero.z=v.z+Math.cos(v.h)*.3;hero.y=v.y;hero.groundY=v.y;shake=Math.max(shake,rockets.eat());return;}shake=Math.max(shake,rockets.eat());if(!bike)return;
    st.phase+=Math.max(0,v.v)*dt*(gas>0?1.5:0);hero.pose={...POSE.bike(st.phase,v.steer),bob:.07};hero.yaw=v.h;hero.pitch=-v.pitch;hero.roll=v.roll;hero.x=v.x-Math.sin(v.h)*.3;hero.z=v.z+Math.cos(v.h)*.3;hero.y=v.y;hero.groundY=v.y;
  }

  // ---------- Camera ----------
  const aim=new THREE.Vector3();
  // Indoors: the camera starts at the head and never goes through a wall, floor or ceiling; in a tight place it looks through the hero's eyes.
  function roomCam(dt){
    const R=E.room,ct=Math.cos(view.t),dx=-Math.sin(view.h)*ct,dz=Math.cos(view.h)*ct,dy=Math.sin(view.t),sx=Math.cos(view.h),sz=Math.sin(view.h),fl=R.floor?floorAt(body.x,body.z):R.y,top=fl+R.h-.16,hx=body.x,hy=Math.min(body.y+1.56,top-.1),hz=body.z;
    const ray=(x,y,z,a,b,c,m)=>{let d=R.ray?R.ray(x,y,z,a,b,c,m):m;const k=R.ray?1:E.wallHit(x,z,x+a*(d+.16),z+c*(d+.16),y,y+b*d);if(k<1)d=Math.max(0,(d+.16)*k-.16);if(!R.ray&&b>0)d=Math.min(d,Math.max(0,top-y)/b);if(b<0)d=Math.min(d,Math.max(0,y-fl-.25)/-b);return d;};
    const s=ray(hx,hy,hz,sx,0,sz,.36);aim.set(hx+sx*s,hy,hz+sz*s);let d=ray(aim.x,aim.y,aim.z,dx,dy,dz,view.d);for(const [u,w] of [[.13,0],[-.13,0],[0,.1]])d=Math.min(d,ray(aim.x,aim.y,aim.z,...(q=>{const l=Math.hypot(...q);return q.map(v=>v/l);})([dx+sx*u,dy+w,dz+sz*u]),view.d));
    view.dist=d<view.dist?d:view.dist+(d-view.dist)*Math.min(1,dt*3);const eyes=view.dist<.85;if(eyes)aim.set(hx,Math.min(body.y+1.66,top),hz);
    const m=eyes?0:view.dist;camera.position.set(aim.x+dx*m,aim.y+dy*m,aim.z+dz*m);if(eyes)hero.hidden=true;camera.lookAt(camera.position.x-dx,camera.position.y-dy,camera.position.z-dz);
    if(Math.abs(camera.fov-72)>.15){camera.fov+=(72-camera.fov)*Math.min(1,dt*4);camera.updateProjectionMatrix();}
  }
  function cam(dt){
    const v=st.car;view.idle+=dt;if(v&&view.idle>1.1&&Math.abs(v.v)>1.5){view.h=wrap(view.h+wrap(v.h-view.h)*Math.min(1,dt*2.6));view.t+=(.17-view.t)*Math.min(1,dt*1.6);}
    if(E.room){view.d=Math.min(view.d,3.4);view.t=clamp(view.t,-.5,.5);}
    const inside=E.room&&!v&&!st.train,near=inside?.05:.25;if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix();}
    if(inside)return roomCam(dt);
    aim.set(body.x,body.y+(v?(v.type==='bus'?2.4:v.T.only?2.55:1.45):1.52),body.z);if(!v){aim.x+=Math.cos(view.h)*.42;aim.z+=Math.sin(view.h)*.42;}
    const ct=Math.cos(view.t),dx=-Math.sin(view.h)*ct,dz=Math.cos(view.h)*ct,dy=Math.sin(view.t);let d=view.d+(v?Math.abs(v.v)*.045:st.mode==='jet'?2.2:0);
    const k=st.train?1:E.wallHit(aim.x,aim.z,aim.x+dx*(d+.4),aim.z+dz*(d+.4),aim.y,aim.y+dy*d);if(st.train){d=Math.max(d,11);aim.y+=1.4;}if(k<1)d=Math.max(.9,(d+.4)*k-.4); // no walls between camera and hero
    view.dist+=(d-view.dist)*Math.min(1,dt*(d<view.dist?18:4));camera.position.set(aim.x+dx*view.dist,aim.y+dy*view.dist,aim.z+dz*view.dist);camera.position.y=Math.max(camera.position.y,floorAt(camera.position.x,camera.position.z)+.35);if(E.room)camera.position.y=Math.min(camera.position.y,(E.room.floor?floorAt(body.x,body.z):E.room.y)+E.room.h-.25);
    if(shake>.01){shake*=1-Math.min(1,dt*6);camera.position.x+=(Math.random()-.5)*shake;camera.position.y+=(Math.random()-.5)*shake;}
    E.forest.see.value.set(body.x,body.y+1.05,body.z,E.room||st.train?0:v?Math.min(2.6,v.len*.42+.5):.85);camera.lookAt(aim);const fov=65+(v?Math.min(14,Math.abs(v.v)*.38):st.mode==='jet'?Math.min(12,Math.hypot(st.v.x,st.v.z)*.2):0);if(Math.abs(camera.fov-fov)>.15){camera.fov+=(fov-camera.fov)*Math.min(1,dt*4);camera.updateProjectionMatrix();}
  }

  // ---------- Frame ----------
  const daily_lot=()=>[P.lot?.x??0,P.lot?.z??0];let t=0,saveT=0,zone='';
  // The meadow with the aircraft.
  if(FIELD[TOWN||'v']){const [ax,az,ah]=FIELD[TOWN||'v'],at=(f,s)=>[ax+Math.sin(ah)*f+Math.cos(ah)*s,az-Math.cos(ah)*f+Math.sin(ah)*s];cars.add('plane',...at(0,0),ah,new THREE.Color(1,1,1),true);cars.add('heli',...at(4,22),ah,new THREE.Color(1,1,1),true);Props.airfield?.(E,ax,az,ah,at);}
  const zones=IR?[...['velykyi','malyi'].map((k,i)=>[k,...(i?[malyi.x,malyi.z]:[velykyi.x,velykyi.z]),i?18:34]),['mishko',...P.mishko,9],...GRAND.map(q=>['market',q[0],q[1],9]),['rail',...P.rail,30],['bus',P.bus.x,P.bus.z,34],['poli',...P.poli,60],['auto',...daily_lot(),20],...PL.slice(1),PL[0],...(life.pitch?[['pitch',life.pitch.x,life.pitch.z,24]]:[])]:[['ildika',...P.ildika,24],['mishko',...P.mishko,20],['malyi',malyi.x,malyi.z,26],['velykyi',velykyi.x,velykyi.z,34],['rails',rails.x,rails.z,88],['atb',-106,-106,16],['grand',...GRAND[0],16],['grand',...GRAND[1],16],['spar',...DOORS.spar.slice(0,2),14],['tysiacha',...DOORS.tysiacha.slice(0,2),13],['romka',KIOSKS[0].x,KIOSKS[0].z,18],['hermes',-714,-422,14],['atb2',-781,-1160,16],['sto',autos.SERVICES[0].bx-24,autos.SERVICES[0].bz+12,38],['synagogue',118,-231,20],['palace',732,122,30],['khmel',427,12,12],['angel',176,-96,14],['bears',740,97,9],['kino',755,274,14],['stop',-108,-84,9],['tsum',store.x,store.z,34],['bus',P.bus.x,P.bus.z,38],['rail',...P.rail,45],['poli',...P.poli,110],['kostel',...P.kostel,26],['culture',150,-92,13],['square',168,-42,26],['jj',-95,-52,11],['shef',203,-1458,26],['salve',207,-1412,14],['auto',131,-1402,20],...(life.pitch?[['pitch',life.pitch.x,life.pitch.z,24]]:[]),...(P.castle?[['kankiv',P.castle.x,P.castle.z,60]]:[])];
  function marker(){
    let g=goal();if(!quest){let bd=1e9;for(const id of ORDER)if(open(id)){const p=fixed[Q[id].giver],d=dist(p.x,p.z,body.x,body.z);if(d<bd){bd=d;g=[p.x,p.z];}}}
    const u=beacon.userData;beacon.visible=!!g&&!(quest?.id==='jet'&&quest.step===0);u.m.uniforms.t.value=t;if(!g)return;
    const d=dist(...g,body.x,body.z);beacon.position.set(g[0],groundAt(...g)-.1,g[1]);u.near.visible=d>2.6;u.far.visible=d>35;u.m.uniforms.c.value.setHex(quest?0xff5a3a:0xffc53a);taskDist.textContent=quest?Math.round(d)+' м':'';
  }
  // A mistake in one part must not stop the others: the camera, the hero and the other players are drawn whatever happens.
  const told=new Set(),part=(n,f)=>{try{f();}catch(e){const k=n+e?.message;if(!told.has(k)){told.add(k);console.error('part',n,e);}}};
  function update(dt){
    dt=Math.max(0,dt);t+=dt;if(started)S.play=(S.play||0)+dt;part('net',()=>net.update(dt,t));part('homes',()=>homes.update(dt,t));if(st.ride&&!st.car){st.ride=null;setMode('foot');}if(st.car&&!cars.list.includes(st.car)&&!st.ride){st.car=null;const q=E.freeSpot(body.x,body.z);setBody(q[0],q[1]);setMode('foot');view.d=4.4;}for(const k of ['x','y','z','yaw','pitch','roll','la','lt','ly','lp','lift','base','squat','spd'])if(hero[k]!==undefined&&!Number.isFinite(hero[k]))hero[k]=k==='lyaw'?hero.yaw:0; // whatever goes wrong elsewhere, the hero comes back
    if(st.ride){hero.hidden=true;}else if(st.train){hero.hidden=true;body.set(...rails.seat());if(view.idle>1.2&&rails.moving)view.h=wrap(view.h+wrap(rails.dirAt()-view.h)*Math.min(1,dt*.8));}else if(st.car)drive(dt);else if(st.mode==='jet')jet(dt,t);else foot(dt,t);
    part('town',()=>{train.update(dt,body);minibus(dt);trade.update(t,camera.position);bazaar.update(t,camera.position);rails.update(dt,t,camera.position,body);landmarks.update(camera.position);stores.update(t,camera.position);poshta.update(t,camera.position);soborna?.update(camera.position);autos.update(dt,st.ride?null:st.car,AC,E.running&&!E.room,inpNow);cars.air.sound(E.running?AC:null,st.car?.T.air&&!st.ride?st.car:null);lights.update(cars.clock||0);});
    part('folk',()=>{const near=ped.filter(p=>dist(p.x,p.z,body.x,body.z)<110);if(!st.car&&st.mode==='foot')near.push(body);cars.updateTraffic(dt,body,near,params.has('lite')?6:14);walkers(dt,t);});part('arms',()=>{arms.update(dt,t);rockets.update(dt,t);});part('law',()=>law.update(dt,t,AC));part('admin',()=>{admin.update();mail.update(dt,()=>danceT>0);});
    part('day',()=>{
    // A careless hero is brushed aside, and it hurts.
    if(st.mode==='foot'&&st.ground)for(const v of cars.traffic)if(Math.abs(v.v)>3&&cars.circles(v).some(([x,z])=>dist(x,z,body.x,body.z)<v.wid/2+.35)){st.vy=3.5;st.ground=false;st.v.x+=Math.sin(v.h)*6;st.v.z-=Math.cos(v.h)*6;v.stun=1.5;arms.hurt(Math.min(45,Math.abs(v.v)*2.6),'car');break;}
    if(mishko.goal)mishko.turn.rotation.y+=(mishko.goal-mishko.turn.rotation.y)*Math.min(1,dt*4);
    if(quest){quest.time+=dt;let left='';if(!quest.taxi&&!talk){const q=quest,s=SCRIPT[q.id];s.tick?.(q.step,dt,t);if(quest===q&&!talk){const L=s.limit?.(q.step);if(L){left=Math.max(0,Math.ceil(L-q.time))+' с';if(q.time>L)fail();}}}taskTime.textContent=left;
      for(const o of quest?.items||[]){if(o.spin){o.mesh.rotation.y=t*1.4+o.spin;o.mesh.position.y=groundAt(o.x,o.z)+.55+Math.sin(t*2+o.spin)*.08;}if(o.mesh.userData.m)o.mesh.userData.m.uniforms.t.value=t;}}
    taxi(dt);if(S.coffee>0&&(S.coffee-=dt)<=0){S.coffee=0;toast(T.coffee[1]);}marker();
    const z=zones.find(q=>dist(q[1],q[2],body.x,body.z)<q[3])?.[0]||'';if(z!==zone){zone=z;if(z){ui.zone.textContent=T.area[z];ui.zone.classList.remove('on');void ui.zone.offsetWidth;ui.zone.classList.add('on');}}
    daily.update(dt,t,!!quest,zone);life.update(dt,t,body,!!st.car,AC,E.room?0:st.car?Math.abs(st.car.v):0);
    club.update(dt,t,AC,body,params.has('mute'));cafes.update(dt,t,body);square.update(dt,t,body);});
    cam(dt);for(const v of cars.list)if(E.live&&(v.route||v===st.car||v.moved)&&dist(v.x,v.z,camera.position.x,camera.position.z)<90)people.shadow(v.x,v.y,v.z,v.len*.62,v.wid*.78,v.h-Math.PI/2);
    camera.getWorldDirection(v3);cars.draw(camera.position,v3,params.has('lite'));people.gaze=st.mode==='foot'?[view.h,view.t]:null;people.indoors=!!E.room;part('feet',()=>E.feet.update(dt,body.x,body.z));people.draw(camera.position,t,v3);part('held',()=>{arms.drawHeld();flyers();});
    if(!hero.hidden&&people.heroTorso){
      if(st.mode==='jet'){pack.matrix.copy(people.heroTorso).multiply(PACK);pack.matrixWorldNeedsUpdate=true;const u=pack.userData;u.mat.uniforms.p.value=st.power;u.mat.uniforms.t.value=t;for(const f of u.flames)f.scale.set(1,.25+st.power*.75,1);}}
    const o=started&&option(),o2=service();ui.prompt.hidden=!o||!!o.quiet;ui.prompt2.hidden=!o2;if(o2){const s=touch?o2.label.replace('B — ',''):o2.label;if(ui.prompt2.textContent!==s)ui.prompt2.textContent=s;}if(touch){const B=$('#btns'),m=E.room?'room':st.ride?'ride':st.car?(st.car.T.only?'gun':st.car.T.air?'air':'car'):st.mode==='jet'?'jet':'foot';if(B.dataset.mode!==m){B.dataset.mode=m;$('#btns .b-hit span').textContent=m==='gun'?'Ракета':'Кидай';}B.classList.toggle('can',!!o);}if(o){const s=touch?o.label.replace('E — ',''):o.label;if(ui.prompt.textContent!==s)ui.prompt.textContent=s;}
    headlamps(E.room?null:st.car);soundscape(AC,dt,started&&E.running,st,ped);engineSound(dt);music(dt);if((miniT-=dt)<0){miniT=.066;minimap();}hud(dt);if((saveT+=dt)>12){saveT=0;if(started&&st.mode!=='jet'&&!E.room)save();}
  }

  // ---------- Start page ----------
  // Full screen right after the start. An iPhone has no full screen for pages in Safari: there the game must stand on the home screen as an app.
  const el=document.documentElement,canFull=el.requestFullscreen||el.webkitRequestFullscreen,app=navigator.standalone||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
  function fullscreen(){if(!touch||app||document.fullscreenElement||document.webkitFullscreenElement)return;try{const p=canFull?.call(el);p?.then?.(()=>screen.orientation?.lock?.('landscape')).catch?.(()=>{});}catch{}}
  $('#ios').hidden=!(touch&&!app&&!canFull);
  function play(fresh,quietly){
    if(started)return;S.name=$('#nick').value.trim().slice(0,14)||S.name;S.solo=!$('#online').checked;navigator.storage?.persist?.().catch(()=>{});if(fresh){localStorage.removeItem(SAVE);delete S.eco;Object.assign(S,{money:50,done:{},pos:null,coffee:0,taxi:0,homes:{},play:0});delete S.towns;daily.reload();shown=50;setBody(...spawn);view.h=-.25;E.moved();}
    started=true;$('#start').classList.add('gone');setTimeout(()=>$('#start').hidden=true,900);$('#hud').hidden=false;fullscreen();E.start();audio();if(!quietly)lock();if(quietly){}else if(E.fell)toast('Телефону забракло памняти, та гра ся сама зменшила. Май красну картинку вертай у «Графіка».',10);else if(!S.done.kavyl)toast(T.first,8);else daily.hello();net.auto();if(!quietly)mail.start();
  }
  daily=createDaily(E,{people,cars,S,P,api,st,malyi,velykyi,where:k=>spots[k]});
  net=createNet(E,{people,cars,S,st,hero,P,params,api});
  arms=createArms(E,{people,cars,S,st,hero,view,ped,api,looks,rnd});arms.link(net.fighting);arms.scarecrows([[spawn[0]+14,spawn[1]+5],[P.velykyi.x+18,P.velykyi.z+22],[P.poliAt[0]+7,P.poliAt[1]+4],[P.poliAt[0]+10,P.poliAt[1]-3]]);
  rockets=createRockets(E,{people,cars,S,st,view,hero,api,arms,net});law=createPolice(E,{people,cars,S,st,hero,api,arms,net,town:TOWN});admin=createAdmin(E,{cars,S,st,api,arms,net});mail=createMail(E,{S,st,api,xpNow:()=>S.eco?.xp||0});
  radio=createRadio({S,st,api,net,muted:params.has('mute')&&!params.has('radio')});
  const look=createLook({S,hero,save:()=>started&&save(),menu:v=>api.menu(v),changed:()=>net.looked()});
  // A page that stays open for days plays an old edition: it says so and offers the new one.
  const newer=async()=>{if(net.ver==='dev'||document.hidden||closed)return;try{const r=await fetch(new URL('version.txt',document.baseURI)+'?t='+Date.now(),{cache:'no-store'}),v=r.ok?(await r.text()).trim():'';if(!/^[0-9a-f]{8}$/.test(v)||v===net.ver||$('#newer'))return;const b=Object.assign(document.createElement('button'),{id:'newer',type:'button',textContent:'Є нова версія гри · оновити'});b.onclick=()=>{if(started)keep();location.reload();};document.body.append(b);}catch{}};setTimeout(newer,20000);setInterval(newer,150000);document.addEventListener('visibilitychange',()=>setTimeout(newer,1500));
  $('#nick').value=S.name||'';$('#online').checked=!S.solo;document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&st.mode!=='jet'&&!E.room)save();});
  $('#nick').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&!$('#go').disabled)play();});
  function ready(){scene.traverse(o=>{if(o.isMesh)E.feet.mesh(o);});const b=$('#go'),old=Object.keys(S.done).length||S.pos;b.disabled=false;b.textContent=old?T.cont:T.start;$('#barwrap').hidden=true;$('#state').textContent=T.ready;$('#fresh').hidden=!old;if(params.has('play')&&!E.entry)play();else if(E.entry&&!E.entry.quiet)E.entry.quiet=1;if(E.entry)resume(E.entry);}
  // Everything the hero takes along to the next town, in world axes.
  function carry(en){if(en?.jump)return en;const v=st.car&&!st.ride?st.car:null,w=E.home.at;return {X:body.x+w[0],Y:body.y+w[1],Z:body.z+w[2],h:view.h,t:view.t,d:view.d,yaw:hero.yaw,hp:arms.A.hp,mode:st.mode,v:[st.v.x,st.v.y,st.v.z],car:v&&{type:v.type,c:v.color.getHex(),X:v.x+w[0],Z:v.z+w[2],...(v.T.air?{Y:v.y+w[1],vel:v.vel?.toArray(),thr:v.thr,p:v.pitch,open:1}:{}),all4:v.all4?1:0,h:v.h,v:v.v,mine:v.mine?1:0,bent:cars.code(v)}};}
  function resume(en){
    const w=E.home.at,num=v=>typeof v==='number'&&isFinite(v);$('#fade').classList.remove('on');
    if(en.bus){const b=bays[1];setBody(...E.freeSpot(b.x+b.nx*4,b.z+b.nz*4));}else if(num(en.X)&&num(en.Z)){const x=en.X-w[0],z=en.Z-w[2];if(en.jump){setBody(...landing(x,z));en.h=view.h;en.yaw=view.h;}else setBody(x,z,en.mode==='jet'&&num(en.Y)?en.Y-w[1]:undefined);}
    if(num(en.h)){view.h=en.h;view.t=en.t??.12;hero.yaw=en.yaw??en.h;}if(num(en.hp))arms.A.hp=en.hp;
    if(en.car){const c=en.car,v=cars.add(c.type,c.X-w[0],c.Z-w[2],c.h,new THREE.Color(c.c),true);if(v){if(c.mine)daily.adopt(v);cars.bent(v,c.bent);v.open=!!c.open;v.all4=!!c.all4;enter(v);v.v=c.v;if(v.T.air&&num(c.Y)&&c.vel){v.y=c.Y-w[1];v.vel=new THREE.Vector3(...c.vel);v.thr=c.thr||0;v.rpm=1;v.pitch=c.p||0;v.roll=0;v.w=0;v.grounded=false;}view.d=en.d||v.cam;view.dist=view.d;}}
    else if(en.mode==='jet'){setMode('jet');st.ground=false;if(en.v)st.v.set(...en.v);}
    E.entry=null;play(false,true);E.moved();toast(T.travel.here[TOWN||'vynohradiv'],6);
  }
  function close(){closed=true;started=false;radio?.close();net.depart();try{AC?.close();}catch{}FX.reset();$('#cross').hidden=true;for(const k of ['#task','#gtask','#speed','#talk','#prompt','#street','#arm','#law','#ask','#mail','#admin','#admbtn'])$(k).hidden=true;$('#zone').classList.remove('on');$('#toast').classList.remove('on');keys.clear();}
  // The account's game arrives after a login on this page: it replaces the one that was read at the start.
  account.onData(d=>{if(started)return;for(const k of Object.keys(S))delete S[k];Object.assign(S,{money:50,done:{},pos:null,coffee:0,taxi:0,homes:{},play:0},d||{});forTown();daily.reload();look.apply();shown=S.money;if(S.pos){setBody(...E.freeSpot(S.pos[0],S.pos[1]));view.h=S.pos[2]||0;}else setBody(...spawn);if(E.moved)E.moved();$('#nick').value=S.name||'';$('#online').checked=!S.solo;const b=$('#go');if(!b.disabled){const old=Object.keys(S.done).length||S.pos;b.textContent=old?T.cont:T.start;$('#fresh').hidden=!old;}});
  $('#go').onclick=()=>play();$('#fresh').onclick=()=>play(true);addEventListener('beforeunload',()=>{if(started&&st.mode!=='jet')save();});
  return {rockets,radio,law,admin,mail,arms,travel,goWorld,carry,close,save:keep,veil(){$('#fade').classList.add('on');toast(T.travel.road,20);},IR,slow:()=>started&&toast(T.slow,9),autos,stores,rails,daily,look,life,club,homes,net,update,ready,teleport,S,st,view,keys,people,ped,cars,fixed,places:P,Q,ORDER,train,option,interact,next,begin,finish,enter,leave,toggleJet,setMode,goal,start:play,say,open,enterShop,exitShop,bag,van,lights,trade,shopOption,malyi,velykyi,bays,
    menu(v){keys.clear();st.menu=v;},get busy(){return !!(st.menu||talk||mapOpen||club.game);},get quest(){return quest;},get talk(){return talk;},get started(){return started;}};
}
