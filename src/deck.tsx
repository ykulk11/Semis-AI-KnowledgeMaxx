import {useEffect,useRef,useState} from 'react'
import type {CSSProperties,KeyboardEvent as ReactKeyboardEvent,PointerEvent as ReactPointerEvent} from 'react'
import {CassetteTape,Check,ChevronDown,Disc3,FolderPlus,ListMusic,Pause,Play,RadioTower,Shuffle,SkipBack,SkipForward,Trash2,Volume2,VolumeX,X} from 'lucide-react'
import {audioContext,playCue,useSfx} from './sfx'
import {tracks} from './tracks.js'
import {loadSongs,importSongs,clearSongs,type Song} from './library'
import {districtDefs,districtOf,districtVars,hashSeed,isTrack,seeded} from './districts'
import {DistrictScene} from './scene'
import type {Track} from './types'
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

/* District stations: each district is a rooftop radio preset. Tuning
   re-themes the deck (palette, skyline seed, sign) and, while shuffle
   is on, re-sequences the queue deterministically from the shelf's
   canonical order. It never touches the audio source, the current
   song, or stored/imported music. The preset is a new preference key;
   the existing sq-deck-* keys keep their exact meaning. */
const freqOf=(id:Track)=>(88.1+districtDefs.findIndex(d=>d.id===id)*1.7).toFixed(1)
function initialStation():Track{
 try{
  const saved=localStorage.getItem('sq-deck-station')
  if(isTrack(saved))return saved
 }catch{/* Browser storage is optional. */}
 const arg=location.hash.slice(1).split('/')[1]
 return isTrack(arg)?arg:'systems'
}
function stationQueue(shelf:Song[],station:Track,keep:Song):Queue|null{
 const at=shelf.indexOf(keep)
 if(at<0||shelf.length<2)return null
 const rand=seeded(hashSeed(station+'|'+shelf.map(s=>s.title).join('|')))
 const copy=shelf.slice()
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(rand()*(i+1))
  ;[copy[i],copy[j]]=[copy[j],copy[i]]
 }
 return {songs:copy,at:copy.indexOf(keep)}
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
function meter(graph:Graph,screen:HTMLElement|null,stage:HTMLElement|null){
 const {context,analyser}=graph
 const bars=Array.from(screen?.querySelectorAll('i')??[])
 /* The rooftop equalizer skyline: one lit building per analyser band,
    plus --level on the deck root for the tower beacon and toggle glow.
    Same rAF loop, same throttle, same hidden/reduced-motion gating. */
 const towers=Array.from(stage?.querySelectorAll<HTMLElement>('.deck-eq i')??[])
 const data=new Uint8Array(analyser.frequencyBinCount)
 const limits=[26,69,115,185,300,480,760,1200,1950,3100,4900,8000,15500]
  .map(hz=>Math.min(data.length,Math.round(hz*analyser.fftSize/context.sampleRate)))
 const city=document.querySelector('.city')
 let pin:HTMLElement|null=null,frame=0,last=0,peak=0
 function stop(){
  cancelAnimationFrame(frame)
  pin?.style.removeProperty('--bass')
  stage?.style.removeProperty('--level')
  for(const b of bars)b.style.transform=''
  for(const b of towers)b.style.transform=''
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
   if(towers[i])towers[i].style.transform='scaleY('+Math.max(.14,Math.min(1,volume*1.25)).toFixed(3)+')'
  }
  peak=Math.max(peak*.79,bass*bass)
  pin?.style.setProperty('--bass',peak.toFixed(2))
  stage?.style.setProperty('--level',peak.toFixed(2))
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
 const [station,setStation]=useState<Track>(initialStation)
 const jog=useRef<{x:number,at:number,moved:boolean}|null>(null)
 const dialing=useRef(false)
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
  return meter(graph.current,screen.current,holder.current)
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
 function tune(id:Track){
  if(id===station)return
  setStation(id)
  try{localStorage.setItem('sq-deck-station',id)}catch{/* Session only. */}
  playCue('hover') /* a tuner tick, throttled inside playCue */
  /* Station programming: with shuffle on, the preset re-sequences the
     queue around the song already playing. Shuffle off keeps the
     shelf's straight order; either way playback is untouched. */
  if(mix&&track){
   const next=stationQueue(onDevice?local.current:tracks,id,track)
   if(next)setQueue(next)
  }
 }
 function dialTo(e:ReactPointerEvent<HTMLDivElement>){
  const r=e.currentTarget.getBoundingClientRect()
  const i=Math.max(0,Math.min(districtDefs.length-1,Math.floor((e.clientX-r.left)/r.width*districtDefs.length)))
  tune(districtDefs[i].id)
 }
 /* Turntable jog: horizontal drag scrubs, a plain click play/pauses,
    arrow keys seek. Scrubbing only moves currentTime. */
 function jogStart(e:ReactPointerEvent<HTMLButtonElement>){
  jog.current={x:e.clientX,at:audio.current?.currentTime||0,moved:false}
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function jogMove(e:ReactPointerEvent<HTMLButtonElement>){
  const j=jog.current,player=audio.current
  if(!j||!player||!duration)return
  const dx=e.clientX-j.x
  if(Math.abs(dx)>6)j.moved=true
  if(!j.moved)return
  const next=Math.max(0,Math.min(duration,j.at+dx*duration/260))
  player.currentTime=next;setPosition(next)
 }
 function jogEnd(){
  /* Let the click that follows a scrub see `moved` and stand down. */
  setTimeout(()=>{jog.current=null},0)
 }
 function jogKeys(e:ReactKeyboardEvent<HTMLButtonElement>){
  if(!duration||(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'))return
  e.preventDefault()
  const next=Math.max(0,Math.min(duration,(audio.current?.currentTime||0)+(e.key==='ArrowRight'?10:-10)))
  audio.current!.currentTime=next;setPosition(next)
 }
 const homeDistrict=districtOf(station)
 const nextTrack=songs.length>1?songs[(at+1)%songs.length]:undefined
 const playingTitle=track?track.title+' · '+track.artist:'Add a track'
 return <div className="neon-deck" ref={holder} data-playing={playing} data-district={station}
  style={districtVars(station) as CSSProperties}>
  <audio ref={audio} crossOrigin="anonymous" preload="metadata"
   onTimeUpdate={e=>setPosition(e.currentTarget.currentTime||0)}
   onDurationChange={e=>setDuration(Number.isFinite(e.currentTarget.duration)?e.currentTarget.duration:0)}
   onPlaying={()=>{setWaiting(false);setPlaying(true)}}
   onWaiting={()=>{if(intent.current)setWaiting(true)}}
   onPause={()=>setPlaying(false)}
   onEnded={()=>step(1)} onError={e=>{if(e.currentTarget.error)failed()}}/>
  <button className="deck-toggle" ref={toggle} aria-label="Neon Deck" aria-expanded={open} aria-controls="neon-player"
   title={playing?playingTitle:'Neon Deck · '+freqOf(station)+' FM '+homeDistrict.district} onClick={()=>{show(!open);confirmClear(false)}}>
   {playing?<Disc3 size={20}/>:<CassetteTape size={19}/>}<span>Neon Deck</span><i className="deck-toggle-beacon" aria-hidden="true"/>
  </button>
  {open&&<section className="deck-panel" id="neon-player" aria-label="Neon Deck music player">
   {/* The rooftop: the station district's living skyline behind the
       club deck. Windows light with that district's lesson progress;
       the equalizer buildings along the parapet dance to the music. */}
   <div className="deck-hero">
    <div className="deck-scene" aria-hidden="true">
     <DistrictScene track={station} variant="backdrop" parallax={false}/>
    </div>
    <div className="deck-tower" aria-hidden="true">
     <i className="deck-tower-ring"/><i className="deck-tower-ring deck-tower-ring-b"/>
     <span className="deck-tower-mast"/><span className="deck-tower-beacon"/>
    </div>
    <div className="deck-head">
     <h2><RadioTower size={20}/><span>Neon Deck<small>Rooftop radio · Neon City</small></span></h2>
     <span>{songs.length?String(at+1).padStart(2,'0')+' / '+String(songs.length).padStart(2,'0'):'Empty'}</span>
     <button aria-label="Collapse player" onClick={()=>{show(false);toggle.current?.focus()}}><ChevronDown size={21}/></button>
    </div>
    <div className="deck-display">
     <div className="deck-track" aria-live="polite">
      <span className="deck-onair"><i aria-hidden="true"/>{playing?'On air':waiting?'Buffering':'Standby'} · {freqOf(station)} FM · {homeDistrict.district}</span>
      <h3 title={track?.title}>{track?.title||'Add music'}</h3>
      <p>{track?.artist||'Choose files below'}</p>
      <div className="deck-spectrum" ref={screen} aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i}/>)}</div>
     </div>
     <div className="deck-turntable">
      <span className="deck-tonearm" aria-hidden="true"><i/></span>
      <button className="deck-platter" disabled={busy||!track}
       aria-label={(playing||waiting?'Pause':'Play')+' on the turntable'}
       title="Play / pause · drag sideways to scrub · arrow keys seek"
       onPointerDown={jogStart} onPointerMove={jogMove} onPointerUp={jogEnd} onPointerCancel={jogEnd}
       onKeyDown={jogKeys}
       onClick={()=>{if(jog.current?.moved)return;playing||waiting?pause():play(track)}}>
       <span className="deck-vinyl" aria-hidden="true"><i className="deck-vinyl-label"/><i className="deck-vinyl-dot"/></span>
      </button>
     </div>
    </div>
    <div className="deck-eq" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i}/>)}</div>
   </div>
   <div className="deck-marquee" aria-hidden="true">
    <div className="deck-marquee-track">
     {[0,1].map(copy=><span key={copy}>{freqOf(station)} FM {homeDistrict.district} · {track?track.title+' — '+track.artist:'Add music below'}{nextTrack?' · Up next: '+nextTrack.title:''} · {onDevice?'Your imported crate':'Built-in soundtrack'} · </span>)}
    </div>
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
   <div className="deck-stations">
    <div className="deck-stations-head">
     <span><RadioTower size={14}/>District stations</span>
     <span>{freqOf(station)} FM · {homeDistrict.district}</span>
    </div>
    {/* Drag across the dial to tune; the billboards below are the
        keyboard/touch path to the same presets. */}
    <div className="deck-dial" aria-hidden="true"
     onPointerDown={e=>{dialing.current=true;e.currentTarget.setPointerCapture(e.pointerId);dialTo(e)}}
     onPointerMove={e=>{if(dialing.current)dialTo(e)}}
     onPointerUp={()=>{dialing.current=false}} onPointerCancel={()=>{dialing.current=false}}>
     <i className="deck-dial-needle" style={{left:'calc('+((districtDefs.findIndex(d=>d.id===station)+.5)*10)+'% - 1px)'}}/>
    </div>
    <div className="deck-station-row" role="group" aria-label="District stations">
     {districtDefs.map(d=><button key={d.id} data-district={d.id} aria-pressed={d.id===station}
       aria-label={'Tune to '+d.district+', '+freqOf(d.id)+' FM'}
       title={d.district+' · '+d.name+(mix?' · re-sequences the shuffle':'')}
       onClick={()=>tune(d.id)}>
      <strong>{d.short}</strong><span>{freqOf(d.id)}</span>
     </button>)}
    </div>
    <p className="deck-stations-note">{mix?'Tuning re-sequences the shuffle around the current song.':'Tuning sets the skyline; shuffle off keeps shelf order.'}</p>
   </div>
   {error&&<p className="deck-error" role="alert">{error}</p>}
   {list&&<div className="deck-list" role="group" aria-label="Playlist">
    {songs.map((song,i)=><button key={i} data-district={districtDefs[i%districtDefs.length].id}
     aria-current={i===at?'true':undefined} disabled={busy} onClick={()=>switchTo({at:i,songs},true)}>
     <span className="deck-bill-no">{i===at?<Disc3 size={17}/>:String(i+1).padStart(2,'0')}</span>
     <span className="deck-bill-text"><strong>{song.title}</strong><small>{song.artist}</small></span>
     {i===at&&<span className="deck-bill-air">On air</span>}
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
