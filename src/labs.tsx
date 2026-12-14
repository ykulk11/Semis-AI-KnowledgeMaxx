import {useRef} from 'react'
import {useLessonReturn,useWorkspace} from './journey'
import {ArrowRight,ArrowLeft,RotateCcw,Lightbulb,RadioTower,MemoryStick,Disc3,MessageSquare,ScanText,Cpu,Network,Database,Send,Check,Shuffle} from 'lucide-react'
import {Title,Source,LessonRow} from './shared'
import {lookup,estimateMemory,estimateYield} from './engine'
import {art,num} from './assets'
import './labs.css'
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
  <div className="steps" role="group" aria-label="Request stages">{stages.map(([label],j)=>{
    const Icon=ports[j]
    return <button key={label} className={j<i?'traced':''} aria-pressed={i===j} onClick={()=>select(j)}>
     <span>{j<i?<Check size={19}/>:<Icon size={19}/>}</span>{label}
    </button>
  })}</div>
  <section ref={stage} className="panel stage" data-track={lesson.track}>
   <Monitor step={i}/>
   <div className="trace-copy" key={i} aria-live="polite"><span className="eyebrow">Step {num(i+1)} / 06</span><h2>{name}</h2><p>{body}</p></div>
   <div className="explain"><Lightbulb className="amber" size={21}/><p>{why}</p></div>
   <div className="row"><button className="btn secondary" disabled={i===0} onClick={()=>advance(i-1)}><ArrowLeft size={16}/> Back</button>
    <button className="btn primary" onClick={()=>advance((i+1)%6)}>{i===5?<>Restart <RotateCcw size={16}/></>:<>Next step <ArrowRight size={16}/></>}</button></div>
  </section>
  <h2 className="spaced">Go deeper</h2><div className="panel results"><LessonRow lesson={lesson}/>{i===5&&<LessonRow lesson={lookup['sand-to-silicon']}/>}</div>
 </>
}
function Slider({label,suffix,min,max,step,value,set}:{label:string,suffix:string,min:number,max:number,step:number,value:number,set:(v:number)=>void}){
 return <label className="slider"><span className="row">{label}<output>{value}{suffix}</output></span>
 <input aria-label={label} type="range" min={min} max={max} step={step} value={value} style={{backgroundSize:(value-min)/(max-min)*100+'% 100%'}} onChange={e=>set(+e.target.value)}/></label>
}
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
 <div className="experiment memory-bench panel" data-track="compute">
  <div><h2>Can the model fit?</h2><p>Load a model onto one accelerator. How many bits can you keep per weight before you need a second device?</p>
  <div className="lab-presets">{[[7,16],[70,80],[175,48]].map(([n,s])=><button key={n} onClick={()=>{p(n);c(s);b(16)}} aria-label={'Load '+n+' billion parameters on '+s+' GB at 16 bits'}>{n}B · {s} GB</button>)}</div>
  <Slider label="Parameters" suffix="B" min={1} max={200} step={1} value={params} set={p}/>
  <fieldset><legend>Weight precision</legend><div className="tabs">{[4,8,16,32].map(n=><button key={n} aria-pressed={n===bits} className={n===bits?'selected':''} onClick={()=>b(n)}>{n} bit</button>)}</div></fieldset>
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
 <section className="panel context"><h3>Why a smaller file can still run out of memory</h3>
 <p>Each parameter needs storage. Fewer bits mean more parameters fit, but rounding can change predictions. Check the model on representative tasks after quantizing it. Here GB means one billion bytes. This lower bound assumes perfect packing. It excludes metadata, temporary calculations, cached context and copies of weights. Sharding across devices may add communication costs.</p>
 <Source pair={['Google Cloud · Selecting GPUs for LLM serving','https://cloud.google.com/blog/products/ai-machine-learning/selecting-gpus-for-llm-serving-on-gke']}/></section>
 <div className="panel results"><LessonRow lesson={lookup['kv-cache']}/><LessonRow lesson={lookup['hbm-bandwidth']}/></div></>
}
function Wafer(){
 const [area,a]=useWorkspace('lab.area',400),[density,d]=useWorkspace('lab.density',.12)
 const {pass,dies,expected}=estimateYield(area,density)
 const [sample,roll]=useWorkspace<number[]>('lab.sample',[])
 const outcomes=dies.map(({good},i)=>sample[i]===undefined?good:sample[i]<pass)
 const passed=outcomes.filter(Boolean).length
 const side=Math.sqrt(area)
 return <>
 <div className="experiment panel yield-bench" data-track="silicon"><div><h2>How many dies survive?</h2><p>Start with a 300 mm wafer. Change the size of a square die and the number of defects per square centimeter.</p>
  <Slider label="Die area" min={50} max={800} step={10} suffix=" mm²" value={area} set={n=>{a(n);roll([])}}/>
  <Slider label="Defects per cm²" min={0} max={.5} step={.01} suffix="" value={density} set={d}/>
  <div className="metrics" aria-live="polite"><div><strong>{dies.length}</strong>Whole dies</div><div><strong>{(pass*100).toFixed(1)}%</strong>Yield</div><div><strong>{Math.round(expected)}</strong>Expected good</div></div>
  <button className="btn secondary" onClick={()=>roll(Array.from(dies,()=>Math.random()))}><Shuffle size={16}/>Sample another wafer</button>
  </div>
  <div className="wafer">
   <svg viewBox="-162 -162 324 324" aria-label="Simulated wafer with passing and defective dies" role="img">
    <defs>
     <linearGradient id="die-light" x2="1" y2="1"><stop stopColor="#8cddff"/><stop offset=".5" stopColor="#b497ff"/><stop offset="1" stopColor="#7958ff"/></linearGradient>
     <linearGradient id="die-defect" x2="1" y2="1"><stop stopColor="#ffca89"/><stop offset="1" stopColor="#ff617d"/></linearGradient>
    </defs>
    <circle r="158" stroke="#66548d" strokeDasharray="1 7.27" strokeWidth="5" fill="none"/>
    <circle r="150" fill="#100e28" stroke="url(#die-light)" strokeWidth="2"/>
    {dies.map(({x,y},i)=><rect key={i} x={x-side*.46} y={y-side*.46} width={side*.92} height={side*.92} rx={side*.06} fill={outcomes[i]?'url(#die-light)':'url(#die-defect)'}/>)}
   </svg>
   <p aria-live="polite"><span>{passed} pass</span> <span>{dies.length-passed} defective</span></p>
  </div>
 </div>
 <section className="panel context"><h3>Why shrinking a die pays twice</h3><p>Smaller rectangles fit around the wafer edge more efficiently, and a random defect has less surface to hit. The grid counts complete squares in one centered layout with no cutting gaps. Each colored square is one die in a simulated run. Sample another wafer to see how the counts vary around the same expected value.</p>
 <p className="formula">Yield = exp(−{density} × {area/100}) = {(pass*100).toFixed(1)}%</p>
 <p>This Poisson model treats defects as independent and every hit as fatal. Real defects can cluster, and redundancy can rescue damaged circuits. The calculation also ignores losses during assembly and test.</p>
 <Source pair={['SIAM · Fabrication cost and Poisson yield','https://arxiv.org/pdf/2108.08903#page=23']}/></section>
 <div className="panel results"><LessonRow lesson={lookup['defect-density']}/><LessonRow lesson={lookup['chiplet-break-even']}/></div></>
}
export function Labs({tab}:{tab:string}){
 useLessonReturn()
 const page=['memory','wafer'].includes(tab)?tab:'stack'
 return <div className="wide labs lab-bay"><Title title="Interactive labs" sub="Follow a request through the AI stack or change the assumptions behind a chip design."/>
 <div className="tabs bench-tabs">{([['stack','Trace a prompt',RadioTower],['memory','Model memory',MemoryStick],['wafer','Wafer yield',Disc3]] as const).map(([id,label,Icon])=><a href={'#labs/'+id} key={id} aria-current={page===id?'page':undefined} className={page===id?'selected':''}><Icon size={19}/>{label}</a>)}</div>
 {page==='stack'?<Path/>:page==='memory'?<Memory/>:<Wafer/>}</div>
}
