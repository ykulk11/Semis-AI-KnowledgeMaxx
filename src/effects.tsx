import {useEffect,useRef,useState} from 'react'
import {ScanLine,Sparkles,Volume2,VolumeX,Check,Keyboard} from 'lucide-react'
import {colors} from './assets'
import type {Track} from './types'
import {useGame} from './state'
import {rankOf,score,xpOf,lookup,getTrack} from './engine'
import {districtDefs,districtOf} from './districts'
import {Dialog} from './shared'
import {go} from './nav'
import './effects.css'
import {playCue,connectCues,useSfx,playStreak,playDistrictComplete,playCelebration,playDistrictMotif,toggleSfx} from './sfx'

const mint='#d7a2ff',gold='#ffc25f',ice='#fff4fa'
const systemMotion=window.matchMedia('(prefers-reduced-motion: reduce)')
function preference(k:string){
 try{return localStorage.getItem('sq-'+k)==='1'}catch{return false}
}
function persist(k:string,v:boolean){
 try{localStorage.setItem('sq-'+k,v?'1':'0')}catch{/* Session preferences still apply. */}
}
export function EffectsMenu(){
 const [open,show]=useState(false)
 const [quiet,reduce]=useState(systemMotion.matches)
 const [motion,motionSet]=useState(!preference('still'))
 const [sound,soundSet]=useSfx()
 const [crt,setCrt]=useState(!preference('clean-display'))
 useEffect(()=>{document.documentElement.classList.toggle('crt',crt)},[crt])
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
 useEffect(connectCues,[])
 useEffect(()=>{if(open)playCue('open')},[open])
 return <div className="effects-menu" ref={ref}>
 <button className={'icon fx-button'+(active?' mint':'')} title="Effects & sound" aria-expanded={open} aria-label="Effects and sound" onClick={()=>show(!open)}><Sparkles size={19}/></button>
 {open&&<div className="panel fx-settings"><h3>Effects & sound</h3>
 <button role="switch" aria-checked={active} disabled={quiet} onClick={()=>{motionSet(!motion);persist('still',motion)}}><Sparkles size={17}/>Pixel motion<span>{active&&<Check size={12}/>}</span></button>
 <button role="switch" aria-checked={sound} onClick={()=>{soundSet(!sound)}}>{sound?<Volume2 size={17}/>:<VolumeX size={17}/>}Arcade sounds<span>{sound&&<Check size={12}/>}</span></button>
 <button role="switch" aria-checked={crt} onClick={()=>{setCrt(!crt);persist('clean-display',crt)}}><ScanLine size={17}/>CRT scanlines<span>{crt&&<Check size={12}/>}</span></button>
 <button onClick={()=>{show(false);window.dispatchEvent(new Event('sq-help'))}}><Keyboard size={17}/>Keyboard shortcuts<span className="fx-key">?</span></button>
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
  if(pixels.length>460)pixels.shift()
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
  const card=target.closest<HTMLElement>('.shelf a[data-track],.rank-stop,.arena-tile,.arena-rank,.rail-pass,.scene,.reader-hero,.district,.hud,.daily,.primary,.rank-item,.answer,.stage,.experiment,.mini button,.btn,.wire-trigger,.lesson-row,.cycle button,.effects-menu button,.sq-hotspot,.sq-sign,.sq-billboard,.transit-stop')
  if(hot!==card){clear();hot=card}
  const x=e.clientX,y=e.clientY
  const color=((card?.dataset.track||card?.dataset.district)&&colors[(card.dataset.track||card.dataset.district) as Track])||(card?.matches('.daily,.daily-hud')?gold:mint)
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
  const item=el.closest<HTMLElement>('[data-track],[data-district]')
  const district=el.closest('.district')
  burst(e.clientX,e.clientY,district?30:13,[(item&&colors[(item.dataset.track||item.dataset.district) as Track])||mint,ice,gold])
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
  }else if(type==='celebrate'){
   /* Easter-egg fireworks: staggered volleys across the sky, one
      shell per district color. */
   const palette=districtDefs.map(d=>d.palette.light)
   for(let shell=0;shell<9;shell++)setTimeout(()=>{
    burst(innerWidth*(.08+Math.random()*.84),innerHeight*(.14+Math.random()*.3),52,
     [palette[shell%palette.length],ice,gold],true)
   },shell*210)
  }else if(type.startsWith('district:')){
   const track=type.slice(9) as Track
   const palette=[colors[track]||gold,ice,gold]
   for(let shell=0;shell<4;shell++)setTimeout(()=>{
    burst(innerWidth*(.2+shell*.2),innerHeight*.3,58,palette,true)
   },shell*170)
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
 const poke=(e:Event)=>{
  const d=(e as CustomEvent<{x:number,y:number,track?:Track}>).detail
  burst(d.x,d.y,34,[(d.track&&colors[d.track])||mint,ice,gold],true)
 }
 window.addEventListener('sq-burst',poke)
 return()=>{
  clear();cancelAnimationFrame(raf);canvas.remove()
  window.removeEventListener('resize',resize)
  document.removeEventListener('pointermove',move)
  document.removeEventListener('pointerdown',press)
  document.removeEventListener('pointerleave',clear)
  window.removeEventListener('blur',clear)
  window.removeEventListener('sq-reward',reward)
  window.removeEventListener('sq-burst',poke)
 }
}

export function QuestFeedback(){
 const {user}=useGame()
 const s=user.session
 const prev=useRef(s)
 const prevPassed=useRef(user.passed)
 useEffect(()=>{
  const last=prev.current,wasPassed=prevPassed.current
  prev.current=s;prevPassed.current=user.passed
  if(!s||!last||s.ids!==last.ids)return

  const fire=(name:string)=>window.dispatchEvent(new CustomEvent('sq-reward',{detail:name}))
  if(s.answers.length>last.answers.length){
   if(s.answers.at(-1)===1){
    fire('answer')
    /* Streak ladder: consecutive correct answers climb in pitch. */
    let streak=0
    for(let i=s.answers.length-1;i>=0&&s.answers[i]===1;i--)streak++
    if(streak>=2)playStreak(streak);else playCue('good')
    /* Landmark complete: this answer just passed the district's
       last lesson — ring its motif and light the sky in its color. */
    const lessonId=s.ids[0]?.split('~')[0]
    const lesson=lessonId?lookup[lessonId]:undefined
    if(s.mode==='lesson'&&lesson&&!wasPassed.includes(lesson.id)&&user.passed.includes(lesson.id)){
     const track=lesson.track,total=getTrack(track).length
     if(total>0&&getTrack(track).every(l=>user.passed.includes(l.id)))
      setTimeout(()=>{fire('district:'+track);playDistrictComplete(track)},650)
    }
   }else playCue('retry')
  }else if(s.index===s.ids.length&&s.index>last.index&&(s.reward||score(s)===s.ids.length)){
   const promoted=rankOf(user)-1>Math.floor((xpOf(user)-(s.reward??0))/600)
   fire(promoted?'promotion':'pass')
   playCue(promoted?'rank':'xp')
  }
 },[s,user])
 return null
}
/* ---------- shell extras: keyboard travel, shortcut signage,
   easter eggs, toast ----------
   Existing keys stay owned by their surfaces: Cmd/Ctrl-K search
   (main.tsx), city arrows / [ ] / 1-0 / Home / End (city.tsx), quiz
   1-3 + Enter (practice.tsx), Esc closes dialogs/menus. Everything
   here is additive and guarded: never while typing, never over an
   open dialog, never with Cmd/Ctrl held. */
const jumpKeys:Record<string,Track>={f:'silicon',c:'models',l:'compute',p:'infra',b:'systems',e:'business',r:'optics',y:'packaging',d:'power',v:'robotics'}
const pageKeys=['home','learn','practice','labs','intel','profile']
const konamiWasd=['w','w','s','s','a','d','a','d','b','a']
const konamiArrows=['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a']
export function ShellExtras(){
 const [help,showHelp]=useState(false)
 const [toast,setToast]=useState<{text:string,key:number}>()
 const toastTimer=useRef<ReturnType<typeof setTimeout>>(undefined)
 const say=(text:string)=>{
  clearTimeout(toastTimer.current)
  setToast({text,key:Date.now()})
  toastTimer.current=setTimeout(()=>setToast(undefined),3600)
 }
 useEffect(()=>{
  const open=()=>showHelp(true)
  window.addEventListener('sq-help',open)
  return()=>window.removeEventListener('sq-help',open)
 },[])
 useEffect(()=>{
  let pendingG=0,wasd=0,arrows=0
  const celebrate=(why:string)=>{
   document.documentElement.classList.add('sq-celebrating')
   setTimeout(()=>document.documentElement.classList.remove('sq-celebrating'),4400)
   window.dispatchEvent(new CustomEvent('sq-reward',{detail:'celebrate'}))
   playCelebration()
   say(why)
  }
  const keys=(e:KeyboardEvent)=>{
   if(e.repeat||e.metaKey||e.ctrlKey)return
   const target=e.target as HTMLElement|null
   if(target?.closest('input,textarea,select,[contenteditable]'))return
   if(document.querySelector('dialog[open]'))return
   const key=e.key.toLowerCase()
   /* Alt+1..6: tab travel across the shell pages. */
   if(e.altKey){
    const page=pageKeys[Number(key)-1]
    if(page){e.preventDefault();go(page)}
    return
   }
   /* The old code, WASD edition (arrows too, off the city map where
      they already travel between districts). */
   wasd=key===konamiWasd[wasd]?wasd+1:key===konamiWasd[0]?1:0
   const onCity=location.hash===''||location.hash.startsWith('#home')
   arrows=onCity?0:key===konamiArrows[arrows]?arrows+1:key===konamiArrows[0]?1:0
   if(wasd===konamiWasd.length||arrows===konamiArrows.length){
    wasd=arrows=0;celebrate('Neon City celebrates you. 30 extra lives, spend them on lessons.');return
   }
   if(key==='?'){pendingG=0;e.preventDefault();showHelp(true);return}
   if(key==='escape'){pendingG=0;return}
   if(key==='m'){pendingG=0;say(toggleSfx()?'Arcade sounds on. The city hums.':'Arcade sounds off.');return}
   /* g then a district initial: jump straight to that district.
      g then g: back to the city map. */
   if(pendingG&&Date.now()-pendingG<1000){
    pendingG=0
    if(key==='g'){go('home');return}
    const track=jumpKeys[key]
    if(track){e.preventDefault();go('home/'+track)}
    return
   }
   if(key==='g')pendingG=Date.now()
  }
  /* Click eggs: tap the moon, worry the logo, knock on a district
     sign three times. */
  const taps:Record<string,number[]>={}
  const tapped=(id:string,count:number,windowMs:number)=>{
   const now=Date.now()
   taps[id]=[...(taps[id]||[]).filter(t=>now-t<windowMs),now]
   if(taps[id].length>=count){taps[id]=[];return true}
   return false
  }
  const clicks=(e:MouseEvent)=>{
   const el=e.target as Element
   if(el.closest('.sq-moon')&&tapped('moon',5,4000))
    celebrate('You woke the moon. Neon City celebrates you.')
   else if(el.closest('.logo')&&tapped('logo',7,5000))
    celebrate('Seven taps on the sign. The whole city noticed.')
   const sign=el.closest<HTMLElement>('.sq-sign')
   const track=sign?.dataset.district as Track|undefined
   if(sign&&track&&tapped('sign:'+track,3,3000)){
    playDistrictMotif(track,.05)
    sign.classList.remove('sq-sign-knocked');void sign.offsetWidth
    sign.classList.add('sq-sign-knocked')
    const r=sign.getBoundingClientRect()
    window.dispatchEvent(new CustomEvent('sq-burst',{detail:{x:r.left+r.width/2,y:r.top,track}}))
    say(districtOf(track).landmark.name+' says hello.')
   }
  }
  window.addEventListener('keydown',keys)
  document.addEventListener('click',clicks)
  return()=>{window.removeEventListener('keydown',keys);document.removeEventListener('click',clicks)}
 },[])
 return <>
 {toast&&<p key={toast.key} className="sq-toast" role="status">{toast.text}</p>}
 {help&&<Dialog title="Keyboard shortcuts" close={()=>showHelp(false)}>
  <div className="keys-sign">
   <span className="keys-kicker">Neon City transit authority</span>
   <h2>Keyboard shortcuts</h2>
   <div className="keys-cols">
    <section><h3>Travel</h3>
     <p><kbd>Alt</kbd>+<kbd>1</kbd>–<kbd>6</kbd> City · Learn · Practice · Labs · Intel · Profile</p>
     <p><kbd>g</kbd> then a district key, below</p>
     <p><kbd>g</kbd> <kbd>g</kbd> back to the city map</p>
     <p><kbd>⌘K</kbd> / <kbd>Ctrl K</kbd> search every lesson</p>
    </section>
    <section><h3>On the map &amp; in a quiz</h3>
     <p><kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> neighboring district</p>
     <p><kbd>1</kbd>–<kbd>0</kbd> jump to a district · <kbd>[</kbd> <kbd>]</kbd> cycle</p>
     <p><kbd>1</kbd>–<kbd>3</kbd> answer · <kbd>Enter</kbd> next question</p>
    </section>
    <section><h3>Shell</h3>
     <p><kbd>?</kbd> this sign · <kbd>Esc</kbd> close</p>
     <p><kbd>m</kbd> arcade sounds on / off</p>
     <p className="keys-hint">Old codes still work here. WASD edition. The moon is listening, too.</p>
    </section>
   </div>
   <h3 className="keys-districts-title">District keys — <kbd>g</kbd> then…</h3>
   <div className="keys-districts">
    {Object.entries(jumpKeys).map(([key,track])=>{const d=districtOf(track)
     return <button key={track} data-district={track} onClick={()=>{showHelp(false);go('home/'+track)}}>
      <kbd>{key}</kbd><span>{d.district}</span><small>{d.name}</small></button>})}
   </div>
  </div>
 </Dialog>}
 </>
}
export function Landscape(){
 return <div className="landscape" aria-hidden="true">
 <span className="reflection"/><span className="sunlight"/>
 <span className="birds">{[0,1,2,3,4].map(i=><i key={i} style={{left:[0,18,33,45,60][i],top:[10,15,8,0,6][i],animationDelay:-i*.37+'s'}}/>)}</span>
 {Array.from({length:26},(_,i)=><i className="mote" key={i} style={{left:((i*29+8)%96+2)+'%',top:((i*47+2)%90+6)+'%',animationDelay:-i*.71+'s',animationDuration:4+i%5+'s'}}/>)}
 </div>
}
