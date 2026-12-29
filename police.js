// The law of the town: wanted stars, patrol cars that follow you, officers on their beat, the passport, the minibus of the recruiting office,
// and the police job with its calls. Everything ends in a talk and a fine: nobody is hurt.
import * as THREE from 'three';
import {looks,POSE} from './people.js?v=f2e68338';
import {wrap} from './vehicles.js?v=f2e68338';
import * as Props from './props.js?v=f2e68338';
import {HEROES} from './look.js?v=f2e68338';
import {T} from './texts.js?v=f2e68338';
import {FX} from './fx.js?v=f2e68338';
const $=s=>document.querySelector(s),dist=(a,b,c,d)=>Math.hypot(a-c,b-d),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),face=(x,z,tx,tz)=>Math.atan2(tx-x,-(tz-z));
looks.cop=()=>({model:'Cop_1',cap:0x151a28,scale:.98+Math.random()*.05});looks.mil=()=>({model:'Mil_1',cap:0x5b6145,scale:.97+Math.random()*.06});
// Where things stand in each town [x, z]: police station, passport office, recruiting office (town axes).
const PLACE={pidvyn:{police:[-100,72],pass:[-104,85],tck:[462,16],beat:[[480,20],[967,-60]]},v:{police:[-785.5,73.1],pass:[176.7,-136],tck:[118,-128],beat:[[-108,-98],[205,-70],[-700,-110]]},khust:{police:[4150.7,1113.5],pass:[4120,1039.5],tck:[3816,289],beat:[[3546,662],[3566,444]]},irshava:{police:[92,-84],pass:[73,-69],tck:[36,-104],beat:[[48,-28],[82,24]]},kopani:{police:[-60,-14],pass:[-34,-3],tck:[14,-40],beat:[[-22,20],[232,212]]}};
const W={
  cop:'Поліція',mil:'ТЦК та СП',clerk:'Паспортний стіл',signs:['ПОЛІЦІЯ','ПАСПОРТИ','ТЦК та СП'],
  crime:{hit:'Збив єсь чоловіка!',jack:'Чужа машина!',cop:'Поліцію зачіпаш?!',flee:'Утікаш від поліції!',fight:'Побив єсь чоловіка!'},
  run:'Поліція тя глядат. Утікай, сховай ся — и зірки згаснут.',fading:'Не видят тя… ховай ся дале',seen:'Поліція тя видит!',clear:'Відстали. Лем уже не роби дурниць!',
  stopText:['Добрий день! Патрульна поліція. Прошу паспорт.','Сервус! Поліція. Чого так летиме? Паспорт, прошу.','Добрий день. Маєме на тя скаргу. Документи є?'],
  check:['Добрий день! Перевірка документів. Паспорт маєте?','Доброго здоровля! Поліція. Покажіт паспорт, прошу.'],checkCry:['Прошу зачекати! Документи!','Єдну хвильку, прошу!'],
  show:'Показати паспорт',none:'Не маю паспорта…',flee:'Утікати!',ok:['Ушитко в порядку. Файного дня!','Файне фото! Мож іти.','Дякуєме. Будьте чемні на дорозі!'],
  fine:'Штраф',noPass:'Без паспорта штраф вдвоє. Паспорт робят у паспортнім столі — глядай на мапі.',noPassFree:'Нич, лем на другий раз майте. Паспорт робят у паспортнім столі — є на мапі.',broke:'Грошей не стачило. Іди мало зароби!',paid:'Заплачено: ',
  make:'Зробити паспорт',have:'Подивити ся свій паспорт',made:'Маш паспорт! Тепер штрафи вдвоє менші.',card:'ПАСПОРТ ВАРОШАНИНА',game:'гра «Се мій варош» · не є документом',nameL:'Імня',from:'Родом из',no:'Число',lvl:'Рівень',job:'Робота',jobs:['вільний ґазда','поліціянт'],date:'Видано',close:'Сховати',
  hello:'Добрий день! Што треба?',join:'Піти на службу',quit:'Закончити службу',needPass:'На службу лем из паспортом. Спершу зроби го.',needClean:'Тебе самого глядаєме!',joined:'Ти на службі! Сідай у патрульну машину и чекай виклик. H — сирена.',left:'Служба закончена. Дякуєме!',fired:'За таке з поліції виганявут!',bye:'Нич, до видження',
  call:'Виклик',thief:'Злодій утікат из чужим куфертом! Дожени го пішки або машинов.',speed:'Лихач летит по варошу! Дожени го из сиренов.',player:' має зірки. Дожени й зупини!',grab:'E — затримати',cuffed:['Но добрі, добрі, ловив єсь…','Та я лем подивити ся взяв!','Фрасе, який скорий!'],driver:['Йой, а я ся позераву — чого всі стоят!','Та жона родит! …Кума. …Сусідова.','Випишіт, лем жоні не кажіт.'],got:'Затримано!',lost:'Утік. Буде другий виклик.',stopped:'Зупиняв єсь порушника: ',
  tckText:'Добрий день! ТЦК та СП. Покажіт, прошу, військово-обліковий документ.',young:'Ви ще молоді, документ не треба. Вчіт ся добре!',tckLady:'Дякуєме, вам документ не треба. Файного дня!',tckShow:'Показати документ у телефоні',tckNew:'Обновити дані на місци',tckGo:'Не маю часу, перебачте',tckOk:['Дані обновлені, дякуєме. Бережіт ся!','Ушитко добрі. Файного дня вам!'],tckLater:'Розумієме. Лем обновіт дані до неділі, прошу.',tckDone:'Дані обновлено. Подяка від громади +20',
};
const STAR='★';
export function createPolice(E,{people,cars,S,st,hero,api,arms,net,town}){
  const {body,scene,groundAt}=E,Q=PLACE[town||'v'],touch=!!window.__touch,tiny=E.tiny,P={stars:0,duty:false},units=[],statics=[],spots={};
  let hid=0,seenT=0,calm=0,spawnT=0,quiet=0,talking=false,caughtT=0,t0=0,checkT=70,check=null,call=null,callT=8,sirenT=null,tckAt=0;
  const road=s=>s!=='house'&&s!=='road',playing=()=>api.playing()&&!st.train&&!st.ride&&!E.room;

  // ---------- Signs, officers, the clerk, the minibus ----------
  function board(text,x,z,h,color){
    const c=document.createElement('canvas');c.width=512;c.height=150;const g=c.getContext('2d');g.fillStyle=color;g.fillRect(0,0,512,150);g.fillStyle='#ffd23a';g.fillRect(0,132,512,18);g.fillStyle='#fff';g.font='800 74px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,68,480);const m=new THREE.CanvasTexture(c);m.colorSpace=THREE.SRGBColorSpace;m.anisotropy=4;
    const G=new THREE.Group(),mat=new THREE.MeshStandardMaterial({map:m,roughness:.5}),post=new THREE.MeshStandardMaterial({color:0x6b7076,roughness:.5,metalness:.6});for(const s of [0,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.5),mat);q.position.set(0,2.35,s?-.031:.031);q.rotation.y=s*Math.PI;G.add(q);}for(const a of [-.7,.7]){const q=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,2.6,8),post);q.position.set(a,1.3,0);q.castShadow=true;G.add(q);}
    G.position.set(x,groundAt(x,z)-.12,z);G.rotation.y=Math.PI-h;scene.add(G);
  }
  const stand=(kind,name,x,z,yaw,o={})=>{const p=people.add(looks[kind](Math.random),x,groundAt(x,z)-.12,z,yaw);Object.assign(p,{kind,name,law:1,home:[x,z,yaw],...o});statics.push(p);return p;};
  const roadBy=(x,z)=>{let b=null,bd=1e9;for(const [i,j] of cars.edges){const A=cars.nodes[i],B=cars.nodes[j],dx=B[0]-A[0],dz=B[1]-A[1],k=clamp(((x-A[0])*dx+(z-A[1])*dz)/(dx*dx+dz*dz||1),0,1),X=A[0]+dx*k,Z=A[1]+dz*k,d=dist(X,Z,x,z);if(d<bd){bd=d;b=[X,Z,Math.atan2(dx,-dz)];}}return b;};
  const kerb=(x,z)=>{const r=roadBy(x,z);if(!r||dist(r[0],r[1],x,z)>70)return [...E.freeSpot(x,z),0];for(const k of [0,7,-7,14,-14,21])for(const s of [2.1,-2.1]){const X=r[0]+Math.sin(r[2])*k+Math.cos(r[2])*s,Z=r[1]-Math.cos(r[2])*k+Math.sin(r[2])*s;if(E.surfaceAt(X,Z)!=='house'&&!cars.list.some(v=>dist(v.x,v.z,X,Z)<5.6))return [X,Z,r[2]];}return [r[0]+Math.cos(r[2])*2,r[1]+Math.sin(r[2])*2,r[2]];};
  {
    const put=(k,i,color)=>{let r=roadBy(...Q[k]);const D=r?dist(r[0],r[1],...Q[k])||1:1,[x,z]=E.freeSpot(...(r&&D>7?[r[0]+(Q[k][0]-r[0])/D*6.2,r[1]+(Q[k][1]-r[1])/D*6.2]:Q[k]),road);r=roadBy(x,z);const h=r?face(x,z,r[0],r[1]):0;spots[k]=[x,z,h];const s=[x+Math.cos(h)*1.7,z+Math.sin(h)*1.7];board(W.signs[i],...(E.surfaceAt(...s)==='house'?[x-Math.cos(h)*1.7,z-Math.sin(h)*1.7]:s),h,color);};
    put('police',0,'#1b3f86');put('pass',1,'#2a5a8a');put('tck',2,'#4c5a3a');
    stand('cop',W.cop,...spots.police,{role:'desk'});stand('cop',W.cop,...E.freeSpot(spots.police[0]+2.4,spots.police[1]+1.2,road),spots.police[2],{role:'beat',idle:1});stand('woman',W.clerk,...spots.pass,{role:'pass'});
    for(const [i,b] of Q.beat.entries()){const q=E.freeSpot(...b,road);stand('cop',W.cop,...q,i*2,{role:'beat'});if(i===0){const w=E.freeSpot(q[0]+1.3,q[1]+.5,road);stand('cop',W.cop,...w,2,{role:'beat',mate:1});}}
    for(const k of [0,1]){const [x,z,h]=kerb(spots.police[0]+k*6,spots.police[1]);const v=cars.add('police',x,z,h,new THREE.Color(1,1,1),true);if(v)v.duty=1;}
    P.men=[stand('mil',W.mil,...spots.tck,{role:'tck'}),stand('mil',W.mil,...E.freeSpot(spots.tck[0]+1.4,spots.tck[1]+.4,road),spots.tck[2],{role:'tck'})];P.van=null;parkTck(spots.tck);
  }
  function parkTck(at){const k=kerb(at[0],at[1]);if(P.van&&cars.list.includes(P.van))cars.remove(P.van);P.van=cars.add('tck',...k.slice(0,3),new THREE.Color('#4c5a3a'),true);if(P.van)P.van.duty=2;P.men.forEach((p,i)=>{const q=E.freeSpot(at[0]+i*1.4,at[1]+i*.4,road);Object.assign(p,{x:q[0],z:q[1],y:groundAt(...q)-.12,done:0});});P.tck=at;}
  // Every few minutes, out of sight, the minibus goes to another place of the town.
  function moveTck(){if(dist(P.tck[0],P.tck[1],body.x,body.z)<140)return;const L=[spots.tck,...Q.beat].filter(q=>q!==P.tck&&dist(q[0],q[1],body.x,body.z)>140);if(L.length)parkTck(pick(L));}

  // ---------- Stars ----------
  function crime(kind){
    if(!api.started()||t0<quiet)return;if(P.duty){leaveDuty(W.fired);}quiet=t0+1.2;const was=P.stars;P.stars=Math.min(5,P.stars+1);hid=0;api.toast(W.crime[kind]+' '+STAR.repeat(P.stars)+(was?'':' '+W.run),was?2.6:6);api.beep([[740,.09],[554,.12],[740,.09],[554,.14]],'square',.05);spawnT=Math.min(spawnT,2);draw();
  }
  function clear(text){if(P.stars&&text)api.toast(text,4);P.stars=0;hid=0;for(const u of units)go(u);draw();}
  // ---------- Roads: the shortest way over the street graph ----------
  const node=(x,z)=>{let b=0,bd=1e9;cars.nodes.forEach((n,i)=>{const d=(n[0]-x)**2+(n[1]-z)**2;if(d<bd&&cars.adj[i].length){bd=d;b=i;}});return b;};
  function way(a,b){
    const N=cars.nodes,B=N[b],G=new Map([[a,0]]),from=new Map(),open=[[dist(...N[a],...B),a]],shut=new Set();let n=0;
    while(open.length&&n++<900){let m=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[m][0])m=i;const [,c]=open[m];open[m]=open.at(-1);open.pop();if(shut.has(c))continue;shut.add(c);if(c===b)break;
      for(const [d] of cars.adj[c]){const g=G.get(c)+dist(...N[c],...N[d]);if(g<(G.get(d)??1e9)){G.set(d,g);from.set(d,c);open.push([g+dist(...N[d],...B),d]);}}}
    const L=[];let c=from.has(b)?b:[...shut].reduce((q,i)=>dist(...N[i],...B)<dist(...N[q],...B)?i:q,a);while(c!==undefined){L.push(c);c=from.get(c);}return L.reverse();
  }
  // ---------- Patrol cars ----------
  const target=()=>st.car||body,speed=()=>st.car?Math.abs(st.car.v):Math.hypot(st.v.x,st.v.z),free=(x,z,y)=>E.wallHit(x,z,body.x,body.z,y,body.y+1.3)>=1;
  function send(){
    // of several streets the one from which the way to you is the shortest, the car already facing you
    let best=null,bl=1e9;const me=node(body.x,body.z);for(let k=0;k<5;k++){const g=cars.randomEdge(body.x,body.z,55+k*8,130+k*14);if(!g)continue;for(const [i,j] of [[g[0],g[1]],[g[1],g[0]]]){if(!cars.adj[i].some(q=>q[0]===j))continue;const L=way(j,me);let l=dist(...cars.nodes[i],...cars.nodes[j])/2+dist(...cars.nodes[L.at(-1)],body.x,body.z)*3;L.forEach((n,q)=>q&&(l+=dist(...cars.nodes[n],...cars.nodes[L[q-1]])));if(L[1]===i)l+=60;if(l<bl){bl=l;best=[i,j];}}}
    if(!best)return;const [a,b]=best,A=cars.nodes[a],B=cars.nodes[b],x=(A[0]+B[0])/2,z=(A[1]+B[1])/2;if(cars.list.some(v=>dist(v.x,v.z,x,z)<7))return;
    const v=cars.add('police',x,z,Math.atan2(B[0]-A[0],-(B[1]-A[1])),new THREE.Color(1,1,1));if(!v)return;Object.assign(v,{duty:1,siren:true,moved:true,chase:1});v.v=9;units.push({v,path:[],pt:0,stuck:0,back:0,man:null,x,z});
  }
  function go(u){ // done here: the patrol joins the street traffic
    const v=u.v;if(u.man){people.remove(u.man);u.man.gone=true;u.man=null;}const i=units.indexOf(u);if(i>=0)units.splice(i,1);v.siren=false;v.chase=0;let b=null,bd=1e9;cars.edges.forEach(([a,c,w])=>{for(const [i,j] of [[a,c],[c,a]]){if(!cars.adj[i].some(q=>q[0]===j))continue;const A=cars.nodes[i],B=cars.nodes[j],dx=B[0]-A[0],dz=B[1]-A[1],k=clamp(((v.x-A[0])*dx+(v.z-A[1])*dz)/(dx*dx+dz*dz||1),0,1),d=dist(A[0]+dx*k,A[1]+dz*k,v.x,v.z)+Math.abs(wrap(Math.atan2(dx,-dz)-v.h))*3;if(d<bd){bd=d;b=[i,j,w];}}});
    if(!b||bd>25||cars.traffic.includes(v)){if(!cars.traffic.includes(v))cars.remove(v);return;}v.route=b;v.cruise=9;v.honk=9;v.parked=false;v.sl=null;v.dmg=0;cars.traffic.push(v);
  }
  function steer(u,tx,tz,goal,dt){
    const v=u.v,da=wrap(face(v.x,v.z,tx,tz)-v.h);if(u.back>0){u.back-=dt;cars.drive(v,{gas:-1,steer:-Math.sign(da),brake:false,boost:1},dt);return;}
    goal*=clamp(1.15-Math.abs(da)*.75,.22,1);const gas=clamp((goal-v.v)*.45,-1,1);cars.drive(v,{gas,steer:clamp(da*2,-1,1),brake:false,boost:1},dt);
    if(goal>4&&Math.abs(v.v)<1.2){if((u.stuck+=dt)>1.1){u.stuck=0;u.back=1.1;u.hops=(u.hops||0)+1;}}else u.stuck=Math.max(0,u.stuck-dt);
  }
  function chase(u,dt){
    const v=u.v,o=target(),d=dist(v.x,v.z,body.x,body.z),high=body.y-groundAt(body.x,body.z)>4;v.dmg=0;v.dent=null;
    u.see=d<130&&!high&&free(v.x,v.z,v.y+1.2)&&(d<70||P.stars>2)||d<22&&!high;
    if(u.man){walkMan(u,dt);v.v*=1-Math.min(1,dt*3);cars.drive(v,{gas:0,steer:0,brake:true,boost:1},dt);return;}
    if((u.pt-=dt)<0){u.pt=1.3+Math.random()*.6;if(d>32||!u.see)u.path=way(node(v.x,v.z),node(body.x+(st.car?Math.sin(st.car.h)*speed()*1.2:0),body.z-(st.car?Math.cos(st.car.h)*speed()*1.2:0)));}
    if(u.see)u.age=0;else u.age=(u.age||0)+dt;
    if(d>240||(u.hops>3&&d>45)||u.age>16&&d>45){u.hops=0;u.age=4;const g=cars.randomEdge(body.x,body.z,45,95)||cars.randomEdge(body.x,body.z,30,160)||cars.randomEdge(body.x,body.z,30,320);if(g){const A=cars.nodes[g[0]],B=cars.nodes[g[1]];v.x=(A[0]+B[0])/2;v.z=(A[1]+B[1])/2;v.h=Math.atan2(B[0]-A[0],-(B[1]-A[1]));v.v=8;v.s=v.w=0;cars.settle(v,true);cars.place(v);u.path=[];u.pt=0;}return;}
    let tx=body.x,tz=body.z,goal=15+P.stars*2.6;
    if(u.see&&d<45){if(st.car&&!st.car.T.air){ // stays behind, does not ram
        const s=speed();goal=d<9?Math.max(0,s-2.5):Math.min(goal+6,s+4+(d-9)*.5);if(s<2&&d<11)goal=0;}else goal=d<9?0:Math.min(goal,4+(d-8)*.8);}
    else{while(u.path.length&&dist(...cars.nodes[u.path[0]],v.x,v.z)<7+Math.abs(v.v)*.35)u.path.shift();if(u.path.length>1&&dist(...cars.nodes[u.path[1]],v.x,v.z)<dist(...cars.nodes[u.path[0]],...cars.nodes[u.path[1]]))u.path.shift();if(u.path.length)[tx,tz]=cars.nodes[u.path[0]];else if(d<14)goal=0;}
    // On foot the officer comes to you even where the car cannot: a fence, a yard, a pavement full of parked cars.
    const lost=!u.path.length&&!u.see&&d<150;if(!st.car&&!high&&(d<46||lost)&&(Math.abs(v.v)<2.5||u.back>0))u.wait=(u.wait||0)+dt;else u.wait=Math.max(0,(u.wait||0)-dt);
    if(!st.car&&d<15)goal=0;steer(u,tx,tz,goal,dt);
    if(!high&&(!st.car||speed()<3)&&(d<17&&Math.abs(v.v)<5||!st.car&&u.wait>1.5)){u.wait=0;u.reach=d+25;v.v*=.3;out(u);} // the officer gets out
  }
  function out(u){const v=u.v,x=v.x-Math.cos(v.h)*1.6,z=v.z-Math.sin(v.h)*1.6,q=E.surfaceAt(x,z)==='house'?E.freeSpot(v.x,v.z):[x,z];u.man=people.add(looks.cop(),q[0],groundAt(...q)-.12,q[1],v.h);Object.assign(u.man,{kind:'cop',name:W.cop,law:1,own:1,role:'chase',ph:0});api.bubble(u.man,pick(['Стій! Поліція!','Стійте, прошу!','Но чекай, любчику!']),3);}
  function walkMan(u,dt){
    const p=u.man,d=dist(p.x,p.z,body.x,body.z),v=u.v,back=d>(st.car?34:Math.max(60,u.reach||0))||st.car&&speed()>5&&d>5||body.y-groundAt(body.x,body.z)>4;
    if(back){const D=dist(p.x,p.z,v.x,v.z);if(D<2.6||D>30){people.remove(p);p.gone=true;u.man=null;return;}move(p,v.x,v.z,6.5,dt);return;}
    if(d>1.35)move(p,body.x,body.z,P.stars>2?9.4:8.4,dt);else p.pose=POSE.talk(t0,p.seed);
    if(d<(st.car?st.car.len/2+1.6:1.7)&&Math.abs(p.y-body.y)<2.2&&speed()<(st.car?2.5:30)){if((caughtT+=dt)>(st.car?.9:.25)){caughtT=0;caught(u);}}
  }
  // Somebody who runs against a wall or a fence for a while climbs over it.
  function move(p,x,z,sp,dt){const h=face(p.x,p.z,x,z);p.yaw=wrap(p.yaw+wrap(h-p.yaw)*Math.min(1,dt*9));const ox=p.x,oz=p.z;p.x+=Math.sin(h)*sp*dt;p.z-=Math.cos(h)*sp*dt;p.y=groundAt(p.x,p.z);if(p.over>0)p.over-=dt;else{E.collide(p,.28);if(dist(p.x,p.z,ox,oz)<sp*dt*.35){if((p.held=(p.held||0)+dt)>1){p.held=0;p.over=.9;}}else p.held=Math.max(0,(p.held||0)-dt*.5);}p.y=groundAt(p.x,p.z)-.12;p.ph=(p.ph||0)+dist(p.x,p.z,ox,oz)*3;p.pose=sp>9?POSE.sprint(p.ph):sp>3?POSE.run(p.ph):POSE.walk(p.ph);}

  // ---------- The talk ----------
  function pay(n){const c=Math.min(S.money,n);if(c)api.pay(-c);api.toast(W.paid+c+' '+T.money+(c<n?'. '+W.broke:''),5);}
  function caught(u,by){
    if(talking||arms.dead)return;const n=Math.max(1,P.stars),fine=n*(S.pass?40:80);talking=true;if(st.car)st.car.v=0;
    const end=()=>{talking=false;clear();calm=t0+25;},flee=()=>{talking=false;P.stars=Math.min(5,P.stars+1);hid=0;for(const q of units)if(q.man){people.remove(q.man);q.man.gone=true;q.man=null;q.back=1.4;}api.toast(W.crime.flee+' '+STAR.repeat(P.stars),4);draw();};
    api.ask({who:by||W.cop,text:pick(W.stopText)+` ${W.fine}: ${fine} ${T.money}.`+(S.pass?'':' '+W.noPass),opts:[[S.pass?`${W.show} · ${fine}`:`${W.none} · ${fine}`,()=>{if(S.pass)passport(()=>{});pay(fine);end();}],...(by?[]:[[W.flee,flee]])],esc:0});
  }
  function papers(p){ // an officer on his beat wants to see the passport
    check=null;checkT=t0+240;if(S.pass)return api.ask({who:W.cop,text:pick(W.check),opts:[[W.show,()=>{passport(()=>api.bubble(p,pick(W.ok),4));}],[W.flee,()=>crime('flee')]]});
    api.ask({who:W.cop,text:pick(W.check),opts:[[W.none,()=>api.toast(W.noPassFree,7)],[W.flee,()=>crime('flee')]]});
  }
  function passport(then){
    const c=document.createElement('div');c.id='passport';const L=[[W.nameL,S.name||'—'],[W.from,T.net.towns[{v:'v',khust:'h',irshava:'i',kopani:'k',pidvyn:'p'}[S.pass.t||'v']]||'Виноградів'],[W.no,S.pass.n],[W.lvl,String(api.level())],[W.job,W.jobs[P.duty?1:0]],[W.date,S.pass.d]],i=+(/^v(\d\d)/.exec(S.look||'')?.[1]||0);
    c.innerHTML='<header></header><i class="heroart"></i><dl></dl><small></small>';c.firstChild.textContent=W.card;c.children[1].style.backgroundPosition=i/(HEROES.length-1)*100+'% 0';for(const [a,b] of L)c.children[2].append(Object.assign(document.createElement('dt'),{textContent:a}),Object.assign(document.createElement('dd'),{textContent:b}));c.lastChild.textContent=W.game;
    api.ask({who:'',node:c,opts:[[W.close,()=>then?.()]]});
  }
  function office(){
    if(S.pass)return passport();api.ask({who:W.clerk,text:W.hello,opts:[[`${W.make} · 50`,()=>{if(S.money<50)return api.toast(T.lock.poor[0],4);api.pay(-50);const d=new Date();S.pass={n:'ВР '+String(100000+Math.floor(Math.random()*899999)),d:d.toLocaleDateString('uk'),t:town||'v'};api.save();api.xp(30);api.big(W.signs[1],W.made,'win');setTimeout(()=>api.playing()&&passport(),1800);}],[W.bye,()=>{}]]});
  }
  function recruit(p){
    p.done=1;const code=/^v(\d\d)/.exec(S.look||'')?.[1],m=HEROES[+(code||0)]||'';if(/Female|Baba/.test(m))return api.bubble(p,W.tckLady,5);
    const today=new Date().toDateString();if(S.reserve===today)return api.bubble(p,pick(W.tckOk),4);
    api.ask({who:W.mil,text:W.tckText,opts:[[S.reserve?W.tckShow:W.tckNew,()=>{const first=!S.reserve;S.reserve=today;api.save();api.bubble(p,pick(W.tckOk),5);if(first){api.pay(20);api.toast(W.tckDone,5);}}],[W.tckGo,()=>api.bubble(p,W.tckLater,5)]]});
  }
  function talk(p){
    if(p.role==='pass')return office();if(p.role==='tck')return recruit(p);if(check===p)return papers(p);
    if(p.role==='desk')return api.ask({who:W.cop,text:W.hello,opts:[P.duty?[W.quit,()=>leaveDuty(W.left)]:[W.join,join],...(S.pass?[[W.have,()=>passport()]]:[]),[W.bye,()=>{}]]});
    api.bubble(p,pick(W.ok),4);
  }

  // ---------- A patrol from the street traffic stops by you and asks for the passport ----------
  let visit=null,visitT=45;
  function patrol(dt,on){
    if(!visit){
      if((visitT-=dt)>0||!on||P.stars||P.duty||check||talking||st.mode!=='foot'||t0<calm||body.y-groundAt(body.x,body.z)>4)return;visitT=.5;
      const v=cars.traffic.find(v=>v.type==='police'&&dist(v.x,v.z,body.x,body.z)<16);if(v){visit={v,t:0,done:0,man:null};}return;
    }
    const q=visit,v=q.v,end=()=>{if(q.man){people.remove(q.man);q.man.gone=true;}v.stun=0;visit=null;visitT=200;};q.t+=dt;
    if(!cars.traffic.includes(v)||q.t>60)return end();v.stun=1;v.v=Math.max(0,v.v-9*dt);
    if(!q.man){if(v.v<.6){out(q);api.bubble(q.man,pick(W.checkCry),3.5);}return;}
    const p=q.man,d=dist(p.x,p.z,body.x,body.z);
    if(q.done||P.stars||d>45||st.mode!=='foot'&&!st.car){const D=dist(p.x,p.z,v.x,v.z);if(D<2.6||q.t>50||d>90)return end();if(!on||q.done&&(q.done-=dt)>1)return;return move(p,v.x,v.z,3.4,dt);}
    if(d>1.7)move(p,body.x,body.z,d>9?7.4:4.2,dt);else{p.pose=POSE.talk(t0,p.seed);p.yaw=face(p.x,p.z,body.x,body.z);if(on&&!talking){q.done=4;q.t=0;papers(p);}}
  }

  // ---------- Serving in the police ----------
  function join(){if(!S.pass)return api.toast(W.needPass,6);if(P.stars)return api.toast(W.needClean,4);P.duty=true;api.duty(true);hero.look={...hero.look,cap:0x151a28};callT=9;api.big(W.cop,W.jobs[1],'win');api.toast(W.joined,9);draw();}
  function leaveDuty(text){P.duty=false;api.duty(false);end();const L={...hero.look};delete L.cap;hero.look=L;api.toast(text,5);draw();}
  function end(){if(!call)return;if(call.p){people.remove(call.p);call.p.gone=true;}if(call.v){const v=call.v;v.cruise=9;v.chased=0;v.stun=0;}call=null;callT=16+Math.random()*14;draw();}
  function newCall(){
    const w=net.wanted().filter(q=>dist(q.x,q.z,body.x,body.z)<1500&&!P.told?.has(q.id));if(w.length){const q=w[0];call={k:'player',id:q.id,name:q.name,t:0,text:q.name+W.player};}
    else if(Math.random()<.5&&cars.traffic.some(v=>!v.duty&&v.type!=='bus'&&!v.chase)){const L=cars.traffic.filter(v=>!v.duty&&v.type!=='bus'),v=pick(L);v.cruise=17;v.chased=1;call={k:'speed',v,t:0,hold:0,text:W.speed};}
    else{const g=cars.randomEdge(body.x,body.z,90,260);if(!g)return;const A=cars.nodes[g[0]],q=E.freeSpot(A[0]+3,A[1]+3,road),p=people.add(looks.man(Math.random),q[0],groundAt(...q)-.12,q[1],0);Object.assign(p,{kind:'man',name:'Злодій',own:1,law:1,role:'thief',ph:0});call={k:'thief',p,t:0,to:g[0],text:W.thief};}
    api.big(W.call,call.k==='player'?call.name:'','');api.toast(call.text,7);api.beep([[880,.08],[660,.08],[880,.08]],'square',.05);draw();
  }
  function won(n,who,line){const c=call;if(line)api.bubble(who,line,4);api.pay(n);api.xp(n/3);S.cop=(S.cop||0)+1;api.big(W.got,'+'+n+' '+T.money,'win');if(c.p){const p=c.p;c.p=null;p.pose=POSE.shout(0);setTimeout(()=>{people.remove(p);p.gone=true;},3500);}end();}
  const spot=()=>!call?null:call.k==='thief'?[call.p.x,call.p.z]:call.k==='speed'?[call.v.x,call.v.z]:(q=>q&&[q.x,q.z])(net.wanted().find(q=>q.id===call.id));
  function serve(dt){
    if(!call){if((callT-=dt)<0){callT=12;if(playing())newCall();}return;}
    call.t+=dt;const at=spot();if(!at||call.t>260||(call.k==='speed'&&!cars.traffic.includes(call.v))||dist(...at,body.x,body.z)>(call.k==='player'?4000:420)){api.toast(W.lost,4);if(call.k==='player')(P.told??=new Set()).add(call.id);return end();}
    const d=dist(...at,body.x,body.z);
    if(call.k==='thief'){const p=call.p,N=cars.nodes[call.to];if(call.down>0){call.down-=dt;p.pose=POSE.idle(t0,p.seed);}else if(d<130){if(dist(p.x,p.z,...N)<3.5){const L=cars.adj[call.to].map(q=>q[0]);if(L.length)call.to=L.sort((a,b)=>dist(...cars.nodes[b],body.x,body.z)-dist(...cars.nodes[a],body.x,body.z))[Math.random()<.8?0:L.length-1];}call.tired=Math.min(1,(call.tired||0)+(d<25?dt/22:0));move(p,...N,d<45?7.8-call.tired*3:2,dt);}else p.pose=POSE.idle(t0,p.seed);
      if(!st.car&&d<1.7&&Math.abs(body.y-p.y)<2)won(110,p,pick(W.cuffed));}
    else if(call.k==='speed'){const v=call.v,me=st.car;if(call.hold>0){v.stun=1;v.v=Math.max(0,v.v-9*dt);if(Math.abs(v.v)<.5&&d<9&&speed()<2){const q=E.freeSpot(v.x-Math.cos(v.h)*2.2,v.z-Math.sin(v.h)*2.2),p=people.add(looks.man(Math.random),q[0],groundAt(...q)-.12,q[1],0);Object.assign(p,{kind:'man',own:1,law:1,role:'x',yaw:face(...q,body.x,body.z)});call.p=p;won(90,p,pick(W.driver));}}else if(me&&d<11&&me.siren)if((call.near=(call.near||0)+dt)>1.6)call.hold=1;}
    else if(d<7&&speed()<9&&net.wanted().find(q=>q.id===call.id)?.sp<9){if((call.near=(call.near||0)+dt)>1){net.arrest(call.id);const n=call.name;(P.told??=new Set()).add(call.id);setTimeout(()=>P.told.delete(call?.id),90000);won(120);api.toast(W.stopped+n,5);}}
  }

  // ---------- Panel with the stars ----------
  const box=$('#law');let shown='';
  function draw(){const s=P.stars?STAR.repeat(P.stars)+'☆'.repeat(5-P.stars):'',at=spot(),n=P.stars?(hid>1?W.fading:W.seen):P.duty?(call?`${W.call}: ${at?Math.round(dist(...at,body.x,body.z))+' м':''}`:W.cop+' · '+W.jobs[1]):'',k=s+n+(hid>1?1:0);if(k===shown)return;shown=k;box.hidden=!k;box.children[0].textContent=s;box.children[1].textContent=n;box.classList.toggle('fade',hid>1);}
  // ---------- The siren: two voices up and down, louder when the car is near ----------
  function siren(AC){
    let v=0;for(const c of cars.list)if(c.siren){const d=Math.hypot(c.x-body.x,c.z-body.z);v=Math.max(v,1-d/170);}if(!AC||v<=0&&!sirenT)return;
    if(!sirenT){sirenT=FX.ready&&FX.loop('siren');if(!sirenT)return;}
    sirenT.set(E.running&&!E.room?Math.max(0,v)**2*(st.car?.siren?.35:.6):0,0,.15);
  }
  const was=cars.onCrash;cars.onCrash=(a,b,r)=>{was?.(a,b,r);if(a===st.car&&b.type==='police'&&!P.duty&&r>5)crime('cop');};
  function update(dt,t,AC){
    t0=t;siren(AC);if(arms.dead){if(P.stars)clear();return;}
    const on=playing();
    if(P.stars){
      const want=Math.min(P.stars,tiny?1:E.lite?2:3);if((spawnT-=dt)<0&&units.length<want&&on&&!talking){spawnT=3.5;send();}
      let seen=false;for(const u of [...units]){if(!cars.list.includes(u.v)){units.splice(units.indexOf(u),1);if(u.man)people.remove(u.man);continue;}if(on)chase(u,dt);if(u.see||u.man)seen=u.met=true;}
      if(on&&!talking){if(seen)hid=0;else if((hid+=dt*(units.length&&units.some(u=>u.met)?1:.4))>(P.stars>3?13:10)){hid=2;P.stars--;api.beep([[523,.06],[392,.1]],'sine',.05);if(!P.stars)clear(W.clear);}}
    }else if(units.length)for(const u of [...units])go(u);
    if(P.duty&&on)serve(dt);patrol(dt,on);
    if((seenT-=dt)<0){seenT=.25;draw();
      // people of the law who stand about: they greet and turn to you
      for(const p of statics){const d=dist(p.x,p.z,body.x,body.z);p.lookat=d<9;if(p.role==='beat'&&!p.idle&&!p.mate&&!check&&!P.duty&&!P.stars&&on&&st.mode==='foot'&&t>checkT&&t>calm&&(S.play||0)>150&&d<6){check=p;p.until=t+14;checkT=t+240;api.bubble(p,pick(W.checkCry),4);api.toast(pick(W.check),5);}
        if(p.role==='tck'&&!p.done&&on&&st.mode==='foot'&&d<5&&!P.stars&&S.reserve!==new Date().toDateString()&&(S.play||0)>150){for(const q of P.men)q.done=1;api.bubble(p,'Добрий день! Мож вас на хвильку?',4);}}
      if(check){const d=dist(check.x,check.z,body.x,body.z);if(d>18){check=null;crime('flee');}else if(t>check.until)check=null;}
      if(t>tckAt){if(tckAt)moveTck();tckAt=t+200;}}
    for(const p of statics)if(p.lookat)p.yaw=wrap(p.yaw+wrap(face(p.x,p.z,body.x,body.z)-p.yaw)*Math.min(1,dt*4));
  }
  draw();
  const S4=shut=>{const b=document.createElement('button');b.type='button';b.textContent=S.pass?W.have:W.make+' — '+W.clerk;b.onclick=()=>{shut();if(S.pass)passport();else{const [x,z]=spots.pass;api.teleport(x+1.5,z+1.5);}};return b;};
  return {S4,P,W,units,get visit(){return visit;},soon(){visitT=0;},spots,update,crime,clear,caught,talk,passport,office,get duty(){return P.duty;},get check(){return check;},get call(){return call;},join,newCall,
    siren(v){v.siren=!v.siren;},dots(){const o=units.map(u=>[u.v.x,u.v.z,Math.floor(performance.now()/250)%2?'#2f6dff':'#ff4a3a',5,false]);const s=P.duty&&spot();if(s)o.push([...s,'#ff4a3a',7,true]);if(P.duty)for(const q of net.wanted())o.push([q.x,q.z,'#ff4a3a',6,true]);o.push([...spots.police.slice(0,2),'#1b3f86',4]);return o;},
    pins(){return [[...spots.police.slice(0,2),W.signs[0]],[...spots.pass.slice(0,2),'Паспортний стіл'],[...spots.tck.slice(0,2),W.signs[2]]];}};
}
