import {useEffect,useState,useCallback,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Map,BookOpen,Swords,FlaskConical,Radio,Search,Flame,Download,Upload,ArrowRight} from 'lucide-react'
import {NeonDeck} from './deck'
import {Dashboard,ProfileLink,ProfileActivity,Collection,Ranks,Stats} from './dashboard'
import {SearchBox,Library,Reader} from './learn'
import {Practice,Quiz} from './practice'
import {Labs} from './labs'
import {Intel} from './intel'
import {State,key,useGame} from './state'
import type {Feed} from './state'
import {recover,dayOf,streak,xpOf,blank,begin,rankOf,lookup,dailyIds,districtProgress,getTrack,nextLesson,course,tracks} from './engine'
import {districtDefs,districtOf,isTrack} from './districts'
import type {Track} from './types'
import {CityTravel,DistrictScene,DistrictSign,Billboard} from './scene'
import type {User,Mode} from './engine'
import {Dialog,Title} from './shared'
import {go} from './nav'
import './style.css'
import './night.css'
import './terminal.css'
/* Scene engine + district tokens: after the base sheets so district
   theming wins, before effects.css so pointed/tilt states still win.
   Do not move this to the end of the import list (brief section 6). */
import './scene.css'
import {art} from './assets'
import {EffectsMenu,QuestFeedback,ShellExtras} from './effects'
import {playTravel,setAmbience} from './sfx'
document.documentElement.style.setProperty('--lesson-art','url('+art('lessons')+')')
document.documentElement.style.setProperty('--city-art','url('+art('city')+')')
const nav=[['home','City map',Map],['learn','Learn',BookOpen],['practice','Practice',Swords],['labs','Labs',FlaskConical],['intel','Intel',Radio]] as const
function Header({page,district,search}:{page:string,district?:Track,search:()=>void}){
 const {user,today}=useGame()
 /* On narrow screens the transit line scrolls sideways; keep the
    active district stop in view instead of hiding it off-screen. */
 useEffect(()=>{
  const stop=document.querySelector('.transit-stop[aria-current]')
  stop?.scrollIntoView({block:'nearest',inline:'center',behavior:'auto'})
 },[district])
 return <header><div className="container topbar">
  <a className="logo" aria-label="StackQuest" href="#home"><svg width="34" height="34" viewBox="0 0 36 36" fill="#ffb677"><path d="M18 1 35 10 18 19 1 10Z"/><path d="m1 18 5-2.7L18 22l12-6.7 5 2.7-17 9Z" fill="#ff83b5"/><path d="m1 26 5-2.7L18 30l12-6.7 5 2.7-17 9Z" fill="#ad91ff"/></svg>Stack<span>Quest</span></a>
  <nav>{nav.map(([id,label,Icon])=><a key={id} href={'#'+id} aria-current={id===page?'page':undefined}><Icon size={18}/>{label}</a>)}</nav>
  <div className="tools">
  <NeonDeck/><EffectsMenu/><button className="icon find" aria-label="Search" title="Search (⌘K or Ctrl+K)" onClick={search}><Search size={20}/></button>
  <a className="streak" aria-label={'Streak of '+streak(user,today)+' days'} href="#profile"><Flame size={21} fill="#ff984a" stroke="#ff984a"/>{streak(user,today)}<span className="status-tip"><b>{streak(user,today)}-day streak</b>{user.activity[today]?user.activity[today]+(user.activity[today]===1?' answer':' answers')+' today · Streak safe':'Answer a question today to '+(streak(user,today)?'keep it going.':'start a streak.')}</span></a>
  <ProfileLink/></div>
 </div>
 {/* The district line: every district is a transit stop, reachable
     from anywhere. Empty districts show as dashed, opening-soon stops.
     Active stop follows #home/<track> and #learn/<track>. */}
 <div className="transit-line" role="navigation" aria-label="Districts">
  {districtDefs.map(d=>{const p=districtProgress(d.id,user.passed)
   return <a key={d.id} className={'transit-stop'+(p.empty?' is-empty':'')} data-district={d.id}
    href={'#home/'+d.id} aria-current={district===d.id?'page':undefined}
    title={d.district+' · '+d.name+(p.empty?' · under construction':' · '+p.passed+'/'+p.total+' lessons')}>
    <i aria-hidden="true"/><span>{d.short}</span><small>{p.empty?'soon':p.passed+'/'+p.total}</small></a>})}
 </div></header>
}
function Profile(){
 const {user,set}=useGame()
 const [error,msg]=useState('')
 const [pending,importUser]=useState<User>()
 function download(){
  const a=document.createElement('a');a.download='stackquest-'+dayOf()+'.json'
  a.href=URL.createObjectURL(new Blob([JSON.stringify(user)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)
 }
 const next=nextLesson(user),home=next?.track??'silicon'
 const litDistricts=tracks.filter(t=>districtProgress(t,user.passed).complete).length
 return <div className="wide profile"><Title title="Your progress" sub="Your rank, lessons and review history stay in this browser."><a className="btn secondary" href="#ranks">Rank ladder<ArrowRight size={16}/></a></Title>
 {/* Your district, lit by your progress: lesson buildings are links. */}
 <DistrictScene track={home} className="profile-city"
  lessons={getTrack(home).map(l=>({id:l.id,title:l.title,rank:l.rank,passed:user.passed.includes(l.id)}))}
  sign={<DistrictSign track={home} href={'#home/'+home}/>}>
  {next&&<Billboard track={home} title="Next lesson" href={'#lesson/'+next.id}>
   <strong>{next.title}</strong><span>{next.summary}</span></Billboard>}
 </DistrictScene>
 <Stats/><Collection/><ProfileActivity/>
 {/* Progress vault: a street dock in your current district's neon,
     not a boxed panel. Counts derive from the course/registry. */}
 <div className="sq-dock transfer transfer-dock" data-district={home}>
 <span className="transfer-kicker">Progress vault · {districtOf(home).district}</span>
 <h2>Take your progress with you</h2><p>Export a backup before you switch browsers or devices. Import it to continue from there.</p>
 <div className="transfer-readouts">
  <div><strong>{user.passed.length}<small> / {course.length}</small></strong><span>Lessons passed</span></div>
  <div><strong>{litDistricts}<small> / {tracks.length}</small></strong><span>Districts fully lit</span></div>
  <div><strong>{xpOf(user)}<small> XP</small></strong><span>Rank {rankOf(user)} of 5</span></div>
  <div><strong>{Object.keys(user.review).length}</strong><span>In review</span></div>
 </div>
 <div className="actions"><button className="btn tint" onClick={download}><Download size={16}/>Export progress</button>
 <label className="btn secondary"><Upload size={16}/>Import progress<input className="hidden-input" type="file" accept=".json" onChange={async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;try{if(file.size>4000000){msg('File over 4 MB. Choose a smaller StackQuest backup.');return}importUser(recover(JSON.parse(await file.text())));msg('')}catch{msg('Please choose a valid StackQuest progress file.')}}}/></label></div>
 {error&&<p role="status">{error}</p>}</div>
 {pending&&<Dialog title="Import progress" close={()=>importUser(undefined)}><h2>Replace current progress?</h2><p>Importing will replace the progress in this browser.</p>
 <div className="save-compare">{[user,pending].map((save,index)=><div key={index}><strong>{index?'Backup':'Current'}</strong><p>{xpOf(save)} XP · {save.passed.length} passed<br/>{save.saved.length} saved · {Object.keys(save.review).length} in review</p></div>)}</div><button className="text-link" onClick={download}><Download size={15}/> Export current progress</button><button className="btn primary" onClick={()=>{set(pending);importUser(undefined);msg('Progress imported.')}}>Import backup</button></Dialog>}
 </div>
}
let damaged=''
const stored=()=>{let raw=''
 try{raw=localStorage.getItem(key)||'';return raw?recover(JSON.parse(raw)):blank()}
 catch{if(raw){damaged=raw;try{localStorage.setItem('sq-unreadable-'+Date.now(),raw)}catch{}}return blank()}
}
function rescue(){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([damaged],{type:'application/json'}))
 link.download='stackquest-recovery.json'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
const emptyFeed={updated:'',articles:[]}
function savedFeed():Feed{
 try {return JSON.parse(document.getElementById('fallback')?.textContent||localStorage.getItem('sq-feed')||'null')??emptyFeed}catch{return emptyFeed}
}
function App(){
 const [user,save]=useState(stored),[path,route]=useState(location.hash.slice(1))
 const [today,date]=useState(dayOf()),[search,showSearch]=useState(false),[storage,warning]=useState(false)
 const [feed,update]=useState<Feed>(savedFeed),[feedState,status]=useState('loading')
 const [replace,confirm]=useState<{mode:Mode,ids:string[]}>()
 const [travel,setTravel]=useState<{dir:1|-1,label:string,key:number}>()
 const [page,...args]=path.split('/')
 const lastPage=useRef('')
 const lastPath=useRef(path)
 const travelTimer=useRef<ReturnType<typeof setTimeout>>(undefined)
 const reload=useCallback(async()=>{
  if(location.protocol==='file:'){status('cached');return}
  status('loading')
  try{
   const response=await fetch(import.meta.env.DEV?'./api/intel':'./feed.json',{cache:'no-store'})
   const next:Feed=await response.json()
   if(!next.articles?.length||!next.articles.every(a=>a.url.startsWith('https://')))throw Error()
   update(next);status(Date.now()-Date.parse(next.updated)>86400000?'cached':'live')
   try{localStorage.setItem('sq-feed',JSON.stringify(next))}catch{}
  }catch{status('cached')}
 },[])
 useEffect(()=>{reload();const t=setInterval(reload,3600000);return()=>clearInterval(t)},[reload])
 useEffect(()=>{
  const change=()=>{route(location.hash.slice(1));showSearch(false);confirm(undefined);date(dayOf())}
  const keys=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();showSearch(x=>!x)}}
  const sync=(e:StorageEvent)=>{if(e.key===key)save(stored())}
  const tick=setInterval(()=>date(dayOf()),10000)
  window.addEventListener('hashchange',change);window.addEventListener('keydown',keys);window.addEventListener('storage',sync)
  return()=>{window.removeEventListener('hashchange',change);window.removeEventListener('keydown',keys);window.removeEventListener('storage',sync);clearInterval(tick)}
 },[])
 useEffect(()=>{
  // Crossing the city: page changes (and district changes on the map)
  // streak light-trails past a skyline. Decorative, pointer-events
  // none, content renders underneath immediately; html.motion gates
  // it, so reduced-motion and sq-still users never see it.
  clearTimeout(travelTimer.current)
  const prev=lastPath.current;lastPath.current=path
  const [prevPage,prevArg]=prev.split('/')
  const districtChange=(page==='home'||page==='')&&(prevPage==='home'||prevPage==='')&&args[0]!==prevArg
  /* Sound rides the same crossing: whoosh + destination motif, and
     the ambient bed re-tunes to wherever you landed. Both no-op
     unless sq-sound is on and a gesture has happened (sfx.ts). */
  const here=isTrack(args[0])&&(page==='home'||page===''||page==='learn')?args[0]
   :page==='lesson'?lookup[args[0]]?.track??null:null
  setAmbience(here)
  if(prev!==path&&(page!==prevPage||districtChange)){
   const order=['home','learn','practice','labs','intel','profile','ranks']
   playTravel(order.indexOf(page||'home')>=order.indexOf(prevPage||'home')?1:-1,here??undefined)
  }
  if(prev!==path&&(page!==prevPage||districtChange)&&document.documentElement.classList.contains('motion')){
   const order=['home','learn','practice','labs','intel','profile','ranks']
   const dir=(order.indexOf(page||'home')>=order.indexOf(prevPage||'home')?1:-1) as 1|-1
   const label=isTrack(args[0])&&(page==='home'||page===''||page==='learn')
    ?districtOf(args[0]).district
    :(nav.find(n=>n[0]===(page||'home'))?.[1]??'Neon City')
   setTravel({dir,label,key:Date.now()})
   travelTimer.current=setTimeout(()=>setTravel(undefined),560)
  }
  if((page!=='learn'||lastPage.current!=='learn')&&(page!=='home'||lastPage.current!=='home'))window.scrollTo(0,0);lastPage.current=page;document.title=(page==='lesson'?lookup[args[0]]?.title:nav.find(n=>n[0]===(page||'home'))?.[1]??({quiz:'Quiz',profile:'Your progress',ranks:'Rank ladder'} as Record<string,string>)[page])||'StackQuest';if(document.title!=='StackQuest')document.title+=' · StackQuest'},[path])
 function set(u:User){save(u);try{localStorage.setItem(key,JSON.stringify(u))}catch{warning(true)}}
 function start(mode:Mode,ids:string[],force=false){
  if(!ids.length)return // empty district / empty pool: never begin an empty session
  if(!force&&user.session&&user.session.reward===undefined&&user.session.answers.length>0){confirm({mode,ids});return}
  set({...user,session:begin(mode,ids,dayOf())});confirm(undefined);go('quiz')
 }
 function daily(){
  if(user.session?.mode==='daily'&&user.session.day===dayOf())go('quiz')
  else if(user.dailies[dayOf()]===undefined)start('daily',dailyIds(dayOf(),rankOf(user)))
 }
 return <State.Provider value={{user,set,today,start,daily,feed,feedState,reload}}>
 <Header page={page==='lesson'?'learn':page==='quiz'?'practice':page||'home'}
  district={isTrack(args[0])&&(page==='home'||page===''||page==='learn')?args[0]:undefined}
  search={()=>showSearch(true)}/>
 {travel&&<CityTravel key={travel.key} direction={travel.dir} label={travel.label}/>}
 <QuestFeedback/><ShellExtras/><main className="container" key={page||"home"}>
 {damaged&&<p className="rescue" role="alert">Progress could not be read. <button onClick={rescue}>Download the original</button> or <a href="#profile">import a backup</a>.</p>}
 {storage&&<p role="alert">Storage unavailable. Export progress before leaving.</p>}
 {page==='learn'?<Library args={args}/>:page==='lesson'&&Object.hasOwn(lookup,args[0])?<Reader key={args[0]} lesson={lookup[args[0]]}/>:page==='practice'?<Practice/>:page==='quiz'?<Quiz/>:page==='ranks'?<Ranks/>:page==='intel'?<Intel/>:page==='profile'?<Profile/>:page==='labs'?<Labs tab={args[0]}/>:<Dashboard route={args[0]}/>}
 </main>
 {search&&<SearchBox close={()=>showSearch(false)}/>}
 {replace&&<Dialog title="Start new quiz" close={()=>confirm(undefined)}><h2>Start a new quiz?</h2><p>This will close your current quiz. Answered questions stay in your review history.</p><div className="actions"><button className="btn primary" onClick={()=>start(replace.mode,replace.ids,true)}>Start new quiz</button><button className="btn secondary" onClick={()=>{confirm(undefined);go('quiz')}}>Resume current</button></div></Dialog>}
 </State.Provider>
}
createRoot(document.getElementById('root')!).render(<App/>)
