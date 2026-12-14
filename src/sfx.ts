import {useSyncExternalStore} from 'react'
import type {Track} from './types'

/* StackQuest sound design: everything is synthesized in WebAudio, no
   audio files. One pref rules all of it — localStorage 'sq-sound',
   '1' = on, default off (never-break, brief section 9). Nothing here
   creates an AudioContext before a user gesture: every entry point
   checks userActivation (or an existing running context) first, so
   there is no autoplay and no pre-gesture context warning. */

let ctx:AudioContext|undefined
let master:GainNode|undefined
export function audioContext(){
 if(!ctx){
  ctx=new AudioContext()
  /* Gentle glue: cues, whooshes and ambience share one master so a
     celebration volley can never clip over the deck. The deck keeps
     its own graph into ctx.destination; this chain is sfx-only. */
  const comp=ctx.createDynamicsCompressor()
  comp.threshold.value=-18;comp.ratio.value=6
  master=ctx.createGain();master.gain.value=.9
  master.connect(comp).connect(ctx.destination)
 }
 if(ctx.state==='suspended')void ctx.resume().catch(()=>{})
 return ctx
}
const gestured=()=>Boolean(ctx)||Boolean(navigator.userActivation?.hasBeenActive)

const subscribers=new Set<()=>void>()
let enabled=false
try{enabled=localStorage.getItem('sq-sound')==='1'}catch{}
const observe=(fn:()=>void)=>{subscribers.add(fn);return()=>{subscribers.delete(fn)}}
function setSfx(value:boolean){
 enabled=value
 try{localStorage.setItem('sq-sound',value?'1':'0')}catch{}
 for(const fn of subscribers)fn()
 if(value){playCue('open');startAmbience()}
 else stopAmbience()
}
export function useSfx(){return [useSyncExternalStore(observe,()=>enabled),setSfx] as const}
export const sfxEnabled=()=>enabled
export function toggleSfx(){setSfx(!enabled);return enabled}

/* ---------- district flavor ----------
   Each district has a root note, a waveform and a motif (semitone
   offsets). Hovering its pin/sign hums the motif quietly, arriving
   plays it after the travel whoosh, completing the district rings it
   up two octaves, and its ambient bed pads on the root. */
interface Flavor{root:number,wave:OscillatorType,motif:number[],bright:number}
const flavor:Record<Track,Flavor>={
 silicon:  {root:196.00,wave:'triangle',motif:[0,7,12],    bright:2400}, // Foundry Bay: forge fifths
 models:   {root:261.63,wave:'sine',    motif:[0,4,7,11],  bright:3200}, // The Cortex: dreamy maj7
 compute:  {root:329.63,wave:'square',  motif:[0,12,7],    bright:1800}, // Logic Spire: clock ticks
 infra:    {root:174.61,wave:'sawtooth',motif:[0,5,7],     bright:900},  // Server Port: low hum
 systems:  {root:293.66,wave:'triangle',motif:[0,9,12],    bright:2800}, // Bot Bazaar: chirpy sixth
 business: {root:392.00,wave:'sine',    motif:[0,4,7],     bright:4200}, // Exchange Tower: bell triad
 optics:   {root:523.25,wave:'sine',    motif:[0,12,19],   bright:6000}, // Laser Row: glass harmonics
 packaging:{root:220.00,wave:'triangle',motif:[0,7,14],    bright:2600}, // The Stackyard: stacked layers
 power:    {root:164.81,wave:'sawtooth',motif:[0,12,10],   bright:1100}, // Dynamo Yards: mains buzz
 robotics: {root:246.94,wave:'square',  motif:[0,3,10],    bright:1500}, // Servo Yards: servo steps
}
const semi=(root:number,n:number)=>root*Math.pow(2,n/12)

interface Tone{h:number,at?:number,len?:number,type?:OscillatorType,peak?:number,glide?:number,pan?:number,bright?:number}
function tone({h,at=0,len=.24,type='sine',peak=.05,glide,pan,bright=5200}:Tone){
 const c=audioContext(),start=c.currentTime+at
 const osc=c.createOscillator(),gain=c.createGain(),filter=c.createBiquadFilter()
 osc.type=type
 osc.frequency.setValueAtTime(h,start)
 if(glide)osc.frequency.exponentialRampToValueAtTime(glide,start+len*.7)
 filter.type='lowpass'
 filter.frequency.setValueAtTime(bright,start)
 filter.frequency.exponentialRampToValueAtTime(Math.max(h*1.12,bright*.3),start+len)
 gain.gain.setValueAtTime(.0001,start)
 gain.gain.exponentialRampToValueAtTime(peak,start+.008)
 gain.gain.exponentialRampToValueAtTime(.0001,start+len)
 let tail:AudioNode=gain
 if(pan!==undefined&&c.createStereoPanner){
  const p=c.createStereoPanner();p.pan.value=pan;gain.connect(p);tail=p
 }
 osc.connect(filter).connect(gain);tail.connect(master!)
 osc.start(start);osc.stop(start+len+.02)
}

let noiseBuf:AudioBuffer|undefined
function noise(){
 const c=audioContext()
 if(!noiseBuf){
  noiseBuf=c.createBuffer(1,c.sampleRate,c.sampleRate)
  const data=noiseBuf.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 const src=c.createBufferSource();src.buffer=noiseBuf;src.loop=true
 return src
}

/* ---------- classic UI cues (unchanged voices) ---------- */
const cues={
 hover:[622,932], press:[347],open:[415,622,830],good:[660,880,1108],
 retry:[392,330], xp:[523,659,784,1047], rank:[523,659,784,1047,1318,1568,2093]
}
let lastHover=-100
export function playCue(cue:keyof typeof cues){
 if(!enabled||!gestured())return
 const small=cue==='hover'||cue==='press'
 if(cue==='hover'){
  if(performance.now()-lastHover<80)return
  lastHover=performance.now()
 }
 try{
  const c=audioContext()
  if(c.state==='suspended'&&cue==='hover')return
  cues[cue].forEach((hz,i)=>{
   /* original pitch-settle: start a hair flat (press: sharp), glide home */
   tone({h:hz*(cue==='press'?1.9:.978),at:i*(small?.028:.061),len:small?.065:.232,
    type:small?'triangle':'sine',peak:small?.023:cue==='open'?.032:.062,glide:hz,bright:5200})
  })
 }catch{/* Some embedded browsers have no audio output. */}
}

/* ---------- district motif / arrival / completion ---------- */
let lastMotif=-1000
export function playDistrictMotif(track:Track,peak=.028){
 if(!enabled||!gestured())return
 if(performance.now()-lastMotif<160)return
 lastMotif=performance.now()
 try{
  const f=flavor[track]
  f.motif.forEach((n,i)=>tone({h:semi(f.root,n),at:i*.085,len:.34,type:f.wave,peak,bright:f.bright,
   glide:track==='robotics'?semi(f.root,n)*1.06:undefined}))
 }catch{}
}

/* Travel whoosh: filtered noise sweeping past, panned with the
   direction of travel, landing on the destination's motif. */
export function playTravel(dir:1|-1,track?:Track){
 if(!enabled||!gestured())return
 try{
  const c=audioContext(),start=c.currentTime,len=.46
  const src=noise(),filter=c.createBiquadFilter(),gain=c.createGain()
  filter.type='bandpass';filter.Q.value=1.1
  filter.frequency.setValueAtTime(380,start)
  filter.frequency.exponentialRampToValueAtTime(2600,start+len*.45)
  filter.frequency.exponentialRampToValueAtTime(520,start+len)
  gain.gain.setValueAtTime(.0001,start)
  gain.gain.exponentialRampToValueAtTime(.055,start+len*.4)
  gain.gain.exponentialRampToValueAtTime(.0001,start+len)
  let tail:AudioNode=gain
  if(c.createStereoPanner){
   const p=c.createStereoPanner()
   p.pan.setValueAtTime(-.55*dir,start)
   p.pan.linearRampToValueAtTime(.55*dir,start+len)
   gain.connect(p);tail=p
  }
  src.connect(filter).connect(gain);tail.connect(master!)
  src.start(start);src.stop(start+len+.02)
  if(track){
   const f=flavor[track]
   f.motif.forEach((n,i)=>tone({h:semi(f.root,n),at:.2+i*.085,len:.4,type:f.wave,peak:.034,bright:f.bright}))
  }
 }catch{}
}

/* Landmark complete: the district motif rung up two octaves with bell
   harmonics, over a soft whoosh. Fired from QuestFeedback when the
   last lesson of a district passes. */
export function playDistrictComplete(track:Track){
 if(!enabled||!gestured())return
 try{
  const f=flavor[track]
  ;[...f.motif,...f.motif.map(n=>n+12),24].forEach((n,i)=>{
   const h=semi(f.root,n)
   tone({h,at:i*.11,len:.7,type:f.wave,peak:.055,bright:f.bright*1.4})
   tone({h:h*2,at:i*.11,len:.45,type:'sine',peak:.02,bright:7000})
  })
 }catch{}
}

/* Quiz streak ladder: consecutive correct answers climb a pentatonic
   ladder from E5; every fifth rung gets a sparkle arpeggio. */
const ladder=[0,2,4,7,9,12,14,16,19,21,24,26,28,31]
export function playStreak(streak:number){
 if(!enabled||!gestured())return
 try{
  const h=semi(659.25,ladder[Math.min(streak-1,ladder.length-1)])
  tone({h,len:.3,type:'sine',peak:.06,bright:6000})
  tone({h:h*2,len:.2,type:'sine',peak:.018,bright:8000})
  if(streak>=2)tone({h:semi(659.25,ladder[Math.min(streak-2,ladder.length-1)]),at:.055,len:.24,type:'triangle',peak:.03,bright:5000})
  if(streak%5===0)[0,4,7,12].forEach((n,i)=>tone({h:semi(h,n),at:.07+i*.06,len:.4,type:'sine',peak:.035,bright:7000}))
 }catch{}
}

/* City celebration fanfare (easter eggs): every district root in
   registry order, then firework crackle. */
export function playCelebration(){
 if(!enabled||!gestured())return
 try{
  const roots=(Object.keys(flavor) as Track[]).map(t=>flavor[t].root)
  roots.forEach((h,i)=>{
   tone({h:h*2,at:i*.09,len:.55,type:'triangle',peak:.05,bright:5200})
   tone({h:h*3,at:i*.09,len:.35,type:'sine',peak:.016,bright:8000})
  })
  const c=audioContext()
  for(let pop=0;pop<7;pop++){
   const start=c.currentTime+.15+pop*.22+Math.random()*.08
   const src=noise(),filter=c.createBiquadFilter(),gain=c.createGain()
   filter.type='highpass';filter.frequency.value=3200
   gain.gain.setValueAtTime(.05,start)
   gain.gain.exponentialRampToValueAtTime(.0001,start+.16)
   src.connect(filter).connect(gain).connect(master!)
   src.start(start);src.stop(start+.2)
  }
 }catch{}
}

/* ---------- ambient district bed ----------
   A very quiet pad on the district root (two detuned oscillators
   through a slow-breathing lowpass) plus a whisper of filtered city
   noise. Crossfades when the district changes, ducks when the tab
   hides, stops dead on mute. Requested district is remembered so the
   bed can start on the first user gesture even if the route settled
   before it. */
let ambience:{gain:GainNode,nodes:AudioNode[],track:Track|null}|undefined
let wantedAmbience:Track|null=null
let ambienceWanted=false
export function setAmbience(track:Track|null){
 wantedAmbience=track;ambienceWanted=true
 if(enabled&&gestured())startAmbience()
}
function startAmbience(){
 if(!enabled||!gestured())return
 if(ambience&&ambience.track===wantedAmbience)return
 try{
  const c=audioContext(),now=c.currentTime
  if(ambience){
   const old=ambience;ambience=undefined
   old.gain.gain.cancelScheduledValues(now)
   old.gain.gain.setValueAtTime(old.gain.gain.value,now)
   old.gain.gain.linearRampToValueAtTime(0,now+1.4)
   setTimeout(()=>old.nodes.forEach(n=>{try{(n as OscillatorNode).stop?.()}catch{};n.disconnect()}),1600)
  }
  const f=wantedAmbience?flavor[wantedAmbience]:undefined
  const root=f?f.root:110
  const gain=c.createGain();gain.gain.value=0
  gain.gain.linearRampToValueAtTime(document.hidden?0:1,now+2.2)
  const filter=c.createBiquadFilter();filter.type='lowpass'
  filter.frequency.value=f?Math.min(720,f.bright*.32):420;filter.Q.value=.6
  const lfo=c.createOscillator(),lfoGain=c.createGain()
  lfo.frequency.value=.07;lfoGain.gain.value=140
  lfo.connect(lfoGain).connect(filter.frequency);lfo.start()
  const nodes:AudioNode[]=[gain,filter,lfo,lfoGain]
  const pad=(h:number,type:OscillatorType,peak:number,detune=0)=>{
   const osc=c.createOscillator(),g=c.createGain()
   osc.type=type;osc.frequency.value=h;osc.detune.value=detune
   g.gain.value=peak
   osc.connect(g).connect(filter);osc.start()
   nodes.push(osc,g)
  }
  pad(root/2,f?.wave??'triangle',.016)
  pad(root/2,'sine',.012,7)
  pad(semi(root,7)/2,'sine',.007,-5)
  const city=noise(),cityFilter=c.createBiquadFilter(),cityGain=c.createGain()
  cityFilter.type='bandpass';cityFilter.frequency.value=f?900:650;cityFilter.Q.value=.4
  cityGain.gain.value=.0035
  city.connect(cityFilter).connect(cityGain).connect(gain);city.start()
  nodes.push(city,cityFilter,cityGain)
  filter.connect(gain);gain.connect(master!)
  ambience={gain,nodes,track:wantedAmbience}
 }catch{}
}
function stopAmbience(){
 if(!ambience)return
 const old=ambience;ambience=undefined
 try{
  const now=audioContext().currentTime
  old.gain.gain.cancelScheduledValues(now)
  old.gain.gain.setValueAtTime(old.gain.gain.value,now)
  old.gain.gain.linearRampToValueAtTime(0,now+.35)
  setTimeout(()=>old.nodes.forEach(n=>{try{(n as OscillatorNode).stop?.()}catch{};n.disconnect()}),500)
 }catch{}
}
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{
 if(!ambience||!ctx)return
 const now=ctx.currentTime
 ambience.gain.gain.cancelScheduledValues(now)
 ambience.gain.gain.setValueAtTime(ambience.gain.gain.value,now)
 ambience.gain.gain.linearRampToValueAtTime(document.hidden?0:1,now+.8)
})

/* ---------- global hover / press wiring ---------- */
export function connectCues(){
 const press=(e:MouseEvent)=>{
  const el=(e.target as Element).closest('button:enabled,a')
  if(!el||el.matches('.answer,[role=switch]'))return
  /* District pins and transit stops get their own voice: if the click
     changes the route, main.tsx plays the travel whoosh + motif; a
     click on the district you're already in just hums its motif. */
  const stop=el.closest<HTMLElement>('.district,.transit-stop')
  const track=(stop?.dataset.track||stop?.dataset.district) as Track|undefined
  if(stop&&track&&flavor[track]){
   const href=el.getAttribute('href')
   if(href===location.hash||(!href&&location.hash==='#home/'+track))playDistrictMotif(track,.04)
   return
  }
  playCue('press')
 }
 const hover=(e:PointerEvent)=>{
  const pin=(e.target as Element).closest<HTMLElement>('.district,.transit-stop')
  if(!pin||(e.relatedTarget&&pin.contains(e.relatedTarget as Node)))return
  const track=(pin.dataset.track||pin.dataset.district) as Track|undefined
  if(track&&flavor[track])playDistrictMotif(track,.02)
  else playCue('hover')
 }
 /* First gesture after load: unlock the context and raise the ambient
    bed for wherever the player already is. */
 const unlock=()=>{
  if(enabled&&ambienceWanted)startAmbience()
  if(ctx&&ctx.state==='suspended')void ctx.resume().catch(()=>{})
 }
 document.addEventListener('click',press,true)
 document.addEventListener('pointerover',hover)
 document.addEventListener('pointerdown',unlock)
 document.addEventListener('keydown',unlock)
 return()=>{
  document.removeEventListener('click',press,true)
  document.removeEventListener('pointerover',hover)
  document.removeEventListener('pointerdown',unlock)
  document.removeEventListener('keydown',unlock)
 }
}
