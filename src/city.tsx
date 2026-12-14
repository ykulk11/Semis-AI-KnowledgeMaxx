import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react'
import type {CSSProperties,KeyboardEvent} from 'react'
import {ArrowRight,Check,ChevronLeft,ChevronRight,ChevronsUp,Clock3,Crosshair,List,Minus,Plus,Moon,Sun,Swords,Zap} from 'lucide-react'
import {useGame} from './state'
import {art,icons,num} from './assets'
import {names,dayOf,shift,nextLesson,rankNames,rankOf,getTrack,tracks,xpOf,dueIds} from './engine'
import type {Track} from './types'
import {go} from './nav'
import './city.css'

import {Weather} from './weather'
import {Grid,Radar,Ticker,Telemetry,districts} from './terminal'
const cycle=tracks
const neighbors:Record<Track,Track[]> = {
 compute:['business','models','silicon'], models:['compute','business','infra'],business:['models','compute','systems'],
 silicon:['systems','infra','compute'],infra:['silicon','systems','models'],systems:['infra','silicon','business']
}
const position=(t:Track)=>({left:districts[t].x+'%',top:districts[t].y+'%','--light':districts[t].light}) as CSSProperties
function DayClock(){
 const [now,set]=useState(new Date())
 useEffect(()=>{const timer=setInterval(()=>set(new Date()),1000);return()=>clearInterval(timer)},[])
 const s=Math.ceil((new Date(shift(dayOf(now))+'T00:00:00').getTime()-now.getTime())/1000)
 return <span className="world-clock"><Clock3 size={13}/><span>Resets in </span>{num(Math.floor(s/3600))}:{num(Math.floor(s/60)%60)}:{num(s%60)}</span>
}
function MeterNumber({value}:{value:number}){
 const el=useRef<HTMLSpanElement>(null)
 useEffect(()=>{
  const n=el.current!,start=performance.now()
  let frame=0
  if(!value||!document.documentElement.classList.contains('motion'))return
  function tick(now:number){
   const t=Math.min(1,(now-start)/520)
   n.textContent=String(Math.round(value*(1-(1-t)**3)))
   if(t<1)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return()=>cancelAnimationFrame(frame)
 },[value])
 return <span ref={el}>{value}</span>
}
function Overlays(){
 const {user,today,daily}=useGame()
 const rank=rankOf(user),xp=xpOf(user),score=user.dailies[today]
 const playing=user.session?.mode==='daily'&&user.session.day===today
 return <div className="overlays">
 <a className="hud rank-hud" href="#ranks" title="Rank ladder" aria-label="View rank ladder">
 <img alt="" src={art('rank'+rank)}/>
 <span className="hud-text"><small>Rank {num(rank)} <ChevronsUp size={13}/><b><MeterNumber value={xp}/>{rank<5?' / '+(rank*600):''} XP</b></small>
 <strong>{rankNames[rank-1]}</strong><span className="level-bar"><i style={{width:(rank===5?100:xp%600/6)+'%'}}/></span></span></a>
 <button className="hud daily-hud" aria-label={score===undefined?playing?'Resume challenge':'Start challenge':playing?'See results':'More practice'} onClick={score===undefined?daily:()=>go(playing?'quiz':'practice')}>
 <img alt="" src={art('crate')}/>
 <span className="hud-text"><small><span><Zap size={13} fill="currentColor"/>{score===undefined?'Up to 50 XP':'+'+score*10+' XP'}</span><DayClock/></small><strong>{score===undefined?(playing?'Resume daily':'Daily challenge'):score+' / 5 today'} <ChevronRight size={16}/></strong></span><span className="status-tip"><b>Resets at local midnight</b>5 questions · 10 XP per correct answer</span></button>
 </div>
}
function Site({t,active,onPick,peek,dismiss}:{t:Track,active:boolean,onPick:(t:Track)=>void,peek:(el:HTMLElement,t:Track,tap:boolean)=>void,dismiss:()=>void}){
 const {user}=useGame()
 const Icon=icons[t],ls=getTrack(t),n=ls.filter(l=>user.passed.includes(l.id)).length
 return <button className={'district d-'+t+(active?' selected':'')} style={position(t)} onClick={e=>{onPick(t);peek(e.currentTarget,t,true)}}
 onPointerEnter={e=>{if(e.pointerType!=='touch')peek(e.currentTarget,t,false)}}
 onPointerLeave={e=>{if(e.pointerType!=='touch')dismiss()}}
 onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))peek(e.currentTarget,t,false)}} onBlur={dismiss}
 data-track={t} aria-pressed={active} aria-label={names[t]+' · '+n+' of 10 lessons passed'}>
 <span className="beacon"><i/></span>
 <span className="stem"/>
 <span className="sign"><span className="sigil"><Icon size={19}/></span><span className="sign-name">{names[t]}<span className="ticks">{ls.map((l)=><i key={l.id} className={user.passed.includes(l.id)?'lit':''}/>)}</span></span>{n===10?<Check size={16}/>:<span className="sign-count">{n}<small>/10</small></span>}</span>
 </button>
}
export function City({route}:{route?:string}){
 const {today,user}=useGame()
 const [zoom,setZoom]=useState(1)
 const [night,setNight]=useState(()=>{try{return localStorage.getItem('sq-sky')!=='sunset'}catch{return true}})
 const [preview,show]=useState<{track:Track,anchor:HTMLElement}>()
 const latest=useRef(0),instant=useRef(false)
 const dismiss=useCallback(()=>{clearTimeout(latest.current);show(undefined)},[])
 useEffect(()=>()=>clearTimeout(latest.current),[])
 function peek(anchor:HTMLElement,track:Track,tap:boolean){
  clearTimeout(latest.current)
  show({anchor,track})
  if(tap)latest.current=window.setTimeout(dismiss,3200)
 }
 function jump(id:Track){
  dismiss()
  instant.current=true
  if(id!==t)go('home/'+id)
  else{focusDistrict(false);instant.current=false}
 }
 function sky(){
  try{localStorage.setItem('sq-sky',night?'sunset':'midnight')}catch{}
  setNight(!night)
 }
 const viewport=useRef<HTMLDivElement>(null)
 const world=useRef<HTMLDivElement>(null)
 const axis=useRef({left:0,top:0,x:0,y:0,moving:false})
 const recommended=nextLesson(user)
 const t=tracks.includes(route as Track)?route as Track:recommended?.track??'silicon'
 const [mission,setMission]=useState(t)
 const spot=districts[mission],ls=getTrack(mission)
 function flyTo(track:Track){
  const camera=world.current!,view=viewport.current!
  if(!document.documentElement.classList.contains('motion'))return
  const {x,y}=districts[track]
  const dx=camera.clientWidth>=view.clientWidth*1.1?0:(50-x)*.00095*view.clientWidth
  const dy=(45-y)*.00092*view.clientHeight
  camera.animate([{transform:'scale(1)'},{transform:'translate3d('+dx+'px,'+dy+'px,0) scale(1.074)',offset:.54},{transform:'scale(1)'}],{duration:400,easing:'cubic-bezier(.26,.54,.26,1)'})
 }
 useLayoutEffect(()=>{
  if(!instant.current&&document.documentElement.classList.contains('motion')&&mission!==t){
   flyTo(t)
   const timer=window.setTimeout(()=>setMission(t),145)
   return()=>clearTimeout(timer)
  }
  setMission(t)
 },[t])
 const l=ls.find(l=>l.id===user.reading&&!user.passed.includes(l.id))??ls.find(l=>!user.passed.includes(l.id))
 const due=dueIds(user,today).length
 const s=user.session
 const resume=s&&s.reward===undefined&&(s.mode!=='daily'||s.day===today)
 const current=s?.mode==='lesson'&&s.ids[0]===l?.id+'~0'&&resume
 const next=current?'quiz':l?'lesson/'+l.id:'learn/'+mission
 function focusDistrict(smooth=true){
  const w=world.current,v=viewport.current
  if(!w||!v)return
  const bounds=w.getBoundingClientRect()
  const x=districts[t].x/100*w.clientWidth-v.clientWidth*.5
  const y=districts[t].y/100*bounds.height-v.clientHeight*.43
  v.scrollTo({left:x,top:y,behavior:smooth&&document.documentElement.classList.contains('motion')?'smooth':'instant'})
 }
 useEffect(()=>{
  const v=viewport.current,w=world.current
  if(!v||!w)return
  const ob=new IntersectionObserver(entries=>{
   for(const entry of entries)entry.target.classList.toggle('off-edge',entry.intersectionRatio<.92)
  },{root:v,threshold:[.92]})
  w.querySelectorAll('.district').forEach(node=>ob.observe(node))
  return()=>ob.disconnect()
 },[])
 function choose(id:Track){
  if(id!==t)go('home/'+id)
  else{flyTo(id);focusDistrict()}
 }
 function travel(dir:number){choose(cycle[(cycle.indexOf(t)+dir+6)%6])}
 function keys(e:KeyboardEvent){
  if(e.altKey||e.ctrlKey||e.metaKey)return
  const idx=['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].indexOf(e.key)
  if(idx<0)return
  e.preventDefault()
  const id=neighbors[t][Math.min(2,idx)]
  choose(id)
  world.current?.querySelector<HTMLButtonElement>('[data-track="'+id+'"]')?.focus({preventScroll:true})
 }
 useEffect(()=>{
  const f=()=>focusDistrict(false)
  const r=requestAnimationFrame(()=>{focusDistrict(!instant.current&&Boolean(route));instant.current=false})
  window.addEventListener('resize',f)
  return()=>{cancelAnimationFrame(r);window.removeEventListener('resize',f)}
 },[t,zoom])
 return <div className={'city'+(night?' moonlit':'')} style={{'--accent':spot.light,'--zoom':zoom} as CSSProperties}>
 <h1 className="sr-only">StackQuest · Explore the six learning districts of Neon City</h1>
 <div className="panorama" onPointerDown={e=>{if(!(e.target as Element).closest('.district'))dismiss()}}>
 <div ref={viewport} className={'city-scroll'+(zoom>1?' zoomed':'')} onKeyDown={keys}
 onPointerDown={e=>{
  if((e.target as Element).closest('button')||e.pointerType==='touch'||e.button!==0)return
  const v=e.currentTarget
  v.setPointerCapture(e.pointerId)
  axis.current={left:v.scrollLeft,top:v.scrollTop,x:e.clientX,y:e.clientY,moving:true}
 }}
 onPointerMove={e=>{
  const a=axis.current,v=e.currentTarget
  if(!a.moving||!v.hasPointerCapture(e.pointerId)||e.pointerType==='touch')return
  v.scrollLeft=a.left-e.clientX+a.x;v.scrollTop=a.top-e.clientY+a.y
 }}
 onLostPointerCapture={()=>{axis.current.moving=false}}>
 <div className="world" ref={world}>
 <Weather night={night}/>
 <div className="parallax-pins"><Grid from={t} preview={preview?.track}/>
 <div className="guide-drone" style={position(t)}><img src={art('scout')} alt=""/></div>
 {tracks.map(track=><Site t={track} key={track} active={track===t} onPick={choose} peek={peek} dismiss={dismiss}/>)}
 </div>
 </div>
 </div>
 <Overlays/>
 <Radar active={t} viewport={viewport} world={world} jump={jump}/>
 {preview&&<Telemetry {...preview} viewport={viewport} close={dismiss}/>}
 <button className="sky-toggle" aria-label={night?'Switch to sunset':'Switch to midnight rain'} title={night?'Switch to sunset':'Switch to midnight rain'} onClick={sky}>{night?<Sun size={18}/>:<Moon size={18}/>}<span>{night?'Sunset':'Midnight'}</span></button>
 <div className="map-zoom">
 <button aria-label="Zoom in" disabled={zoom>=1.9} onClick={()=>setZoom(+(zoom+.45).toFixed(2))}><Plus size={18}/></button>
 <button aria-label="Center district" onClick={()=>{setZoom(1);focusDistrict()}}><Crosshair size={17}/></button>
 <button aria-label="Zoom out" disabled={zoom<=1} onClick={()=>setZoom(+(zoom-.45).toFixed(2))}><Minus size={18}/></button></div>
 {(resume||due>0)&&<a className="city-resume" href={resume?'#quiz':'#practice'}><Swords size={15}/>{resume?'Resume quiz · '+(s.index+1)+' / '+s.ids.length:due+' due for review'} <ArrowRight size={15}/></a>}
 </div>
 <section className="mission" aria-label="District mission">
 <img className="runner" src={art('runner')} alt=""/>
 <div className="mission-controls">
 <div className="mission-inner">
 <div className="cycle"><button title="Previous district" aria-label="Previous district" onClick={()=>travel(-1)}><ChevronLeft/></button><button title="Next district" aria-label="Next district" onClick={()=>travel(1)}><ChevronRight/></button></div>
 <div className="brief" key={mission} aria-live="polite">
 <span className="district-name">District {num(tracks.indexOf(mission)+1)} <i/> {spot.name}</span>
 <h2>{l?l.title:'District complete'}</h2>
 <p>{l?l.summary:'You passed every lesson in '+names[mission]+'. Revisit them any time.'}</p>
 </div>
 <div className="objectives">
 <a className="btn secondary" href={'#learn/'+mission}><List size={17}/>All lessons</a>
 <a className="btn primary" href={'#'+next}>{current?'Resume quiz':l?user.reading===l.id||user.passed.length?'Continue learning':'Start learning':'Revisit track'}<ArrowRight size={18}/></a>
 </div>
 </div></div>
 </section>
 <Ticker/>
 </div>
}
