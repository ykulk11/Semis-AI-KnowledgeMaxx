import {useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import type {CSSProperties,KeyboardEvent} from 'react'
import {ArrowRight,Check,ChevronLeft,ChevronRight,ChevronsUp,Clock3,Crosshair,Flame,HardHat,List,Minus,Plus,Moon,Sun,Swords,Zap} from 'lucide-react'
import {useGame} from './state'
import {art,icons,num} from './assets'
import {names,dayOf,shift,nextLesson,rankNames,rankOf,getTrack,tracks,xpOf,dueIds,
 districtProgress,cityProgress,course,streak,XP_PER_RANK,XP_PER_DAILY,DAILY_SIZE} from './engine'
import {districtOf,districtVars} from './districts'
import {DistrictScene,Billboard,Landmark,ConstructionSite,skylineBuildings} from './scene'
import type {Track} from './types'
import {go} from './nav'
import './city.css'

import {Weather} from './weather'
import {Grid,Radar,Ticker,Telemetry} from './terminal'

/**
 * CITY HOME — the flagship living Neon City.
 *
 * Layers, back to front: the painted panorama plate + Weather canvas
 * (traffic packets, rain/sparks, steam, hovercars, parallax), a
 * progress-tinted haze glow on the selected district, the power Grid,
 * ten district sites (beacon + neon sign + a skyline of lesson towers
 * that light as lessons pass + the district landmark, or a crane while
 * the district is under construction), HUDs, the Neon City sign, radar,
 * and a street-level mission dock backed by a DistrictScene whose
 * windows, landmark and weather track the selected district, with a
 * rotating billboard carrying real content (next lesson / daily /
 * streak + review). All motion is gated on html.motion (the sq-still
 * pref + OS reduced-motion, owned by effects.tsx).
 *
 * District identity, palette, coordinates and arrow-key neighbors all
 * come from the registry (src/districts.ts); lesson counts are read
 * live, so districts with 0..15 lessons all render correctly.
 */
const position=(t:Track)=>{
 const def=districtOf(t)
 return {left:def.x+'%',top:def.y+'%','--light':def.palette.light,...districtVars(t)} as CSSProperties
}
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
 <span className="hud-text"><small>Rank {num(rank)} <ChevronsUp size={13}/><b><MeterNumber value={xp}/>{rank<5?' / '+(rank*XP_PER_RANK):''} XP</b></small>
 <strong>{rankNames[rank-1]}</strong><span className="level-bar"><i style={{width:(rank===5?100:(xp%XP_PER_RANK)/(XP_PER_RANK/100))+'%'}}/></span></span></a>
 <button className="hud daily-hud" aria-label={score===undefined?playing?'Resume challenge':'Start challenge':playing?'See results':'More practice'} onClick={score===undefined?daily:()=>go(playing?'quiz':'practice')}>
 <img alt="" src={art('crate')}/>
 <span className="hud-text"><small><span><Zap size={13} fill="currentColor"/>{score===undefined?'Up to '+(DAILY_SIZE*XP_PER_DAILY)+' XP':'+'+score*XP_PER_DAILY+' XP'}</span><DayClock/></small><strong>{score===undefined?(playing?'Resume daily':'Daily challenge'):score+' / '+DAILY_SIZE+' today'} <ChevronRight size={16}/></strong></span><span className="status-tip"><b>Resets at local midnight</b>{DAILY_SIZE} questions · {XP_PER_DAILY} XP per correct answer</span></button>
 </div>
}
/** The big rooftop sign over the panorama: how much of the city your
 * progress has lit, district by district, plus the streak. */
function CitySign(){
 const {user,today}=useGame()
 const lit=Math.round(cityProgress(user.passed)*100)
 const days=streak(user,today)
 return <div className="city-sign" role="img"
  aria-label={'Neon City. '+lit+' percent lit, '+user.passed.length+' of '+course.length+' lessons passed'+(days?', '+days+' day streak':'')}>
 <strong aria-hidden="true">NEON <em>CITY</em></strong>
 <span className="city-sign-meter" aria-hidden="true">
  {tracks.map(t=>{
   const p=districtProgress(t,user.passed)
   return <i key={t} data-district={t} className={p.empty?'is-empty':''}>
    <b style={{width:(p.fraction*100)+'%'}}/></i>
  })}
 </span>
 <span className="city-sign-sub" aria-hidden="true">
  {lit}% lit · {user.passed.length}/{course.length} lessons
  {days>0&&<><Flame size={12}/>{days}d streak</>}
 </span>
 <span className="city-sign-keys" aria-hidden="true">Arrows travel · 1–0 jump · drag to pan</span>
 </div>
}
/**
 * One district site on the panorama: beacon on the painted landmark,
 * stem, and a neon sign plate carrying the place name, the track, a
 * skyline of lesson towers (one per lesson, lit when passed, beacon
 * on the next one) and the district landmark rising behind the sign.
 * Empty districts show a crane, hazard stripes and scaffold towers.
 * Bottom-row districts flip their sign above the beacon so it never
 * slides under the mission dock.
 */
function Site({t,active,onPick,peek,dismiss}:{t:Track,active:boolean,onPick:(t:Track)=>void,peek:(el:HTMLElement,t:Track,tap:boolean)=>void,dismiss:()=>void}){
 const {user}=useGame()
 const def=districtOf(t),Icon=icons[t],ls=getTrack(t)
 const prog=districtProgress(t,user.passed)
 const nextIdx=ls.findIndex(l=>!user.passed.includes(l.id))
 const scaffold=useMemo(()=>skylineBuildings(t,'near',7),[t])
 const label=def.district+', '+names[t]+', '+(prog.empty
  ?'under construction, opening soon'
  :prog.complete?'complete, all '+prog.total+' lessons passed'
  :prog.passed+' of '+prog.total+' lessons passed')
 return <button className={'district d-'+t+(active?' selected':'')+(prog.empty?' is-empty':'')+(prog.complete?' is-complete':'')+(def.y>=70?' is-flipped':'')}
 style={position(t)} onClick={e=>{onPick(t);peek(e.currentTarget,t,true)}}
 onPointerEnter={e=>{if(e.pointerType!=='touch')peek(e.currentTarget,t,false)}}
 onPointerLeave={e=>{if(e.pointerType!=='touch')dismiss()}}
 onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))peek(e.currentTarget,t,false)}} onBlur={dismiss}
 data-track={t} data-district={t} aria-pressed={active} aria-label={label}>
 <span className="beacon"><i/></span>
 <span className="stem"/>
 <span className="sign">
  <span className="pin-landmark" aria-hidden="true">
   {prog.empty
    ?<ConstructionSite track={t}/>
    :<Landmark track={t} progress={prog.fraction}/>}
  </span>
  <span className="sign-top">
   <span className="sigil"><Icon size={19}/></span>
   <span className="sign-name"><small>{names[t]}</small>{def.district}</span>
   {prog.empty
    ?<span className="sign-count is-soon"><HardHat size={14}/>Soon</span>
    :prog.complete
     ?<span className="sign-count is-done"><Check size={16}/></span>
     :<span className="sign-count">{prog.passed}<small>/{prog.total}</small></span>}
  </span>
  <span className="cluster" aria-hidden="true">
   {prog.empty
    ?scaffold.map((b,i)=><i key={i} className="tower scaffold" style={{height:Math.max(7,Math.round(b.height*.26))+'px'}}/>)
    :ls.map((l,i)=><i key={l.id}
      className={'tower'+(user.passed.includes(l.id)?' lit':'')+(i===nextIdx?' is-next':'')}
      style={{height:(9+l.rank*3)+'px'}}/>)}
  </span>
 </span>
 </button>
}
/**
 * Street billboard in the mission dock. Rotates real content — next
 * lesson, daily state, streak + due review — every few seconds while
 * motion is on; pauses on hover/focus and stops auto-rotating once
 * the player picks a panel by hand.
 */
function CityBillboard({mission}:{mission:Track}){
 const {user,today}=useGame()
 const [panel,setPanel]=useState(0)
 const [held,setHeld]=useState(false)
 const [locked,setLocked]=useState(false)
 const recommended=nextLesson(user)
 const score=user.dailies[today]
 const playing=user.session?.mode==='daily'&&user.session.day===today
 const days=streak(user,today),due=dueIds(user,today).length
 const panels=[
  recommended
   ?{title:'Next up · '+districtOf(recommended.track).district,href:'#lesson/'+recommended.id,
     head:recommended.title,body:recommended.summary}
   :{title:'Neon City',href:'#ranks',head:'Every district is lit',
     body:'You passed every lesson in the city. The rank ladder keeps the receipts.'},
  {title:'Daily challenge',href:playing?'#quiz':'#practice',
   head:score===undefined?(playing?'Daily in progress':'Today’s daily is waiting'):score+' / '+DAILY_SIZE+' today',
   body:score===undefined?DAILY_SIZE+' questions across the districts, '+XP_PER_DAILY+' XP per correct answer. Resets at local midnight.'
    :'Banked +'+(score*XP_PER_DAILY)+' XP. A fresh draw lands at local midnight.'},
  {title:'Streak & review',href:due?'#practice':'#profile',
   head:days>0?days+'-day streak':'Start a streak today',
   body:due?due+(due===1?' question is':' questions are')+' due for spaced review. Clear them to keep the lights on.'
    :'Nothing due for review. Pass a lesson to keep the city lit.'},
 ]
 useEffect(()=>{
  const timer=setInterval(()=>{
   if(held||locked||document.hidden||!document.documentElement.classList.contains('motion'))return
   setPanel(p=>(p+1)%panels.length)
  },6500)
  return()=>clearInterval(timer)
 },[held,locked,panels.length])
 // When the recommended lesson is in this district, the dock brief
 // already leads with it; rotate the billboard from the daily instead.
 const ordered=recommended&&recommended.track===mission?[...panels.slice(1),panels[0]]:panels
 const current=ordered[panel%ordered.length]
 return <div className="city-billboard"
  onPointerEnter={()=>setHeld(true)} onPointerLeave={()=>setHeld(false)}
  onFocus={()=>setHeld(true)} onBlur={()=>setHeld(false)}>
 <Billboard track={mission} title={current.title} href={current.href}>
  <strong>{current.head}</strong><span>{current.body}</span>
 </Billboard>
 <div className="billboard-dots" role="group" aria-label="Billboard panels">
  {ordered.map((p,i)=><button key={p.title} aria-label={'Show billboard: '+p.title}
   aria-current={i===panel||undefined} className={i===panel?'on':''}
   onClick={()=>{setPanel(i);setLocked(true)}}/>)}
 </div>
 </div>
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
 const def=districtOf(mission),ls=getTrack(mission)
 const prog=districtProgress(mission,user.passed)
 function flyTo(track:Track){
  const camera=world.current!,view=viewport.current!
  if(!document.documentElement.classList.contains('motion'))return
  const {x,y}=districtOf(track)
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
 const next=current?'quiz':l?'lesson/'+l.id:prog.empty&&recommended?'lesson/'+recommended.id:'learn/'+mission
 function focusDistrict(smooth=true){
  const w=world.current,v=viewport.current
  if(!w||!v)return
  const bounds=w.getBoundingClientRect()
  const x=districtOf(t).x/100*w.clientWidth-v.clientWidth*.5
  const y=districtOf(t).y/100*bounds.height-v.clientHeight*.43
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
 function travel(dir:number){choose(tracks[(tracks.indexOf(t)+dir+tracks.length)%tracks.length])}
 function focusPin(id:Track){
  world.current?.querySelector<HTMLButtonElement>('[data-track="'+id+'"]')?.focus({preventScroll:true})
 }
 function keys(e:KeyboardEvent){
  if(e.altKey||e.ctrlKey||e.metaKey)return
  const arrows=['ArrowLeft','ArrowRight','ArrowDown','ArrowUp']
  const idx=arrows.indexOf(e.key)
  if(idx>=0){
   /* Neighbors come from the registry: [left,right,down/up]. */
   const near=districtOf(t).neighbors
   const id=near[Math.min(near.length-1,idx)]
   e.preventDefault();choose(id);focusPin(id);return
  }
  if(e.key==='['||e.key===']'){
   e.preventDefault()
   const id=tracks[(tracks.indexOf(t)+(e.key===']'?1:-1)+tracks.length)%tracks.length]
   choose(id);focusPin(id);return
  }
  if(e.key==='Home'||e.key==='End'){
   e.preventDefault()
   const id=e.key==='Home'?tracks[0]:tracks[tracks.length-1]
   choose(id);focusPin(id);return
  }
  if(/^[0-9]$/.test(e.key)){
   const id=tracks[e.key==='0'?9:Number(e.key)-1]
   if(id){e.preventDefault();choose(id);focusPin(id)}
  }
 }
 useEffect(()=>{
  const f=()=>focusDistrict(false)
  const r=requestAnimationFrame(()=>{focusDistrict(!instant.current&&Boolean(route));instant.current=false})
  window.addEventListener('resize',f)
  return()=>{cancelAnimationFrame(r);window.removeEventListener('resize',f)}
 },[t,zoom])
 const glow={left:districtOf(t).x+'%',top:districtOf(t).y+'%',
  '--light':districtOf(t).palette.light,
  opacity:(.32+cityProgress(user.passed)*.5).toFixed(2)} as CSSProperties
 return <div className={'city'+(night?' moonlit':'')} data-district={mission}
 style={{'--accent':def.palette.light,'--zoom':zoom,...districtVars(mission)} as CSSProperties}>
 <h1 className="sr-only">StackQuest · Explore the {tracks.length} learning districts of Neon City, {course.length} lessons. Use the district buttons, arrow keys, or number keys 1 to 0 to travel.</h1>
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
 <div className="parallax-pins">
 <div className="district-glow" aria-hidden="true" style={glow}/>
 <Grid from={t} preview={preview?.track}/>
 <div className="guide-drone" style={position(t)} aria-hidden="true"><img src={art('scout')} alt=""/></div>
 {tracks.map(track=><Site t={track} key={track} active={track===t} onPick={choose} peek={peek} dismiss={dismiss}/>)}
 </div>
 </div>
 </div>
 <div className="city-fog" aria-hidden="true"/>
 <Overlays/>
 <CitySign/>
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
 <DistrictScene track={mission} variant="backdrop" sky={night?'night':'sunset'}
  weather="district" parallax={false}/>
 <img className="runner" src={art('runner')} alt=""/>
 <div className="mission-controls">
 <div className="mission-inner">
 <div className="cycle"><button title="Previous district" aria-label="Previous district" onClick={()=>travel(-1)}><ChevronLeft/></button><button title="Next district" aria-label="Next district" onClick={()=>travel(1)}><ChevronRight/></button></div>
 <div className="brief" key={mission} aria-live="polite">
 <span className="district-name">District {num(tracks.indexOf(mission)+1)} <i/> {def.district} · {names[mission]}
  <span className="brief-count">{prog.empty?'Opening soon':prog.passed+'/'+prog.total+' lit'}</span></span>
 <h2>{l?l.title:prog.empty?def.district+' is under construction':'District complete'}</h2>
 <p>{l?l.summary:prog.empty
   ?def.tagline+' Cranes are up over '+def.landmark.name+' — lessons land here soon.'
   :'You passed every lesson in '+names[mission]+' and '+def.landmark.name+' is fully lit. Revisit them any time.'}</p>
 {ls.length>0&&<div className="route-stops" role="group" aria-label={names[mission]+' lessons'}>
  {ls.map((lesson,i)=>{
   const done=user.passed.includes(lesson.id)
   return <a key={lesson.id} href={'#lesson/'+lesson.id}
    className={'route-stop'+(done?' lit':'')+(lesson.id===l?.id?' is-next':'')}
    style={{height:(10+lesson.rank*3)+'px'}}
    title={'Lesson '+(i+1)+': '+lesson.title+(done?' (passed)':'')}
    aria-label={'Lesson '+(i+1)+': '+lesson.title+(done?', passed':lesson.id===l?.id?', up next':'')}>
    <i/></a>
  })}
 </div>}
 </div>
 <CityBillboard mission={mission}/>
 <div className="objectives">
 <a className="btn secondary" href={'#learn/'+mission}><List size={17}/>All lessons</a>
 <a className="btn primary" href={'#'+next}>{current?'Resume quiz'
  :l?(user.reading===l.id||user.passed.length?'Continue learning':'Start learning')
  :prog.empty?(recommended?'Next lesson elsewhere':'Browse districts')
  :'Revisit track'}<ArrowRight size={18}/></a>
 </div>
 </div></div>
 </section>
 <Ticker/>
 </div>
}
