import {useEffect,useState} from 'react'
import {ArrowRight,Trophy,Clock3,ChevronRight,ChevronDown,Radio,Check,LockKeyhole, Zap,CalendarDays} from 'lucide-react'
import {art,colors,num,icons} from './assets'
import {nextLesson,xpOf,rankOf,rankNames,tiers,tracks,names,getTrack,dueIds,streak,course,dayOf,shift} from './engine'
import type {Track} from './types'
import {Bar,Title} from './shared'
import {useGame} from './state'
import {NewsList} from './intel'
import {go} from './nav'
import {Landscape} from './effects'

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
function Hero(){
 const {user}=useGame()
 const rank=rankOf(user),xp=xpOf(user),next=nextLesson(user)
 const start=user.reading||user.passed.length
 const max=rank===rankNames.length
 return <section className="hero" style={{backgroundImage:'url('+art('horizon')+')'}}>
 <Landscape/><div className="hero-content">
  <div className="rank-info">
   <a href="#ranks" aria-label="View rank ladder"><img className="crest" src={art('rank'+rank)} alt=""/></a>
   <div><div className="eyebrow">Rank {num(rank)}</div><h1>{rankNames[rank-1]}</h1></div>
  </div>
  <div className="rank-progress">
   <div className="row"><span><b>{xp.toLocaleString()}</b>{!max&&' / '+(rank*600).toLocaleString()} XP</span>
   <span>{max?'Max rank':<>Next <ChevronRight size={14}/><strong>{rankNames[rank]}</strong></>}</span></div>
   <Bar percent={max?100:(xp%600)/6}/>
  </div>
  <div className="hero-buttons">
   <a className="btn primary" href={next?'#lesson/'+next.id:'#practice'}>{!next?'Practice':start?'Continue learning':'Start learning'} <ArrowRight size={18}/></a>
   <a className="btn secondary" href="#ranks"><Trophy size={17}/>Rank ladder</a>
  </div>
 </div>
 </section>
}
function TrackCard({track:t,i}:{track:Track,i:number}){
 const {user}=useGame()
 const Icon=icons[t],ls=getTrack(t),n=ls.filter(l=>user.passed.includes(l.id)).length
 return <a href={'#learn/'+t} className="track-card" data-track={t} aria-label={names[t]+' · '+n+' of '+ls.length+' lessons passed'}>
  <img src={art(t)} alt=""/>
  <div className="track-fade"/>
  <div className="track-content">
   <span className="eyebrow" style={{color:colors[t]}}><Icon size={17}/> Track {num(i+1)}</span>
   <h3>{names[t]}</h3>
   <span className="counter">{n} / {ls.length} lessons</span>
   <Bar percent={100*n/(ls.length||1)} color={colors[t]}/>
  </div>
 </a>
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
   <img src={art('chest')} alt=""/>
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
export function ProfileActivity(){
 const {user,today}=useGame()
 return <div className="panel activity"><h2><CalendarDays/> Last 28 days</h2>
 <div className="heatmap">{Array.from({length:28},(_,i)=>{
  const d=shift(today,i-27),n=user.activity[d]||0
  return <span key={d} title={d+' · '+n+' answers'} style={{background:n?'rgba(86,236,184,'+Math.min(1,.3+n/15)+')':''}}/>
 })}</div><p>Answer a question each day to keep your streak alive.</p></div>
}
export function Dashboard(){
 const {today,user}=useGame()
 const n=dueIds(user,today).length
 const resume=user.session&&user.session.reward===undefined&&(user.session.mode!=='daily'||user.session.day===today)
 return <>
 <Hero/>
 {Boolean(n||resume)&&<a className="notice" href={resume?'#quiz':'#practice'}>{resume?'Resume your quiz · Question '+(user.session!.index+1)+' of '+user.session!.ids.length:n+' question'+(n===1?' is':'s are')+' due for review'}<ArrowRight size={17}/></a>}
 <div className="dashboard">
  <section className="track-section">
   <div className="row section-header"><h2>Learning tracks</h2><a href="#learn" className="text-link">All lessons <ArrowRight size={16}/></a></div>
   <div className="track-grid">{tracks.map((t,i)=><TrackCard key={t} track={t} i={i}/>)}</div>
  </section>
  <aside><Daily/><section className="panel preview-news">
  <div className="row"><h2><Radio className="mint" size={21}/> Latest intel</h2><a className="text-link" href="#intel">View all <ChevronRight size={16}/></a></div>
  <NewsList small/>
  </section></aside>
 </div></>
}
export function ProfileLink(){
 return <a className="profile-link" aria-label="Your progress" href="#profile"><span className="avatar" style={{backgroundImage:'url('+art('horizon')+')'}}/><ChevronDown size={15}/></a>
}
