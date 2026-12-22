import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {makeMusic} from './sound.js';
import {createController,Pad} from './controller.js';
const $=s=>document.querySelector(s),q=new URLSearchParams(location.search),V=(...v)=>new T.Vector3(...v),C=c=>new T.Color(c),TAU=Math.PI*2,pi=Math.PI,{sin,cos,sqrt,abs,min,max,exp,atan2,pow}=Math,lim=(v,a=0,b=1)=>max(a,min(v,b)),mix=(a,b,t)=>a+(b-a)*t,S=(a,b,x)=>{let k=lim((x-a)/(b-a));return k*k*(3-2*k)},Fr=(v)=>v-Math.floor(v),M=(a,n)=>((a%n)+n)%n;
let seed=837461;function rnd(l=0,h=1){seed=(1664525*seed+1013904223)>>>0;return mix(l,h,seed/4294967296)}
function pick(a){return a[Math.floor(rnd(0,a.length))]}
const film=q.has('film'), touch=matchMedia('(pointer:coarse)').matches;
let low=q.has('low')||touch&&!film,lowRoll=false;
let renderer=new T.WebGLRenderer({antialias:!film,preserveDrawingBuffer:film,powerPreference:"high-performance"}),scene=new T.Scene(),camera=new T.PerspectiveCamera(54,16/9,.065,5500),Y=V(0,1,0),X=V(1,0,0),Z=V(0,0,1);
const graded=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')
if(!film&&!graded)low=true
document.body.prepend(renderer.domElement);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
let recovering=false,pauseForGPU,resumeBoot,retryTimer
function progress(label,phase,detail=''){
 const loader=$('#load')
 loader.hidden=false
 $('#phaseText').textContent=label
 $('#phaseHint').textContent=detail
 $('#stage').style.setProperty('--progress',25*phase+'%')
 $('#reload').hidden=true
}
async function loadStep(label,phase){
 if(film)return
 // Let the browser present the completed stage before building the next
 // set of meshes. Keep loading in background windows with no animation loop.
 if(!recovering)progress(label,phase)
 await new Promise(resolve=>setTimeout(resolve,16))
 if(recovering||renderer.getContext().isContextLost()){
  await new Promise(resolve=>{resumeBoot=resolve})
  progress(label,phase)
 }
}
if(!film){
 const surface=renderer.domElement
 surface.addEventListener('webglcontextlost',event=>{
  event.preventDefault()
  recovering=true
  pauseForGPU?.()
  $('#ui').inert=$('#touch').inert=true
  progress('Restoring graphics',1,window.ready?'Your place is saved while the display reconnects.':'Waiting for the display to reconnect.')
  clearTimeout(retryTimer)
  retryTimer=setTimeout(()=>{
   if(!recovering)return
   $('#phaseHint').textContent='You can keep waiting. Reloading starts a new session.'
   $('#reload').hidden=false
  },10000)
 })
 surface.addEventListener('webglcontextrestored',()=>{
  clearTimeout(retryTimer)
  try{
   // Three has rebuilt its GL state. Recreate texture uploads, depth,
   // mirror and shadow targets while the player is still safely paused.
   // Repaint the exact visible pose. Never run the simulation to catch up.
   size()
   if(window.ready){
    if(!low&&!mirrorCore.visible){
     mirrorCore.visible=true;paintFrame();mirrorCore.visible=false
    }
    paintFrame()
   }
   if(renderer.getContext().isContextLost())return
   recovering=false
   $('#ui').inert=$('#touch').inert=false
   if(window.ready)$('#load').hidden=true
   else progress('Forming the rings',1)
   resumeBoot?.();resumeBoot=null
  }catch(error){
   console.error(error)
   window.bootError('The graphics device could not reconnect. Reloading starts a new session.')
  }
 })
}
function size(){
if(!film&&(!innerWidth||!innerHeight||renderer.getContext().isContextLost()))return
let w=film?+q.get('w')||3840:innerWidth,h=film?w*9/16:innerHeight,ratio=film?1:min(devicePixelRatio,Math.sqrt((low?960000:2280000)/(w*h)));
renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false)
camera.aspect=w/h
// Give the space beside the rider back to narrow screens, without changing
// the landscape lens or moving the actual camera closer to the ice.
camera.fov=54+15*(1-S(.4,1.08,camera.aspect))
camera.updateProjectionMatrix()
}
size();addEventListener('resize',size);
const gbox=new T.BoxGeometry(),sphereG=new T.SphereGeometry(1,16,10),roundG=new T.CylinderGeometry(1,1,1,12),coneG=new T.ConeGeometry(1,1,8),plane=new T.PlaneGeometry(),white=0xffffff;
function group(p=scene,x=0,y=0,z=0){let a=new T.Group();a.position.set(x,y,z);p.add(a);return a}
function mat(c,r=.6,m=0,opts={}){return new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...opts})}
const paint=mat(white,.63),metal=mat(white,.32,.49),lit=new T.MeshBasicMaterial({color:white}),mats=new Map(),tmp=new T.Object3D(),batches=new Map(),qu=new T.Quaternion(),flat=new T.MeshLambertMaterial({color:white});
function solid(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,mat(c));return mats.get(c)}
function mesh(p,g,c,x=0,y=0,z=0,cast=true){let a=new T.Mesh(g,solid(c));p.add(a);a.position.set(x,y,z);a.castShadow=cast;a.receiveShadow=true;return a}
function box(p,x,y,z,w,h,d,c,rot=0){let a=mesh(p,gbox,c,x,y,z);a.scale.set(w,h,d);a.rotation.y=rot;return a}
function orb(p,x,y,z,w,h,d,c){let a=mesh(p,sphereG,c,x,y,z);a.scale.set(w,h,d);return a}
function pipe(p,a,b,r,c){let d=b.clone().sub(a),m=mesh(p,roundG,c,...a.clone().lerp(b,.5).toArray());m.scale.set(r,d.length(),r);m.quaternion.setFromUnitVectors(Y,d.normalize());return m}
function torus(p,x,y,z,r,w,c,rx=0,ry=0){let m=mesh(p,new T.TorusGeometry(r,w,8,42),c,x,y,z);m.rotation.set(rx,ry,0);return m}
function batch(p,g,c,x,y,z,w,h,d,m=paint,rot=0,cast=true){
let key=p.id+'/'+g.id+'/'+m.id+'/'+cast;
let a=batches.get(key);if(!a){a={p,g,m,data:[],col:[],cast};batches.set(key,a)}
tmp.position.set(x,y,z);tmp.scale.set(w,h,d);
tmp.rotation.order='XYZ';if(rot.isQuaternion)tmp.quaternion.copy(rot);else if(Array.isArray(rot))tmp.rotation.set(...rot);else tmp.rotation.set(0,rot||0,0);
tmp.updateMatrix();a.data.push(...tmp.matrix.elements);a.col.push(...C(c).toArray())
}
function B(p,x,y,z,w,h,d,c,m,rot,cast){batch(p,gbox,c,x,y,z,w,h,d,m,rot,cast)}
function rod(p,a,b,r,c,m=metal,cast=true){let d=b.clone().sub(a),l=d.length();batch(p,roundG,c,...a.clone().lerp(b,.5).toArray(),r,l,r,m,qu.setFromUnitVectors(Y,d.normalize()),cast)}
function flush(){for(let {p,g,m,data,col,cast} of batches.values()){let a=new T.InstancedMesh(g,m,data.length/16);a.instanceMatrix.array.set(data);a.instanceColor=new T.InstancedBufferAttribute(new Float32Array(col),3);a.castShadow=cast&&m!==lit;a.receiveShadow=m!==lit;p.add(a)}batches.clear()}
function tex(w,h,draw,srgb=true,read=false){
 let a=document.createElement('canvas');a.width=w;a.height=h
 let ctx=a.getContext('2d',read?{willReadFrequently:true}:undefined)
 draw(ctx,w,h)
 let t=new T.CanvasTexture(a);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
 if(srgb)t.colorSpace=T.SRGBColorSpace
 return t
}
function noiseTex(n,rough=false){
 // Generate a complete octave at once. The seed and row order match the
 // individual swatches, without parsing a CSS colour for every texel.
 function layer(ctx,w,h,lo,hi){
  let im=ctx.createImageData(w,h),a=im.data
  for(let i=0;i<a.length;i+=4){
   let k=rnd(lo,hi);a[i]=a[i+1]=a[i+2]=k;a[i+3]=255
  }
  ctx.putImageData(im,0,0)
 }
 return tex(n,n,(c,w,h)=>{
  layer(c,w,h,135,230)
  for(let i=2;i<=64;i*=2){
   let b=document.createElement('canvas');b.width=b.height=w/i
   layer(b.getContext('2d'),b.width,b.height,0,255)
   c.globalAlpha=rough?.23:.09;c.drawImage(b,0,0,w,h)
  }
 },false,!film&&rough)
}
const grain=noiseTex(512),wet=noiseTex(512,true);
function glowTex(){return tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [f,k] of [[0,1],[.09,.56],[.28,.14],[.64,.032],[1,0]])g.addColorStop(f,'rgba(255,215,132,'+k+')');c.fillStyle=g;c.fillRect(0,0,128,128)})}
const glowmap=glowTex(),glowmat=new T.SpriteMaterial({map:glowmap,blending:T.AdditiveBlending,opacity:.75,transparent:true,depthWrite:false})
function glow(p,x,y,z,s=3){let o=new T.Sprite(glowmat);o.position.set(x,y,z);o.scale.set(s,s,s);p.add(o)}

let stock={},textures={},astro,shadowLight,moon,pulse={value:0},darkness={value:0},direction=V(-.61,.39,-.74).normalize(),sky,flares=[],clouds=[]
let sunlight=new T.DirectionalLight(0xffe6c6,3.8),fill=new T.HemisphereLight(0xb1dcff,0xbf8467,1.05),edge=new T.DirectionalLight(0x9acaee,1.05)
edge.position.set(6,4,3);sunlight.castShadow=true;sunlight.shadow.mapSize.setScalar(film?3072:low?1024:2048)
Object.assign(sunlight.shadow.camera,{left:-33,right:33,top:33,bottom:-33,near:.1,far:220});sunlight.shadow.camera.updateProjectionMatrix();sunlight.shadow.normalBias=.018;sunlight.shadow.bias=-.00015
scene.fog=new T.FogExp2(0x444461,.00136)
scene.add(sunlight,sunlight.target,fill,edge)
const SPD=18,L=90*SPD,STEP=1/120
let state,time=0,mode='menu',held=new Set(),newKeys=new Set(),audio,muted=false,fxEvents=[],freeLook=0,steer=1,cruise=false,sideCamera=false,analog=0,aimX=0
const orbitView={held:false,amount:0,tilt:0,aim:0,zoom:0,range:0}
const orbitAnchor=V()
function event(id,p=1){fxEvents.push([time,id,p]);if(!film&&fxEvents.length>240)fxEvents.shift();if(audio?.audible&&!muted)audio.fx(id,p)}
const gun=0x293443,brass=0xc4813f,seal=0x161b23,ceramic=0xf3ece2,orange=0xe24515,iceblue=0x68cbec
async function getStock(){
let [cl,ice,m]=await Promise.all(['__CLOUD','__ICE','__MATTER'].map(async url=>{let i=new Image();i.src=url;await i.decode();return i}))
function cut(i,x=0,y=0,d=1){
let t=tex(Math.round(i.width*d),Math.round(i.height*d),(c,w,h)=>c.drawImage(i,i.width*x,i.height*y,i.width*d,i.height*d,0,0,w,h));t.anisotropy=8;return t}
textures.ice=cut(ice);textures.gas=cut(cl);textures.gas.wrapT=T.ClampToEdgeWrapping
for(let [n,x,y,r,f,shine] of [['stone',0,0,.81,.11,.057],['glacier',1,0,.39,.09,.028],['skin',0,1,.42,.31,.012],['alloy',1,1,.51,.51,.022]]){
let u=cut(m,x*.5+.006,y*.5+.006,.488)
textures[n]=u
stock[n]=mat(white,r,f,{map:u,bumpMap:u,bumpScale:shine})
}
}
function tube(p,ps,r,m,n=24,cast=false){
let g=new T.TubeGeometry(new T.CatmullRomCurve3(ps),n,r,7,false);return mesh(p,g,m,0,0,0,cast)}
const glTint=tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [f,k] of [[0,1],[.11,.61],[.28,.215],[.55,.046],[1,0]])g.addColorStop(f,'rgba(255,255,255,'+k+')');c.fillStyle=g;c.fillRect(0,0,128,128)})
function flare(p,x,y,z,r,c,k=.63){let g=new T.Sprite(new T.SpriteMaterial({map:glTint,color:c,depthWrite:false,transparent:true,opacity:k,blending:T.AdditiveBlending}));p.add(g);g.position.set(x,y,z);g.scale.set(r,r,r);return g}

const planetGL=`
uniform sampler2D clTex,rings,freckles;uniform vec3 sunVec;uniform float clockTime,dusk;
vec3 cronus(vec3 ray,bool fine){
 vec3 ctr=vec3(.554,.115,-1.);
 vec3 axis=normalize(vec3(-.292,.94,.13));
 float r=.527;
 float b=dot(ctr,ray),rr=dot(ctr,ctr)-b*b,disc=r*r-rr,hit=9999.;
 vec2 space=vec2(atan(ray.x,-ray.z)*.15915494,asin(ray.y)*.31831)+.5;
 vec3 col=vec3(.002,.003,.009);
 if(fine){
 float gal=abs(ray.y-.36*ray.x-.182*sin(ray.z*4.));
 float tex=texture2D(freckles,space*vec2(7.,4.)).r;
 float tex2=texture2D(freckles,space*vec2(29.,16.)).r;
 vec2 pointUV=space*vec2(3.2,1.6);
 ${film?'':`pointUV.x+=.1*(1.-smoothstep(.0,.24,space.x)-smoothstep(.76,1.,space.x));`}
 float star=texture2D(freckles,pointUV).b;
 col+=mix(vec3(.017,.041,.086),vec3(.112,.051,.035),smoothstep(.41,.78,tex))*pow(tex*1.52,2.)*exp(-gal*7.)*(tex2*.84+.2);
 col+=vec3(.95,1.,1.24)*star*(2.+dusk);
 }
 float halo=exp(-abs(sqrt(max(0.,rr))-r)*57.)*step(0.,b);
 col+=vec3(.21,.42,.71)*halo*(.32+.45*max(0.,ray.y));
 vec3 key=normalize(vec3(-.94,.37,.31));
 vec3 spaceBase=col;
 if(disc>0.&&b>0.){
 hit=b-sqrt(disc);
 vec3 n=normalize(ray*hit-ctr);float v=dot(n,axis);
 vec3 nx=normalize(cross(axis,vec3(0.,0.,1.))),nz=cross(nx,axis);
 vec2 p=vec2(atan(dot(n,nx),dot(n,nz))*.159155+.723+clockTime*.00041,.5+asin(v)*.31831);
 vec3 gas=texture2D(clTex,p).rgb;
 if(fine){vec3 cloud=texture2D(clTex,p*vec2(3.,1.)+vec2(.31,.002)).rgb;
 gas=mix(gas,gas*(.78+.73*cloud),.35);}
 float incidence=dot(n,key);
 float shade=.04+pow(max(incidence*.96+.14,0.),.72)*1.24;
 float rim=pow(1.-clamp(dot(n,-ray),0.,1.),3.15);
 float planeT=-v/dot(axis,key);
 float shadowR=length(n+planeT*key);
 if(planeT>0.&&shadowR>1.16&&shadowR<2.53)shade*=1.-.49*texture2D(rings,vec2((shadowR-1.16)/1.37,.5)).a;
 float eye=length(n-normalize(vec3(-.12,.42,1.)));
 shade*=.33+.67*smoothstep(.062,.074,eye);
 col=mix(gas,vec3(dot(gas,vec3(.23,.66,.11))),.185)*vec3(.92,.9,.95)*shade+vec3(.005,.017,.041)*(1.-max(0.,incidence))+vec3(.28,.65,.99)*rim*(.31+max(0.,incidence));
 col+=vec3(.06,.68,.59)*exp(-abs(v-.55-.07*sin(33.*n.x+clockTime*.17)) *65.)*dusk;
 }
 if(!fine&&b>0.)col=mix(spaceBase,col,smoothstep(.0,.058,disc));
 float den=dot(ray,axis);
 float t=dot(ctr,axis)/den;
 if(t>.0&&t<hit){
 vec3 v=t*ray-ctr;
 float d=length(v)/r;
 if(d>1.16&&d<2.53){
 float coord=(d-1.16)/1.37;
 vec4 ring=texture2D(rings,vec2(coord,.5));
 float shade=dot(v,key)<0.?smoothstep(.93,1.02,length(cross(key,v))/r):1.;
 col=mix(col,ring.rgb*(.139+1.23*shade),ring.a*(fine?.96:.61));
 }}
 float a=length(ray-sunVec);
 float glow=exp(-a*6.)*.53+exp(-a*44.)*2.35+exp(-a*1.57)*.048;
 col+=vec3(1.15,.713,.435)*(glow+10.*(1.-smoothstep(.026,.028,a)))*(1.-dusk);
 if(fine){
 float v=ray.y+.36+.14*sin(ray.x*7.+clockTime*.064);
 float curtain=texture2D(freckles,vec2(ray.x*.6+clockTime*.007,.04+v*.061)).r;
 col+=dusk*vec3(.042,.59,.56)*pow(curtain*1.47,3.)*exp(-abs(v+.21)*12.);
 }
 return col*mix(1.,.276,dusk);
}`
let uniforms
function space(){
let d=tex(4096,16,(c,w,h)=>{
 for(let j=0;j<w;j++){
 let t=j/w,g=139+sin(t*71)*23+sin(t*89)*26+sin(t*436)*19+rnd(-14,28)+23*sin(t*16);
 if((t>.47&&t<.53)||(t>.857&&t<.864)||(t>.331&&t<.345)||(t>.937&&t<.956))g*=.062;
 let m=.5+.4*cos(t*26)
 c.fillStyle='rgba('+Math.floor(g*1.08)+','+Math.floor(g*.99)+','+Math.floor(g*(.74+.23*m))+','+lim((g-33)/96)*S(0,.046,t)*(1-S(.935,1,t))+')';c.fillRect(j,0,1,h)
 }})
d.wrapS=T.ClampToEdgeWrapping
let speck=tex(2048,2048,(c,w,h)=>{
 c.drawImage(wet.image,0,0,w,h);let im=c.getImageData(0,0,w,h);
 if(!film){
  // A full orbit exposes the join at the back of the sky sphere. Wrap
  // the nebula's noise continuously across both edges before seeding stars.
  const data=im.data
  for(let vertical of [false,true]){
   let stride=vertical?w*4:4,across=vertical?4:w*4,n=vertical?h:w
   for(let j=0;j<134;j++){
    let k=1-S(0,134,j),a=j*stride,b=(n-1-j)*stride
    for(let i=0;i<(vertical?w:h);i++,a+=across,b+=across){
     data[a]=mix(data[a],data[a+stride*n/2],k)
     data[b]=mix(data[b],data[b-stride*n/2],k)
    }
   }
  }
 }
 for(let j=2;j<im.data.length;j+=4)im.data[j]=0;c.putImageData(im,0,0)
 for(let j=0;j<3810;j++){
 let x=rnd(0,w),y=rnd(0,h),r=.41+1.24*rnd()**6;
 c.fillStyle='rgba(81,81,255,'+rnd(.3,1)+')';c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
 if(j<53){c.fillStyle='#6262ff39';c.fillRect(x-3,y-.36,6,.72);c.fillRect(x-.36,y-3,.72,6)}
 }},false,!film);speck.anisotropy=2
uniforms={clTex:{value:textures.gas},rings:{value:d},freckles:{value:speck},sunVec:{value:direction},dusk:darkness,clockTime:pulse}
sky=mesh(scene,new T.SphereGeometry(4260,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:planetGL+`
varying vec3 dir;
void main(){
 gl_FragColor=vec4(cronus(normalize(dir),true),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}),0,0,0,false)
sky.receiveShadow=false;sky.frustumCulled=false;sky.renderOrder=10
}

// Pattern-cut suit. Rings follow spline profiles with gathered folds.
const red=mat(0xfc4a17,.48),darkred=mat(0x9c2013),ink=mat(0x192331,.62),fabric=mat(0x31343c,.72),cream=mat(0xffedcd,.46),rubber=mat(0x101117,.75),alloy=mat(0x9e7954,.27,.68),ruban=mat(0xfdb546,.32,.4),carbon=mat(0x283345,.35,.3),ice=new T.MeshBasicMaterial({color:0xbfffff});
for(let m of [red,cream,ink,fabric,darkred]){m.bumpMap=grain;m.bumpScale=.0008}
function cloth(p,profile,c,fold=.0,offset=0){
c=suitFabric(c)
let a=[],uv=[],ix=[],N=32,K=(profile.length-1)*4;
let curve=new T.CatmullRomCurve3(profile.map(([y,w,d,z=0])=>V(y,w,d)),false,'catmullrom',.42);
for(let j=0;j<=K;j++){
let t=j/K,v=curve.getPoint(t),z=profile[Math.min(profile.length-1,Math.floor(t*(profile.length-1)))][3]||0;
for(let i=0;i<=N;i++){let f=i/N*TAU,g=sin(t*39+cos(f*2+offset)*1.8)+.53*cos(t*62+f*3)+.38*sin(f*9+offset+t*13);
let r=1+fold*g*sin(t*pi);a.push(sin(f)*v.y*r,v.x,z+cos(f)*v.z*r);uv.push(i/N,t);
if(i<N&&j<K){let u=j*(N+1)+i;ix.push(u,u+1,u+1+N+1,u,u+N+2,u+N+1)}
}}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(p,g,c)
}
// Field suit. The capture flag retains the original First Orbit wardrobe for
// exact replay. The live edition and optional ?film&tailored shots use this kit.
const tailored=!film||q.has('tailored')
const kit={
 up:{value:V(0,1,0)},across:{value:V(1,0,0)},deck:{value:new T.Vector4()},
 engine:{value:new T.Vector4()},probe:V(),lampOffset:V(),
 beacon:{value:new T.Vector4(0,0,0,0)},echo:{value:new T.Vector4(0,0,0,0)},
 returnLight:{value:new T.Vector4(0,0,0,0)},
 lining:mat(0x172638,.43,.27,{emissive:0x030711}),
 nickel:mat(0xb7d2de,.3,.65,{emissive:0x0b1219}),
 brass:mat(0xea9546,.32,.49,{emissive:0x1c0902}),
 enamel:mat(0xf1dfbc,.28,.27,{emissive:0x120e08}),
 lacquer:mat(0xde3913,.29,.26,{emissive:0x1c0301}),
 rim:new T.MeshBasicMaterial({color:C(0x91f5ff).multiplyScalar(1.7)}),
 marker:new T.MeshBasicMaterial({color:0xff9d46}),
 status:new T.MeshBasicMaterial({color:0x85e2ff})
}
function bezel(parent,x,y,z,w,h,d,r,m){
 let a=mesh(parent,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z,false)
 return a
}
// Batch non-moving pieces relative to their own parent. Each hinge, cuff
// and the rotating fan keeps its local transform and its full movement.
function groupTrim(p){
 let lists=new Map()
 for(let n of p.children.slice()){
  if(!n.isMesh||n.isInstancedMesh||n.material.isShaderMaterial)continue
  let m=n.material
  if(!lists.has(m))lists.set(m,[])
  lists.get(m).push(n)
 }
 for(let [m,items] of lists)if(items.length>1){
  let geo=items.map(n=>{
   n.updateMatrix()
   let a=n.geometry.index?n.geometry.toNonIndexed():n.geometry.clone()
   a.applyMatrix4(n.matrix);n.removeFromParent();return a
  })
  let g=mergeGeometries(geo)
  mesh(p,g,m,0,0,0,false)
  for(let a of geo)a.dispose()
 }
}
function form(p,mat,nu,nv,fn){
 let points=[],uv=[],ix=[]
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
  const u=i/nu,v=j/nv,a=j*(nu+1)+i
  points.push(...fn(u,v).toArray());uv.push(u,v)
  if(i<nu&&j<nv)ix.push(a,a+nu+1,a+1,a+1,a+nu+1,a+nu+2)
 }
 return mesh(p,geom(points,uv,ix),mat,0,0,0,false)
}
function welt(p,fn,r,m,n=40){
 let points=Array.from({length:n+1},(_,i)=>fn(i/n))
 return tube(p,points,r,m,n,false)
}
function pressureHelmet(head){
 kit.head=head
 let outer=group(head)
 mesh(outer,new T.SphereGeometry(1,48,32),kit.lining,0,.002,0,false).scale.set(.15,.146,.17)
 const shell=(a,h,d=0)=>V((.155+d)*sin(a)*cos(h),.006+(.155+d)*sin(h),.001-(.177+d)*cos(a)*cos(h))
 const rim=a=>-.203+.456*S(-.07,1,cos(a))
 form(outer,kit.enamel,72,24,(u,v)=>shell(u*TAU,mix(rim(u*TAU),pi*.5,v)))
 welt(outer,u=>shell(u*TAU,rim(u*TAU)),.0052,kit.brass,72)
 // A flush central stripe follows the dome through to the rear latch.
 const band=(x,u,d)=>{
  let h=mix(.26,pi+.135,u),q=sqrt(1-x*x)
  return V((.155+d)*x,.006+(.155+d)*sin(h)*q,.001-(.177+d)*cos(h)*q)
 }
 form(outer,kit.lacquer,10,42,(u,v)=>band(mix(-.127,.127,u),v,.0011))
 for(let i of [-1,1]){
  form(outer,kit.lining,3,44,(u,v)=>band(i*.176+(u-.5)*.043,v,.00135))
  welt(outer,u=>band(i*.52,.056+.851*u,.0004),.0026,kit.lining,36)
  for(let n=0;n<3;n++)form(outer,kit.lining,4,6,(u,v)=>band(i*(.32+n*.058)+(u-.5)*.025,.676+v*.097,.0016))
 }
 let lens=mat(0x203046,.114,.73)
 lens.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms,{railUp:kit.up,railRight:kit.across,ribbon:kit.deck,jetLight:kit.engine,returnLight:kit.returnLight,iceMap:{value:textures.ice}})
  shader.fragmentShader=planetGL+'\nuniform vec3 railUp,railRight;uniform vec4 ribbon,jetLight,returnLight;uniform sampler2D iceMap;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 viewR=normalize(vViewPosition);
   vec3 ray=inverseTransformDirection(reflect(-viewR,normal),viewMatrix);
   float graze=1.-clamp(dot(viewR,normal),0.,1.);
   float down=-dot(ray,railUp);
   float path=ribbon.z/max(.085,down);
   vec2 at=ribbon.xy+path*vec2(dot(ray,railRight),dot(ray,cross(railUp,railRight)));
   vec3 iceFace=texture2D(iceMap,at/12.).rgb;
   float sheet=smoothstep(.04,.23,down)*(1.-smoothstep(ribbon.w-.3,ribbon.w+.64,abs(at.x)));
   vec3 world=cronus(ray,false);
   vec3 surface=vec3(.022,.086,.146)+iceFace*vec3(.32,.68,1.08);
   surface*=.42+.58*(1.-dusk);
   world=mix(world,surface,sheet*.937);
   float edgeFade=exp(-19.*abs(down-.085));
   float ship=max(dot(ray,jetLight.xyz),0.);
   world+=vec3(.32,.68,1.)*pow(ship,123.)*jetLight.w;
   ${film?'':`float reply=max(dot(ray,returnLight.xyz),0.);
   world+=vec3(.17,.79,1.)*(pow(reply,237.)+2.7*pow(reply,1480.))*returnLight.w;`}
   vec3 coat=mix(vec3(.82,.93,1.),vec3(1.,.51,.19),smoothstep(.17,.79,graze));
   vec3 glaze=vec3(.004,.016,.034)+vec3(.011,.033,.048)*(1.-down)+vec3(.46,.29,.115)*edgeFade;
   outgoingLight=glaze+coat*min(world,vec3(3.2))*(.84+.37*graze)+outgoingLight*.33;
   outgoingLight+=vec3(.78,.32,.058)*pow(graze,4.);
   #include <opaque_fragment>`)
 }
 lens.customProgramCacheKey=()=> 'cranialGlass01'
 // The faceplate has a continuous perimeter and its own curvature. Nothing
 // cuts into the glass at the eyebrow, even at grazing angles.
 const windowPoint=(u,v,d=0)=>{
  let x=u*2-1,y=v*2-1,a=x*(1.346-.088*y**8)
  let b=mix(-.674+.321*x*x,.425-.213*x*x,v)
  return V((.159+d)*sin(a)*cos(b),-.005+(.151+d)*sin(b),-.008-(.187+d)*cos(a)*cos(b))
 }
 form(outer,lens,56,22,windowPoint)
 for(let v of [0,1]){
  welt(outer,u=>windowPoint(u,v),.0077,kit.lining,54)
  welt(outer,u=>windowPoint(u,v,.0062),.0024,kit.brass,54)
  welt(outer,u=>windowPoint(v,u),.0075,kit.lining,24)
 }
 for(let i of [-1,1]){
  let x=.16*i
  pipe(outer,V(i*.136,-.02,.022),V(i*.167,-.02,.022),.052,kit.lining)
  torus(outer,x,-.02,.022,.054,.0055,kit.brass,0,pi/2)
  torus(outer,i*.167,-.02,.022,.037,.0036,kit.nickel,0,pi/2)
  pipe(outer,V(i*.167,-.02,.022),V(i*.171,-.02,.022),.021,kit.brass)
  for(let n=0;n<6;n++){
   let a=n*TAU/6
   orb(outer,i*.168,.045*sin(a)-.02,.045*cos(a)+.022,.003,.004,.004,kit.nickel)
  }
  bezel(outer,.152*i,-.013,.079,.031,.046,.069,.009,kit.lining)
  bezel(outer,.166*i,-.012,.077,.007,.023,.042,.003,kit.marker)
  welt(outer,u=>V(i*(.117+.021*u),-.053-.04*sin(u*pi),-.107+.121*u),.005,kit.nickel,12)
 }
 bezel(outer,0,.006,.178,.134,.043,.027,.009,kit.lining)
 for(let n=-2;n<=2;n++)bezel(outer,.022*n,.008,.192,.017,.013,.004,.0017,n===0?kit.rim:kit.marker)
 bezel(outer,0,-.088,-.142,.092,.032,.019,.008,kit.lining)
 for(let n=-2;n<=2;n++)bezel(outer,n*.014,-.088,-.153,.005,.014,.003,.001,kit.nickel)
 groupTrim(outer)
}


function coolingUnit(pack){
 let casework=group(pack),fan=group(pack,0,.013,.147)
 kit.fan=fan
 const shell=mat(0x304657,.39,.45,{emissive:0x070b0f})
 const graphite=mat(0x14202c,.45,.21,{emissive:0x06090b})
 bezel(casework,0,.007,.104,.223,.223,.053,.023,graphite)
 bezel(casework,0,.007,.126,.202,.201,.026,.014,shell)
 for(let i of [-1,1]){
  bezel(casework,i*.077,.01,.139,.035,.189,.008,.003,kit.brass)
  for(let j of [-1,1]){
   let x=i*.078,y=j*.08+.01
   pipe(casework,V(x,y,.142),V(x,y,.15),.009,kit.nickel)
   box(casework,x,y,.151,.012,.002,.0012,kit.lining).rotation.z=i*j*.46
  }
  // Wrist-sized side tanks, seam guards and retaining clips.
  for(let n of [-1,1]){
   torus(casework,.158*i,n*.058+.01,.025,.031,.0046,kit.brass,pi/2)
   bezel(casework,.143*i,n*.086+.007,.078,.054,.013,.045,.005,kit.nickel)
  }
  for(let n=0;n<6;n++)bezel(casework,.121*i,.066-n*.021,.094,.022,.005,.006,.002,kit.nickel)
  welt(casework,u=>V(i*(.17+.007*sin(pi*u)),.092-.178*u,.052-.07*sin(pi*u)),.008,kit.brass,12)
 }
 pipe(casework,V(0,.013,.134),V(0,.013,.145),.09,graphite)
 torus(casework,0,.013,.146,.089,.009,kit.lining)
 torus(casework,0,.013,.149,.081,.0065,kit.brass)
 torus(casework,0,.013,.151,.068,.005,kit.rim)
 torus(casework,0,.013,.147,.059,.003,kit.nickel)
 for(let i=0;i<10;i++){
  const a=i*TAU/10
  // Ten curved, pitched vanes stay well below the temporal aliasing limit.
  const path=(u,v)=>{
   let r=.013+v*.046,b=a-v*.79+u*.36
   return V(r*sin(b),r*cos(b),.005*(1-u)+.002*v)
  }
  form(fan,kit.nickel,3,7,(u,v)=>path(1-u,v))
 }
 pipe(fan,V(0,0,0),V(0,0,.009),.021,kit.lining)
 torus(fan,0,0,.008,.017,.0025,kit.brass)
 orb(fan,0,0,.009,.009,.009,.004,kit.status)
 for(let n=0;n<12;n++){
  let a=n*TAU/12
  let pin=bezel(casework,.071*sin(a),.013+.071*cos(a),.156,.003,.012,.003,.0008,kit.lining)
  pin.rotation.z=-a
 }
 bezel(casework,0,-.116,.107,.17,.043,.039,.01,kit.lining)
 bezel(casework,0,-.116,.127,.148,.029,.009,.004,kit.brass)
 bezel(casework,0,-.116,.131,.139,.023,.006,.002,graphite)
 for(let i=0;i<9;i++){
  let m=i<3?kit.rim:i<6?kit.status:kit.marker
  bezel(casework,(i-4)*.0145,-.116,.135,.011,.012,.002,.0008,m)
 }
 groupTrim(casework);groupTrim(fan)
}
// Ripstop threads fade out before they are narrower than a pixel.
const tailoredMaterials=new Map()
function suitFabric(m){
 if(!tailored||![red,darkred,fabric,ink].includes(m))return m
 if(tailoredMaterials.has(m))return tailoredMaterials.get(m)
 let a=m.clone()
 a.roughness=m===red?.64:.72
 a.emissive.copy(m.color).multiplyScalar(m===red?.022:.093)
 a.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 weave=vBumpMapUv*vec2(57.,32.);
   vec2 cutoff=vec2(1.)-smoothstep(vec2(.12),vec2(.65),fwidth(weave));
   vec2 warp=1.-smoothstep(vec2(.03),vec2(.18),abs(fract(weave)-.5));
   float jacquard=dot(warp,cutoff);
   float falloff=texture2D(bumpMap,vBumpMapUv*.095).r;
   diffuseColor.rgb*=clamp(.895+falloff*.21-jacquard*.093,.70,1.14);
   `).replace('#include <opaque_fragment>',`
   float threadGlint=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.8);
   outgoingLight+=vec3(.11,.142,.155)*threadGlint*(1.-jacquard*.066);
   #include <opaque_fragment>`)
 }
 a.customProgramCacheKey=()=> 'coatedCanvas1'
 tailoredMaterials.set(m,a)
 return a
}
function sleeveTrim(bicep,elbow,sign){
 let band=group(bicep)
 for(let y of [-.174,-.135]){
  let size=y<-.16?.092:.096
  welt(band,t=>V(size*sin(t*TAU),y,(size+.003)*cos(t*TAU)),.0025,kit.brass,24)
 }
 // Woven mission band with a recessed graphite buckle.
 bezel(band,.091*sign,-.153,.016,.018,.062,.093,.009,kit.lining)
 bezel(band,.1*sign,-.153,.016,.003,.044,.067,.001,kit.enamel)
 for(let i=-1;i<2;i++)bezel(band,.102*sign,-.153,.013+i*.016,.003,.031,.01,.001,sign<0?kit.lacquer:kit.lining).rotation.x=.29
 const sleeve=bicep.children.find(m=>m.isMesh&&m.geometry.attributes.position.count>500)
 if(sleeve){
  let a=sleeve.geometry.attributes.position,ring=[]
  for(let j=5;j<=14;j++)ring.push(V().fromBufferAttribute(a,j*33+(sign>0?5:27)))
  tube(band,ring,.0028,darkred,19)
 }
 groupTrim(band)
 let cuff=group(elbow)
 bezel(cuff,.072*sign,-.097,.004,.03,.107,.103,.015,kit.lining)
 for(let n=0;n<4;n++)bezel(cuff,.088*sign,-.064-.022*n,.002,.006,.009,.079,.002,carbon)
 welt(cuff,t=>V(.062*cos(t*TAU),-.265,.067*sin(t*TAU)),.004,kit.brass,20)
 groupTrim(cuff)
}
function updateSuit(b,o,clock){
 const h=kit.head.localToWorld(kit.probe.set(0,0,-.048))
 const v=kit.lampOffset,rel=v.copy(h).sub(o.r.p)
 kit.up.value.copy(o.u);kit.across.value.copy(o.right)
 kit.deck.value.set(rel.dot(o.r.right),b.s+rel.dot(o.r.f),max(.15,rel.dot(o.r.up)),o.r.w)
 let near=45
 kit.engine.value.set(0,0,0,0)
 for(let [g] of fleet)if(g.visible){
  v.copy(g.position).sub(h)
  const d=v.length()
  if(d<near){
   near=d;v.normalize()
   kit.engine.value.set(v.x,v.y,v.z,1.42*(1-S(8,45,d)))
  }
 }
 const thrust=lim(b.boost||0),stop=lim(b.brake||0)
 kit.fan.rotation.z=clock*.56+b.miles*.115
 kit.status.color.setRGB(.14+thrust*1.6,.24+.69*lim(b.v/24),.32+.98*lim(b.v/20))
 kit.marker.color.setRGB(.21+thrust*.93+stop*2.7,.048+thrust*.28+.034*stop,.016)
 kit.rim.color.setRGB(.49+.45*thrust,1.18+thrust*.19,1.68+thrust)
}


// Hardware uses the same local axes as the webbing it is mounted on.
function pressureVest(trunk){
 const panel=group(trunk)
 // Gathered storm cuff ends outside the moving coat pattern.
 cloth(panel,[[-.062,.194,.164],[-.046,.214,.174],[-.031,.221,.177],[-.011,.231,.182],[.004,.225,.172]],darkred,.008)
 welt(panel,t=>V(.221*cos(t*TAU),-.028,.177*sin(t*TAU)),.0056,kit.lining,50)
 welt(panel,t=>V(.222*cos(t*TAU),-.039,.174*sin(t*TAU)),.0018,kit.brass,50)
 for(let i of [-1,1]){
  const spine=new T.CatmullRomCurve3([V(i*.158,.009,-.143),V(i*.152,.122,-.158),V(i*.146,.256,-.144),V(i*.147,.364,-.151),V(i*.156,.46,-.14),V(i*.143,.495,-.121),V(i*.119,.514,-.09)])
  const side=V(cos(.51),0,i*sin(.51))
  const web=(u,v)=>spine.getPoint(v).addScaledVector(side,(u-.5)*.043)
  form(panel,kit.lining,5,28,web)
  for(let u of [.035,.965])welt(panel,t=>web(u,t),.003,carbon,28)
  const latch=(u,v,offset,w,h,d,m)=>{
   const p=web(u,v).addScaledVector(V(i*sin(.51),0,-cos(.51)),offset)
   let a=bezel(panel,p.x,p.y,p.z,w,h,d,min(.004,d*.27),m)
   a.rotation.y=-i*.51
  }
  latch(.5,.4,.003,.054,.084,.024,kit.lining)
  latch(.5,.413,.018,.038,.045,.009,kit.brass)
  latch(.5,.413,.023,.023,.031,.004,kit.lining)
  latch(.5,.356,.019,.016,.009,.009,kit.status)
  latch(.5,.721,.006,.089,.06,.021,kit.nickel)
  latch(.5,.721,.016,.082,.052,.009,i>0?kit.lining:kit.enamel)
  for(let n=-1;n<=1;n++)latch(.5+n*.45,.721,.023,.011,.033,.005,n===0?kit.lacquer:i>0?kit.enamel:kit.lining)
  const pouch=bezel(panel,i*.068,.132,-.181,.072,.118,.023,.011,darkred)
  pouch.rotation.y=-i*.275
  for(let j=0;j<3;j++)bezel(panel,i*.069,.142+j*.012,-.194,.047,.003,.004,.001,carbon).rotation.y=-i*.275
 }
 let zip=new T.CatmullRomCurve3([V(0,-.013,-.179),V(0,.067,-.192),V(0,.232,-.184),V(0,.366,-.193),V(0,.466,-.178),V(0,.493,-.152)])
 for(let i of [-1,1])welt(panel,t=>zip.getPoint(t).add(V(.008*i,0,0)),.006,kit.lining,24)
 welt(panel,t=>zip.getPoint(t),.004,kit.brass,24)
 bezel(panel,0,.427,-.193,.024,.036,.012,.004,kit.nickel)
 bezel(panel,0,.395,-.203,.015,.045,.008,.003,kit.brass)
 if(!film){
  // The left harness holds an enamel model of Cronus. The right houses
  // a receiver with a recessed speaker and a braided shoulder lead.
  const cx=.077,cy=.339
  orb(panel,cx,cy,-.174,.046,.046,.012,kit.lining)
  torus(panel,cx,cy,-.181,.042,.003,kit.brass)
  orb(panel,cx,cy,-.185,.018,.018,.005,kit.enamel)
  welt(panel,t=>{
   let a=t*TAU,x=cos(a)*.033,y=sin(a)*.007
   return V(cx+.91*x+.414*y,cy-.414*x+.91*y,-.188-.005*sin(a))
  },.002,kit.rim,32)
  bezel(panel,-.078,.331,-.177,.084,.13,.025,.009,kit.lining)
  bezel(panel,-.077,.356,-.19,.069,.055,.01,.004,carbon)
  for(let i=0;i<5;i++)bezel(panel,-.078,.34+i*.008,-.197,.05,.002,.003,.001,kit.nickel)
  for(let i=0;i<4;i++)bezel(panel,-.099+i*.013,.306,-.192,.009,.009,.005,.001,i===0?kit.rim:kit.marker)
  bezel(panel,-.075,.279,-.19,.064,.013,.012,.003,kit.lacquer)
  let wire=new T.CatmullRomCurve3([V(-.078,.39,-.18),V(-.067,.43,-.178),V(-.096,.476,-.153),V(-.141,.507,-.112),V(-.161,.494,-.056)])
  welt(panel,t=>wire.getPoint(t),.007,kit.lining,20)
  for(let i=0;i<3;i++)bezel(panel,-.078,.396+.006*i,-.181,.021,.003,.017,.001,kit.brass)
  for(let i of [-1,1]){
   for(let j=0;j<3;j++){
    let d=.008*j
    bezel(panel,.071*i,.155+d,-.197,.056,.003,.004,.001,j===2?kit.brass:kit.lining).rotation.y=-i*.275
   }
  }
 }
 // Layered neck seal. Narrow piping catches the key light at the collar.
 welt(panel,t=>V(.199*sin(t*TAU),.504,.152*cos(t*TAU)),.006,kit.lining,52)
 welt(panel,t=>V(.181*sin(t*TAU),.529,.154*cos(t*TAU)),.0025,kit.brass,52)
 groupTrim(panel)
}
function bootTrim(boot,lower,sign){
 const guard=group(lower)
 // The limb's positive local Z points forward from the shin.
 let pad=mesh(guard,new T.SphereGeometry(1,30,20),kit.lining,0,.012,.074,false)
 pad.scale.set(.106,.098,.077)
 if(!film){
  for(let r of [.068,.077])welt(guard,t=>{
   let a=t*TAU
   return V(r*cos(a),.012+.87*r*sin(a),.074+.077*sqrt(1-(r*cos(a)/.106)**2-(.87*r*sin(a)/.098)**2))
  },.0035,r<.07?carbon:kit.nickel,30)
  for(let j=-1;j<=1;j++){
   let y=.012+.019*j
   welt(guard,t=>{
    let x=(t-.5)*.084
    return V(x,y,.074+.077*sqrt(1-(x/.106)**2-((y-.012)/.098)**2))
   },.004,j===0?kit.lacquer:carbon,12)
  }
 }
 const plate=(u,v)=>{
  const a=(1-u*2)*.803
  return V((.117-.016*v)*sin(a),.018+.25*v+.016*(1-cos(a)),(.137-.026*v+.013*sin(pi*v))*cos(a))
 }
 form(guard,carbon,18,14,plate)
 for(let u of [.012,.988])welt(guard,v=>plate(u,v),.0035,kit.nickel,18)
 for(let n=0;n<3;n++)welt(guard,u=>plate(.13+.74*u,.266+.073*n),.005,kit.lining,14)
 for(let j=0;j<2;j++){
  const y=.126+.105*j
  welt(guard,t=>V((.098-j*.002)*sin(t*pi*1.6+.64),y,-(.119-j*.015)*cos(t*pi*1.6+.64)),.009,kit.lining,26)
  bezel(guard,sign*.096,y,-.012,.013,.028,.049,.004,kit.brass)
 }
 for(let i of [-1,1]){
  pipe(guard,V(i*.071,.018,.042),V(i*.11,.018,.042),.028,kit.lining)
  torus(guard,i*.111,.018,.042,.019,.004,kit.brass,0,pi/2)
  // Recessed aluminium runner, three independent bearing caps and two
  // cutouts. Its wheel centres are those used by the contact solver.
  bezel(boot,i*.041,-.074,-.045,.017,.051,.385,.007,kit.enamel)
  bezel(boot,i*.05,-.059,-.045,.005,.009,.343,.002,kit.lacquer)
  for(let z of [-.189,-.044,.101]){
   pipe(boot,V(i*.035,-.097,z),V(i*.052,-.097,z),.026,kit.enamel)
   pipe(boot,V(i*.052,-.097,z),V(i*.057,-.097,z),.017,kit.lining)
   pipe(boot,V(i*.057,-.097,z),V(i*.062,-.097,z),.012,kit.nickel)
   pipe(boot,V(i*.062,-.097,z),V(i*.064,-.097,z),.005,kit.lining)
  }
  for(let z of [-.117,.028])bezel(boot,i*.05,-.082,z,.005,.016,.071,.002,kit.lining)
  bezel(boot,i*.056,-.076,.13,.01,.013,.022,.003,kit.marker)
  bezel(boot,i*.077,.08,.019,.018,.066,.059,.009,kit.lining)
  bezel(boot,i*.087,.083,.012,.01,.029,.035,.004,kit.brass)
 }
 bezel(boot,0,-.043,-.043,.115,.028,.334,.012,kit.lining)
 for(let j=0;j<2;j++){
  let y=.081+.058*j
  welt(boot,t=>V(.084*cos(t*pi),y-.016*sin(t*pi),.012+.093*sin(t*pi)),.009,kit.lining,22)
 }
 bezel(boot,0,.078,.099,.085,.098,.033,.011,kit.lining)
 for(let i=0;i<3;i++)bezel(boot,0,.06+.019*i,.117,.059,.008,.005,.002,i===1?kit.marker:kit.nickel)
 bezel(boot,0,.022,.119,.096,.03,.021,.006,kit.lining)
 bezel(boot,0,.022,.131,.079,.014,.006,.003,kit.rim)
 groupTrim(guard);groupTrim(boot)
}


function makeRider(){
const root=group(),yaw=group(root),body=group(yaw),trunk=group(body),head=group(trunk,0,.65,0),legs=[],arms=[],wheels=[];
let layers=[],tieEnds=[],hip=orb(body,0,.005,0,.203,.158,.147,ink);
let coat=cloth(trunk,[[-.07,0,0],[-.045,.197,.15],[.012,.213,.162],[.075,.236,.17],[.17,.208,.158],[.36,.231,.167],[.46,.248,.151],[.51,.17,.126],[.55,.09,.094],[.557,0,0]],red,.058)
if(tailored)pressureVest(trunk);else seamFront()
function seamFront(){
 let stripe=mat(0x5c211e,.65,.16)
 for(let sign of [-1,1]){
 let joint=box(trunk,sign*.138,.404,-.133,.096,.063,.021,sign<0?ink:cream);joint.rotation.y=-sign*.34
 for(let j=0;j<3;j++)box(trunk,sign*(.134+.015*j),.411,-.151,.009,.043,.006,j===1?red:rubber)
 pipe(trunk,V(sign*.179,.485,-.101),V(sign*.168,.092,-.131),.017,carbon)
 box(trunk,sign*.172,.245,-.118,.046,.09,.04,ink)
 box(trunk,sign*.175,.254,-.14,.033,.023,.009,ruban)
 }
 pipe(trunk,V(0,.495,-.146),V(0,.08,-.174),.009,stripe)
 box(trunk,.01,.377,-.182,.016,.051,.012,alloy)
}
let pattern=coat.geometry.attributes.position,unfold=pattern.array.slice();
head.scale.setScalar(.91)
let stitch=mat(0xe4c082,.57),patchLeather=mat(0x263e48,.49,.21),weave=mat(0x102632,.7,.08,{bumpMap:grain,bumpScale:.0011})
function seam(m,p,r,c){mesh(m,new T.TubeGeometry(new T.CatmullRomCurve3(p),13,r,6,false),c,0,0,0,false)}
for(let k of [-1,1]){
seam(trunk,[V(k*.21,.066,.094),V(k*.168,.223,.118),V(k*.178,.453,.126),V(k*.086,.508,.139)],.005,darkred)
if(tailored)continue
seam(head,[V(k*.072,.021,.163),V(k*.073,.102,.127),V(k*.071,.148,.073),V(k*.066,.151,-.061),V(k*.098,.077,-.145)],.007,rubber)
torus(head,.153*k,-.023,0,.043,.005,stitch,0,pi/2)
for(let j=0;j<4;j++)orb(head,k*.146,.022,.039-j*.025,.006,.007,.008,alloy)
}
if(!tailored)cloth(trunk,[[-.054,.191,.157],[-.049,.214,.16],[-.012,.218,.169],[0,.211,.165]],darkred,.012)
cloth(trunk,[[.436,.21,.139],[.48,.21,.147],[.54,.18,.15],[.565,.126,.118],[.56,0,0]],darkred,.04);
orb(trunk,0,.491,.096,.2,.086,.099,red);orb(trunk,0,.56,0,.096,.14,.088,ink)
for(let i of [-1,1]){
let a=box(trunk,i*.145,.315,.135,.031,.32,.024,ink);a.rotation.z=-i*.19;
box(trunk,i*.15,.349,.149,.04,.055,.013,alloy).rotation.z=-i*.19;
box(trunk,i*.142,.35,.158,.022,.025,.009,rubber);
pipe(trunk,V(i*.194,.08,.096),V(i*.199,.385,.093),.004,cream)
}
let bag=orb(trunk,0,.11,.149,.197,.079,.049,ink);bag.rotation.z=-.09;
box(trunk,.073,.106,.191,.083,.045,.009,carbon);box(trunk,-.096,.125,.192,.054,.013,.01,ruban)
let badge=tex(512,512,c=>{c.fillStyle='#ffefcb';c.translate(256,210);c.rotate(-.27);for(let d of [0,pi]){c.rotate(d);c.beginPath();c.arc(-55,0,106,pi/2,1.5*pi);c.arc(-55,0,43,1.5*pi,pi/2,true);c.fill()}c.rotate(.27+pi);c.font='bold 54px Arial';c.textAlign='center';c.fillText('C R O N U S',0,200)})
let patch=mesh(trunk,new T.PlaneGeometry(1,1,16,6),new T.MeshBasicMaterial({map:badge,transparent:true,alphaTest:.3}),0,.311,.182,false);patch.scale.set(.218,.194,1)
let uvp=patch.geometry.attributes.position
for(let j=0;j<uvp.count;j++)uvp.setZ(j,-.083*uvp.getX(j)**2-.013*uvp.getY(j)**2)
for(let i of [-1,1]){pipe(trunk,V(i*.112,.152,.176),V(i*.153,.461,.123),.007,ink)
box(trunk,i*.12,.196,.181,.024,.044,.014,alloy);box(trunk,i*.12,.196,.19,.015,.025,.007,ink)}
pipe(trunk,V(-.12,.126,.19),V(.122,.108,.192),.004,carbon)
if(!tailored)for(let i=-6;i<7;i++)box(trunk,i*.017,.128-.00125*i,.194,.009,.003,.008,alloy)
// Small waxed canvas pack with piping and zip tabs
let pack=group(trunk,0,.284,.164);pack.rotation.x=-.03
cloth(pack,[[-.191,.061,.041],[-.182,.135,.062],[-.157,.159,.089],[-.098,.159,.091],[.06,.166,.086],[.15,.146,.072],[.175,.101,.052],[.181,0,0]],weave,.019)
cloth(pack,[[-.158,.158,.09],[-.144,.164,.093],[-.119,.165,.093],[-.111,.16,.093]],patchLeather,.01)
for(let k of [-1,1]){
seam(pack,[V(k*.06,.169,.045),V(k*.133,.134,.063),V(k*.148,.069,.061),V(k*.139,-.086,.066),V(k*.127,-.144,.063)],.005,alloy)
seam(pack,[V(k*.1,.125,.041),V(k*.183,.183,-.057),V(k*.164,.218,-.122),V(k*.121,.187,-.261)],.022,weave)
for(let i=0;i<5;i++){box(pack,k*.116,.065-i*.036,.071,.032,.016,.013,carbon)}
box(pack,k*.119,-.064,.075,.031,.045,.017,alloy);box(pack,k*.119,-.064,.087,.019,.032,.009,ink)
let tie=group(pack,k*.119,-.081,.084)
box(tie,0,-.045,0,.021,.09,.006,k>0?ruban:red);box(tie,0,-.075,.005,.021,.01,.004,cream)
tieEnds.push(tie)}
if(!tailored)box(pack,0,.008,.088,.173,.178,.018,darkred)
if(!tailored)box(pack,0,.009,.098,.161,.163,.008,red)
patch.position.set(0,.29,.272);patch.scale.set(.143,.141,1)
for(let j=0;j<uvp.count;j++)uvp.setZ(j,-.006*uvp.getX(j)**2-.003*uvp.getY(j)**2)
if(!tailored)for(let j=-5;j<=5;j++){box(pack,j*.012,-.111,.096,.008,.004,.004,alloy);box(pack,j*.012,.113,.078,.008,.004,.004,alloy)}
if(!tailored)box(pack,.053,-.113,.101,.039,.013,.008,stitch)
let ceramicSeal=mat(0xc9d1cf,.37,.45);
for(let k of [-1,1]){
for(let j of [-1,1])box(pack,k*.14,.023+j*.115,.056,.055,.029,.031,ceramicSeal)
pipe(pack,V(k*.158,-.093,.025),V(k*.158,.108,.025),.029,carbon)
pipe(pack,V(k*.158,.051,.025),V(k*.158,.092,.025),.031,ice)
seam(trunk,[V(k*.165,.262,.19),V(k*.237,.19,.037),V(k*.19,.206,-.074)],.013,carbon)
if(!tailored)box(head,k*.151,-.015,.054,.03,.044,.066,alloy)
}
patch.visible=false
if(tailored){pressureHelmet(head);coolingUnit(pack);groupTrim(pack)}else{
box(pack,0,.01,.111,.197,.193,.041,ink)
torus(pack,0,.014,.134,.078,.009,alloy)
torus(pack,0,.014,.14,.058,.006,ice)
orb(pack,0,.014,.144,.045,.045,.012,rubber)
for(let j=0;j<7;j++)box(pack,0,.014,.163,.006,.064,.005,alloy).rotation.z=j*pi/7
box(pack,0,-.116,.104,.119,.012,.008,ice)
let visor=mat(0x15243a,.16,.51)
visor.onBeforeCompile=sh=>sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`vec3 dir=reflect(-normalize(vViewPosition),normal); outgoingLight+=mix(vec3(.03,.065,.09),vec3(.48,.37,.22),smoothstep(.0,.13,dir.y))*(.34+.42*pow(1.-abs(normal.z),2.));outgoingLight+=vec3(.6,.81,1.)*pow(max(0.,dir.y),6.);
#include <opaque_fragment>`)
orb(head,0,0,0,.137,.151,.16,carbon);orb(head,0,.002,-.046,.145,.104,.147,visor);
cloth(head,[[-.017,.143,.171],[.003,.154,.181],[.07,.145,.17],[.113,.119,.149],[.146,.079,.112],[.156,0,0]],cream)
cloth(head,[[-.038,.141,.161],[-.023,.151,.174],[-.013,.152,.176]],alloy)
for(let i=-1;i<=1;i++){box(head,i*.042,.059,.161,.021,.054,.009,rubber).rotation.x=-.37;box(head,i*.04,-.003,.181,.031,.012,.008,i?red:ice)}
box(head,0,.024,.18,.109,.029,.009,ink)
}
for(let i of [-1,1]){
if(!tailored){
for(let [x,r,c] of [[.135,.059,rubber],[.146,.043,alloy],[.154,.031,ink]])orb(head,i*x,-.025,-.002,.013,r,r,c)
pipe(head,V(i*.11,-.043,.05),V(i*.08,-.13,-.04),.014,rubber)
}
let upper=group(yaw),lower=group(yaw),boot=group(yaw),side=red;
seam(upper,[V(i*.081,.046,.057),V(i*.099,.123,.064),V(i*.085,.398,.056)],.005,patchLeather);
cloth(upper,[[-.02,0,0],[0,.102,.11],[.065,.125,.119],[.26,.105,.108],[.38,.104,.103],[.453,.09,.092],[.47,0,0]],fabric,.044,i);
orb(upper,i*.088,.27,0,.046,.106,.092,ink)
box(upper,i*.122,.27,.0,.028,.137,.125,carbon);box(upper,i*.138,.29,.0,.005,.021,.09,ruban)
cloth(lower,[[-.02,0,0],[0,.103,.096],[.085,.102,.115],[.15,.095,.114],[.32,.081,.09],[.39,.075,.078],[.416,0,0]],ink,.051,i)
if(!tailored)orb(lower,0,.026,-.058,.096,.095,.066,carbon);
cloth(lower,[[.285,.092,.11],[.302,.093,.11]],cream)
orb(boot,0,.019,-.05,.081,.084,.173,rubber);orb(boot,0,.106,.01,.084,.116,.093,carbon);orb(boot,0,.011,-.1,.084,.057,.127,cream);
for(let y of [.04,.095,.148]){let a=box(boot,0,y,y<.09?-.096:-.042,.169,.026,.097,y===.148?red:ink);a.rotation.x=-.3;box(boot,i*.087,y,-.066,.018,.028,.044,alloy)}
if(!tailored){
for(let j of [-1,1]){
box(boot,j*.042,-.067,-.047,.015,.05,.38,cream);
box(boot,j*.049,-.051,-.04,.012,.011,.32,red)
}
for(let k of [-1,1]){
seam(boot,[V(k*.064,.029,.074),V(k*.079,.093,.025),V(k*.079,.144,-.016)],.007,stitch)
box(boot,k*.065,.071,.056,.02,.096,.025,ink)
for(let y of [.054,.099,.149])box(boot,k*.056,y,.071,.033,.011,.032,cream)}
}
for(let j=-1;j<=1;j++){
let wh=group(boot,0,-.097,j*.145-.044);wheels.push(wh);
torus(wh,0,0,0,.052,.017,rubber,0,pi/2);
torus(wh,0,0,0,.036,.008,ruban,0,pi/2)
pipe(wh,V(-.054,0,0),V(.054,0,0),.015,alloy);
for(let a=0;a<6;a++)box(wh,0,.024*sin(a*pi/3),.024*cos(a*pi/3),.036,.01,.035,carbon).rotation.x=-a*pi/3
if(tailored)groupTrim(wh)}
if(!tailored){
box(boot,0,.026,.11,.086,.023,.013,ice)
for(let j of [-1,1]){box(boot,j*.045,-.061,.121,.023,.022,.021,new T.MeshBasicMaterial({color:C(0xff9f33).multiplyScalar(5)}));box(boot,j*.058,-.068,.064,.009,.017,.19,ice);orb(boot,j*.068,.071,.072,.013,.012,.029,ruban)}
}else bootTrim(boot,lower,i)
legs.push({upper,lower,boot,i});
let bicep=group(trunk,i*.219,.43,0),elbow=group(bicep,0,-.302,0),hand=group(elbow,0,-.275,0)
cloth(bicep,[[-.35,0,0],[-.3,.075,.078],[-.22,.078,.079],[-.07,.096,.115],[.014,.089,.092],[.064,.055,.064],[.07,0,0]],side,.05);
cloth(bicep,[[-.174,.092,.096],[-.139,.093,.101]],cream)
cloth(elbow,[[-.3,0,0],[-.276,.053,.06],[-.18,.065,.068],[-.06,.08,.087],[.018,.068,.07],[.04,0,0]],side,.055)
cloth(elbow,[[-.285,.063,.071],[-.24,.066,.073]],ink)
orb(hand,0,-.047,0,.043,.076,.059,rubber);box(hand,i*.037,-.044,.007,.024,.09,.082,carbon)
for(let j=-2;j<2;j++){let digit=orb(hand,-i*.004,-.128+abs(j)*.005,j*.024+.015,.016,.051,.014,ink);digit.rotation.z=-i*.25}
orb(hand,-.023*i,-.058,-.054,.023,.046,.024,rubber).rotation.x=.45
if(tailored){sleeveTrim(bicep,elbow,i);groupTrim(hand)}
arms.push({bicep,elbow,hand,i})}
let shadowM=new T.MeshBasicMaterial({map:tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#000c');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
let shadow=mesh(root,plane,shadowM,0,.014,0,false);shadow.rotation.x=-pi/2;shadow.scale.set(1.21,1.82,1);shadow.renderOrder=2;
for(let leg of legs){leg.pad=mesh(yaw,plane,shadowM,0,.022,0,false);leg.pad.rotation.x=-pi/2;leg.pad.scale.set(.38,.72,1);leg.pad.renderOrder=2}
function aimLimb(g,a,b,len){g.position.copy(a);let v=b.clone().sub(a);g.scale.y=v.length()/len;let y=v.normalize(),z=X.clone().cross(y).normalize(),x=y.clone().cross(z);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}
function pose(t,turn,air,bend,spin,travel,pushing,fit){
let glide=pow(.5+.5*cos(travel*.114),3)
let freq=travel*.391+.14*sin(travel*.41),sw=sin(freq)
let push=pushing*(.44+.51*glide)*(1-air)
let shift=push*sin(freq-.43),braking=fit?.brake||0
let roll=turn*.86+.16*shift,vs=.156*roll-.101*shift;
for(let n=0;n<pattern.count;n++){
let x=unfold[n*3],y=unfold[n*3+1],z=unfold[n*3+2],a=lim(1-y*2.1);
pattern.setXYZ(n,x*(1+a*.024*sin(y*59+sw*3+t*4)),y+.009*x*turn+a*.008*sin(19*x+t*4),z*(1+.05*a*sin(72*y+t*5+z*28)))}
pattern.needsUpdate=true;coat.geometry.computeVertexNormals()
pack.rotation.z=turn*.051+shift*.032;pack.position.y=.284+.008*cos(freq*2)*push
for(let [n,e] of tieEnds.entries()){e.rotation.x=-.41-.19*sin(t*4+n)-air*.5;e.rotation.z=-turn*.5+.17*sin(t*5+n)}
shadowM.opacity=(1-S(0,.61,air))*.88;yaw.rotation.y=spin;
body.position.set(vs,.888-bend*.163+cos(2*freq)*.021*push-air*.112,.063+bend*.085)
if(fit){
 body.position.y-=fit.crouch
 body.position.x-=.056*braking
 shadow.position.y=fit.center+.004
 shadow.rotation.set(-pi/2,0,fit.bank,'ZXY')
}
trunk.rotation.set(-.42-.43*bend+.22*air,-.125+turn*.35+sw*.3*push+.216*braking,-roll*.56,'ZXY');
let winding=fit?.tuck||0,tight=abs(winding)
trunk.rotation.y+=.21*winding
trunk.rotation.x+=.123*tight
head.rotation.set(.31+.21*bend-.11*tight,.12-turn*.57+.32*winding,.04*sin(2*t))
// At rest the skates stay planted. Straighten the back, let the shoulders
// drop with each breath and shift weight over one skate before the other.
let still=fit?.rest||0,breath=sin(t*1.72-.28),balance=sin(.91*t+.36)
let query=(fit?.calling||0)*still
if(still){
 let glance=fit.glance
 body.position.x+=still*(.037*balance-.012)
 body.position.z-=still*.036
 let standing=1.03
 for(let i of [-1,1]){
  let foot=fit.feet[i>0?1:0].foot
  let reach=.82+.0045*breath-.007*i*balance
  let h=foot.y+sqrt(max(.22,reach**2-(body.position.x+.106*i-foot.x)**2-(body.position.z-foot.z)**2))
  standing=min(standing,h)
 }
 body.position.y=mix(body.position.y,standing,still)
 trunk.rotation.x=mix(trunk.rotation.x,-.182+.014*breath,still)
 trunk.rotation.y=mix(trunk.rotation.y,-.037+.033*balance+.24*glance,still)
 trunk.rotation.z+=still*(-.026*balance-.01)
 head.rotation.x=mix(head.rotation.x,.223+.041*sin(t*.71)-.012*breath,still)
 head.rotation.x-=.33*query
 head.rotation.y=mix(head.rotation.y,.031+.139*sin(t*.64+.48)+.76*glance,still)
 head.rotation.z=mix(head.rotation.z,.025*balance,still)
}
for(let {i,upper,lower,boot} of legs){
let step=S(-.13,1,cos(freq-.63)*i)*push,rec=S(-.14,1,sin(freq-.58)*i)*push
let foot=V(i*(.135+.293*step+.019*air)+turn*.031,.167+.117*rec+(.139+.051*i)*air,i*.102+.153*step+.125*rec+air*(.136+i*.082))
let solved=fit?.feet[i>0?1:0]
if(solved)foot.copy(solved.foot)
let pelvis=body.position.clone().add(V(i*.106,.0,0)),d=foot.clone().sub(pelvis),pole=V(.25*i+turn*.33,0,-1);
let knee=pelvis.clone().lerp(foot,.53).addScaledVector(pole.projectOnPlane(d).normalize(),sqrt(max(.009,.428**2-d.lengthSq()*.25)))
aimLimb(upper,pelvis,knee,.45);aimLimb(lower,knee,foot,.395);
let pad=legs[i<0?0:1].pad
pad.position.set(foot.x,solved?solved.ground+.004:.019,foot.z)
pad.visible=rec<.28;boot.position.copy(foot)
if(solved){
 boot.rotation.copy(solved.rotation)
 pad.rotation.set(solved.slopeX,solved.rotation.y,solved.slopeZ,'YXZ')
 pad.rotateX(-pi/2)
}else boot.rotation.set(-rec*.29+.27*air*i,-.028*i-.25*step*i-turn*.106,.139*turn-i*step*.21)
}
for(let {i,bicep,elbow,hand} of arms){
bicep.rotation.set(-.38+i*(.17+.95*cos(freq-.1)*push)+.43*turn*i-.28*bend,i*.1,i*(.34+.87*air+.13*sin(2*t+i)+.27*braking)-.53*turn,'ZXY')
// Pull the hands to the chest as the turn accelerates. Open before contact.
bicep.rotation.x=mix(bicep.rotation.x,.19+.128*i,tight)
bicep.rotation.z=mix(bicep.rotation.z,i*.18,tight)
elbow.rotation.x=mix(.59+.19*i+.19*sw*i*push+.27*bend,1.81,tight)
elbow.rotation.z=-i*.68*tight;hand.rotation.z=.12*i
if(still){
 bicep.rotation.x=mix(bicep.rotation.x,-.13+i*(.108+.026*balance)-.022*breath,still)
 bicep.rotation.z=mix(bicep.rotation.z,i*(.223+.013*breath)+.021*balance,still)
 elbow.rotation.x=mix(elbow.rotation.x,.63+.109*i+.024*breath,still)
 elbow.rotation.z+=still*(-i*.126)
 hand.rotation.z-=still*i*.065
 if(i===1&&query>0){
  bicep.rotation.x=mix(bicep.rotation.x,.47,query)
  bicep.rotation.z=mix(bicep.rotation.z,.24,query)
  elbow.rotation.x=mix(elbow.rotation.x,1.94,query)
  elbow.rotation.z=mix(elbow.rotation.z,-.61,query)
  hand.rotation.z-=.18*query
 }
}}
for(let m of wheels)m.rotation.x=-travel/.069;
}
return {root,pose,legs}}
const rider=makeRider();

// The radius of the wave is independent of the forward speed.
const beats=[1.31,7.88,14.23,21.98,29.24,34.4,45.55,53.35,61.93,68.17,74.18,81.29,86.67]
const holes=beats.map((v,i)=>[v-(i==12?.58:i==4||i==8?.345:.192),v+(i==4||i==8?.345:.193)])
function bump(t,a,b,d){return S(a,a+d,t)*(1-S(b-d,b,t))}
function axisAt(s){
let t=s/SPD,f=t*TAU/72;
return V(-10*cos(6*f)+4.2*cos(11*f)+3.5*sin(3*f),-2.71*sin(6*f)+1.4*cos(11*f)-4.5*sin(f)+6*bump(t,20,29,3.8)+10*bump(t,82,91,3.5)-5*bump(t,6,14,2.7),-s)
}
function bankAt(t){
let u=t*TAU/72
return .138*cos(u*9)+.09*sin(u*5)-.21*bump(t,5,11,2)+.32*bump(t,24,30,2)+.38*bump(t,58,62,1.9)-.36*bump(t,84,89,2.1)
}
function rail(s){
let t=s/SPD,bank=bankAt(t)
let angle=TAU*S(34.84,45.1,t),b=bank+angle
let base=axisAt(s),f=axisAt(s+.05).sub(axisAt(s-.05)).normalize(),x=f.clone().cross(Y).normalize(),y=x.clone().cross(f).normalize()
let up=y.clone().multiplyScalar(cos(b)).addScaledVector(x,sin(b)),right=x.clone().multiplyScalar(cos(b)).addScaledVector(y,-sin(b))
let p=base.addScaledVector(y,11*cos(bank)).addScaledVector(x,11*sin(bank)).addScaledVector(up,-11)
let w=5.75+.75*sin(t*1.6)+.54*cos(3.2*t)+1.6*bump(t,0,5,1.12)+3*bump(t,23,33,1.56)+1.2*bump(t,71,86,1.6)
return {p,up,right,f,w,t,b,x,y}
}
function deck(r,x){
let edge=max(0,abs(x)-r.w+.79),fork=bump(r.t,23.1,33,2.05);
return .027*x*x+.034*sin(x*2.7+r.t*3)*cos(x*1.133-r.t*.5)+.003*edge+
fork*(1.18*Math.tanh(x*.76)+.73*sin(r.t*1.6)*x*.19)
}
function place(r,x=0,h=0,z=0){return r.p.clone().addScaledVector(r.up,h).addScaledVector(r.right,x).addScaledVector(r.f,z)}
function here(t,x=0,h=0,z=0){return place(rail(t*SPD),x,h,z)}
function basis(x,y,f){return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,f.clone().negate()))}
function stand(t,x=0,h=0){
let r=rail(t*SPD);let g=group(scene,...place(r,x,h).toArray());g.quaternion.copy(basis(r.right,r.up,r.f));return g}
function geom(v,uv,ix,col){
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(col)g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();return g
}
function gridIndices(d,n,m){
for(let i=0;i<n;i++)for(let j=0;j<m;j++){let v=i*(m+1)+j;d.push(v,v+1,v+1+m,v+1+m,v+1,v+2+m)}
}
// Exposed cross-section. Surface and side boundary vertices are reused verbatim.
// A curved, eroded underside replaces the old rectangular closing strip.
const keelCuts=14
function keelRing(lower,i,r){
 let a=V().fromArray(lower,(i*12+5)*3),b=V().fromArray(lower,(i*12+11)*3),row=[]
 for(let k=0;k<=keelCuts;k++){
  let u=k/keelCuts,t=r.t*SPD
  let ridge=.15*cos(1.7*k+t*.8)+.22*sin(k*.58-t*.49)+.13*sin(3.43*k+.13*t)
  let depth=(1.34+.42*cos(.29*t)+ridge)*(4*u*(1-u))**.61
  row.push(!k?a:k===keelCuts?b:a.clone().lerp(b,u).addScaledVector(r.up,-depth))
 }
 return row
}
function stratumIce(fractured){
 let m=mat(white,.42,.045,{side:T.DoubleSide,vertexColors:true,map:textures.glacier,bumpMap:textures.glacier,bumpScale:.044})
 m.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{fractures:{value:fractured},mist:{value:grain},rime:{value:textures.ice},dusk:darkness})
  sh.vertexShader='varying vec2 planeUV;\n'+sh.vertexShader.replace('#include <project_vertex>','planeUV=uv;\n#include <project_vertex>')
  sh.fragmentShader='varying vec2 planeUV;\nuniform sampler2D fractures,mist,rime;uniform float dusk;\n'+sh.fragmentShader.replace('#include <color_fragment>','').replace('#include <map_fragment>',`
vec2 pIce=planeUV;
vec2 localIce=vec2(pIce.x,pIce.y-.184*sin(pIce.x*1.36+pIce.y*.72)-.056*cos(pIce.x*3.1));
vec3 mountain=texture2D(map,localIce*vec2(.153,.21)).rgb;
vec3 milk=texture2D(rime,localIce*vec2(.25,.312)).rgb;
vec3 micro=texture2D(mist,pIce*.72).rgb;
float depth=saturate(vColor.r);
float bank=pow(max(0.,1.-depth),2.6);
float bands=localIce.y*5.4+mountain.r*.68+.45*micro.x;
float strata=.13+.87*smoothstep(.72,.975,cos(bands+.46*sin(bands*1.92)));
float layer=exp(-19.*depth)*(.76+milk.r*.6)+milk.g*.36+strata*(.135+.065*bank);
float surface=1.-smoothstep(.0,.046+.022*milk.r,depth);
float bright=saturate(.87*layer+vColor.b*.29+.27*surface);
vec3 veins=texture2D(fractures,localIce*vec2(.148,.23)).rgb;
vec3 buried=texture2D(fractures,pIce*vec2(.216,.32)+normalize(vViewPosition).xy*.056).rgb;
float cracks=dot(veins,vec3(.69,.45,.26))+dot(buried,vec3(.25,.24,.14));
// The vertical fault widens and branches under the snow lip. Limit contrast once it falls below a pixel.
float crease=pIce.x+.123*pIce.y+.11*sin(localIce.y*1.75+pIce.x*1.3)+.36*cos(pIce.x*1.31+pIce.y*.74);
float wav=crease*3.67+.94*sin(crease*2.08)+.057*sin(12.05*localIce.y+8.23*pIce.x)+.23*mountain.g;
float vein=abs(sin(wav)); float aa=max(.013,.79*fwidth(wav));
float fault=(1.-smoothstep(.008,.025+aa,vein))*(1.-smoothstep(.07,.53,aa))*smoothstep(.1,.79,.64+.37*sin(crease*2.18)-.45*depth);
float fault2=abs(sin(wav+2.55*sin(localIce.y*.87)+.69*localIce.y));
cracks+=fault*(.19+.44*milk.g)+(.18+.05*micro.g)*(1.-smoothstep(.0,.021+aa,fault2))*(1.-smoothstep(.05,.4,aa))*bank;
vec3 lake=vec3(.006,.024,.069)+mountain*vec3(.31,.59,.79)+milk*vec3(.12,.25,.34);
lake=mix(lake,vec3(.64,.84,.91)*(.61+mountain*.85+milk*.51),bright*.81);
diffuseColor.rgb=lake*(.34+.66*pow(1.-depth,.85))*vColor.g+cracks*vec3(.42,.79,.96);
`).replace('#include <roughnessmap_fragment>',`
#include <roughnessmap_fragment>
roughnessFactor=clamp(.268+bright*.36+micro.r*.094-.11*vColor.b,.205,.78);
`).replace('#include <opaque_fragment>',`
float edgeIce=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.12);
float under=(.042+.24*bank+.11*strata+.21*vColor.b+.25*cracks)*(.36+.77*vColor.g);
outgoingLight+=(vec3(.031,.158,.264)*under+edgeIce*vec3(.044,.133,.178)+surface*vec3(.092,.16,.17))*(1.-dusk*.59);
#include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=> 'calvedIce'
 return m
}
function closeGlacier(r,top,lower,belly,d,K,skin){
 let ring=(i,k)=>V().fromArray(top,(i*(K+1)+k)*3),side=(k,h)=>V().fromArray(lower,(d*12+(k?6:0)+h)*3)
 let edge=(arr,t)=>{let x=t*(arr.length-1),i=min(Math.floor(x),arr.length-2);return arr[i].clone().lerp(arr[i+1],x-i)}
 let rim=Array.from({length:K+1},(_,k)=>ring(d,k)),walls=[0,1].map(k=>Array.from({length:6},(_,h)=>side(k,h)))
 let out=r.f.clone().multiplyScalar(d?1:-1),phase=r.t*.938,wide=K*5,high=25
 let verts=[],uv=[],col=[],ix=[]
 function put(pt,v,occlusion=1,chip=0){
  let j=verts.length/3,local=pt.clone().sub(r.p)
  verts.push(...pt.toArray());uv.push(phase*.41+local.dot(r.right),-local.dot(r.up)+phase*.29)
  col.push(v,occlusion,chip)
  return j
 }
 // The four profiles describe a closed patch, banked and pitched in the track frame.
 function sample(u,v){
  let roof=edge(rim,u),base=edge(belly,u)
  let home=roof.lerp(base,v),x=(u-.5)*r.w*2,depth=v*5
  for(let k of [0,1]){
   let wall=walls[k],delta=edge(wall,v).sub(wall[0].clone().lerp(wall[5],v))
   home.addScaledVector(delta,(k?u:1-u)**1.35)
  }
  let y=depth+phase+.132*sin(x*.93+phase)+.055*cos(2.2*x-depth)
  let q=x+.14*depth+.172*sin(y*1.46)+phase*1.74
  let sheet=2.57*q+.71*cos(1.82*q-phase)+.4*sin(y*1.65)
  let glaze=S(.71,.95,sin(sheet))*(.5+.5*cos(sheet*.36+phase))
  let blade=.4*abs(cos(2.84*sheet-.49*depth))+.6*(1-abs(sin(.74*sheet+depth*.7)))
  let fissile=glaze*blade*(1-S(.076,.29,v))*S(0,.026,v)
  let seam=abs(sin(q*1.69+.66*cos(y*.94)+.43*sin(q*2.9)))
  let split=(1-S(.0,.24,seam))*(.63+.37*sin(q*.96+y*.36))
  let dents=.12*cos(q*2.25)+.089*sin(x*3.7-phase)+.067*cos(q*8.15+y*3.1)-.37*split
  let strata=.09*Math.tanh(3.4*sin(y*4.76+.74*sin(y*2.68)))+.054*cos(y*8.15+q)
  let trim=S(0,.085,min(u,1-u))*(1-S(.77,1,v))
  let rise=S(0,.12,v)*(.102+dents+strata-.38*v)+.064*exp(-((v-.027)**2)/.00067)*S(0,.012,v)
  rise+=.28*fissile+(.051*sin(5.41*q)+.028*cos(17.32*q))*S(0,.014,v)*(1-S(.26,.64,v))
  home.addScaledVector(out,trim*rise)
  return [home,.95+trim*(.43*dents+.53*strata-.32*split),fissile*trim]
 }
 function tri(a,b,c){if(d)ix.push(a,b,c);else ix.push(a,c,b)}
 function link(a,b){
  // Stitch two nested rows with different counts without introducing T-vertices.
  let i=0,k=0
  while(i+1<a.length||k+1<b.length){
   if(k+1===b.length||(i+1<a.length&&(i+.5)*(b.length-1)<(k+.5)*(a.length-1))){tri(a[i],a[i+1],b[k]);i++}
   else{tri(a[i],b[k+1],b[k]);k++}
  }
 }
 let highRow=rim.map(pt=>put(pt,0)),lowRow=belly.map(pt=>put(pt,1,.65))
 let left=[highRow[0]],right=[highRow[K]]
 for(let j=1;j<5;j++){left.push(put(walls[0][j],j/5));right.push(put(walls[1][j],j/5))}
 left.push(lowRow[0]);right.push(lowRow[keelCuts])
 let last=highRow,insideLeft=[],insideRight=[],sections=[]
 for(let h=1;h<high;h++){
  let v=h<6?[0,.008,.021,.047,.089,.148][h]:h/high,row=[]
  for(let k=1;k<wide;k++){
   let u=k/wide,[pt,shade,splinter]=sample(u,v)
   row.push(put(pt,v,shade,splinter))
  }
  link(last,row);last=row;insideLeft.push(row[0]);insideRight.push(row[row.length-1])
  if(h===2||h===5||h===10||h===15||h===20||h===23)sections.push(row.filter((_,k)=>!k||k===row.length-1||(k+1)%5===0))
 }
 link(last,lowRow);link(insideLeft,left);link(right,insideRight)
 let face=mesh(scene,geom(verts,uv,ix,col),skin)
 face.name='Calving face'
 if(!film){
  // Keep the entire silhouette, UVs and vertex normals. Only the hidden
  // interior topology changes when a landing is hundreds of metres away.
  ix=[];last=highRow
  for(let row of sections){link(last,row);last=row}
  link(last,lowRow);link(sections.map(row=>row[0]),left);link(right,sections.map(row=>row[row.length-1]))
  let coarse=new T.BufferGeometry()
  for(let key of Object.keys(face.geometry.attributes))coarse.setAttribute(key,face.geometry.attributes[key])
  coarse.setIndex(ix)
  iceCliffs.push([face,face.geometry,coarse,r.t*SPD])
 }
 return face
}


function skatingIce(fractured){
let material=mat(white,.38,.09,{map:textures.ice,vertexColors:true,side:T.DoubleSide});
material.onBeforeCompile=sh=>{
Object.assign(sh.uniforms,uniforms,{crack:{value:fractured},flake:{value:grain},stoneMap:{value:textures.glacier},beacon:kit.beacon,echo:kit.echo})
sh.vertexShader='varying vec3 worldIce; varying vec2 uvIce;\n'+sh.vertexShader.replace('#include <project_vertex>','worldIce=position;uvIce=uv;\n#include <project_vertex>')
sh.fragmentShader=planetGL+'\nvarying vec3 worldIce;varying vec2 uvIce;uniform sampler2D flake,stoneMap,crack;uniform vec4 beacon,echo;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
vec2 l=uvIce;
vec3 ey=normalize(cameraPosition-worldIce);
vec3 fissure=texture2D(crack,l*1.1).rgb;
vec3 deep=texture2D(crack,l*.72-ey.xz*.062).rgb;
vec3 skin=texture2D(map,l).rgb;
vec3 depth1=texture2D(map,l*.67+vec2(.13,.41)-ey.xz*.049).rgb;
vec3 depth2=texture2D(map,l*.37+vec2(.65,.23)-ey.xz*.09).rgb;
float flecks=texture2D(flake,l*3.1).r;
float frost=texture2D(flake,l*.37).r;
float coast=smoothstep(.555,.815,frost+vColor.r*.12);
vec3 glaze=texture2D(stoneMap,l*.56+vec2(.32,.23)).rgb;
vec3 initial=skin*vec3(.39,.61,.8)+depth1*vec3(.31,.67,.95)+depth2*vec3(.29,.47,.59);
vec3 lowblue=vec3(.012,.036,.058);
diffuseColor.rgb=mix(lowblue+initial*.57,glaze*vec3(.9,1.,1.16),coast*.77);
diffuseColor.rgb*=1.+(flecks-.62)*.27;
float damage=dot(fissure,vec3(.55,.45,.24))+dot(deep,vec3(.23,.24,.14));
diffuseColor.rgb+=damage*vec3(.92,.99,1.1);
`).replace('#include <color_fragment>','').replace('#include <roughnessmap_fragment>',`
#include <roughnessmap_fragment>
roughnessFactor=clamp(.104+.315*coast+.46*skin.r+.06*(flecks-.62)+.15*damage,.095,.84);`).replace('#include <normal_fragment_maps>',`
vec2 warp=texture2D(flake,l*1.6).rg;
vec3 terrainN=inverseTransformDirection(normal,viewMatrix);
vec3 shake=vec3((flecks-.61)*.011,0.,(depth1.g-.19)*.092);
vec3 nIce=normalize(terrainN+shake);
normal=normalize((viewMatrix*vec4(nIce,0.)).xyz);`).replace('#include <opaque_fragment>',`
vec3 dir=reflect(-ey,nIce);
float fres=pow(1.-clamp(dot(ey,nIce),0.,1.),3.);
vec3 env=cronus(dir,false);
float mirror=.073+.34*fres;
outgoingLight+=min(env,vec3(3.))*mirror*(1.-coast*.73)*(1.-.38*smoothstep(.03,.24,skin.r));
outgoingLight+=vec3(.19,.42,.49)*depth1.r*(1.-dusk*.59);
outgoingLight+=vec3(.063,.21,.27)*pow(skin.r,2.);
${tailored?`float crest=smoothstep(.03,1.,vColor.g);
outgoingLight=mix(outgoingLight,outgoingLight*.63+vec3(.097,.205,.28)*(.63+glaze.rgb),crest);`:''}
${film?'':`if(beacon.w>.001){
 // The scan follows the true ice surface, including both banks and the
 // seams of the fork. Nothing floats across the skater or over a gap.
 vec3 arm=beacon.xyz-worldIce;
 float d2=max(dot(arm,arm),.2);
 vec3 beam=arm*inversesqrt(d2);
 float spec=pow(max(0.,dot(beam,dir)),134.);
 float spill=max(dot(beam,nIce),0.)/(1.+d2);
 float r=length(worldIce-echo.xyz);
 float phase=echo.w;
 float wave=.35+5.33*phase;
 float width=.065+.21*phase+min(.3,fwidth(r));
 float front=1.-smoothstep(.0,width,abs(r-wave));
 float halo=exp(-abs(r-wave)*3.1);
 float area=smoothstep(.03,.24,phase)*(1.-smoothstep(.44,1.,phase));
 float energy=area*(.054*halo+.21*front)*(1.+2.45*damage);
 outgoingLight+=vec3(.12,.76,1.)*beacon.w*(energy+.37*spill+spec*2.7/(1.+.27*d2));
}`}
#include <opaque_fragment>`)
}
material.customProgramCacheKey=()=> 'iceV1'
return material
}
let materials={}
const skatePanels=[],iceCliffs=[]
function buildPath(){
let fractured=fractureMap(),ice=skatingIce(fractured),cap=tailored?stratumIce(fractured):null,ridge=mat(0xb2d9ed,.48,.06,{side:T.DoubleSide,map:textures.glacier,bumpMap:textures.glacier,bumpScale:.061,vertexColors:true})
let gaps=[[-4,-3],...holes,[95,96]]
for(let j=0;j<gaps.length-1;j++){
let a=gaps[j][1],b=gaps[j+1][0],N=Math.ceil((b-a)*23),K=28;
let top=[],uv=[],idx=[],col=[],lower=[],ul=[],il=[],cl=[],keel=[];
for(let i=0;i<=N;i++){
let s=mix(a,b,i/N)*SPD,r=rail(s)
for(let k=0;k<=K;k++){
let u=k*2/K-1,x=r.w*u;
let trim=abs(u)**8*(.28*sin(s*1.37+u)+.42*cos(s*.81+u*2)+.234*sin(s*3.15))
x+=trim
let h=deck(r,x)+abs(u)**9*(.24+.16*cos(s*.89+u)+.16*sin(s*.39))
let corner=(i===0||i===N)?.139*cos(x*3.3)+.19*sin(x*1.35):0
let q=place(r,x,h,corner);top.push(...q.toArray());uv.push(x/12,s/12);col.push(abs(u)**3,tailored?(i===0||i===N?1:0):1,1)
if(k===0||k===K){
let thickness=4.9+4.4*bump(r.t,23.1,33,2.0)+1.6*cos(s*.16)+.8*sin(s*.25+u);
let sign=Math.sign(u);
for(let z=0;z<=5;z++){
let v=z/5,shift=z?rnd(-.61,.26)+sin(s*.7)*.4-v*v*2.1:0
let point=place(r,x+sign*shift,h-v*thickness,corner)
lower.push(...point.toArray());ul.push(s/9,v*.81);cl.push(1-v*.87,1-v*.73,1-v*.58)
}}
}
if(tailored)keel.push(keelRing(lower,i,r))
}
gridIndices(idx,N,K)
let topmat=ice
let panel=mesh(scene,geom(top,uv,idx,col),topmat,0,0,0,false)
if(tailored)skatePanels.push({a,b,N,K,vertices:panel.geometry.attributes.position.array})
for(let i=0;i<N;i++)for(let sign of [0,6])for(let n=0;n<5;n++){
let p=i*12+sign+n
if(tailored&&!sign)il.push(p,p+12,p+1,p+1,p+12,p+13)
else il.push(p,p+1,p+12,p+1,p+13,p+12)}
if(tailored){
 let last=[]
 for(let i=0;i<=N;i++){
  let row=[i*12+5]
  for(let k=1;k<keelCuts;k++){
   row.push(lower.length/3);lower.push(...keel[i][k].toArray());ul.push(mix(a,b,i/N)*SPD/9,.81+k/10);cl.push(.074,.16,.29)
  }
  row.push(i*12+11)
  if(i)for(let k=0;k<keelCuts;k++){il.push(last[k],row[k],last[k+1],last[k+1],row[k],row[k+1])}
  last=row
 }
}else for(let i=0;i<N;i++){let p=i*12+5;il.push(p,p+6,p+12,p+6,p+18,p+12)}
mesh(scene,geom(lower,ul,il,cl),ridge,0,0,0,true)
for(let d of [0,N]){
if(tailored){
 // Match the First Orbit random stream for the rest of the world.
 for(let i=0;i<(K+1)*4;i++)rnd()
 closeGlacier(rail((d?b:a)*SPD),top,lower,keel[d],d,K,cap)
 continue
}
let v=[],u=[],ix=[],c=[];
for(let z=0;z<=4;z++)for(let k=0;k<=K;k++){
let h=(d*(K+1)+k)*3;v.push(top[h],top[h+1]-z*1.56,top[h+2]+(z?rnd(-.36,.42):0));u.push(k/K,z*.23);c.push(1-z*.21,1-z*.17,1-z*.13)}
gridIndices(ix,4,K);mesh(scene,geom(v,u,ix,c),ridge,0,0,0)}
}}

function fractureMap(){
let old=seed;seed=4320
let g=tex(2048,2048,(c,w,h)=>{
 c.fillStyle='#000';c.fillRect(0,0,w,h)
 function path(x,y,a,s,width,deep){
 let l=0;c.beginPath();c.moveTo(x,y)
 for(let i=0;i<19;i++){let d=s*rnd(.02,.09);a+=rnd(-.61,.61);x+=cos(a)*d;y+=sin(a)*d;c.lineTo(x,y)}
 c.strokeStyle='rgba(255,0,0,'+rnd(.21,.76)+')';c.lineWidth=width;c.stroke()
 if(deep)for(let k=0;k<2;k++)path(x,y,a+rnd(-1.15,1.15),s*.61,width*.79,deep-1)
 }
 for(let i=0;i<39;i++)path(rnd(36,w-36),rnd(20,w-20),rnd(-pi,pi),rnd(18,161),rnd(.8,2.4),2)
 for(let i=0;i<176;i++){
 let x=rnd(0,w),y=rnd(0,h)
 for(let j=0;j<68;j++){
 let l=rnd()**2.8,r=rnd(.49,3.54),u=x+rnd(-138,138)*l,v=y+rnd(-90,90)*l
 c.strokeStyle='rgba(0,255,0,'+rnd(.19,.62)+')';c.lineWidth=.94
 c.beginPath();c.ellipse(u,v,r,r*rnd(.63,1),.29,0,TAU);c.stroke()
 c.fillStyle='#00ff003f';c.fillRect(u-1,v-r*.66,r,1)
 }}
 for(let i=0;i<370;i++){
 let x=rnd(0,w),y=rnd(0,h)
 c.lineWidth=rnd(.42,1.68);c.strokeStyle='rgba(0,0,255,'+rnd(.12,.48)+')'
 c.beginPath();c.moveTo(x,y);let n=rnd(-18,18);c.bezierCurveTo(x+n,y+48,x+n*2.7,y+71,x+n*3.1,y+rnd(112,338));c.stroke()
 }
},false);g.anisotropy=8;seed=old;return g}
let trail=[],dustMesh,strip,trailsGeo,contactPts=[],flakeModel=new T.Object3D()
function makeDust(){
 dustMesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xc2ecff,transparent:true,opacity:.58,depthWrite:false}),360)
 dustMesh.frustumCulled=false;scene.add(dustMesh)
 trailsGeo=new T.BufferGeometry()
 let N=96,idx=[]
 for(let i=0;i<2;i++)for(let j=0;j<N-1;j++){
 let a=i*2*N+j*2;idx.push(a,a+1,a+2,a+2,a+1,a+3)}
 trailsGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(2*2*N*3),3))
 trailsGeo.setAttribute('color',new T.BufferAttribute(new Float32Array(2*2*N*3),3))
 trailsGeo.setIndex(idx)
 strip=mesh(scene,trailsGeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),0,0,0,false)
 strip.frustumCulled=false
}
// Fit each wheel to the actual triangulated surface. Only probe cells in reach of
// the skates, in the local frame of the track, even while the rail turns upside down.
const treadRay=new T.Ray(),treadA=V(),treadB=V(),treadC=V(),treadHit=V()
function groundSkates(b,o){
 const {r,pos,u,right,f}=o
 const panel=skatePanels.find(k=>k.a<=r.t&&k.b>=r.t)
 const nearIce=1-S(.01,.42,b.height)
 const yaw=atan2(sin(b.heading)-.035*b.dx,cos(b.heading))+b.spin
 const leftToRight=right.clone().multiplyScalar(cos(yaw)).addScaledVector(f,sin(yaw))
 const back=right.clone().multiplyScalar(sin(yaw)).addScaledVector(f,-cos(yaw))
 function point(x,y,z){return pos.clone().addScaledVector(leftToRight,x).addScaledVector(back,z).addScaledVector(u,y)}
 function height(x,z){
  const px=b.x+x*cos(yaw)+z*sin(yaw)
  if(panel&&nearIce>0){
   const {a,b:end,N,K,vertices:v}=panel
   const i=Math.floor((r.t-a+(x*sin(yaw)-z*cos(yaw))/SPD)*N/(end-a))
   const j=Math.floor((px/r.w+1)*K*.5)
   const ray=treadRay,hit=treadHit
   ray.origin.copy(pos).addScaledVector(leftToRight,x).addScaledVector(back,z).addScaledVector(u,2)
   ray.direction.copy(u).negate()
   // Search closest candidate first, then its neighbours near bends and seams.
   for(let ii=0;ii<3;ii++){
    let row=i+(ii===0?0:ii===1?-1:1)
    if(row<0||row>=N)continue
    for(let jj=0;jj<3;jj++){
     let col=j+(jj===0?0:jj===1?-1:1)
     if(col<0||col>=K)continue
     let offset=(row*(K+1)+col)*3,below=offset+(K+1)*3
     let A=treadA.fromArray(v,offset),B=treadB.fromArray(v,offset+3),C=treadC.fromArray(v,below)
     if(ray.intersectTriangle(A,B,C,false,hit)||ray.intersectTriangle(C,B,A.fromArray(v,below+3),false,hit))return 2-hit.distanceTo(ray.origin)
    }
   }
  }
  return deck(r,px)-o.h
 }
 const travel=b.miles,turn=b.turn,air=b.air,brake=b.brake,tuck=b.tuck,tight=abs(tuck)
 const freq=travel*.391+.14*sin(travel*.41)
 const push=.86*S(0,7,b.v)*(1-.91*brake)*(.44+.51*pow(.5+.5*cos(travel*.114),3))*(1-air)
 const center=height(0,0),bank=atan2(height(.18,0)-height(-.18,0),.36)
 const steep=S(.16,.74,abs(bank))*nearIce
 let feet=[],crouch=.054*steep
 for(let i of [-1,1]){
  const step=S(-.13,1,cos(freq-.63)*i)*push,rec=S(-.14,1,sin(freq-.58)*i)*push
  // Bring the recovery leg in on a steep face. Trail the right boot across the
  // direction of motion for a T-stop, loading the left knee until speed decays.
  const x=i*(.135+.293*step+.019*air)*(1-.31*steep)+turn*.031+(i>0?.033:-.018)*brake-i*.05*tight
  const z=i*.102+.153*step+.125*rec+air*(.136+i*.082)+(i>0?.191:-.061)*brake-.064*tight+.08*tuck*i
  const y=-.028*i-.25*step*i-turn*.106-(i>0?.94:-.11)*brake
  const c=cos(y),s=sin(y)
  const slopeX=atan2(height(x-.185*s,z-.185*c)-height(x+.105*s,z+.105*c),.29)
  const slopeZ=atan2(height(x+.082*c,z-.082*s)-height(x-.082*c,z+.082*s),.164)
  const rotation=new T.Euler(-rec*.29+.27*air*i+nearIce*slopeX,y,.139*turn-i*step*.21+nearIce*slopeZ*.62,'YXZ')
  const q=new T.Quaternion().setFromEuler(rotation)
  let rise=-1,axle=V(),wake
  for(let j=-1;j<2;j++){
   axle.set(0,-.097,j*.145-.044).applyQuaternion(q)
   let h=height(x+axle.x,z+axle.z)
   rise=max(rise,h-axle.y+.069-.016+.002)
   if(j===1)wake=point(x+axle.x,h+.019,z+axle.z)
  }
  const foot=V(x,mix(.167,rise,nearIce)+.117*rec+(.139+.051*i)*air+.054*tight-.04*tuck*i,z)
  const lateral=x-(i*.106+.156*(turn*.86+.16*push*sin(freq-.43))-.101*push*sin(freq-.43)-.056*brake)
  const sag=.888-b.bend*.163+cos(2*freq)*.021*push-air*.112-foot.y
  const fore=z-(.063+b.bend*.085)
  crouch=max(crouch,nearIce*(sag-sqrt(max(.18,.84**2-fore*fore-lateral*lateral))))
  feet.push({foot,rotation,ground:height(x,z),slopeX,slopeZ,wake,rec})
 }
 return {feet,brake,bank,center,tuck,crouch:lim(crouch,0,.175)}
}

function traceSkates(b,r){
 let touch=b.height<.06,turn=b.turn,travel=b.miles
 let freq=travel*.391+.14*sin(travel*.41)
 let push=.86*S(0,7,b.v)*(.44+.51*pow(.5+.5*cos(travel*.114),3))*(1-b.air)
 let wheels=[]
 if(tailored){
 let fit=b.height<.24?groundSkates(b,located(b)):null
 for(let j=0;j<2;j++){
 let a=fit?.feet[j],p=a?a.wake:r.p
 let density=a&&touch?(1-S(.12,.44,a.rec))*S(0,3,b.v):0
 wheels.push({p,density})}
 }else for(let i of [-1,1]){
 let restore=S(-.14,1,sin(freq-.58)*i)*push
 let off=b.x+i*(.135+.293*S(-.13,1,cos(freq-.63)*i)*push)+turn*.031
 let p=place(r,off,deck(r,off)+.035,-i*.102-.09)
 let density=(touch?1:0)*(1-S(.12,.44,restore))*S(0,3,b.v)
 wheels.push({p,density})}
 trail.unshift({wheels,up:r.up,right:r.right,stamp:b.frame,amount:.29+.49*abs(turn)+.79*exp(-7*abs(time-b.landing))+.58*b.brake})
 if(trail.length>96)trail.pop()
}
function carving(alpha=1){
 let n=0,v=trailsGeo.attributes.position,c=trailsGeo.attributes.color
 if(!trail.length){strip.visible=false;dustMesh.count=0;return}
 strip.visible=true
 for(let i=0;i<2;i++){
 for(let j=0;j<96;j++){
 let p=trail[min(j,trail.length-1)],{p:loc,density:d}=p.wheels[i]
 let age=max(0,j+alpha-1),w=(1-age/96)*d*p.amount
 for(let k=0;k<2;k++){
 let a=192*i+2*j+k,h=(k?1:-1)*(.011+.022*w),q=p.right
 v.setXYZ(a,loc.x+q.x*h,loc.y+q.y*h,loc.z+q.z*h);c.setXYZ(a,.39*w,.56*w,.68*w)
 }
 if(j>54||j>=trail.length||d<.23||low&&j%3)continue;
 for(let a=0;a<3;a++){
 let key=p.stamp*43.74+i*.4933+a*6.831,f=Fr(sin(key)*7456.231),u=Fr(sin(key*1.52)*137.11),s=age/55
 let y=s*(.17+.59*f)*p.amount*(1-s)*4,x=s*(.12+u*.88)*(i*2-1)*p.amount
 flakeModel.position.copy(loc).addScaledVector(p.up,y).addScaledVector(p.right,x)
 let r=d*(.006+.012*f)*(1-s)
 flakeModel.rotation.set(u+3*s,f*TAU,u*9+s*6);flakeModel.scale.set(r,r*.6,r*1.4);flakeModel.updateMatrix()
 dustMesh.setMatrixAt(n++,flakeModel.matrix)
 }
 }}
 v.needsUpdate=c.needsUpdate=true
 dustMesh.count=n;dustMesh.instanceMatrix.needsUpdate=true
}
const rocks=[],shard=new T.OctahedronGeometry(1,0),chips=[],drift=[],meteor=[],drones=[]
function shapeRock(n){
let g=new T.IcosahedronGeometry(1,n),v=g.attributes.position,q=rnd(1,12),color=[]
let inc=V(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize()
let cuts=Array.from({length:9},()=>[V(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize(),rnd(.61,1.08)])
for(let i=0;i<v.count;i++){
let a=V().fromBufferAttribute(v,i),{x,y,z}=a;
let l=1+.088*sin(5*x+q*y)*cos(8*z+q)+.095*cos(5.3*z+3*y+q)-.093*abs(sin(14*x+8*y+7*z))+.026*cos(33*z+q*7*x)*sin(37*y)
let band=a.dot(inc)
l+=.073*sin(band*9+q)+.024*sin(band*38)
for(let [dir,f] of cuts)if(a.dot(dir)>.05)l=min(l,f/a.dot(dir)+sin(11*y)*.024)
a.multiplyScalar(l);v.setXYZ(i,a.x,a.y,a.z);
let c=.6+.48*(l-.6)+.09*sin(33*band)+.066*cos(47*y+22*x)
color.push(c*.94,c*.98,c)
}
g.computeVertexNormals();g.setAttribute("color",new T.Float32BufferAttribute(color,3));return g
}
function geology(){
for(let n=0;n<11;n++){
 let pre=seed,g=shapeRock(n<7?(film&&low?6:10):n<9?(film&&low?3:4):1),done=seed
 if(!film){
  if(n<9){
   seed=pre;lodLight.set(g,shapeRock(n<7?6:3))
   seed=pre;lodNear.set(g,shapeRock(n<7?4:2))
   seed=pre;lodFar.set(g,shapeRock(1))
  }else{seed=pre;lodFleck.set(g,shapeRock(0))}
  seed=done
 }
 rocks.push(g)
}
for(let n of ['stone','glacier']){
let m=stock[n];m.vertexColors=true;m.flatShading=true;m.side=T.DoubleSide;
m.onBeforeCompile=sh=>{
sh.vertexShader='varying vec3 localRock;\n'+sh.vertexShader.replace('#include <project_vertex>','localRock=position;\n#include <project_vertex>')
sh.fragmentShader='varying vec3 localRock;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
vec3 w=pow(abs(normalize(localRock)),vec3(3.));
w/=max(.001,w.x+w.y+w.z);
vec3 stone=texture2D(map,localRock.xy*.61).rgb*w.z+texture2D(map,localRock.zy*.63).rgb*w.x+texture2D(map,localRock.xz*.68).rgb*w.y;
diffuseColor.rgb*=stone*.89+.03;`)
if(n==='glacier')sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
outgoingLight+=vec3(.029,.119,.157)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.1)+diffuseColor.rgb*.09;
#include <opaque_fragment>`)
}
m.customProgramCacheKey=()=>n;
}
}
function rock(p,loc,d,snow=true,rot=null,detail=1,c=white,shadow=true){
let g=rocks[detail===2?Math.floor(rnd(0,7)):detail===1?Math.floor(rnd(7,9)):Math.floor(rnd(9,11))]
batch(p,g,c,...loc.toArray(),...d,snow?stock.glacier:stock.stone,rot||[rnd(-2,2),rnd(-2,2),rnd(-2,2)],shadow)
}
function belt(){
geology()
for(let n=-2;n<33;n++){
let group0=group()
for(let j=0;j<230;j++){
let t=n*3+rnd(0,3),side=rnd()<.5?1:-1,x=side*(15+pow(rnd(),1.72)*146),y=rnd(-22,16)-x*.074
let s=rnd()**4*min(8.7,abs(x)*.11)+.13
let snow=rnd()>.37;
let q=here(t,x,y)
if(t>3.7&&t<12.5&&side>0&&j<48)q.y+=9
rock(group0,q,[s*rnd(.51,1.26),s*rnd(.48,1.18),s*rnd(.5,1.22)],snow,null,s>3?1:0,snow?pick([0xc3e6ee,0x849abf,0x83bed5,0xf5ebdf]):0x86828a,false)
}
for(let j=0;j<81;j++){
let t=n*3+rnd(0,3),a=here(t,rnd()<.5?rnd(-245,-32):rnd(32,245),rnd(-61,42))
let sz=rnd(1.9,10.6);if(j%18===0){let obj=group(scene,...a.toArray());rock(obj,V(),[sz,sz*.76,sz*1.41],j%4===0,null,2,white,false);drift.push([obj,rnd(.03,.13),rnd(.01,.06)])}
}
}
let chipGeo=new T.IcosahedronGeometry(1,0)
for(let n=-2;n<47;n++){
let p=group()
for(let i=0;i<52;i++){
let t=n*2+rnd(0,2);if(holes.some(([a,b])=>t>a-.03&&t<b+.03))continue
let r=rail(t*SPD),sign=i%2?1:-1,x=sign*(r.w+rnd(-.39,.47)),h=deck(r,x),w=rnd(.135,1.17);
let q=place(r,x,h+rnd(-.47,.12));rock(p,q,[w,w*rnd(.34,.96),w*rnd(.65,1.46)],rnd()>.14,null,w>.61?1:0,0xadd7ed,i%3===0)
for(let j=0;j<4;j++){
let u=x-sign*rnd(.12,1.49);
if(abs(u)<3.54)continue;let v=place(r,u,deck(r,u)+.018,rnd(-.26,.26)),d=rnd(.02,.185)
batch(p,chipGeo,0xacdbeb,...v.toArray(),d,d*.49,d*.69,paint,rnd(0,TAU),false)}
}}
for(let t of [3.1,10.5,15,19.5,26.8,31,43.8,53,60,67,70.6]){
let a=group(scene,...here(t,signSide(t)*rnd(21,27),rnd(-7,9)).toArray()),sz=rnd(6,11.3);
rock(a,V(),[sz,sz*.94,sz*1.38],t<14||t>65,null,2,white)
for(let j=0;j<38;j++){let v=V(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(sz*rnd(.72,1.21)),d=rnd(.28,2.38);rock(a,v,[d,d*.54,d*1.28],rnd()<.63,null,1)}
drift.push([a,rnd(.01,.05),rnd(-.09,.12)])}
for(let j=0;j<208;j++){
let t=rnd(4.85,13.43),side=j%3?1:-1,h=rnd(2,10),r=rail(t*SPD),x=side*rnd(9.4,15.31)
let p=place(r,x,h*.62-3.1)
rock(scene,p,[rnd(2.4,5.25),h*1.59,rnd(2,6)],rnd()>.11,[rnd(-.34,.34),rnd(-.52,.55),rnd(-.15,.22)],j%3===0?2:1,0xb0e4ff)
}
for(let i=0;i<110;i++){
let t=rnd(25.1,32.28),s=i%3?1:-1,r=rail(t*SPD),w=rnd(.77,5.4)
rock(scene,place(r,s*rnd(10.98,15),rnd(-3,4)),[w,w*1.31,w*.81],false,null,i%3?1:2,0xedc6ac)
}
for(let i=0;i<400;i++){
let t=rnd(35.3,44.91),sign=i%2===0?1:-1,r=rail(t*SPD),x=sign*rnd(8.76,16.3)
let v=place(r,x,rnd(-5,1.8))
rock(scene,v,[rnd(1.62,4.2),rnd(1.6,4.35),rnd(2.32,6.12)],true,basis(r.right,r.up,r.f),i%4?1:2,0x95d3f0)
}
let iceorb=group(scene,-135,93,-983)
rock(iceorb,V(),[31.5,30.1,31.8],false,null,2,0xb8a7a4,false)
drift.push([iceorb,.005,.009])
}
function signSide(t){return Math.sin(t*7)<0?1:-1}

// Preserve the skyline. Reduce triangle cost with the same rock surfaces evaluated on coarser subdivisions.
const liveLod=[],assetsByRange=[],lodNear=new Map(),lodFar=new Map(),lodLight=new Map(),lodFleck=new Map()
const smallFloes=[],rotors=[],swarms=[],sweep=new T.Frustum(),viewClip=new T.Matrix4(),rockPose=new T.Matrix4()
// A loose chunk has its own rotation but does not need its own draw call.
// Batch the free-floating, unshadowed chunks by surface and resolution.
// Keep the big rotating formations intact, including their children.
function batchDrift(node,z,groups){
 if(node.parent!==scene||node.children.length!==1)return false
 const m=node.children[0]
 if(!m.isInstancedMesh||m.count!==1||m.castShadow||!lodNear.has(m.geometry))return false
 const g=m.geometry,transform=new T.Matrix4(),tint=C(white)
 m.getMatrixAt(0,transform);m.getColorAt(0,tint)
 const range=new T.Sphere(node.position.clone(),transform.getMaxScaleOnAxis()*1.7)
 const buckets=[g,lodLight.get(g),lodNear.get(g),lodFar.get(g)].map(geo=>{
  let k=geo.id+'/'+m.material.id
  if(!groups.has(k))groups.set(k,{mat:m.material,geo,capacity:0})
  const bucket=groups.get(k);bucket.capacity++;return bucket
 })
 rotors.push({node,z,transform,tint,range,buckets})
 node.removeFromParent()
 return true
}
function moveDrift(s){
 sweep.setFromProjectionMatrix(viewClip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 for(let c of swarms)c.draw.count=0
 for(let {node,z,transform,tint,range,buckets} of rotors){
  if(!mirrorCore.visible&&!sweep.intersectsSphere(range))continue
  let d=abs(z-s),dst=buckets[d>(low?175:321)?3:d>(low?65:136)?2:low?1:0].draw
  node.updateMatrix()
  dst.setMatrixAt(dst.count,rockPose.multiplyMatrices(node.matrix,transform))
  dst.setColorAt(dst.count++,tint)
 }
 for(let {draw} of swarms){
  draw.visible=draw.count>0
  if(draw.visible)draw.instanceMatrix.needsUpdate=draw.instanceColor.needsUpdate=true
 }
}
function staticBatches(){
 if(film)return
 let seen=new Set(),locked=[observer,rider.root,mirrorCore,dustMesh,strip,tram,bellArm,...fleet.map(a=>a[0]),...wheelsSky.map(a=>a[0]),...drift.map(a=>a[0]),...gyros.map(a=>a[0])]
 for(let g of locked)g.traverse(m=>seen.add(m.id))
 scene.updateMatrixWorld(true)
 let list=[]
 scene.traverse(m=>{if(m.isInstancedMesh&&!seen.has(m.id))list.push(m)})
 let cache=new Map(),h=new T.Matrix4(),v=C(white)
 for(let m of list){
 for(let j=0;j<m.count;j++){
 m.getMatrixAt(j,h);h.premultiply(m.matrixWorld);m.getColorAt(j,v)
 let rock=rocks.indexOf(m.geometry)>=0,z=-h.elements[14]
 let far=Math.abs(h.elements[12])>32
 let k=Math.floor(z/(rock?(far?209:74):94))+'/'+m.geometry.id+'/'+m.material.id+'/'+m.castShadow+'/'+far
 let a=cache.get(k)
 if(!a){a={g:m.geometry,m:m.material,cast:m.castShadow,d:[],c:[],z:0};cache.set(k,a)}
 a.d.push(...h.elements);a.c.push(...v.toArray());a.z+=z
 }
 m.removeFromParent()
 }
 for(let a of cache.values()){
 let n=a.d.length/16,m=new T.InstancedMesh(a.g,a.m,n)
 m.instanceMatrix.array.set(a.d);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(a.c),3)
 m.castShadow=a.cast;m.receiveShadow=true;m.computeBoundingSphere()
 scene.add(m)
 if(lodNear.has(a.g))liveLod.push([m,a.g,a.z/n])
 else if(lodFleck.has(a.g))smallFloes.push([m,a.g,a.z/n])
 else if(a.g===roundG||a.g===boltG||a.g===gbox)assetsByRange.push([m,a.z/n,670])
 }
 let groups=new Map()
 for(let [m] of drift){
 let pos=m.getWorldPosition(V())
 if(batchDrift(m,-pos.z,groups))continue
 m.traverse(n=>{if(n.isInstancedMesh&&lodNear.has(n.geometry))liveLod.push([n,n.geometry,-pos.z])})
 }
 for(let c of groups.values()){
  let m=c.draw=new T.InstancedMesh(c.geo,c.mat,c.capacity)
  m.frustumCulled=false;m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.setColorAt(0,C(white));m.instanceColor.setUsage(T.DynamicDrawUsage)
  swarms.push(c);scene.add(m)
 }
 for(let [g] of fleet){
 let fine=[]
 g.traverse(n=>{if(n.isMesh){
 if(n.geometry.type==='TorusGeometry'||n.geometry===plane||n.geometry===roundG)fine.push(n)
 }})
 g.userData.trim=fine
 }
}
function adjustDetail(s){
 moveDrift(s)
 for(let [face,fine,far,z] of iceCliffs)face.geometry=abs(z-s)>(low?175:334)?far:fine
 for(let [m,g,z] of liveLod){
 let d=abs(z-s)
 m.geometry=d>(low?175:321)?lodFar.get(g):d>(low?65:136)?lodNear.get(g):low?lodLight.get(g):g
 }
 // Only reduce distant gravel in Light FX. Keep every individual fleck
 // and its orientation, tint, original seed and position on the ring.
 let fleckDistance=200+renderer.domElement.height*.28
 for(let [m,g,z] of smallFloes)m.geometry=low&&abs(z-s)>fleckDistance?lodFleck.get(g):g
 for(let [m,z,limit] of assetsByRange)m.visible=abs(z-s)<(low?.63:1)*limit
 for(let [g] of fleet)if(g.visible&&g.userData.trim){
 let near=abs(g.position.z+s)<(low?63:137)
 for(let m of g.userData.trim)m.visible=near
 }
}

const fleet=[],nozzles=[],lampIce=new T.MeshBasicMaterial({color:new T.Color(1.38,3.8,5.73)}),lampHeat=new T.MeshBasicMaterial({color:new T.Color(4.6,1.31,.27)}),solar=mat(0x102e5a,.25,.58,{bumpMap:grain,bumpScale:.001})
function logo(g,x,y,z,w,h,words,ang){
let a=tex(768,148,(c,w,h)=>{c.fillStyle='#192330';c.fillRect(0,0,w,h);c.fillStyle='#f9b36b';c.fillRect(0,0,66,h);c.fillStyle='#ffedde';c.font='900 106px Arial';c.textAlign='center';c.fillText(words,w*.54,111,w*.87)})
let m=mesh(g,plane,mat(white,.72,.08,{map:a,emissiveMap:a,emissive:0x888888}),x,y,z,false);m.scale.set(w,h,1);m.rotation.y=ang;return m
}
function fairing(p,profile,c){
let pos=[],uv=[],ix=[],N=12
for(let j=0;j<profile.length;j++){
let [z,w,h,y]=profile[j]
for(let i=0;i<=N;i++){let a=TAU*(i+.5)/N;
pos.push(Math.sign(sin(a))*abs(sin(a))**.61*w,y+Math.sign(cos(a))*abs(cos(a))**.61*h,z);uv.push(i/N*2,(z+6)*.18)}}
gridIndices(ix,profile.length-1,N)
c.side=T.DoubleSide;return mesh(p,geom(pos,uv,ix),c,0,0,0)}
function jet(p,x,y,z,s,colour=0x65eaff){
let g=group(p,x,y,z);g.scale.setScalar(s)
for(let [r,d,l,c] of [[.81,0,.49,gun],[.76,.36,.19,orange],[.71,.59,.19,seal],[.646,.75,.22,0x93969b],[.601,.85,.1,seal]]){
rod(g,V(0,0,d-l),V(0,0,d+l),r,c,metal)
}
for(let j=0;j<18;j++){let a=TAU*j/18;B(g,.68*cos(a),.68*sin(a),.51,.103,.119,.69,j%2?gun:seal,metal,[0,0,a])}
batch(g,sphereG,white,0,0,.961,.46,.46,.105,lampIce)
torus(g,0,0,.99,.557,.035,lampIce)
for(let j=0;j<20;j++){
 let a=j*TAU/20
 B(g,.53*cos(a),.53*sin(a),1.007,.043,.051,.172,j%5?gun:brass,metal,[0,0,a])
 B(g,.648*cos(a),.648*sin(a),.901,.042,.053,.27,gun,metal,[0,0,a])
 }
 let f=group(g,0,0,1.03)
for(let j=0;j<2;j++){
let m=mesh(f,new T.CylinderGeometry(.035,.43+j*.08,3.44+j*2.7,16,6,true),new T.ShaderMaterial({uniforms:{tint:{value:C(colour)},pwr:{value:j?.29:.82}},transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 tint;uniform float pwr;varying vec2 v;void main(){gl_FragColor=vec4(tint,pwr*pow(1.-v.y,2.1));}'}),0,0,1.72+1.35*j,false);m.rotation.x=pi/2}
flare(f,0,0,.15,4.7,colour,.85);nozzles.push(f)
}
function wingShape(p,k,high=false){
let contour=new T.Shape()
for(let [i,[x,z]] of [[.68,-3.3],[1.41,-2.61],[5.16,2.46],[5.08,3.39],[3.86,3.13],[1.1,2.71]].entries()){
if(i===0)contour.moveTo(x*k,-z);else contour.lineTo(x*k,-z)}
contour.closePath()
let g=new T.ExtrudeGeometry(contour,{depth:.155,bevelSegments:2,bevelThickness:.062,bevelSize:.082,curveSegments:2})
let uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.27,uv.getY(i)*.21)
let m=mesh(p,g,stock.skin,0,-.106,0);m.rotation.x=-pi/2
}
function surveyShip(num){
let g=group(),painted=mat(white,.42,.18,{map:textures.skin,bumpMap:textures.skin,bumpScale:.008})
let color=num%3===0?0xc52c0a:num%3===1?0x204951:0xe98726
fairing(g,[[-5.71,.053,.089,-.24],[-4.7,.4,.31,-.17],[-2.2,.92,.59,-.017],[-.18,1.17,.88,.13],[2.5,1.08,.694,.18],[3.35,.86,.55,.13],[3.38,.05,.05,.12]],painted)
fairing(g,[[-4.18,.027,.02,.22],[-2.8,.446,.338,.45],[-1.59,.48,.266,.74],[-1.29,.336,.02,.71]],mat(0x1e4d60,.13,.69))
for(let k of [-1,1]){
wingShape(g,k)
for(let j=0;j<3;j++){let x=k*(3.68+.21*j);B(g,x,.153,2.32,.201,.044,1.46-j*.27,j===1?seal:color,paint)}
rod(g,V(.21*k,.263,-3.94),V(.42*k,.94,-1.47),.043,0xc4a083)
rod(g,V(.99*k,.19,-2.36),V(5.14*k,.13,2.56),.052,color)
B(g,k*4.99,.16,2.71,.082,.08,.51,white,k>0?lampIce:lampHeat)
B(g,k*1.84,.1,.79,1.23,.99,4.56,white,stock.alloy)
B(g,k*1.84,.11,.44,1.39,1.08,3.59,white,stock.skin)
B(g,k*1.84,.11,-.81,1.42,1.11,.36,color)
B(g,k*1.84,.11,-1.38,1.25,.84,.07,seal)
B(g,k*1.84,.11,-1.43,.97,.16,.031,white,lampIce)
for(let j=0;j<6;j++)B(g,k*2.53,.1,.18+j*.203,.06,.65,.096,seal,metal)
logo(g,k*2.553,.134,1.61,1.11,.29,'K  /  0'+num,k*pi/2)
B(g,k*1.45,1.13,2.36,.127,2.01,1.53,white,stock.skin,[.59,0,-.39*k])
B(g,k*1.76,1.82,2.83,.133,.28,1.56,color,paint,[.59,0,-.39*k])
jet(g,k*1.84,.099,3.1,.94)
for(let j of [-1,1])rod(g,V(k*.32,.56*j,.25),V(k*.56,.49*j,3.21),.085,brass)
}
B(g,0,.01,3.2,1.43,.87,.49,white,stock.alloy);jet(g,0,.12,3.36,.64)
return g}
function freighter(i){
let p=group()
B(p,0,0,0,4.8,3.6,30,white,stock.alloy)
for(let s of [-1,1]){
B(p,2.4*s,0,0,.38,1.61,28,orange)
for(let j=0;j<6;j++){
let z=-10+j*4.41;
B(p,2.88*s,.61,z,2.8,3.26,3.81,white,j%3?stock.skin:stock.alloy)
B(p,2.77*s,-1.63,z,2.81,.86,3.86,0x899cab,stock.skin)
for(let n=0;n<6;n++)B(p,4.32*s,.562,z-1.6+n*.589,.094,2.76,.093,j%3?gun:orange)
B(p,4.376*s,-.69,z,.114,.104,3.08,white,lampIce)
rod(p,V(s*1.71,2.32,z-1.99),V(s*3.99,2.32,z+1.99),.106,brass)}
for(let j of [-1,1])jet(p,2.61*s,j*1.6,14.31,1.74)
B(p,3.06*s,3.27,-10,.055,2.6,.12,brass)
B(p,3.06*s,4.64,-10,.114,.125,.18,white,lampHeat)
}
B(p,0,.71,-14.53,5.91,4.04,4.47,white,stock.skin);B(p,0,1.06,-16.88,5.9,1.63,.37,gun)
for(let j=-5;j<=5;j++)B(p,j*.47,1.07,-17.07,.38,.55,.066,white,lampHeat)
return p}
function ships(){
for(let [i,a] of [[0,-1.88,-1.7,7.4,5.7,1.21],[1,1.84,-11.2,-4.13,8.35,1.16],[2,9.81,12.7,-9.6,11.7,1.12],[3,15.87,8.7,20.72,10.4,1.18],[4,21.91,-8.21,6.12,8.9,1.17],[5,26.67,13.2,18.3,9.6,1.1],[6,33.08,-9.9,-4.4,8.7,.92],[7,44.75,9.12,-2.42,11.3,.96],[8,53.01,-13.1,-1.82,9.62,1.36],[9,62.76,14.7,-8.3,9.84,1.25],[10,65.61,-6.65,7,8.47,1.14],[11,67.57,9.4,15,7.21,1.02],[12,70.26,-13,1.9,12.3,1.13],[13,73.5,7.3,1.2,9.4,.91],[14,77.52,-5.7,-1.7,9.3,.91],[15,82.17,8.6,17,9.3,1.06],[16,84.6,-11.3,-4.4,8.4,1.04],[17,86.41,10,3.1,10.6,1.11],[18,87.6,-7.4,-12,9.4,1.19]].entries()){
let g=surveyShip(i+1);g.scale.setScalar(a[5]);fleet.push([g,...a.slice(1,5),false])}
for(let [t,x,x1,h,z] of [[4.7,31,-38,24,1.14],[29.21,-39,36,19,1.52],[50.91,26,-42,27,1.19],[68.81,46,-7,31,2.07],[84.3,-47,-76,39,2.5]]){
let g=freighter();g.scale.setScalar(z);fleet.push([g,t,x,x1,h,true])}
// Capture skips the interactive mesh batching pass. Store the undimmed
// scale here so the two renderers follow exactly the same flight paths.
for(let [ship] of fleet)ship.userData.shipSize=ship.scale.x
}
// Orbital spacings are in metres. Only the distant culling window moves with
// the skater. Each flight advances on simulation time, including at a full stop.
function moveFleet(t,clock){
 const live=tailored,elapsed=live?clock:t
 const diversion=live?S(.012,2.4,abs(clock-t)):0
 for(let [g,mid,x,to,h,large] of fleet){
  const dt=elapsed-mid,dv=large?7.14:12.382
  const gap=(elapsed-t)*SPD+dt*dv,spacing=large?892.5:1262.964
  const lap=live?Math.round(gap/spacing):0,offset=gap-lap*spacing
  const station=t+offset/SPD
  // Keep the first mission's timed crossovers. Extra flights use sky lanes
  // over the loop and the bell and a narrow central channel through Slipway.
  const orbit=lap?1:diversion*S(1.35,5.25,abs(dt))
  if(live){
   const fade=bump(offset,-(large?161:139),large?259:347,42)
   g.visible=fade>0
   if(g.visible)g.scale.setScalar(g.userData.shipSize*fade)
  }else{
   g.visible=dt>-5&&dt<(large?32:25)
  }
  if(!g.visible)continue
  let s=S(-1.3,3.69,dt),left=mix(x,to,s)
  let pitch=sin(elapsed*.72)*.045-.115*S(1.3,1.9,dt),yaw=-.037*lim((to-x)*s*(1-s)*1.5,-17,17),bank=large?.088*sin(dt):(mid<0?.21:.50)*sin(dt*1.15+mid*.23)
  if(orbit<1){
   let dist=dt*(large?1.13:.719),r=rail((mid+dist)*SPD)
   g.position.copy(r.p).addScaledVector(r.x,left).addScaledVector(r.y,h*(large?.89:.68)+sin(dt*1.3)*.74+max(0,dt-1.3)*(large?2.54:1.75))
   g.position.z-=dt*(large?4.8:17.44)
  }
  if(orbit>0){
   const p=axisAt(station*SPD)
   const side=x>0?1:-1,phase=mid*1.65+elapsed*(large?.24:.56)
   const port=bump(station,68.6,85.6,3),array=bump(station,15.2,22.4,2.6)
   const climb=28*bump(station,32.1,47.5,5.6)+26*bump(station,51.9,64.7,3.7)
   let across=large?side*22+14*sin(phase):side*4.45+5.25*sin(phase)
   let height=large?22+h*.32:8.5+.17*h+1.68*sin(phase*1.25)
   across=mix(across,large?24:7+3*sin(phase),array)
   across=mix(across,large?side*30:1.62*sin(phase),port)
   p.x+=across
   p.y+=mix(height,large?37:6.42+.4*sin(phase),port)+climb
   g.position.lerp(p,orbit)
   pitch=mix(pitch,.063*cos(phase*1.25),orbit)
   yaw=mix(yaw,-.115*cos(phase),orbit)
   bank=mix(bank,(large?.07:.31-.16*port)*sin(phase),orbit)
  }
  let channelFrame=null,alignment=0
  if(live){
   // Keep forward speed independent of the attitude of the local rail. Flight
   // decks share the same longitudinal coordinate, including on steep banks.
   g.position.z=-station*SPD
   let base=axisAt(station*SPD)
   let port=bump(station,68.9,85.8,3),loop=bump(station,32.4,47.8,5.25)
   let offsetX=g.position.x-base.x
   if(port>0){
    // Transports pass over the terminal. Scouts fly below the crossbeams.
    if(!large){
     channelFrame=rail(station*SPD);alignment=port
    }else g.position.y=mix(g.position.y,base.y+38,port)
   }
   let side=lim(offsetX,-6.8,6.8)
   let margin=.031*side*side+max(0,-sin(bankAt(station))*side)+1.4*bump(station,23,33,1.9)
   // Cross high over the last jump beyond the mirrors, including the
   // space swept by the overhead camera on a boosted takeoff.
   let floor=base.y+(large?16:6.85+3.26*bump(station,19.36,24.34,1.4))+(1-port)*margin+25*loop+3.8*bump(station,83,90.5,1.8)
   let d=g.position.y-floor
   g.position.y+=.5*(sqrt(d*d+.16)-d)
   // The final escort banks alongside the launch, then climbs back to the
   // shipping lane before passing over the centre. Leave the dock first.
   if(mid===86.41&&!lap){
    const wing=bump(station,84.84,88.33,1.56)*(1-orbit)
    g.position.y-=5.58*wing
    bank+=.08*wing
   }
   if(channelFrame){
    const channel=place(channelFrame,1.9*Math.tanh(offsetX*.32),7.52+.11*sin(elapsed+mid))
    g.position.x=mix(g.position.x,channel.x,port)
    g.position.y=mix(g.position.y,channel.y,port)
   }
  }

  g.rotation.set(pitch,yaw,bank,'YXZ')
  if(channelFrame)g.quaternion.slerp(basis(channelFrame.right,channelFrame.up,channelFrame.f),alignment)
 }
 for(let [i,m] of nozzles.entries())m.scale.z=.92+.078*sin(elapsed*12+i)+.049*sin(elapsed*22+i*.64)
}

// A stereo engine bed per class follows relative distance, heading and the actual
// camera. Crossfades between passing craft are weighted by received power.
const engineMix=Array.from({length:3},()=>({level:0,pan:0,shift:0}))
const listenerSide=V(),vehicleOffset=V()
function listenToTraffic(b,o){
 listenerSide.set(1,0,0).applyQuaternion(camera.quaternion)
 for(let m of engineMix){m.level=0;m.pan=0;m.shift=0}
 function add(g,k,speed){
  if(!g.visible)return
  let delta=vehicleOffset.copy(g.position).sub(o.pos)
  // Listen to the middle vehicle of the articulated consist.
  if(k===2)delta.z+=8
  let d=max(1,delta.length())
  let span=k===0?19:k===1?32:16,amt=(1-S(span*1.8,span*3,d))/(1+(d/span)**2)
  if(amt<.002)return
  let m=engineMix[k],power=amt*amt
  m.level+=power
  m.pan+=power*lim(delta.dot(listenerSide)/d,-1,1)
  m.shift+=power*lim(delta.z*(speed-b.dir*b.v)/(d*36),-1,1)
 }
 for(let [g,,,,,large] of fleet)add(g,large?1:0,large?25.14:30.382)
 add(tram,2,26.28)
 for(let m of engineMix)if(m.level>0){
  m.pan=.86*m.pan/m.level;m.shift/=m.level;m.level=min(1,sqrt(m.level))
 }
 if(audio?.audible&&!muted)audio.engines(engineMix)
}


let mirrorCore,dish,armature,wheelsSky=[],fans=[],bellArm,radarAngle=0,ringStrike=-6,planetFragments=[],bladeFX=[]
let warmMetal=mat(white,.28,.59,{bumpMap:grain,bumpScale:.0013}),foil=mat(0xe5a44c,.247,.72,{side:T.DoubleSide});
const boltG=new T.CylinderGeometry(1,1,1,6),circleG=new T.TorusGeometry(1,.018,8,96)
function disk(p,x,y,z,w,h,d,c,m=metal){batch(p,boltG,c,x,y,z,w,d,h,m,[pi/2,0,0])}
function filigree(p,r,z,n=60,light=true){
for(let j=0;j<n;j++){
let a=j*TAU/n,k=cos(a),l=sin(a)
B(p,k*r,l*r,z,r*.124,TAU*r/n*.94,.61,j%3?0xb7bdbe:0x714d23,stock.alloy,[0,0,a])
B(p,k*r,l*r,z+.36,r*.057,TAU*r/n*.85,.14,j%4?brass:gun,metal,[0,0,a])
if(light&&j%3===0)B(p,k*r,l*r,z+.461,r*.024,TAU*r/n*.65,.05,white,j%2?lampHeat:lampIce,[0,0,a])
for(let m of [-1,1])disk(p,k*(r+.048*r*m),l*(r+.048*r*m),z+.33,r*.01,r*.01,.07,0xc58237)
}}
// Paired photovoltaic wings. A single shared shader keeps the trace grid stable
// under minification while each cell reflects the local ring and gas bands.
function voltaic(){
 let cells=mat(white,.236,.51,{bumpMap:grain,bumpScale:.0013})
 cells.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,uniforms)
  sh.vertexShader='varying vec2 voltaicUV;\n'+sh.vertexShader.replace('#include <project_vertex>','voltaicUV=uv;\n#include <project_vertex>')
  sh.fragmentShader=planetGL+'\nvarying vec2 voltaicUV;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
vec3 vdir=normalize(vViewPosition);
vec3 rayPV=inverseTransformDirection(reflect(-vdir,normal),viewMatrix);
vec2 fp=max(vec2(.0003),fwidth(voltaicUV));
vec2 xy=voltaicUV-.5;
float mitre=abs(xy.x)+abs(xy.y);
float pad=smoothstep(.842-max(fp.x,fp.y),.856+max(fp.x,fp.y),mitre);
float bus=(1.-smoothstep(.005,.012+fp.x,abs(abs(xy.x)-.185)))*(1.-smoothstep(.023,.15,fp.x));
float comb=(1.-smoothstep(.018,.04+fp.y*14.,abs(fract(xy.y*14.)-.5)))*(1.-smoothstep(.014,.054,fp.y));
float edgeContact=(1.-smoothstep(.008,.04+fp.x,.5-abs(xy.x)))*(1.-smoothstep(.022,.086,fp.x));
float facing=saturate(dot(vdir,normal));
vec3 glint=min(vec3(2.),cronus(rayPV,false));
vec3 blueGlass=outgoingLight*.88+diffuseColor.rgb*vec3(.31,.44,.62)+vec3(.01,.012,.038);
blueGlass+=glint*vec3(.12,.21,.34)*(.6+pow(1.-facing,2.));
blueGlass+=vec3(.18,.23,.32)*(bus+comb*.39+edgeContact*.64);
outgoingLight=mix(blueGlass,vec3(.102,.084,.056),pad);
#include <opaque_fragment>`)
 }
 cells.customProgramCacheKey=()=> 'selenium'
 return cells
}
function solarHardware(a,i){
 for(let sign of [-1,1]){
  for(let y of [-1,1]){
   B(a,sign*5.86,y*1.806,.03,10.06,.134,.43,0xe3bd8f,metal)
   B(a,sign*5.86,y*1.817,.253,9.96,.07,.032,0xf4eee2,metal)
   B(a,sign*10.79,y*1.63,.304,.15,.41,.13,white,y===1?lampIce:lampHeat)
   B(a,sign*1.53,y*1.77,.281,1.31,.24,.14,0xd5833e,stock.alloy)
   rod(a,V(sign*.95,y*1.06,.92),V(sign*2.52,y*1.71,.33),.061,0xdec299)
  }
  for(let k=0;k<=3;k++){
   let x=sign*(.86+k*3.315)
   B(a,x,0,.04,.113,3.54,.48,0xbda993,metal)
   for(let y of [-1,1]){B(a,x,y*1.7,.264,.17,.22,.11,0x73543c,metal);disk(a,x,y*1.7,.344,.056,.056,.06,0xddd4c6)}
  }
  for(let k=-2;k<=2;k++)B(a,sign*.91,k*.64,0,.44,.44,1.75,0x805337,stock.alloy)
  B(a,0,sign*2.12,0,1.77,.35,2.35,0xa5692c,stock.alloy)
  B(a,0,sign*1.69,1.123,1.47,.167,.046,0xdfa637,metal)
  for(let k=0;k<6;k++)B(a,(k-2.5)*.177,sign*1.25,1.097,.094,.36,.076,gun,metal)
 }
 disk(a,0,0,1.18,.92,.92,.31,gun,stock.alloy)
 disk(a,0,0,1.34,.73,.73,.09,0xe3be85)
 disk(a,0,0,1.41,.63,.63,.08,0x142438)
 disk(a,0,0,1.468,.33,.33,.052,0x347980,lampIce)
 for(let h=0;h<6;h++)disk(a,.519*cos(h*pi/3),.519*sin(h*pi/3),1.46,.06,.06,.064,white,h===i?lampHeat:metal)
 rod(a,V(0,2.2,-.63),V(.23,3.79,-.56),.052,0xdcc4a5)
 B(a,.23,3.79,-.56,.158,.209,.154,white,lampHeat)
}
function telescope(){
let cells=tailored?voltaic():solar
let p=stand(18.86,-20,8.9)
dish=group(p);dish.rotation.set(.16,.91,.08,'YXZ')
let g=dish
let hex= new T.CircleGeometry(1,6)
for(let r=-6;r<=6;r++)for(let q=-6;q<=6;q++){
let x=q*3.59,y=(r+q*.5)*4.145,d=Math.hypot(x,y)
if(d>17.15||d<1||q===-2&&r<0||r===2&&q===1)continue
let a=group(g,x,y,d*d*.008);a.rotation.set(y*.015,-x*.015,0)
disk(a,0,0,-.32,2.4,2.4,.57,gun,stock.alloy)
disk(a,0,0,-.008,2.38,2.38,.085,0xffd480,metal)
let mirror=mat(pick([0xffab36,0xed9732,0xeeac55,0xd78e33]),.19,.67)
mirror.onBeforeCompile=sh=>{
if(tailored){sh.vertexShader='varying vec2 opticXY;\n'+sh.vertexShader.replace('#include <project_vertex>','opticXY=position.xy;\n#include <project_vertex>');sh.fragmentShader='varying vec2 opticXY;\n'+sh.fragmentShader}
Object.assign(sh.uniforms,uniforms);sh.fragmentShader=planetGL+'\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
${tailored?`vec2 pGold=opticXY;
float edge=max(abs(pGold.y),abs(pGold.x)*.8660254+abs(pGold.y)*.5);
float aa=max(.001,fwidth(edge));
float bevel=smoothstep(.804,.87,edge);
float inset=1.-smoothstep(.003,.008+aa,abs(edge-.817));
float dust=texture2D(freckles,opticXY*.31).r;
float patina=texture2D(freckles,opticXY*2.5).g;
float angle=saturate(dot(normal,normalize(vViewPosition)));
vec3 nearColor=vec3(.162,.057,.014)+vec3(.26,.108,.028)*dust+vec3(.06,.018,.007)*patina;
vec3 viewGold=nearColor*(.38+.66*pow(1.-angle,2.2))+min(vec3(1.7),cronus(r,false))*vec3(.76,.342,.097);
outgoingLight=outgoingLight*.47+viewGold+bevel*vec3(.35,.176,.066);
outgoingLight*=1.-.75*inset*(1.-smoothstep(.005,.046,aa));`:`outgoingLight+=vec3(.29,.103,.015)+min(vec3(2.),cronus(r,false))*vec3(1.,.51,.1);`}
#include <opaque_fragment>`)}
let m=mesh(a,hex,mirror,0,0,.056,false);m.scale.setScalar(2.283)
for(let j=0;j<6;j++){
let t=j*pi/3
disk(a,cos(t)*2.159,sin(t)*2.159,.086,.061,.061,.059,0x523d21)
rod(a,V(cos(t)*2.12,sin(t)*2.12,-.36),V(0,0,-1.27),.062,gun)}
}
for(let l of [17.91,18.42,19.65])torus(g,0,0,2.52,l,.17,alloy)
filigree(g,18.92,2.48,86)
for(let j=0;j<3;j++){let v=j*TAU/3+.15;rod(g,V(16*cos(v),16*sin(v),2.52),V(0,0,10.15),.19,gun);rod(g,V(15*cos(v+.11),15*sin(v+.11),2.52),V(0,0,10.15),.112,brass)}
disk(g,0,0,10.2,1.67,1.67,1.36,0x57524b,stock.alloy);torus(g,0,0,10.92,1.44,.09,lampHeat);flare(g,0,0,11,4,0xffb444)
for(let i of [-1,1]){
let a=stand(17.79,11*i,3.8)
// The old swept end of this truss cut across the far left skating line.
a.rotation.y+=i*(tailored?-.21:-.58)
for(let h of [0,1.82])B(a,0,h,-1.51,1.46,.92,25,white,stock.alloy)
for(let j=-7;j<7;j++){
B(a,0,.92,j*1.72,.47,2.3,.24,brass,metal,[(j%2?1:-1)*.76,0,0])
B(a,0,-1.72,j*1.72,1.24,2.15,1.39,white,stock.skin)
B(a,i*-.69,-1.72,j*1.72,.17,.31,.52,white,lampIce)
}
if(tailored){
 for(let side of [-1,1]){
  let z=side===1?10.81:-13.71
  B(a,0,-.17,z,1.72,5.64,.52,0xb7b7ad,stock.alloy)
  B(a,0,-.31,z+.315*side,1.29,3.41,.2,0x293342,metal)
  for(let l=-2;l<=2;l++)B(a,0,l*.56-.31,z+.44*side,1.17,.218,.14,brass,metal,[0,0,i*.16])
  for(let sign of [-1,1]){
   B(a,sign*.77,0,z,.221,5.46,.75,0xc0ad95,metal)
   B(a,sign*.88,.81,z,.055,2.13,.37,white,lampHeat)
  }
  for(let l of [-2.43,1.81]){
   disk(a,0,l,z+.35*side,.44,.44,.28,0x42464c)
   disk(a,0,l,z+.51*side,.283,.283,.101,white,l===1.81?lampIce:lampHeat)
  }
 }
 for(let j=-6;j<=6;j+=2){
  let z=j*1.72
  B(a,-i*.73,.9,z,.19,2.56,.18,0xc4b094,metal)
  B(a,-i*.91,1.79,z,.17,.38,.42,white,lampIce)
  B(a,0,2.32,z,1.31,.156,1.64,0xd18d56,stock.alloy)
 }
}
}
let a=stand(16.36,-6.8,2.56);a.rotation.y+=1.36
let tile=new Reflector(new T.CircleGeometry(3.43,6),{textureWidth:film?1280:680,textureHeight:film?1280:680,color:0xdbab72,clipBias:.002})
a.add(tile);mirrorCore=tile;disk(a,0,0,-.47,3.6,3.6,.8,0xc89849,stock.alloy)
for(let j=0;j<6;j++){let t=j*pi/3;rod(a,V(3.5*cos(t),3.5*sin(t),0),V(3.5*cos(t+pi/3),3.5*sin(t+pi/3),0),.087,0xf2be71)}
for(let i=0;i<5;i++){
// Keep the full wing span clear of the track and above the telescope at 18.78.
let a=stand(14+i*2.39,tailored?(i%2?18.73:-19.98):(i%2?15:-18),rnd(4,16)+(tailored?i===2?34.4:1.26:0))
a.rotation.x+=rnd(-.61,.3);a.rotation.z+=rnd(-.91,.73)
for(let x of [-1,1]){
B(a,5.4*x,0,0,10.69,3.7,.26,tailored?0x736452:0x15191e,metal)
for(let j=1;j<=9;j++)for(let k of [-1,0,1]){
 let tint=pick(tailored?[0x315491,0x25437f,0x514f95]:[0x274168,0x1b3461,0x42496e])
 let pos=x*((tailored?1.42:.5)+1.105*(j-1))
 B(a,pos,k*1.15,.18,1.07,1.1,.089,tint,cells)
 if(tailored)B(a,pos,k*1.15,-.18,1.07,1.1,.089,tint,cells)
}
}
if(tailored)solarHardware(a,i)
B(a,0,0,0,1.5,4.6,2.18,white,stock.skin);drift.push([a,.01,.03])
}}
function crystalWorld(){
let mineral=mat(white,.21,.26,{map:textures.glacier,bumpMap:textures.glacier,bumpScale:.003,side:T.DoubleSide})
mineral.onBeforeCompile=sh=>sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
outgoingLight+=diffuseColor.rgb*(.25+1.8*fr)+vec3(.021,.116,.16)*fr;
#include <opaque_fragment>`)
let crystal=new T.CylinderGeometry(.064,.8,1,5,2)
for(let i=0;i<90;i++){
let t=rnd(46.43,54.2),k=i%2?1:-1
let p=stand(t,rnd(7.5,14)*k,-1)
rock(p,V(),[3.18,2.97,3.86],false,null,2,0x817d98)
for(let j=0;j<16;j++){
let a=rnd(-.19,1.14)*-k,l=rnd(2,12),o=V(rnd(-1.32,1.32),.13,rnd(-1.92,1.92)),u=rnd(-.51,.51)
let rot=new T.Euler(u,0,a,'ZXY'),dir=V(0,l*.5,0).applyEuler(rot),mid=o.clone().add(dir)
let w=rnd(.32,1.37)
batch(p,crystal,pick([0x1689d3,0x365eb5,0x9fe5fc,0x507ce1,0x69ecd9,0x9382cc]),...mid.toArray(),w,l,.72*w,mineral,[u,0,a,'ZXY'])
let end=mid.clone().add(dir)
if(j%2===0)rod(p,mid,end,.024,0x288bc0,lit,false)
if(j===2)flare(p,...mid.toArray(),4.3,0x49fffe,.35)
}}
}
function engineRing(t,r,y,n,flipped){
let a=stand(t,0,y),p=group(a);wheelsSky.push([p,n])
for(let i of [-1,1]){
for(let j of [r,r+1.24,r+1.76]){
torus(p,0,0,i*.8,j,.183,j===r?alloy:carbon);torus(p,0,0,i*.86,j+.23,.031,flipped?lampIce:lampHeat)}
filigree(p,r+.77,i*.88,66)
}
for(let j=0;j<24;j++){
let v=j*pi/12,x=cos(v),h=sin(v)
B(p,x*r,h*r,0,1.47,.84,3.12,white,stock.skin,[0,0,v])
B(p,x*r,h*r,1.56,1.18,.71,.131,gun,stock.alloy,[0,0,v])
rod(p,V(x*(r+1),h*(r+1),-1.6),V(x*(r+1),h*(r+1),1.6),.131,brass)
if(j%3===0)flare(p,x*r,h*r,1.85,2.51,flipped?0x53caff:0xff7c1d)
}
return a}
function bell(){
for(let j=0;j<3;j++)engineRing(55.84+j*2.48,11.86+j,4.2,(j===1?-1:1)*.11,j===1)
let c=stand(58.43,0,4)
for(let j=0;j<62;j++){
let t=j*2.4,s=rnd(2.68,6.43)
rock(c,V(cos(t)*18.98,sin(t)*19.17,rnd(-31,31)),[s*1.33,s*1.17,s*1.6],false,null,2,0xa18b84)}
for(let i of [-1,1]){
for(let j=0;j<4;j++)B(c,i*(8.7+j*.31),-2+j*.2,0,.33,.41,105,j%2?orange:gun,metal)
for(let j=0;j<13;j++){
let z=8*j-48
B(c,8.26*i,-2,z,1.46,2.8,4.9,white,stock.alloy)
B(c,7.49*i,-1.5,z,.071,.11,3.9,white,lampHeat)
B(c,7.44*i,-1.21,z,.061,.11,3.9,white,lampHeat)}
}
bellArm=stand(58.66,4.96,2.45)
rod(bellArm,V(0,-2.36,0),V(0,2.19,0),.086,brass);disk(bellArm,0,0,0,1.06,1.06,.77,0xf6a835,metal);torus(bellArm,0,0,.42,.89,.073,lampHeat)
logo(bellArm,0,0,.41,1.31,.41,'AXIS',0)
}
function details(){
belt();telescope();crystalWorld();bell();ships()
for(let t of [3.4,14.3,21.48,27.2,45.3,63.85,67.48]){
let p=stand(t,-7.12,1)
rod(p,V(0,-1.34,0),V(0,2.69,0),.055,gun)
B(p,0,2,0,1.35,.73,.291,white,stock.skin);logo(p,0,2,.157,1.28,.49,'R  /  '+Math.round(t*18),0)
B(p,0,2.56,0,.49,.107,.18,white,lampHeat);flare(p,0,2.6,.12,1.07,0xff4814)}
for(let j=0;j<14;j++){
let t=rnd(63.3,71.9),p=stand(t,(j%2?1:-1)*rnd(19,33),rnd(-12,21))
rock(p,V(),[5.72,6.86,7.91],true,null,2);drift.push([p,.027,.014])}
}

// A modular orbital dry dock. Ribbed pressurised cross sections, safety cages and a parallel service tram.
let dockLight=new T.PointLight(0xff8238,0,13), thrusterLamp=new T.PointLight(0x61dfff,0,14),tram,gyros=[]
function slipway(){
 scene.add(dockLight,thrusterLamp)
 let steel=mat(white,.42,.48,{map:textures.alloy,bumpMap:textures.alloy,bumpScale:.006})
 let ivory=mat(white,.54,.23,{map:textures.skin})
 for(let j=0;j<20;j++){
 let t=72.29+j*.538,p=stand(t,0,2.4)
 let k=sin(j*.8),r=15+k*.71
 for(let side of [-1,1]){
 let a=group(p,side*r,0,0)
 B(a,0,-1.7,0,3.8,14,10.09,0xb7c5cf,steel)
 B(a,-side*1.77,2.86,0,1.35,3.16,9.85,white,ivory)
 B(a,-side*2.39,2.82,0,.35,1.76,9.32,seal)
 for(let row=0;row<2;row++)for(let n=0;n<11;n++){
 let color=pick([0x97e4ff,0xd3f5ff,0xffcb76,0xe66c2d])
 B(a,-side*2.6,2.47+.71*row,n*.81-4.09,.08,.51,.68,rnd()>.21?color:0x393736,lit)
 }
 for(let h of [-4.56,-4.21,.97,4.52]){
 B(a,-side*2.64,h,0,.45,.21,10.16,brass)
 B(a,-side*2.91,h,0,.118,.074,8.52,white,h>0?lampIce:lampHeat)}
 for(let n=0;n<4;n++){
 let z=n*2.24-3.1
 B(a,-side*2.21,-1.46,z,1.66,4.11,1.89,0xe4c6a9,steel)
 B(a,-side*3.1,-.77,z,.16,2.16,1.4,n%2?orange:0xa8abaf,metal)
 for(let s of [-1,1])rod(a,V(-side*3.22,-.27,z+s*.39),V(-side*3.22,-1.81,z+s*.39),.057,brass)
 }
 if(j%2===0){
 let b=group(a,0,0,1)
 B(b,-side*2.89,1.76,0,1.46,15,2.16,0xef9052,steel)
 B(b,-side*3.7,1.48,0,.2,6.45,.64,white,j%4?lampIce:lampHeat)
 rod(b,V(0,5,0),V(-side*7.7,11,0),1.08,0xb97047,steel)
 rod(b,V(0,3,0),V(-side*7.7,9,0),.36,brass)
 B(b,-side*10.91,10.76,0,9.41,1.3,1.61,white,steel)
 for(let l=0;l<9;l++){
 B(b,-side*(7.61+l*.96),10.02,0,.63,.18,.84,white,j%4?lampIce:lampHeat)
 B(b,-side*(7.61+l*.96),11.93,0,.66,1.13,.91,orange,metal)}
 for(let l=0;l<4;l++){
 let u=-side*(2.08+l*1.53)
 B(b,u,6.53+l*1.14,.77,.147,.21,1.87,white,lampHeat,[0,0,-side*.61])
 }
 }
 }
 if(j===0||j===9||j===18){
 B(p,0,7.88,0,16.9,1.94,.76,0xe7d8c5,steel)
 logo(p,0,7.88,.394,9.76,1.34,j===0?'C R O N U S     /     7':j===9?'AXIAL     TRANSIT':'H E L I O S     ↗',0)
 for(let x of [-7,7]){B(p,x,7.84,.5,1.54,.18,.071,white,lampHeat);flare(p,x,7.84,.61,2.09,0xf09d57)}
 }
 }
 for(let s of [-1,1]){
 let pts=Array.from({length:48},(_,i)=>here(70.38+i*.299,9.1+s*.75,2.32))
 tube(scene,pts,.103,alloy,118)
 tube(scene,pts.map(v=>v.clone().addScaledVector(Y,-.16)),.034,lampIce,118)
 }
 tram=group()
 for(let n=0;n<3;n++){
 let a=group(tram,0,0,n*8);passengerCars.push(a)
 if(tailored){
  if(n<2)B(a,0,-.31,4.03,.96,.78,.62,gun,steel)
  if(n===0){
   B(a,0,.26,-3.87,2.52,1.05,.08,seal)
   for(let j of [-1,1]){B(a,.98*j,-.58,-3.91,.54,.15,.13,white,lampIce);flare(a,.98*j,-.58,-3.99,1.9,0xaee9ff)}
  }
  for(let j of [-1,1]){
   for(let k of [-1,1]){
    B(a,j*.78,-1.47,k*2.85,.45,.24,1.31,gun,steel)
    B(a,j*.78,-1.55,k*2.85,.46,.072,1.13,white,lampIce)
   }
   for(let k=0;k<8;k++)B(a,j*1.506,.16,(k-3.5)*.891,.08,1.16,.058,0x444c57,steel)
   B(a,1.46*j,-.89,0,.11,.08,6.97,brass)
  }
  B(a,0,1.36,-.45,1.38,.26,3.54,gun,steel)
  for(let j=0;j<12;j++)B(a,0,1.538,-2+j*.275,1.41,.131,.086,0x8e9ba8,steel)
 }
 B(a,0,0,0,2.81,2.3,7.69,white,stock.skin)
 B(a,0,-1.26,0,2.28,.4,6.77,gun,steel)
 B(a,0,1.21,0,2.75,.13,7.04,orange)
 for(let s of [-1,1]){
 B(a,s*1.353,.22,0,.27,1.28,7.01,seal)
 for(let j=0;j<7;j++)B(a,s*1.49,.25,j*.895-2.69,.06,.93,.787,0xf2ad62,lit)
 B(a,s*1.498,-.56,0,.091,.065,7,white,lampHeat)
 }
 B(a,0,.3,3.859,2.51,.91,.08,seal);for(let k of [-1,1])B(a,k*.99,-.61,3.86,.42,.15,.07,white,lampHeat)
 if(n==2){jet(a,-.86,-.73,3.78,.53);jet(a,.86,-.73,3.78,.53)}
 logo(a,0,.36,3.96,2.12,.41,'EOS  /  08',0)
 }
 for(let side of [-1,1]){
 let p=stand(87.46,side*46,6);p.rotation.y-=side*.37
 for(let j=0;j<3;j++){
 let g=group(p);g.rotation.y=j*.36;gyros.push([g,side])
 let r=22+j*4.11
 torus(g,0,0,0,r,.63,steel);filigree(g,r,0,80,true)
 for(let n=0;n<9;n++){
 let a=n*TAU/9
 rod(g,V(),V(cos(a)*r,sin(a)*r,0),.44,brass)
 B(g,cos(a)*r,sin(a)*r,0,4,3.31,3.22,white,stock.skin,[0,0,a])}
 }
 orb(p,0,0,0,6,6,6,stock.alloy)
 torus(p,0,0,4.76,3.91,.37,lampHeat);flare(p,0,0,6.31,12,0xff844a)
 }
}
// Track cars separately around the curves and through the orbital launch.
// The lead car retains the parent transform, including the diagnostic location.
const passengerCars=[]
function runTram(clock,t){
 const slot=64+((clock-64)%34+34)%34
 tram.visible=t>54&&slot>66&&slot<92
 if(!tram.visible)return
 let lane=76.3+(slot-76.3)*1.46,previous
 function travel(u){
  const r=rail(u*SPD)
  const entry=1-S(63,70.35,u)
  const pos=place(r,9.17+entry*38+24*S(82,89,u),3.95+entry*36+59*S(83,91,u))
  pos.z=mix(pos.z,-u*SPD,max(entry,S(82,89,u)))
  return {r,pos}
 }
 const inv=new T.Quaternion()
 for(let n=0;n<passengerCars.length;n++){
  let a=passengerCars[n],target=travel(lane)
  if(previous){
   // Correct the spacing through the steepest part of the launch.
   for(let q=0;q<2;q++){
    let span=target.pos.distanceTo(previous.pos)
    lane=previous.u-(previous.u-lane)*8.08/max(.25,span)
    target=travel(lane)
   }
  }
  let {pos,r}=target,f=travel(lane+.12).pos.sub(travel(lane-.12).pos).normalize()
  let right=f.clone().cross(r.up).normalize()
  let orientation=basis(right,right.clone().cross(f),f)
  if(!n){
   tram.position.copy(pos);tram.quaternion.copy(orientation);inv.copy(orientation).invert()
   a.position.set(0,0,0);a.quaternion.identity()
  }else{
   a.position.copy(pos).sub(tram.position).applyQuaternion(inv)
   a.quaternion.copy(inv).multiply(orientation)
  }
  previous={pos,u:lane};lane-=8.08/SPD
 }
 tram.scale.setScalar(bump(slot,66,92,2.4))
}


function dockMotion(b,o,time){
 let t=o.r.t
 if(tailored)runTram(time,t)
 else{
 let a=rail((76.3+(t-76.3)*1.46)*SPD)
 tram.position.copy(place(a,9.17+24*S(80,85,t),3.95+59*S(81,86.55,t)));tram.quaternion.copy(basis(a.right,a.up,a.f));tram.rotateX(.41*bump(t,81,86.7,1.9));tram.rotateZ(-.32*bump(t,81,87,1.77))
 tram.visible=t>66&&t<91
 }
 for(let [g,n] of gyros)g.rotation.z=time*.106*n
 let dock=bump(t,71,83,1.36),signal=bump(t,54,62,1.03)
 dockLight.position.copy(place(o.r,3,3.8,1.8))
 dockLight.intensity=(dock+signal)*57*(1+.44*cos(t*11.7))+68*exp(-abs(time-ringStrike)*2)
 thrusterLamp.position.copy(place(o.r,-1.55,3.32,2.6))
 thrusterLamp.intensity=2.3+47*bump(t,45.6,54,1.54)+33*dock
}
// The survey light wakes a small articulated observer. Use F away from the bell.
let observer,arcWings=[],scan
function scout(){
 observer=group();let o=observer
 const shell=group(o),lens=group(o,0,0,.292)
 const iris=new T.MeshBasicMaterial({color:0x91edff})
 scan={lens,iris,blades:[]}
 orb(o,0,0,0,.285,.28,.31,carbon)
 torus(o,0,0,.147,.245,.023,cream)
 torus(o,0,0,.263,.146,.015,lampIce)
 scan.flare=flare(lens,0,0,.121,.81,0x6fdcff,.36)
 orb(lens,0,0,.03,.107,.107,.073,visorLens())
 for(let j=0;j<3;j++)torus(lens,0,0,-.049+j*.035,.125-j*.005,.009,j===1?kit.brass:kit.lining)
 torus(lens,0,0,.088,.057,.006,iris)
 orb(lens,0,0,.101,.017,.017,.008,iris)
 for(let n=0;n<12;n++){
  let a=n*TAU/12
  let fin=bezel(shell,.198*cos(a),.198*sin(a),.217,.073,.064,.039,.012,n%3?kit.enamel:kit.lacquer)
  fin.rotation.set(0,.67,a,'ZXY')
  let lip=bezel(lens,.116*cos(a),.116*sin(a),.04,.018,.036,.03,.005,kit.nickel)
  lip.rotation.z=a
  orb(shell,.21*cos(a),.21*sin(a),.241,.009,.009,.009,kit.lining)
 }
 for(let side of [-1,1]){
  tube(shell,[V(.13*side,.201,.135),V(.214*side,.18,.038),V(.231*side,.094,-.054)],.014,kit.brass,14)
  pipe(shell,V(.18*side,.19,-.04),V(.23*side,.39,-.081),.011,kit.nickel)
  orb(shell,.23*side,.39,-.081,.018,.018,.018,iris)
 }
 groupTrim(shell);groupTrim(lens)
 for(let i of [-1,1]){
 let a=group(o,i*.227,0,-.074);arcWings.push(a)
  const frame=group(a)
  for(let j=0;j<5;j++){
   let w=i*(.156+j*.16)
   bezel(frame,w,0,.09,.009,.316,.012,.002,kit.nickel)
   if(j===4)continue
   for(let h of [-1,1])bezel(frame,w+i*.077,h*.14,.087,.148,.01,.014,.003,kit.brass)
  }
  for(let y of [-.067,0,.067])bezel(frame,i*.473,y,.09,.622,.005,.009,.002,kit.lining)
  pipe(frame,V(0,0,-.11),V(0,0,.09),.095,kit.lining)
  torus(frame,0,0,.092,.057,.011,kit.brass)
  orb(frame,0,0,.091,.029,.029,.008,iris)
  let blade=group(a,i*.774,.001,0)
  scan.blades.push(blade)
  bezel(blade,.102*i,0,0,.215,.296,.053,.013,kit.enamel)
  bezel(blade,.107*i,0,.027,.154,.258,.026,.008,kit.lining)
  for(let j=0;j<6;j++)bezel(blade,.106*i,(j-2.5)*.041,.046,.138,.016,.012,.003,j===5?iris:kit.nickel)
  groupTrim(frame);groupTrim(blade)
 B(a,i*.349,0,0,.68,.318,.086,white,stock.skin)
 for(let n=0;n<3;n++)B(a,i*(.236+.158*n),0,.057,.146,.261,.052,0x123676,metal)
 B(a,i*.69,0,0,.038,.391,.106,white,lampHeat)
 torus(o,.143*i,-.192,.042,.076,.014,alloy,pi/2)
 }
 observer.visible=false
}
function visorLens(){let m=mat(0x153648,.17,.48);m.emissive=C(0x125783);return m}
function scoutTick(b,o,time){
 let t=time+3.45-b.signal,on=b.signal>time
 observer.visible=on
 if(!on){kit.beacon.value.w=kit.returnLight.value.w=0;if(audio?.audible&&!muted)audio.survey?.(-1,0,0);return}
 let pulse=bump(t,0,3.45,.65)
 // The arrival side is chosen once. Follow a point on the upcoming bank even in reverse.
 let side=b.scoutSign,far=cos(b.heading),lift=sin(b.heading)
 let anchor=rail(b.s+far*(3.35+t*1.21))
 let cross=b.x*.57+side*(2.76+.18*sin(2*t))
 let x=lim(cross,-anchor.w+2.18,anchor.w-2.18)
 let clearance=1.83+.18*sin(5*t)+3.27*(1-pulse)+1.84*lift+.65*(1-S(.5,2.3,abs(x-b.x)))
 let position=place(anchor,x,deck(anchor,x)+clearance)
 // A stopped skater gets a close inspection. The drone arrives on the
 // inside shoulder, extends the telescope, acknowledges and pulls away.
 let attend=(b.rest||0)*bump(t,.07,3.43,.83)
 let spread=1-.18*(1-S(.45,.94,camera.aspect))
 let assist=o.pos.clone().addScaledVector(o.f,spread*far*(1.12+.17*cos(t*2.7)))
  .addScaledVector(o.right,spread*side*(1.09+.13*sin(t*2.25)))
  .addScaledVector(o.u,1.64+.12*sin(4*t)+.21*lift)
 // Keep the eye away from the sightline if the player is orbiting.
 let delta=assist.clone().sub(o.pos),toCamera=camera.position.clone().sub(o.pos).addScaledVector(o.u,-1.03)
 delta.addScaledVector(o.u,-1.03)
 let nearLine=S(.58,.93,delta.normalize().dot(toCamera.normalize()))
 assist.addScaledVector(o.u,.88*nearLine)
 position.lerp(assist,attend)
 observer.position.copy(position);observer.scale.setScalar(.02+(1.06-.494*attend)*S(0,.71,pulse))
 observer.up.copy(o.u);observer.lookAt(o.pos.clone().addScaledVector(o.u,1.54*attend));observer.rotateZ(-.14*b.turn+.072*sin(4*t))
 let ping=0
 for(let at of [.59,.81,1.57,1.77,2.52])ping+=bump(t,at-.028,at+.194,.039)
 scan.iris.color.setRGB(.16+.51*ping,.74+1.9*ping,1.2+1.8*ping)
 scan.flare.material.opacity=(.28+.5*ping)*pulse
 scan.lens.position.z=.273+.084*bump(t,.51,2.77,.4)
 scan.lens.rotation.z=bump(t,.66,2.91,.56)*.776+.049*sin(6*t)
 for(let [i,m] of arcWings.entries()){
  let sense=i?1:-1
  m.rotation.z=sense*(.32+.14*sin(5*t)+.57*(1-pulse))
  scan.blades[i].rotation.y=sense*(1.62-1.6*bump(t,.16,3.2,.53))
 }
 if(audio?.audible&&!muted){
  delta.copy(position).sub(o.pos);let distance=delta.length()
  audio.survey?.(t,lim(delta.dot(listenerSide)/max(1,distance),-.96,.96),pulse*(.57+.43*attend))
 }
 delta.copy(position).sub(kit.probe).normalize()
 kit.returnLight.value.set(delta.x,delta.y,delta.z,pulse*(.24+.66*ping))
 kit.beacon.value.set(position.x,position.y,position.z,pulse*(.82+.42*ping))
 kit.echo.value.set(o.pos.x,o.pos.y,o.pos.z,Fr(t*.98))
}
let lastTime=-1,displayTime=0
// Keep physics at 120 Hz. Draw between the two most recent states on each display refresh.
// Never interpolate across a chapter jump or rewind a completed spin through 360 degrees.
const lastPose={},shownPose={},fields=['s','x','dx','turn','v','heading','miles','height','bend','air','pan','look','brake','tuck','boost','rest']
let readyPose=false
function rememberPose(){
 for(let j=0;j<fields.length;j++){let f=fields[j];lastPose[f]=state[f]}
 lastPose.spin=state.spin;readyPose=true
}
function drawLive(a){
 if(!readyPose){draw();return}
 let b=shownPose
 for(let j=0;j<fields.length;j++){let f=fields[j];b[f]=mix(lastPose[f],state[f],a)}
 let diff=state.spin-lastPose.spin
 b.spin=lastPose.spin+a*(diff-TAU*Math.round(diff/TAU))
 b.dir=state.dir;b.signal=state.signal;b.scoutSign=state.scoutSign
 draw(b,time-(1-a)*STEP,a)
}
function located(b){
let r=rail(b.s),x=b.x,h=deck(r,x),pos=place(r,x,h)
let fore=s=>{let q=rail(s);return place(q,x,deck(q,x))}
let f=fore(b.s+.12).sub(fore(b.s-.12)).normalize(),right=f.clone().cross(r.up).normalize(),u=right.clone().cross(f).normalize()
return {r,x,h,pos,f,right,u}}
function init(s=0,previousLap=null){
trail=[];readyPose=false;time=s/SPD;lastTime=-1;ringStrike=-6;fxEvents=[];newKeys.clear()
if(!previousLap)held.clear()
state={s,dir:1,heading:0,pivot:-6,pivotQueued:false,pan:1,boost:0,v:SPD,x:0,dx:0,turn:0,brake:0,frame:Math.round(time/STEP),miles:s,height:0,air:0,bend:.25,spin:0,direction:0,tuck:0,flight:null,spinKey:0,spinUntil:-1,manual:-6,twirl:-6,delay:0,landing:-6,contact:'ice',look:0,signal:0,scoutSign:1,rest:0}
if(previousLap){
 // Returning from Helios is automatic. Keep the rider's speed, stride,
 // stance and continuous inputs until released. Never replay a tap here.
 const limit=rail(s).w-1.85
 state.x=lim(previousLap.x,-limit,limit)
 state.pan=0
 for(const field of ['v','dx','turn','boost','brake','look','miles'])state[field]=previousLap[field]
}
}
function inputAt(t){
let x=1.33*sin(t*1.95)+.78*sin(t*1.11)+.83*sin(.58*t)
x=mix(x,-3.35,bump(t,22,32.8,2))
x=mix(x,.8*sin(t*1.4),bump(t,34,46,2))
x=mix(x,2.4,bump(t,56.9,60,1.3))
return {lean:lim((x-state.x)*.83,-.93,.93),turn:0}}
// Manual jumps use elapsed time on open ice. Approaching a gap, a press
// inside the takeoff zone extends the assisted flight instead of stacking
// a second jump on its shoulder. Spins use the very same landing progress.
function gapHalf(i){return i===12?1.087:i===4||i===8?.769:.596}
function rideFlight(b,k,t){
 const v=b.v,dir=b.dir
 let flight=b.flight
 // Save a single press through the short compression at landing. A rider
 // who taps a beat early can link two tricks, but never jumps in midair.
 if(k.jump){b.pushUntil=time+.198;b.pushPower=k.boost}
 if(k.turn){b.spinKey=k.turn;b.spinUntil=max(time+.125,b.pushUntil||-1)}
 if(!flight){
  let gap=-1,lip=Infinity,span=0
  for(let n=0;n<beats.length;n++){
   let half=gapHalf(n),d=((beats[n]-t)*dir-half)*SPD
   if(d>-2*half*SPD&&d<lip){gap=n;span=half;lip=d}
  }
  let assisted=lip<=0,pressed=b.pushUntil>=time&&time-b.landing>.098&&time-b.pivot>1.03
  if(!assisted&&!pressed)return 0
  let linked=pressed&&lip>0&&lip<min(19.8,v*.76)
  let takingOver=b.height>.001&&assisted
  let power=k.boost||pressed&&b.pushPower,boost=power?1:b.boost
  b.pushUntil=-1;b.pushPower=false
  if(assisted||linked){
   let early=linked?lip:0
   let reach=span*2*SPD+early
   flight={gap,origin:b.s+dir*(lip-early),reach,power:takingOver?0:boost,
    peak:span>.9?4.7:span>.6?2.72:1.99}
  }else{
   // A rider cannot push against the ice while airborne. Carry takeoff
   // speed through open-air hops, leaving ground between a hop and the lip.
   let period=lim(lip/max(.1,v)-.096,.64,1.01)
   flight={gap:-1,launch:v,start:time,period,
    peak:(power?2.54:1.55)*pow(period/1.01,1.24)}
  }
  b.flight=flight
  if(takingOver&&abs(b.tuck)<.01)flight.handoff=time
  if(!takingOver){b.direction=0;b.spin=0}
  else if(b.direction){
   // Take control of a replay already rotating without snapping the pose.
   let p=dir*(b.s-flight.origin)/flight.reach
   let u=.5-sin(Math.asin(1-2*lim(abs(b.spin)/TAU))/3)
   flight.wind=u>=.999||p>=.94?null:(p-.94*u)/(1-u)
  }
 }
 let p,seconds
 if(flight.gap>=0){
  let distance=dir*(b.s-flight.origin)
  p=distance/flight.reach
  if(p<.18)flight.power=max(flight.power,b.boost)
  // Reserve enough runway to unwind even with a late push to full speed.
  const fastest=26-(26-max(9.3,v))*exp(-.65*2.45)
  seconds=(.94-max(.042,p))*flight.reach/fastest
 }else{
  p=(time-flight.start)/flight.period
  seconds=(.94-max(.042,p))*flight.period
 }
 if(p>=1){
  b.flight=null;b.tuck=0;b.spin=TAU*b.direction
  return 0
 }
 const val=flight.peak*(1+.28*(flight.power||0))*pow(max(0,sin(pi*lim(p))),1.44)
 if(!b.direction&&b.spinUntil>=time&&p<.48&&seconds>=.57){
  b.direction=b.spinKey;flight.wind=max(.042,p)
  b.spinUntil=-1
 }
 if(b.direction){
  const q=flight.wind==null?1:lim((p-flight.wind)/(.94-flight.wind))
  b.spin=TAU*b.direction*S(0,1,q)
  b.tuck=b.direction*bump(q,.025,.97,.242)*S(.16,.88,val)
  if(flight.handoff!=null)b.tuck*=S(0,.165,time-flight.handoff)
 }else b.tuck=0
 return val
}


function step(k){
let b=state,replay=film||mode==='watch'
let old=b.s/SPD;time=++b.frame*STEP
if(!replay){
let onLift=beats.some(n=>abs(old-n)<(n===86.67?1.12:n===61.93||n===29.24?.8:.632))
if((k.reverse||b.s<=.05&&b.dir<0)&&time-b.pivot>1.3)b.pivotQueued=true
if(b.pivotQueued&&!onLift&&!b.flight&&b.height<.01&&(!beats.some(n=>(n-old)*b.dir>0&&abs(n-old)<1.17))){
 b.pivot=time;b.pivotQueued=false;b.startAngle=b.heading;b.finishAngle=b.dir>0?pi:0
 b.dir*=-1;event('catch',.4)
}
let u=time-b.pivot
if(u<1.6)b.heading=mix(b.startAngle,b.finishAngle,S(.07,1.05,u))
// A half press holds a lower cruising speed, a full pull parks on the ice.
// The keyboard and touch commands still use the full range.
let pace=cruise?11.2:18
let v=u<.72?0:k.stop?min(b.v,pace*(1-k.stop)):k.fast?mix(pace,26,+k.fast):u<1.34?14:b.v<.36?0:pace
b.boost=mix(b.boost,k.boost?1:0,1-exp(-STEP*5.1))
b.pan=mix(b.pan,0,1-exp(-STEP*2.7))
b.v=mix(b.v,v,1-exp(-STEP*(u<.72?11:k.stop?4.8:2.45)))
if(b.v<.27)b.v=0
if(b.flight?.gap===-1)b.v=b.flight.launch
else if(onLift||b.flight?.gap>=0)b.v=max(b.v,9.3)
}
b.s=replay?time*SPD:max(0,b.s+b.dir*b.v*S(.55,.95,time-b.pivot)*STEP)
b.miles=replay?b.s:b.miles+b.v*STEP
let t=b.s/SPD,r=rail(b.s)
let mx=r.w-1.55
if(!replay){
 // Account for the approaching bank as well as the current wheel position.
 let restricted=bump(t,3.8,14,1.1)+bump(t,34,46,1.35)+bump(t,45.9,55,1.22)
 let lane=min(r.w,rail(b.s+b.dir*3.4).w+.07,rail(b.s-b.dir*2.5).w+.24)
 mx=max(2.48,lane-1.85-.46*restricted)
}
b.dx=mix(b.dx,b.dir*lim(k.lean,-1,1)*5.5*S(0,5,b.v),1-exp(-STEP*9.5))
b.x=lim(b.x+b.dx*STEP,-mx,mx)
if(abs(b.x)>=mx)b.dx*=.89
b.turn=mix(b.turn,.134*b.dir*b.dx,1-exp(-STEP*11))
let i=beats.findIndex(v=>abs(v-t)<1.54)
let mid=beats[i]||-8,span=i===12?1.087:(i===4||i===8)?.769:.596
let a=(t-mid+span)/(span*2)
let val
if(replay){
 // Keep the frame-stepped film and its original cue sheet deterministic.
 let arc=pow(max(0,sin(pi*lim(a))),1.44)*(span>.9?4.7:span>.6?2.72:1.99)
 val=arc*(1+.28*b.boost)
 if(val>.018&&b.height<=.018)b.direction=0
 let move=[1,0,-1,0,1,0,-1,1,0,-1,0,1,-1][i]
 if(val>.014&&val>=b.height&&move&&!b.direction){b.direction=move;b.twirl=time;b.delay=max(.55,(b.dir===1?1-a:a)*span*2*SPD/max(5,b.v)-.04)}
 b.spin=TAU*b.direction*S(0,b.delay||1,time-b.twirl)
 if(tailored)b.tuck=b.direction*bump((time-b.twirl)/(b.delay||1),.025,.97,.242)*S(.16,.88,val)
}else val=rideFlight(b,k,t)
if(val>.018&&b.height<=.018)event('jump')
if(val<=.018&&b.height>.018){event('land');b.landing=time}
b.height=val;b.air=S(0,1.06,val)
if(!replay){
 let stopped=b.v<.36&&time-b.pivot>1.31&&time-b.landing>.32&&!b.flight
 b.rest=mix(b.rest,stopped?1:0,1-exp(-STEP*(stopped?3.5:9)))
 if(b.rest<.00015)b.rest=0
}
b.brake=mix(b.brake,!replay&&k.stop&&val<.075?k.stop*S(.36,4.6,b.v)*(1-b.air):0,1-exp(-STEP*12))
b.bend=.21+.32*b.brake+.23*abs(b.turn)+.29*b.air+.37*bump(b.dir===1?a:1-a,-.28,.133,.16)+.56*bump(time-b.landing,0,.47,.165)
traceSkates(b,r)
b.contact=val>.025?'air':'ice'
if(k.action&&abs(t-58.4)>=2.4&&time>=b.signal){
 event('catch');b.signal=time+3.45
 // Pick an approach once, away from a close lens. Never teleport across
 // the skater as the player drags or crosses the centre of the ribbon.
 let towards=sin(b.heading+b.look*.77+freeLook)
 b.scoutSign=b.rest>.67&&abs(towards)>.14?-Math.sign(towards):b.x>0?-1:1
}
b.look=mix(b.look,sideCamera?1:0,1-exp(-4*STEP))
if(t>=58.42&&old<58.42||k.action&&abs(t-58.4)<2.4){ringStrike=time;event('bell')}
for(let n of [.18,1.84,4.7,9.81,15.87,21.91,26.67,29.21,33.08,44.75,50.91,53.01,62.76,65.61,67.57,70.26,73.5,77.52,82.17,84.6,86.41,87.6])
if(film&&t>=n&&old<n)event('express',.73)
if(t>=38.3&&old<38.3||t>=47.1&&old<47.1||t>=14.9&&old<14.9)event('catch',.84)
}
function follow(b,o,clock=time){
let {r,pos,f,right,u}=o
let t=r.t,dist=lastTime<0?1:lim(clock-lastTime,0,.15);lastTime=clock
let gaze=.16+.126*sin(.85*t)+.18*bump(t,12.7,17.1,1.4)*-2.7+.072*sin(t*.71)
let h=1.52+.22*cos(.58*t)+.73*bump(t,23.5,31,2)+.43*bump(t,54,63,2)
let close=1-.21*bump(t,62,69,2)+.13*bump(t,34,46,2.3)
let d=(6.55+.53*sin(.87*t)+.22*cos(.22*t))*close
let guided=film||mode==='watch'
// A raised side view can put a skate beyond the short edge of a phone.
// Open the portrait lens slightly along with the camera move.
let zoom=guided?1:1-.175*(1-S(.42,.94,camera.aspect))*S(.01,.72,orbitView.amount)
if(abs(camera.zoom-zoom)>.00001){camera.zoom=zoom;camera.updateProjectionMatrix()}
let pan=guided?1:b.pan
let swing=b.heading+b.look*.77+gaze*.6+freeLook+pan*(-.54*bump(t,1.2,4.35,1.52)+.62*bump(t,15.46,20.18,2.1)-1.21*bump(t,20.41,25.9,2.58)+.49*bump(t,31.72,35.6,1.88)-.53*bump(t,47.73,51.61,1.9)+.44*bump(t,61.25,65.35,1.89)-.92*bump(t,68,73.2,2.53)-.64*bump(t,83.8,89.43,2.55))
let protect=bump(t,21.5,26.05,1.52)
swing+=.358*protect*pan
h+=1.38*protect*pan
d*=1-.251*abs(sin(swing))
h+=pan*(1.46*bump(t,16.3,20.9,2.03)+.83*bump(t,71.2,75.2,1.86)+1.91*S(85,89.99,t))
d+=pan*4.43*S(86.7,90,t)
if(!guided)h+=.63*abs(sin(swing))
let clearance=.43*max(0,b.height-1.16)*S(.85,2.4,b.height)*(1-pan),overhead=0
h+=clearance
let eye=pos.clone().addScaledVector(f,-d*cos(swing)).addScaledVector(right,d*sin(swing)-b.turn*.55).addScaledVector(u,h+.49*b.height)
if(!guided){
 // Solve the camera position against the ribbon where the eye actually is.
 // A soft shoulder absorbs steering input near a wall instead of snapping the heading.
 let s0=b.s+eye.clone().sub(r.p).dot(r.f)
 let c0=rail(s0),around=eye.clone().sub(c0.p),xx=around.dot(c0.right),yy=around.dot(c0.up)
 let shelter=bump(c0.t,3.45,14.4,1.4)+bump(c0.t,33.85,45.99,1.61)+bump(c0.t,45.8,55.25,1.46)
 let limit=max(2.55,c0.w-1.85-.84*shelter),reach=1.27
 let excess=max(0,abs(xx)-limit+reach)
 let sideX=xx-Math.sign(xx)*(excess-reach*Math.tanh(excess/reach))
 eye.addScaledVector(c0.right,sideX-xx)
 let safety=S(0,2.38,excess),minY=deck(c0,sideX)+1.44+.24*shelter+1.41*safety+.41*b.height
 eye.addScaledVector(c0.up,max(0,minY-yy))
 // A close side camera at the wall can otherwise end up underneath a jump.
 // Measure the orbit from the torso, then ease up into a top view when
 // there is no more lateral room. The horizon follows the requested orbit.
 let offset=eye.clone().sub(pos),along=offset.dot(f),across=offset.dot(right)
 let radius=Math.hypot(along,across)
 overhead=1-S(1.25,5.12,radius)
 // The dock gantries force passing survey ships into a narrow lane. Ease
 // closer in a top view to keep the lens below the engine housings.
 // Approach before takeoff and stay close through landing, so the lens
 // never dives toward the rider in the middle of the final jump.
 let lowPass=max(S(68.9,71.9,t),.82*bump(t,-1.23,3.6,.98))
 let orbitRadius=4.53-2.12*lowPass*(1-S(1.4,4.35,radius))
 let disc=orbitRadius**2-radius*radius
 let climb=sqrt(.5*(disc+sqrt(disc*disc+6.25)))+b.height+.86-offset.dot(u)
 eye.addScaledVector(u,.5*(climb+sqrt(climb*climb+.12))*(1-S(4.25,5.53,radius)))
}
let aim=pos.clone().addScaledVector(u,1.38+.51*b.height+.84*S(85,88,t)+clearance).addScaledVector(f,1.18*cos(b.heading)).addScaledVector(right,.19*b.turn+.12)
if(!guided&&camera.aspect<1){
 // In a side view, looking too far up the track crops the trailing hand.
 // Ease the lead back towards the chest as the user orbits around the suit.
 let reframing=(1-S(.47,1,camera.aspect))*S(.17,.95,abs(sin(swing-b.heading)))
 aim.addScaledVector(f,-.68*reframing*cos(b.heading))
}
let up=u.clone()
if(lowRoll)up.lerp(Y,.56*(1-bump(t,34,46,1.01))).normalize()
if(!guided&&orbitView.amount>.0001){
 // From a full stop the player can put the lens down at wheel height and
 // follow a ship across the sky. Solve the close lens against the local
 // ice surface separately from the much longer travelling camera boom.
 const amount=orbitView.amount
 let az=b.heading+b.look*.77+freeLook
 let radius=3.12+orbitView.range,tilt=orbitView.tilt
 if(b.signal>clock)radius+=1.24*(1-S(.46,.93,camera.aspect))*bump(3.45+clock-b.signal,0,3.45,.76)
 let center=pos.clone().addScaledVector(u,.896+b.height)
 let bearing=right.clone().multiplyScalar(sin(az)).addScaledVector(f,-cos(az))
 let target=center.clone().addScaledVector(bearing,radius*cos(tilt)).addScaledVector(u,radius*sin(tilt))
 let section=rail(b.s+target.clone().sub(r.p).dot(r.f))
 let p=target.clone().sub(section.p),offset=p.dot(section.right)
 let shield=max(bump(section.t,3.55,14.4,1.5),bump(section.t,33.85,55.25,1.6))
 let outer=max(2.44,section.w-1.42-.36*shield),reach=.87
 let over=max(0,abs(offset)-outer+reach)
 let limited=offset-Math.sign(offset)*(over-reach*Math.tanh(over/reach))
 target.addScaledVector(section.right,limited-offset)
 // If the player backs up to the lip there isn't space outside. Bring
 // the camera over their shoulder, without crossing the ice or the rider.
 let gap=target.clone().sub(center),run=Math.hypot(gap.dot(f),gap.dot(right))
 let cover=S(.03,.94,over)
 let blocked=(1-S(1.33,2.77,run))*cover
 let floor=deck(section,limited)+.42+.19*shield+.6*S(.18,1.52,over)
 let rise=floor-p.dot(section.up)
 target.addScaledVector(section.up,.5*(rise+sqrt(rise*rise+.026)))
 let lack=2.74**2-run**2
 let lift=sqrt(.5*(lack+sqrt(lack*lack+.73)))-target.clone().sub(center).dot(u)
 target.addScaledVector(u,.5*(lift+sqrt(lift*lift+.032))*(1-S(2.42,2.86,run))*cover)
 // One lane of the split shelf is higher than the other. The camera can
 // be clear at both ends yet look through a ridge in the middle.
 if(t>21.5&&t<34.6){
  let raise=0,base=pos.clone().addScaledVector(u,.18+b.height)
  for(let n=1;n<9;n++){
   let w=n/9,point=base.clone().lerp(target,w)
   let c=rail(b.s+point.clone().sub(r.p).dot(r.f)),v=point.sub(c.p)
   let wanted=(deck(c,v.dot(c.right))+.065-v.dot(c.up))/max(.05,w*u.dot(c.up))
   raise=.5*(raise+wanted+sqrt((raise-wanted)**2+.001))
  }
  target.addScaledVector(u,raise)
 }
 if(dist<1)camera.position.addScaledVector(pos.clone().sub(orbitAnchor),amount)
 eye.lerp(target,amount)
 aim.lerp(center,amount)
 overhead=mix(overhead,blocked,amount)
}
orbitAnchor.copy(pos)
camera.position.lerp(eye,1-exp(-dist*(20+overhead*8)))
if(overhead>0){
 aim.lerp(pos.clone().addScaledVector(u,b.height+.87),overhead)
 let heading=f.clone().multiplyScalar(cos(swing)).addScaledVector(right,-sin(swing))
 up.lerp(heading,.88*overhead).normalize()
 eye.lerp(camera.position,overhead)
}
let matrix=new T.Matrix4().lookAt(eye,aim,up)
let rot=new T.Quaternion().setFromRotationMatrix(matrix)
camera.quaternion.slerp(rot,1-exp(-dist*(13+overhead*15+orbitView.amount*21)))
camera.updateMatrixWorld()
}
let totals={};let grade,rt,quadScene,ortho,packedRGB;
// In the optional master export the very last pass writes 30 bits per pixel
// directly from the floating point scene. No 8-bit canvas or JPEG in between.
const deepExport=film&&tailored&&q.has('deep')&&!low
function postInit(){
let size=renderer.getDrawingBufferSize(new T.Vector2())
rt=new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType,samples:film?4:2,depthTexture:new T.DepthTexture(size.x,size.y),magFilter:T.LinearFilter,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true})
rt.texture.generateMipmaps=true
grade=new T.ShaderMaterial({uniforms:{pic:{value:rt.texture},dep:{value:rt.depthTexture},px:{value:size},light:{value:V()},ex:{value:1},gold:{value:1}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 v;uniform vec2 px;uniform sampler2D pic,dep;uniform vec3 light;uniform float ex,gold;
float z(vec2 p){return .065/(1.000012-texture2D(dep,p).x);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
vec3 c=texture2D(pic,v).rgb;
float depth=z(v),ao=0.;
float r=clamp(0.27*px.y/depth,4.,px.y*.047);
for(int i=0;i<8;i++){
float a=float(i)*2.399;
vec2 offset=vec2(cos(a),sin(a))*r*(.11+.118*float(i))/px;
float da=(depth-z(v+offset)),db=depth-z(v-offset);
float A=smoothstep(.01,.17,da)*(1.-smoothstep(.19,1.3,da));float B=smoothstep(.01,.17,db)*(1.-smoothstep(.19,1.3,db));
ao+=(A+B)*smoothstep(.0,.12,da+db);}
c*=1.-.072*ao;
vec3 b=vec3(0.);
for(int i=0;i<4;i++){vec3 p=textureLod(pic,v,float(i)+log2(px.y/160.)).rgb;b+=max(vec3(0.),p-.635)*.103;}
c+=min(b,vec3(.39,.29,.21));
float d=length((light.xy-v)*vec2(px.x/px.y,1.));float flare=exp(-d*4.1)*max(light.z,0.);
c+=vec3(.44,.19,.05)*flare;
c*=ex*(1.07-.52*dot(v-.5,v-.5));
c=mix(c,c*vec3(1.027,1.004,1.013)+vec3(.0008,.001,.003),gold);
c=aces(c*.86);c=mix(vec3(dot(c,vec3(.21,.72,.07))),c,1.095);c=clamp(c,0.,1.);
gl_FragColor=vec4(c,1.);
${deepExport?`
uvec3 encoded=uvec3(floor(clamp(sRGBTransferOETF(gl_FragColor).rgb,0.,1.)*1023.+.5));
uint word=encoded.r|(encoded.g<<10u)|(encoded.b<<20u)|0xc0000000u;
gl_FragColor=vec4(uvec4(word,word>>8u,word>>16u,word>>24u)&uvec4(255u))*(1./255.);
`:'#include <colorspace_fragment>'}
}`})
if(deepExport){
 packedRGB=new T.WebGLRenderTarget(size.x,size.y,{type:T.UnsignedByteType,depthBuffer:false,magFilter:T.NearestFilter,minFilter:T.NearestFilter,generateMipmaps:false})
 window.readX2BGR10=buffer=>{
  if(buffer.byteLength!==packedRGB.width*packedRGB.height*4)throw Error('Incorrect export dimensions')
  renderer.readRenderTargetPixels(packedRGB,0,0,packedRGB.width,packedRGB.height,buffer)
 }
}
quadScene=new T.Scene();ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);quadScene.add(new T.Mesh(new T.PlaneGeometry(2,2),grade))
}
function paintFrame(){
if(low){renderer.render(scene,camera);totals={...renderer.info.render};return}
if(!rt)postInit()
if(rt.width!==renderer.domElement.width||rt.height!==renderer.domElement.height){
rt.setSize(renderer.domElement.width,renderer.domElement.height);grade.uniforms.px.value.set(rt.width,rt.height)}
let sp=camera.position.clone().addScaledVector(direction,55).project(camera);
grade.uniforms.light.value.set(sp.x*.5+.5,sp.y*.5+.5,sp.z<1?.84*(1-darkness.value):0)
renderer.setRenderTarget(rt);renderer.render(scene,camera);totals={...renderer.info.render}
if(deepExport){
 const context=renderer.getContext(),dither=context.isEnabled(context.DITHER)
 context.disable(context.DITHER)
 renderer.setRenderTarget(packedRGB);renderer.render(quadScene,ortho);renderer.setRenderTarget(null)
 if(dither)context.enable(context.DITHER)
}else{renderer.setRenderTarget(null);renderer.render(quadScene,ortho)}
}

function draw(b=state,clock=time,alpha=1){
displayTime=clock
let o=located(b),{r,u,pos,f,right}=o,t=r.t
let face=f.clone().multiplyScalar(cos(b.heading)).addScaledVector(right,b.dx*.035-sin(b.heading)).normalize()
rider.root.position.copy(pos).addScaledVector(u,b.height+.016)
rider.root.quaternion.copy(basis(face.clone().cross(u).normalize(),u,face))
let fit=tailored?groundSkates(b,o):null
if(fit&&b.rest){
 fit.rest=b.rest
 let remaining=b.signal-clock
 fit.glance=-b.scoutSign*b.dir*.53*S(0,.71,remaining)*(1-S(2.64,3.43,remaining))
 fit.calling=bump(3.45-remaining,.01,1.45,.46)
}
rider.pose(clock,b.turn,b.air,b.bend,b.spin,b.miles,.86*S(0,7,b.v)*(1-.91*b.brake),fit)
carving(alpha);follow(b,o,clock)
pulse.value=clock
let d=darkness.value=bump(t,44,55,2.45)
sunlight.intensity=mix(3.9,.45,d);fill.intensity=mix(1.13,.77,d);edge.intensity=1.09+.23*d
sunlight.target.position.copy(pos);sunlight.position.copy(pos).addScaledVector(direction,104)
sky.position.copy(camera.position)
for(let [o,u,v] of drift){o.rotation.y=u*clock;o.rotation.x=v*clock}
for(let [o,n] of wheelsSky)o.rotation.z=clock*n
let bellTime=max(0,clock-ringStrike)
bellArm.rotation.z=sin(bellTime*13)*exp(-2*bellTime)*.38
mirrorCore.visible=!low&&t>12&&t<18.6
moveFleet(t,clock);dockMotion(b,o,clock);if(tailored)updateSuit(b,o,clock);if(!film){
 listenToTraffic(b,o)
 adjustDetail(b.s);scoutTick(b,o,clock)}
paintFrame()
}
window.warm=n=>{while(state.frame<n*2)step(inputAt(time));follow(state,located(state))}
window.frameAt=n=>{if(state.frame/2+2<n)for(let i=state.frame/2+1;i<n;i++)window.warm(i);
if(n<state.frame/2){init();lastTime=-1}
while(state.frame<n*2)step(inputAt(time));
draw();return {t:time,s:state.s,p:rider.root.position.toArray(),tris:totals.triangles,calls:totals.calls}
}
window.events=()=>fxEvents;window.summary=()=>({...state,flight:!!state.flight})


const starts=[0,5.1,13.1,22.94,33.28,46.6,54.72,63,71.5,83.1].map(t=>t*SPD),names=['First Light','The Fracture','Mirror Array','Divided Sea','Standing Wave','Eclipse Garden','The Bell','Fast Orbit','Slipway','Helios']
// A pause photo is a fresh render of the frozen scene. Never change the
// pose, draw the HTML controls into the shot or advance the game clock.
function photoSize(){
 const aspect=camera.aspect,gl=renderer.getContext()
 const side=min(low?1920:3840,renderer.capabilities.maxTextureSize,
  gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),...gl.getParameter(gl.MAX_VIEWPORT_DIMS))
 const w=min(side,side*aspect,sqrt((low?2073600:8294400)*aspect))
 return [max(1,Math.round(w)),max(1,Math.round(w/aspect))]
}
function photoFrame(){
 const c=renderer.domElement,oldWidth=c.width,oldHeight=c.height,samples=rt?.samples
 const [w,h]=photoSize()
 try{
  if(!low)rt.samples=min(4,renderer.capabilities.maxSamples)
  renderer.setSize(w,h,false)
  paintFrame()
  if(recovering||renderer.getContext().isContextLost()||c.width!==w||c.height!==h)throw Error('Graphics buffer unavailable')
  // toBlob snapshots the pixels at call time. Put the live buffers back
  // immediately so the PNG encoder never holds up a subsequent Resume.
  return new Promise((resolve,reject)=>c.toBlob(blob=>{
   if(blob?.size)resolve(blob)
   else reject(Error('PNG encoding unavailable'))
  },'image/png'))
 }finally{
  if(!low)rt.samples=samples
  if(!renderer.getContext().isContextLost()){
   renderer.setSize(oldWidth,oldHeight,false)
   paintFrame()
  }
 }
}
function controls(){
 let saved='ride',tPrev=0,acc=0,drag=null,carve=null,axis=0,zone=0,pressR=0,lockHold=false,goTime=0,frames=0,pace=0;
 const fingers=new Map()
 const controller=createController(),touchHeld=new Set()
 let usingPad=false,padBits=0,throttle=0,pressure=0,viewStick=false,backAt=0,padFocus=null,away=false
 let stoppedAt=-1,viewMoved=false
 function parked(){
  return mode==='ride'&&state.v<.36&&time-state.pivot>1.31&&!state.flight
 }
 function home(hard=false){
  orbitView.held=false;orbitView.aim=orbitView.zoom=0
  aimX=0
  if(hard){
   freeLook=orbitView.amount=orbitView.tilt=orbitView.range=0
   stoppedAt=-1;drag=null
  }
 }
 function easeOrbit(dt){
  let rest=parked()
  if(!rest){
   stoppedAt=-1
   if(orbitView.held||drag?.[5]){
    if(drag?.[5])drag=null
    home()
   }
  }else if(stoppedAt<0)stoppedAt=time
  let pull=orbitView.held?1:min(orbitView.amount,.89*S(.01,1.27,abs(freeLook)))
  orbitView.amount=mix(orbitView.amount,pull,1-exp(-dt*(pull?4.7:5.1)))
  if(orbitView.amount<.0001)orbitView.amount=0
  orbitView.tilt=mix(orbitView.tilt,orbitView.aim,1-exp(-dt*6))
  orbitView.range=mix(orbitView.range,orbitView.zoom,1-exp(-dt*6))
  if(orbitView.held||orbitView.amount||abs(freeLook)>2.57){
   // Follow the shortest arc back when resuming from the far side.
   let delta=atan2(sin(aimX-freeLook),cos(aimX-freeLook))
   // Cross a wall-side orbit more slowly where the ice edge makes the
   // camera pass above the helmet and the horizon swings round faster.
   let side=sin(freeLook+state.heading+state.look*.77)
   let wall=(1-S(2.5,5.45,rail(state.s).w-state.x*Math.sign(side)))*S(.18,.84,abs(side))
   let rate=(orbitView.held?3.18:3.12)*(1-.49*wall)
   freeLook+=rate*Math.tanh(delta*(orbitView.held?6.8:5.4)/rate)*dt
   if(!orbitView.held)freeLook=atan2(sin(freeLook),cos(freeLook))
   if(!orbitView.held&&abs(freeLook)<.00001)freeLook=0
  }else freeLook=mix(freeLook,aimX,1-exp(-dt*6))
 }
 const opt=$('#opts'),hud=$('#ui'),hint=$('#msg'),screen=$('#touch'),go=$('#go'),status=$('#guide')
 const capture=$('#capture'),photoLabel=$('#capture span')
 let takingPhoto=false,photoReset
 capture.onclick=async()=>{
  if(mode!=='pause'||takingPhoto||recovering)return
  clearTimeout(photoReset)
  takingPhoto=true;photoLabel.textContent='Saving…'
  const filename='Cronus - '+names[zone]+' - '+time.toFixed(2)+'s.png'
  try{
   const blob=await photoFrame()
   const link=document.createElement('a'),url=URL.createObjectURL(blob)
   link.href=url;link.download=filename;link.hidden=true
   document.body.append(link);link.click();link.remove()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
   photoLabel.textContent='Photo ready'
  }catch(error){
   console.warn('Photo unavailable',error)
   photoLabel.textContent='Try again'
  }finally{
   takingPhoto=false
   photoReset=setTimeout(()=>{photoLabel.textContent='Save photo'},2300)
  }
 }
 const listen=$('#listen')
 listen.onclick=()=>{if(audio?.blocked&&!muted)audio.play(time);listen.blur()}
 const help=$('#help'),keyList=[...help.children]
 const buttonList=[['L','Carve'],['RT','Push'],['R','Look around'],['LT','Brake'],['A','Jump'],['X','Boost jump'],['LB RB','Spin'],['Y','Signal'],['L3','Turn around'],['R3','Camera'],['VIEW','Retry'],['MENU','Pause']].map(([key,label])=>{
  let span=document.createElement('span'),b=document.createElement('b')
  b.textContent=key;span.append(b,label);return span
 })
 function padSelect(button){
  padFocus?.classList.remove('padFocus')
  padFocus=button
  padFocus?.classList.add('padFocus')
 }
 function device(pad){
  if(usingPad===pad)return
  usingPad=pad
  if(pad)document.activeElement?.blur()
  padSelect(pad&&(mode==='menu'||mode==='pause')?go:null)
  help.replaceChildren(...(pad?buttonList:keyList))
  if(mode==='menu'||mode==='pause')guide()
 }
 // Use the physical positions so the same navigation works after rotation,
 // when the chapter option spans two columns, and with disabled FX options.
 function navigate(dir,from){
  let items=[...hud.querySelectorAll('button:enabled')].filter(el=>el.offsetWidth)
  let current=items.includes(from)?from:go,box=current.getBoundingClientRect()
  let across=dir===14||dir===15,sign=dir===12||dir===14?-1:1
  let best=Infinity,choice=current
  for(let button of items){
   if(button===current)continue
   let b=button.getBoundingClientRect(),dx=b.left-box.left+(b.width-box.width)/2,dy=b.top-box.top+(b.height-box.height)/2
   if(across&&abs(dy)>12||!across&&abs(dy)<12)continue
   let distance=(across?dx:dy)*sign
   let cost=(distance<0?100000:0)+distance*(across?1:12)+(across?0:abs(dx))
   if(cost<best){best=cost;choice=button}
  }
  if(usingPad)padSelect(choice)
  else choice.focus({preventScroll:true})
 }
 function guide(){
  const paused=mode==='pause',spectating=paused&&saved==='watch'
  status.textContent=usingPad?(spectating?'A to select   ·   B to resume   ·   Take over to skate':'A to select   ·   LB / RB to change starting point'):
   spectating?'Resume the film or take control of the skater.':
   touch?(paused?'Hold + for bigger jumps. Drag on the right to look around.':'Swipe on the left to steer. Tap Spin to jump and turn.'):
   paused?'Resume here or choose another starting point.':'Tap Q or E with Space to spin. Hold Shift to boost.'
 }
 function sync(){
 let visible=mode==='menu'||mode==='pause'
 if(visible||muted)listen.hidden=true
 hud.style.visibility=visible?'visible':'hidden'
 screen.style.visibility=touch&&mode==='ride'?'visible':'hidden'
 const paused=mode==='pause',spectating=paused&&saved==='watch'
 hud.classList.toggle('paused',paused)
 if(paused&&!recovering)capture.title='Save a clean '+photoSize().join(' × ')+' PNG'
 $('#watch span').textContent=spectating?'Take over':'Watch 1:30'
 $('#go span').textContent=paused?'Resume':'Ride'
 $('#title').textContent=mode==='pause'?'PAUSED':'CRONUS'
 $('#roll').textContent='Roll · '+(lowRoll?'reduced':'normal')
 $('#quality').textContent='Detail · '+(low?'light':'high')
 $('#steer').textContent='Steering · '+(steer===1?'normal':steer<1?'gentle':'sharp')
 $('#cruise').textContent=cruise?'Explore · slow':'Explore · fast'
 $('#sound').textContent=muted?'Sound · off':'Sound · on'
 $('#place span').textContent=String(zone+1).padStart(2,'0')+'  ·  '+names[zone]
 $('#place').setAttribute('aria-label',names[zone]+'. Switch start to '+names[(zone+1)%starts.length])
 $('#light span').textContent=low?'Light FX':'High FX'
 $('#light').setAttribute('aria-label','Detail '+(low?'light. Switch to high':'high. Switch to light'))
 opt.style.display=paused?'grid':'none'
 guide()
 if(visible){hint.textContent='';audio?.stop()}
 else if(!muted){try{if(!audio)audio=makeMusic();audio?.play(time)}catch(e){muted=true;console.warn('Audio disabled',e)}}
 }
 function jumpTo(index,ride=true){
 if(audio?.active)audio.seek(starts[index]/SPD);zone=index;home(true);init(starts[zone]);state.pan=0;lastTime=-1;draw()
 if(ride)start('ride')
 else sync()
 }
 function start(k='ride'){
 releaseControls()
 // Only a new screening starts at First Light. Resuming the paused replay
 // preserves its exact spin, camera, wheel trails, traffic and audio time.
 if(k==='watch'&&!(mode==='pause'&&saved==='watch')){
  if(audio?.active)audio.seek(0);init();zone=0;lastTime=-1;sideCamera=false;home(true)
 }
 if(mode==='menu'&&k==='ride')state.pan=0;mode=k;held.clear();newKeys.clear();readyPose=false;acc=0;tPrev=performance.now();goTime=time;sync();document.activeElement?.blur()
 }
 function pause(){
 if(mode==='pause'){start(saved);return}
 if(mode==='menu')return
 zone=Math.max(0,starts.findLastIndex(v=>v<=state.s))
 saved=mode;mode='pause';releaseControls()
 if(usingPad)padSelect(go)
 sync()
 }
 function releaseControls(){
 held.clear();newKeys.clear();touchHeld.clear();analog=axis=0;drag=carve=null
 pressR=0;backAt=0;controller.guard()
 padBits=pressure=throttle=0;viewStick=false
 padSelect(null)
 if(!orbitView.held)aimX=0
 for(let {el} of fingers.values())el.classList.remove('pressed')
 fingers.clear()
 }
 function toggle(){muted=!muted;if(muted)audio?.stop();sync()}
 function activate(){
 if(mode==='menu')start()
 else if(mode==='pause')pause()
 else if(mode==='watch'){releaseControls();saved=mode;mode='ride';sync()}
 }
 go.onclick=activate;$('#watch').onclick=()=>start(mode==='pause'&&saved==='watch'?'ride':'watch');$('#sound').onclick=toggle;
 function chapter(delta){
  if(mode==='pause')saved='ride'
  jumpTo(M(zone+delta,starts.length),false)
 }
 $('#place').onclick=()=>chapter(1)
 if(!graded){
  for(let button of [$('#light'),$('#quality')]){
   button.disabled=true;button.title='This browser supports Light FX.'
  }
 }
 $('#light').onclick=$('#quality').onclick=()=>{
  if(!graded)return
  low=!low
  const shadow=sunlight.shadow
  shadow.map?.dispose();shadow.map=null;shadow.mapSize.setScalar(low?1024:2048)
  // Give the high-resolution buffers back when switching to Light FX.
  if(low&&rt)rt.dispose()
  size();sync();draw()
  if(!low&&!mirrorCore.visible){
   mirrorCore.visible=true;paintFrame();mirrorCore.visible=false;paintFrame()
  }
 }
 $('#again').onclick=()=>jumpTo(0);$('#steer').onclick=()=>{steer=steer===1?.67:steer<1?1.26:1;sync()}
 $('#roll').onclick=()=>{lowRoll=!lowRoll;sync()};$('#cruise').onclick=()=>{cruise=!cruise;sync()}
 function down(k,source=held){
 if(k==='KeyM'){toggle();return}
 if(k==='KeyP'||k==='Escape'){pause();return}
 if(k==='Enter'){activate();return}
 if(k==='KeyC'){cruise=!cruise;sync();return}
 if(k==='KeyV'){
  if(parked()){
   if(orbitView.held)home()
   else{orbitView.held=true;aimX=(state.x>0?1:-1)*state.dir*2.47-state.look*.77;orbitView.aim=-.107}
   return
  }
  sideCamera=!sideCamera;return
 }
 if(k==='KeyR'){pressR=performance.now();lockHold=false;return}
 if(/^Digit[0-9]$/.test(k)){jumpTo((+k.slice(-1)+9)%10);return}
 if(mode==='pause')return
 if(mode==='menu'||mode==='watch'){activate();}
 if(!source.has(k))newKeys.add(k);source.add(k)
 }
 function up(k){
 if(k==='KeyR'&&pressR){if(!lockHold)jumpTo(starts.findLastIndex(v=>v<=state.s));pressR=0}
 held.delete(k)
 }
 const keys=/^(Arrow.*|Space|Key[WASDQERPMCVFX]|Enter|ShiftLeft|ShiftRight|Escape|Digit[0-9])$/
 addEventListener('pointerdown',()=>device(false),true)
 addEventListener('keydown',e=>{
 if(recovering)return
 device(false)
 if(audio?.blocked&&!muted&&!e.repeat&&e.code!=='KeyM')audio.play(time)
 if(!keys.test(e.code)||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.target.tagName==='BUTTON'&&(e.code==='Enter'||e.code==='Space'))return
 if((mode==='menu'||mode==='pause')&&e.code.startsWith('Arrow')&&(mode==='pause'||hud.contains(e.target))){
  e.preventDefault()
  if(!e.repeat)navigate({ArrowUp:12,ArrowDown:13,ArrowLeft:14,ArrowRight:15}[e.code],e.target)
  return
 }
 e.preventDefault();if(!e.repeat)down(e.code)})
 addEventListener('keyup',e=>up(e.code))
 function leave(){
  away=true;pressR=backAt=0
  if(mode==='ride'||mode==='watch')pause()
  controller.guard(true)
 }
 addEventListener('blur',leave)
 pauseForGPU=()=>{
  if(mode==='watch'||mode==='ride')pause()
  pressR=backAt=0;controller.guard(true)
 }
 addEventListener('focus',()=>{away=false})
 addEventListener('visibilitychange',()=>{if(document.hidden)leave();else away=!document.hasFocus()})
 let canvas=renderer.domElement;
 canvas.oncontextmenu=e=>e.preventDefault()
 // Finish a tap before exposing the menu, otherwise mobile browsers can
 // deliver the very same tap to the Resume button just revealed below it.
 canvas.onclick=()=>{if(mode==='menu')activate();else if(mode==='watch')pause()}
 canvas.onpointerdown=e=>{
 if(mode!=='ride')return
 canvas.setPointerCapture(e.pointerId)
 if(e.button===2){down('MouseBoost');return}
 if(e.pointerType!=='mouse'&&e.clientX<innerWidth*.5&&!parked())carve=[e.pointerId,e.clientX]
 else{
  drag=[e.pointerId,e.clientX,e.clientY,freeLook,orbitView.tilt,parked()]
  viewMoved=false
 }
 }
 canvas.addEventListener('wheel',e=>{
  if(!parked())return
  e.preventDefault()
  orbitView.held=true
  orbitView.zoom=lim(orbitView.zoom+lim(e.deltaY*(e.deltaMode?.059:.0026),-.55,.55),-.61,2.6)
 },{passive:false})
 // Keep each thumb's capture separate. Looking around must not leave the
 // rider steering after releasing the other thumb.
 function thumbMove(e){
 if(e.pointerId===carve?.[0]){
  let dx=e.clientX-carve[1]
  axis=Math.sign(dx)*lim((abs(dx)-4)/lim(innerWidth*.142,47,78))
 }
 if(e.pointerId===drag?.[0]){
  if(drag[5]){
   let dx=drag[1]-e.clientX,dy=e.clientY-drag[2]
   if(Math.hypot(dx,dy)>4)viewMoved=true
   if(viewMoved){
    orbitView.held=true
    aimX=drag[3]+dx*lim(6.32/innerWidth,.0046,.018)
    orbitView.aim=lim(drag[4]+dy*lim(1.98/innerHeight,.002,.006),-.23,.88)
   }
   return
  }
  let gain=e.pointerType==='mouse'?.006:lim(5.5/innerWidth,.006,.014)
  aimX=lim((drag[1]-e.clientX)*gain,-2.56,2.56)
 }}
 function thumbEnd(e){
 if(e.pointerId===carve?.[0]){axis=0;carve=null}
 if(e.pointerId===drag?.[0]){
  if(drag[5]&&!viewMoved&&e.type==='pointerup')home()
  if(!orbitView.held)aimX=0
  drag=null
 }
 }
 canvas.onpointermove=thumbMove
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(e.button===2||e.pointerType==='mouse')up('MouseBoost');thumbEnd(e)}
 for(let el of document.querySelectorAll('[data-key]')){
 el.onpointerdown=e=>{
  e.preventDefault()
  if(mode!=='ride')return
  el.setPointerCapture(e.pointerId)
  let k=el.dataset.key
  if(k==='KeyE'){
   // A thumb can launch and wind up in one movement, even on flat ice.
   // Steer on the other side of the screen to choose turn direction.
   if(axis<-.13||held.has('KeyA')||touchHeld.has('KeyA'))k='KeyQ'
   newKeys.add('Space')
  }
  if(k==='KeyW')k='TouchPush'
  if(!carve&&(k==='TouchPush'||k==='KeyS'))carve=[e.pointerId,e.clientX]
  fingers.set(e.pointerId,{el,k})
  el.classList.add('pressed')
  down(k,touchHeld)
 }
 el.onpointermove=thumbMove
 el.onpointercancel=el.onlostpointercapture=el.onpointerup=e=>{
  thumbEnd(e)
  let entry=fingers.get(e.pointerId);if(!entry)return
  fingers.delete(e.pointerId)
  let other=[...fingers.values()]
  if(!other.some(f=>f.k===entry.k))touchHeld.delete(entry.k)
  if(!other.some(f=>f.el===el))el.classList.remove('pressed')
 }
 }
 function pad(dt,now){
  padBits=pressure=throttle=0;analog=axis
  if(away||document.hidden)return
  let g=controller.read()
  if(!g)return
  if(g.lost){
   backAt=0
   if(usingPad&&mode==='ride')pause()
   device(false);return
  }
  const {held:bits,taps,direction}=g
  if(taps||direction||g.steer||g.push||g.brake||g.look||g.pitch)device(true)
  if(mode==='menu'||mode==='pause'){
   if(taps&Pad.Menu||mode==='pause'&&taps&Pad.B){activate();return}
   if(taps&Pad.A){(padFocus||go).click();return}
   if(taps&(Pad.LB|Pad.RB)){chapter(taps&Pad.LB?-1:1);return}
   if(direction)navigate(31-Math.clz32(direction),padFocus)
   return
  }
  if(taps&Pad.Menu){pause();return}
  if(mode==='watch'){
   if(taps&Pad.A)activate()
   return
  }
  if(taps&Pad.View)backAt=now
  if(backAt){
   if(now-backAt>600){jumpTo(0);return}
   if(!(bits&Pad.View)){jumpTo(starts.findLastIndex(v=>v<=state.s));return}
  }
  if(taps&Pad.R3)down('KeyV')
  if(taps&Pad.L3)newKeys.add('KeyX')
  if(taps&Pad.Y)newKeys.add('KeyF')
  if(taps&Pad.A)newKeys.add('Space')
  if(taps&Pad.LB)newKeys.add('KeyQ')
  if(taps&Pad.RB)newKeys.add('KeyE')
  padBits=bits
  pressure=bits&(Pad.B|Pad.Down)?1:g.brake
  throttle=bits&Pad.Up?1:g.push
  if(abs(g.steer)>abs(analog))analog=g.steer
  if(!drag){
   if(parked()&&(g.look||g.pitch)){
    orbitView.held=true
    aimX-=g.look*2.15*dt
    orbitView.aim=lim(orbitView.aim+g.pitch*dt,-.23,.88)
   }else if(!orbitView.held&&(g.look||viewStick))aimX=-g.look*2.19
   viewStick=!!g.look
  }
 }
 function run(now){
 if(recovering){tPrev=now;requestAnimationFrame(run);return}
 let dt=lim((now-tPrev)/1000,0,.135);tPrev=now;pad(dt,now)
 if(pressR&&now-pressR>600&&!lockHold){lockHold=true;jumpTo(0)}
 if(mode==='ride'||mode==='watch'){
 acc+=mode==='watch'&&audio&&!muted?audio.tourStep(dt,time+acc+dt):dt
 while(acc>=STEP){
 if(acc<2*STEP)rememberPose()
 let key=(...keys)=>keys.some(k=>held.has(k)||touchHeld.has(k)),tap=k=>newKeys.has(k)
 step(mode==='watch'?inputAt(time):{
  lean:steer*(analog+Number(key('KeyD','ArrowRight')||!!(padBits&Pad.Right))-Number(key('KeyA','ArrowLeft')||!!(padBits&Pad.Left))),
  fast:key('ArrowUp','KeyW','TouchPush')?1:throttle,stop:key('ArrowDown','KeyS')?1:pressure,
  jump:tap('Space'),boost:key('ShiftLeft','ShiftRight','TouchPush','MouseBoost')||!!(padBits&Pad.X),
  turn:Number(key('KeyE')||tap('KeyE')||!!(padBits&Pad.RB))-Number(key('KeyQ')||tap('KeyQ')||!!(padBits&Pad.LB)),
  action:tap('KeyF'),reverse:tap('KeyX')})
 newKeys.clear();acc-=STEP
 }
 if(state.s>=L){
  if(mode==='ride'&&audio?.active)audio.seek(0)
  zone=0;init(0,mode==='ride'?state:null);home(true);acc=0
 }
 easeOrbit(dt)
 drawLive(lim(acc/STEP));if(audio?.audible&&!muted)audio.update(state)
 const needsGesture=audio?.blocked&&!muted
 if(listen.hidden===needsGesture)listen.hidden=!needsGesture
 if(mode==='ride'){
 let s=state.s/SPD;let note=state.pivotQueued?'TURNING AT NEXT LANDING':state.v<.36&&time-state.pivot>1.37?(touch?'＋   TO MOVE':'W    /    PUSH OFF'):s>56.5&&s<58.26&&!touch?'F    /    RING THE BELL':s>=23&&s<25?'CARVE LEFT OR RIGHT':cruise&&time-goTime<2?(touch?'EXPLORING':'EXPLORING   /   C FOR SPEED'):''
 if(stoppedAt>=0){
  let age=time-stoppedAt
  note=orbitView.held||time<state.signal||age>5.7?'':
   age>2.65?(touch?'DRAG TO LOOK   /   + TO MOVE':'DRAG TO LOOK   /   W TO PUSH OFF'):
   abs(s-58.4)<2.4?(touch?'TAP RING BELL':'F    /    RING THE BELL'):
   touch?'TAP SIGNAL TO CALL THE DRONE':'V   /   CLOSE VIEW     F   /   CALL DRONE'
  if(note&&usingPad)note=age>2.65?'R   /   LOOK     RT   /   PUSH OFF':
   abs(s-58.4)<2.4?'Y   /   RING THE BELL':'R3   /   CLOSE VIEW     Y   /   SIGNAL'
 }else if(usingPad){
  if(s>56.5&&s<58.26)note='Y   /   RING THE BELL'
  else if(note.includes('EXPLORING'))note='EXPLORING'
 }
 if(touch){let signal=document.getElementById('signal'),bell=abs(s-58.4)<2.4,label=bell?'Ring bell':'Signal';if(signal.textContent!==label){signal.textContent=label;signal.setAttribute('aria-label',bell?'Ring the bell':'Call survey drone')}signal.classList.toggle('lit',bell||state.signal>time)}
 if(hint.textContent!==note)hint.textContent=note
 }else hint.textContent=''
 frames++;pace+=dt
 }
 requestAnimationFrame(run)
 }
 function standby(){if(!recovering&&(mode==='menu'||mode==='pause'))draw()}
 addEventListener('resize',standby)
 window.stats=()=>({mode,time,displayTime,frames,pace,...totals,music:!!audio?.active,low,cruise,steer,zone,lowRoll,orbit:orbitView.held,usingPad,recovering})
 let st=['start','fracture','mirror','split','wave','garden','bell','orbit','slipway','helios'].indexOf(q.get('start'))
 if(q.has('explore'))cruise=true
 if(st>0)jumpTo(st,false)
 sync();requestAnimationFrame(run)
}
// Prepare the score and voices alongside the textures. Browsers can take
// several frames to open the audio device. Keep it silent until a gesture.
if(!film){
 try{audio=makeMusic();audio?.stop()}catch(e){console.warn('Audio preloading unavailable',e)}
}
getStock().then(async()=>{
await loadStep('Carving the ice',2)
space();buildPath()
await loadStep('Assembling the fleet',3)
details();slipway();makeDust();if(!film)scout();flush();staticBatches()
await loadStep('Lighting the course',4)
// Compile the wave, wheel spray and the bell's lit surfaces before the
// player can move. A narrow portrait lens first sees the bell shader at
// 52.13 s. Reset the route, trails and camera after these offscreen frames.
if(!film){
 init(35.58*SPD);draw()
 init(52.36*SPD)
 for(let i=0;i<20;i++)step({lean:.75})
 draw()
}
init();draw();if(!film&&!low){mirrorCore.visible=true;paintFrame();mirrorCore.visible=false;paintFrame()}
$('#load').hidden=true;window.ready=true;if(!film)controls()
}).catch(e=>{console.error(e.stack);window.bootError(e.message)})
