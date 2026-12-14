import {useLessonReturn,useWorkspace} from './journey'
import {useState} from 'react'
import type {CSSProperties,KeyboardEvent,PointerEvent} from 'react'
import {ArrowUpRight,RefreshCw,BookOpen,Search,ArrowRight,Radio,RadioTower,ChevronDown,X,Pause,Play} from 'lucide-react'
import type {Article,Track} from './types'
import {num,icons} from './assets'
import {lookup} from './engine'
import {districtDefs,districtOf,districtVars,isTrack} from './districts'
import {useGame} from './state'
import {Billboard,DistrictScene,Empty} from './shared'
import './intel.css'

const offline=location.protocol==='file:'
const liveFeed='https://ykulk11.github.io/Semis-AI-KnowledgeMaxx/#intel'
// Only attach a lesson when the headline itself identifies a topic.
// Ids are checked against lookup, so a rule can never link to a lesson
// that does not exist (the four new districts have no lessons yet).
const quickLinks:[RegExp,string][]=[
 [/\b(?:optical switch(?:ing|es)?|optical circuit switches?)\b/i,'optical-switching'],
 [/\b(?:photonics?|co-packaged optics|cpo|lasers?|transceivers?|optical (?:links?|fibers?|networks?|interconnects?)|fiber optics)\b/i,'optical-link'],
 [/\b(?:high[- ]bandwidth memory|hbm\d*[a-z]?)\b/i,'hbm-bandwidth'],
 [/\b(?:chiplets?|advanced packaging|hybrid bonding|interposers?)\b/i,'chiplet-package'],
 [/\b(?:interconnects?|pcie|nvlink|infiniband)\b/i,'gpu-links'],
 [/\b(?:power (?:grid|use|supply|consumption)|electricity|liquid cooling|cooling|thermal management|gigawatts?)\b/i,'power-and-cooling'],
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
/**
 * District identity for an article, via the registry. Feed data is
 * untrusted at runtime: an unknown/missing track (or a future district
 * this build does not know) renders as an "unfiled wire" dispatch
 * instead of crashing on a missing palette/icon.
 */
const UNFILED='__unfiled'
function identity(a:Article){
 if(isTrack(a.track)){
  const def=districtOf(a.track)
  return {key:a.track as string,track:a.track as Track|undefined,name:def.name,district:def.district,
   short:def.short,neon:def.palette.neon,light:def.palette.light,Icon:icons[a.track]}
 }
 return {key:UNFILED,track:undefined,name:'Unfiled wire',district:'Off-map',short:'Wire',
  neon:'#9fb4ff',light:'#cdd9ff',Icon:RadioTower}
}
/** https-only: anything else never becomes a link on this page. */
const safeArticle=(a:Article)=>!!a&&typeof a.url==='string'&&a.url.startsWith('https://')&&typeof a.title==='string'&&a.title.trim()!==''
const when=(value:string)=>{const t=new Date(value).getTime();return Number.isFinite(t)?t:NaN}
const date=(value:string)=>{
 const t=when(value);if(!Number.isFinite(t))return 'date unknown'
 const d=new Date(t)
 return d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:d.getFullYear()===new Date().getFullYear()?undefined:'numeric'})
}
/** Freshness as broadcast signal: bars + glow, from the article date. */
function signal(value:string){
 const t=when(value)
 if(!Number.isFinite(t))return {bars:0,glow:.12,label:'signal unknown',ago:'date unknown'}
 const hours=Math.max(0,(Date.now()-t)/36e5)
 const bars=hours<=6?5:hours<=24?4:hours<=72?3:hours<=168?2:hours<=720?1:0
 const ago=hours<1?Math.max(1,Math.round(hours*60))+'m ago'
  :hours<24?Math.round(hours)+'h ago'
  :hours<24*30?Math.round(hours/24)+'d ago'
  :Math.round(hours/24/30)+'mo ago'
 return {bars,glow:.18+bars*.164,label:['signal lost','weak signal','fair signal','good signal','strong signal','live signal'][bars],ago}
}
function Signal({value}:{value:string}){
 const s=signal(value)
 return <span className="intel-signal" role="img" aria-label={s.label+', '+s.ago} title={s.label+' · '+s.ago}>
  <span className="intel-bars" aria-hidden="true">{[1,2,3,4,5].map(i=><i key={i} className={i<=s.bars?'lit':''}/>)}</span>
  <span aria-hidden="true">{s.ago}</span>
 </span>
}
const shortName:Record<string,string>={'Hugging Face':'HF','IEEE Spectrum':'IEEE','SemiEngineering':'SemiEng'}

/** Scrolling news wire. Pauses on hover/focus, a pause toggle, and
 *  stands still (scrollable, single copy) under reduced motion. */
function Ticker({items}:{items:Article[]}){
 const [paused,setPaused]=useState(false)
 if(!items.length)return null
 const tape=items.slice(0,12)
 const seconds=Math.max(28,tape.reduce((n,a)=>n+a.title.length+a.source.length,0)*.16)
 return <div className={'intel-ticker'+(paused?' is-paused':'')}>
  <span className="intel-ticker-flag"><RadioTower size={14}/> Wire</span>
  <div className="intel-ticker-window">
   <div className="intel-ticker-track" style={{animationDuration:seconds+'s'}}>
    {[0,1].map(copy=><span className="intel-tape" key={copy} aria-hidden={copy===1||undefined}>
     {tape.map((a,i)=>{
      const id=identity(a)
      return <a key={a.url+'-'+i} href={a.url} target="_blank" rel="noopener noreferrer" tabIndex={copy===1?-1:undefined}
       style={{'--band':id.neon} as CSSProperties}>
       <b>{a.source||'Unknown publisher'}</b><span className="intel-tape-district">{id.district}</span>{a.title}
      </a>})}
    </span>)}
   </div>
  </div>
  <button type="button" className="intel-ticker-pause" aria-pressed={paused}
   aria-label={paused?'Resume headline ticker':'Pause headline ticker'} onClick={()=>setPaused(p=>!p)}>
   {paused?<Play size={14}/>:<Pause size={14}/>}
  </button>
 </div>
}

/** Publisher dial: a radio tuner. Drag across the band, click a
 *  channel, or arrow-key through stations (roving tabindex). */
function Receiver({source,tune,stations,freshest}:{source:string,tune:(s:string)=>void,stations:string[],freshest:Record<string,string>}){
 const index=stations.indexOf(source)
 function drag(e:PointerEvent<HTMLDivElement>){
  if(!e.currentTarget.hasPointerCapture(e.pointerId))return
  const box=e.currentTarget.getBoundingClientRect()
  const i=Math.floor((e.clientX-box.left)*stations.length/box.width)
  tune(stations[Math.max(0,Math.min(i,stations.length-1))])
 }
 return <div className="receiver">
  <label className="dial-screen">
   <span><Radio size={17}/> Channel {num(index)}{source&&freshest[source]?<> · <Signal value={freshest[source]}/></>:null}</span>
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
   {stations.map((s,i)=><button key={s} type="button" title={s||'All publishers'} aria-label={(s||'All publishers')+(s&&freshest[s]?', latest '+signal(freshest[s]).ago:'')} aria-pressed={s===source}
     tabIndex={s===source?0:-1} onClick={()=>tune(s)}>
    <span>{num(i)}</span><strong>{shortName[s]||s||'All'}</strong>
   </button>)}
  </div>
 </div>
}

/** District filters as a row of neon signs over the street. All ten
 *  registry districts always render (count 0 = dark sign), plus an
 *  unfiled sign only when the feed carries an unknown track. */
function DistrictSigns({filter,pick,counts,total,unfiled}:{filter:string,pick:(f:string)=>void,counts:Record<string,number>,total:number,unfiled:number}){
 const signs=[{key:'',name:'All districts',district:'Whole city',short:'All',neon:'#e8d9ff',Icon:RadioTower,count:total},
  ...districtDefs.map(d=>({key:d.id as string,name:d.name,district:d.district,short:d.short,neon:d.palette.neon,Icon:icons[d.id],count:counts[d.id]??0})),
  ...(unfiled?[{key:UNFILED,name:'Unfiled wire',district:'Off-map',short:'Wire',neon:'#9fb4ff',Icon:RadioTower,count:unfiled}]:[])]
 const index=Math.max(0,signs.findIndex(s=>s.key===filter))
 function keys(e:KeyboardEvent<HTMLDivElement>){
  const next=({ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:signs.length-1} as Record<string,number>)[e.key]
  if(next===undefined)return
  e.preventDefault()
  const i=(next+signs.length)%signs.length
  pick(signs[i].key)
  e.currentTarget.querySelectorAll('button')[i].focus()
 }
 return <div className="intel-signs" role="group" aria-label="Filter by district" onKeyDown={keys}>
  {signs.map(s=><button key={s.key||'all'} type="button" aria-pressed={filter===s.key}
    tabIndex={filter===s.key?0:-1} onClick={()=>pick(s.key)}
    data-district={isTrack(s.key)?s.key:undefined}
    className={'intel-sign'+(s.count?'':' is-dark')}
    style={{'--band':s.neon} as CSSProperties}
    aria-label={s.name+', '+s.district+', '+s.count+(s.count===1?' headline':' headlines')}>
   <s.Icon size={15} aria-hidden="true"/>
   <strong>{s.district}</strong>
   <span>{s.short} · {s.count}</span>
  </button>)}
 </div>
}

/** The newsstand: front pages pinned under the awning, lit by how
 *  fresh the dispatch is. Lead story gets the big type. */
function Newsstand({items,reset,hasAny}:{items:Article[],reset:()=>void,hasAny:boolean}){
 const {feedState,reload}=useGame()
 if(!items.length)return <Empty>{!hasAny?(offline?<a className="text-link" href={liveFeed}>Open live feed <ArrowUpRight size={16}/></a>:feedState==='loading'?'Checking sources…':<button className="text-link" onClick={reload}>Retry feed <RefreshCw size={16}/></button>):<>No matching headlines.<button className="text-link" onClick={reset}>Clear filters <X size={15}/></button></>}</Empty>
 return <div className="intel-stand">
  <div className="intel-awning" aria-hidden="true"><span>Newsstand</span><i/><i/><i/></div>
  <div className="intel-pages">{items.map((a,i)=>{
   const link=related(a),id=identity(a),s=signal(a.date)
   return <article key={a.url+'-'+i} data-district={id.track}
    className={'intel-page'+(i===0?' is-lead':'')}
    style={{'--band':id.neon,'--glow':s.glow} as CSSProperties}>
    <span className="intel-clip" aria-hidden="true"/>
    <a className="intel-page-main" href={a.url} target="_blank" rel="noopener noreferrer">
     <div className="intel-masthead">
      <span className="intel-publisher">{a.source||'Unknown publisher'}</span>
      <span className="intel-dateline"><time dateTime={Number.isFinite(when(a.date))?a.date:undefined}>{date(a.date)}</time></span>
     </div>
     <div className="intel-kicker"><id.Icon size={14} aria-hidden="true"/><span>{id.district} · {id.name}</span><Signal value={a.date}/></div>
     <h3>{a.title} <ArrowUpRight size={17} aria-hidden="true"/></h3>
    </a>
    {link&&<a className="intel-clipping" href={'#lesson/'+link.lesson.id}>
     <span><BookOpen size={14}/>Explore {link.topic}</span>{link.lesson.title}<ArrowRight size={16}/>
    </a>}
   </article>})}</div>
 </div>
}

export function Intel(){
 const {feed,feedState,reload}=useGame()
 useLessonReturn()
 const [filter,setFilter]=useWorkspace('intel.topic',''),[station,setStation]=useWorkspace('intel.station',''),[query,setQuery]=useWorkspace('intel.query','')
 const [limit,setLimit]=useWorkspace('intel.visible',15)
 const safe=feed.articles.filter(safeArticle)
 const stations=['',...[...new Set(safe.map(a=>a.source).filter(Boolean))].sort()]
 const source=stations.includes(station)?station:''
 // A stale/unknown saved topic falls back to the whole city.
 const topic=isTrack(filter)||filter===UNFILED?filter:''
 function tune(s:string){if(source!==s){setStation(s);setLimit(15)}}
 function pick(f:string){if(topic!==f){setFilter(f);setLimit(15)}}
 function reset(){tune('');setFilter('');setQuery('');setLimit(15)}
 const q=query.trim().toLowerCase()
 const inScope=safe.filter(a=>(!source||source===a.source)&&a.title.toLowerCase().includes(q))
 const articles=inScope.filter(a=>!topic||identity(a).key===topic)
 const counts:Record<string,number>={}
 for(const a of inScope)counts[identity(a).key]=(counts[identity(a).key]??0)+1
 const freshest:Record<string,string>={}
 for(const a of safe)if(a.source&&(!freshest[a.source]||when(a.date)>when(freshest[a.source])))freshest[a.source]=a.date
 const sceneTrack:Track=isTrack(topic)?topic:'business'
 const sceneDef=districtOf(sceneTrack)
 const [lead,...rest]=articles
 const boards=rest.slice(0,2)
 return <div className="wide intel-wire" style={districtVars(sceneTrack) as CSSProperties}>
  <div className="intel-tower">
   <DistrictScene track={sceneTrack} className="intel-scene" weather="clear"
    sign={<div className="intel-tower-sign">
     <span className="intel-onair"><i aria-hidden="true"/>{feedState==='loading'?'Tuning…':'On air'} · Broadcast Tower</span>
     <h1>Industry intel</h1>
     <p>Tune in to a publisher. Open a headline or explore a matching lesson.</p>
     <span className="intel-tower-where">{isTrack(topic)?sceneDef.district+' wire · '+sceneDef.name:'Every district, one wire'}</span>
    </div>}>
    {lead&&<Billboard track={identity(lead).track} title={'Top dispatch · '+identity(lead).district}>
     <a className="intel-board-link" href={lead.url} target="_blank" rel="noopener noreferrer">
      <strong>{lead.title}</strong>
      <span>{lead.source||'Unknown publisher'} · {date(lead.date)} · {signal(lead.date).ago} <ArrowUpRight size={14}/></span>
     </a>
    </Billboard>}
   </DistrictScene>
   {boards.map((a,i)=>{
    const id=identity(a)
    return <a key={a.url+'-'+i} className={'intel-mini-board board-'+i} data-district={id.track}
     href={a.url} target="_blank" rel="noopener noreferrer"
     style={{'--band':id.neon} as CSSProperties}>
     <span>{id.district} · {a.source||'Unknown publisher'}</span>
     <strong>{a.title}</strong>
    </a>})}
  </div>
  <Ticker items={articles}/>
  <Receiver stations={stations} source={source} tune={tune} freshest={freshest}/>
  <DistrictSigns filter={topic} pick={pick} counts={counts} total={inScope.length} unfiled={counts[UNFILED]??0}/>
  <div className="intel-controls">
   <label className="search"><Search size={18}/><input type="search" aria-label="Search headlines" value={query} placeholder="Search headlines" onChange={e=>{setQuery(e.target.value);setLimit(15)}}/>
    {query&&<button type="button" className="intel-clear" aria-label="Clear search" onClick={()=>{setQuery('');setLimit(15)}}><X size={15}/></button>}
   </label>
   {offline?<a className="btn secondary" href={liveFeed} target="_blank" rel="noopener noreferrer">Open live feed <ArrowUpRight size={16}/></a>
    :<button onClick={reload} disabled={feedState==='loading'} className="btn secondary"><RefreshCw size={16}/>{feedState==='loading'?'Checking…':'Refresh'}</button>}
  </div>
  <div className="intel-status">
   <h2 aria-live="polite" aria-atomic="true">{articles.length} {articles.length===1?'headline':'headlines'}{source?' on '+source:''}{isTrack(topic)?' from '+sceneDef.district:topic===UNFILED?' off-map':''}</h2>
   {feed.updated&&<time dateTime={feed.updated}>Retrieved {date(feed.updated)} · {new Date(feed.updated).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}</time>}
  </div>
  {feedState==='cached'&&<p className="hint">{offline?'This download includes the headlines saved when it was built.':feed.updated?'These saved headlines may be out of date. Refresh to check for updates.':'The feed is unavailable. Check your connection and try again.'}</p>}
  <section aria-label="Headlines"><Newsstand items={articles.slice(0,limit)} reset={reset} hasAny={safe.length>0}/></section>
  {articles.length>limit&&<button className="btn secondary intel-more" onClick={()=>setLimit(limit+15)}>Load more headlines</button>}
  <p className="hint">Topics and lessons are matched by keyword. Check the original article for details.</p>
 </div>
}
