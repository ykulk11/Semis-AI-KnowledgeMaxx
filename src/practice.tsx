import {useEffect,useState,type CSSProperties} from 'react'
import {ArrowRight,Check,Swords,History,X,CheckCircle2,Lightbulb,RotateCcw,BookOpen,Layers3,Shuffle,Flame,Construction} from 'lucide-react'
import {useGame} from './state'
import {course,tracks,names,dueIds,questionIds,shuffled,answer,getQuestion,score,tiers,xpOf,rankOf,rankNames,getTrack,districtProgress,cityProgress,XP_PER_RANK,begin} from './engine'
import type {Session} from './engine'
import type {Track} from './types'
import {districtOf,districtVars,hashSeed,seeded} from './districts'
import {art,num} from './assets'
import {LessonSprite,Back,LessonRow,DistrictScene,Billboard,Landmark} from './shared'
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
 const round=Math.min(count,pool.length)
 const [adjusted,showAdjustment]=useState(false)
 function setPool(t:string,r:number){
  const available=questionIds(course.filter(l=>(t==='all'||l.track===t)&&(!r||l.rank===r))).length
  showAdjustment(count>available&&available>0)
  if(count>available&&available>0)setCount([20,10,5,3].find(n=>n<=available)??available)
  else if(available>=3&&count<3)setCount(3)
  setTrack(t);setRank(r)
 }
 const next=Object.values(user.review).map(x=>x.due).sort()[0]
 const weak=Array.from(new Set(due.map(q=>getQuestion(q).lesson)))
 const active=user.session?.reward===undefined&&user.session&&(user.session.mode!=='daily'||user.session.day===today)
 const chosen=track==='all'?null:track as Track
 const sceneTrack=chosen??'systems'
 const shuttered=tracks.filter(t=>getTrack(t).length===0).length
 return <div className="wide arena">
 <DistrictScene track={sceneTrack} variant="strip" className="arena-hero"
  progress={chosen?districtProgress(chosen,user.passed).fraction:cityProgress(user.passed)}
  total={chosen?getTrack(chosen).length:course.length}
  sign={<div className="arena-marquee">
   <span className="arena-marquee-kicker">Midnight Arcade · Training grounds</span>
   <h1>Practice <em>arena</em></h1>
   <p>Test a weak spot or take on the daily challenge. Missed questions return for review.</p>
  </div>}>
  <Billboard track={sceneTrack} title={chosen?districtOf(chosen).district+' gate':'All city gates'}>
   <strong>{pool.length?pool.length+' questions on the street':'No questions here yet'}</strong>
   <span>{rank?'Rank '+num(rank)+' · '+tiers[rank-1]:'All ranks'}{pool.length?' · '+round+' per round':''}{!chosen&&shuttered?' · '+shuttered+' gates still under construction':''}</span>
  </Billboard>
 </DistrictScene>
 {active&&<a className="notice arena-resume" href="#quiz"><span>Resume {titles[user.session!.mode].toLowerCase()}</span><ArrowRight size={16}/></a>}
 <div className="practice-grid">
 <section className="builder arena-dock">
 <div className="row arena-dock-head"><h2><Swords size={22}/> Choose your gate</h2><span className="arena-dock-sub">Custom practice</span></div>
 <div role="group" aria-labelledby="arena-tracks" className="arena-options">
  <div className="row"><span id="arena-tracks">Learning track</span>
   <button className="arena-mix" aria-pressed={track==='all'} onClick={()=>setPool('all',rank)}><Shuffle size={14}/>All tracks</button>
  </div>
  <div className="arena-tiles arena-gates">{tracks.map(t=>{
   const def=districtOf(t),prog=districtProgress(t,user.passed),empty=prog.empty
   return <button key={t} data-track={t} data-district={t}
    className={'arena-tile arena-gate'+(empty?' is-empty':'')+(track===t?' is-chosen':'')}
    style={districtVars(t) as CSSProperties} aria-pressed={track===t} aria-disabled={empty||undefined}
    aria-label={def.district+' · '+names[t]+(empty?', under construction, opening soon':', '+prog.passed+' of '+prog.total+' lessons passed')}
    onClick={()=>{if(!empty)setPool(t,rank)}}>
    <img alt="" src={art(t)}/>
    <span className="gate-bulbs" aria-hidden="true"><i/><i/><i/><i/><i/></span>
    <span className="gate-copy">
     <strong>{def.district}</strong>
     <small>{names[t]}</small>
     <span className="gate-meta">{empty?<><Construction size={12}/> Opening soon</>:prog.passed+'/'+prog.total+' lit'}</span>
     {!empty&&<span className="gate-meter" aria-hidden="true"><i style={{width:(prog.fraction*100)+'%'}}/></span>}
    </span>
    {track===t&&<Check className="gate-check" size={17} strokeWidth={3}/>}
   </button>})}</div>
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
  {pool.length===0
   ?<p className="round-note" role="status">No questions at this gate and tier yet. Pick another gate or tier.</p>
   :adjusted&&<p className="round-note" role="status">Only {pool.length} questions match. This round is now {round} questions.</p>}
 </div>
 <button className="btn primary arena-start" disabled={pool.length===0} onClick={()=>start('drill',shuffled(pool).slice(0,round))}>
  {pool.length?'Start practice · '+round+' questions':'Gate closed'} <ArrowRight size={16}/>
 </button>
 <p className="hint">Earn XP in lessons and daily challenges. Practice builds recall. In a round, keys 1–3 answer and Enter advances.</p>
 </section>
 <aside><Daily/><section className="panel review arena-kiosk">
 <div className="row"><h2><History size={21}/>Spaced review</h2>{due.length>0&&<span className="arena-due-sign">{due.length} due</span>}</div>
 <div className="arena-review"><img src={art('scout')} alt=""/>
 <p>{due.length?due.length+' due now. Correct answers come back after 1, 3, 7, 14, 30 and 90 days.':next?'All caught up. Next review on '+new Date(next+'T12:00:00').toLocaleDateString()+'.':'Your queue starts when you answer a quiz question.'}</p>
 </div>
 <button className="btn secondary" disabled={!due.length} onClick={()=>start('review',due.slice(0,15))}>{due.length?'Review '+Math.min(due.length,15)+' now':'No reviews due'}<ArrowRight size={16}/></button></section></aside>
 </div>
 {weak.length>0&&<><h2 className="spaced arena-repair-title">Revisit these lessons</h2><div className="arena-repair">{weak.map(l=><LessonRow key={l.id} lesson={l} detail={false}/>)}</div></>}
 </div>
}
function Flight({s}:{s:Session}){
 const distance=100*s.answers.length/s.ids.length
 return <div className="arena-flight" role="img" aria-label={s.answers.length+' of '+s.ids.length+' answered, '+score(s)+' correct'}>
  <div className="arena-path">
   <i style={{width:distance+'%'}}/>
   {s.ids.map((id,i)=><b key={id} className={s.answers[i]?s.answers[i]===1?'hit':'missed':i===s.index?'now':''}/>)}
   <img className="arena-pilot" alt="" src={art('scout')} style={{left:distance+'%'}}/>
  </div>
  <img className="arena-goal" alt="" src={art('crate')}/>
 </div>
}
export function Quiz(){
 const {user,today,set}=useGame()
 const s=user.session
 const [burst,setBurst]=useState(0)
 /* Feedback bursts ride the existing sq-reward events (effects.tsx
    QuestFeedback fires 'answer' on a correct answer); the pixel canvas
    and sfx already listen, this just lights the cabinet to match. */
 useEffect(()=>{
  const on=(e:Event)=>{if((e as CustomEvent).detail==='answer')setBurst(b=>b+1)}
  window.addEventListener('sq-reward',on)
  return ()=>window.removeEventListener('sq-reward',on)
 },[])
 useEffect(()=>{
  if(!s||s.index>=s.ids.length)return
  const onKey=(e:KeyboardEvent)=>{
   if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
   const target=e.target as HTMLElement|null
   if(target?.closest('input,textarea,select,[contenteditable]'))return
   if(document.querySelector('dialog[open]'))return
   const choice=s.answers[s.index]
   if(!choice&&['1','2','3'].includes(e.key)){
    e.preventDefault()
    set(answer(user,s.order[s.index][Number(e.key)-1],today))
   }else if(choice&&e.key==='Enter'){
    const interactive=target?.closest('a,button')
    if(interactive&&!interactive.classList.contains('arena-next'))return
    e.preventDefault()
    set({...user,session:{...s,index:s.index+1}})
    window.scrollTo(0,0)
   }
  }
  window.addEventListener('keydown',onKey)
  return ()=>window.removeEventListener('keydown',onKey)
 },[s,user,today,set])
 if(!s)return <Practice/>
 if(s.index===s.ids.length)return <Result s={s}/>
 const {lesson:l,quiz:q}=getQuestion(s.ids[s.index])
 const choice=s.answers[s.index]
 const correct=choice===1
 let combo=0
 for(let i=s.answers.length-1;i>=0&&s.answers[i]===1;i--)combo++
 function forward(){
  if(!s||!choice)return
  set({...user,session:{...s,index:s.index+1}})
  window.scrollTo(0,0)
 }
 return <div className="narrow quiz arena-quiz" data-district={l.track} style={districtVars(l.track) as CSSProperties}>
 <div className="row arena-quiz-top"><Back label={s.mode==='lesson'?l.title:'Practice'} to={s.mode==='lesson'?'lesson/'+l.id:'practice'}/><span className="arena-mode-sign">{titles[s.mode]}</span></div>
 <div className="cabinet" data-state={choice?correct?'hit':'miss':'open'}
  style={{'--combo':Math.min(combo,6)} as CSSProperties}>
 {burst>0&&<span key={burst} className="arena-burst" aria-hidden="true">{Array.from({length:14},(_,i)=><i key={i} style={{'--a':(i*360/14)+'deg','--d':(64+(i%4)*22)+'px'} as CSSProperties}/>)}</span>}
 <Flight s={s}/>
 <div className="row arena-cabinet-row">
  <span className="arena-district-sign">{districtOf(l.track).district} · {names[l.track]}</span>
  {combo>=2&&<span className="arena-combo" role="status"><Flame size={14} fill="currentColor"/>{combo} streak</span>}
  <span className="counter">{score(s)} correct · {s.index+1}/{s.ids.length}</span>
 </div>
 <div className="arena-billboard-q">
  <span className="arena-billboard-tag">{titles[s.mode]} · Question {s.index+1}</span>
  <h2 aria-live="polite">{q[0]}</h2>
 </div>
 <div className="arena-signs">
 {s.order[s.index].map((n,i)=><button key={s.index+'-'+i} data-track={l.track} data-district={l.track} disabled={!!choice}
  className={'answer arena-sign '+(choice?n===1?'right':n===choice?'wrong':'dim':'')}
  aria-label={'Answer '+'ABC'[i]+': '+q[n]}
  onClick={()=>set(answer(user,n,today))}>
  <span className="sign-letter" aria-hidden="true">{'ABC'[i]}</span>
  <span className="sign-text">{q[n]}</span>
  {choice?(n===1?<Check aria-label="Correct answer"/>:choice===n?<X aria-label="Your answer"/>:null)
   :<kbd aria-hidden="true">{i+1}</kbd>}
 </button>)}
 </div>
 {!!choice&&<div className={'feedback arena-placard '+(correct?'is-hit':'is-miss')} aria-live="polite">
 <h3 className={correct?'mint':'amber'}><Lightbulb size={19}/>{correct?(combo>=2?'Correct · '+combo+' in a row':'Correct'):'Added to review'}</h3><p>{q[4]}</p>
 <button autoFocus className="btn primary arena-next" onClick={forward}>{s.index===s.ids.length-1?'See results':'Next question'}<ArrowRight size={17}/></button></div>}
 <p className="arena-keys" aria-hidden="true"><kbd>1</kbd>–<kbd>3</kbd> answer · <kbd>Enter</kbd> advance</p>
 </div></div>
}
function Celebration({s}:{s:Session}){
 const {user}=useGame()
 const first=getQuestion(s.ids[0]).lesson
 return <div className="arena-skyline">
  <Landmark track={first.track} progress={districtProgress(first.track,user.passed).fraction} className="arena-sky-landmark"/>
  <div className="arena-towers" aria-hidden="true">{s.ids.map((id,i)=>{
   const t=getQuestion(id).lesson.track,rand=seeded(hashSeed(id))
   return <i key={id} data-district={t} className={'arena-tower '+(s.answers[i]===1?'lit':'dark')}
    style={{height:(42+rand()*56)+'%',animationDelay:(i*90)+'ms',...districtVars(t)} as CSSProperties}><b/></i>
  })}</div>
  <div className="arena-streetline" aria-hidden="true"/>
 </div>
}
function Result({s}:{s:Session}){
 const {user,set,today}=useGame()
 const rank=rankOf(user),total=score(s),l=getQuestion(s.ids[0]).lesson,lesson=s.mode==='lesson',passed=total>=2
 const route=getTrack(l.track),cut=route.indexOf(l)+1
 const next=[...route.slice(cut),...route.slice(0,cut)].find(stop=>!user.passed.includes(stop.id))
 const promoted=Boolean(s.reward&&Math.floor((xpOf(user)-s.reward)/XP_PER_RANK)<rank-1)
 const missed=s.ids.filter((_,i)=>s.answers[i]!==1)
 const retry=()=>set({...user,session:begin(s.mode,s.ids,today)})
 const close=(where:string)=>{set({...user,session:undefined});go(where)}
 return <div className="narrow arena-result" data-district={l.track} style={districtVars(l.track) as CSSProperties}>
 <div className={'panel result'+(promoted?' promoted':'')}>
 <Celebration s={s}/>
 <img className="arena-result-badge" width="96" src={art(s.mode==='daily'&&!promoted?'crate':'rank'+rank)} alt=""/>
 <div className="eyebrow">{titles[s.mode]}</div><h1>{promoted?'Rank up!':lesson?(passed?'Lesson passed':'Take another run'):s.mode==='daily'?'Challenge complete':'Round complete'}</h1>
 {promoted&&<h2 className="mint">{rankNames[rank-1]}</h2>}<p>{total} / {s.ids.length} correct {s.reward? ' · +'+s.reward+' XP':''} · {rankNames[rank-1]}</p>
 {lesson&&passed&&<p className="next-local">{next?'Up next in '+names[l.track]+' · '+next.title:names[l.track]+' complete. Pick a new district on the city map.'}</p>}
 {!!s.reward&&<span className="xp-pop">+{s.reward} XP</span>}<div className="actions">{lesson&&!passed?<button className="btn primary" onClick={retry}><RotateCcw size={16}/>Retry lesson</button>:<button className="btn primary" onClick={()=>close(lesson&&next?'lesson/'+next.id:'home')}>{lesson&&next?'Next lesson':'City map'}<ArrowRight size={16}/></button>}
 {lesson&&!!s.reward&&<a className="btn secondary" href="#profile"><span style={{width:28}}><LessonSprite lesson={l}/></span>View collection</a>}
 <button className="btn secondary" onClick={()=>close(lesson?'lesson/'+l.id:'practice')}>{lesson?'Read lesson':'Practice arena'}</button></div></div>
 {missed.length>0?<><h2 className="spaced arena-repair-title">Review your misses</h2>{missed.map(id=>{const {lesson,quiz}=getQuestion(id);return <section className="panel miss arena-miss" key={id} data-district={lesson.track} style={districtVars(lesson.track) as CSSProperties}><span className="arena-miss-tag">{districtOf(lesson.track).district} · {names[lesson.track]}</span><h3>{quiz[0]}</h3><p className="mint"><CheckCircle2 size={16}/>{quiz[1]}</p><p>{quiz[4]}</p><a className="text-link" href={'#lesson/'+lesson.id}><BookOpen size={16}/>{lesson.title}</a></section>})}</>:null}
 </div>
}
