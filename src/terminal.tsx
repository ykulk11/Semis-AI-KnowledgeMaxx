import {useEffect,useRef,useState} from 'react'
import type {RefObject,CSSProperties} from 'react'
import {ArrowRight,ArrowUpRight,Radio,X,ChevronUp,Pause,Play,Scan,Check} from 'lucide-react'
import {useGame} from './state'
import {names,tracks,getTrack,districtProgress} from './engine'
import {num,icons} from './assets'
import {playCue} from './sfx'
import type {Track} from './types'
import {districtDefs,districtOf,isTrack} from './districts'
/** Compat shape for city.tsx; identity itself lives in districts.ts. */
export const districts=Object.fromEntries(districtDefs.map(d=>[d.id,
 {x:d.x,y:d.y,name:d.district,light:d.palette.light}])) as Record<Track,{x:number,y:number,name:string,light:string}>

/**
 * TERMINAL — the control tower over Neon City.
 * Radar is the dispatch scope (sweep + progress-lit district blips),
 * Telemetry is the hanging departure board for the previewed district,
 * Ticker is the intel transit ribbon, Grid is the power/transit network
 * strung between district landmarks. All identity/coords come from the
 * district registry; navigation stays on the jump() prop (#home/<track>).
 */

/** Transit/power lines between districts, shared by Grid and the Radar scope. */
const routes:[Track,Track][]=[
 ['compute','silicon'],['silicon','infra'],['compute','models'],['models','business'],['business','systems'],['models','infra'],['infra','systems'],['models','systems'],['infra','business'],
 ['optics','infra'],['optics','business'],['optics','packaging'],['packaging','silicon'],['packaging','infra'],
 ['power','silicon'],['power','packaging'],['robotics','systems'],['robotics','infra'],['robotics','business']
]
const lightOf=(t:Track|undefined)=>t&&districts[t]?districts[t].light:'#c6a2ff'

export function Ticker(){
 const {feed}=useGame()
 const [open,setOpen]=useState(false)
 const [still,hold]=useState(false)
 const panel=useRef<HTMLDialogElement>(null)
 const stories=feed.articles.filter(s=>typeof s.url==='string'&&s.url.startsWith('https://')).slice(0,12)
 useEffect(()=>{
  if(!open)return
  const dialog=panel.current!
  dialog.showModal();playCue('open')
  return()=>dialog.close()
 },[open])
 return <div className={'wire feed-wire'+(still||open?' stopped':'')}>
  <button className="wire-trigger" aria-label={'Open intel feed'+(stories.length?', '+stories.length+' headlines':'')} aria-expanded={open} onClick={()=>setOpen(true)}>
   <span className="wire-label"><span className="wire-stop" aria-hidden="true"><Radio size={14}/></span>Intel line</span>
   <span className="ticker-window" aria-hidden="true">
   {stories.length?<span className="news-tape" style={{animationDuration:Math.max(30,stories.reduce((n,s)=>n+s.title.length,0)*.125)+'s'}}>
   {[0,1].map(i=><span className="tape" key={i}>{stories.map(s=><span key={s.url} style={{'--light':lightOf(s.track)} as CSSProperties}><i className="tape-stop"/><b>{s.source}</b>{s.title}</span>)}</span>)}
   </span>:<span className="tape-empty">Open the publisher feed</span>}
   </span><ChevronUp size={17} className="wire-chevron"/>
  </button>
  <button className="ticker-pause" onClick={()=>hold(!still)} aria-label={still?'Play ticker':'Pause ticker'}>{still?<Play size={15}/>:<Pause size={15}/>}</button>
  {open&&<dialog className="intel-drawer" ref={panel} aria-label="Intel feed" onCancel={()=>setOpen(false)} onClick={e=>{if(e.target===e.currentTarget)setOpen(false)}}>
   <section><div className="row"><h2><Radio/> Intel departures</h2>
    <a href="#intel" onClick={()=>setOpen(false)}>All headlines <ArrowRight size={15}/></a>
    <button onClick={()=>setOpen(false)} aria-label="Close feed"><X size={21}/></button>
   </div>
   <div className="dispatch-head" aria-hidden="true"><span>Time</span><span>Publisher</span><span>Line</span><span>Headline</span></div>
   {!stories.length&&<p className="dispatch-empty">No headlines available. Open Intel to check for updates.</p>}
   {stories.map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="dispatch" style={{'--light':lightOf(s.track)} as CSSProperties}>
    <time>{new Date(s.date).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</time>
    <span className="dispatch-source">{s.source}</span>
    <span className="dispatch-line"><i/>{isTrack(s.track)?districtOf(s.track).short:'City'}</span>
    <strong>{s.title}</strong><ArrowUpRight size={16}/></a>)}
   </section>
  </dialog>}
 </div>
}

type Box=RefObject<HTMLDivElement|null>
type Pick=(t:Track)=>void
export function Radar({active,viewport,world,jump}:{active:Track,viewport:Box,world:Box,jump:Pick}){
 const {user}=useGame()
 const root=useRef<HTMLDivElement>(null),rect=useRef<HTMLSpanElement>(null)
 const drag=useRef<{x:number,y:number,moved:boolean}|undefined>(undefined)
 const suppress=useRef(0)
 const [hover,setHover]=useState<Track|undefined>(undefined)
 const shown=hover??active
 const shownProgress=districtProgress(shown,user.passed)
 useEffect(()=>{
  const w=world.current!,v=viewport.current!,box=rect.current!
  function update(){
   const x=v.scrollLeft/w.offsetWidth,y=v.scrollTop/w.offsetHeight
   box.style.transform='translate3d('+x*100+'%,'+y*100+'%,0) scale('+Math.min(1,v.clientWidth/w.offsetWidth)+','+Math.min(1,v.clientHeight/w.offsetHeight)+')'
  }
  const resize=new ResizeObserver(update)
  resize.observe(v);resize.observe(w)
  update();v.addEventListener('scroll',update,{passive:true})
  return()=>{v.removeEventListener('scroll',update);resize.disconnect()}
 },[viewport,world])
 function position(x:number,y:number,final=false){
  const bounds=root.current!.getBoundingClientRect()
  const a=(x-bounds.left)/bounds.width,b=(y-bounds.top)/bounds.height
  const v=viewport.current!,w=world.current!
  if(final){
   const distance=(t:Track)=>Math.hypot(a*100-districts[t].x,(b*100-districts[t].y)*.68)
   jump(tracks.reduce((best,t)=>distance(t)<distance(best)?t:best))
  }else v.scrollTo({left:a*w.offsetWidth-v.clientWidth/2,top:b*w.offsetHeight-v.clientHeight/2,behavior:'instant'})
 }
 function cycleFocus(e:React.KeyboardEvent){
  const dir=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0
  if(!dir)return
  const nodes=Array.from(root.current!.querySelectorAll<HTMLButtonElement>('.radar-node'))
  const at=nodes.indexOf(document.activeElement as HTMLButtonElement)
  if(at<0)return
  e.preventDefault()
  nodes[(at+dir+nodes.length)%nodes.length].focus()
 }
 return <div ref={root} className="mini radar" role="group"
  aria-label="District radar. Drag to travel, or tab to a district and press Enter."
  onKeyDown={cycleFocus}
  onPointerDown={e=>{
   if(e.button!==0||!e.isPrimary)return
   e.currentTarget.setPointerCapture(e.pointerId)
   drag.current={x:e.clientX,y:e.clientY,moved:false}
  }}
  onPointerMove={e=>{
   const d=drag.current
   if(!d||!e.currentTarget.hasPointerCapture(e.pointerId))return
   if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>4)d.moved=true
   if(d.moved)position(e.clientX,e.clientY)
  }}
  onPointerCancel={()=>drag.current=undefined}
  onPointerUp={e=>{
   if(!e.isPrimary)return
   const d=drag.current
   if(d?.moved)suppress.current=Date.now()
   else if(d&&!(e.target as Element).closest('.radar-node'))position(e.clientX,e.clientY,true)
   drag.current=undefined
  }}>
  <span className="radar-head" aria-hidden="true"><i className="radar-live"/>Dispatch<i className="radar-head-rule"/>10 districts</span>
  <svg className="radar-scope" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
   {[16,30,44].map(r=><ellipse key={r} className="radar-ring" cx="50" cy="52" rx={r} ry={r*.72}/>)}
   <path className="radar-axis" d="M50 2V102M0 52H100"/>
   {routes.map(([a,b])=><line key={a+b} className={'radar-route'+(a===active||b===active?' near':'')+(a===shown||b===shown?' lit':'')}
    x1={districts[a].x} y1={districts[a].y} x2={districts[b].x} y2={districts[b].y}/>)}
  </svg>
  <span className="radar-sweep" aria-hidden="true"/>
  <span className="camera-box" ref={rect}/>
  {tracks.map(t=>{
   const p=districtProgress(t,user.passed),d=districts[t]
   // Blip flare is timed to the sweep: delay = bearing from scope centre.
   const bearing=((Math.atan2(d.x-50,-(d.y-52))*180/Math.PI)+360)%360
   return <button key={t} data-district={t}
    className={'radar-node'+(p.empty?' empty':p.complete?' complete':p.passed?' lit':' dark')}
    style={{left:d.x+'%',top:d.y+'%','--light':d.light,'--p':p.fraction,'--ping':(bearing/360*7)+'s'} as CSSProperties}
    aria-label={'Go to '+d.name+', '+names[t]+(p.empty?', under construction':', '+p.passed+' of '+p.total+' lessons passed')}
    title={d.name+' · '+names[t]} aria-pressed={active===t}
    onPointerEnter={e=>{if(e.pointerType!=='touch')setHover(t)}}
    onPointerLeave={()=>setHover(h=>h===t?undefined:h)}
    onFocus={()=>setHover(t)} onBlur={()=>setHover(h=>h===t?undefined:h)}
    onClick={()=>{if(Date.now()-suppress.current>250)jump(t)}}><i/></button>
  })}
  <span className="radar-readout" aria-hidden="true" style={{'--light':districts[shown].light} as CSSProperties}>
   <b>{num(tracks.indexOf(shown)+1)}</b>
   <span className="radar-readout-name">{districts[shown].name}</span>
   <span className="radar-readout-stat">{shownProgress.empty?'SOON':shownProgress.passed+'/'+shownProgress.total+' · '+Math.round(shownProgress.fraction*100)+'%'}</span>
  </span>
 </div>
}
export function Grid({from,preview}:{from:Track,preview?:Track}){
 const t=preview??from
 return <svg aria-hidden="true" className={'power-grid'+(preview?' powered':'')} preserveAspectRatio="none" viewBox="0 0 1000 600">
 <defs>{routes.map(([a,b])=><linearGradient key={a+b} id={'grid-'+a+'-'+b} gradientUnits="userSpaceOnUse"
   x1={districts[a].x*10} y1={districts[a].y*6} x2={districts[b].x*10} y2={districts[b].y*6}>
   <stop offset="0" stopColor={districts[a].light}/><stop offset="1" stopColor={districts[b].light}/>
  </linearGradient>)}</defs>
 {routes.map(([a,b])=>{
  const p=districts[a],q=districts[b],near=a===t||b===t
  const d='M'+p.x*10+' '+p.y*6+' Q'+(p.x+q.x)*5+' '+(Math.min(p.y,q.y)*6-68)+' '+q.x*10+' '+q.y*6
  return <g key={a+b} className={near?'near':'far'} style={{'--light':districts[t].light} as CSSProperties}>
   <path className="grid-line" stroke={'url(#grid-'+a+'-'+b+')'} d={d}/>
   {near&&<path className="packet" pathLength={100} d={d}/>}
   {near&&preview&&<path className="packet packet-back" pathLength={100} d={d}/>}
  </g>
 })}
 {tracks.map(t2=><circle key={t2} className={'grid-node'+(t2===t?' hub':'')} cx={districts[t2].x*10} cy={districts[t2].y*6} r={t2===t?5:3}
   style={{'--light':districts[t2].light} as CSSProperties}/>)}
 </svg>
}
export function Telemetry({track,anchor,viewport,close}:{track:Track,anchor:HTMLElement,viewport:Box,close:()=>void}){
 const {user}=useGame(),ref=useRef<HTMLDivElement>(null)
 const ls=getTrack(track),passed=ls.filter(l=>user.passed.includes(l.id))
 const next=ls.find(l=>!user.passed.includes(l.id))
 const terms=Array.from(new Set((passed.length?passed:ls).map(l=>l.terms[0][0]))).slice(-3)
 const pct=ls.length?Math.round(100*passed.length/ls.length):0
 const def=districtOf(track),Icon=icons[track]
 const status=!ls.length?'Opening soon':!next?'Complete':passed.length?'Boarding':'Now open'
 useEffect(()=>{
  const view=viewport.current!,box=ref.current!
  function sync(){
   const b=anchor.getBoundingClientRect(),v=view.getBoundingClientRect()
   const width=box.offsetWidth,height=box.offsetHeight
   const x=b.left-v.left+b.width/2
   const left=x+width+14<v.width?x+b.width/2+14:x-width-b.width/2-14
   const roomy=left>6&&left+width<v.width-6
   const top=roomy?b.bottom-v.top-height*.62:b.top-v.top>height+75?b.top-v.top-height-7:b.bottom-v.top+10
   box.style.left=Math.max(8,Math.min(v.width-width-8,roomy?left:x-width/2))+'px'
   box.style.top=Math.max(6,Math.min(v.height-height-6,top))+'px'
   box.style.visibility=b.right<v.left||b.left>v.right?'hidden':'visible'
  }
  sync()
  const resize=new ResizeObserver(sync)
  resize.observe(view);resize.observe(box)
  view.addEventListener('scroll',sync)
  const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')close()}
  document.addEventListener('keydown',esc)
  return()=>{view.removeEventListener('scroll',sync);resize.disconnect();document.removeEventListener('keydown',esc)}
 },[anchor,viewport,close])
 return <div ref={ref} role="status" className="telemetry" data-district={track}
  style={{'--light':districts[track].light} as CSSProperties}>
  <div className="tele-head"><Scan size={14}/>Departures
   <span className="tele-coords">{districts[track].x.toFixed(1)}° · {districts[track].y.toFixed(1)}°</span>
   <b>D{num(tracks.indexOf(track)+1)}</b></div>
  <strong><Icon size={19}/><span>{districts[track].name}<small>{names[track]}</small></span>
   <span className={'tele-status'+(!ls.length?' soon':!next?' done':'')}>{status}</span></strong>
  <div className="tele-row"><span>{!ls.length?'Line':next?'Next departure':'Service'}</span><i className="tele-leader"/>
   <b>{!ls.length?def.landmark.name:next?next.title:'All lessons passed'}</b></div>
  <div className="tele-row"><span>Progress</span><i className="tele-leader"/>
   <b>{ls.length?passed.length+' / '+ls.length+' · '+pct+'%':'Under construction'}</b></div>
  <span className="tele-meter" aria-hidden="true">
   {ls.length?ls.map(l=><i key={l.id} className={user.passed.includes(l.id)?'lit':''}/>)
    :<i className="soon-bar"/>}
  </span>
  <p className="tele-calling"><span>{ls.length?'Calling at':'Cranes up'}</span>
   {ls.length?(passed.length?terms:ls.slice(0,3).map(l=>l.terms[0][0])).join(' · '):def.tagline}</p>
  <small className="tele-foot">{!ls.length?'Opening soon':passed.length?<><Check size={13}/>Unlocked · select pin to travel</>:'First concepts · select pin to travel'}</small>
 </div>
}
