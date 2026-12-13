import {useState} from 'react'
import {ArrowUpRight,RefreshCw,BookOpen, Search,ArrowRight} from 'lucide-react'
import type {Article,Track} from './types'
import {colors} from './assets'
import {getTrack,names,tracks,lookup} from './engine'
import {useGame} from './state'
import {Empty,Title} from './shared'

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
export function NewsList({small=false,articles}:{small?:boolean,articles?:Article[]}){
 const {feed,feedState,reload}=useGame()
 const items=articles??feed.articles.filter((a,i,list)=>list.findIndex(b=>b.source===a.source)===i).slice(0,3)
 if(!items.length)return <Empty>{!feed.articles.length?(feedState==='loading'?'Checking sources…':<button className="text-link" onClick={reload}>Retry feed <RefreshCw size={16}/></button>):'No matching headlines.'}</Empty>
 return <div className="stories">{items.map(a=>{
  const lesson=related(a)
  return <article key={a.url}><a href={a.url} target="_blank" rel="noopener noreferrer">
  <div className="story-source"><span style={{background:colors[a.track]}}/>{a.source}<time>{date(a.date)}</time></div>
  <h3>{a.title}<ArrowUpRight size={15}/></h3>
  </a>
  {!small&&lesson&&<a className="text-link" href={'#lesson/'+lesson.id}><BookOpen size={15}/>{lesson.title}<ArrowRight size={15}/></a>}
 </article>})}</div>
}
export function Intel(){
 const {feed,feedState,reload}=useGame()
 const [filter,setFilter]=useState(''),[source,setSource]=useState(''),[query,setQuery]=useState('')
 const [limit,setLimit]=useState(15)
 const articles=feed.articles.filter(a=>(!filter||filter===a.track)&&(!source||source===a.source)&&a.title.toLowerCase().includes(query.trim().toLowerCase()))
 return <div className="wide">
 <Title title="Industry intel" sub="Read the original reporting, then use the suggested lesson to understand the technology."><button onClick={reload} disabled={feedState==='loading'} className="btn secondary"><RefreshCw size={16}/>{feedState==='loading'?'Checking…':'Refresh'}</button></Title>
 <p className="hint">{feed.updated?'Feed retrieved '+new Date(feed.updated).toLocaleString()+' · ':''}{feedState==='cached'?'Showing a saved copy. Connect to the live site for updates.':'Topics and lessons are matched by keyword.'}</p>
 <div className="filters"><label className="search"><Search size={18}/><input aria-label="Search headlines" value={query} placeholder="Search headlines" onChange={e=>setQuery(e.target.value)}/></label>
 <select aria-label="Filter by topic" value={filter} onChange={e=>setFilter(e.target.value as Track)}><option value="">All topics</option>{tracks.map(t=><option key={t} value={t}>{names[t]}</option>)}</select>
 <select aria-label="Filter by publisher" value={source} onChange={e=>setSource(e.target.value)}><option value="">All publishers</option>{[...new Set(feed.articles.map(a=>a.source))].sort().map(s=><option key={s}>{s}</option>)}</select></div>
 <section className="panel all-news"><NewsList articles={articles.slice(0,limit)}/></section>
 {articles.length>limit&&<button className="btn secondary more" onClick={()=>setLimit(limit+15)}>Load more</button>}
 </div>
}
