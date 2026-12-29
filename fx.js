// Real recordings (CC0, freesound.org; cut by citytools/sounds.py). One shelf for everybody: FX.play(name, loudness, speed), FX.loop(name).
const DIR='./snd/',B={};let AC=null,out=null,bus=null,low=false,info=null,started=false;
export const FX={
  ready:false,get out(){return out;},get bus(){return bus;},
  // While the radio plays, everything else steps back.
  duck(on){if(!bus||on===low)return;low=on;bus.gain.setTargetAtTime(on?.22:1,AC.currentTime,on?.35:.6);},
  // Another town, another sound card: the recordings themselves stay.
  reset(){started=false;AC=out=bus=null;low=false;this.ready=false;},
  load(ac){
    if(started||!ac)return;started=true;AC=ac;out=AC.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=5;bus=AC.createGain();out.connect(bus).connect(AC.destination);
    if(info&&Object.keys(info).every(k=>B[k])){this.ready=true;return;}
    const get=async(f,n=0)=>{try{const r=await fetch(DIR+f);if(!r.ok)throw new Error(f+' '+r.status);return r;}catch(e){if(n>3)throw e;await new Promise(q=>setTimeout(q,2000*(n+1)));return get(f,n+1);}};
    // the callback form of decodeAudioData is the one that every iPhone knows
    get('fx.json').then(r=>r.json()).then(async j=>{info=j;await Promise.all(Object.keys(j).map(k=>get(k+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).then(b=>{B[k]=b;}).catch(e=>console.warn('sound',k,e?.message))));this.ready=true;}).catch(e=>{console.warn('sounds',e.message);started=false;});
  },
  // vol 0..1, rate = speed and pitch, pan -1..1; d = seconds from now
  play(k,vol=.5,rate=1,pan=0,d=0,off=0,len){const b=B[k];if(!b||!AC||vol<=.004)return null;const s=AC.createBufferSource(),g=AC.createGain(),t=AC.currentTime+d;s.buffer=b;s.playbackRate.value=rate;g.gain.value=Math.min(1,vol);let to=s.connect(g);if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));to=to.connect(p);}to.connect(out);len?s.start(t,off,len):s.start(t,off);return s;},
  loop(k,to){const b=B[k];if(!b||!AC)return null;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.loop=true;s.loopStart=.15;s.loopEnd=.15+info[k].L;g.gain.value=0;s.connect(g).connect(to||out);s.start(0,.15+Math.random()*info[k].L*.9);
    return {s,g,set(vol,rate,q=.08){const t=AC.currentTime;g.gain.setTargetAtTime(vol,t,q);if(rate)s.playbackRate.setTargetAtTime(rate,t,q);}};},
  step(ground,vol,pan=0){const k=ground==='green'?'grass':'stone',q=info?.[k];if(!q||!B[k])return;this.play(k,vol,.9+Math.random()*.2,pan,0,Math.floor(Math.random()*q.n)*q.d,q.d*.93);},
};

﻿import * as T from 'three';


// Shared by the street, sky, headlights and acoustics. A preset can change during play.
export const weather={wet:{value:0},rain:{value:0},dusk:{value:0},clock:{value:0},
  beams:{value:new T.Vector4()},beamY:{value:-1e6},intensity:{value:0}};
// The town is always sunny (the owner's wish): the values above stay at zero, there is nothing to choose in the menu.
export function atmosphere(E,dir,settings,sky){
  const {scene,params,hemi,sun}=E,w=weather;let level;
  for(const [id,u] of Object.entries({uWet:w.wet,uStorm:w.rain,uGold:w.dusk,uClock:w.clock}))sky[id]=u;
  try{localStorage.removeItem('varosh-weather');}catch{}
  function update(dt){
    w.clock.value+=dt;if(E.room){level='room';return;}if(level===E.level)return;level=E.level;
    const L=settings[level==='ultra'?'ultra':'std'],xy=Math.sqrt((1-.616*.616)/(.527**2+.586**2));
    dir.set(.527*xy,.616,.586*xy);E.shadowsChanged();
    sun.color.set(level==='ultra'?0xffe6bd:0xfff0d8);sun.intensity=+(params.get('sun')||L.sun);
    hemi.intensity=L.hemi;hemi.color.set(0xcfd6df);hemi.groundColor.set(0x8a7d66);scene.fog.color.setRGB(.7,.81,.89);
    E.gfx?.shiftProbe();if(level==='ultra'&&E.gfx)E.gfx.film.uniforms.uExp.value=.86;
  }
  return {update};
}

// The road reflects two cut-off beams. World coordinates keep them attached to the front axle.
export function headlamps(car){
  const w=weather;
  if(!car||car.T.air||car.type==='bike'){w.intensity.value=0;return;}
  const dx=Math.sin(car.h),dz=-Math.cos(car.h);
  w.beams.value.set(car.x+dx*car.len*.48,car.z+dz*car.len*.48,dx,dz);
  w.beamY.value=car.y;
  w.intensity.value=.1+.64*w.rain.value+.42*w.dusk.value+.14*w.wet.value;
}

// Sound sources stay on a street corner instead of following the listener.
export function streetSound(E){
  let ac,road,drips,wetMix,early,echo,clock=0,next=7,nextStep=0;
  const forward=new T.Vector3(),ear=E.camera.position;
  function init(ctx){
    ac=ctx;
    const makeup=ac.createGain();makeup.gain.value=0;makeup.connect(FX.out);wetMix=makeup;
    // Wide rain bed and individual drops. Wind and rain use generated noise, no music.
    const seconds=6,b=ac.createBuffer(2,ac.sampleRate*seconds,ac.sampleRate);
    for(let side=0;side<2;side++){
      const ch=b.getChannelData(side);
      let prev=0;
      for(let j=0;j<ch.length;j++){
        prev=.65*prev+.35*(Math.random()*2-1);
        ch[j]=prev*.23;
      }
      for(let j=0;j<2100;j++){
        const s=Math.floor(Math.random()*(ch.length-1300)),pitch=(1700+Math.random()*4000)*6.283/ac.sampleRate;
        for(let l=0;l<900;l++)ch[s+l]+=.075*Math.sin(l*pitch*(1+l*.00021))*Math.exp(-l/170);
      }
    }
    const source=ac.createBufferSource();source.buffer=b;source.loop=true;
    drips=ac.createBiquadFilter();drips.type='lowpass';source.connect(drips).connect(makeup);source.start();
    // Two short, non-feedback reflections for the existing recorded effects.
    early=ac.createGain();early.gain.value=0;
    echo=ac.createBiquadFilter();echo.type='lowpass';echo.frequency.value=3000;
    FX.out.connect(echo).connect(early);
    for(const [sec,side] of [[.039,-.76],[.071,.68]]){
      const delay=ac.createDelay(.2);delay.delayTime.value=sec;
      const p=ac.createStereoPanner?.()||ac.createGain();if(p.pan)p.pan.value=side;
      early.connect(delay).connect(p).connect(FX.bus);
    }
    road=ac.createBiquadFilter();road.type='highpass';road.frequency.value=1350;
    const spray=ac.createGain();spray.gain.value=0;source.connect(road).connect(spray).connect(FX.out);
    road=spray;
  }
  return (ctx,dt,active,st,ped)=>{
    if(!ctx||!FX.ready)return;
    if(!ac)init(ctx);
    const inside=!!E.room,car=st.car,now=ctx.currentTime,on=active&&!document.hidden;
    const storm=weather.rain.value,speed=car?Math.abs(car.v):0;
    wetMix.gain.setTargetAtTime(on?storm*(inside?.24:car?.48:.78):0,now,.28);
    drips.frequency.setTargetAtTime(inside?950:car?2300:9400,now,.12);
    road.gain.setTargetAtTime(on&&car&&!car.T.air?weather.wet.value*Math.min(1,speed/25)*.5:0,now,.12);
    early.gain.setTargetAtTime(on?inside?.105:car?.027:.048:0,now,.25);
    echo.frequency.setTargetAtTime(inside?1900:3900,now,.3);
    if(!on||inside)return;
    clock+=dt;E.camera.getWorldDirection(forward);
    const pan=(x,z,d)=>Math.max(-1,Math.min(1,(-forward.z*x+forward.x*z)/Math.max(.5,d)));
    if(clock>nextStep&&!car){
      nextStep=clock+.095;
      for(const p of ped){
        if(p.hidden||p.gone||!(p.spd>.6)||p.fall>0)continue;
        const x=p.x-ear.x,z=p.z-ear.z,d=Math.hypot(x,z);
        if(d>8||clock<(p.soundStep||0))continue;
        p.soundStep=clock+Math.min(.59,.71/Math.max(1,p.spd));
        FX.step(E.surfaceAt(p.x,p.z),.105/(1+d*.6),pan(x,z,d));
      }
    }
    if(clock>next){
      next=clock+34+Math.random()*26;
      if(E.home.dir)return;
      const bells=[[-32,-44],[-220,-42],[-589,-45],[331,-4]];
      for(const [x,z] of bells){
        const dx=x-ear.x,dz=z-ear.z,d=Math.hypot(dx,dz);
        if(d>145)continue;
        const vol=.27*(1-d/145)*(car?.46:1);
        FX.play('bell',vol,.71,pan(dx,dz,d),d/343);
        FX.play('bell',vol*.76,.7,pan(dx,dz,d),1.85+d/343);
        break;
      }
    }
  };
}
