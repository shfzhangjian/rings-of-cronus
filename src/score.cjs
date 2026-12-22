// "PERIAPSIS" • Original 52-bar instrumental for Rings of Cronus. 48 kHz stereo.
const fs=require('fs'),{sin,cos,exp,tanh,pow,abs,PI,max,min,floor,sqrt}=Math;
const sr=48000,N=sr*90,beat=90/208,pi=PI,tau=2*pi,hz=n=>440*2**((n-69)/12),cl=x=>max(0,min(1,x)),ch=()=>[new Float32Array(N),new Float32Array(N)]
let seed=774252,noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
let drums=ch(),music=ch(),tape=ch(),fx=ch(),room=ch()
function play(bus,start,duration,amp,pan,fn){
let j=Math.round(start*sr),n=Math.min(N-j,Math.round(duration*sr)),l=amp*sqrt(.5-pan*.5),r=amp*sqrt(.5+pan*.5)
for(let i=0;i<n;i++){let x=fn(i/sr,i)*min(1,(n-i)/110);if(i+j<0)continue;bus[0][j+i]+=x*l;bus[1][j+i]+=x*r}
}
function hiss(bus,start,dur,amp,pan,lo,hi,atk=0,tail=3){
let a=0,b=0,c=0,u=1-exp(-tau*lo/sr),v=1-exp(-tau*hi/sr)
play(bus,start,dur,amp*sqrt(sr/(hi-lo)),pan,t=>{let n=noise();a+=(n-a)*u;b+=(n-b)*v;c+=(b-a-c)*v;return c*min(1,t/(atk+.0001))*exp(-tail*t/dur)})
}
function hit(bus,start,dur,amp,pan,f,pitch=0,drop=34,dec=6){
play(bus,start,dur,amp,pan,t=>sin(tau*(f*t+pitch*(1-exp(-drop*t))/drop))*exp(-t*dec/dur)*min(1,t*900))
}
function kick(t,v=1){
play(drums,t,.42,.88*v,0,x=>tanh(1.7*sin(tau*(46*x+3.46*(1-exp(-37*x))+1.14*(1-exp(-140*x))))*exp(-x*10.4))*min(1,x*1590))
hiss(drums,t,.026,.26*v,.03,1000,9100)
}
function snare(t,v=1){
hit(drums,t,.197,.38*v,.06,171,117,35)
hit(drums,t+.006,.14,.12*v,-.14,326,62)
for(let i=0;i<3;i++)hiss(drums,t+i*.0092,.042,.207*v,(i-1)*.52,1100,6900)
hiss(drums,t+.019,.27,.25*v,.06,860,9000,.002,4.59)
hiss(tape,t+.049,.245,.052*v,-.27,1900,7400)
}
function hat(t,v=1,dur=.074,p=.22){
hiss(drums,t,dur,.145*v,p,6400,15600,.0004,5)
for(let x of [7106,8247,10122])hit(drums,t,dur*.87,.016*v,p,x)
}
function bass(t,n,l,v){
let f=hz(n);play(music,t,l*beat,.49*v,0,x=>{
let a=tau*(x*f+.052*(1-exp(-57*x)))
let y=sin(a)+.489*sin(2*a+.13)+.18*sin(3*a)*exp(-x*6)+.25*sin(4*a+.24)*exp(-x*11)
return min(1,x*160)*cl((l*beat-x)*28)*(.71+.29*exp(-7*x))*tanh(1.47*y)})
}
function strings(t,n,d,amp,p){
let f=hz(n),ph=noise()*pi;
play(tape,t,d,amp,p,x=>{
let a=tau*f*x+.14*sin(x*19+ph),b=tau*f*1.0043*x+ph
return (sin(a)+sin(b)+.4*sin(2*a+.2)+.32*sin(2*b)+.21*sin(3*a)+.11*sin(4*b))*min(1,x*6)*cl((d-x)*3.3)*(.7+.3*exp(-x*2))})
}
// a short plucked string with a pick transient and detuned pair
function guit(t,n,d,amp,p,tone=.5){
let f=hz(n),len=sr/f-.5,buffer=new Float32Array(Math.round(len)),l=buffer.length
for(let j=0;j<l;j++)buffer[j]=noise()*.42+sin(j/l*tau)*.72+.21*sin(j/l*tau*2)
let b=0,a=0;
play(tape,t,d,amp,p,(x,i)=>{
let j=i%l;let s=buffer[j];let next=s*(1-tone)+b*tone;b=s;buffer[j]=next*.9965;
a+=.55*(s-a);return tanh(a*1.4)*exp(-x*1.9)*cl((d-x)*18)*cl(x*600)})
}
function lead(t,n,d,amp,p){
let f=hz(n);play(tape,t,d,amp,p,x=>{
let a=tau*f*x+.13*sin(33*x)*cl(6*x),b=tau*f*1.002*x;
return (sin(a+.67*sin(2*a)*exp(-x*8))+.43*sin(b)+.26*sin(a*2.995)*exp(-x*7)+.17*sin(a*2.007))*exp(-3*x)*min(1,x*133)*cl((d-x)*8)})
}

function signal(t,n,d,g,p){
let f=hz(n)
play(tape,t,d,g,p,x=>{
let a=tau*f*x+.075*sin(32*x)*cl(4*x),b=tau*f*x*.997+.12*sin(7*x),c=tau*f*x*1.004
let m=cl((d-x)*6.5)*cl(x*41)*(.55+.45*exp(-x*4.4))
let l=sin(a)+.21*sin(2*a)+.11*sin(4*a)+.22*sin(3*c)+.41*sin(b)+.37*sin(c+.31)
return tanh(l)*m
})
}
function stringsUp(t,n,d,v,p){
let f=hz(n)
play(tape,t,d,v,p,x=>{
let a=tau*f*x+.12*sin(x*27)
let w=.75+.25*sin(2*pi*x/beat)
return w*cl(x*3)*cl((d-x)*4.2)*(sin(a)+.5*sin(a*1.002)+.37*sin(2*a+.19)+.2*sin(3*a+.16)+.139*sin(4*a))
})
}
// Open voicings around F-sharp minor. The eight-bar phrase returns over the drum change at the shipyard.
let harmony=[
[30,49,54,57,61,68],[30,49,54,57,64,68],[26,50,54,57,61,66],[28,47,52,56,59,64],
[33,49,52,57,61,64],[32,47,52,56,59,66],[26,50,54,57,61,66],[28,47,52,56,59,63]]
let answer=[
[0,73,.64],[.76,76,.58],[1.5,78,1.42],[3.26,76,.36],[3.75,73,.36],
[4.51,69,1.11],[6.02,68,.48],[6.76,69,1.1],
[8,66,.66],[8.77,69,.65],[9.52,73,1.31],[11.28,71,.56],
[12,68,.85],[13,71,.54],[13.74,73,.66],[14.5,68,.55],[15.25,71,.54]]
for(let bar=0;bar<52;bar++){
let T=x=>(bar*4+x)*beat,soft=(bar>=26&&bar<31)||(bar===49),build=[3,11,19,25,30,39,41,48].includes(bar),lift=bar>=31&&bar<49
let [root,...c]=harmony[bar%8]
if(bar===49){root=26;c=[50,54,57,61,69]}
if(bar===50){root=28;c=[52,56,59,64,71]}
if(bar===51){root=30;c=[49,54,57,61,68]}
for(let j=0;j<c.length;j++)strings(T(0)+j*.008,c[j],2.08,(soft?.086:.052),-.74+j*.37)
if(bar%4===0||lift)stringsUp(T(0),root+12,1.85,.092,.11)
let pattern=(soft?[0]:lift?[0,1,2,3]:bar%2?[0,.76,1.51,2.77]:[0,1.51,2.01,2.74])
if(bar===51)pattern=[0]
for(let k of pattern)kick(T(k),k%1?.69:soft?.67:1.04)
if(!soft&&bar<51){
for(let j of [1,3])snare(T(j)+.011,.86)
if(bar%2===1&&!build){snare(T(1.76),.19);snare(T(3.76),.26)}
for(let i=0;i<16;i++){
if((i%2&&!lift&&bar%2)||i>11&&build)continue
let a=i%4==2
hat(T(i*.25)+(i%2?.009:0),i%2?.362:a?.84:.591,a?.181:.064,i%2?-.37:.37)}
}else if(soft){snare(T(2),.492);for(let j of [.5,1.5,2.5,3.5])hat(T(j),.346,.139,j>2?.6:-.6)}
if(build){
for(let j=0;j<8;j++)snare(T(3+j*.125),.042+.073*j)
hiss(tape,T(0),1.812,.2,.1,220,5300,1.56,1.28)
play(music,T(0),1.731,.098,.17,x=>sin(tau*hz(root+12)*(x+.423*x*x))*cl(x*.91)*cl((1.731-x)*16))
}
if(bar===0||[4,12,20,26,31,34,40,42,50,51].includes(bar)){
hiss(drums,T(0),1.69,.176,.35,3900,13700,.003,5);hit(tape,T(0),1.24,.264,-.11,82,229,23)
hit(music,T(0),1.31,.27,0,42,123,17)
}
if(soft||bar===51)bass(T(.01),root,3.5,.75)
else if(lift)for(let k=0;k<4;k++){
bass(T(k+.119),root,.54,.91);bass(T(k+.72),root+(k%2?12:7),.248,.6)}
else for(let [k,u,d] of [[0,0,.7],[.78,12,.25],[1.24,0,.56],[1.86,7,.16],[2.12,0,.59],[2.78,0,.63],[3.52,12,.24],[3.78,7,.19]])bass(T(k),root+u,d,u?.66:.97)
let notes=[0,2,3,1,2,4,2,3,0,2,1,3,4,1,2,3]
for(let j=0;j<16;j++){
if(j%2&&(soft||bar%4<2&&!lift))continue
let i=notes[j],k=c[i]+(i<3?12:0)
lead(T(j*.25)+(j%2?.013:0),k,soft?.74:.288,j%2?.047:soft?.114:.077,.56*cos(1.13*j))
if(j%4===0&&!soft)guit(T(j*.25)+.02,k-12,.33,.083,-.6)
}
if(lift||bar%8===0)for(let x of [.5,1.5,2.5,3.5]){
for(let j=0;j<3;j++)signal(T(x)+j*.013,c[j],.17,.064,(j-1)*.52)
}
}
for(let bar of [0,4,8,16,20,31,35,42,46]){
for(let [d,n,l] of answer){
if(bar===46&&d>11.75)continue
if(bar===4||bar===20||bar===35)n=d<3?n+(n===78?3:2):n
let t=(bar*4+d)*beat
signal(t,n-12,l*beat+.106,.211,-.22)
lead(t+.012,n,l*beat+.246,.129,.13)
if(bar>=31)signal(t+.008,n,l*beat+.178,.094,.32)
}}
for(let a of [12,24,32,40,44]){
 for(let j=0;j<8;j++){
 let t=(a*4+j*2)*beat,n=([61,61,64,61,59,57,56,59])[j]
 if(a===12||a===44)n=([61,64,64,59,57,61,59,56])[j]
 stringsUp(t,n,1.64,.073,j%2?.59:-.59)
 if(j%2===0)signal(t-.001,n-12,1.655,.076,.31)
 }}
for(let [x,n] of [[49,69],[49.5,73],[50,76],[50.5,80],[51,78]]){lead(x*4*beat,n,1.42,.156,.13);stringsUp(x*4*beat,n-12,1.72,.123,-.31)}
function echoes(buf,amount,ht){
for(let d of [beat*.75,beat*1.5,.0471,.0697,.1179]){
let j=Math.round(d*sr),a=0,b=0,g=d>.25?amount:ht
for(let i=j;i<N;i++){a+=.31*(buf[0][i-j]-a);b+=.32*(buf[1][i-j]-b);buf[0][i]+=b*g;buf[1][i]+=a*g}
}}
echoes(tape,.216,.135)
for(let c=0;c<2;c++)for(let i=0;i<N;i++){
let dip=.43+.57*cl((i/sr/beat%1)*2.65)
music[c][i]=tanh(drums[c][i]+dip*(music[c][i]+tape[c][i]))*.81}
let events=JSON.parse(fs.readFileSync('line.json','utf8'))
// The Ascendant mix uses the listener pose, skate distance and passing
// vehicles sampled in Watch. Keep the original instrumental untouched.
const spatial=process.argv.includes('--ascendant')
const motion=spatial?JSON.parse(fs.readFileSync('ascendant-motion.json','utf8')):null
const drives=spatial?fs.readFileSync('Ascendant Drives.wav'):null
if(spatial&&(motion.length!==5400||drives.length!==44+N*4))throw Error('Missing Ascendant telemetry or stem')
let stride=[]
if(spatial)for(let f=1;f<motion.length;f++){
 let [,,,height,d]=motion[f][3]
 if(height<.025&&floor(d/7.8)>floor(motion[f-1][3][4]/7.8))stride.push([f/60,floor(d/7.8)%2?.56:-.56])
}
function swoosh(t,d,v,p){
hiss(fx,t,d,v,p,100,2600,d*.42,3.8);hiss(fx,t+.15*d,d,.5*v,-p,470,6500,.31*d,5)
hit(fx,t+.185*d,.51*d,.13*v,p,68,124,11,3.1)
}
function bell(t,f,v,p){
for(let [n,u] of [[1,1],[1.998,.49],[2.43,.17],[3.58,.22],[4.09,.18],[6.26,.08]])hit(room,t,2.4/sqrt(n),v*u,p,f*n,0,0.1,5.1)
}

let start=0,contact=[]
for(let [t,id] of events){if(id==='jump')contact.push([start,t]);if(id==='land')start=t}
contact.push([start,90])
for(let [st,en] of contact){
for(let c of [1,-1]){
let a=0,b=0,h=0,phas=0;
play(fx,st,en-st,1,c*.56,x=>{
let n=noise();a+=(n-a)*.069;b+=(n-b)*.593;h+=(n-h)*.0046;
phas+=tau*(250+12*sin(2.4*x)+5*h)/sr;
return .161*(.77+.22*sin(7.03*(x+st)+1.5*c))*(.71*(b-a)+.071*sin(phas)+.026*sin(phas*2.7)+h*2.2)*cl(x*41)*cl((en-st-x)*28)
})}
if(spatial){
 for(let [t,p] of stride)if(t>=st&&t<en){
  let turn=motion[Math.round(t*60)][3][2]
  let load=1+turn*p*.69
  hit(fx,t,.102,.056*load,p,194,88,54);hiss(fx,t,min(.226,en-t),.077*load,p,720,3890,.058,3.8)
 }
}else for(let t=st;t<en;t+=.418+noise()*.07){
let p=noise()*.76
hit(fx,t,.102,.056,p,194,88,54);hiss(fx,t,.226,.077,p,720,3890,.058,3.8)
}}
for(let [t,id,v] of events){
if(id==='jump'){hiss(fx,t-.05,.203,.22,-.23,790,4800,.04);hit(fx,t,.12,.19,.28,165,198,66);swoosh(t,.67,.32,.6)}
if(id==='catch'){swoosh(t,.43,.58,-.52);hit(room,t,.54,.105,.23,648,-338,15);hit(room,t+.03,.41,.068,-.32,971,-403,16)}
if(id==='land'){
for(let [del,g] of [[0,1],[.061,.61],[.143,.23]]){
hit(fx,t+del,.29,.43*g*v,.07,64,178,42);hit(room,t+del,.386,.292*g*v,.04,138,178,45);hiss(fx,t+del,.13,.31*g*v,del?.39:-.39,241,4300);hiss(fx,t+del,.51,.092*v*g,.19,3400,7800)
}
if(t<3){hit(room,t,.5,.21,.23,233,6);hit(room,t+.03,.74,.15,.06,491,3)}
}
if(id==='bell'||id==='chime'){bell(t,id==='bell'?440:659.26,.182,.34);bell(t+.354,id==='bell'?659.26:830.61,.12,-.36)}

if(id==='express'){
let p=sin(t*3.1)>.0?1:-1
if(spatial){
 let channel=[4.7,29.21,50.91].some(mark=>abs(mark-t)<.04)?1:0
 p=motion[min(5399,Math.round(t*60))][channel][1]
}
swoosh(t-.688,1.93,.36,p*.81)
for(let f of [73,147,332]){
play(room,t-.77,2.14,f===73?.127:.052,p*.54,x=>{
let a=x-.69
return sin(tau*f*(x-.315*(Math.hypot(.26,a))))*exp(-abs(a)*2.5)*cl(x*9)*cl((2.14-x)*11)})}
hiss(fx,t-.77,2.14,.24,-p*.77,101,513,.51,4.04)
}}
for(let t of [4.6,13.4,16.3,25.89,34.8,39.7,44.83,53.35,55.8,58.4,60.87,72.23,82,86.67])swoosh(max(0,t-.65),1.85,.34,.71*noise())
for(let [t,n] of [[15.4,78],[16.4,73],[17.7,76],[19.1,71],[46.9,69],[48.2,73],[49,76],[49.8,80],[51.4,78],[52.1,69],[53.3,76],[82.4,73],[86.6,78]])bell(t,hz(n),.091,sin(t*.94)*.78)
for(let j=0;j<20;j++){let t=72.29+j*.538;hiss(fx,t-.105,.33,.23,j%2?.54:-.54,180,1710,.064,3.53);hit(fx,t,.23,.112,.51,88,96)}
for(let n of [165,247,330])play(room,75.82,1.78,.086,.65,x=>sin(tau*n*(x-.07*x*x))*cl(x*6)*cl((1.78-x)*1.95))
for(let c=0;c<2;c++){let a=0;play(fx,0,90,.93,c?.92:-.92,t=>{a+=(noise()-a)*.021;return a*(.27+.11*sin(t*4.2)+.087*sin(t*2))})}
echoes(room,.16,.28)
if(spatial)for(let c=0;c<2;c++)for(let i=0;i<N;i++)fx[c][i]+=.86*drives.readInt16LE(44+4*i+2*c)/32768
let master=ch()
for(let c=0;c<2;c++)for(let i=0;i<N;i++){fx[c][i]=tanh(fx[c][i]+room[c][i]);master[c][i]=tanh(1.23*music[c][i]+.94*fx[c][i])*.958}
function wav(name,channels){
let a=Buffer.alloc(44+4*N),energy=0,peak=0
a.write("RIFF");a.writeUInt32LE(36+4*N,4);a.write("WAVEfmt ",8);a.writeUInt32LE(16,16);a.writeUInt16LE(1,20);a.writeUInt16LE(2,22);a.writeUInt32LE(sr,24);a.writeUInt32LE(sr*4,28);a.writeUInt16LE(4,32);a.writeUInt16LE(16,34);a.write('data',36);a.writeUInt32LE(N*4,40)
for(let i=0;i<N;i++)for(let k=0;k<2;k++){
let v=channels[k][i]*cl((N-i)/7200);a.writeInt16LE(Math.round(v*32767),44+4*i+2*k);energy+=v*v;peak=max(peak,abs(v))}
console.log(name,'peak',peak,'dB rms',10*Math.log10(energy/(2*N)))
if(spatial&&name==='Periapsis'){
 if(fs.existsSync('Periapsis.wav')&&!fs.readFileSync('Periapsis.wav').equals(a))throw Error('Music stem drifted')
}else if(spatial)fs.writeFileSync('Ascendant '+name+'.wav',a,{flag:'wx'})
else fs.writeFileSync(name+'.wav',a)}
wav('Periapsis',music);wav('Wheels',fx);wav('Mix',master)
