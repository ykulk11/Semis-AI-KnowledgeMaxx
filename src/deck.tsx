import {useEffect,useRef,useState} from 'react'
import {CassetteTape,Check,ChevronDown,Disc3,FolderPlus,ListMusic,Pause,Play,Shuffle,SkipBack,SkipForward,Trash2,Volume2,VolumeX,X} from 'lucide-react'
import {audioContext,playCue,useSfx} from './sfx'
import {tracks} from './tracks.js'
import {loadSongs,importSongs,clearSongs,type Song} from './library'
import './deck.css'

type Queue={songs:Song[],at:number}
type Graph={context:AudioContext,analyser:AnalyserNode,gain:GainNode,source:MediaElementAudioSourceNode}

function setting(key:string,fallback:number){
 try{
  const value=localStorage.getItem('sq-deck-'+key)
  if(value!==null&&Number.isFinite(+value))return Math.max(0,Math.min(1,+value))
 }catch{/* Browser storage is optional. */}
 return fallback
}
function save(key:string,value:number){
 try{localStorage.setItem('sq-deck-'+key,String(value))}catch{/* Session only. */}
}
function clock(time:number){
 return Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0')
}
function buildQueue(songs:Song[],mix:boolean,keep?:Song):Queue{
 const copy=songs.slice()
 if(mix){
  for(let i=copy.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
 }
 return {songs:copy,at:keep?Math.max(0,copy.indexOf(keep)):0}
}
function release(old:Song[],keep:Song[]=[]){
 const active=new Set(keep.map(s=>s.url))
 for(const song of old)if(song.url.startsWith('blob:')&&!active.has(song.url))URL.revokeObjectURL(song.url)
}

// Only the music source passes through this analyser. UI sounds never move the map.
function connect(audio:HTMLAudioElement,context:AudioContext):Graph{
 const analyser=context.createAnalyser(),gain=context.createGain()
 analyser.fftSize=2048
 analyser.minDecibels=-84
 analyser.maxDecibels=-16
 analyser.smoothingTimeConstant=.7
 const source=context.createMediaElementSource(audio)
 source.connect(analyser).connect(gain).connect(context.destination)
 return {context,analyser,gain,source}
}
function meter(graph:Graph,screen:HTMLElement|null){
 const {context,analyser}=graph
 const bars=Array.from(screen?.querySelectorAll('i')??[])
 const data=new Uint8Array(analyser.frequencyBinCount)
 const limits=[26,69,115,185,300,480,760,1200,1950,3100,4900,8000,15500]
  .map(hz=>Math.min(data.length,Math.round(hz*analyser.fftSize/context.sampleRate)))
 const city=document.querySelector('.city')
 let pin:HTMLElement|null=null,frame=0,last=0,peak=0
 function stop(){
  cancelAnimationFrame(frame)
  pin?.style.removeProperty('--bass')
  for(const b of bars)b.style.transform=''
 }
 function draw(now:number){
  if(document.hidden||!document.documentElement.classList.contains('motion')){stop();return}
  frame=requestAnimationFrame(draw)
  if(now-last<30)return
  last=now
  if(city&&(!pin?.isConnected||!pin.classList.contains('selected'))){
   pin?.style.removeProperty('--bass')
   pin=city.querySelector('.district.selected')
  }
  analyser.getByteFrequencyData(data)
  let bass=0
  for(let i=0;i<12;i++){
   let power=0
   for(let j=limits[i];j<limits[i+1];j++)power+=data[j]**2
   const volume=Math.sqrt(power/Math.max(1,limits[i+1]-limits[i]))/255
   if(i<3)bass+=volume/3
   if(bars[i])bars[i].style.transform='scaleY('+Math.max(.025,volume).toFixed(3)+')'
  }
  peak=Math.max(peak*.79,bass*bass)
  pin?.style.setProperty('--bass',peak.toFixed(2))
 }
 function restart(){
  stop()
  if(!document.hidden&&document.documentElement.classList.contains('motion'))frame=requestAnimationFrame(draw)
 }
 const observer=new MutationObserver(restart)
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']})
 document.addEventListener('visibilitychange',restart)
 restart()
 return ()=>{stop();observer.disconnect();document.removeEventListener('visibilitychange',restart)}
}

export function NeonDeck(){
 const holder=useRef<HTMLDivElement>(null),toggle=useRef<HTMLButtonElement>(null)
 const audio=useRef<HTMLAudioElement>(null),upload=useRef<HTMLInputElement>(null)
 const graph=useRef<Graph|null>(null),screen=useRef<HTMLDivElement>(null)
 const local=useRef<Song[]>([]),current=useRef<Song|undefined>(undefined)
 const [onDevice,setOnDevice]=useState(false)
 const [mix,setMix]=useState(()=>!!setting('shuffle',1))
 const [queue,setQueue]=useState<Queue>(()=>buildQueue(tracks,mix))
 const [open,show]=useState(false),[list,showList]=useState(false)
 const [clearing,confirmClear]=useState(false),[busy,setBusy]=useState(true)
 const [error,report]=useState(''),[status,notify]=useState('')
 const [playing,setPlaying]=useState(false),[waiting,setWaiting]=useState(false)
 const [duration,setDuration]=useState(0),[position,setPosition]=useState(0)
 const [volume,setVolume]=useState(()=>setting('volume',.52)),[mute,setMute]=useState(()=>!!setting('mute',0))
 const [sound,toggleSound]=useSfx()
 const {songs,at}=queue,track=songs[at]
 const intent=useRef(false),attempt=useRef(0),backup=useRef(false)
 const muted=mute||volume===0

 useEffect(()=>{
  let disposed=false
  loadSongs().then(songs=>{
   if(disposed){release(songs);return}
   if(songs.length){
    local.current=songs
    setOnDevice(true)
    setQueue(buildQueue(songs,mix))
   }
  }).catch(()=>{if(!disposed)notify('Saved music is unavailable. You can still use the built-in tracks.')})
   .finally(()=>{if(!disposed)setBusy(false)})
  const el=audio.current!
  return ()=>{
   disposed=true
   el.pause()
   el.removeAttribute('src')
   el.load()
   const nodes=graph.current
   nodes?.source.disconnect()
   nodes?.analyser.disconnect()
   nodes?.gain.disconnect()
   release(local.current)
  }
 },[])
 useEffect(()=>{
  if(!open)return
  playCue('open')
  function close(){show(false);confirmClear(false)}
  function away(e:Event){if(!holder.current?.contains(e.target as Node))close()}
  function escape(e:KeyboardEvent){
   if(e.key==='Escape'){
    if(clearing)confirmClear(false)
    else{close();toggle.current?.focus()}
   }
  }
  document.addEventListener('keydown',escape)
  document.addEventListener('pointerdown',away)
  document.addEventListener('focusin',away)
  window.addEventListener('hashchange',close)
  return ()=>{
   document.removeEventListener('keydown',escape)
   document.removeEventListener('pointerdown',away)
   document.removeEventListener('focusin',away)
   window.removeEventListener('hashchange',close)
  }
 },[open,clearing])

 // The panel may close and reopen on a different route while the same song plays.
 const home=location.hash.split('/')[0]
 useEffect(()=>{
  if(!playing||muted||!graph.current||(!open&&!document.querySelector('.city')))return
  return meter(graph.current,screen.current)
 },[playing,muted,open,home])
 useEffect(()=>{
  const node=graph.current
  if(node)node.gain.gain.setTargetAtTime(muted?0:volume,node.context.currentTime,.014)
  else if(audio.current)audio.current.volume=muted?0:volume
  save('volume',volume);save('mute',Number(mute))
 },[volume,mute,muted])

 function cue(song:Song,alternate=false){
  const player=audio.current!
  current.current=song
  backup.current=alternate
  setPosition(0);setDuration(0)
  player.src=alternate&&song.fallback?song.fallback:song.url
  player.load()
 }
 useEffect(()=>{
  if(open&&!busy&&track&&current.current!==track)cue(track)
 },[open,busy,track])

 function play(song:Song,alternate=false){
  const player=audio.current!
  const token=++attempt.current
  report('')
  intent.current=true
  if(current.current!==song||alternate||player.error)cue(song,alternate)
  try{
   const context=graph.current?.context??audioContext()
   if(context.state==='suspended')void context.resume().catch(()=>{})
   if(!graph.current){
    const node=connect(player,context)
    graph.current=node
    node.gain.gain.value=muted?0:volume
    player.volume=1
   }
  }catch{/* Basic media playback still works in browsers without Web Audio. */}
  setWaiting(true)
  void player.play().catch(()=>{
   if(token===attempt.current&&intent.current)failed()
  })
 }
 function pause(){
  ++attempt.current
  intent.current=false
  audio.current!.pause()
  setWaiting(false)
  setPlaying(false)
 }
 function failed(){
  const song=current.current
  if(!song)return
  const resume=intent.current
  ++attempt.current
  if(song.fallback&&!backup.current){
   if(resume)play(song,true)
   else cue(song,true)
   return
  }
  pause()
  report('This track could not play. Pick another track or add a different file.')
 }
 function switchTo(next:Queue,resume:boolean){
  pause()
  report('')
  setQueue(next)
  const song=next.songs[next.at]
  if(!song){current.current=undefined;return}
  cue(song)
  if(resume)play(song)
 }
 function step(delta:number){
  if(!songs.length)return
  switchTo({songs,at:(at+delta+songs.length)%songs.length},true)
 }
 function changeShelf(device:boolean,playNow=intent.current){
  setOnDevice(device)
  showList(false)
  confirmClear(false)
  switchTo(buildQueue(device?local.current:tracks,mix),playNow)
 }
 async function replaceSongs(files:File[]){
  if(busy)return
  setBusy(true);notify('')
  try{
   const next=files.length?await importSongs(files):await clearSongs().then(()=>[])
   const previous=local.current
   local.current=next
   changeShelf(!!next.length,files.length>0&&intent.current)
   release(previous,next)
   notify(next.length?next.length+' tracks on this device.':'Device copies removed.')
  }catch(e){notify(e instanceof Error?e.message:'Music could not be updated. Try again.')}
  finally{setBusy(false);confirmClear(false)}
 }
 const playingTitle=track?track.title+' · '+track.artist:'Add a track'
 return <div className="neon-deck" ref={holder} data-playing={playing}>
  <audio ref={audio} crossOrigin="anonymous" preload="metadata"
   onTimeUpdate={e=>setPosition(e.currentTarget.currentTime||0)}
   onDurationChange={e=>setDuration(Number.isFinite(e.currentTarget.duration)?e.currentTarget.duration:0)}
   onPlaying={()=>{setWaiting(false);setPlaying(true)}}
   onWaiting={()=>{if(intent.current)setWaiting(true)}}
   onPause={()=>setPlaying(false)}
   onEnded={()=>step(1)} onError={e=>{if(e.currentTarget.error)failed()}}/>
  <button className="deck-toggle" ref={toggle} aria-label="Neon Deck" aria-expanded={open} aria-controls="neon-player"
   title={playing?playingTitle:'Neon Deck · Music and sound'} onClick={()=>{show(!open);confirmClear(false)}}>
   {playing?<Disc3 size={20}/>:<CassetteTape size={19}/>}<span>Neon Deck</span>
  </button>
  {open&&<section className="deck-panel" id="neon-player" aria-label="Neon Deck music player">
   <div className="deck-head">
    <h2><CassetteTape size={21}/>Neon Deck</h2>
    <span>{songs.length?String(at+1).padStart(2,'0')+' / '+String(songs.length).padStart(2,'0'):'Empty'}</span>
    <button aria-label="Collapse player" onClick={()=>{show(false);toggle.current?.focus()}}><ChevronDown size={21}/></button>
   </div>
   <div className="deck-display">
    <div className="deck-track" aria-live="polite">
     <h3 title={track?.title}>{track?.title||'Add music'}</h3>
     <p>{track?.artist||'Choose files below'}</p>
    </div>
    <div className="deck-spectrum" ref={screen} aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i}/>)}</div>
   </div>
   <div className="deck-seek">
    <time>{clock(position)}</time>
    <input type="range" min="0" step=".1" max={duration||1} disabled={!duration} aria-label="Seek"
     aria-valuetext={clock(position)+' of '+clock(duration)} value={Math.min(position,duration)}
     style={{backgroundSize:(duration?position/duration*100:0)+'% 100%'}}
     onChange={e=>{audio.current!.currentTime=e.currentTarget.valueAsNumber;setPosition(e.currentTarget.valueAsNumber)}}/>
    <time>{clock(duration)}</time>
   </div>
   <div className="deck-transport">
    <button aria-label="Shuffle" title="Shuffle" aria-pressed={mix} disabled={busy||songs.length<2}
     onClick={()=>{setQueue(buildQueue(onDevice?local.current:tracks,!mix,track));setMix(!mix);save('shuffle',Number(!mix))}}><Shuffle size={18}/></button>
    <button aria-label="Previous track" title="Previous track" disabled={busy||!songs.length} onClick={()=>step(-1)}><SkipBack size={19} fill="currentColor"/></button>
    <button className="deck-play" aria-label={playing||waiting?'Pause':'Play'} disabled={busy||!track}
     onClick={()=>playing||waiting?pause():play(track)}>{playing||waiting?<Pause fill="currentColor" size={21}/>:<Play fill="currentColor" size={21}/>}</button>
    <button aria-label="Next track" title="Next track" disabled={busy||!songs.length} onClick={()=>step(1)}><SkipForward size={19} fill="currentColor"/></button>
    <button aria-label={list?'Hide playlist':'Show playlist'} title="Playlist" aria-expanded={list} onClick={()=>showList(!list)}><ListMusic size={20}/></button>
   </div>
   <div className="deck-mix">
    <button aria-label={muted?'Unmute':'Mute'} title={muted?'Unmute':'Mute'} onClick={()=>{if(!volume)setVolume(.5);setMute(!muted)}}>
     {muted?<VolumeX size={19}/>:<Volume2 size={19}/>}
    </button>
    <input type="range" aria-label="Volume" aria-valuetext={Math.round(volume*100)+'%'} min={0} max={1} step={.01} value={volume}
     style={{backgroundSize:(volume*100)+'% 100%'}} onChange={e=>{setMute(false);setVolume(e.currentTarget.valueAsNumber)}}/>
    <button role="switch" aria-label="Sound effects" aria-checked={sound} onClick={()=>toggleSound(!sound)}>
     SFX <span>{sound?'On':'Off'}</span>
    </button>
   </div>
   {error&&<p className="deck-error" role="alert">{error}</p>}
   {list&&<div className="deck-list" role="group" aria-label="Playlist">
    {songs.map((song,i)=><button key={i} aria-current={i===at?'true':undefined} disabled={busy} onClick={()=>switchTo({at:i,songs},true)}>
     <span>{i===at?<Disc3 size={17}/>:String(i+1).padStart(2,'0')}</span>{song.title}
    </button>)}
   </div>}
   <div className="deck-files">
    <div className="deck-add">
     <button disabled={busy} onClick={()=>upload.current?.click()}><FolderPlus size={17}/>{busy?'Loading…':'Add music'}</button>
     <input type="file" aria-label="Import audio" hidden multiple ref={upload} accept=".zip,.mp3,.wav,.m4a,.ogg,.flac"
      onChange={e=>{const files=Array.from(e.currentTarget.files||[]);e.currentTarget.value='';if(files.length)void replaceSongs(files)}}/>
     {local.current.length>0&&<>
      <button disabled={busy} onClick={()=>changeShelf(!onDevice,true)}>{onDevice?'Play built-in':'My music · '+local.current.length}</button>
      <button disabled={busy} aria-label="Remove imported music" title="Remove imported music" onClick={()=>confirmClear(!clearing)}><Trash2 size={16}/></button>
     </>}
    </div>
    {clearing?<div className="deck-clear">
     <p>Remove {local.current.length} imported tracks from this browser? Your original files stay on your device.</p>
     <button disabled={busy} onClick={()=>confirmClear(false)}><X size={16}/>Cancel</button>
     <button disabled={busy} onClick={()=>void replaceSongs([])}><Check size={16}/>Remove</button>
    </div>:<p role="status">{busy?'Loading your music…':status||(waiting?'Buffering…':'ZIP or audio files stay in this browser.')}</p>}
   </div>
  </section>}
 </div>
}
