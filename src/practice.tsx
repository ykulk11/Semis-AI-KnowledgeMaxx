import {useState} from 'react'
import {ArrowRight, Check, Swords, History, X, CheckCircle2, Lightbulb, RotateCcw,BookOpen} from 'lucide-react'
import {useGame} from './state'
import {course, tracks,names,dueIds,questionIds,begin,shuffled,answer,getQuestion,score,tiers,xpOf,rankOf,rankNames,nextLesson} from './engine'
import type {Session} from './engine'
import {art,colors,num} from './assets'
import {Title, Bar,Back,LessonRow} from './shared'
import {Daily} from './dashboard'
import {go} from './nav'

const titles={lesson:'Lesson quiz',drill:'Practice round',review:'Review',daily:'Daily challenge'}
export function Practice(){
 const {user,today,start}=useGame()
 const [track,setTrack]=useState('all')
 const [rank,setRank]=useState(String(rankOf(user)))
 const [count,setCount]=useState(5)
 const due=dueIds(user,today)
 const pool=questionIds(course.filter(l=>(track==='all'||l.track===track)&&(rank==='all'||l.rank===+rank)))
 const next=Object.values(user.review).map(x=>x.due).sort()[0]
 const weak=Array.from(new Set(due.map(q=>getQuestion(q).lesson)))
 const active=user.session?.reward===undefined&&user.session&&(user.session.mode!=='daily'||user.session.day===today)
 return <div className="wide">
 <Title title="Practice arena" sub="Test a weak spot or take on the daily challenge. Missed questions return for review."/>
 {active&&<a className="notice" href="#quiz">Resume {titles[user.session!.mode].toLowerCase()} <ArrowRight size={16}/></a>}
 <div className="practice-grid">
 <section className="panel builder"><h2><Swords className="mint" size={21}/> Custom practice</h2>
 <label>Learning track<select value={track} onChange={e=>setTrack(e.target.value)}><option value="all">All tracks</option>{tracks.map(t=><option key={t} value={t}>{names[t]}</option>)}</select></label>
 <label>Difficulty<select value={rank} onChange={e=>setRank(e.target.value)}><option value="all">All ranks</option>{tiers.map((t,i)=><option key={t} value={i+1}>{num(i+1)} · {t}</option>)}</select></label>
 <fieldset><legend>Questions</legend><div className="tabs">{[3,5,10,20].map(n=><button key={n} disabled={pool.length<n} className={Math.min(count,pool.length)===n||(n===5&&pool.length<count&&pool.length===6)?'selected':''} onClick={()=>setCount(n)}>{n}</button>)}</div></fieldset>
 <button className="btn primary" onClick={()=>start('drill',shuffled(pool).slice(0,count>pool.length?5:count))}>Start practice <ArrowRight size={16}/></button>
 <p className="hint">Practice builds recall. Earn XP in lessons and daily challenges.</p>
 </section>
 <aside><Daily/><section className="panel review"><h2><History className="mint" size={21}/>Spaced review</h2>
 <p>{due.length?due.length+' due now. Correct answers come back after 1, 3, 7, 14, 30 and 90 days.':next?'All caught up. Next review on '+new Date(next+'T12:00:00').toLocaleDateString()+'.':'Your queue starts when you answer a quiz question.'}</p>
 <button className="btn secondary" disabled={!due.length} onClick={()=>start('review',due.slice(0,15))}>{due.length?'Review '+Math.min(due.length,15)+' now':'No reviews due'}<ArrowRight size={16}/></button></section></aside>
 </div>
 {weak.length>0&&<><h2 className="spaced">Revisit these lessons</h2><div className="panel results">{weak.map(l=><LessonRow key={l.id} lesson={l} detail={false}/>)}</div></>}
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
 return <div className="narrow quiz">
 <div className="row"><Back label={s.mode==='lesson'?l.title:'Practice'} to={s.mode==='lesson'?'lesson/'+l.id:'practice'}/><span className="hint">{titles[s.mode]}</span></div>
 <div className="panel exam"><div className="row"><span className="eyebrow" style={{color:colors[l.track]}}>{names[l.track]}</span><span className="counter">{s.index+1} / {s.ids.length}</span></div>
 <Bar percent={(s.index+Number(!!choice))/s.ids.length*100}/>
 <h2>{q[0]}</h2>
 {s.order[s.index].map((n,i)=><button key={s.index+'-'+i} disabled={!!choice} className={'answer '+(choice?n===1?'right':n===choice?'wrong':'':'')} onClick={()=>set(answer(user,n,today))}><span>{'ABC'[i]}</span>{q[n]}{choice&&(n===1?<Check/>:choice===n?<X/>:null)}</button>)}
 {!!choice&&<div className="feedback" aria-live="polite"><h3 className={correct?'mint':'amber'}><Lightbulb size={19}/>{correct?'Correct':'Added to review'}</h3><p>{q[4]}</p>
 <button autoFocus className="btn primary" onClick={forward}>{s.index===s.ids.length-1?'See results':'Next question'}<ArrowRight size={17}/></button></div>}
 </div></div>
}
function Result({s}:{s:Session}){
 const {user,set,today}=useGame()
 const rank=rankOf(user),total=score(s),l=getQuestion(s.ids[0]).lesson,lesson=s.mode==='lesson',passed=total>=2
 const next=nextLesson(user)
 const promoted=Boolean(s.reward&&Math.floor((xpOf(user)-s.reward)/600)<rank-1)
 const missed=s.ids.filter((_,i)=>s.answers[i]!==1)
 const retry=()=>set({...user,session:begin(s.mode,s.ids,today)})
 const close=(where:string)=>{set({...user,session:undefined});go(where)}
 return <div className="narrow"><div className={'panel result'+(promoted?' promoted':'')}>
 <img width="112" src={art(s.mode==='daily'&&!promoted?'chest':'rank'+rank)} alt=""/>
 <div className="eyebrow">{titles[s.mode]}</div><h1>{promoted?'Rank up!':lesson?(passed?'Lesson passed':'Take another run'):s.mode==='daily'?'Challenge complete':'Round complete'}</h1>
 {promoted&&<h2 className="mint">{rankNames[rank-1]}</h2>}<p>{total} / {s.ids.length} correct {s.reward? ' · +'+s.reward+' XP':''} · {rankNames[rank-1]}</p>
 {!!s.reward&&<span className="xp-pop">+{s.reward} XP</span>}<div className="actions">{lesson&&!passed?<button className="btn primary" onClick={retry}><RotateCcw size={16}/>Retry lesson</button>:<button className="btn primary" onClick={()=>close(lesson&&next?'lesson/'+next.id:'home')}>{lesson&&next?'Next lesson':'Dashboard'}<ArrowRight size={16}/></button>}
 <button className="btn secondary" onClick={()=>close(lesson?'lesson/'+l.id:'practice')}>{lesson?'Read lesson':'Practice arena'}</button></div></div>
 {missed.length>0?<><h2 className="spaced">Review your misses</h2>{missed.map(id=>{const {lesson,quiz}=getQuestion(id);return <section className="panel miss" key={id}><h3>{quiz[0]}</h3><p className="mint"><CheckCircle2 size={16}/>{quiz[1]}</p><p>{quiz[4]}</p><a className="text-link" href={'#lesson/'+lesson.id}><BookOpen size={16}/>{lesson.title}</a></section>})}</>:null}
 </div>
}
