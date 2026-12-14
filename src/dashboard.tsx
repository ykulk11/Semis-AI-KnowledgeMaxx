import {useEffect,useState} from 'react'
import type {CSSProperties} from 'react'
import {ArrowRight,Clock3,ChevronRight,ChevronDown,Check,LockKeyhole,Zap,CalendarDays,
 Flame,GraduationCap,History,Trophy,Construction} from 'lucide-react'
import {art,num,icons} from './assets'
import {tracks,getTrack,names,xpOf,rankOf,rankNames,tiers,dueIds,streak,course,dayOf,shift,
 districtProgress,XP_PER_LESSON,XP_PER_RANK,XP_PER_DAILY,DAILY_SIZE} from './engine'
import {districtOf,districtVars,hashSeed} from './districts'
import {LessonSprite,SkylineStrip} from './shared'
import {useGame} from './state'
import {go} from './nav'
import './dashboard.css'
export {City as Dashboard} from './city'

/**
 * Dashboard surfaces as in-world city furniture (Phase 2):
 * ranks are ascending terraces/towers, the daily is a mission
 * billboard, stats are telemetry signage, the collection is a trophy
 * skyline (one scene-engine strip per district, lesson icons as lit
 * buildings), and activity is a 28-building skyline of answer days.
 * No .panel boxes; styling lives in dashboard.css under .db-*.
 * Behavior, links and XP math are unchanged from the boxed version;
 * totals are derived from the course so 10 districts / 130 lessons
 * (or any future count) need no edits here.
 */

/* ---------------- Ranks: ascending city terraces ---------------- */

export function Ranks(){
 const {user}=useGame()
 const rank=rankOf(user),xp=xpOf(user)
 const into=xp-(rank-1)*XP_PER_RANK
 const maxed=rank>=rankNames.length
 return <div className="narrow db-ranks-page">
  <header className="db-ranks-head">
   <span className="db-kicker">Hall of Fame · Skyline terraces</span>
   <h1>Rank <em>ladder</em></h1>
   <p>Earn {XP_PER_LESSON} XP the first time you pass a lesson and up to {DAILY_SIZE*XP_PER_DAILY} XP each day in the daily challenge. Each terrace is a rank: climb the skyline as its windows light.</p>
   <div className="db-ranks-meter" role="img"
    aria-label={maxed
     ?'Rank '+rank+', '+rankNames[rank-1]+', '+xp+' XP, top terrace reached'
     :'Rank '+rank+', '+rankNames[rank-1]+', '+xp+' XP, '+(XP_PER_RANK-into)+' XP to rank '+(rank+1)}>
    <span className="db-ranks-meter-label">
     <b>{rankNames[rank-1]}</b>
     <span>{xp} XP{maxed?' · top terrace':' · '+(XP_PER_RANK-into)+' XP to '+rankNames[rank]}</span>
    </span>
    <span className="db-ranks-meter-track" aria-hidden="true">
     <i style={{width:(maxed?100:Math.round(into/XP_PER_RANK*100))+'%'}}/>
    </span>
   </div>
  </header>
  <section className="db-terraces" aria-label="Ranks">
   {rankNames.map((name,i)=>{
    const tier=course.filter(l=>l.rank===i+1)
    const passed=tier.filter(l=>user.passed.includes(l.id)).length
    const state=rank>i+1?'is-passed':rank===i+1?'is-current':'is-locked'
    return <a key={name} href={'#learn/all/'+(i+1)}
     className={'db-terrace '+state}
     style={{'--db-step':i,'--db-lit':tier.length?passed/tier.length:0} as CSSProperties}
     aria-current={rank===i+1?'true':undefined}
     aria-label={'Rank '+(i+1)+', '+name+', '+tiers[i]+', '+passed+' of '+tier.length+' lessons passed'+(rank===i+1?', your rank':rank>i+1?', reached':', locked until '+(XP_PER_RANK*i)+' XP')}>
     <span className="db-terrace-tower" aria-hidden="true">
      <i className="db-terrace-windows"/><i className="db-terrace-lit"/>
      {rank===i+1&&<i className="db-terrace-beacon"/>}
     </span>
     <img className="db-terrace-badge" alt="" src={art('rank'+(i+1))}/>
     <span className="db-terrace-copy">
      <span className="db-kicker">Rank {num(i+1)} · {XP_PER_RANK*i} XP</span>
      <h3>{name}</h3>
      <span className="db-terrace-meta">{tiers[i]} · {passed}/{tier.length} passed</span>
      <span className="db-terrace-ticks" aria-hidden="true">
       {tier.map(l=><i key={l.id} className={user.passed.includes(l.id)?'lit':''}/>)}
      </span>
     </span>
     <span className="db-terrace-state" aria-hidden="true">
      {rank>i+1?<Check size={18}/>:rank===i+1?<span className="db-chip">Your rank</span>:<LockKeyhole size={17}/>}
      <ChevronRight size={17}/>
     </span>
    </a>
   })}
   <div className="db-street" aria-hidden="true"><i/><i/><i/></div>
  </section>
  <p className="db-hint">Rank badges unlock with XP. You can study lessons at any rank.</p>
 </div>
}

/* ---------------- Daily: mission billboard ---------------- */

function Countdown(){
 const [now,set]=useState(new Date())
 useEffect(()=>{const t=setInterval(()=>set(new Date()),1000);return()=>clearInterval(t)},[])
 const seconds=Math.ceil((new Date(shift(dayOf(now))+'T00:00:00').getTime()-now.getTime())/1000)
 return <span className="db-countdown" title="Time until local midnight">
  <Clock3 size={14}/>{num(Math.floor(seconds/3600))}:{num(Math.floor(seconds/60)%60)}:{num(seconds%60)}
 </span>
}
export function Daily(){
 const {user,daily,today}=useGame()
 const result=user.dailies[today]
 const active=user.session?.mode==='daily'&&user.session.day===today
 const answered=active?user.session!.answers.length:0
 return <section className="db-daily" aria-label="Daily challenge">
  <div className="db-billboard">
   <div className="db-billboard-top">
    <span className="db-kicker">Mission board · resets midnight</span>
    <Countdown/>
   </div>
   <h2>Daily challenge</h2>
   <div className="db-daily-main">
    <img src={art('crate')} alt=""/>
    <div>
     <h3>{result===undefined?DAILY_SIZE+' mixed questions':result+' / '+DAILY_SIZE+' correct'}</h3>
     <span className="db-reward"><Zap size={15} fill="currentColor"/>
      {result===undefined?'Up to '+(DAILY_SIZE*XP_PER_DAILY)+' XP':'+'+(result*XP_PER_DAILY)+' XP earned'}</span>
     <span className="db-daily-pips" aria-hidden="true">
      {Array.from({length:DAILY_SIZE},(_,i)=>
       <i key={i} className={result!==undefined?(i<result?'lit':'missed'):i<answered?'lit':''}/>)}
     </span>
    </div>
   </div>
   <button className="btn tint db-daily-btn"
    onClick={result===undefined?daily:()=>go(active?'quiz':'practice')}>
    {result===undefined?active?'Resume challenge':'Start challenge':active?'See results':'More practice'}
    <ArrowRight size={17}/>
   </button>
  </div>
  <div className="db-billboard-posts" aria-hidden="true"><i/><i/></div>
 </section>
}

/* ---------------- Stats: telemetry signage ---------------- */

export function Stats(){
 const {user,today}=useGame()
 const xp=xpOf(user),rank=rankOf(user),due=dueIds(user,today).length
 const days=streak(user,today)
 const signs=[
  {icon:Flame,value:days,label:'Day streak',
   sub:user.activity[today]?user.activity[today]+(user.activity[today]===1?' answer':' answers')+' today':days?'Answer today to keep it':'Answer to light it'},
  {icon:Zap,value:xp,label:'Total XP',
   sub:rank>=rankNames.length?rankNames[rank-1]+' · top rank':(XP_PER_RANK-(xp-(rank-1)*XP_PER_RANK))+' XP to '+rankNames[rank]},
  {icon:GraduationCap,value:user.passed.length,label:'Lessons passed',
   sub:'of '+course.length+' across '+tracks.length+' districts'},
  {icon:History,value:due,label:'Due for review',
   sub:due?'Waiting in the practice arena':'All caught up'},
 ]
 return <div className="db-stats" aria-label="Your stats">
  {signs.map(({icon:Icon,value,label,sub})=>
   <div className="db-signpost" key={label}>
    <div className="db-telemetry">
     <span className="db-telemetry-head"><Icon size={14}/>{label}<i className="db-live-dot" aria-hidden="true"/></span>
     <strong>{value}</strong>
     <span className="db-telemetry-sub">{sub}</span>
    </div>
    <i className="db-signpost-pole" aria-hidden="true"/>
   </div>)}
 </div>
}

/* ---------------- Collection: trophy skyline ---------------- */

export function Collection(){
 const {user}=useGame()
 return <section className="db-collection" aria-label="Lesson collection">
  <div className="db-collection-head">
   <h2><Trophy size={21}/> Lesson collection</h2>
   <b>{user.passed.length} / {course.length} lit</b>
  </div>
  <p className="db-collection-sub">Every lesson is a building in its district. Pass its quiz to light the windows; select any building to open the lesson.</p>
  {tracks.map(t=>{
   const def=districtOf(t),lessons=getTrack(t),p=districtProgress(t,user.passed)
   const Icon=icons[t]
   return <div className="db-district" key={t} data-district={t}
    style={districtVars(t) as CSSProperties}>
    <div className="db-district-strip">
     <SkylineStrip track={t} className="db-strip" parallax={false}/>
     <a className="db-district-sign" href={'#learn/'+t}
      aria-label={def.district+', '+names[t]+(p.empty?', under construction, opening soon':', '+p.passed+' of '+p.total+' lessons passed')}>
      <span className="db-district-sign-kicker"><Icon size={14}/>{names[t]}</span>
      <strong>{def.district}</strong>
      <span className="db-district-sign-count">
       {p.empty?'Under construction · opening soon':p.passed+'/'+p.total+' lit · '+Math.round(p.fraction*100)+'%'}
      </span>
     </a>
    </div>
    {p.empty
     ?<div className="db-construction-row">
       <Construction size={17}/>
       <span>{def.tagline} Lessons are on the crane, not on the street yet.</span>
      </div>
     :<div className="db-trophies">
       {lessons.map(l=>{
        const done=user.passed.includes(l.id)
        const h=86+(hashSeed(l.id)%5)*13
        return <a key={l.id} href={'#lesson/'+l.id} data-track={t} data-district={t}
         className={'db-trophy'+(done?' is-earned':'')}
         style={{'--db-h':h+'px'} as CSSProperties}
         title={l.title}
         aria-label={l.title+', rank '+l.rank+(done?', passed':'')}>
         <span className="db-trophy-label" aria-hidden="true">
          <b>Rank {l.rank}{done?' · Passed':''}</b>{l.title}
         </span>
         <span className="db-trophy-sign"><LessonSprite lesson={l}/></span>
         <span className="db-trophy-windows" aria-hidden="true"><i/><i/></span>
         <span className="db-trophy-rank" aria-hidden="true">{num(l.rank)}</span>
        </a>
       })}
      </div>}
    <div className="db-street" aria-hidden="true"><i/><i/><i/></div>
   </div>
  })}
 </section>
}

/* ---------------- Activity: 28-building skyline ---------------- */

export function ProfileActivity(){
 const {user,today}=useGame()
 const days=Array.from({length:28},(_,i)=>{
  const d=shift(today,i-27)
  return {d,n:user.activity[d]||0}
 })
 const total=days.reduce((a,x)=>a+x.n,0)
 const peak=Math.max(1,...days.map(x=>x.n))
 return <section className="db-activity" aria-label="Activity, last 28 days">
  <div className="db-activity-head">
   <h2><CalendarDays size={21}/> Last 28 days</h2>
   <b>{total} answers</b>
  </div>
  <ol className="db-activity-skyline">
   {days.map(({d,n},i)=>
    <li key={d} className={'db-day'+(n?' is-lit':'')+(i===27?' is-today':'')}
     title={d+' · '+n+' answers'}
     style={{'--db-h':(n?26+Math.round(Math.sqrt(n/peak)*74):14)+'px',
      '--db-glow':n?Math.min(1,.35+n/15):0} as CSSProperties}>
     <span className="db-day-windows" aria-hidden="true"/>
     {i===27&&<i className="db-day-beacon" aria-hidden="true"/>}
     <span className="db-sr">{d}: {n} answers{i===27?' (today)':''}</span>
    </li>)}
  </ol>
  <div className="db-street" aria-hidden="true"><i/><i/><i/></div>
  <div className="db-activity-foot">
   <span>{days[0].d}</span>
   <span>Answer a question each day to keep your streak alive.</span>
   <span>Today</span>
  </div>
 </section>
}

/* ---------------- Header profile link ---------------- */

export function ProfileLink(){
 const {user}=useGame()
 const rank=rankOf(user)
 return <a className="profile-link db-profile-link" href="#profile"
  aria-label={'Your progress, rank '+rank+' '+rankNames[rank-1]+', '+xpOf(user)+' XP'}>
  <span className="db-avatar-wrap">
   <span className="avatar" style={{backgroundImage:'url('+art('runner')+')'}}/>
   <i className="db-avatar-rank" aria-hidden="true">{rank}</i>
  </span>
  <ChevronDown size={15}/>
 </a>
}
