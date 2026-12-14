import {useState,type CSSProperties} from 'react'
import {ArrowRight, Check, Swords, History, X, CheckCircle2, Lightbulb, RotateCcw,BookOpen,Layers3,Shuffle} from 'lucide-react'
import {useGame} from './state'
import {course, tracks,names,dueIds,questionIds,begin,shuffled,answer,getQuestion,score,tiers,xpOf,rankOf,rankNames,getTrack} from './engine'
import type {Session} from './engine'
import {art,colors,num} from './assets'
import {LessonSprite,Title,Back,LessonRow} from './shared'
import {Daily} from './dashboard'
import {go} from './nav'
import './arena.css'

const titles={lesson:'Lesson quiz',drill:'Practice round',review:'Review',daily:'Daily challenge'}
export function Practice(){
 const {user,today,start}=useGame()
 const [track,setTrack]=useState('all')
 const [rank,setRank]=useState(rankOf(user))
 const [count,setCount]=useState(5)
 const due=dueIds(user,today)
 const pool=questionIds(course.filter(l=>(track==='all'||l.track===track)&&(!rank||l.rank===rank)))
 const [adjusted,showAdjustment]=useState(false)
 function setPool(t:string,r:number){
  const available=questionIds(course.filter(l=>(t==='all'||l.track===t)&&(!r||l.rank===r))).length
  showAdjustment(count>available)
  if(count>available)setCount(5)
  setTrack(t);setRank(r)
 }
 const next=Object.values(user.review).map(x=>x.due).sort()[0]
 const weak=Array.from(new Set(due.map(q=>getQuestion(q).lesson)))
 const active=user.session?.reward===undefined&&user.session&&(user.session.mode!=='daily'||user.session.day===today)
 return <div className="wide arena">
 <Title title="Practice arena" sub="Test a weak spot or take on the daily challenge. Missed questions return for review."/>
 {active&&<a className="notice" href="#quiz">Resume {titles[user.session!.mode].toLowerCase()} <ArrowRight size={16}/></a>}
 <div className="practice-grid">
 <section className="panel builder">
 <h2><Swords size={22}/> Custom practice</h2>
 <div role="group" aria-labelledby="arena-tracks" className="arena-options">
  <div className="row"><span id="arena-tracks">Learning track</span>
   <button className="arena-mix" aria-pressed={track==='all'} onClick={()=>setPool('all',rank)}><Shuffle size={14}/>All tracks</button>
  </div>
  <div className="arena-tiles">{tracks.map(t=>
   <button key={t} data-track={t} className="arena-tile" style={{'--tint':colors[t]} as CSSProperties} aria-pressed={track===t} onClick={()=>setPool(t,rank)}>
    <img alt="" src={art(t)}/><span>{names[t]}</span>{track===t&&<Check size={17} strokeWidth={3}/>}
   </button>)}</div>
 </div>
 <div role="group" aria-labelledby="arena-difficulty" className="arena-options">
  <div className="row"><span id="arena-difficulty">Difficulty</span><span aria-live="polite">{rank?tiers[rank-1]:'All ranks'}</span></div>
  <div className="arena-ranks">{['All ranks',...tiers].map((tier,n)=>
   <button key={tier} className="arena-rank" title={tier} aria-label={n?'Rank '+n+' · '+tier:tier} aria-pressed={rank===n} onClick={()=>setPool(track,n)}>
    {n?<img alt="" src={art('rank'+n)}/>:<Layers3 size={24}/>}{n?num(n):'All'}
   </button>)}</div>
 </div>
 <div role="group" aria-labelledby="arena-questions" className="arena-options">
  <div className="row"><span id="arena-questions">Questions</span><span aria-live="polite">{pool.length} available</span></div>
  <div className="arena-count">{[3,5,10,20].map(n=><button key={n} disabled={pool.length<n} aria-pressed={count===n} onClick={()=>{setCount(n);showAdjustment(false)}}>{n}</button>)}</div>
  {adjusted&&<p className="round-note" role="status">Only {pool.length} questions match. This round is now {count} questions.</p>}
 </div>
 <button className="btn primary" onClick={()=>start('drill',shuffled(pool).slice(0,count))}>Start practice · {count} questions <ArrowRight size={16}/></button>
 <p className="hint">Earn XP in lessons and daily challenges. Practice builds recall.</p>
 </section>
 <aside><Daily/><section className="panel review"><h2><History size={21}/>Spaced review</h2>
 <div className="arena-review"><img src={art('scout')} alt=""/>
 <p>{due.length?due.length+' due now. Correct answers come back after 1, 3, 7, 14, 30 and 90 days.':next?'All caught up. Next review on '+new Date(next+'T12:00:00').toLocaleDateString()+'.':'Your queue starts when you answer a quiz question.'}</p>
 </div>
 <button className="btn secondary" disabled={!due.length} onClick={()=>start('review',due.slice(0,15))}>{due.length?'Review '+Math.min(due.length,15)+' now':'No reviews due'}<ArrowRight size={16}/></button></section></aside>
 </div>
 {weak.length>0&&<><h2 className="spaced">Revisit these lessons</h2><div className="panel results">{weak.map(l=><LessonRow key={l.id} lesson={l} detail={false}/>)}</div></>}
 </div>
}
function Flight({s}:{s:Session}){
 const distance=100*s.answers.length/s.ids.length
 return <div className="arena-flight" role="img" aria-label={s.answers.length+' of '+s.ids.length+' answered, '+score(s)+' correct'}>
  <div className="arena-path">
   <i style={{width:distance+'%'}}/>
   {s.ids.map((id,i)=><b key={id} className={s.answers[i]?s.answers[i]===1?'hit':'missed':''}/>)}
   <img className="arena-pilot" alt="" src={art('scout')} style={{left:distance+'%'}}/>
  </div>
  <img className="arena-goal" alt="" src={art('crate')}/>
 </div>
}
export function Quiz(){
 const {user,today,set}=useGame()
 const s=user.session
 if(!s)return <Practice/>
 if(s.index===s.ids.length)return <Result s={s}/>
 const {lesson:l,quiz:q}=getQuestion(s.ids[s.index])
 const choice=s.answers[s.index]
 const correct=choice===1
 function forward(){
  if(!s||!choice)return
  set({...user,session:{...s,index:s.index+1}})
  window.scrollTo(0,0)
 }
 return <div className="narrow quiz arena-quiz">
 <div className="row"><Back label={s.mode==='lesson'?l.title:'Practice'} to={s.mode==='lesson'?'lesson/'+l.id:'practice'}/><span className="hint">{titles[s.mode]}</span></div>
 <div className="panel exam">
 <Flight s={s}/>
 <div className="row"><span className="eyebrow" style={{color:colors[l.track]}}>{names[l.track]}</span><span className="counter">{score(s)} correct · {s.index+1}/{s.ids.length}</span></div>
 <h2 aria-live="polite">{q[0]}</h2>
 {s.order[s.index].map((n,i)=><button key={s.index+'-'+i} data-track={l.track} disabled={!!choice} className={'answer '+(choice?n===1?'right':n===choice?'wrong':'':'')} onClick={()=>set(answer(user,n,today))}><span>{'ABC'[i]}</span>{q[n]}{choice&&(n===1?<Check aria-label="Correct answer"/>:choice===n?<X aria-label="Your answer"/>:null)}</button>)}
 {!!choice&&<div className="feedback" aria-live="polite"><h3 className={correct?'mint':'amber'}><Lightbulb size={19}/>{correct?'Correct':'Added to review'}</h3><p>{q[4]}</p>
 <button autoFocus className="btn primary" onClick={forward}>{s.index===s.ids.length-1?'See results':'Next question'}<ArrowRight size={17}/></button></div>}
 </div></div>
}
function Result({s}:{s:Session}){
 const {user,set,today}=useGame()
 const rank=rankOf(user),total=score(s),l=getQuestion(s.ids[0]).lesson,lesson=s.mode==='lesson',passed=total>=2
 const route=getTrack(l.track),cut=route.indexOf(l)+1
 const next=[...route.slice(cut),...route.slice(0,cut)].find(stop=>!user.passed.includes(stop.id))
 const promoted=Boolean(s.reward&&Math.floor((xpOf(user)-s.reward)/600)<rank-1)
 const missed=s.ids.filter((_,i)=>s.answers[i]!==1)
 const retry=()=>set({...user,session:begin(s.mode,s.ids,today)})
 const close=(where:string)=>{set({...user,session:undefined});go(where)}
 return <div className="narrow arena-result"><div className={'panel result'+(promoted?' promoted':'')}>
 <img width="112" src={art(s.mode==='daily'&&!promoted?'crate':'rank'+rank)} alt=""/>
 <div className="eyebrow">{titles[s.mode]}</div><h1>{promoted?'Rank up!':lesson?(passed?'Lesson passed':'Take another run'):s.mode==='daily'?'Challenge complete':'Round complete'}</h1>
 {promoted&&<h2 className="mint">{rankNames[rank-1]}</h2>}<p>{total} / {s.ids.length} correct {s.reward? ' · +'+s.reward+' XP':''} · {rankNames[rank-1]}</p>
 {lesson&&passed&&<p className="next-local">{next?'Up next in '+names[l.track]+' · '+next.title:names[l.track]+' complete. Pick a new district on the city map.'}</p>}
 {!!s.reward&&<span className="xp-pop">+{s.reward} XP</span>}<div className="actions">{lesson&&!passed?<button className="btn primary" onClick={retry}><RotateCcw size={16}/>Retry lesson</button>:<button className="btn primary" onClick={()=>close(lesson&&next?'lesson/'+next.id:'home')}>{lesson&&next?'Next lesson':'City map'}<ArrowRight size={16}/></button>}
 {lesson&&!!s.reward&&<a className="btn secondary" href="#profile"><span style={{width:28}}><LessonSprite lesson={l}/></span>View collection</a>}
 <button className="btn secondary" onClick={()=>close(lesson?'lesson/'+l.id:'practice')}>{lesson?'Read lesson':'Practice arena'}</button></div></div>
 {missed.length>0?<><h2 className="spaced">Review your misses</h2>{missed.map(id=>{const {lesson,quiz}=getQuestion(id);return <section className="panel miss" key={id}><h3>{quiz[0]}</h3><p className="mint"><CheckCircle2 size={16}/>{quiz[1]}</p><p>{quiz[4]}</p><a className="text-link" href={'#lesson/'+lesson.id}><BookOpen size={16}/>{lesson.title}</a></section>})}</>:null}
 </div>
}
