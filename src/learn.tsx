import {useState,useEffect} from 'react'
import {Search,BookOpen,CheckCircle2,Lightbulb,ArrowRight, Bookmark, LibraryBig, BookMarked, Link2, FlaskConical} from 'lucide-react'
import {useGame} from './state'
import {names,tracks,rankNames,course,lookup,tiers,questionIds,getTrack} from './engine'
import {colors,art,num} from './assets'
import type {Lesson,Track} from './types'
import {go} from './nav'
import {Save,LessonRow,Source,Dialog,Empty,Back,Title} from './shared'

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
 const results=course.filter(l=>matches(l,q)).sort((a,b)=>Number(b.title.toLowerCase().includes(q.toLowerCase()))-Number(a.title.toLowerCase().includes(q.toLowerCase())))
 return <Dialog close={close} title="Search lessons">
 <label className="search modal-search"><Search size={20}/><input autoFocus placeholder="Search the stack" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&results.length){go('lesson/'+results[0].id);close()}}}/></label>
 <p className="hint">{q?results.length+' matching lessons':'Try “HBM”, “transistor” or “attention”'}</p>
 <div className="results" onClick={e=>{if((e.target as HTMLElement).closest('a'))close()}}>{results.slice(0,15).map(l=><LessonRow lesson={l} detail={false} key={l.id}/>)}</div>
 </Dialog>
}
export function Library({args}:{args:string[]}){
 const {user}=useGame()
 const [q,setQ]=useState('')
 const [t,rank,kind='all']=args
 const filter=tracks.includes(t as Track)?t:'all'
 const update=(tr=filter,r=rank||'all',k=kind)=>go('learn/'+tr+'/'+r+'/'+k)
 const results=course.filter(l=>(filter==='all'||l.track===filter)&&(!Number(rank)||l.rank===Number(rank))&&(kind!=='saved'||user.saved.includes(l.id))&&matches(l,q))
 const terms=results.flatMap(l=>l.terms.map(([term,def])=>({term,def,l}))).filter(r=>(r.term+' '+r.def).toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>a.term.localeCompare(b.term))
 const isTerms=kind==='terms'
 return <div className="wide">
 <Title title="Lesson library" sub="Choose a track, jump to any rank, or look up a term."/>
 <div className="tabs">{[['all','Lessons',LibraryBig],['saved','Saved',Bookmark],['terms','Glossary',BookMarked]].map(([id,name,Icon])=><button key={String(id)} className={kind===id?'selected':''} onClick={()=>update(filter,rank,String(id))}><Icon size={17}/>{String(name)}</button>)}</div>
 <div className="filters">
 <label className="search"><Search size={18}/><input type="search" aria-label="Search library" placeholder={isTerms?'Find a term':'Search lessons and concepts'} value={q} onChange={e=>setQ(e.target.value)}/></label>
 <select aria-label="Track" value={filter} onChange={e=>update(e.target.value)}><option value="all">All tracks</option>{tracks.map(t=><option key={t} value={t}>{names[t]}</option>)}</select>
 <select aria-label="Rank" value={rank||'all'} onChange={e=>update(filter,e.target.value)}><option value="all">All ranks</option>{tiers.map((n,i)=><option key={n} value={i+1}>{num(i+1)} · {n}</option>)}</select>
 </div>
 <div className="row section-header"><h2>{filter==='all'?(isTerms?'Glossary':kind==='saved'?'Saved lessons':'All lessons'):names[filter as Track]}</h2>
 <span className="hint">{isTerms?terms.length+' terms':results.filter(l=>user.passed.includes(l.id)).length+' / '+results.length+' passed'}</span></div>
 <section className="panel results">
 {isTerms?terms.map(({term,def,l})=><article key={term+l.id} className="term"><h3>{term}</h3><p>{def}</p><a href={'#lesson/'+l.id} className="text-link">{l.title} <ArrowRight size={15}/></a></article>):results.map(l=><LessonRow key={l.id} lesson={l}/>)}
 {!(isTerms?terms:results).length&&<Empty>{kind==='saved'&&!user.saved.length?'Bookmark a lesson to save it here.':'No results for those filters.'}<button className="text-link" onClick={()=>{setQ('');go('learn')}}>Show all lessons</button></Empty>}
 </section></div>
}
export function Reader({lesson:l}:{lesson:Lesson}){
 const {user,set,start}=useGame()
 const done=user.passed.includes(l.id)
 const [intuitive,select]=useState(false)
 useEffect(()=>{if(!done&&user.reading!==l.id)set({...user,reading:l.id})},[l.id])
 const n=notes[l.id],related=n?lookup[n[3]]:null
 const info=n&&intuitive?[['Build your intuition',n[0]],['Why it matters',n[1]],['A common misconception',n[2]]]:l.sections
 const position=getTrack(l.track).indexOf(l)
 const resume=user.session?.mode==='lesson'&&user.session.ids[0]===l.id+'~0'&&user.session.reward===undefined
 const lab=l.track==='silicon'?'wafer':l.track==='compute'||l.track==='models'?'memory':'stack'
 const quiz=()=>resume?go('quiz'):start('lesson',questionIds([l]))
 return <div className="reader">
 <div className="row"><Back to={'learn/'+l.track} label={names[l.track]}/><Save lesson={l}/></div>
 <div className="reader-hero panel">
 <img className="read-art" src={art(l.track)} alt=""/>
 <span className="eyebrow" style={{color:colors[l.track]}}>Lesson {num(position+1)} · Rank {num(l.rank)}</span>
 <h1>{l.title}</h1><p>{l.summary}</p>
 </div>
 <div className="reader-grid">
 <article className="prose">
 {n&&<div className="tabs"><button className={!intuitive?'selected':''} onClick={()=>select(false)}><BookOpen size={16}/>Lesson</button><button className={intuitive?'selected':''} onClick={()=>select(true)}><Lightbulb size={17}/>In plain English</button></div>}
 {info.map(([title,body])=><section key={title}><h2>{title}</h2><p>{body}</p></section>)}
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
