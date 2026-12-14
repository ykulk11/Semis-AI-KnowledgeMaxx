import {playCue} from './sfx'
import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { X, ArrowLeft, ChevronRight, Bookmark,Check,ArrowUpRight } from 'lucide-react'
import {names,rankNames,getTrack,tracks} from './engine'
import {art,colors,num} from './assets'
import {useGame} from './state'
import type {Lesson,Pair} from './types'

export function Dialog({close,children,title}:{close:()=>void,children:ReactNode,title:string}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const dialog=ref.current!; dialog.showModal();dialog.querySelector<HTMLInputElement>('input[type=search],input[placeholder]')?.focus();playCue('open');return ()=>dialog.close()},[])
 return <dialog aria-label={title} ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
   <div className="dialog-body"><button aria-label="Close" className="icon close" onClick={close}><X size={20}/></button>{children}</div>
 </dialog>
}
export function Back({to='home',label='City map'}:{to?:string,label?:string}){return <a className="back" href={'#'+to}><ArrowLeft size={16}/>{label}</a>}
export function Bar({percent,color='var(--mint)'}:{percent:number,color?:string}){
 return <span className="bar"><span style={{width:percent+'%',backgroundColor:color}}/></span>
}
export function Save({lesson}:{lesson:Lesson}){
 const {user,set}=useGame()
 const saved=user.saved.includes(lesson.id)
 return <button title={saved?'Remove bookmark':'Save lesson'} aria-label={saved?'Remove bookmark':'Save lesson'} aria-pressed={saved} onClick={()=>set({...user,saved:saved?user.saved.filter(id=>id!==lesson.id):[...user.saved,lesson.id]})} className="icon bookmark"><Bookmark size={18} fill={saved?'currentColor':'none'}/></button>
}
export function LessonRow({lesson:l,detail=true}:{lesson:Lesson,detail?:boolean}){
 const {user}=useGame()
 const done=user.passed.includes(l.id)
 return <div className="row lesson-row" data-track={l.track}>
  <a href={'#lesson/'+l.id}>
   <img width="48" className="medal" alt={rankNames[l.rank-1]} src={art('rank'+l.rank)}/>
   <div><span className="meta" style={{color:colors[l.track]}}>{names[l.track]} <span> · Rank {num(l.rank)}</span></span>
   <h3>{l.title} {done&&<Check aria-label="Passed" className="mint" size={17}/>}</h3>{detail&&<p>{l.summary}</p>}</div>
  </a><Save lesson={l}/><a aria-label={'Read '+l.title} className="icon" href={'#lesson/'+l.id}><ChevronRight size={18}/></a>
 </div>
}
export function LessonSprite({lesson}:{lesson:Lesson}){
 const index=getTrack(lesson.track).indexOf(lesson)
 return <span className="lesson-sprite" aria-hidden="true" style={{backgroundPosition:(index*100/9)+'% '+(tracks.indexOf(lesson.track)*20)+'%'}}/>
}
export function Source({pair}:{pair:Pair}){
 return <a className="source" href={pair[1]} target="_blank" rel="noreferrer">{pair[0]} <ArrowUpRight size={15}/></a>
}
export function Title({title,sub,children}:{title:string,sub?:string,children?:ReactNode}){
 const routes:Record<string,[string,string]>={
  'Lesson library':['station','Central Station'],
  'Practice arena':['arcade','Midnight Arcade'],
  'Interactive labs':['robotics','Robotics Bay'],
  'Industry intel':['rooftop','Signal Tower'],
  'Your progress':['station','Player profile'],
  'Rank ladder':['rooftop','Hall of Fame']
 }
 const [scene,location]=routes[title]||['station','Neon City']
 const words=title.split(' '),end=words.pop()
 return <div className={'page-title scene scene-'+scene}>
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
