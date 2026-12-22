// Bit positions follow the browser's standard controller layout.
export const Pad={A:1<<0,B:1<<1,X:1<<2,Y:1<<3,LB:1<<4,RB:1<<5,
 View:1<<8,Menu:1<<9,L3:1<<10,R3:1<<11,Up:1<<12,Down:1<<13,Left:1<<14,Right:1<<15}
// Sample one standard-layout controller. Values inside the stick's resting
// drift zone become zero. A soft onset gives the player a fine steering range.
function stick(x=0){
 const t=Math.max(0,Math.min(1,(Math.abs(x)-.155)/.815))
 return Math.sign(x)*t*(.48+.52*t)
}
function pressure(button){
 if(!button)return 0
 const value=button.value??(button.pressed?1:0)
 return Math.max(0,Math.min(1,(value-.075)/.87))
}
function mask(device){
 let bits=0
 for(let i=0;i<16;++i)if(device.buttons[i]?.pressed)bits|=1<<i
 return bits
}
function usable(pad){return pad&&pad.connected!==false&&(!pad.mapping||pad.mapping==='standard')}
export function createController(){
 let slot=-1,id='',last=0,axisDir=0,blocked=0,armed=true,denied=false
 // A menu confirmation must never leak across the transition into a jump.
 // Also ignore buttons held over a window switch until they are released.
 function guard(force=false){blocked=last;armed=slot<0&&!force}
 function disconnect(){slot=-1;id='';axisDir=last=blocked=0;armed=true}
 function read(){
  if(denied||!navigator.getGamepads)return null
  let devices
  try{devices=navigator.getGamepads()}
  catch{denied=true;return null} // A browser permissions policy can hide pads.
  if(!devices)return null
  if(slot<0){
   for(let i=0;i<devices.length;i++){
    let p=devices[i]
    if(!usable(p))continue
    if(mask(p)||p.axes.some(a=>Math.abs(a)>.38)||pressure(p.buttons[6])||pressure(p.buttons[7])){
     slot=i;id=p.id;break
    }
   }
   if(slot<0){armed=true;return null}
  }
  let p=devices[slot]
  if(!usable(p)||p.id!==id){
   disconnect()
   return {lost:true}
  }
  const raw=mask(p),x=p.axes[0]||0,y=p.axes[1]||0
  let brake=pressure(p.buttons[6]),push=pressure(p.buttons[7])
  // A fresh direction requires a positive deflection and a smaller release
  // threshold. The two thresholds prevent accidental skips in the menus.
  let dir=axisDir
  if(Math.max(Math.abs(x),Math.abs(y))<.32)dir=0
  else if(Math.max(Math.abs(x),Math.abs(y))>.64)
   dir=Math.abs(x)>Math.abs(y)?(x<0?14:15):(y<0?12:13)
  let direction=dir!==axisDir&&dir?1<<dir:0
  axisDir=dir
  if(!armed){
   blocked=raw;last=raw;direction=0
   if(!dir&&!brake&&!push&&!stick(p.axes[2])&&!stick(p.axes[3]))armed=true
  }
  blocked&=raw
  let held=raw&~blocked,taps=held&~last
  last=raw
  if(!armed)return null
  return {held,taps,direction:(taps&0xf000)||direction,
   steer:stick(x),look:stick(p.axes[2]),pitch:stick(p.axes[3]),brake,push}
 }
 return {read,guard}
}
