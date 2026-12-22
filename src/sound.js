const soundtrack='__asset_song'
export function makeMusic(){
const song=new Audio()
// Geometry-only test builds intentionally omit the embedded MPEG stream.
if(!soundtrack.startsWith('data:audio'))return
song.src=soundtrack
song.loop=true;song.volume=.82;song.preload="auto"
let ac=new (window.AudioContext||window.webkitAudioContext)()
let out=ac.createGain(),comp=ac.createDynamicsCompressor();comp.threshold.value=-12;comp.ratio.value=4
out.connect(comp).connect(ac.destination);out.gain.value=.8;
let noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=noise.getChannelData(0)
for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
function source(osc,f,q=.75){
let node=osc?ac.createOscillator():ac.createBufferSource(),g=ac.createGain(),l=ac.createBiquadFilter();l.type="bandpass";l.Q.value=q;l.frequency.value=f;
if(osc){node.type='sine';node.frequency.value=f;node.connect(g)}else{node.buffer=noise;node.loop=true;node.connect(l).connect(g)}
g.gain.value=0;g.connect(out);return {node,g:g.gain,amp:g,freq:osc?node.frequency:l.frequency}
}
function tone(f,to,v,dt,delay=0,osc=true,at=.006){
let a=source(osc,f,.7),t=ac.currentTime+delay;
a.g.setValueAtTime(0,t);a.g.linearRampToValueAtTime(v,t+at);a.g.exponentialRampToValueAtTime(.00001,t+dt);a.freq.setValueAtTime(f,t);a.freq.exponentialRampToValueAtTime(to,t+dt*.58);a.node.start(t);a.node.stop(t+dt+.01)
}
let wind=source(false,410,.84),roll=source(false,1100,.95),wheels=source(true,158),floor=source(false,140,.9),scrape=source(false,1840,1.26),spinAir=source(false,1350,.72);
for(let a of [wind,roll,wheels,floor,scrape,spinAir])a.node.start()
// Engine voices are continuous so a player can listen to a flyby from rest.
// Bass stays centred. Stereo movement comes from upper harmonics and exhaust.
const motorVoices=[[173,1680,.054,.17],[83,485,.103,.33],[119,870,.069,.235]].map(([hz,band,mix,air],i)=>{
 const body=source(true,hz),overtone=source(true,hz*2.013),thrust=source(false,band,.95)
 const pan=ac.createStereoPanner?.()
 if(pan)pan.connect(out)
 for(let v of [overtone,thrust]){
  if(pan){v.amp.disconnect();v.amp.connect(pan)}
 }
 for(let v of [body,overtone,thrust])v.node.start()
 return {body,overtone,thrust,pan,hz,band,mix,air}
})
let lastMix=-1,sounding=false
function engines(scene){
 const a=ac.currentTime
 if(!scene&&!sounding)return
 if(scene&&a-lastMix<.014)return
 lastMix=a;sounding=!!scene
 for(let [i,m] of motorVoices.entries()){
  const {level,shift,pan}=scene?.[i]||{level:0,shift:0,pan:0}
  const rate=1+shift*.39
  m.body.g.setTargetAtTime(m.mix*level*(1+.26*level),a,.058)
  m.overtone.g.setTargetAtTime(.42*m.mix*level,a,.035)
  m.thrust.g.setTargetAtTime(m.air*level*(.92+.84*level),a,.049)
  if(level>0){
   m.body.freq.setTargetAtTime(m.hz*rate,a,.044)
   m.overtone.freq.setTargetAtTime(m.hz*2.013*rate,a,.044)
   m.thrust.freq.setTargetAtTime(m.band*(1+.69*shift),a,.047)
   if(m.pan)m.pan.pan.setTargetAtTime(pan,a,.038)
  }
 }
}


// The observer's telescope answers the wrist call with two short phrases.
// Steer the radio and its servo in stereo with the actual listener axis.
const replyPan=ac.createStereoPanner?.()
if(replyPan)replyPan.connect(out)
let servo=source(false,1810,2.1),carrier=source(true,148),reply=source(true,660),glass=source(true,1320)
for(let m of [servo,carrier,reply,glass]){
 if(replyPan){m.amp.disconnect();m.amp.connect(replyPan)}
 m.node.start()
}
let lastSurvey=-1,awake=false
function survey(t,side,strength,now=ac.currentTime){
 if(t<0){
  if(awake)for(let m of [servo,carrier,reply,glass])m.g.setTargetAtTime(0,now,.022)
  awake=false;return
 }
 if(awake&&now-lastSurvey<.01)return
 lastSurvey=now;awake=true
 if(replyPan)replyPan.pan.setTargetAtTime(side,now,.041)
 const ramp=(x,w)=>Math.exp(-((x/w)**2))
 let act=ramp(t-.62,.25)+ramp(t-2.56,.31)
 servo.g.setTargetAtTime((.063+.117*act)*strength,now,.022)
 servo.freq.setTargetAtTime(1460+840*act+270*Math.sin(10*t),now,.032)
 carrier.g.setTargetAtTime((.033+.012*act)*strength,now,.04)
 carrier.freq.setTargetAtTime(137+22*act+9*Math.sin(7*t),now,.022)
 let rise=0,hz=659.26
 for(let [at,f] of [[.59,659.26],[.81,987.77],[1.57,880],[1.77,1318.51],[2.52,987.77]]){
  let age=t-at;if(age<0)break
  rise=(1-Math.exp(-age*195))*Math.exp(-age*15);hz=f
 }
 reply.freq.setTargetAtTime(hz,now,.004);glass.freq.setTargetAtTime(2.004*hz,now,.004)
 reply.g.setTargetAtTime(.104*rise*strength,now,.009)
 glass.g.setTargetAtTime(.025*rise*strength,now,.008)
}

let lastStep=0
function fx(id,v=1){
if(id==='jump'){tone(4100,1350,.23,.29,0,false);tone(270,91,.15,.17)}
if(id==='land'||id==='seam'){
let a=id==='seam'?.244:v;
for(let dt of [0,.063]){let u=dt?a*.62:a;tone(181,57,.49*u,.25,dt);tone(920,4300,.52*u,.22,dt,false);tone(301,211,.13*u,.18,dt)}}
if(id==='catch'){tone(240,3600,.34,.45,0,false,.12);tone(340,821,.088,.36)}
if(id==='bell'||id==='chime')for(let f of [440,659])for(let n of [1,2,2.4,4.01])tone(f*n,f*n,.18/n,1.67/n**.4,f===440?0:.31)
if(id==='express'){tone(610,145,.41,1.56,0,false,.24);tone(279,139,.06,1.36,0,true,.151);tone(148,68,.22,.93,.06,true,.17)}
}
function update(b){
let a=ac.currentTime,v=Math.min(1.38,b.v/17),k=b.contact,c=({ice:[3650,254,.154],air:[850,77,0]})[k]||[1100,320,0]
let tuck=Math.abs(b.tuck)
spinAir.g.setTargetAtTime(.153*tuck*(.82+.18*v),a,.047)
spinAir.freq.setTargetAtTime(930+1290*tuck+490*Math.sin(b.spin),a,.052)
wind.g.setTargetAtTime(v*.062,a,.09);roll.g.setTargetAtTime(c[2]*v*(1+Math.abs(b.turn)*.47),a,.047);wheels.g.setTargetAtTime(c[2]*v*.077,a,.039)
floor.g.setTargetAtTime(v*c[2]*.74,a,.04)
scrape.g.setTargetAtTime(k==='ice'?.28*b.brake*Math.sqrt(v):0,a,.027)
scrape.freq.setTargetAtTime(810+1880*v+155*Math.sin(b.miles*2.7),a,.047)
roll.freq.setTargetAtTime(89+c[0]*v,a,.071);wheels.freq.setTargetAtTime(c[1]*(.3+.7*v),a,.093)
let mark=Math.floor(b.miles/7.8)
if(lastStep!==mark&&k==='ice'&&v>.3){tone(3700,1640,.137*v,.32,0,false,.093);tone(219,146,.023,.121)}
lastStep=mark
}
// Some browsers allow a pad to start a ride before they've received the
// gesture required for audio. Retry on that gesture at the current beat.
let on=false,denied=false,attempt=0,started=0,correction=0
function locked(){
 return on&&(denied||performance.now()-started>540&&(song.paused||ac.state!=='running'))
}
function play(t){
 if(on&&!locked())return
 let id=++attempt
 on=true;denied=false;started=performance.now();correction=0
 const failure=e=>{if(id===attempt&&e.name==='NotAllowedError')denied=true}
 ac.resume().catch(failure)
 song.currentTime=t%90;song.play().catch(failure)
}
// Only the guided tour follows the score. Absorb output startup latency
// and occasional render stalls smoothly without jumping to new poses,
// dropping physics steps or changing the pitch or speed of the music.
function tourStep(dt,next){
 if(!on||song.paused||song.seeking||song.readyState<3)return dt
 const drift=(song.currentTime-next+135)%90-45
 const offset=Math.max(0,Math.abs(drift)-.006)
 const rate=Math.min(.11,offset*1.35,.034+Math.max(0,offset-.044)*.63)
 correction+=(Math.sign(drift)*rate-correction)*(1-Math.exp(-dt*9))
 return dt*(1+correction)
}
return {fx,update,engines,survey,play,tourStep,
 seek(t){correction=0;song.currentTime=t%90},
 stop(){attempt++;on=denied=false;song.pause();ac.suspend().catch(()=>{})},
 get active(){return on&&!song.paused},
 get audible(){return on&&ac.state==='running'},
 get blocked(){return locked()}
}
}
