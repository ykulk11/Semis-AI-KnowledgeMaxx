import {useState,useEffect,useRef} from 'react'
import type {CSSProperties,KeyboardEvent} from 'react'
import {TrainFront,X,Zap,Search,BookOpen,CheckCircle2,Lightbulb,ArrowLeft,ArrowRight,ArrowUpRight,Bookmark,LibraryBig,BookMarked,Link2,FlaskConical,MapPin,Building2,Construction,Flag} from 'lucide-react'
import {useLessonReturn,useWorkspace} from './journey'
import {useGame} from './state'
import {names,tracks,rankNames,course,lookup,tiers,questionIds,getTrack,XP_PER_LESSON,nextLesson,districtProgress} from './engine'
import {art,num,icons} from './assets'
import {districtOf,districtVars,hashSeed} from './districts'
import type {Lesson,Track} from './types'
import {go} from './nav'
import {Save,LessonRow,LessonSprite,Source,Dialog,Empty,Back,DistrictScene,SkylineStrip,DistrictSign,Billboard} from './shared'
import './learn.css'

import {aiNotes} from './data/aiNotes'
import {siliconNotes} from './data/siliconNotes'
import {hardwareNotes} from './data/hardwareNotes'
import {opticsNotes} from './data/opticsNotes'
import {packagingNotes} from './data/packagingNotes'
import {powerNotes} from './data/powerNotes'
import {roboticsNotes} from './data/roboticsNotes'
const notes={...aiNotes,...siliconNotes,...hardwareNotes,...opticsNotes,...packagingNotes,...powerNotes,...roboticsNotes}

function matches(l:Lesson,q:string){
 const def=districtOf(l.track)
 const text=[l.title,l.summary,names[l.track],def.district,...l.terms.flat(),...l.sections.flat(),...(notes[l.id]||[])].join(' ').toLowerCase()
 return q.toLowerCase().trim().split(/\s+/).every(w=>text.includes(w))
}

/* ------------------------------------------------------------------ */
/* Cmd-K search: a departure board over the whole city.                */
/* ------------------------------------------------------------------ */
export function SearchBox({close}:{close:()=>void}){
 const [q,setQ]=useState('')
 const search=useRef<HTMLInputElement>(null)
 const list=useRef<HTMLDivElement>(null)
 const results=course.filter(l=>matches(l,q)).sort((a,b)=>Number(b.title.toLowerCase().includes(q.toLowerCase()))-Number(a.title.toLowerCase().includes(q.toLowerCase())))
 /* Render cap only: matching, ranking and Enter-to-first-result still
    run over the full list; 130 rows on an empty query is just slow. */
 const shown=results.slice(0,60)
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
 <div className="ln-search">
 <p className="ln-search-kicker"><TrainFront size={14}/>Neon City departures</p>
 <label className="search modal-search"><Search size={20}/><input ref={search} autoFocus aria-label="Search the stack" placeholder="Search the stack" value={q} onChange={e=>{setQ(e.target.value);list.current?.scrollTo(0,0)}} onKeyDown={navigate}/></label>
 <p className="hint" role="status">{q?results.length?results.length+' matching lesson'+(results.length===1?'':'s')+' · Use arrow keys to choose':'No matches. Try fewer words.':'Try “HBM”, “transistor” or “attention”'}</p>
 <div ref={list} className="results search-index ln-search-results" onKeyDown={navigate} onClick={e=>{if((e.target as HTMLElement).closest('a'))close()}}>{shown.map(l=><LessonRow lesson={l} detail={false} key={l.id}/>)}</div>
 {results.length>shown.length&&<p className="hint">Showing the first {shown.length} of {results.length}. Keep typing to narrow it down.</p>}
 <p className="ln-search-keys" aria-hidden="true"><kbd>↑</kbd><kbd>↓</kbd> choose <kbd>Enter</kbd> travel <kbd>Esc</kbd> close</p>
 </div>
 </Dialog>
}

/* ------------------------------------------------------------------ */
/* A lesson as a building on the street: roofline, window band that    */
/* lights when passed, hanging sign, door sign with its status.       */
/* ------------------------------------------------------------------ */
function Facade({lesson:l,next}:{lesson:Lesson,next:boolean}){
 const {user}=useGame()
 const done=user.passed.includes(l.id)
 const reading=user.reading===l.id
 const def=districtOf(l.track)
 const Icon=icons[l.track]
 const status=done?'passed':reading?'in progress':next?'next stop':'not started'
 return <article className={'ln-facade ln-h'+(hashSeed(l.id)%3)+(done?' is-lit':'')+(next&&!done?' is-next':'')+(reading?' is-reading':'')}
  data-track={l.track} data-district={l.track} style={districtVars(l.track) as CSSProperties}>
  <span className="ln-hover-tag" aria-hidden="true">{done?'Lit · retake anytime':reading?'You left off here':next?'Next stop on your route':'Enter building'} <ArrowRight size={12}/></span>
  <a className="ln-facade-link" href={'#lesson/'+l.id}
   aria-label={l.title+', '+names[l.track]+', rank '+l.rank+', '+status}>
   <span className="ln-roof" aria-hidden="true"><i className="ln-beacon"/><i className="ln-antenna"/></span>
   <span className="ln-windows" aria-hidden="true"/>
   <span className="ln-signboard">
    <span className="ln-facade-meta"><Icon size={13}/>{def.district} · Rank {num(l.rank)}</span>
    <h3>{l.title}</h3>
   </span>
   <p className="ln-facade-summary">{l.summary}</p>
   <span className={'ln-door'+(done||reading||next?' is-on':'')}>
    {done?<><CheckCircle2 size={15}/>Passed</>
     :reading?<><MapPin size={15}/>Resume</>
     :next?<><Flag size={14}/>Next stop · {XP_PER_LESSON} XP</>
     :<><Zap size={14} fill="currentColor"/>{XP_PER_LESSON} XP</>}
   </span>
  </a>
  <span className="ln-sprite" aria-hidden="true"><LessonSprite lesson={l}/></span>
  <Save lesson={l}/>
 </article>
}

/* A district street entrance on the overview: its living skyline strip
   behind a street sign. Clicking travels into that district's street. */
function StreetEntrance({track,onEnter}:{track:Track,onEnter:()=>void}){
 const {user}=useGame()
 const def=districtOf(track)
 const prog=districtProgress(track,user.passed)
 const Icon=icons[track]
 return <button className={'ln-street'+(prog.empty?' is-empty':'')+(prog.complete?' is-complete':'')}
  data-track={track} data-district={track} style={districtVars(track) as CSSProperties}
  onClick={onEnter}
  aria-label={'Travel to '+def.district+', '+def.name+(prog.empty?', under construction':', '+prog.passed+' of '+prog.total+' lessons passed')}>
  <span className="ln-street-scene" aria-hidden="true">
   <SkylineStrip track={track} total={prog.total} progress={prog.fraction} weather="none" parallax={false}/>
  </span>
  <span className="ln-street-sign">
   <span className="ln-street-kicker"><Icon size={13}/>{def.name}</span>
   <strong>{def.district}</strong>
   <span className="ln-street-sub">{prog.empty
    ?<><Construction size={13}/>Under construction</>
    :prog.complete
     ?<><CheckCircle2 size={13}/>District complete · {prog.total} lessons</>
     :<>{prog.passed} / {prog.total} lit · {def.tagline}</>}</span>
  </span>
  <span className="ln-street-enter" aria-hidden="true">Enter street <ArrowRight size={14}/></span>
 </button>
}

/* ------------------------------------------------------------------ */
/* Library: travel the district streets, climb the rank terraces.     */
/* ------------------------------------------------------------------ */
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
 const nextId=nextLesson(user)?.id
 const browsing=filter==='all'&&kind==='all'&&rank==='all'&&!q.trim()
 const district=filter==='all'?null:districtOf(filter)
 const districtLessons=filter==='all'?[]:getTrack(filter)
 const narrowed=filter!=='all'&&(rank!=='all'||kind!=='all'||!!q.trim())
 const heroLessons=narrowed?results:districtLessons
 const districtNext=districtLessons.find(l=>!user.passed.includes(l.id))
 const cityPassed=passed(course)
 return <div className="library ln-library">
 <header className="ln-station">
  <div className="ln-station-sign">
   <p className="ln-kicker"><TrainFront size={15}/>Central Station · District line</p>
   <h1>Lesson <em>library</em></h1>
   <p className="ln-station-sub">Travel a district street, then climb the rank terraces. {course.length} lessons across {tracks.length} districts, every rank open from day one.</p>
  </div>
  <div className="ln-station-board" aria-label="City progress">
   <span><b>{cityPassed}</b><small>buildings lit</small></span>
   <span><b>{course.length-cityPassed}</b><small>still dark</small></span>
   <span><b>{user.saved.length}</b><small>bookmarked</small></span>
  </div>
 </header>

 <div className="ln-line-head">
  <strong><TrainFront size={16}/>District line</strong>
  <button className="text-link" aria-pressed={filter==='all'} onClick={()=>update('all')}>{filter==='all'?<CheckCircle2 size={15}/>:<X size={15}/>}All districts</button>
 </div>
 <div className="ln-line" role="group" aria-label="Filter by district">
  {tracks.map(tr=>{
   const def=districtOf(tr),Icon=icons[tr],prog=districtProgress(tr,user.passed)
   return <button key={tr} className={'ln-stop'+(prog.empty?' is-empty':'')} data-track={tr} data-district={tr}
    style={districtVars(tr) as CSSProperties} aria-pressed={tr===filter}
    aria-label={def.district+', '+def.name+(prog.empty?', under construction':', '+prog.passed+' of '+prog.total+' passed')}
    onClick={()=>update(filter===tr?'all':tr)}>
    <span className="ln-stop-dot"><Icon size={16}/></span>
    <b>{def.district}</b>
    <span className="ln-stop-info">{prog.empty?'soon':prog.passed+' / '+prog.total}</span>
   </button>
  })}
 </div>

 {browsing&&<section className="ln-streets" aria-label="District streets">
  <div className="ln-board-head">
   <h2>District streets</h2>
   <span>Pick a street to travel into it</span>
  </div>
  <div className="ln-streets-grid">
   {tracks.map(tr=><StreetEntrance key={tr} track={tr} onEnter={()=>update(tr)}/>)}
  </div>
 </section>}

 {district&&filter!=='all'&&<section className="ln-hero" aria-label={district.district+' street'}>
  <DistrictScene track={filter} total={districtLessons.length}
   lessons={heroLessons.map(l=>({id:l.id,title:l.title,rank:l.rank,passed:user.passed.includes(l.id)}))}
   sign={<DistrictSign track={filter}/>}
   label={undefined}>
   {districtLessons.length===0
    ?<Billboard track={filter} title="Opening soon">
      <strong>{district.landmark.name}</strong>
      <span>{district.tagline} Lessons are being built on this street.</span>
     </Billboard>
    :districtNext
     ?<Billboard track={filter} title={user.reading===districtNext.id?'Resume here':'Next stop'} href={'#lesson/'+districtNext.id}>
       <strong>{districtNext.title}</strong>
       <span>Rank {num(districtNext.rank)} · {tiers[districtNext.rank-1]} · {XP_PER_LESSON} XP</span>
      </Billboard>
     :<Billboard track={filter} title="District complete">
       <strong>{district.district} is fully lit</strong>
       <span>Every building on this street is passed. Retake any quiz to keep it sharp.</span>
      </Billboard>}
  </DistrictScene>
  <p className="ln-hero-note">{narrowed
   ?'Showing '+heroLessons.length+' matching building'+(heroLessons.length===1?'':'s')+' on this street. Hover or tab to a building for its sign.'
   :'Every building is a lesson. Lit windows mean passed; the beacon marks your next stop.'}</p>
 </section>}

 <div className="ln-tools">
  <div className="tabs">{([['all','Lessons',LibraryBig],['saved','Saved',Bookmark],['terms','Glossary',BookMarked]] as const).map(([id,name,Icon])=><button key={id} className={kind===id?'selected':''} aria-pressed={kind===id} onClick={()=>update(filter,rank,id)}><Icon size={17}/>{name}</button>)}</div>
  <label className="search"><Search size={17}/><input type="search" aria-label="Search library" placeholder={isTerms?'Find a term':'Search the library'} value={q} onChange={e=>setQ(e.target.value)}/></label>
  <select aria-label="Rank" value={rank} onChange={e=>update(filter,e.target.value)}><option value="all">All ranks</option>{tiers.map((n,i)=><option key={n} value={i+1}>{num(i+1)} · {n}</option>)}</select>
 </div>

 <nav className="ln-elevations" aria-label="Filter by rank terrace">
  <span className="ln-elevations-label">Terraces</span>
  <button className="ln-elev-stop" aria-pressed={rank==='all'} onClick={()=>update(filter,'all')}>All ranks</button>
  {tiers.map((label,i)=>{
   const ls=trackCourse.filter(l=>l.rank===i+1),n=passed(ls)
   return <button key={label} className="ln-elev-stop" aria-pressed={rank===String(i+1)}
    aria-label={'Rank '+(i+1)+', '+label+', '+n+' of '+ls.length+' passed'}
    onClick={()=>update(filter,rank===String(i+1)?'all':String(i+1))}>
    <img alt="" src={art('rank'+(i+1))}/>
    <span><small>Rank {num(i+1)}</small><b>{label}</b></span>
    <span className="ln-ticks" aria-hidden="true">{ls.map(l=><i key={l.id} className={user.passed.includes(l.id)?'on':''}/>)}</span>
   </button>
  })}
  <a className="text-link ln-ladder" href="#ranks">Rank ladder <ArrowRight size={15}/></a>
 </nav>

 <div className="ln-board-head">
  <h2>{view}</h2>
  <span aria-live="polite">{isTerms?terms.length+' terms':passed(results)+' / '+results.length+' passed'}</span>
 </div>

 {isTerms
  ?<div className="ln-signposts">
   {terms.map(({term,def,l})=><article key={term+l.id} className="ln-signpost" data-track={l.track} data-district={l.track} style={districtVars(l.track) as CSSProperties}>
    <h3>{term}</h3><p>{def}</p>
    <a href={'#lesson/'+l.id} className="text-link">{l.title} <ArrowRight size={15}/></a>
   </article>)}
   {!terms.length&&<Empty><img src={art('scout')} alt="" width="68"/>No results for those filters.<button className="text-link" onClick={clear}>Show all lessons <ArrowRight size={15}/></button></Empty>}
  </div>
  :<>
   {tiers.map((label,i)=>{
    const ls=results.filter(l=>l.rank===i+1)
    if(!ls.length)return null
    const scope=trackCourse.filter(l=>l.rank===i+1),n=passed(scope)
    return <section key={label} className="ln-terrace" style={{'--ln-elev':i} as CSSProperties}
     aria-label={'Rank '+(i+1)+' terrace, '+label}>
     <header className="ln-terrace-head">
      <button className="ln-terrace-sign" aria-pressed={rank===String(i+1)}
       aria-label={'Rank '+(i+1)+', '+label+', '+rankNames[i]+', '+n+' of '+scope.length+' passed. '+(rank===String(i+1)?'Show all ranks':'Show only this terrace')}
       onClick={()=>update(filter,rank===String(i+1)?'all':String(i+1))}>
       <img alt="" src={art('rank'+(i+1))}/>
       <span className="ln-terrace-names"><small>Terrace {num(i+1)} · Rank {num(i+1)}</small><b>{label}</b><em>{rankNames[i]}</em></span>
       <span className="ln-ticks" aria-hidden="true">{scope.map(l=><i key={l.id} className={user.passed.includes(l.id)?'on':''}/>)}</span>
       <span className="ln-terrace-count">{n} / {scope.length} lit</span>
      </button>
      <span className="ln-elev-mark" aria-hidden="true">▲ {i*40}m</span>
     </header>
     <div className="ln-street-row">
      {ls.map(l=><Facade key={l.id} lesson={l} next={l.id===nextId}/>)}
     </div>
     <div className="ln-sidewalk" aria-hidden="true"/>
    </section>
   })}
   {!results.length&&<Empty><img src={art('scout')} alt="" width="68"/>
    {district&&districtLessons.length===0
     ?district.district+' is still under construction. Its lessons have not opened yet.'
     :kind==='saved'&&!user.saved.length?'Bookmark a lesson to save it here.':'No results for those filters.'}
    <button className="text-link" onClick={clear}>Show all lessons <ArrowRight size={15}/></button></Empty>}
  </>}
 </div>
}

/* ------------------------------------------------------------------ */
/* Reader: inside the building. District street outside the windows,  */
/* signage header, floors for sections, street signs for terms,       */
/* billboards for sources, transfer signs across the stack.           */
/* ------------------------------------------------------------------ */
const labFor=(track:Track)=>track==='silicon'||track==='packaging'?'wafer':track==='compute'||track==='models'?'memory':'stack'
const labName=(lab:string)=>lab==='memory'?'Model memory':lab==='wafer'?'Wafer yield':'Trace a prompt'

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
 const lab=labFor(l.track)
 const quiz=()=>resume?go('quiz'):start('lesson',questionIds([l]))
 const def=districtOf(l.track)
 const quizLabel=resume?'Resume quiz':done?'Retake quiz':'Take quiz'
 return <div className="reader ln-reader" data-track={l.track} data-district={l.track} style={districtVars(l.track) as CSSProperties}>
 <div className="row ln-reader-top"><Back to={'learn/'+l.track} label={names[l.track]}/><Save lesson={l}/></div>

 <section className="ln-reader-hero" aria-label={def.district+' street'}>
  <DistrictScene track={l.track} total={route.length}
   lessons={route.map(stop=>({id:stop.id,title:stop.title,rank:stop.rank,passed:user.passed.includes(stop.id)}))}
   sign={<DistrictSign track={l.track} href={'#learn/'+l.track}/>}
   style={{'--sq-h':'clamp(240px,36vh,350px)'} as CSSProperties}>
   <Billboard track={l.track} title={done?'Building lit':resume?'Quiz in progress':'This building'}>
    <strong>{done?'Passed':resume?'Resume your quiz':XP_PER_LESSON+' XP on first pass'}</strong>
    <span>Lesson {num(position+1)} of {route.length} · Rank {num(l.rank)} · {tiers[l.rank-1]}</span>
   </Billboard>
  </DistrictScene>
 </section>

 <header className="ln-signage">
  <p className="ln-signage-kicker"><Building2 size={14}/>{def.district} · {names[l.track]} · Lesson {num(position+1)} of {route.length}</p>
  <h1>{l.title}</h1>
  <p className="ln-signage-sub">{l.summary}</p>
  <p className="ln-signage-meta">
   <span>Rank {num(l.rank)} · {tiers[l.rank-1]}</span>
   <span>{rankNames[l.rank-1]}</span>
   <span>{done?'Passed':resume?'Quiz in progress':XP_PER_LESSON+' XP'}</span>
  </p>
 </header>

 <nav className="ln-addresses" aria-label="Lessons in this district">
  {route.map((stop,i)=><a href={'#lesson/'+stop.id} key={stop.id}
   aria-label={'Lesson '+(i+1)+', '+stop.title+(user.passed.includes(stop.id)?', passed':'')}
   aria-current={l===stop?'step':undefined}
   className={'ln-address'+(user.passed.includes(stop.id)?' is-lit':'')+(l===stop?' is-here':'')}>
   <span className="ln-address-num">{user.passed.includes(stop.id)?<CheckCircle2 size={15}/>:num(i+1)}</span>
   <span className="ln-address-tag" aria-hidden="true">{stop.title}</span>
  </a>)}
 </nav>
 <div className="ln-directions">
  {previous
   ?<a className="ln-direction" href={'#lesson/'+previous.id}><ArrowLeft size={15}/><span><small>Previous building</small>{previous.title}</span></a>
   :<span/>}
  {next&&<a className="ln-direction is-next" href={'#lesson/'+next.id}><span><small>Next building</small>{next.title}</span><ArrowRight size={15}/></a>}
 </div>

 <div className="ln-reader-grid">
 <article className="prose ln-prose">
 {n&&<div className="tabs ln-directory" role="group" aria-label="Reading mode">
  <button aria-pressed={!intuitive} className={!intuitive?'selected':''} onClick={()=>select(false)}><BookOpen size={16}/>Lesson</button>
  <button aria-pressed={intuitive} className={intuitive?'selected':''} onClick={()=>select(true)}><Lightbulb size={17}/>In plain English</button>
 </div>}
 <div className="ln-floors">
 {info.map(([title,body],i)=><section key={title} className="ln-floor">
  <span className="ln-floor-num" aria-hidden="true">{num(i+1)}</span>
  <div className="ln-floor-body">
   <h2>{title}</h2><p>{body}</p>
  </div>
 </section>)}
 </div>
 {intuitive&&<details className="quiz-notes ln-archive">
 <summary>Review the concepts on the quiz</summary>
 {l.sections.map(([title,body])=><div key={title}><h3>{title}</h3><p>{body}</p></div>)}
 </details>}
 {n&&<button className="text-link ln-mode-link" onClick={()=>{select(!intuitive);document.querySelector('.ln-prose')?.scrollIntoView({block:'start'})}}>{intuitive?'Back to the full lesson':'See the intuition and common pitfalls'} <ArrowRight size={16}/></button>}

 <div className="ln-lobby">
  <img className="ln-lobby-badge" src={art('rank'+l.rank)} alt=""/>
  <div>
   <h2>Check your understanding</h2>
   <p>Pass with 2 of {l.quiz.length} correct. {done?'You’ve earned this lesson’s XP.':'Earn '+XP_PER_LESSON+' XP on your first pass.'}</p>
  </div>
  <button className="btn primary" onClick={quiz}>{quizLabel} <ArrowRight size={17}/></button>
 </div>

 <h2 className="ln-sources-head">Sources &amp; further reading</h2>
 <div className="ln-billboards">
  {l.sources.map(pair=><Billboard key={pair[1]} track={l.track} title="Billboard · source">
   <Source pair={pair}/>
  </Billboard>)}
 </div>

 <div className="ln-directions ln-directions-foot">
  {previous
   ?<a className="ln-direction" href={'#lesson/'+previous.id}><ArrowLeft size={15}/><span><small>Previous building</small>{previous.title}</span></a>
   :<span/>}
  {next&&<a className="ln-direction is-next" href={'#lesson/'+next.id}><span><small>Next building</small>{next.title}</span><ArrowRight size={15}/></a>}
 </div>
 </article>

 <aside className="ln-aside">
  <div className="ln-rank-sign">
   <h3><img src={art('rank'+l.rank)} alt=""/>{rankNames[l.rank-1]}</h3>
   <p>Rank {num(l.rank)} · {tiers[l.rank-1]} terrace</p>
   <button className="btn tint" onClick={quiz}>{done&&<CheckCircle2 size={17}/>}{resume?'Resume quiz':done?'Passed · Retake':'Take quiz · '+XP_PER_LESSON+' XP'}<ArrowRight size={16}/></button>
  </div>
  <h3 className="ln-terms-head">Key terms</h3>
  <div className="ln-term-signs">
   {l.terms.map(([term,defn])=><div key={term} className="ln-term-sign"><b>{term}</b><p>{defn}</p></div>)}
  </div>
  <div className="ln-transfer">
   <h3><Link2 size={17}/> Across the stack</h3>
   {related&&<a className="ln-transfer-sign" href={'#lesson/'+related.id}
     data-track={related.track} data-district={related.track} style={districtVars(related.track) as CSSProperties}>
    <span><small>{districtOf(related.track).district} · {names[related.track]}</small>{related.title}</span>
    <ArrowUpRight size={16}/></a>}
   <a className="ln-transfer-sign" href={'#labs/'+lab}>
    <span><small>Interactive lab</small>{labName(lab)}</span>
    <FlaskConical size={16}/></a>
  </div>
 </aside>
 </div>
 </div>
}
