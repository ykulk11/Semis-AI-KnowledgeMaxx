import {useRef} from 'react'
import type {CSSProperties} from 'react'
import {useLessonReturn,useWorkspace} from './journey'
import {ArrowRight,ArrowLeft,RotateCcw,Lightbulb,RadioTower,MemoryStick,Disc3,MessageSquare,ScanText,Cpu,Network,Database,Send,Check,Shuffle,Waves,PlugZap} from 'lucide-react'
import type {LucideIcon} from 'lucide-react'
import {Source,LessonRow,SkylineStrip,DistrictSign,Billboard} from './shared'
import {lookup,estimateMemory,estimateYield} from './engine'
import {districtOf} from './districts'
import type {Track} from './types'
import {art,num} from './assets'
import './labs.css'

/* ------------------------------------------------------------------ */
/* Bench registry. Old ids (stack / memory / wafer) are frozen: they  */
/* are deep-linked from lessons and docs. Unknown tabs fall back to  */
/* the prompt bench, exactly as before.                               */
/* ------------------------------------------------------------------ */
type BenchId='stack'|'memory'|'wafer'|'optics'|'power'
interface Bench{id:BenchId,label:string,short:string,code:string,track:Track,icon:LucideIcon,blurb:string}
const benches:Bench[]=[
 {id:'stack',label:'Trace a prompt',short:'Prompt',code:'M-01',track:'models',icon:RadioTower,
  blurb:'Follow one question through every layer of the stack, from chat box to streamed answer.'},
 {id:'memory',label:'Model memory',short:'Memory',code:'M-02',track:'compute',icon:MemoryStick,
  blurb:'Load a model onto real accelerators and find the precision where it stops fitting.'},
 {id:'wafer',label:'Wafer yield',short:'Wafer',code:'M-03',track:'silicon',icon:Disc3,
  blurb:'Cut dies from a 300 mm wafer and watch random defects decide how many survive.'},
 {id:'optics',label:'Optics link budget',short:'Optics',code:'M-04',track:'optics',icon:Waves,
  blurb:'Fire light down a fiber and check whether enough of it arrives to be read.'},
 {id:'power',label:'Power & cooling',short:'Power',code:'M-05',track:'power',icon:PlugZap,
  blurb:'Size the megawatts, the heat and the coolant loop behind a hall of AI racks.'},
]

const fmt=(n:number,d=1)=>n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
const trim=(n:number,d=2)=>String(Number(n.toFixed(d)))

/* Physical fader: a native range input (keyboard + screen-reader
   friendly) dressed as a machine control, with tick marks, end stops
   and a lit value plate. */
function Slider({label,suffix='',min,max,step,value,set,format,hint}:
 {label:string,suffix?:string,min:number,max:number,step:number,value:number,
  set:(v:number)=>void,format?:(v:number)=>string,hint?:string}){
 const show=format??((v:number)=>trim(v)+suffix)
 const fill=(value-min)/(max-min)*100
 return <label className="slider fader">
  <span className="row fader-head">{label}<output aria-hidden="true">{show(value)}</output></span>
  <span className="fader-track">
   <input aria-label={label} aria-valuetext={show(value)} type="range" min={min} max={max} step={step} value={value}
    style={{'--fill':fill+'%'} as CSSProperties} onChange={e=>set(+e.target.value)}/>
   <span className="fader-ticks" aria-hidden="true">{Array.from({length:11},(_,i)=><i key={i} className={i*10<=fill?'lit':''}/>)}</span>
  </span>
  <span className="fader-ends" aria-hidden="true"><span>{show(min)}</span>{hint&&<em>{hint}</em>}<span>{show(max)}</span></span>
 </label>
}

/* Throw-switch group for discrete machine settings. */
function Levers({label,value,set,options}:
 {label:string,value:number,set:(v:number)=>void,options:{v:number,label:string}[]}){
 return <fieldset className="levers"><legend>{label}</legend>
  <div className="lever-row">{options.map(o=>
   <button key={o.v} type="button" aria-pressed={value===o.v} className={'lever'+(value===o.v?' thrown':'')}
    onClick={()=>set(o.v)}><i aria-hidden="true"/>{o.label}</button>)}
  </div>
 </fieldset>
}

function Gauges({items}:{items:{value:string,label:string,tone?:'ok'|'warn'|'bad'}[]}){
 return <div className="gauges">{items.map(g=>
  <div key={g.label} className={g.tone?'tone-'+g.tone:''}><strong>{g.value}</strong>{g.label}</div>)}
 </div>
}

/* Signpost to the related district's lessons. Links to the track,
   not a lesson id, so it stays correct as new lessons land. */
function DistrictLink({track,text}:{track:Track,text:string}){
 const def=districtOf(track)
 return <a className="district-link" data-district={track} href={'#learn/'+track}>
  <span><small>{def.district} · {def.name}</small>{text}</span><ArrowRight size={18}/>
 </a>
}

function Departure({children}:{children:React.ReactNode}){
 return <section className="departure"><h2 className="spaced">Go deeper</h2>
  <div className="results">{children}</div></section>
}

/* ============================ M-01 prompt ============================ */
const stages=[
 ['The app','Ask “Why are chips round?”','model-to-application','A chat app sends more than your question. It can include instructions, earlier messages and relevant documents. A server chooses a model and schedules the request alongside others. For this example, imagine a text model that already has its weights loaded on two GPUs.','A long pause before the first word could come from a queue. Compare the same prompt when the service is quiet. A faster processor alone may leave that queue intact.'],
 ['Tokens','Turn characters into IDs','tokens-embeddings','The tokenizer splits your question into familiar pieces. One vocabulary might have a single entry for “chips” while another might split the word. The model looks up a vector of numbers for each piece. These vectors are the starting point for calculations that use context to distinguish a silicon chip from a potato chip.','Long chat histories add input tokens even when the latest question is short. Try comparing a fresh chat to a long thread.'],
 ['Compute','Read the prompt in parallel','matrix-engines','During prefill, the model processes many input positions together. Arrays of transistors in each GPU carry out the same small arithmetic operations across blocks of numbers. Attention lets each position combine information from earlier positions. The final position produces scores for the first possible pieces of the answer.','More input positions mean more work before the first token. A faster matrix engine can help if those operations are the bottleneck.'],
 ['Network','Combine partial results','gpu-links','In this example, the model is split across two GPUs. Each holds part of a layer and calculates a partial result. A high-speed link lets them combine those pieces so both can continue. This exchange happens inside many layers, during both prefill and generation. A model on a single GPU can skip this particular exchange.','Doubling the processors can increase time spent waiting for data. Measure communication time and how much can overlap with calculations.'],
 ['Memory','Generate the next token','kv-cache','A decoding rule picks a token from the scores. To predict the following token, the model uses that choice and stored keys and values from earlier positions. This cache avoids repeating earlier work. The GPU still moves large amounts of data from its attached memory into its compute units, including the weights for the next pass.','Small batches can leave the math units waiting for memory. Longer contexts make the cache bigger. A model can fit alone and still run out of space when many people use it.'],
 ['Answer','Check the answer and its cost','economics-of-inference','Decoded pieces stream back to your screen. A good answer would challenge the premise. Silicon wafers are usually round because they are sliced from cylindrical crystals. Individual dies are typically rectangular. The service paid for computing time, memory and networking to generate that distinction, whether the answer was correct or not.','Measure cost per useful answer. A smaller model may cost less per token but require more retries. Compare both models on a set of questions with known answers.']
]
const ports=[MessageSquare,ScanText,Cpu,Network,Database,Send]
const displays=['Request','Example token IDs','Parallel compute','Partial sums','Example next token','Streamed reply']
const tokens=['Why',' are',' chips',' round','?']
const candidates=[['Silicon',50],['Most',25],['The',15],['Other',10]] as const
function Monitor({step}:{step:number}){
 return <div className="bench-screen" key={step}>
  <div className="screen-bar"><span>{displays[step]}</span><i/><i/><i/></div>
  <div className="work-display">
   {step===0&&<>
    <img className="lab-scout" src={art('scout')} alt=""/>
    <div className="prompt-text">Why are chips round?<i/></div>
   </>}
   {step===1&&<div className="token-strip">{tokens.map((text,i)=><div key={text}><b>{text}</b><span>↓</span>{[81,59,310,162,7][i]}</div>)}</div>}
   {(step===2||step===3)&&<div className="gpu-pair">
    {['A','B'].map((gpu,j)=><div key={gpu}><span>GPU {gpu}</span>
     {step===2?<div className="processing">{Array.from({length:36},(_,k)=><i key={k} style={{animationDelay:-(k%6*.19+j*.06)+'s'}}/>)}</div>
     :<b>{j===0?3:5}</b>}
    </div>)}
    {step===3&&<><div className="data-link" aria-hidden="true"><i/><i/></div><small>3 + 5 → 8</small></>}
   </div>}
   {step===4&&<div className="prediction">{candidates.map(([word,percent])=><div key={word}><span>{word}</span><i style={{width:percent+'%'}}/>{percent}%</div>)}</div>}
   {step===5&&<div className="streamed">{'Silicon wafers are round because they are sliced from cylindrical crystals. The chips cut from them are usually rectangular.'.split(' ').map((word,i)=><span key={i} style={{animationDelay:i*.1+'s'}}>{word} </span>)}<i/></div>}
  </div>
  <div className="stack-layers" aria-hidden="true">
   {stages.map(([label],j)=><span key={label} className={j<step?'done':j===step?'live':''}><i/>{label}</span>)}
  </div>
 </div>
}
function Path(){
 const [i,select]=useWorkspace('lab.step',0)
 const stage=useRef<HTMLElement>(null)
 function advance(next:number){
  select(next)
  const el=stage.current
  if(el&&el.getBoundingClientRect().top<0)el.scrollIntoView({block:'start'})
 }
 const [,name,id,body,why]=stages[i],lesson=lookup[id]
 return <>
  <div className="steps" role="group" aria-label="Request stages">
   <i className="flow-packet" aria-hidden="true" style={{left:'calc('+((i+.5)/6*100)+'% - 5px)'}}/>
   {stages.map(([label],j)=>{
    const Icon=ports[j]
    return <button key={label} className={j<i?'traced':''} aria-pressed={i===j} onClick={()=>select(j)}>
     <span>{j<i?<Check size={19}/>:<Icon size={19}/>}</span>{label}
    </button>
   })}</div>
  <section ref={stage} className="stage machine-deck" data-track={lesson.track} data-district={lesson.track}>
   <Monitor step={i}/>
   <div className="trace-copy" key={i} aria-live="polite"><span className="eyebrow">Step {num(i+1)} / 06</span><h2>{name}</h2><p>{body}</p></div>
   <div className="explain"><Lightbulb className="amber" size={21}/><p>{why}</p></div>
   <div className="row"><button className="btn secondary" disabled={i===0} onClick={()=>advance(i-1)}><ArrowLeft size={16}/> Back</button>
    <button className="btn primary" onClick={()=>advance((i+1)%6)}>{i===5?<>Restart <RotateCcw size={16}/></>:<>Next step <ArrowRight size={16}/></>}</button></div>
  </section>
  <Departure><LessonRow lesson={lesson}/>{i===5&&<LessonRow lesson={lookup['sand-to-silicon']}/>}</Departure>
 </>
}

/* ============================ M-02 memory ============================ */
function Rack({weights,size,count}:{weights:number,size:number,count:number}){
 // Show a minimum of four slots, then switch to groups of five for large clusters.
 const slots=count>8?Math.ceil(count/5)*5:Math.max(4,count)
 return <div aria-hidden="true" className={'device-rack'+(slots>8?' dense':'')}>
  {Array.from({length:slots},(_,j)=>{
   const used=Math.max(0,Math.min(size,weights-size*j))
   return <div key={j} className={used?'occupied':''} title={'Device '+(j+1)+' · '+used+' of '+size+' GB'}>
    <span>{num(j+1)}</span><i><b style={{width:100*used/size+'%'}}/></i><small>{used} GB</small>
   </div>
  })}
 </div>
}
function Memory(){
 const [params,p]=useWorkspace('lab.params',70),[bits,b]=useWorkspace('lab.bits',16),[size,c]=useWorkspace('lab.capacity',80)
 const {weights,minDevices,free}=estimateMemory(params,bits,size)
 return <>
 <div className="experiment memory-bench machine-deck" data-track="compute" data-district="compute">
  <div className="controls"><h2>Can the model fit?</h2><p>Load a model onto one accelerator. How many bits can you keep per weight before you need a second device?</p>
  <div className="lab-presets">{[[7,16],[70,80],[175,48]].map(([n,s])=><button key={n} onClick={()=>{p(n);c(s);b(16)}} aria-label={'Load '+n+' billion parameters on '+s+' GB at 16 bits'}>{n}B · {s} GB</button>)}</div>
  <Slider label="Parameters" suffix="B" min={1} max={200} step={1} value={params} set={p}/>
  <Levers label="Weight precision" value={bits} set={b} options={[4,8,16,32].map(n=>({v:n,label:n+' bit'}))}/>
  <Slider label="Memory per device" suffix=" GB" min={16} max={192} step={8} value={size} set={c}/>
  </div>
  <div className="readout" aria-live="polite">
   <span className="eyebrow">Weight storage</span>
   <div className="capacity"><strong>{weights} GB</strong><span>{minDevices} {minDevices===1?'device':'devices'} min.</span></div>
   <Rack weights={weights} count={minDevices} size={size}/>
   <p>{free<0?Math.abs(free)+' GB over one device’s capacity.':free+' GB left on one device before runtime overhead.'}</p>
   <p className="formula">{params}B × {bits} bits ÷ 8 = {weights} GB</p>
  </div>
 </div>
 <section className="wall-note"><h3>Why a smaller file can still run out of memory</h3>
 <p>Each parameter needs storage. Fewer bits mean more parameters fit, but rounding can change predictions. Check the model on representative tasks after quantizing it. Here GB means one billion bytes. This lower bound assumes perfect packing. It excludes metadata, temporary calculations, cached context and copies of weights. Sharding across devices may add communication costs.</p>
 <Source pair={['Google Cloud · Selecting GPUs for LLM serving','https://cloud.google.com/blog/products/ai-machine-learning/selecting-gpus-for-llm-serving-on-gke']}/></section>
 <Departure><LessonRow lesson={lookup['kv-cache']}/><LessonRow lesson={lookup['hbm-bandwidth']}/></Departure></>
}

/* ============================ M-03 wafer ============================ */
function Wafer(){
 const [area,a]=useWorkspace('lab.area',400),[density,d]=useWorkspace('lab.density',.12)
 const {pass,dies,expected}=estimateYield(area,density)
 const [sample,roll]=useWorkspace<number[]>('lab.sample',[])
 const outcomes=dies.map(({good},i)=>sample[i]===undefined?good:sample[i]<pass)
 const passed=outcomes.filter(Boolean).length
 const side=Math.sqrt(area)
 return <>
 <div className="experiment machine-deck yield-bench" data-track="silicon" data-district="silicon"><div className="controls"><h2>How many dies survive?</h2><p>Start with a 300 mm wafer. Change the size of a square die and the number of defects per square centimeter.</p>
  <Slider label="Die area" min={50} max={800} step={10} suffix=" mm²" value={area} set={n=>{a(n);roll([])}}/>
  <Slider label="Defects per cm²" min={0} max={.5} step={.01} value={density} set={d} format={v=>v.toFixed(2)}/>
  <Gauges items={[
   {value:String(dies.length),label:'Whole dies'},
   {value:(pass*100).toFixed(1)+'%',label:'Yield',tone:pass>=.8?'ok':pass>=.5?'warn':'bad'},
   {value:String(Math.round(expected)),label:'Expected good'}]}/>
  <button className="btn secondary" onClick={()=>roll(Array.from(dies,()=>Math.random()))}><Shuffle size={16}/>Sample another wafer</button>
  </div>
  <div className="wafer readout-screen">
   <svg viewBox="-162 -162 324 324" aria-label="Simulated wafer with passing and defective dies" role="img">
    <defs>
     <linearGradient id="die-light" x2="1" y2="1"><stop stopColor="#8cddff"/><stop offset=".5" stopColor="#b497ff"/><stop offset="1" stopColor="#7958ff"/></linearGradient>
     <linearGradient id="die-defect" x2="1" y2="1"><stop stopColor="#ffca89"/><stop offset="1" stopColor="#ff617d"/></linearGradient>
    </defs>
    <circle r="158" stroke="#66548d" strokeDasharray="1 7.27" strokeWidth="5" fill="none"/>
    <circle r="150" fill="#100e28" stroke="url(#die-light)" strokeWidth="2"/>
    {dies.map(({x,y},i)=><rect key={i+'-'+(outcomes[i]?'p':'f')} className="die" style={{animationDelay:(i%28)*14+'ms'}}
     x={x-side*.46} y={y-side*.46} width={side*.92} height={side*.92} rx={side*.06}
     fill={outcomes[i]?'url(#die-light)':'url(#die-defect)'}/>)}
   </svg>
   <p aria-live="polite"><span>{passed} pass</span> <span>{dies.length-passed} defective</span></p>
  </div>
 </div>
 <section className="wall-note"><h3>Why shrinking a die pays twice</h3><p>Smaller rectangles fit around the wafer edge more efficiently, and a random defect has less surface to hit. The grid counts complete squares in one centered layout with no cutting gaps. Each colored square is one die in a simulated run. Sample another wafer to see how the counts vary around the same expected value.</p>
 <p className="formula">Yield = exp(−{density} × {area/100}) = {(pass*100).toFixed(1)}%</p>
 <p>This Poisson model treats defects as independent and every hit as fatal. Real defects can cluster, and redundancy can rescue damaged circuits. The calculation also ignores losses during assembly and test.</p>
 <Source pair={['SIAM · Fabrication cost and Poisson yield','https://arxiv.org/pdf/2108.08903#page=23']}/></section>
 <Departure><LessonRow lesson={lookup['defect-density']}/><LessonRow lesson={lookup['chiplet-break-even']}/></Departure></>
}

/* ============================ M-04 optics ============================
   Link budget, in decibels. Received power = transmit power minus
   every loss on the path. The link works if what arrives is still
   above the receiver's sensitivity, with margin to spare.
   - fiber loss      = attenuation (dB/km) x distance (km)
   - fixed loss      = 1.5 dB for two connectors / splices
   - margin          = received - sensitivity  (want >= 3 dB)
   - max reach       = (tx - sensitivity - fixed) / attenuation
   - one-way latency = distance x ~5 us/km (light in glass, n~1.47)
   - module power    ~ 15 pJ/bit, a round figure for pluggable optics
   Sensitivity worsens as lane rate rises (PAM4 eyes get smaller);
   the values below are illustrative, in the range of real modules. */
const SENSITIVITY:Record<number,number>={25:-14,50:-10,100:-7,200:-4}
const FIXED_LOSS=1.5
function Optics(){
 const [km,setKm]=useWorkspace('lab.optics.km',2)
 const [lanes,setLanes]=useWorkspace('lab.optics.lanes',4)
 const [rate,setRate]=useWorkspace('lab.optics.rate',100)
 const [tx,setTx]=useWorkspace('lab.optics.tx',0)
 const [alpha,setAlpha]=useWorkspace('lab.optics.alpha',.35)
 const fiberLoss=alpha*km
 const rx=tx-fiberLoss-FIXED_LOSS
 const sens=SENSITIVITY[rate]
 const margin=rx-sens
 const status=margin>=3?'ok':margin>=0?'warn':'bad'
 const reach=Math.max(0,(tx-sens-FIXED_LOSS)/alpha)
 const gbps=lanes*rate
 const latencyUs=km*5
 const watts=gbps*.015
 const scale=(dbm:number)=>Math.max(0,Math.min(100,(dbm+16)/20*100)) // -16..+4 dBm dial
 const presets:[string,number,number,number,number,number][]=[
  ['Inside the row',.1,8,100,0,2.5],
  ['Across campus',2,4,100,0,.35],
  ['Metro hop',10,4,100,2,.25],
 ]
 return <>
 <div className="experiment machine-deck optics-bench" data-track="optics" data-district="optics">
  <div className="controls"><h2>Does the light arrive?</h2>
  <p>A laser launches a known power into the fiber. Glass, connectors and distance all eat some of it. The receiver can only read what is left.</p>
  <div className="lab-presets">{presets.map(([name,k,l,r,t,al])=>
   <button key={name} onClick={()=>{setKm(k);setLanes(l);setRate(r);setTx(t);setAlpha(al)}}
    aria-label={'Preset: '+name}>{name}</button>)}</div>
  <Slider label="Distance" min={.1} max={20} step={.1} value={km} set={setKm}
   format={v=>v<1?Math.round(v*1000)+' m':fmt(v,1)+' km'} hint="rack → metro"/>
  <Levers label="Lanes (parallel wavelengths / fibers)" value={lanes} set={setLanes}
   options={[1,4,8,16].map(n=>({v:n,label:String(n)}))}/>
  <Levers label="Rate per lane" value={rate} set={setRate}
   options={[25,50,100,200].map(n=>({v:n,label:n+'G'}))}/>
  <Slider label="Transmit power" min={-4} max={4} step={.5} value={tx} set={setTx}
   format={v=>(v>0?'+':'')+fmt(v,1)+' dBm'}/>
  <Slider label="Fiber loss" min={.2} max={3} step={.05} value={alpha} set={setAlpha}
   format={v=>fmt(v,2)+' dB/km'} hint="single-mode ≈ 0.35"/>
  </div>
  <div className="readout">
   <span className="eyebrow">Link budget</span>
   <div className="capacity"><strong>{gbps>=1000?fmt(gbps/1000,2)+' Tb/s':gbps+' Gb/s'}</strong>
    <span className={'status-lamp '+status}>{status==='ok'?'● LINK UP':status==='warn'?'● MARGINAL':'● LINK DOWN'}</span></div>
   <div className={'fiber-rig '+status} aria-hidden="true"
    style={{'--pulse-dur':Math.max(.5,2.4-gbps/900)+'s'} as CSSProperties}>
    <div className="fiber-end tx"><span>TX</span><small>{(tx>0?'+':'')+fmt(tx,1)} dBm</small></div>
    <div className="fiber-line">
     {Array.from({length:7},(_,i)=><i key={i} className="photon" style={{animationDelay:(-i*.32)+'s'}}/>)}
     <em>−{fmt(fiberLoss,2)} dB fiber · −{FIXED_LOSS} dB connectors</em>
    </div>
    <div className="fiber-end rx"><span>RX</span><small>{fmt(rx,1)} dBm</small></div>
   </div>
   <div className="dbm-dial" aria-hidden="true">
    <i className="dbm-fill" style={{width:scale(rx)+'%'}}/>
    <i className="dbm-sens" style={{left:scale(sens)+'%'}} title="Receiver sensitivity"/>
    <span style={{left:scale(sens)+'%'}}>sensitivity {sens} dBm</span>
   </div>
   <Gauges items={[
    {value:(margin>=0?'+':'')+fmt(margin,1)+' dB',label:'Margin',tone:status},
    {value:fmt(reach,1)+' km',label:'Max reach'},
    {value:fmt(latencyUs,1)+' µs',label:'One-way latency'},
    {value:fmt(watts,1)+' W',label:'Optics power est.'}]}/>
   <p className="formula">received = {fmt(tx,1)} − {fmt(alpha,2)}×{fmt(km,1)} − {FIXED_LOSS} = {fmt(rx,1)} dBm
    {'  ·  '}margin = {fmt(rx,1)} − ({sens}) = {fmt(margin,1)} dB</p>
   <p aria-live="polite">{status==='bad'
     ?'Not enough light arrives. Shorten the run, launch more power, or slow each lane down so the receiver can hear a fainter signal.'
     :status==='warn'
     ?'It closes, but with almost nothing to spare. One dirty connector or a hotter laser and this link starts dropping errors. Engineers design for at least 3 dB of margin.'
     :'Comfortable. '+fmt(margin,1)+' dB of margin means the link survives dirty connectors, aging lasers and a few extra splices. Bandwidth is nearly free here — distance and loss are the budget.'}</p>
  </div>
 </div>
 <section className="wall-note"><h3>Why optics owns the long runs</h3>
 <p>Copper is cheap and frugal over a meter or two, then loss and crosstalk strangle it. Glass loses so little per kilometer that the same 400 Gb/s can cross a campus — the fight moves to the ends: laser power, receiver sensitivity and the watts spent converting between electrons and photons. Faster lanes pack more bits into the same light but leave a smaller eye for the receiver, which is why sensitivity worsens as rate climbs. Sensitivity and power figures here are illustrative module-class values, not a specific product.</p>
 <div className="district-links">
  <DistrictLink track="optics" text="Lasers, waveguides and transceivers, lesson by lesson"/>
  <DistrictLink track="infra" text="Where these links plug into the cluster"/>
 </div></section>
 </>
}

/* ============================ M-05 power ============================
   Rack planner. Almost every watt an AI rack draws becomes heat in
   the room; the only questions are how much extra the facility
   spends moving it (PUE) and which loop carries it away.
   - IT load        = racks x kW per rack
   - facility load  = IT x PUE        (overhead = facility - IT)
   - annual energy  = facility MW x 8760 h x utilization
   - liquid heat    = IT x liquid-capture share (rest goes to air)
   - coolant flow   = heat / (cp x dT), cp = 4.186 kJ/kg.K,
                      dT = 10 K, water ~1 kg/L  ->  litres/second */
function Power(){
 const [racks,setRacks]=useWorkspace('lab.power.racks',32)
 const [kw,setKw]=useWorkspace('lab.power.kw',80)
 const [pue,setPue]=useWorkspace('lab.power.pue',1.18)
 const [liquid,setLiquid]=useWorkspace('lab.power.liquid',80)
 const [util,setUtil]=useWorkspace('lab.power.util',70)
 const itMW=racks*kw/1000
 const facilityMW=itMW*pue
 const overheadMW=facilityMW-itMW
 const gwh=facilityMW*8760*(util/100)/1000
 const liquidMW=itMW*liquid/100
 const airMW=itMW-liquidMW
 const flowLs=liquidMW*1000/(4.186*10)
 const litSlots=Math.max(1,Math.round(racks/64*24))
 const presets:[string,number,number,number,number,number][]=[
  ['Air-cooled hall',20,15,1.45,0,60],
  ['Liquid AI pod',32,80,1.18,80,70],
  ['Hyperscale block',64,120,1.12,90,85],
 ]
 return <>
 <div className="experiment machine-deck power-bench" data-track="power" data-district="power">
  <div className="controls"><h2>Feed it, then cool it</h2>
  <p>Every watt a rack draws leaves as heat. Plan the hall: how much power comes in, how much the building itself eats, and which loop carries the heat away.</p>
  <div className="lab-presets">{presets.map(([name,r,k,pu,l,u])=>
   <button key={name} onClick={()=>{setRacks(r);setKw(k);setPue(pu);setLiquid(l);setUtil(u)}}
    aria-label={'Preset: '+name}>{name}</button>)}</div>
  <Slider label="Racks" min={1} max={64} step={1} value={racks} set={setRacks} format={v=>v+' racks'}/>
  <Slider label="Power per rack" min={10} max={140} step={2} value={kw} set={setKw}
   format={v=>v+' kW'} hint="air ≈ 15 · NVL72-class ≈ 120"/>
  <Slider label="PUE (facility ÷ IT power)" min={1.05} max={1.6} step={.01} value={pue} set={setPue}
   format={v=>v.toFixed(2)}/>
  <Slider label="Heat captured by liquid" min={0} max={100} step={5} value={liquid} set={setLiquid}
   format={v=>v+'%'}/>
  <Levers label="Average utilization" value={util} set={setUtil}
   options={[50,70,85,100].map(n=>({v:n,label:n+'%'}))}/>
  </div>
  <div className="readout">
   <span className="eyebrow">Facility load</span>
   <div className="capacity"><strong>{fmt(facilityMW,2)} MW</strong>
    <span>{fmt(itMW,2)} MW of IT · {fmt(overheadMW,2)} MW overhead</span></div>
   <div className="rack-wall" aria-hidden="true">
    {Array.from({length:24},(_,i)=><div key={i} className={i<litSlots?'lit':''}>
     <i style={{height:(i<litSlots?Math.max(8,kw/140*100):0)+'%'}}/></div>)}
    <span className="steam">{Array.from({length:6},(_,i)=>
     <i key={i} style={{left:(8+i*16)+'%',animationDelay:(-i*1.3)+'s',opacity:liquidMW>0?.25+Math.min(.6,liquidMW/8):0}}/>)}</span>
   </div>
   <div className="heat-split" aria-hidden="true">
    <i className="heat-liquid" style={{width:liquid+'%'}}/>
    <i className="heat-air" style={{width:(100-liquid)+'%'}}/>
   </div>
   <p className="heat-legend"><span className="lg-liquid">Liquid loop {fmt(liquidMW,2)} MW</span>
    <span className="lg-air">Room air {fmt(airMW,2)} MW</span></p>
   <Gauges items={[
    {value:fmt(gwh,1)+' GWh',label:'Energy / year'},
    {value:liquidMW>0?fmt(flowLs,0)+' L/s':'—',label:'Coolant flow (ΔT 10 K)'},
    {value:fmt(airMW*1000/Math.max(1,racks),0)+' kW',label:'Air heat / rack',
     tone:airMW*1000/racks>25?'bad':airMW*1000/racks>15?'warn':'ok'},
    {value:fmt((pue-1)*100,0)+'%',label:'Overhead on IT'}]}/>
   <p className="formula">facility = {racks} × {kw} kW × {pue.toFixed(2)} PUE = {fmt(facilityMW,2)} MW
    {'  ·  '}flow = {fmt(liquidMW*1000,0)} kW ÷ (4.186 × 10 K) = {fmt(flowLs,0)} L/s</p>
   <p aria-live="polite">{kw>50&&liquid<50
     ?'At '+kw+' kW a rack, air alone cannot carry this heat away — the room would need hurricane airflow. This density is why liquid cooling stopped being optional.'
     :pue>=1.4
     ?'Nearly '+fmt((pue-1)*100,0)+' cents of every power dollar is spent on cooling and losses, not computing. Dropping PUE toward 1.15 frees megawatts without touching a GPU.'
     :'A workable hall: '+fmt(facilityMW,2)+' MW at the meter, most of the heat leaving in water instead of air. The grid connection, not the chips, is now the long-lead item.'}</p>
  </div>
 </div>
 <section className="wall-note"><h3>Why the building became the bottleneck</h3>
 <p>A single AI rack can draw as much as a hundred homes, and all of it becomes heat in one aisle. Air cooling saturates around 15–25 kW per rack; direct-to-chip liquid loops carry the rest away in warm water, which is also why PUE falls as liquid capture rises. Annual energy assumes the hall runs at your chosen utilization around the clock — real fleets idle, throttle and wait on the grid, so treat it as a planning ceiling, not a bill.</p>
 <div className="district-links">
  <DistrictLink track="power" text="Grids, liquid loops and chillers, lesson by lesson"/>
  <DistrictLink track="infra" text="The clusters this hall exists to feed"/>
 </div></section>
 </>
}

/* ============================ the workshop ============================ */
export function Labs({tab}:{tab:string}){
 useLessonReturn()
 const bench=benches.find(b=>b.id===tab)??benches[0]
 const def=districtOf(bench.track)
 return <div className="wide labs lab-bay" data-district={bench.track}>
  <h1 className="sr-only">Interactive labs — the workshop district</h1>
  <SkylineStrip track={bench.track} className="lab-hero" parallax={false}
   style={{'--sq-h':'clamp(168px,26vh,224px)'} as CSSProperties}
   sign={<DistrictSign track={bench.track} href={'#home/'+bench.track}
     sub={'Workshop floor · '+def.district}/>}
   label={'Night skyline of '+def.district}>
   <Billboard track={bench.track} title={bench.code+' · '+bench.label}>
    <strong>{bench.blurb}</strong>
   </Billboard>
  </SkylineStrip>
  <nav className="bench-tabs" aria-label="Lab benches">
   {benches.map(b=>{const Icon=b.icon;return <a href={'#labs/'+b.id} key={b.id}
     data-district={b.track} aria-current={bench.id===b.id?'page':undefined}
     aria-label={b.label} className={'bench-plate'+(bench.id===b.id?' selected':'')}>
     <small>{b.code}</small><Icon size={19}/>
     <span className="bench-full">{b.label}</span><span className="bench-short">{b.short}</span>
     <em>{districtOf(b.track).district}</em>
    </a>})}
  </nav>
  <section className="machine" data-district={bench.track} aria-label={bench.label+' bench'}>
   <header className="machine-plate">
    <span className="plate-code">{bench.code}</span>
    <span className="plate-name">{bench.label}</span>
    <span className="plate-district">{def.district} · {def.name}</span>
    <span className="plate-lamp"><i aria-hidden="true"/>RUNNING</span>
   </header>
   {bench.id==='stack'?<Path/>:bench.id==='memory'?<Memory/>:bench.id==='wafer'?<Wafer/>
    :bench.id==='optics'?<Optics/>:<Power/>}
  </section>
 </div>
}
