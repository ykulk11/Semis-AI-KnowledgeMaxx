import {useContext,useEffect,useMemo,useRef,useState} from 'react'
import type {CSSProperties,PointerEvent,ReactNode} from 'react'
import {districtOf,districtVars,hashSeed,seeded} from './districts'
import type {SkyMode,WeatherKind} from './districts'
import {districtProgress,getTrack} from './engine'
import type {DistrictProgress} from './engine'
import {State} from './state'
import {icons} from './assets'
import type {Track} from './types'

/**
 * Living-city scene engine. See docs/scene-engine.md for the full API.
 *
 * Every district gets a procedural, seeded skyline for free: layered
 * parallax buildings whose windows light up with district progress, a
 * landmark that rises and completes at 100%, traffic light-trails,
 * haze, stars/moon (or sunset), weather, a street foreground, signage
 * and billboard slots, and optional lesson buildings as hotspots.
 * Empty districts render as under-construction sites with cranes.
 *
 * CSS lives in scene.css, imported once by main.tsx in cascade order;
 * this module deliberately does not import it (see brief section 6).
 * Animation is gated on html.motion (the sq-still pref + OS reduced
 * motion, owned by effects.tsx): still scenes are fully composed,
 * just not moving. No canvas, no rAF loop except pointer parallax.
 */

export interface SceneLesson{id:string,title:string,passed?:boolean,href?:string,rank?:number}
export interface Building{left:number,width:number,height:number,roof:string,ambient:number,sign:boolean,offset:number}

/** Pure skyline layout for a district layer; stable across renders. */
export function skylineBuildings(track:Track,layer:'far'|'mid'|'near',count?:number):Building[]{
 const def=districtOf(track)
 const rand=seeded(def.seed+(layer==='far'?101:layer==='mid'?202:303))
 const n=count??Math.round((layer==='far'?19:layer==='mid'?14:9)*def.skyline.density)
 const roofs=def.skyline.roofs==='mixed'?['antenna','flat','slope','dome']:def.skyline.roofs==='stack'?['stack','flat','antenna']:[def.skyline.roofs,'flat','antenna']
 const base=layer==='far'?.34:layer==='mid'?.52:.68
 const out:Building[]=[]
 let x=-2
 for(let i=0;i<n;i++){
  const width=(100/n)*(.72+rand()*.62)
  const height=Math.min(.96,base*def.skyline.height*(.55+rand()*.95)+(layer==='near'?.08:0))
  out.push({left:x,width,height:height*100,roof:roofs[Math.floor(rand()*roofs.length)],
   ambient:.03+rand()*.07,sign:rand()<.3,offset:Math.floor(rand()*9)})
  x+=width+(100/n)*.14*rand()
 }
 return out
}
const clamp01=(n:number)=>Math.max(0,Math.min(1,n))
/** Lit-window fraction for one building at a district progress. */
export const litFraction=(b:Building,progress:number)=>clamp01(b.ambient+progress*(1.02-b.ambient))

export function useDistrictProgress(track:Track):DistrictProgress{
 const game=useContext(State)
 return districtProgress(track,game?.user.passed??[])
}
function skyPref():SkyMode{
 try{return localStorage.getItem('sq-sky')==='sunset'?'sunset':'night'}catch{return 'night'}
}

function BuildingEl({b,progress,layer}:{b:Building,progress:number,layer:string}){
 return <div className={'sq-bldg sq-bldg-'+layer} data-roof={b.roof} aria-hidden="true"
  style={{left:b.left+'%',width:b.width+'%',height:b.height+'%'} as CSSProperties}>
  <i className="sq-win" style={{backgroundPosition:b.offset+'px '+(b.offset*2)+'px'}}/>
  <i className="sq-lit" style={{height:(litFraction(b,progress)*100)+'%',backgroundPosition:b.offset+'px '+(b.offset*2)+'px'}}/>
  {b.sign&&<i className="sq-roofsign"/>}
 </div>
}

/** The district landmark. Rises with progress, scaffolded until done,
 * beacon lit only at 100%. Exported for standalone use on cards. */
export function Landmark({track,progress,className,bare,label}:{track:Track,progress:number,className?:string,
 /** Hide the name plate and drop the img role (e.g. inside a labelled pin button). */
 bare?:boolean,label?:boolean}){
 const def=districtOf(track),done=progress>=1,plain=bare||label===false
 const glyph=def.landmark.glyph
 return <div className={'sq-landmark'+(done?' is-complete':'')+(plain?' is-bare':'')+(className?' '+className:'')}
  data-district={track} role={plain?undefined:'img'} aria-hidden={plain||undefined}
  aria-label={plain?undefined:def.landmark.name+(done?', complete':', '+Math.round(progress*100)+'% built')}
  style={{...districtVars(track),'--sq-rise':(.55+.45*clamp01(progress)).toFixed(3)} as CSSProperties}>
  <svg viewBox="0 0 120 160" aria-hidden="true">
   <g className="sq-landmark-body">
    {glyph==='stacks'&&<><path d="M28 160V52h14v108M78 160V38h14v122"/><path d="M14 160a46 34 0 0 1 92 0"/><circle cx="35" cy="38" r="7" className="sq-steam-dot"/><circle cx="85" cy="24" r="9" className="sq-steam-dot"/></>}
    {glyph==='dome'&&<><path d="M52 160V96h16v64"/><path d="M14 98a46 46 0 0 1 92 0Z"/><path d="M34 98a26 26 0 0 1 52 0M60 52v46M20 78h80"/></>}
    {glyph==='spire'&&<><path d="M60 8 76 160H44Z"/><path d="M38 118h44M44 88h32M50 58h20"/><circle cx="60" cy="8" r="4" className="sq-beacon-dot"/></>}
    {glyph==='port'&&<><path d="M34 160V34M34 34h62M88 34v34"/><path d="M76 68h24v14H76zM14 160v-22h34v22M52 160v-14h34v14"/></>}
    {glyph==='bazaar'&&<><path d="M16 160V78a44 40 0 0 1 88 0v82"/><path d="M16 104h88M28 78h20v16H28zM72 78h20v16H72z"/><circle cx="60" cy="30" r="11"/><circle cx="56" cy="28" r="2" className="sq-eye"/><circle cx="64" cy="28" r="2" className="sq-eye"/></>}
    {glyph==='tower'&&<><path d="M38 160V64h44v96M46 64V40h28v24M54 40V22h12v18"/><path d="M38 92h44M38 122h44"/></>}
    {glyph==='lighthouse'&&<><path d="M48 160 54 58h12l6 102Z"/><path d="M46 58h28l-6-18H52Z"/><path d="M60 40 116 18v30Z" className="sq-beam"/><path d="M60 40 4 24v26Z" className="sq-beam sq-beam-b"/></>}
    {glyph==='arch'&&<><path d="M12 160V70h24v90M84 160V70h24v90"/><path d="M12 70a48 34 0 0 1 96 0"/><path d="M24 118h72M36 94h48"/></>}
    {glyph==='cooling'&&<><path d="M14 160c8-34 6-58 2-84h34c-4 26-6 50 2 84Z"/><path d="M68 160c8-34 6-58 2-84h34c-4 26-6 50 2 84Z"/><circle cx="33" cy="58" r="8" className="sq-steam-dot"/><circle cx="87" cy="52" r="10" className="sq-steam-dot"/></>}
    {glyph==='arm'&&<><path d="M20 160h34v-18H20zM37 142 66 84l34 26"/><circle cx="37" cy="142" r="8"/><circle cx="66" cy="84" r="8"/><path d="M100 110v22M90 132h20l-4 14H94Z"/></>}
   </g>
   {!done&&<g className="sq-scaffold"><path d="M8 160V60M112 160V60M8 96h104M8 128h104M8 60l104 68M112 60 8 128"/></g>}
   {done&&<circle cx="60" cy="14" r="5" className="sq-beacon-dot"/>}
  </svg>
  {!plain&&<span className="sq-landmark-name">{def.landmark.name}</span>}
 </div>
}

/** Crane + scaffold for districts with no lessons yet. */
export function ConstructionSite({track,className,bare,label}:{track:Track,className?:string,
 /** Hide the "Under construction" plate and drop the img role. */
 bare?:boolean,label?:boolean}){
 const def=districtOf(track),plain=bare||label===false
 return <div className={'sq-construction'+(plain?' is-bare':'')+(className?' '+className:'')} data-district={track}
  role={plain?undefined:'img'} aria-hidden={plain||undefined}
  aria-label={plain?undefined:def.district+' is under construction'}
  style={districtVars(track) as CSSProperties}>
  <svg viewBox="0 0 140 160" aria-hidden="true">
   <g className="sq-crane"><path d="M30 160V22M18 160h24M30 22h92M30 22 8 44M30 22l34 0M104 22v44"/><path d="M94 66h20l-4 16H98Z"/><path d="M22 60h16M22 92h16M22 124h16"/></g>
   <g className="sq-scaffold"><path d="M58 160V96h64v64M58 118h64M58 140h64M90 96v64M58 96l64 42"/></g>
  </svg>
  {!plain&&<span className="sq-construction-sign">Under construction</span>}
 </div>
}

/** Neon district sign plate: place name, track, progress ticks. */
export function DistrictSign({track,progress,total,href,sub}:{
 track:Track,progress?:number,total?:number,href?:string,sub?:string}){
 const def=districtOf(track),auto=useDistrictProgress(track)
 const p=progress??auto.fraction,n=total??auto.total,Icon=icons[track]
 const body=<>
  <span className="sq-sign-kicker"><Icon size={15}/>{def.name}</span>
  <strong className="sq-sign-name">{def.district}</strong>
  <span className="sq-sign-sub">{sub??(n===0?'Under construction · '+def.tagline:def.tagline)}</span>
  <span className="sq-sign-ticks" aria-hidden="true">
   {Array.from({length:Math.max(1,Math.min(10,n||10))},(_,i)=>
    <i key={i} className={n>0&&i<Math.round(p*Math.min(10,n))?'lit':''}/>)}
  </span>
  <span className="sq-sign-count">{n===0?'Opening soon':Math.round(p*100)+'% lit · '+Math.round(p*n)+'/'+n+' lessons'}</span>
 </>
 const style=districtVars(track) as CSSProperties
 return href
  ?<a className="sq-sign" data-district={track} style={style} href={href}>{body}</a>
  :<div className="sq-sign" data-district={track} style={style}>{body}</div>
}

export interface BillboardPanel{title?:string,href?:string,onClick?:()=>void,children:ReactNode}

/**
 * Billboard slot frame: put real content (headline, next lesson) in it.
 * Renders a link with `href`, a real <button> with `onClick` (href wins
 * if both are given; onClick still fires), otherwise a plain frame.
 * Pass `panels` instead of children for auto-rotation: cycles every
 * `rotateMs` (default 6500) only under html.motion, pauses on
 * hover/focus and while the tab is hidden, and stops auto-rotating
 * once the player picks a panel from the dots. Single-panel / no-panel
 * usage renders exactly the old DOM.
 */
export function Billboard({track,title,children,href,onClick,className,panels,rotateMs=6500}:{
 track?:Track,title?:string,children?:ReactNode,href?:string,onClick?:()=>void,className?:string,
 panels?:BillboardPanel[],rotateMs?:number}){
 const [panel,setPanel]=useState(0),[held,setHeld]=useState(false),[locked,setLocked]=useState(false)
 const rotating=!!panels&&panels.length>1
 useEffect(()=>{
  if(!rotating)return
  const timer=setInterval(()=>{
   if(held||locked||document.hidden)return
   if(!document.documentElement.classList.contains('motion'))return
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
   setPanel(p=>(p+1)%panels!.length)
  },Math.max(1500,rotateMs))
  return()=>clearInterval(timer)
 },[rotating,held,locked,panels,rotateMs])
 const style=track?districtVars(track) as CSSProperties:undefined
 const cls='sq-billboard'+(className?' '+className:'')
 const frame=(t:string|undefined,body:ReactNode,h?:string,click?:()=>void,key?:number)=>{
  const inner=<>{t&&<span className="sq-billboard-title">{t}</span>}{body}</>
  return h
   ?<a key={key} className={cls} data-district={track} style={style} href={h} onClick={click}>{inner}</a>
   :click
    ?<button key={key} type="button" className={cls+' sq-billboard-btn'} data-district={track} style={style} onClick={click}>{inner}</button>
    :<div key={key} className={cls} data-district={track} style={style}>{inner}</div>
 }
 if(!panels?.length)return frame(title,children,href,onClick)
 const at=panel%panels.length,current=panels[at]
 if(!rotating)return frame(current.title,current.children,current.href,current.onClick)
 return <div className="sq-billboard-wrap"
  onPointerEnter={()=>setHeld(true)} onPointerLeave={()=>setHeld(false)}
  onFocus={()=>setHeld(true)} onBlur={()=>setHeld(false)}>
  {frame(current.title,current.children,current.href,current.onClick,at)}
  <div className="sq-billboard-dots" role="group" aria-label="Billboard panels">
   {panels.map((p,i)=><button key={i} type="button" aria-label={'Show billboard: '+(p.title??'panel '+(i+1))}
    aria-current={i===at||undefined} className={i===at?'on':''}
    onClick={()=>{setPanel(i);setLocked(true)}}/>)}
  </div>
 </div>
}

export interface DistrictSceneProps{
 track:Track
 /** 0..1. Defaults to the signed-in user's district progress. */
 progress?:number
 /** Lesson total for empty detection. Defaults to the track's count. */
 total?:number
 variant?:'hero'|'strip'|'backdrop'
 /** Backdrop only: root stays click-through but lesson hotspots and
  * sign/billboard slots receive pointer events. Default false keeps
  * the fully inert backdrop. */
 interactive?:boolean
 sky?:SkyMode|'auto'
 weather?:WeatherKind|'district'|'none'
 /** Front-row lesson buildings: hover glow, click navigates. */
 lessons?:SceneLesson[]
 onLesson?:(id:string)=>void
 /** Signage slot, top-left. */
 sign?:ReactNode
 /** Billboard slot, top-right. */
 children?:ReactNode
 parallax?:boolean
 className?:string
 style?:CSSProperties
 label?:string
}

export function DistrictScene({track,progress,total,variant='hero',interactive=false,sky='auto',weather='district',
 lessons,onLesson,sign,children,parallax=true,className,style,label}:DistrictSceneProps){
 const def=districtOf(track),auto=useDistrictProgress(track)
 const p=clamp01(progress??auto.fraction)
 const n=total??lessons?.length??getTrack(track).length
 const empty=n===0
 const mode=sky==='auto'?skyPref():sky
 const wx=weather==='district'?def.weather:weather
 const root=useRef<HTMLDivElement>(null),frame=useRef(0)
 const layers=useMemo(()=>({
  far:skylineBuildings(track,'far',variant==='strip'?15:undefined),
  mid:skylineBuildings(track,'mid',variant==='strip'?11:undefined),
  near:skylineBuildings(track,'near',variant==='strip'?7:undefined),
  stars:Array.from({length:34},(_,i)=>{const r=seeded(def.seed+i*17);return{left:r()*100,top:r()*46,size:r()<.18?3:2,delay:-r()*4}}),
  drops:Array.from({length:38},(_,i)=>{const r=seeded(def.seed+900+i*13);return{left:r()*100,delay:-r()*1.4,dur:.55+r()*.5}}),
  puffs:Array.from({length:8},(_,i)=>({left:6+i*12+(i%3)*3,delay:-i*1.7})),
  motes:Array.from({length:18},(_,i)=>{const r=seeded(def.seed+500+i*29);return{left:r()*100,bottom:r()*55,delay:-r()*6}}),
  trails:Array.from({length:6},(_,i)=>({top:i%3,delay:-i*1.35,dur:3.4+i*.7,rev:i%2===1})),
  // Occasional events, seeded per district so districts feel distinct:
  // a shooting star roughly every 14s, a hovercar roughly every 27s.
  star:(()=>{const r=seeded(def.seed+777);return{left:18+r()*55,top:4+r()*16,delay:-(3+r()*11)}})(),
  car:(()=>{const r=seeded(def.seed+888);return{top:16+r()*14,delay:-(6+r()*19),rev:r()<.5}})(),
 }),[track,def.seed,variant])
 function move(e:PointerEvent){
  if(!parallax||e.pointerType==='touch')return
  if(!document.documentElement.classList.contains('motion'))return
  const el=root.current;if(!el)return
  const r=el.getBoundingClientRect()
  const px=((e.clientX-r.left)/r.width-.5)*2,py=((e.clientY-r.top)/r.height-.5)*2
  cancelAnimationFrame(frame.current)
  frame.current=requestAnimationFrame(()=>{
   el.style.setProperty('--px',px.toFixed(3));el.style.setProperty('--py',py.toFixed(3))
   el.style.setProperty('--mx',((px/2+.5)*100).toFixed(1)+'%')
   el.style.setProperty('--my',((py/2+.5)*100).toFixed(1)+'%')})
 }
 function leave(){
  const el=root.current;if(!el)return
  cancelAnimationFrame(frame.current)
  el.style.setProperty('--px','0');el.style.setProperty('--py','0')
 }
 return <div ref={root} onPointerMove={move} onPointerLeave={leave}
  className={'sq-scene sq-scene-'+variant+(interactive?' sq-scene-interactive':'')+(empty?' is-empty':'')+(p>=1?' is-complete':'')+(className?' '+className:'')}
  data-district={track} data-sky={mode} data-weather={wx}
  role={label?'img':undefined} aria-label={label}
  style={{...districtVars(track,mode),'--sq-progress':p.toFixed(3),...style} as CSSProperties}>
  <div className="sq-sky" aria-hidden="true">
   {layers.stars.map((s,i)=><i key={i} className="sq-star" style={{left:s.left+'%',top:s.top+'%',width:s.size,height:s.size,animationDelay:s.delay+'s'}}/>)}
   <i className="sq-moon"/><i className="sq-haze"/>
   <i className="sq-shooting-star" style={{left:layers.star.left+'%',top:layers.star.top+'%',animationDelay:layers.star.delay+'s'}}/>
   <i className={'sq-hovercar'+(layers.car.rev?' rev':'')} style={{top:layers.car.top+'%',animationDelay:layers.car.delay+'s'}}/>
  </div>
  <div className="sq-cursor-glow" aria-hidden="true"/>
  <div className="sq-layer sq-far" aria-hidden="true">{layers.far.map((b,i)=><BuildingEl key={i} b={b} progress={p*.7} layer="far"/>)}</div>
  <div className="sq-layer sq-mid" aria-hidden="true">{layers.mid.map((b,i)=><BuildingEl key={i} b={b} progress={p} layer="mid"/>)}</div>
  {empty
   ?<ConstructionSite track={track} className="sq-scene-landmark"/>
   :<Landmark track={track} progress={p} className="sq-scene-landmark"/>}
  {lessons?.length
   ?<div className="sq-hotspots">{lessons.map((l,i)=>{
      const r=seeded(hashSeed(l.id))
      const h=38+r()*34
      const cls='sq-hotspot'+(l.passed?' is-passed':'')+(i===lessons.findIndex(x=>!x.passed)?' is-next':'')
      const inner=<>
       <i className="sq-win"/><i className="sq-lit" style={{height:l.passed?'100%':'10%'}}/>
       <span className="sq-hotspot-label"><b>{l.rank?'Rank '+l.rank+' · ':''}{l.passed?'Passed':'Lesson'}</b>{l.title}</span>
      </>
      return l.href||!onLesson
       ?<a key={l.id} className={cls} href={l.href??('#lesson/'+l.id)} style={{height:h+'%'}} aria-label={l.title+(l.passed?', passed':'')}>{inner}</a>
       :<button key={l.id} className={cls} onClick={()=>onLesson(l.id)} style={{height:h+'%'}} aria-label={l.title+(l.passed?', passed':'')}>{inner}</button>
     })}</div>
   :<div className="sq-layer sq-near" aria-hidden="true">{layers.near.map((b,i)=><BuildingEl key={i} b={b} progress={p} layer="near"/>)}</div>}
  {wx!=='none'&&<div className="sq-weather" aria-hidden="true">
   {wx==='rain'&&layers.drops.map((d,i)=><i key={i} className="sq-drop" style={{left:d.left+'%',animationDelay:d.delay+'s',animationDuration:d.dur+'s'}}/>)}
   {wx==='steam'&&layers.puffs.map((d,i)=><i key={i} className="sq-puff" style={{left:d.left+'%',animationDelay:d.delay+'s'}}/>)}
   {wx==='sparks'&&layers.motes.map((d,i)=><i key={i} className="sq-mote" style={{left:d.left+'%',bottom:d.bottom+'%',animationDelay:d.delay+'s'}}/>)}
  </div>}
  <div className="sq-street" aria-hidden="true">
   <div className="sq-traffic">{layers.trails.map((t,i)=>
    <i key={i} className={'sq-trail lane-'+t.top+(t.rev?' rev':'')}
     style={{animationDelay:t.delay+'s',animationDuration:t.dur+'s'}}/>)}</div>
   <i className="sq-lamp" style={{left:'8%'}}/><i className="sq-lamp" style={{left:'46%'}}/><i className="sq-lamp" style={{left:'84%'}}/>
  </div>
  {sign&&<div className="sq-sign-slot">{sign}</div>}
  {children&&<div className="sq-billboard-slot">{children}</div>}
 </div>
}

/** Compact skyline banner for headers, cards and page tops. */
export function SkylineStrip(props:Omit<DistrictSceneProps,'variant'>){
 return <DistrictScene {...props} variant="strip"/>
}

/**
 * Route-change travel overlay: light trails streak past a skyline
 * silhouette, as if crossing the city by maglev. Pointer-events none,
 * purely decorative; the parent mounts it on page change and unmounts
 * after ~520ms. Animation only runs under html.motion.
 */
export function CityTravel({direction=1,label}:{direction?:1|-1,label?:string}){
 const buildings=useMemo(()=>skylineBuildings('compute','far',22),[])
 return <div className={'sq-travel'+(direction<0?' rev':'')} aria-hidden="true">
  <div className="sq-travel-skyline">{buildings.map((b,i)=>
   <i key={i} style={{left:b.left+'%',width:b.width+'%',height:b.height+'%'}}/>)}</div>
  {Array.from({length:7},(_,i)=><i key={i} className="sq-travel-trail"
   style={{top:(12+i*11)+'%',animationDelay:(i*.045)+'s'}}/>)}
  {label&&<span className="sq-travel-label">{label}</span>}
 </div>
}
