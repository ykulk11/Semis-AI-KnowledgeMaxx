import {useEffect,useState} from 'react'
import {ArrowRight,Clock3,ChevronRight,ChevronDown,Check,LockKeyhole, Zap,CalendarDays} from 'lucide-react'
import {art,num,colors} from './assets'
import {tracks,getTrack,names,xpOf,rankOf,rankNames,tiers,dueIds,streak,course,dayOf,shift} from './engine'
import {Title,LessonSprite} from './shared'
import {useGame} from './state'
import {go} from './nav'
export {City as Dashboard} from './city'

export function Ranks(){
 const {user}=useGame()
 const rank=rankOf(user)
 return <div className="narrow">
  <Title title="Rank ladder" sub="Earn 50 XP the first time you pass a lesson and up to 50 XP each day in the daily challenge."/>
  <section className="panel ranks">{rankNames.map((name,i)=><a key={name} href={'#learn/all/'+(i+1)} className={'rank-item '+(i+1===rank?'current':'')}>
   <img alt="" src={art('rank'+(i+1))}/><div><span className="eyebrow">Rank {num(i+1)} · {600*i} XP</span>
   <h3>{name}</h3><p>{tiers[i]} · {course.filter(l=>l.rank===i+1&&user.passed.includes(l.id)).length}/12 passed</p></div>
   {rank>i+1?<Check className="mint"/>:rank===i+1?<span className="chip">Your rank</span>:<LockKeyhole size={17}/>}
   <ChevronRight size={17}/></a>)}</section>
   <p className="hint">Rank badges unlock with XP. You can study lessons at any rank.</p>
 </div>
}
function Countdown(){
 const [now,set]=useState(new Date())
 useEffect(()=>{const t=setInterval(()=>set(new Date()),1000);return()=>clearInterval(t)},[])
 const seconds=Math.ceil((new Date(shift(dayOf(now))+'T00:00:00').getTime()-now.getTime())/1000)
 return <span className="counter timer" title="Time until local midnight"><Clock3 size={14}/>{num(Math.floor(seconds/3600))}:{num(Math.floor(seconds/60)%60)}:{num(seconds%60)}</span>
}
export function Daily(){
 const {user,daily,today}=useGame()
 const result=user.dailies[today]
 const active=user.session?.mode==='daily'&&user.session.day===today
 return <section className="panel daily">
  <div className="row"><h2>Daily challenge</h2><Countdown/></div>
  <div className="daily-info">
   <img src={art('crate')} alt=""/>
   <div><h3>{result===undefined?'5 mixed questions':result+' / 5 correct'}</h3>
   <span className="reward"><Zap size={15} fill="currentColor"/>{result===undefined?'Up to 50 XP':'+'+result*10+' XP earned'}</span></div>
  </div>
  <button className="btn tint" onClick={result===undefined?daily:()=>go(active?'quiz':'practice')}>{result===undefined?active?'Resume challenge':'Start challenge':active?'See results':'More practice'} <ArrowRight size={17}/></button>
 </section>
}
export function Stats(){
 const {user,today}=useGame()
 return <div className="stats">
  {[[streak(user,today),'Day streak'],[xpOf(user),'Total XP'],[user.passed.length,'Lessons passed'],[dueIds(user,today).length,'Due for review']].map(([v,k])=><div className="panel" key={k}><strong>{v}</strong><p>{k}</p></div>)}
 </div>
}
export function Collection(){
 const {user}=useGame()
 return <section className="panel collection">
 <div className="row"><h2>Lesson collection</h2><b>{user.passed.length} / {course.length}</b></div>
 <p>Pass a quiz to light up its icon. Select any icon to open the lesson.</p>
 {tracks.map(t=><div className="shelf" key={t}>
 <a href={'#learn/'+t} style={{color:colors[t]}}>{names[t]}</a>
 <div>{getTrack(t).map(l=>{
  const done=user.passed.includes(l.id)
  return <a key={l.id} title={l.title} href={'#lesson/'+l.id} aria-label={l.title+(done?' · Passed':'')} data-track={t} className={done?'earned':''}>
  <LessonSprite lesson={l}/>
  </a>
 })}</div>
 </div>)}
 </section>
}
export function ProfileActivity(){
 const {user,today}=useGame()
 return <div className="panel activity"><h2><CalendarDays/> Last 28 days</h2>
 <div className="heatmap">{Array.from({length:28},(_,i)=>{
  const d=shift(today,i-27),n=user.activity[d]||0
  return <span key={d} title={d+' · '+n+' answers'} style={{background:n?'rgba(243,135,220,'+Math.min(1,.3+n/15)+')':''}}/>
 })}</div><p>Answer a question each day to keep your streak alive.</p></div>
}
export function ProfileLink(){
 return <a className="profile-link" aria-label="Your progress" href="#profile"><span className="avatar" style={{backgroundImage:'url('+art('runner')+')'}}/><ChevronDown size={15}/></a>
}
