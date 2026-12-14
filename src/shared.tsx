import {playCue} from './sfx'
import { useEffect, useRef } from 'react'
import type { CSSProperties,ReactNode } from 'react'
import { X, ArrowLeft, ChevronRight, Bookmark,Check,ArrowUpRight } from 'lucide-react'
import {names,rankNames,getTrack,tracks} from './engine'
import {art,colors,num} from './assets'
import {districtOf,districtVars,hashSeed,seeded} from './districts'
import {useGame} from './state'
import type {Lesson,Pair,Track} from './types'

/* Living-city components, re-exported so surfaces have one import site.
   Full API: docs/scene-engine.md. */
export {DistrictScene,SkylineStrip,DistrictSign,Billboard,Landmark,ConstructionSite,CityTravel,useDistrictProgress,skylineBuildings,litFraction} from './scene'
export type {DistrictSceneProps,SceneLesson,BillboardPanel,Building} from './scene'

export function Dialog({close,children,title}:{close:()=>void,children:ReactNode,title:string}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const dialog=ref.current!; dialog.showModal();dialog.querySelector<HTMLInputElement>('input[type=search],input[placeholder]')?.focus();playCue('open');return ()=>dialog.close()},[])
 return <dialog aria-label={title} ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
   <div className="dialog-body"><button aria-label="Close" className="icon close" onClick={close}><X size={20}/></button>{children}</div>
 </dialog>
}
export function Back({to='home',label='City map'}:{to?:string,label?:string}){return <a className="back" href={'#'+to}><ArrowLeft size={16}/>{label}</a>}
export function Bar({percent,color='var(--mint)'}:{percent:number,color?:string}){
 return <span className="bar"><span style={{width:Math.max(0,Math.min(100,percent))+'%',backgroundColor:color}}/></span>
}
export function Save({lesson}:{lesson:Lesson}){
 const {user,set}=useGame()
 const saved=user.saved.includes(lesson.id)
 return <button title={saved?'Remove bookmark':'Save lesson'} aria-label={saved?'Remove bookmark':'Save lesson'} aria-pressed={saved} onClick={()=>set({...user,saved:saved?user.saved.filter(id=>id!==lesson.id):[...user.saved,lesson.id]})} className="icon bookmark"><Bookmark size={18} fill={saved?'currentColor':'none'}/></button>
}
export function LessonRow({lesson:l,detail=true}:{lesson:Lesson,detail?:boolean}){
 const {user}=useGame()
 const done=user.passed.includes(l.id)
 return <div className="row lesson-row" data-track={l.track} data-district={l.track} style={districtVars(l.track) as CSSProperties}>
  <a href={'#lesson/'+l.id}>
   <img width="48" className="medal" alt={rankNames[l.rank-1]} src={art('rank'+l.rank)}/>
   <div><span className="meta" style={{color:colors[l.track]}}>{names[l.track]} <span> · Rank {num(l.rank)}</span></span>
   <h3>{l.title} {done&&<Check aria-label="Passed" className="mint" size={17}/>}</h3>{detail&&<p>{l.summary}</p>}</div>
  </a><Save lesson={l}/><a aria-label={'Read '+l.title} className="icon" href={'#lesson/'+l.id}><ChevronRight size={18}/></a>
 </div>
}
/**
 * Sprite contract: lessons.webp is a 10x6 sheet covering the original
 * six tracks, ten lessons each, in registry order. Those lessons keep
 * their painted icons forever. Anything outside the sheet (new
 * districts, an 11th lesson) gets a procedural pixel building glyph
 * seeded by lesson id in district neon, so growth can never show a
 * wrong or blank icon. Regenerating the sheet later only means
 * widening SPRITE_TRACKS/SPRITE_COLS here and in night.css.
 */
const SPRITE_TRACKS=6,SPRITE_COLS=10
export function hasSprite(lesson:Lesson){
 return tracks.indexOf(lesson.track)<SPRITE_TRACKS&&getTrack(lesson.track).indexOf(lesson)<SPRITE_COLS
}
export function LessonSprite({lesson}:{lesson:Lesson}){
 const index=getTrack(lesson.track).indexOf(lesson)
 if(hasSprite(lesson))
  return <span className="lesson-sprite" aria-hidden="true" style={{backgroundPosition:(index*100/(SPRITE_COLS-1))+'% '+(tracks.indexOf(lesson.track)*(100/(SPRITE_TRACKS-1)))+'%'}}/>
 const def=districtOf(lesson.track),rand=seeded(hashSeed(lesson.id))
 const towers=Array.from({length:4},(_,i)=>({x:8+i*24,w:16+rand()*6,h:34+rand()*52}))
 const windows=towers.flatMap((t,ti)=>Array.from({length:14},(_,i)=>({
  x:t.x+3+(i%2)*(t.w-9),y:96-t.h+6+Math.floor(i/2)*11,lit:rand()<.62,key:ti+'-'+i})))
 return <span className="lesson-sprite lesson-sprite-fallback" aria-hidden="true" data-district={lesson.track}
  style={districtVars(lesson.track) as CSSProperties}>
  <svg viewBox="0 0 100 100" preserveAspectRatio="none">
   <rect width="100" height="100" className="sprite-sky"/>
   {towers.map((t,i)=><rect key={i} x={t.x} y={100-t.h} width={t.w} height={t.h} className="sprite-tower"/>)}
   {windows.filter(w=>w.lit).map(w=><rect key={w.key} x={w.x} y={w.y} width="4" height="5" className="sprite-window"/>)}
   <rect x="0" y="96" width="100" height="4" className="sprite-street"/>
  </svg>
  <i className="sprite-glyph" title={def.district}/>
 </span>
}
export function Source({pair}:{pair:Pair}){
 return <a className="source" href={pair[1]} target="_blank" rel="noreferrer">{pair[0]} <ArrowUpRight size={15}/></a>
}
/**
 * Page scene banner. Pass `track` to theme the banner as that district
 * (neon edge, district place name) while keeping the location plate;
 * Phase 2 surfaces can swap the plate for a full DistrictScene.
 */
export function Title({title,sub,children,track}:{title:string,sub?:string,children?:ReactNode,track?:Track}){
 const routes:Record<string,[string,string]>={
  'Lesson library':['station','Central Station'],
  'Practice arena':['arcade','Midnight Arcade'],
  'Interactive labs':['robotics','Robotics Bay'],
  'Industry intel':['rooftop','Signal Tower'],
  'Your progress':['station','Player profile'],
  'Rank ladder':['rooftop','Hall of Fame']
 }
 const [scene,place]=routes[title]||['station','Neon City']
 const location=track?districtOf(track).district+' · '+districtOf(track).name:place
 const words=title.split(' '),end=words.pop()
 return <div className={'page-title scene scene-'+scene} data-district={track}
  style={track?districtVars(track) as CSSProperties:undefined}>
 <img className="scene-plate" alt="" src={art(scene)}/>
 <div className="scene-copy">
 <span className="scene-id" aria-hidden="true">{location}</span>
 <h1>{words.join(' ')} <em>{end}</em></h1>{sub&&<p>{sub}</p>}
 </div>
 {children&&<div className="scene-action">{children}</div>}
 <div className="scene-fx" aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i} style={{left:((i*41)%93+6)+'%',bottom:(i*23)%65+'%',animationDelay:-i*.3+'s',animationDuration:(3+i%4)+'s'}}/>)}</div>
 </div>
}
export function Empty({children}:{children:ReactNode}){return <div className="empty">{children}</div>}
/** Street-level dock surface (replaces .panel for in-world blocks). */
export function Dock({track,className,children}:{track?:Track,className?:string,children:ReactNode}){
 return <section data-district={track} className={'sq-dock'+(className?' '+className:'')}
  style={track?districtVars(track) as CSSProperties:undefined}>{children}</section>
}
