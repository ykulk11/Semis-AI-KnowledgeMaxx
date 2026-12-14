import {useLessonReturn,useWorkspace} from './journey'
import type {CSSProperties, PointerEvent} from 'react'
import {ArrowUpRight,RefreshCw,BookOpen, Search,ArrowRight, Radio,ChevronDown, X} from 'lucide-react'
import type {Article} from './types'
import {colors,num,icons} from './assets'
import {names,tracks,lookup} from './engine'
import {useGame} from './state'
import {Empty,Title} from './shared'
import './radio.css'

const offline=location.protocol==='file:'
const liveFeed='https://ykulk11.github.io/Semis-AI-KnowledgeMaxx/#intel'
// Only attach a lesson when the headline itself identifies a topic.
const quickLinks:[RegExp,string][]=[
 [/\b(?:optical switch(?:ing|es)?|optical circuit switches?)\b/i,'optical-switching'],
 [/\b(?:photonics?|optical (?:links?|fibers?|transceivers?|networks?|interconnects?)|fiber optics)\b/i,'optical-link'],
 [/\b(?:high[- ]bandwidth memory|hbm\d*[a-z]?)\b/i,'hbm-bandwidth'],
 [/\b(?:chiplets?|advanced packaging)\b/i,'chiplet-package'],
 [/\b(?:interconnects?|pcie|nvlink|infiniband)\b/i,'gpu-links'],
 [/\b(?:power (?:grid|use|supply|consumption)|electricity|cooling|thermal management)\b/i,'power-and-cooling'],
 [/\b(?:lithography|euv)\b/i,'high-na-euv'],
 [/\b(?:transistors?|mosfets?)\b/i,'transistor-switch'],
 [/\b(?:wafer yield|defect density)\b/i,'defect-density'],
 [/\b(?:wafers?)\b/i,'sand-to-silicon'],
 [/\b(?:kv[- ]cache)\b/i,'kv-cache'],
 [/\b(?:retrieval|rag)\b/i,'retrieval-generation'],
 [/\b(?:mixture of experts|moe)\b/i,'mixture-of-experts'],
 [/\b(?:agents?|agentic)\b/i,'agents-workflows'],
 [/\b(?:training|pretraining|pre-training)\b/i,'training-compute'],
 [/\b(?:inference)\b/i,'inference-latency'],
 [/\b(?:earnings|revenue)\b/i,'price-volume-mix'],
 [/\b(?:data cent(?:er|re)s?|datacenters?)\b/i,'inside-a-server'],
 [/\b(?:processors?|gpus?|cpus?)\b/i,'cpu-gpu'],
 [/\b(?:llms?|gpt\d*|gemini|language models?)\b/i,'next-token'],
 [/\b(?:microchips?|chips?|semiconductors?|foundries|foundry)\b/i,'chip-value-chain']
]
function related(a:Article){
 for(const [pattern,id] of quickLinks){
  const match=pattern.exec(a.title)
  if(match&&lookup[id])return {lesson:lookup[id],topic:match[0]}
 }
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
 if(!items.length)return <Empty>{!feed.articles.length?(offline?<a className="text-link" href={liveFeed}>Open live feed <ArrowUpRight size={16}/></a>:feedState==='loading'?'Checking sources…':<button className="text-link" onClick={reload}>Retry feed <RefreshCw size={16}/></button>):<>No matching headlines.<button className="text-link" onClick={reset}>Clear filters <X size={15}/></button></>}</Empty>
 return <div className="stories">{items.map(a=>{
  const link=related(a),Icon=icons[a.track]
  return <article key={a.url} style={{'--band':colors[a.track]} as CSSProperties}>
   <a href={a.url} target="_blank" rel="noopener noreferrer">
    <div className="story-source"><Icon size={15} aria-label={names[a.track]}/>{a.source}<time dateTime={a.date}>{date(a.date)}</time></div>
    <h3>{a.title} <ArrowUpRight size={17}/></h3>
   </a>
   {link&&<a className="story-lesson" href={'#lesson/'+link.lesson.id}>
    <span><BookOpen size={14}/>Explore {link.topic}</span>{link.lesson.title}<ArrowRight size={16}/>
   </a>}
 </article>})}</div>
}
export function Intel(){
 const {feed,feedState,reload}=useGame()
 useLessonReturn()
 const [filter,setFilter]=useWorkspace('intel.topic',''),[station,setStation]=useWorkspace('intel.station',''),[query,setQuery]=useWorkspace('intel.query','')
 const [limit,setLimit]=useWorkspace('intel.visible',15)
 const stations=['',...[...new Set(feed.articles.map(a=>a.source))].sort()]
 const source=stations.includes(station)?station:''
 function tune(s:string){if(source!==s){setStation(s);setLimit(15)}}
 function reset(){tune('');setFilter('');setQuery('');setLimit(15)}
 const articles=feed.articles.filter(a=>(!filter||filter===a.track)&&(!source||source===a.source)&&a.title.toLowerCase().includes(query.trim().toLowerCase()))
 return <div className="wide radio">
 <Title title="Industry intel" sub="Tune in to a publisher. Open a headline or explore a matching lesson.">{offline?<a className="btn secondary" href={liveFeed} target="_blank" rel="noopener noreferrer">Open live feed <ArrowUpRight size={16}/></a>:<button onClick={reload} disabled={feedState==='loading'} className="btn secondary"><RefreshCw size={16}/>{feedState==='loading'?'Checking…':'Refresh'}</button>}</Title>
 <Receiver stations={stations} source={source} tune={tune}/>
 <div className="radio-filters">
  <label className="search"><Search size={18}/><input type="search" aria-label="Search headlines" value={query} placeholder="Search headlines" onChange={e=>{setQuery(e.target.value);setLimit(15)}}/></label>
  <select aria-label="Filter by topic" value={filter} onChange={e=>{setFilter(e.target.value);setLimit(15)}}><option value="">All topics</option>{tracks.map(t=><option key={t} value={t}>{names[t]}</option>)}</select>
 </div>
 <div className="radio-status">
  <h2 aria-live="polite" aria-atomic="true">{articles.length} {articles.length===1?'headline':'headlines'}</h2>
  {feed.updated&&<time dateTime={feed.updated}>Retrieved {date(feed.updated)} · {new Date(feed.updated).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}</time>}
 </div>
 {feedState==='cached'&&<p className="hint">{offline?'This download includes the headlines saved when it was built.':feed.updated?'These saved headlines may be out of date. Refresh to check for updates.':'The feed is unavailable. Check your connection and try again.'}</p>}
 <section className="all-news"><NewsList items={articles.slice(0,limit)} reset={reset}/></section>
 {articles.length>limit&&<button className="btn secondary more" onClick={()=>setLimit(limit+15)}>Load more</button>}
 <p className="hint">Topics and lessons are matched by keyword. Check the original article for details.</p>
 </div>
}
