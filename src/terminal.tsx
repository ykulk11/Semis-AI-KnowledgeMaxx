import {useEffect,useRef,useState} from 'react'
import type {RefObject,CSSProperties} from 'react'
import {ArrowRight,ArrowUpRight,Radio,X,ChevronUp,Pause,Play,Scan,Check} from 'lucide-react'
import {useGame} from './state'
import {names,tracks,getTrack} from './engine'
import {num,icons} from './assets'
import {playCue} from './sfx'
import type {Track} from './types'
export const districts:Record<Track,{x:number,y:number,name:string,light:string}>={
 silicon:{x:21.4,y:60,name:'Foundry Bay',light:'#ff998c'},
 models:{x:43,y:30,name:'The Cortex',light:'#d8a6ff'},
 compute:{x:18.8,y:21.4,name:'Logic Spire',light:'#6ecaff'},
 infra:{x:56.6,y:59.2,name:'Server Port',light:'#ffb95e'},
 systems:{x:86.2,y:56.2,name:'Bot Bazaar',light:'#ff80da'},
 business:{x:81,y:21.3,name:'Exchange Tower',light:'#ffe078'}
}
export function Ticker(){
 const {feed}=useGame()
 const [open,setOpen]=useState(false)
 const [still,hold]=useState(false)
 const panel=useRef<HTMLDialogElement>(null)
 const stories=feed.articles.slice(0,12)
 useEffect(()=>{
  if(!open)return
  const dialog=panel.current!
  dialog.showModal();playCue('open')
  return()=>dialog.close()
 },[open])
 return <div className={'wire feed-wire'+(still||open?' stopped':'')}>
  <button className="wire-trigger" aria-label="Open intel feed" aria-expanded={open} onClick={()=>setOpen(true)}>
   <span className="wire-label"><Radio size={17}/>Intel feed</span>
   <span className="ticker-window">
   {stories.length?<span className="news-tape" style={{animationDuration:Math.max(30,stories.reduce((n,s)=>n+s.title.length,0)*.125)+'s'}}>
   {[0,1].map(i=><span className="tape" aria-hidden={i===1} key={i}>{stories.map(s=><span key={s.url}><b>{s.source}</b>{s.title}</span>)}</span>)}
   </span>:<span>Open the publisher feed</span>}
   </span><ChevronUp size={17}/>
  </button>
  <button className="ticker-pause" onClick={()=>hold(!still)} aria-label={still?'Play ticker':'Pause ticker'}>{still?<Play size={15}/>:<Pause size={15}/>}</button>
  {open&&<dialog className="intel-drawer" ref={panel} aria-label="Intel feed" onCancel={()=>setOpen(false)} onClick={e=>{if(e.target===e.currentTarget)setOpen(false)}}>
   <section><div className="row"><h2><Radio/> Intel feed</h2>
    <a href="#intel" onClick={()=>setOpen(false)}>All headlines <ArrowRight size={15}/></a>
    <button onClick={()=>setOpen(false)} aria-label="Close feed"><X size={21}/></button>
   </div>
   {!stories.length&&<p>No headlines available. Open Intel to check for updates.</p>}
   {stories.map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="dispatch">
    <span>{s.source}<time>{new Date(s.date).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</time></span>
    <strong>{s.title}</strong><ArrowUpRight size={16}/></a>)}
   </section>
  </dialog>}
 </div>
}

type Box=RefObject<HTMLDivElement|null>
type Pick=(t:Track)=>void
export function Radar({active,viewport,world,jump}:{active:Track,viewport:Box,world:Box,jump:Pick}){
 const root=useRef<HTMLDivElement>(null),rect=useRef<HTMLSpanElement>(null)
 const drag=useRef<{x:number,y:number,moved:boolean}|undefined>(undefined)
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
 return <div ref={root} className="mini radar" role="group" aria-label="District radar. Drag to travel."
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
  onPointerUp={e=>{if(!e.isPrimary)return;if(drag.current)position(e.clientX,e.clientY,true);drag.current=undefined}}>
  <span className="camera-box" ref={rect}/>
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M19 21L43 30 81 21 86 56 57 59 21 60Z M43 30 57 59M21 60 43 30M57 59 81 21"/></svg>
  {tracks.map(t=><button key={t} style={{left:districts[t].x+'%',top:districts[t].y+'%','--light':districts[t].light} as CSSProperties}
   aria-label={'Go to '+names[t]} title={names[t]} aria-pressed={active===t} onClick={e=>{if(e.detail===0)jump(t)}}><i/></button>)}
 </div>
}
const routes:[Track,Track][]=[
 ['compute','silicon'],['silicon','infra'],['compute','models'],['models','business'],['business','systems'],['models','infra'],['infra','systems'],['models','systems'],['infra','business']
]
export function Grid({from,preview}:{from:Track,preview?:Track}){
 const t=preview??from
 return <svg aria-hidden="true" className={'power-grid'+(preview?' powered':'')} preserveAspectRatio="none" viewBox="0 0 1000 600">
 {routes.filter(r=>r.includes(t)).map(([a,b])=>{
  const other=t===a?b:a,p=districts[t],q=districts[other]
  const d='M'+p.x*10+' '+p.y*6+' Q'+(p.x+q.x)*5+' '+(Math.min(p.y,q.y)*6-68)+' '+q.x*10+' '+q.y*6
  return <g key={a+b} style={{'--light':p.light} as CSSProperties}><path d={d}/><path className="packet" pathLength={100} d={d}/></g>
 })}
 </svg>
}
export function Telemetry({track,anchor,viewport,close}:{track:Track,anchor:HTMLElement,viewport:Box,close:()=>void}){
 const {user}=useGame(),ref=useRef<HTMLDivElement>(null)
 const ls=getTrack(track),passed=ls.filter(l=>user.passed.includes(l.id))
 const terms=Array.from(new Set((passed.length?passed:ls).map(l=>l.terms[0][0]))).slice(-3)
 const Icon=icons[track]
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
 return <div ref={ref} role="status" className="telemetry" style={{'--light':districts[track].light} as CSSProperties}>
  <div><Scan size={15}/>District telemetry <b>{num(tracks.indexOf(track)+1)}</b></div>
  <strong><Icon size={18}/>{districts[track].name}</strong>
  <span className="tele-meter"><span style={{width:Math.round(100*passed.length/ls.length)+'%'}}/></span>
  <p>{Math.round(100*passed.length/ls.length)}% complete · {passed.length}/{ls.length} lessons</p>
  <small>{passed.length?<><Check size={14}/>Unlocked</>:'First concepts'}</small>
  <p>{(passed.length?terms:ls.slice(0,3).map(l=>l.terms[0][0])).join(' · ')}</p>
 </div>
}
