import {useState,useEffect,useRef} from 'react'
import type {CSSProperties,KeyboardEvent} from 'react'
import {TrainFront,X,Zap,Search,BookOpen,CheckCircle2,Lightbulb,ArrowLeft,ArrowRight, Bookmark, LibraryBig, BookMarked, Link2, FlaskConical} from 'lucide-react'
import {useLessonReturn,useWorkspace} from './journey'
import {useGame} from './state'
import {names,tracks,rankNames,course,lookup,tiers,questionIds,getTrack} from './engine'
import {colors,art,num,icons} from './assets'
import type {Lesson,Track} from './types'
import {go} from './nav'
import {Save,LessonRow,LessonSprite,Source,Dialog,Empty,Back,Title} from './shared'

import {aiNotes} from './data/aiNotes'
import {siliconNotes} from './data/siliconNotes'
import {hardwareNotes} from './data/hardwareNotes'
const notes={...aiNotes,...siliconNotes,...hardwareNotes}
function matches(l:Lesson,q:string){
 const text=[l.title,l.summary,names[l.track],...l.terms.flat(),...l.sections.flat(),...(notes[l.id]||[])].join(' ').toLowerCase()
 return q.toLowerCase().trim().split(/\s+/).every(w=>text.includes(w))
}
export function SearchBox({close}:{close:()=>void}){
 const [q,setQ]=useState('')
 const search=useRef<HTMLInputElement>(null)
 const list=useRef<HTMLDivElement>(null)
 const results=course.filter(l=>matches(l,q)).sort((a,b)=>Number(b.title.toLowerCase().includes(q.toLowerCase()))-Number(a.title.toLowerCase().includes(q.toLowerCase())))
 function navigate(e:KeyboardEvent){
  if(e.target===search.current&&e.key==='Enter'&&results.length&&!e.nativeEvent.isComposing){
   e.preventDefault();go('lesson/'+results[0].id);close();return
  }
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return
  const items=list.current?.querySelectorAll<HTMLAnchorElement>('.lesson-row>a:first-child')
  if(!items?.length)return
  e.preventDefault()
  const current=Array.from(items).findIndex(a=>a.parentElement?.contains(e.target as Node))
  const next=e.key==='ArrowDown'?Math.min(current+1,items.length-1):current<0?items.length-1:current-1
  if(next<0)search.current?.focus()
  else items[next].focus()
 }
 return <Dialog close={close} title="Search lessons">
 <label className="search modal-search"><Search size={20}/><input ref={search} autoFocus aria-label="Search the stack" placeholder="Search the stack" value={q} onChange={e=>{setQ(e.target.value);list.current?.scrollTo(0,0)}} onKeyDown={navigate}/></label>
 <p className="hint" role="status">{q?results.length?results.length+' matching lesson'+(results.length===1?'':'s')+' · Use arrow keys to choose':'No matches. Try fewer words.':'Try “HBM”, “transistor” or “attention”'}</p>
 <div ref={list} className="results search-index" onKeyDown={navigate} onClick={e=>{if((e.target as HTMLElement).closest('a'))close()}}>{results.map(l=><LessonRow lesson={l} detail={false} key={l.id}/>)}</div>
 </Dialog>
}
const tone=(track:Track)=>({'--line-color':colors[track]}) as CSSProperties
function Ticket({lesson:l}:{lesson:Lesson}){
 const {user}=useGame()
 const completed=user.passed.includes(l.id)
 return <article className="lesson-row ticket" style={tone(l.track)} data-track={l.track}>
  <a href={'#lesson/'+l.id}>
   <span className="ticket-window"><LessonSprite lesson={l}/></span>
   <div className="ticket-copy">
    <span className="meta">{names[l.track]} <span> · Rank {num(l.rank)}</span></span>
    <h3>{l.title}</h3><p>{l.summary}</p>
   </div>
   <span className={'stub'+(completed||user.reading===l.id?' in-progress':'')}>{completed?<><CheckCircle2 size={16}/> Passed</>:user.reading===l.id?<>Resume <ArrowRight size={16}/></>:<><Zap size={14} fill="currentColor"/>50 XP</>}</span>
  </a>
  <Save lesson={l}/>
 </article>
}
export function Library({args}:{args:string[]}){
 const {user}=useGame()
 useLessonReturn()
 const [q,setQ]=useWorkspace('library.query','')
 const [t,r,k]=args
 const rank=tiers[Number(r)-1]?r:'all'
 const kind=k==='terms'||k==='saved'?k:'all'
 const filter:Track|'all'=tracks.includes(t as Track)?t as Track:'all'
 const update=(tr=filter,level=rank,mode:string=kind)=>go('learn/'+tr+'/'+level+'/'+mode)
 const results=course.filter(l=>(filter==='all'||l.track===filter)&&(rank==='all'||l.rank===Number(rank))&&(kind!=='saved'||user.saved.includes(l.id))&&matches(l,q))
 const isTerms=kind==='terms'
 const terms=isTerms?results.flatMap(l=>l.terms.map(([term,def])=>({term,def,l}))).filter(r=>(r.term+' '+r.def).toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>a.term.localeCompare(b.term)):[]
 const trackCourse=filter==='all'?course:getTrack(filter)
 const passed=(ls:Lesson[])=>ls.filter(l=>user.passed.includes(l.id)).length
 const clear=()=>{setQ('');go('learn')}
 const view=isTerms?'Glossary':kind==='saved'?'Saved lessons':filter==='all'?'All lessons':names[filter]
 return <div className="wide library">
 <Title title="Lesson library" sub="Pick a district on the line or explore all 60 lessons. Every rank is open from day one."/>
 <div className="line-head">
 <strong><TrainFront size={17}/>District line</strong>
 <button className="text-link" aria-pressed={filter==='all'} onClick={()=>update('all')}>{filter==='all'?<CheckCircle2 size={15}/>:<X size={15}/>}All districts</button>
 </div>
 <div className="rail" role="group" aria-label="Filter by district">
 {tracks.map(tr=>{
  const Icon=icons[tr],ls=getTrack(tr)
  return <button key={tr} className="rail-pass" data-track={tr} style={tone(tr)} aria-pressed={tr===filter} onClick={()=>update(filter===tr?'all':tr)}>
   <span className="rail-point"><Icon size={18}/></span>
   <b>{names[tr]}</b>
   <span className="rail-info">{passed(ls)} / {ls.length}</span>
  </button>
 })}
 </div>
 <div className="platform">
  <aside className="rank-route">
   <div className="row"><strong>Rank</strong><button className="text-link" aria-pressed={rank==='all'} onClick={()=>update(filter,'all')}>All ranks</button></div>
   {tiers.map((label,i)=>{
    const ls=trackCourse.filter(l=>l.rank===i+1),n=passed(ls)
    return <button key={label} aria-pressed={rank===String(i+1)} className="rank-stop" onClick={()=>update(filter,rank===String(i+1)?'all':String(i+1))}>
     <img alt="" src={art('rank'+(i+1))}/>
     <span><small>Rank {num(i+1)}</small><b>{label}</b>
      <span className="stop-progress" aria-label={n+' of '+ls.length+' passed'}>{ls.map(l=><i key={l.id} className={user.passed.includes(l.id)?'on':''}/>)}</span>
     </span>
    </button>
   })}
   <a className="text-link" href="#ranks">View rank ladder <ArrowRight size={15}/></a>
  </aside>
  <div className="timetable">
   <div className="library-tools">
   <div className="tabs">{([['all','Lessons',LibraryBig],['saved','Saved',Bookmark],['terms','Glossary',BookMarked]] as const).map(([id,name,Icon])=><button key={id} className={kind===id?'selected':''} aria-pressed={kind===id} onClick={()=>update(filter,rank,id)}><Icon size={17}/>{name}</button>)}</div>
   <label className="search"><Search size={17}/><input type="search" aria-label="Search library" placeholder={isTerms?'Find a term':'Search the library'} value={q} onChange={e=>setQ(e.target.value)}/></label>
   <select aria-label="Rank" value={rank} onChange={e=>update(filter,e.target.value)}><option value="all">All ranks</option>{tiers.map((n,i)=><option key={n} value={i+1}>{num(i+1)} · {n}</option>)}</select>
   </div>
   <div className="row board-heading">
    <h2>{view}</h2>
    <span aria-live="polite">{isTerms?terms.length+' terms':passed(results)+' / '+results.length+' passed'}</span>
   </div>
   <div className={'departures'+(isTerms?' definitions':'')}>
   {isTerms?terms.map(({term,def,l})=><article key={term+l.id} className="term" style={tone(l.track)}><h3>{term}</h3><p>{def}</p><a href={'#lesson/'+l.id} className="text-link">{l.title} <ArrowRight size={15}/></a></article>):results.map(l=><Ticket key={l.id} lesson={l}/>)}
   {!(isTerms?terms:results).length&&<Empty><img src={art('scout')} alt="" width="68"/>{kind==='saved'&&!user.saved.length?'Bookmark a lesson to save it here.':'No results for those filters.'}<button className="text-link" onClick={clear}>Show all lessons <ArrowRight size={15}/></button></Empty>}
   </div>
  </div>
 </div></div>
}
export function Reader({lesson:l}:{lesson:Lesson}){
 const {user,set,start}=useGame()
 const done=user.passed.includes(l.id)
 useLessonReturn()
 const [intuitive,select]=useWorkspace('reader.'+l.id,false)
 useEffect(()=>{if(!done&&user.reading!==l.id)set({...user,reading:l.id})},[l.id])
 const n=notes[l.id],related=n?lookup[n[3]]:null
 const info=n&&intuitive?[['Build your intuition',n[0]],['Why it matters',n[1]],['A common misconception',n[2]]]:l.sections
 const route=getTrack(l.track),position=route.indexOf(l)
 const previous=route[position-1],next=route[position+1]
 const resume=user.session?.mode==='lesson'&&user.session.ids[0]===l.id+'~0'&&user.session.reward===undefined
 const lab=l.track==='silicon'?'wafer':l.track==='compute'||l.track==='models'?'memory':'stack'
 const quiz=()=>resume?go('quiz'):start('lesson',questionIds([l]))
 return <div className="reader" style={tone(l.track)} data-track={l.track}>
 <div className="row"><Back to={'learn/'+l.track} label={names[l.track]}/><Save lesson={l}/></div>
 <div className="reader-hero panel" data-track={l.track}>
 <img className="read-art" src={art(l.track)} alt=""/>
 <h1>{l.title}</h1><p>{l.summary}</p>
 <p className="meta" style={{color:colors[l.track]}}>Lesson {num(position+1)} · Rank {num(l.rank)}</p>
 </div>
 <div className="route-stops" aria-label="Lessons in this district">
 {getTrack(l.track).map((stop,i)=><a href={'#lesson/'+stop.id} key={stop.id} title={stop.title} aria-label={'Lesson '+(i+1)+', '+stop.title} aria-current={l===stop?'step':undefined} className={user.passed.includes(stop.id)?'finished':''}>
 <span>{user.passed.includes(stop.id)?<CheckCircle2 size={16}/>:num(i+1)}</span>
 </a>)}
 </div>
 <div className="lesson-legend">
 {previous&&<a href={'#lesson/'+previous.id}><ArrowLeft size={15}/>{previous.title}</a>}
 {next&&<a className="following" href={'#lesson/'+next.id}>{next.title}<ArrowRight size={15}/></a>}
 </div>
 <div className="reader-grid">
 <article className="prose">
 {n&&<div className="tabs"><button aria-pressed={!intuitive} className={!intuitive?'selected':''} onClick={()=>select(false)}><BookOpen size={16}/>Lesson</button><button aria-pressed={intuitive} className={intuitive?'selected':''} onClick={()=>select(true)}><Lightbulb size={17}/>In plain English</button></div>}
 {info.map(([title,body])=><section key={title}><h2>{title}</h2><p>{body}</p></section>)}
 {intuitive&&<details className="quiz-notes">
 <summary>Review the concepts on the quiz</summary>
 {l.sections.map(([title,body])=><div key={title}><h3>{title}</h3><p>{body}</p></div>)}
 </details>}
 {n&&<button className="text-link" onClick={()=>{select(!intuitive);document.querySelector('.prose')?.scrollIntoView({block:'start'})}}>{intuitive?'Back to the full lesson':'See the intuition and common pitfalls'} <ArrowRight size={16}/></button>}
 <div className="panel ready"><div><h2>Check your understanding</h2><p>Pass with 2 of 3 correct. {done?'You’ve earned this lesson’s XP.':'Earn 50 XP on your first pass.'}</p></div>
 <button className="btn primary" onClick={quiz}>{resume?'Resume quiz':done?'Retake quiz':'Take quiz'} <ArrowRight size={17}/></button></div>
 <h2>Sources & further reading</h2>{l.sources.map(pair=><Source key={pair[1]} pair={pair}/>)}
 </article>
 <aside><div className="panel terms"><h3><img src={art('rank'+l.rank)} alt=""/>{rankNames[l.rank-1]}</h3>
 <button className="btn tint" onClick={quiz}>{done&&<CheckCircle2 size={17}/>}{resume?'Resume quiz':done?'Passed · Retake':'Take quiz · 50 XP'}<ArrowRight size={16}/></button>
 <h3>Key terms</h3>{l.terms.map(([term,def])=><p key={term}><b>{term}</b>{def}</p>)}</div>
 <div className="panel terms connected"><h3><Link2 className="mint" size={18}/> Across the stack</h3>
 {related&&<a href={'#lesson/'+related.id}>{related.title}<ArrowRight size={16}/></a>}<a href={'#labs/'+lab}><FlaskConical size={16}/>{lab==='memory'?'Model memory':lab==='wafer'?'Wafer yield':'Trace a prompt'}</a></div>
 </aside></div>
 </div>
}
