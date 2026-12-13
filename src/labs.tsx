import {useState} from 'react'
import {ArrowRight,ArrowLeft,RotateCcw,Lightbulb} from 'lucide-react'
import {Title,Source,LessonRow,Bar} from './shared'
import {lookup,estimateMemory,estimateYield} from './engine'
import {art,num,colors} from './assets'
const stages=[
 ['The app','Ask “Why are chips round?”','model-to-application','A chat app sends more than your question. It can include instructions, earlier messages and relevant documents. A server chooses a model and schedules the request alongside others. For this example, imagine a text model that already has its weights loaded on two GPUs.','A long pause before the first word could come from a queue. Compare the same prompt when the service is quiet. A faster processor alone may leave that queue intact.'],
 ['Tokens','Turn characters into IDs','tokens-embeddings','The tokenizer splits your question into familiar pieces. One vocabulary might have a single entry for “chips” while another might split the word. The model looks up a vector of numbers for each piece. These vectors are the starting point for calculations that use context to distinguish a silicon chip from a potato chip.','Long chat histories add input tokens even when the latest question is short. Try comparing a fresh chat to a long thread.'],
 ['Compute','Read the prompt in parallel','matrix-engines','During prefill, the model processes many input positions together. Arrays of transistors in each GPU carry out the same small arithmetic operations across blocks of numbers. Attention lets each position combine information from earlier positions. The final position produces scores for the first possible pieces of the answer.','More input positions mean more work before the first token. A faster matrix engine can help if those operations are the bottleneck.'],
 ['Network','Combine partial results','gpu-links','In this example, the model is split across two GPUs. Each holds part of a layer and calculates a partial result. A high-speed link lets them combine those pieces so both can continue. This exchange happens inside many layers, during both prefill and generation. A model on a single GPU can skip this particular exchange.','Doubling the processors can increase time spent waiting for data. Measure communication time and how much can overlap with calculations.'],
 ['Memory','Generate the next token','kv-cache','A decoding rule picks a token from the scores. To predict the following token, the model uses that choice and stored keys and values from earlier positions. This cache avoids repeating earlier work. The GPU still moves large amounts of data from its attached memory into its compute units, including the weights for the next pass.','Small batches can leave the math units waiting for memory. Longer contexts make the cache bigger. A model can fit alone and still run out of space when many people use it.'],
 ['Answer','Check the answer and its cost','economics-of-inference','Decoded pieces stream back to your screen. A good answer would challenge the premise. Silicon wafers are usually round because they are sliced from cylindrical crystals. Individual dies are typically rectangular. The service paid for computing time, memory and networking to generate that distinction, whether the answer was correct or not.','Measure cost per useful answer. A smaller model may cost less per token but require more retries. Compare both models on a set of questions with known answers.']
]
function Path(){
 const [i,select]=useState(0)
 const [,name,id,body,why]=stages[i],lesson=lookup[id]
 return <>
  <div className="steps">{stages.map(([label,,,],j)=><button key={label} aria-pressed={i===j} onClick={()=>select(j)}><span>{num(j+1)}</span>{label}</button>)}</div>
  <section className="panel stage">
   <div className="stage-image" style={{backgroundImage:'url('+art(lesson.track)+')'}}/>
   <div><span className="eyebrow" style={{color:colors[lesson.track]}}>Step {num(i+1)} / 06</span><h2>{name}</h2><p>{body}</p></div>
   <div className="explain"><Lightbulb className="amber" size={21}/><p>{why}</p></div>
   <div className="row"><button className="btn secondary" disabled={i===0} onClick={()=>select(i-1)}><ArrowLeft size={16}/> Back</button>
    <button className="btn primary" onClick={()=>select((i+1)%6)}>{i===5?<>Restart <RotateCcw size={16}/></>:<>Next step <ArrowRight size={16}/></>}</button></div>
  </section>
  <h2 className="spaced">Go deeper</h2><div className="panel results"><LessonRow lesson={lesson}/>{i===5&&<LessonRow lesson={lookup['sand-to-silicon']}/>}</div>
 </>
}
function Slider({label,suffix,min,max,step,value,set}:{label:string,suffix:string,min:number,max:number,step:number,value:number,set:(v:number)=>void}){
 return <label className="slider"><span className="row">{label}<output>{value}{suffix}</output></span>
 <input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={e=>set(+e.target.value)}/></label>
}
function Memory(){
 const [params,p]=useState(70),[bits,b]=useState(16),[size,c]=useState(80)
 const {weights,minDevices,free}=estimateMemory(params,bits,size)
 return <>
 <div className="experiment panel">
  <div><h2>Can the model fit?</h2><p>Try storing 70 billion parameters on a single 80 GB accelerator. Cut the precision in half and watch the memory bill change.</p>
  <Slider label="Parameters" suffix="B" min={1} max={200} step={1} value={params} set={p}/>
  <fieldset><legend>Weight precision</legend><div className="tabs">{[4,8,16,32].map(n=><button key={n} className={n===bits?'selected':''} onClick={()=>b(n)}>{n} bit</button>)}</div></fieldset>
  <Slider label="Memory per device" suffix=" GB" min={16} max={192} step={8} value={size} set={c}/>
  </div>
  <div className="readout" aria-live="polite">
   <span className="eyebrow">Weight storage</span><strong>{weights} GB</strong>
   <span className="row"><small>One device</small><small>{size} GB</small></span>
   <Bar percent={Math.min(100,100*weights/size)} color={free<0?'var(--amber)':'var(--mint)'}/>
   <p>{free<0?Math.abs(free)+' GB over capacity. At least '+minDevices+' devices needed for the weights.':free+' GB left on one device before runtime overhead.'}</p>
   <p className="formula">{params}B × {bits} bits ÷ 8 = {weights} GB</p>
  </div>
 </div>
 <section className="panel context"><h3>Why a smaller file can still run out of memory</h3>
 <p>Each parameter needs storage. Fewer bits mean more parameters fit, but rounding can change predictions. Check the model on representative tasks after quantizing it. Here GB means one billion bytes. This lower bound assumes perfect packing. It excludes metadata, temporary calculations, cached context and copies of weights. Sharding across devices may add communication costs.</p>
 <Source pair={['Google Cloud · Selecting GPUs for LLM serving','https://cloud.google.com/blog/products/ai-machine-learning/selecting-gpus-for-llm-serving-on-gke']}/></section>
 <div className="panel results"><LessonRow lesson={lookup['kv-cache']}/><LessonRow lesson={lookup['hbm-bandwidth']}/></div></>
}
function Wafer(){
 const [area,a]=useState(400),[density,d]=useState(.12)
 const {pass,dies,expected}=estimateYield(area,density)
 const side=Math.sqrt(area)
 return <>
 <div className="experiment panel"><div><h2>How many dies survive?</h2><p>Start with a 300 mm wafer. Change the size of a square die and the number of defects per square centimeter.</p>
  <Slider label="Die area" min={50} max={800} step={10} suffix=" mm²" value={area} set={a}/>
  <Slider label="Defects per cm²" min={0} max={.5} step={.01} suffix="" value={density} set={d}/>
  <div className="metrics" aria-live="polite"><div><strong>{dies.length}</strong>Whole dies</div><div><strong>{(pass*100).toFixed(1)}%</strong>Yield</div><div><strong>{Math.round(expected)}</strong>Expected good</div></div>
  </div>
  <div className="wafer"><svg viewBox="-154 -154 308 308" aria-label="Simulated wafer with passing and defective dies" role="img">
    <circle r={150} fill="#17263a" stroke="#546985" strokeWidth="2"/>
    {dies.map(({x,y,good})=><rect key={x+'-'+y} x={x-side*.46} y={y-side*.46} width={side*.92} height={side*.92} rx={side*.1} fill={good?'#44ddb0':'#ee8d4d'}/>)}
   </svg><p><span className="mint">■ Pass</span>　<span className="amber">■ Defect</span>　 One simulation</p></div></div>
 <section className="panel context"><h3>Why shrinking a die pays twice</h3><p>Smaller rectangles fit around the wafer edge more efficiently, and a random defect has less surface to hit. The grid counts complete squares in one centered layout with no cutting gaps. The dots of color show a sample outcome. The expected count averages many such wafers.</p>
 <p className="formula">Yield = exp(−{density} × {area/100}) = {(pass*100).toFixed(1)}%</p>
 <p>This Poisson model treats defects as independent and every hit as fatal. Real defects can cluster, and redundancy can rescue damaged circuits. The calculation also ignores losses during assembly and test.</p>
 <Source pair={['SIAM · Fabrication cost and Poisson yield','https://arxiv.org/pdf/2108.08903#page=23']}/></section>
 <div className="panel results"><LessonRow lesson={lookup['defect-density']}/><LessonRow lesson={lookup['chiplet-break-even']}/></div></>
}
export function Labs({tab}:{tab:string}){
 const page=['memory','wafer'].includes(tab)?tab:'stack'
 return <div className="wide labs"><Title title="Interactive labs" sub="Follow a request through the AI stack or change the assumptions behind a chip design."/>
 <div className="tabs">{[['stack','Trace a prompt'],['memory','Model memory'],['wafer','Wafer yield']].map(([id,label])=><a href={'#labs/'+id} key={id} className={page===id?'selected':''}>{label}</a>)}</div>
 {page==='stack'?<Path/>:page==='memory'?<Memory/>:<Wafer/>}</div>
}
