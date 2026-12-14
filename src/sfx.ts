import {useSyncExternalStore} from 'react'

let ctx:AudioContext|undefined
export function audioContext(){
 ctx??=new AudioContext()
 if(ctx.state==='suspended')void ctx.resume().catch(()=>{})
 return ctx
}

const subscribers=new Set<()=>void>()
let enabled=false
try{enabled=localStorage.getItem('sq-sound')==='1'}catch{}
const observe=(fn:()=>void)=>{subscribers.add(fn);return()=>{subscribers.delete(fn)}}
function setSfx(value:boolean){
 enabled=value
 try{localStorage.setItem('sq-sound',value?'1':'0')}catch{}
 for(const fn of subscribers)fn()
 if(value)playCue('open')
}
export function useSfx(){return [useSyncExternalStore(observe,()=>enabled),setSfx] as const}

const cues={
 hover:[622,932], press:[347],open:[415,622,830],good:[660,880,1108],
 retry:[392,330], xp:[523,659,784,1047], rank:[523,659,784,1047,1318,1568,2093]
}
let lastHover=-100
export function playCue(cue:keyof typeof cues){
 if(!enabled)return
 const small=cue==='hover'||cue==='press'
 if(cue==='hover'){
  if(performance.now()-lastHover<80||!ctx&&!navigator.userActivation?.hasBeenActive)return
  lastHover=performance.now()
 }
 try{
  const c=audioContext()
  if(c.state==='suspended'&&cue==='hover')return
  cues[cue].forEach((hz,i)=>{
   const start=c.currentTime+i*(small?.028:.061),length=small?.065:.232
   const osc=c.createOscillator(),gain=c.createGain(),filter=c.createBiquadFilter()
   osc.type=small?'triangle':'sine'
   osc.frequency.setValueAtTime(hz*(cue==='press'?1.9:.978),start)
   osc.frequency.exponentialRampToValueAtTime(hz,start+length*.41)
   filter.type='lowpass'
   filter.frequency.setValueAtTime(5200,start)
   filter.frequency.exponentialRampToValueAtTime(hz*1.12,start+length)
   gain.gain.setValueAtTime(.0001,start)
   gain.gain.exponentialRampToValueAtTime(small?.023:cue==='open'?.032:.062,start+.005)
   gain.gain.exponentialRampToValueAtTime(.0001,start+length)
   osc.connect(filter).connect(gain).connect(c.destination)
   osc.start(start);osc.stop(start+length+.01)
  })
 }catch{/* Some embedded browsers have no audio output. */}
}
export function connectCues(){
 const press=(e:MouseEvent)=>{
  const el=(e.target as Element).closest('button:enabled,a')
  if(el&&!el.matches('.answer,[role=switch]'))playCue('press')
 }
 const hover=(e:PointerEvent)=>{
  const pin=(e.target as Element).closest('.district')
  if(pin&&(!e.relatedTarget||!pin.contains(e.relatedTarget as Node)))playCue('hover')
 }
 document.addEventListener('click',press,true)
 document.addEventListener('pointerover',hover)
 return()=>{document.removeEventListener('click',press,true);document.removeEventListener('pointerover',hover)}
}
