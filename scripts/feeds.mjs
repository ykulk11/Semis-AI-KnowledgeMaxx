import { XMLParser } from 'fast-xml-parser'
const sources = [
  ['SemiEngineering','https://semiengineering.com/feed/','silicon'],
  ['NVIDIA','https://nvidianews.nvidia.com/rss.xml','compute'],
  ['DeepMind','https://deepmind.google/blog/rss.xml','models'],
  ['OpenAI','https://openai.com/news/rss.xml','models'],
  ['Hugging Face','https://huggingface.co/blog/feed.xml','systems'],
  ['Arm','https://newsroom.arm.com/feed','compute'],
  ['IEEE Spectrum','https://spectrum.ieee.org/feeds/topic/semiconductors.rss','silicon'],
  ['AMD','https://ir.amd.com/news-events/press-releases/rss','business'],
]
// First match wins. The four expansion districts claim their keywords
// before the original buckets (photonics/cooling/hbm used to land in
// infra/compute); the checked-in feed.json keeps its old labels until
// the next refresh, which is fine — every track value stays valid.
const rules=[
 ['optics',/photonics|optical|laser|transceiver|co-?packaged optics|waveguide|modulator|photodetector|fiber ?optic|silicon photonics/i],
 ['packaging',/advanced packaging|chiplet|interposer|hybrid bonding|\bhbm\b|\bdram\b|3d stacking|die stacking|substrate|\btsv\b/i],
 ['power',/liquid cooling|cooling|power grid|grid power|thermal|megawatt|gigawatt|chiller|heat exchanger|power delivery|battery storage/i],
 ['robotics',/robot|humanoid|physical ai|actuator|self-?driving|autonomous vehicle|\bdrones?\b/i],
 ['infra',/data ?cent(er|re)|infiniband|ethernet|connectivity|interconnect|cluster|networking/i],
 ['silicon',/wafer|lithography|etching|photomask|semiconductor|chipmaking|metrolog|transistor|foundry|chip manufacturing/i],
 ['compute',/accelerator|\bgpus?\b|\bcpus?\b|cuda|processor|\bsoc\b/i],
 ['business',/revenue|results|earnings|partnership|acquis|market|invest|finance|\bipo\b|funding/i],
 ['systems',/benchmark|agent|inference|retrieval|copilot|deploy|enterprise|coding|search/i],
 ['models',/model|learning|training|reasoning|neural|llm|transformer/i]
]
const parser=new XMLParser({ignoreAttributes:false,trimValues:true,parseTagValue:false,processEntities:false})
function plain(v){
  return String(v?.['#text']??v??'').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(x?[\da-f]+);/gi,(_,n)=>String.fromCodePoint(Math.min(0x10ffff,n.startsWith('x')?parseInt(n.slice(1),16):Number(n)||32))).replace(/\s+/g,' ').trim()
}
export function parseFeed(xml,[source,url,defaultTrack]){
 if(/<!ENTITY/i.test(xml)) throw Error('Unsupported XML entity')
 const data=parser.parse(xml)
 const entries=data.rss?.channel?.item??data.feed?.entry??data['rdf:RDF']?.item??[]
 return [entries].flat().flatMap(x=>{
  const title=plain(x.title), link=plain(x.link?.['@_href']??x.link), time=Date.parse(x.pubDate??x.published??x.updated??x['dc:date'])
  if(!title||title.length>300||!/^https:\/\//i.test(link)||!Number.isFinite(time)||time>Date.now()+300000) return []
  if(/conference call|share repurchase|dividend|upcoming events|podcast episode|investor conferences/i.test(title))return []
  const track=rules.find(([,pattern])=>pattern.test(title))?.[0]??defaultTrack
  return [{title,source,track,url:link,date:new Date(time).toISOString()}]
 }).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,15)
}
export async function refresh(prior){
 const results=await Promise.allSettled(sources.map(async config=>{
  const res=await fetch(config[1],{signal:AbortSignal.timeout(14000),headers:{'User-Agent':'StackQuest/1.0 RSS reader','Accept':'application/rss+xml,application/atom+xml,text/xml,*/*'}})
  if(!res.ok)throw Error(String(res.status))
  const stories=parseFeed(await res.text(),config)
  if(!stories.length) throw Error('empty feed')
  return stories
 }))
 const articles=results.flatMap((r,i)=>{
   const source=sources[i][0]
   if(r.status==='fulfilled'){console.log(source,r.value.length,r.value[0].date);return r.value}
   console.warn(source,r.reason.message)
   return prior?.articles?.filter(a=>a.source===source)??[]
 })
 if(results.every(r=>r.status==='rejected'))throw Error('No publishers responded. Keeping the previous feed.')
 return {updated:new Date().toISOString(),articles:[...new Map(articles.map(a=>[a.url,a])).values()].sort((a,b)=>b.date.localeCompare(a.date))}
}
