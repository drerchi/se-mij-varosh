// вулиця Соборності, 36: the yard side of the house. Steps to the door, forged lantern, meter and letter box after the street photograph of 2015;
// the open garage with a table and a television, and the workshop behind it, as the user described them. Called from house() in soborna.js.
// Frame of the house: x to the right, z towards the street, y up; the right wall stands at x = X.
import * as THREE from 'three';
const IRON=0x4a2f26,WHITE=0xeeece4;
export function yard36(E,{B,D,T,H,o,U,O,y,X,R,card,tint,rs}){
  const w=(x,z)=>[o[0]+U[0]*x+O[0]*z,o[1]+U[2]*x+O[2]*z],G=(x,z)=>E.groundAt(...w(x,z))-y,wall=(x0,z0,x1,z1,t)=>T.walls.push([...w(x0,z0),...w(x1,z1),y+t]);
  const bx=(Q,k,x0,x1,y0,y1,z0,z1,c,F='fblrt')=>Q.box(k,Math.min(x0,x1),y0,Math.min(z0,z1),Math.max(x0,x1),y1,Math.max(z0,z1),c,F);
  // ---------- the front: meter with its pipe, letter box
  bx(D,'metal',X-.62,X-.27,1.12,1.5,0,.14,0x33373a);bx(D,'white',X-.59,X-.45,1.2,1.45,.14,.155,0x9aa3a6,'f');bx(D,'white',X-.41,X-.31,1.2,1.45,.14,.155,0x15181a,'f');D.rod([X-.68,1.5,.03],[X-.68,3.35,.03],.018,WHITE,6,'white');
  bx(D,'metal',X-.42,X-.08,.62,.98,.78,1.02,0x2c9187);bx(D,'metal',X-.45,X-.05,.98,1.02,.75,1.05,0x237a72);bx(D,'metal',X-.36,X-.14,.86,.89,1.02,1.03,0x14403c,'f');D.rod([X-.25,-.2,.9],[X-.25,.62,.9],.025,0x237a72,6);
  // ---------- paving of the yard, laid slab by slab over the real ground
  for(let i=0;i<4;i++)for(let j=0;j<14;j++){const x0=X+.12+i*1.07,z1=-.4-j*1.13,x1=x0+1.05,z0=z1-1.11,p=(x,z)=>[x,G(x,z)+.035,z];if(i===3&&j<11)continue;B.poly('concrete',[p(x0,z1),p(x1,z1),p(x1,z0),p(x0,z0)],[0xb9b4a8,0xaea99d,0xc0bbb0,0xb3aea2][(i*3+j*5)%4]);}
  // ---------- steps along the wall, a landing, white rails and concrete balusters
  const N=5,F=.92,a=X+.02,b=X+1.27,z0=-8.5,run=.32,top=z0-run*(N-1),end=-12.5,ground=.12,rise=(F-ground)/N;
  for(let i=0;i<N;i++){const zf=z0-run*i,Y=ground+rise*(i+1);bx(B,'concrete',a,b,-.4,Y-.035,zf,i===N-1?end:zf-run,0xa29d92,'frl');bx(B,'concrete',a,b+.03,Y-.035,Y,zf+.03,i===N-1?end:zf-run,0xb9b5aa,'frt');}bx(B,'concrete',a,b,-.4,F,end-.06,end,0xa29d92,'bfrl');
  const post=(x,z,yy,h=1.02)=>{bx(B,'white',x-.05,x+.05,yy,yy+h,z-.05,z+.05,WHITE);bx(D,'white',x-.075,x+.075,yy+h,yy+h+.05,z-.075,z+.075,WHITE);};
  const baluster=(x,z,yy,h)=>{const s=(r0,r1,c=0xdcd8cc)=>D.rod([x,yy+h*r0[0],z],[x,yy+h*r0[1],z],r1,c,6,'concrete');s([0,.16],.035);s([.16,.34],.05);s([.34,.5],.034);s([.5,.68],.05);s([.68,1],.033);};
  post(b-.06,top+.06,F);post(b-.06,end+.05,F);post(a+.08,end+.05,F);post(b-.06,z0-.1,ground+rise);
  bx(B,'white',a+.03,b-.02,F+.94,F+1.0,end,end+.1,WHITE,'fblrtd');bx(D,'white',a+.03,b-.02,F+.08,F+.13,end+.01,end+.09,WHITE,'fbtd');for(let i=1;i<9;i++)baluster(a+.05+i*.127,end+.05,F+.12,.82);
  bx(B,'white',b-.11,b-.01,F+.94,F+1.0,top,end,WHITE,'fblrtd');bx(D,'white',b-.1,b-.02,F+.08,F+.13,top,end,WHITE,'lrtd');for(let z=top-.12;z>end+.1;z-=.2)baluster(b-.06,z,F+.12,.82);
  for(const [u,q] of [[.96,.05],[.1,.03]])B.rod([b-.06,ground+rise+u,z0-.1],[b-.06,F+u,top+.06],q,WHITE,4,'white');for(let i=1;i<7;i++){const t=i/7,z=z0-.1+(top+.06-z0+.1)*t;D.rod([b-.06,ground+rise+.1+(F-ground-rise)*t,z],[b-.06,ground+rise+.95+(F-ground-rise)*t,z],.017,WHITE,5,'white');}
  bx(D,'plaster',b-.3,b-.06,F,F+.2,end+.15,end+.38,0xa85a3a);for(let i=0;i<4;i++)card(D,'red',[b-.18,F+.15,end+.27],.45,.45,i*.8,.15,tint());bx(D,'wood',a+.25,a+.95,F,F+.025,-11.75,-10.95,0x6a4a34);
  // the door: brown leaf, glass, white surround
  const dz=-11.35,dw=.48;bx(B,'plaster',X,X+.05,F,F+2.2,dz-dw-.14,dz+dw+.14,0xf1ebdc,'rfbt');bx(B,'wood',X+.05,X+.085,F+.02,F+2.05,dz-dw,dz+dw,0x7a4526,'rfbt');
  for(const [y0,y1,k,c] of [[.18,.85,'wood',0x8d5530],[1.02,1.88,'glass',0xffffff]])if(k==='glass'){D.poly('glass',[[X+.09,F+y0,dz+.33],[X+.09,F+y0,dz-.33],[X+.09,F+y1,dz-.33],[X+.09,F+y1,dz+.33]],c,{uv:[[.51,0],[.74,0],[.74,1],[.51,1]]});for(const q of [-.34,0,.34])bx(D,'wood',X+.085,X+.105,F+y0,F+y1,dz+q-.02,dz+q+.02,0x6a3a20,'rfb');}else bx(D,k,X+.085,X+.105,F+y0,F+y1,dz-.33,dz+.33,c,'rfbt');
  bx(D,'shiny',X+.1,X+.13,F+.95,F+1.12,dz+.38,dz+.42,0xd8c89a);D.rod([X+.12,F+1.05,dz+.4],[X+.17,F+1.05,dz+.28],.011,0xd8c89a,5,'shiny');bx(D,'white',X+.02,X+.05,F+1.25,F+1.36,dz+.72,dz+.79,0xf4f4f0);
  // forged brackets, a glazed canopy over the landing and the lantern at the corner
  const arc=(z,q)=>{let p=null;for(let i=0;i<=7;i++){const t=i/7*Math.PI/2,s=[X+.03+Math.sin(t)*1.12,2.62+Math.cos(t)*.42+q,z];if(p)B.rod(p,s,.016,IRON,5);p=s;}for(const [r,cx,cy] of [[.13,.18,2.72],[.09,.42,2.76],[.07,.62,2.72]]){let k=null;for(let i=0;i<=9;i++){const t=i/9*5.4,m=r*(1-i*.055),s=[X+cx+Math.cos(t)*m,cy+Math.sin(t)*m,z];if(k)D.rod(k,s,.009,IRON,4);k=s;}}};
  for(const z of [-10.35,-12.35])arc(z,0);for(let i=0;i<7;i++){const f=t=>[X+.03+Math.sin(t)*1.18,2.655+Math.cos(t)*.42],p=f(i/7*Math.PI/2),q=f((i+1)/7*Math.PI/2);B.poly('white',[[p[0],p[1],-10.25],[q[0],q[1],-10.25],[q[0],q[1],-12.45],[p[0],p[1],-12.45]],0xb9cfc8);}
  D.rod([X,2.62,-9.4],[X+.55,2.72,-9.4],.013,IRON,5);D.rod([X,2.4,-9.4],[X+.36,2.68,-9.4],.011,IRON,5);D.rod([X+.5,2.72,-9.4],[X+.5,2.6,-9.4],.006,IRON,4);bx(D,'metal',X+.41,X+.59,2.56,2.6,-9.49,-9.31,IRON,'fblrtd');bx(D,'white',X+.435,X+.565,2.34,2.56,-9.465,-9.335,0xffeebc,'fblr');bx(D,'metal',X+.42,X+.58,2.31,2.34,-9.48,-9.32,IRON,'fblrtd');
  // roses by the neighbour's wall and along the paving, like in the photograph
  for(let i=0;i<16;i++)for(let k=0;k<2;k++)card(D,['red','shrub','pink','mix'][(i+k)%4],[X+4.05+R()*.45,G(X+4.3,-1-i*.72)-.03,-1-i*.72],.75+R()*.35,.7+R()*.4,R()*3,(R()-.5)*.4,tint());

  // ---------- garage, open to the street, and the workshop behind it
  const x0=X+.6,x1=X+4.45,f=-16.3,m=-21.5,e=-26.6,fl=.17,h0=2.95,h1=2.42,hz=z=>h0+(h1-h0)*(z-f)/(e-f),wc=0xd9c9a4,inn=0xe2dccb,t=.12,dx0=x1-1.12,dx1=x1-.22;
  bx(B,'concrete',x0-.05,x1+.05,-.5,fl,f+.35,e,0xa7a297,'frlbt');
  const slab=(k,c,x,za,zb,s)=>{const q=s>0?[[x,-.3,za],[x,-.3,zb],[x,hz(zb),zb],[x,hz(za),za]]:[[x,-.3,zb],[x,-.3,za],[x,hz(za),za],[x,hz(zb),zb]];B.poly(k,q,c,{along:[0,0,-s]});}; // s: side it looks to
  slab('plaster',wc,x0,f,e,-1);slab('plaster',inn,x0+t,f,e,1);slab('plaster',wc,x1,f,e,1);slab('plaster',inn,x1-t,f,e,-1);for(const x of [x0,x1-t])bx(B,'plaster',x,x+t,-.3,hz(f),f-.01,f,wc,'f');
  const across=(z,s,c,holes)=>{let x=x0+t;const Y=hz(z),q=(a,b,u,v)=>{if(b-a<.01||v-u<.01)return;B.poly('plaster',s>0?[[a,u,z],[b,u,z],[b,v,z],[a,v,z]]:[[b,u,z],[a,u,z],[a,v,z],[b,v,z]],c,{along:[s,0,0]});};for(const [a,b,u,v] of holes){q(x,a,-.3,Y);q(a,b,-.3,u);q(a,b,v,Y);x=b;}q(x,x1-t,-.3,Y);};
  const way=[[dx0,dx1,-.3,2.12]],wn=[[x0+1.1,x0+2.7,1.25,2.05]];across(m,1,inn,way);across(m-t,-1,inn,way);for(const x of [dx0,dx1])bx(B,'wood',x-.05,x+.05,fl,2.17,m-t-.02,m+.02,0x9a7a52);bx(B,'wood',dx0-.05,dx1+.05,2.12,2.2,m-t-.02,m+.02,0x9a7a52,'fbd');across(e+t,1,inn,wn);across(e,-1,wc,wn);
  {const [a,b,u,v]=wn[0];B.poly('white',[[a,u,e+.06],[b,u,e+.06],[b,v,e+.06],[a,v,e+.06]],0xc6dbe2);for(const x of [a,(a+b)/2-.03,b-.06])bx(D,'white',x,x+.06,u,v,e+.03,e+.1,WHITE);for(const q of [u,v-.06])bx(D,'white',a,b,q,q+.06,e+.03,e+.1,WHITE);}
  // roof: wavy sheets on beams, white scalloped edge towards the yard
  {const a=x0-.25,b=x1+.25,za=f+.55,zb=e-.3,Y=z=>hz(z)+.13;B.poly('slate',[[a,Y(za),za],[b,Y(za),za],[b,Y(zb),zb],[a,Y(zb),zb]],0xb4b1a8);B.poly('wood',[[a,Y(zb)-.05,zb],[b,Y(zb)-.05,zb],[b,Y(za)-.05,za],[a,Y(za)-.05,za]],0xa58660);
    for(let z=f+.3;z>e;z-=1.05)bx(D,'wood',x0,x1,hz(z)-.05,hz(z)+.08,z-.05,z+.05,0x8a6844,'fbd');const n=lite(E)?22:44;for(let i=0;i<n;i++){const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;D.poly('white',[[u,Y(za)-.05-(i%2?.1:.05),za+.01],[v,Y(za)-.05-(i%2?.05:.1),za+.01],[v,Y(za)+.03,za+.01],[u,Y(za)+.03,za+.01]],WHITE);}
    for(const [x,s] of [[a,-1],[b,1]])B.poly('wood',[[x,Y(za)-.12,za],[x,Y(zb)-.12,zb],[x,Y(zb)+.02,zb],[x,Y(za)+.02,za]],0x7a5a3e);
    rs.push({x0:a,x1:b,z0:za,z1:zb,f:(x,z)=>Y(z)});}
  // the front: brown posts, the reed screen of the photograph drawn half aside, a lifted door under the ceiling
  bx(B,'wood',x0,x0+.14,-.2,hz(f),f,f+.12,0x4a3024);bx(B,'wood',x1-.14,x1,-.2,hz(f),f,f+.12,0x4a3024);bx(B,'wood',x0,x1,hz(f)-.2,hz(f)+.02,f,f+.12,0x5a3a2a,'fbd');
  bx(B,'wood',x0+.14,x0+1.02,.1,2.5,f+.02,f+.06,0xc2a478,'fbr');for(let i=0;i<(lite(E)?26:60);i++){const q=.14+i*2.34/(lite(E)?26:60);D.rod([x0+.15,q+R()*.02,f+.075],[x0+1.01+R()*.04,q+R()*.03,f+.075],.012,[0xcdb083,0xa98a5c,0xd8c095,0x8f7148][i%4],3,'wood');}
  bx(B,'corr',x0+1.05,x1-.2,2.42,2.46,f-2.35,f-.15,0xcfcac0,'fbd');for(const x of [x0+1.02,x1-.17])D.rod([x,2.44,f-.1],[x,2.4,f-2.5],.02,0x8a8f92,5);
  const put=(k,x,z,yy,ww,h,d,c,Fc='fblrt',Q=D)=>bx(Q,k,x-ww/2,x+ww/2,fl+yy,fl+yy+h,z-d/2,z+d/2,c,Fc),can=(x,z,yy,r,h,c,k='metal')=>{D.rod([x,fl+yy,z],[x,fl+yy+h,z],r,c,10,k);const P=[];for(let i=0;i<10;i++)P.push([x+Math.cos(-i*.628)*r,fl+yy+h,z+Math.sin(-i*.628)*r]);D.poly(k,P,c);};
  const shade=(x0_,x1_,za,zb)=>D.poly('metal',[[x0_,fl+.006,za],[x1_,fl+.006,za],[x1_,fl+.006,zb],[x0_,fl+.006,zb]],0x8d887d); // soft contact patch under furniture
  // the table: oilcloth, wine from Sevlush, glasses, bread and bacon, cards
  const tx=x0+1.75,tz=-19.1;shade(tx-.85,tx+.85,tz+.5,tz-.5);put('wood',tx,tz,.72,1.6,.05,.86,0x9a6d42,'fblrtd',B);put('white',tx,tz,.771,1.5,.006,.78,0xd9e4da);for(let i=0;i<7;i++)for(let j=0;j<4;j++)if((i+j)%2)D.poly('white',[[tx-.75+i*.214,fl+.78,tz-.39+(j+1)*.195],[tx-.75+(i+1)*.214,fl+.78,tz-.39+(j+1)*.195],[tx-.75+(i+1)*.214,fl+.78,tz-.39+j*.195],[tx-.75+i*.214,fl+.78,tz-.39+j*.195]],0xb23a34);
  for(const s of [-1,1])for(const q of [-1,1])put('wood',tx+s*.68,tz+q*.33,0,.07,.72,.07,0x7a5434);const TT=.785;
  can(tx+.1,tz-.12,TT,.042,.2,0x2a3a24,'shiny');can(tx+.1,tz-.12,TT+.2,.015,.1,0x2a3a24,'shiny');can(tx-.38,tz-.05,TT,.05,.24,0x5a1a2c,'shiny');for(const [a_,b_] of [[-.55,.2],[-.1,.25],[.35,.22],[.5,-.18],[-.5,-.24]])can(tx+a_,tz+b_,TT,.027,.09,0x7a2038,'shiny');
  can(tx+.28,tz-.02,TT,.13,.015,0xf2f0ea,'white');for(let i=0;i<4;i++)put('plaster',tx+.2+i*.045,tz-.02,TT+.015,.03,.05,.1,i%2?0xf0d8cc:0xc98a7a);put('plaster',tx-.18,tz+.05,TT,.2,.09,.11,0xb07a42);put('wood',tx-.18,tz+.05,TT-.004,.32,.012,.2,0xc09a68);for(let i=0;i<5;i++)put('white',tx-.6+i*.05,tz-.05+i%2*.07,TT+i*.001,.06,.002,.09,i%2?0xf6f4ee:0xb0302c);
  // seats: a bench and stools, an old sofa along the left wall
  put('wood',tx,tz+.78,.42,1.5,.05,.28,0x8d6239,'fblrtd');for(const s of [-1,1])put('wood',tx+s*.6,tz+.78,0,.06,.42,.24,0x7a5434);for(const s of [-.42,.42]){const a_=tx+s,b_=tz-.78;can(a_,b_,.43,.17,.04,0xa8743f,'wood');for(let i=0;i<4;i++){const c=i*1.57+.78;D.rod([a_+Math.cos(c)*.16,fl,b_+Math.sin(c)*.16],[a_+Math.cos(c)*.1,fl+.43,b_+Math.sin(c)*.1],.014,0x5a4030,5);}}
  const sx=x0+t+.42;put('plaster',sx,-20.55,.12,.8,.3,1.55,0x6a5244,'fblrt',B);put('plaster',sx-.3,-20.55,.42,.22,.42,1.55,0x74594a);for(const q of [-.7,.7])put('plaster',sx,-20.55+q,.42,.8,.18,.16,0x74594a);for(const q of [-.33,.33])put('plaster',sx+.08,-20.55+q,.42,.56,.1,.62,0x8a6c58);put('plaster',sx-.05,-20.95,.52,.2,.3,.34,0xb84a3a);
  // on the back wall: television on a bracket, shelf with jars, calendar, clock; by the right wall an old fridge and crates of grapes
  const tv=[x0+1.85,1.72,m+.07];put('metal',tv[0],m+.035,tv[1]-fl-.42,1.36,.84,.06,0x101214);put('metal',tv[0],m+.05,tv[1]-fl-.5,.3,.05,.05,0x101214);
  put('wood',tv[0],m+.15,.62,1.5,.04,.3,0x8d6239);put('metal',tv[0]-.35,m+.16,.66,.42,.07,.22,0x1b1d20);for(let i=0;i<4;i++)can(tv[0]+.1+i*.15,m+.16,.66,.055,.17,[0x8a2f2a,0xc8a03a,0x5a7a3a,0xb0522a][i],'shiny');
  put('white',x0+.62,m+.02,1.35,.34,.5,.012,0xf3f0e6);put('white',x0+.62,m+.03,1.62,.3,.2,.012,0x4f7f9a);for(let i=0;i<4;i++)put('white',x0+.62,m+.03,1.4+i*.05,.28,.012,.01,0x6a6a66);
  const fx=x1-t-.34;put('white',fx,-17.35,.03,.62,1.42,.6,0xe9e6da,'fblrt',B);put('metal',fx-.31,-17.35,1.02,.015,.01,.58,0x9a9a92,'l');put('shiny',fx-.33,-17.12,1.1,.02,.22,.02,0xc9ccca);put('shiny',fx-.33,-17.12,.7,.02,.24,.02,0xc9ccca);put('wood',fx,-17.35,1.45,.4,.22,.3,0x5a3a26);
  for(let k=0;k<2;k++)for(let j=0;j<2-k;j++){const z=-18.35-j*.5,Y=k*.27;for(let s=0;s<3;s++){put('wood',fx-.24,z,Y+.02+s*.08,.02,.06,.44,0xc0986a);put('wood',fx+.24,z,Y+.02+s*.08,.02,.06,.44,0xc0986a);}for(const q of [-.21,.21])put('wood',fx,z+q,Y+.02,.48,.22,.02,0xb08a5c);put('wood',fx,z,Y,.48,.02,.44,0xa88254);for(let i=0;i<5;i++)card(D,'grape',[fx+(R()-.5)*.3,fl+Y+.12,z+(R()-.5)*.25],.36,.22,R()*6,.5,tint());}
  can(fx,-20.1,0,.24,.62,0x7a5232,'wood');for(const q of [.1,.32,.52]){D.rod([fx,fl+q,-20.1],[fx,fl+q+.03,-20.1],.25,0x3a3a3a,12);}
  D.rod([tx,hz(tz)-.05,tz],[tx,2.18,tz],.006,0x1a1a1a,4);can(tx,tz,1.94,.11,.08,0x3f6a5a);can(tx,tz,1.89,.045,.05,0xfff3cc,'white');
  // ---------- workshop: bench with a vice, tools on the board, drill, grinder, tyres, timber, tins
  const bz=e+t+.36;shade(x0+t,x1-t,bz+.4,e+t);put('wood',(x0+x1)/2-.1,bz,.82,3.2,.07,.68,0x9d7447,'fblrtd',B);for(const x of [x0+.4,x0+1.75,x1-.75])for(const q of [-.26,.26])put('wood',x,bz+q,0,.09,.82,.09,0x7a5434);put('wood',(x0+x1)/2-.1,bz,.22,3.1,.03,.56,0x8a6844);
  const vx=x0+.75;put('metal',vx,bz+.22,.89,.16,.1,.26,0x2f5f8a);put('metal',vx,bz+.3,.99,.2,.07,.05,0x2a5580);put('metal',vx,bz+.4,.99,.2,.07,.05,0x2a5580);D.rod([vx,fl+.96,bz+.42],[vx,fl+.96,bz+.6],.014,0x8d9092,5);D.rod([vx-.12,fl+.96,bz+.58],[vx+.12,fl+.96,bz+.58],.008,0x8d9092,5);
  const gx=x1-1.15;put('metal',gx,bz,.89,.2,.06,.18,0x2c6a4a);D.rod([gx-.12,fl+1.05,bz],[gx+.12,fl+1.05,bz],.07,0x2c6a4a,10);for(const s of [-.2,.2])D.rod([gx+s-.015,fl+1.05,bz],[gx+s+.015,fl+1.05,bz],.1,0x9a958c,14,'concrete');
  put('plaster',x0+t+.025,-23.7,1,.03,1,2.3,0xc9ad7a,'r');for(let i=0;i<13;i++){const z=-22.7-i*.165,Y=fl+1.86-(i%3)*.12,L=.2+((i*7)%5)*.07,q=x0+t+.06,c=[0x8d9092,0xb23a2c,0x2f5f8a,0x8d6239][i%4];D.rod([q,Y,z],[q,Y-L,z],.011,0x9a9d9f,5,'shiny');D.rod([q,Y-L,z],[q,Y-L-.13,z],.018,c,6,'wood');if(i%3===0)put('metal',q,z,Y-fl-.02,.03,.05,.13,0x5a5d60);if(i%3===1){D.rod([q,Y,z-.03],[q,Y+.05,z+.03],.012,0x9a9d9f,4,'shiny');}}
  for(let k=0;k<2;k++){const Y=1.42+k*.42;put('wood',x1-t-.13,-24.1,Y,.24,.03,2.3,0x8d6239);for(let i=0;i<9;i++){const c=[0xe8e4d6,0x2f6fae,0xc8322c,0xe2b23a,0x3f7f4a,0x8a8d90][(i*5+k)%6],z=-23.15-i*.24;i%4===3?put('wood',x1-t-.13,z,Y+.03,.18,.13,.2,0xb08a5c):can(x1-t-.13,z,Y+.03,.07+.015*(i%2),.14+.04*(i%3),c);}}
  for(let j=0;j<4;j++){const Y=fl+j*.19+.095,q=x1-t-.38,z=-22.85;for(let i=0;i<12;i++){const u=i*.5236,v=u+.5236,p=(g,r,yy)=>[q+Math.cos(g)*r,yy,z+Math.sin(g)*r];D.poly('metal',[p(v,.31,Y-.09),p(u,.31,Y-.09),p(u,.31,Y+.09),p(v,.31,Y+.09)],0x1d1e20);D.poly('metal',[p(v,.31,Y+.09),p(u,.31,Y+.09),p(u,.18,Y+.07),p(v,.18,Y+.07)],0x2a2b2d);D.poly('metal',[p(u,.18,Y-.07),p(v,.18,Y-.07),p(v,.18,Y+.07),p(u,.18,Y+.07)],0x111213);}}
  // pillar drill in the corner, gas bottle, compressor, planks against the wall, stool
  const px=x0+t+.38,pz=-25.1;put('metal',px,pz,0,.4,.05,.45,0x3f5a4a);D.rod([px-.08,fl,pz],[px-.08,fl+1.7,pz],.035,0xa9acae,8,'shiny');put('metal',px+.04,pz,.95,.34,.035,.34,0x4a4d50);put('metal',px+.02,pz,1.4,.26,.32,.22,0x2f7a5a);D.rod([px+.1,fl+1.4,pz],[px+.1,fl+1.16,pz],.018,0xb9bcbe,6,'shiny');for(let i=0;i<3;i++)D.rod([px+.1,fl+1.52,pz+.12],[px+.1+Math.cos(i*2.1)*.2,fl+1.52+Math.sin(i*2.1)*.2,pz+.16],.008,0xb9bcbe,4);
  can(x0+t+.24,-22.05,0,.14,.95,0x2f62a8);can(x0+t+.24,-22.05,.95,.05,.1,0x9a9d9f);D.rod([x1-1.35,fl+.36,-23.9],[x1-1.35,fl+.36,-24.6],.17,0xc8322c,12);put('metal',x1-1.35,-24.25,.53,.2,.2,.3,0x2a2c2e);for(const q of [-23.98,-24.5])for(const s of [-.12,.12])D.rod([x1-1.35+s,fl,q],[x1-1.35+s,fl+.25,q],.012,0x2a2c2e,4);
  for(let i=0;i<5;i++)D.box('wood',x0+t+.04+i*.05,fl,m-.62-.12*i,x0+t+.075+i*.05,fl+2.0-i*.12,m-.5-.12*i,[0xc39a66,0xb08856,0xcfa878][i%3]);can(x0+1.9,-24.7,.45,.17,.04,0x8d6239,'wood');for(const c of [.5,2.6,4.7])D.rod([x0+1.9+Math.cos(c)*.17,fl,-24.7+Math.sin(c)*.17],[x0+1.9+Math.cos(c)*.1,fl+.45,-24.7+Math.sin(c)*.1],.013,0x4a4d50,5);
  D.rod([x0+2,hz(-24.4),-24.4],[x0+2,2.1,-24.4],.006,0x1a1a1a,4);bx(D,'white',x0+1.4,x0+2.6,2.05,2.1,-24.46,-24.34,0xfff8e4,'fblrd');
  // ---------- what stops the player, and where the feet stand
  wall(x0,f,x0,e,2.6);wall(x1,f,x1,e,2.6);wall(x0,e,x1,e,2.5);wall(x0,m,dx0,m,2.6);wall(dx1,m,x1,m,2.6);wall(x0,f+.05,x0+1.05,f+.05,2.6);
  const solid=(a_,b_,c,d,h)=>{wall(a_,c,b_,c,h);wall(a_,d,b_,d,h);wall(a_,c,a_,d,h);wall(b_,c,b_,d,h);};solid(tx-.78,tx+.78,tz-.42,tz+.42,fl+.78);solid(fx-.33,fx+.33,-17.65,-17.05,fl+1.5);solid(x0+t,sx+.42,-21.35,-19.75,fl+.45);solid(x0+t,x1-.4,bz-.3,bz+.34,fl+.9);
  wall(b-.02,z0-.1,b-.02,end,F+1);wall(a,end,b,end,F+1);wall(a,end-.06,b,end-.06,F);
  (E.steps||=[]).push((wx,wz)=>{const q=wx-o[0],r=wz-o[1],x=q*U[0]+r*U[2],z=q*O[0]+r*O[2];if(x>x0-.05&&x<x1+.05&&z<f+.35&&z>e)return y+fl;if(x>a-.1&&x<b+.05&&z<z0+.05&&z>end-.05)return y+(z<top?F:ground+rise*(1+Math.floor((z0-z)/run)));return -1e9;});
  // ---------- the television: four pictures of a football match on one sheet, changed by moving the sheet
  const c=document.createElement('canvas');c.width=512;c.height=288;const g=c.getContext('2d');
  for(let i=0;i<4;i++){g.save();g.translate(i%2*256,(i>>1)*144);g.beginPath();g.rect(0,0,256,144);g.clip();for(let k=0;k<9;k++){g.fillStyle=k%2?'#3f8f3c':'#4a9e45';g.fillRect(k*32-i*7,0,32,144);}g.fillStyle='#6a7078';g.fillRect(0,0,256,26);for(let k=0;k<150;k++){g.fillStyle=['#c84a3a','#e8e0d0','#3a5a9a','#e0b040'][k%4];g.fillRect(k*37%256,3+k*13%20,3,3);}
    g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2;g.beginPath();g.moveTo(128-i*7,26);g.lineTo(118-i*7,144);g.moveTo(0,32);g.lineTo(256,32);g.stroke();g.beginPath();g.ellipse(122-i*7,84,42,24,0,0,7);g.stroke();
    for(let k=0;k<11;k++){const x=(k*47+i*(k%3*5-4)+30)%240+8,Y=46+k*29%82,s=k%2;g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-1,Y+13,9,3);g.fillStyle=s?'#f2d230':'#e8ecf4';g.fillRect(x,Y,6,7);g.fillStyle=s?'#2a5ab0':'#b03030';g.fillRect(x,Y+7,6,4);g.fillStyle='#d8a888';g.fillRect(x+1,Y-4,4,4);g.fillRect(x+(i%2),Y+11,2,4);g.fillRect(x+4-(i%2),Y+11,2,4);}
    g.fillStyle='#fff';g.beginPath();g.arc(100+i*17,92-i*6,3,0,7);g.fill();g.fillStyle='rgba(10,20,40,.82)';g.fillRect(8,8,104,17);g.fillStyle='#fff';g.font='700 12px Arial,sans-serif';g.fillText('СЕВЛЮШ 2 : 1 ХУСТ',12,21,96);g.restore();}
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.repeat.set(.5,.5);const scr=new THREE.Mesh(new THREE.PlaneGeometry(1.26,.71),new THREE.MeshBasicMaterial({map:tex,color:0xd8d8d8}));
  const p=w(tv[0],tv[2]);scr.position.set(p[0],y+tv[1],p[1]);scr.rotation.y=Math.atan2(O[0],O[2]);T.extra.push(scr);
  T.tick=n=>{const i=Math.floor(n/24)%4;tex.offset.set(i%2*.5,i>>1?0:.5);};
}
const lite=E=>!!E.lite;
