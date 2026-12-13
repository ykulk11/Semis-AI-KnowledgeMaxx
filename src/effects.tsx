import {useEffect,useRef,useState} from 'react'
import {Sparkles,Volume2,VolumeX,Check} from 'lucide-react'
import {colors} from './assets'
import type {Track} from './types'
import {useGame} from './state'
import {rankOf,score,xpOf} from './engine'
import './effects.css'

const mint='#d7a2ff',gold='#ffc25f',ice='#fff4fa'
const systemMotion=window.matchMedia('(prefers-reduced-motion: reduce)')
function preference(k:string){
 try{return localStorage.getItem('sq-'+k)==='1'}catch{return false}
}
function persist(k:string,v:boolean){
 try{localStorage.setItem('sq-'+k,v?'1':'0')}catch{/* Session preferences still apply. */}
}
let audio:AudioContext|undefined
function tones(notes:number[],level=.03){
 try{
  audio??=new AudioContext()
  if(audio.state==='suspended')void audio.resume()
  const ac=audio
  notes.forEach((n,i)=>{
   const osc=ac.createOscillator(),amp=ac.createGain()
   const t=ac.currentTime+.068*i
   osc.type='triangle'
   osc.frequency.value=n
   amp.gain.setValueAtTime(.0001,t)
   amp.gain.exponentialRampToValueAtTime(level,t+.009)
   amp.gain.exponentialRampToValueAtTime(.0001,t+.2)
   osc.connect(amp).connect(ac.destination)
   osc.start(t);osc.stop(t+.21)
  })
 }catch{/* Sound is optional when a webview has no audio support. */}
}

export function EffectsMenu(){
 const [open,show]=useState(false)
 const [quiet,reduce]=useState(systemMotion.matches)
 const [motion,motionSet]=useState(!preference('still'))
 const [sound,soundSet]=useState(preference('sound'))
 const ref=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const sync=()=>reduce(systemMotion.matches)
  const away=(e:PointerEvent)=>{if(!ref.current?.contains(e.target as Node))show(false)}
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')show(false)}
  systemMotion.addEventListener('change',sync)
  window.addEventListener('pointerdown',away)
  window.addEventListener('keydown',escape)
  return()=>{systemMotion.removeEventListener('change',sync);window.removeEventListener('pointerdown',away);window.removeEventListener('keydown',escape)}
 },[])
 const active=motion&&!quiet
 useEffect(()=>{
  document.documentElement.classList.toggle('motion',active)
  document.documentElement.classList.toggle('still',!active)
  if(!active)return
  return runPixels()
 },[active])
 useEffect(()=>{
  if(!sound)return
  function tap(e:MouseEvent){
   const target=(e.target as Element).closest('button:not(:disabled),a')
   if(target&&!target.closest('.effects-menu')&&!target.classList.contains('answer'))tones([520],.017)
  }
  document.addEventListener('click',tap,true)
  return()=>document.removeEventListener('click',tap,true)
 },[sound])
 return <div className="effects-menu" ref={ref}>
 <button className={'icon fx-button'+(active?' mint':'')} title="Effects & sound" aria-expanded={open} aria-label="Effects and sound" onClick={()=>show(!open)}><Sparkles size={19}/></button>
 {open&&<div className="panel fx-settings"><h3>Effects & sound</h3>
 <button role="switch" aria-checked={active} disabled={quiet} onClick={()=>{motionSet(!motion);persist('still',motion)}}><Sparkles size={17}/>Pixel motion<span>{active&&<Check size={12}/>}</span></button>
 <button role="switch" aria-checked={sound} onClick={()=>{persist('sound',!sound);soundSet(!sound);if(!sound)tones([523,659,784])}}>{sound?<Volume2 size={17}/>:<VolumeX size={17}/>}Arcade sounds<span>{sound&&<Check size={12}/>}</span></button>
 {quiet&&<p className="hint">Reduced motion is on in your device settings.</p>}</div>}
 </div>
}

type Pixel={x:number,y:number,vx:number,vy:number,age:number,life:number,color:string,size:number,gravity:number,star:boolean}
function runPixels(){
 const canvas=document.createElement('canvas')
 canvas.id='sparks'
 canvas.setAttribute('aria-hidden','true')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 document.body.append(canvas)
 let pixels:Pixel[]=[],raf=0,previous=0,hot:HTMLElement|null=null,lastX=0,lastY=0,lastTime=0,ratio=1
 const resize=()=>{
  ratio=Math.min(2,window.devicePixelRatio||1)
  canvas.width=innerWidth*ratio;canvas.height=innerHeight*ratio
  ctx.setTransform(ratio,0,0,ratio,0,0)
 }
 resize()
 function paint(now:number){
  const dt=Math.min(.034,(now-previous)/1000)
  previous=now
  ctx!.clearRect(0,0,canvas.width/ratio,canvas.height/ratio)
  pixels=pixels.filter(p=>{
   p.age+=dt
   if(p.age>p.life)return false
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*p.gravity
   const t=1-p.age/p.life,x=Math.round(p.x),y=Math.round(p.y),s=Math.max(1,Math.round(t*p.size))
   ctx!.fillStyle=p.color
   ctx!.globalAlpha=t*.16
   ctx!.fillRect(x-s,y-s,3*s,3*s)
   ctx!.globalAlpha=Math.min(1,t*1.55)
   ctx!.fillRect(x,y,s,s)
   if(p.star){
    ctx!.fillRect(x-s,y,3*s,s);ctx!.fillRect(x,y-s,s,3*s)
    ctx!.fillStyle=ice;ctx!.fillRect(x,y,s,s)
   }
   return true
  })
  raf=pixels.length?requestAnimationFrame(paint):0
 }
 function emit(x:number,y:number,vx:number,vy:number,life:number,color:string,size:number,gravity:number,star=false){
  if(pixels.length>170)pixels.shift()
  pixels.push({x,y,vx,vy,age:0,life,color,size,gravity,star})
  if(!raf){previous=performance.now();raf=requestAnimationFrame(paint)}
 }
 function burst(x:number,y:number,count:number,palette:string[],wide=false){
  for(let i=0;i<count;i++){
   const angle=Math.random()*Math.PI*2
   const speed=(wide?160:42)*(1+Math.random()*2)
   emit(x,y,Math.cos(angle)*speed,Math.sin(angle)*speed-(wide?160:20),wide?.7+Math.random()*.55:.28+Math.random()*.25,palette[i%palette.length],wide?4+Math.random()*4:2+Math.random()*2,wide?620:150,i%5===0)
  }
 }
 const clear=()=>{
  if(!hot)return
  hot.classList.remove('pointed')
  hot=null
 }
 const move=(e:PointerEvent)=>{
  if(e.pointerType==='touch')return
  const target=e.target as Element
  const card=target.closest<HTMLElement>('.shelf a[data-track],.rank-stop,.arena-tile,.arena-rank,.rail-pass,.scene,.reader-hero,.district,.hud,.daily,.primary,.rank-item,.answer,.stage,.experiment,.mini button,.lesson-row,.cycle button,.effects-menu button')
  if(hot!==card){clear();hot=card}
  const x=e.clientX,y=e.clientY
  const color=(card?.dataset.track&&colors[card.dataset.track as Track])||(card?.matches('.daily,.daily-hud')?gold:mint)
  if(card){
   const r=card.getBoundingClientRect(),u=(x-r.left)/r.width,v=(y-r.top)/r.height
   card.style.setProperty('--mx',(100*u).toFixed(1)+'%')
   card.style.setProperty('--my',(100*v).toFixed(1)+'%')
   card.style.setProperty('--rx',((.5-v)*5).toFixed(2)+'deg')
   card.style.setProperty('--ry',((u-.5)*5).toFixed(2)+'deg')
   if(!card.matches('.district,.mini button'))card.style.setProperty('--light',color)
   card.classList.add('pointed')
  }
  const now=performance.now(),d=Math.hypot(x-lastX,y-lastY)
  if(d<4||now-lastTime<10)return
  const continuous=now-lastTime<95&&d<190
  const steps=continuous?Math.min(10,Math.ceil(d/7)):1
  const speed=continuous?Math.min(1,d/(now-lastTime)/3):0
  const ux=(x-lastX)/d,uy=(y-lastY)/d
  if(speed>.24){
   for(const p of pixels){
    const dx=p.x-x,dy=p.y-y,distance=Math.hypot(dx,dy)
    if(distance>1&&distance<45){
     const force=(1-distance/45)*speed*32
     p.vx+=force*dx/distance
     p.vy+=force*dy/distance
    }
   }
  }
  for(let i=0;i<steps;i++){
   const dx=x-(x-lastX)*i/steps,dy=y-(y-lastY)*i/steps
   const dice=Math.random()
   const momentum=speed*(45+Math.random()*90),spread=(Math.random()-.5)*(22+95*speed)
   const tint=dice<.12?ice:dice<.26?(card?'#ffdf71':'#ff70cb'):card?color:['#ff97a4','#ff88d2','#d7a2ff','#ab9bff','#94c9ff'][Math.floor((now/95+i)%5)]
   emit(dx-1,dy+3,ux*momentum-uy*spread,uy*momentum+ux*spread-25,.24+.24*Math.random(),tint,dice<.19?3:2+2*Math.random(),80+50*speed,dice<.19)
   if(i===0&&speed>.4)emit(dx,dy,-ux*36,-uy*36,.24,ice,2,16,true)
  }
  lastX=x;lastY=y;lastTime=now
 }
 const press=(e:PointerEvent)=>{
  if(e.button!==0)return
  const el=e.target as Element
  if(el.closest('input,select,textarea'))return
  const item=el.closest<HTMLElement>('[data-track]')
  const district=el.closest('.district')
  burst(e.clientX,e.clientY,district?30:13,[(item&&colors[item.dataset.track as Track])||mint,ice,gold])
  if(district){
   const r=district.getBoundingClientRect()
   burst(r.left+r.width/2,r.top+8,18,[getComputedStyle(district).getPropertyValue('--light'),ice])
  }
 }
 const reward=(e:Event)=>{
  const type=(e as CustomEvent<string>).detail
  if(type==='answer'){
   const r=document.querySelector('.answer.right')?.getBoundingClientRect()
   if(r)burst(r.right-26,r.top+r.height/2,24,[mint,ice,'#63e1ff'])
  }else{
   const palette=[gold,mint,'#bc91ff',ice,'#72cdff','#ff8cae']
   for(const side of [.25,.75])burst(innerWidth*side,innerHeight*.38,type==='promotion'?74:46,palette,true)
  }
 }
 window.addEventListener('resize',resize)
 document.addEventListener('pointermove',move,{passive:true})
 document.addEventListener('pointerdown',press,{passive:true})
 document.addEventListener('pointerleave',clear)
 window.addEventListener('blur',clear)
 window.addEventListener('sq-reward',reward)
 return()=>{
  clear();cancelAnimationFrame(raf);canvas.remove()
  window.removeEventListener('resize',resize)
  document.removeEventListener('pointermove',move)
  document.removeEventListener('pointerdown',press)
  document.removeEventListener('pointerleave',clear)
  window.removeEventListener('blur',clear)
  window.removeEventListener('sq-reward',reward)
 }
}

export function QuestFeedback(){
 const {user}=useGame()
 const s=user.session
 const prev=useRef(s)
 useEffect(()=>{
  const last=prev.current
  prev.current=s
  if(!s||!last||s.ids!==last.ids)return
  const sound=preference('sound')
  const fire=(name:string)=>window.dispatchEvent(new CustomEvent('sq-reward',{detail:name}))
  if(s.answers.length>last.answers.length){
   if(s.answers.at(-1)===1){fire('answer');if(sound)tones([660,880,1108],.048)}
   else if(sound)tones([392,330],.03)
  }else if(s.index===s.ids.length&&s.index>last.index&&(s.reward||score(s)===s.ids.length)){
   const promoted=rankOf(user)-1>Math.floor((xpOf(user)-(s.reward??0))/600)
   fire(promoted?'promotion':'pass')
   if(sound)tones(promoted?[523,659,784,1047,1318,1568,2093]:[523,659,784,1047],.055)
  }
 },[s,user])
 return null
}
export function Landscape(){
 return <div className="landscape" aria-hidden="true">
 <span className="reflection"/><span className="sunlight"/>
 <span className="birds">{[0,1,2,3,4].map(i=><i key={i} style={{left:[0,18,33,45,60][i],top:[10,15,8,0,6][i],animationDelay:-i*.37+'s'}}/>)}</span>
 {Array.from({length:26},(_,i)=><i className="mote" key={i} style={{left:((i*29+8)%96+2)+'%',top:((i*47+2)%90+6)+'%',animationDelay:-i*.71+'s',animationDuration:4+i%5+'s'}}/>)}
 </div>
}
