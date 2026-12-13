import {useEffect,useRef,useState} from 'react'
import type {CSSProperties,KeyboardEvent} from 'react'
import {ArrowRight,Check,ChevronLeft,ChevronRight,ChevronsUp,Clock3,Crosshair,List,Minus,Plus,Radio,Swords,Zap} from 'lucide-react'
import {useGame} from './state'
import {art,icons,num} from './assets'
import {names,dayOf,shift,nextLesson,rankNames,rankOf,getTrack,tracks,xpOf,dueIds} from './engine'
import type {Track} from './types'
import {go} from './nav'
import './city.css'

const districts:Record<Track,{x:number,y:number,name:string,light:string}>={
 silicon:{x:21.4,y:60,name:'Foundry Bay',light:'#ff998c'},
 models:{x:43,y:30,name:'The Cortex',light:'#d8a6ff'},
 compute:{x:18.8,y:21.4,name:'Logic Spire',light:'#6ecaff'},
 infra:{x:56.6,y:59.2,name:'Server Port',light:'#ffb95e'},
 systems:{x:86.2,y:56.2,name:'Bot Bazaar',light:'#ff80da'},
 business:{x:81,y:21.3,name:'Exchange Tower',light:'#ffe078'}
}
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
 return <span className="world-clock"><Clock3 size={13}/>{num(Math.floor(s/3600))}:{num(Math.floor(s/60)%60)}:{num(s%60)}</span>
}
function Overlays(){
 const {user,today,daily}=useGame()
 const rank=rankOf(user),xp=xpOf(user),score=user.dailies[today]
 const playing=user.session?.mode==='daily'&&user.session.day===today
 return <div className="overlays">
 <a className="hud rank-hud" href="#ranks" title="Rank ladder" aria-label="View rank ladder">
 <img alt="" src={art('rank'+rank)}/>
 <span className="hud-text"><small>Rank {num(rank)} <ChevronsUp size={13}/><b>{xp}{rank<5?' / '+(rank*600):''} XP</b></small>
 <strong>{rankNames[rank-1]}</strong><span className="level-bar"><i style={{width:(rank===5?100:xp%600/6)+'%'}}/></span></span></a>
 <button className="hud daily-hud" aria-label={score===undefined?playing?'Resume challenge':'Start challenge':playing?'See results':'More practice'} onClick={score===undefined?daily:()=>go(playing?'quiz':'practice')}>
 <img alt="" src={art('crate')}/>
 <span className="hud-text"><small><span><Zap size={13} fill="currentColor"/>{score===undefined?'50 XP':'+'+score*10+' XP'}</span><DayClock/></small><strong>{score===undefined?(playing?'Resume daily':'Daily challenge'):score+' / 5 today'} <ChevronRight size={16}/></strong></span></button>
 </div>
}
function Ticker(){
 const {feed}=useGame()
 const [idx,set]=useState(0)
 const n=Math.min(12,feed.articles.length)
 const story=feed.articles[idx%n]
 useEffect(()=>{
  if(!n)return
  const timer=setInterval(()=>{if(!document.hidden&&document.documentElement.classList.contains('motion')&&!document.querySelector('.wire:hover,.wire:focus-within'))set(i=>(i+1)%n)},9000)
  return()=>clearInterval(timer)
 },[n])
 return <div className="wire"><a href="#intel" className="wire-label"><Radio size={17}/>Intel feed</a>
 {story?<a className="headline" key={story.url} href={story.url} target="_blank" rel="noreferrer"><span>{story.source}</span> {story.title}</a>:<a href="#intel" className="headline">Explore the latest industry reporting</a>}
 <div><button aria-label="Previous headline" onClick={()=>set((idx+n-1)%n)} disabled={n<2}><ChevronLeft size={16}/></button><button aria-label="Next headline" disabled={n<2} onClick={()=>set((idx+1)%n)}><ChevronRight size={16}/></button></div></div>
}
function Sky(){
 return <>
 <div className="neon-sky" style={{backgroundImage:'url('+art('city')+')'}}/>
 <div className="night-shade"/>
 <div className="airspace" aria-hidden="true">
 <i className="sun-haze"/>
 {Array.from({length:35},(_,i)=><b key={i} style={{left:(i*31.4+3)%100+'%',top:(i*53.7+2)%81+'%',animationDelay:-i*.53+'s',animationDuration:3+i%4+'s'}}/>)}
 <img className="hovercar" src={art('cruiser')} alt=""/><img className="hovercar far-car" src={art('cruiser')} alt=""/>
 <svg viewBox="0 0 1672 941" preserveAspectRatio="none">
 {['M610 532 Q662 470 853 464 T1103 419 Q1110 394 1042 392','M764 607 Q867 679 1425 766','M756 925 Q903 786 881 701 T812 629','M233 414 L229 290 L229 258','M389 565 L315 585 L269 604 L269 676'].map((d,i)=><path key={d} d={d} pathLength={100} style={{animationDelay:-(i*2.3)+'s',animationDuration:4+i%3+'s',stroke:i%2?'#ffe9fc':'#a4ffff'}}/>)}
 </svg>
 </div>
 </>
}
function MiniMap({district,onPick}:{district:Track,onPick:(t:Track)=>void}){
 return <div className="mini" aria-label="Jump to a district">
 <svg viewBox="0 0 132 58" preserveAspectRatio="none" aria-hidden="true">
 <path d="M20 16H63L109 16 112 41 72 41 20 41Z M63 16 72 41M20 41 63 16M72 41 109 16"/>
 </svg>
 {tracks.map(t=><button key={t} style={{left:(districts[t].x-2)+'%',top:districts[t].y*1.3+'%','--light':districts[t].light} as CSSProperties} onClick={()=>onPick(t)} aria-label={'Go to '+names[t]} aria-pressed={district===t}><i/></button>)}
 </div>
}
function Site({t,active,onPick}:{t:Track,active:boolean,onPick:(t:Track)=>void}){
 const {user}=useGame()
 const Icon=icons[t],ls=getTrack(t),n=ls.filter(l=>user.passed.includes(l.id)).length
 return <button className={'district d-'+t+(active?' selected':'')} style={position(t)} onClick={()=>onPick(t)} data-track={t} aria-pressed={active} aria-label={names[t]+' · '+n+' of 10 lessons passed'}>
 <span className="beacon"><i/></span>
 <span className="stem"/>
 <span className="sign"><span className="sigil"><Icon size={19}/></span><span className="sign-name">{names[t]}<span className="ticks">{ls.map((l)=><i key={l.id} className={user.passed.includes(l.id)?'lit':''}/>)}</span></span>{n===10?<Check size={16}/>:<span className="sign-count">{n}<small>/10</small></span>}</span>
 </button>
}
export function City({route}:{route?:string}){
 const {today,user}=useGame()
 const [zoom,setZoom]=useState(1)
 const viewport=useRef<HTMLDivElement>(null)
 const world=useRef<HTMLDivElement>(null)
 const axis=useRef({left:0,top:0,x:0,y:0,moving:false})
 const recommended=nextLesson(user)
 const t=tracks.includes(route as Track)?route as Track:recommended?.track??'silicon'
 const spot=districts[t],ls=getTrack(t)
 const l=ls.find(l=>l.id===user.reading&&!user.passed.includes(l.id))??ls.find(l=>!user.passed.includes(l.id))
 const due=dueIds(user,today).length
 const s=user.session
 const resume=s&&s.reward===undefined&&(s.mode!=='daily'||s.day===today)
 const current=s?.mode==='lesson'&&s.ids[0]===l?.id+'~0'&&resume
 const next=current?'quiz':l?'lesson/'+l.id:'learn/'+t
 function focusDistrict(smooth=true){
  const w=world.current,v=viewport.current
  if(!w||!v)return
  const bounds=w.getBoundingClientRect()
  const x=spot.x/100*w.clientWidth-v.clientWidth*.5
  const y=spot.y/100*bounds.height-v.clientHeight*.43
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
  else if(zoom===1&&world.current!.clientWidth<=viewport.current!.clientWidth+1)setZoom(1.45)
  else focusDistrict()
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
  const r=requestAnimationFrame(()=>focusDistrict(Boolean(route)))
  window.addEventListener('resize',f)
  return()=>{cancelAnimationFrame(r);window.removeEventListener('resize',f)}
 },[t,zoom])
 return <div className="city" style={{'--accent':spot.light,'--zoom':zoom} as CSSProperties}>
 <h1 className="sr-only">StackQuest · Explore the six learning districts of Neon City</h1>
 <div className="panorama">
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
 <Sky/>
 <div className="guide-drone" style={position(t)}><img src={art('scout')} alt=""/></div>
 {tracks.map(track=><Site t={track} key={track} active={track===t} onPick={choose}/>)}
 </div>
 </div>
 <Overlays/>
 <MiniMap district={t} onPick={choose}/>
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
 <div className="brief" key={t} aria-live="polite">
 <span className="district-name">District {num(tracks.indexOf(t)+1)} <i/> {spot.name}</span>
 <h2>{l?l.title:'District complete'}</h2>
 <p>{l?l.summary:'You passed every lesson in '+names[t]+'. Revisit them any time.'}</p>
 </div>
 <div className="objectives">
 <a className="btn secondary" href={'#learn/'+t}><List size={17}/>All lessons</a>
 <a className="btn primary" href={'#'+next}>{current?'Resume quiz':l?user.reading===l.id||user.passed.length?'Continue learning':'Start learning':'Revisit track'}<ArrowRight size={18}/></a>
 </div>
 </div></div>
 </section>
 <Ticker/>
 </div>
}
