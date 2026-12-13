import {useState} from 'react'
import type {CSSProperties, PointerEvent} from 'react'
import {ArrowUpRight,RefreshCw,BookOpen, Search,ArrowRight, Radio,ChevronDown, X} from 'lucide-react'
import type {Article} from './types'
import {colors,num,icons} from './assets'
import {getTrack,names,tracks,lookup} from './engine'
import {useGame} from './state'
import {Empty,Title} from './shared'
import './radio.css'

const quickLinks:[RegExp,string][]=[
 [/photon|optical/i,'optical-link'],[/power|grid|cooling/i,'power-and-cooling'],[/processor|\bgpu|\bcpu/i,'cpu-gpu'],[/agents?/i,'agents-workflows'],[/training/i,'training-compute'],[/earnings|revenue|results/i,'price-volume-mix'],[/microchip|week in review/i,'chip-value-chain'],[/transistor/i,'transistor-switch'],[/llm|gpt|gemini|language model/i,'next-token'],[/retrieval|\bRAG\b/i,'retrieval-generation'],[/inference/i,'inference-latency'],[/lithography|EUV/i,'high-na-euv'],[/compute|chips?/i,'chip-value-chain']
]
function related(a:Article){
 const id=quickLinks.find(([r])=>r.test(a.title))?.[1]
 if(id)return lookup[id]
 const terms=a.title.toLowerCase().match(/[a-z]{5,}/g)??[]
 const scores=getTrack(a.track).map(l=>({l,score:terms.filter(t=>(l.title+' '+l.summary+' '+l.terms.flat().join(' ')).toLowerCase().includes(t)).length}))
 return scores.sort((a,b)=>b.score-a.score)[0]?.l
}
const date=(value:string)=>new Date(value).toLocaleDateString('en-US',{month:'short',day:'numeric',year:new Date(value).getFullYear()===new Date().getFullYear()?undefined:'numeric'})
const shortName:Record<string,string>={'Hugging Face':'HF','IEEE Spectrum':'IEEE','SemiEngineering':'SemiEng'}
function Receiver({source,tune,stations}:{source:string,tune:(s:string)=>void,stations:string[]}){
 const index=stations.indexOf(source)
 function drag(e:PointerEvent<HTMLDivElement>){
  if(!e.currentTarget.hasPointerCapture(e.pointerId))return
  const box=e.currentTarget.getBoundingClientRect()
  const i=Math.floor((e.clientX-box.left)*stations.length/box.width)
  tune(stations[Math.max(0,Math.min(i,stations.length-1))])
 }
 return <div className="receiver">
  <label className="dial-screen">
   <span><Radio size={17}/> Channel {num(index)}</span>
   <select aria-label="Filter by publisher" value={source} onChange={e=>tune(e.target.value)}>{stations.map(s=><option value={s} key={s}>{s||'All publishers'}</option>)}</select>
   <ChevronDown size={16}/>
  </label>
  <div className="dial" role="group" aria-label="Tune to a publisher"
    onPointerDown={e=>{if(e.button===0&&e.isPrimary)e.currentTarget.setPointerCapture(e.pointerId)}}
    onPointerMove={drag} onPointerUp={drag}
    onKeyDown={e=>{
     const next=({ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:stations.length-1} as Record<string,number>)[e.key]
     if(next===undefined)return
     e.preventDefault()
     const i=(next+stations.length)%stations.length
     tune(stations[i])
     e.currentTarget.querySelectorAll('button')[i].focus()
    }}>
   <div className="dial-needle" aria-hidden="true" style={{width:100/stations.length+'%',transform:'translateX('+100*index+'%)'}}/>
   {stations.map((s,i)=><button key={s} title={s||'All publishers'} aria-label={s||'All publishers'} aria-pressed={s===source}
     tabIndex={s===source?0:-1} onClick={()=>tune(s)}>
    <span>{num(i)}</span><strong>{shortName[s]||s||'All'}</strong>
   </button>)}
  </div>
 </div>
}
function NewsList({items,reset}:{items:Article[],reset:()=>void}){
 const {feed,feedState,reload}=useGame()
 if(!items.length)return <Empty>{!feed.articles.length?(feedState==='loading'?'Checking sources…':<button className="text-link" onClick={reload}>Retry feed <RefreshCw size={16}/></button>):<>No matching headlines.<button className="text-link" onClick={reset}>Clear filters <X size={15}/></button></>}</Empty>
 return <div className="stories">{items.map(a=>{
  const lesson=related(a),Icon=icons[a.track]
  return <article key={a.url} style={{'--band':colors[a.track]} as CSSProperties}>
   <a href={a.url} target="_blank" rel="noopener noreferrer">
    <div className="story-source"><Icon size={15} aria-label={names[a.track]}/>{a.source}<time dateTime={a.date}>{date(a.date)}</time></div>
    <h3>{a.title} <ArrowUpRight size={17}/></h3>
   </a>
   {lesson&&<a className="story-lesson" href={'#lesson/'+lesson.id}>
    <span><BookOpen size={14}/>Suggested lesson</span>{lesson.title}<ArrowRight size={16}/>
   </a>}
 </article>})}</div>
}
export function Intel(){
 const {feed,feedState,reload}=useGame()
 const [filter,setFilter]=useState(''),[station,setStation]=useState(''),[query,setQuery]=useState('')
 const [limit,setLimit]=useState(15)
 const stations=['',...[...new Set(feed.articles.map(a=>a.source))].sort()]
 const source=stations.includes(station)?station:''
 function tune(s:string){if(source!==s){setStation(s);setLimit(15)}}
 function reset(){tune('');setFilter('');setQuery('');setLimit(15)}
 const articles=feed.articles.filter(a=>(!filter||filter===a.track)&&(!source||source===a.source)&&a.title.toLowerCase().includes(query.trim().toLowerCase()))
 return <div className="wide radio">
 <Title title="Industry intel" sub="Tune in to a publisher. Follow a headline to the lesson behind it."><button onClick={reload} disabled={feedState==='loading'} className="btn secondary"><RefreshCw size={16}/>{feedState==='loading'?'Checking…':'Refresh'}</button></Title>
 <Receiver stations={stations} source={source} tune={tune}/>
 <div className="radio-filters">
  <label className="search"><Search size={18}/><input type="search" aria-label="Search headlines" value={query} placeholder="Search headlines" onChange={e=>{setQuery(e.target.value);setLimit(15)}}/></label>
  <select aria-label="Filter by topic" value={filter} onChange={e=>{setFilter(e.target.value);setLimit(15)}}><option value="">All topics</option>{tracks.map(t=><option key={t} value={t}>{names[t]}</option>)}</select>
 </div>
 <div className="radio-status">
  <h2 aria-live="polite" aria-atomic="true">{articles.length} {articles.length===1?'headline':'headlines'}</h2>
  {feed.updated&&<time dateTime={feed.updated}>Retrieved {date(feed.updated)} · {new Date(feed.updated).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}</time>}
 </div>
 {feedState==='cached'&&<p className="hint">Showing a saved copy. Connect to the live site for updates.</p>}
 <section className="all-news"><NewsList items={articles.slice(0,limit)} reset={reset}/></section>
 {articles.length>limit&&<button className="btn secondary more" onClick={()=>setLimit(limit+15)}>Load more</button>}
 <p className="hint">Topics and lessons are matched by keyword. Check the original article for details.</p>
 </div>
}
