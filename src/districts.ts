import type {Track} from './types'

/**
 * The district registry: the single source of truth for track identity.
 *
 * Everything that used to be scattered across engine.ts (names/order),
 * assets.ts (colors/icons), terminal.tsx (district name/coords/light),
 * city.tsx (neighbors) and the CSS sheets (palette) now lives here.
 * Consumers keep their old export names (`tracks`, `names`, `colors`,
 * `icons`, `districts`) but derive them from this module, so adding an
 * 11th district is: one entry here, one Track literal, lessons, art.
 *
 * Order is load-bearing and must not change for the original six:
 * course sort tiebreak, district numbering, and the lesson sprite-sheet
 * row (rows 0-5) all derive from it. New districts append at the end.
 *
 * This module is pure data + pure helpers (no React, no lucide, no CSS)
 * so the node test runner can import it through engine.ts.
 */

export type SkyMode='night'|'sunset'
export type WeatherKind='clear'|'rain'|'steam'|'sparks'
export type LandmarkGlyph='stacks'|'dome'|'spire'|'port'|'bazaar'|'tower'|'lighthouse'|'arch'|'cooling'|'arm'

export interface DistrictPalette{
 /** Primary neon: track color used for text, tiles, bursts. */
 neon:string
 /** Sign light: the brighter tint used on city pins and telemetry. */
 light:string
 /** Building silhouette base for procedural skylines. */
 deep:string
 /** Atmospheric haze / sky tint behind the district. */
 haze:string
 /** Lit-window color in procedural skylines. */
 window:string
}
export interface DistrictDef{
 id:Track
 /** Track name, e.g. "Semiconductors". */
 name:string
 /** Place name in Neon City, e.g. "Foundry Bay". */
 district:string
 /** One-line identity used on signage and empty states. */
 tagline:string
 /** Short label for rails/stops where the full name will not fit. */
 short:string
 palette:DistrictPalette
 landmark:{name:string,concept:string,glyph:LandmarkGlyph}
 /** Art key: `art(art)` resolves src/art/<art>.webp. Equals the id. */
 art:string
 /** Icon key, mapped to a lucide component in assets.ts. */
 icon:string
 /** Panorama pin position, percent of the city plate. */
 x:number
 y:number
 /** Arrow-key travel targets [left,right,down/up], city.tsx contract. */
 neighbors:Track[]
 /** Deterministic seed for the procedural skyline. */
 seed:number
 /** Skyline character: height bias 0..1, building count bias, roof style. */
 skyline:{height:number,density:number,roofs:'stack'|'dome'|'antenna'|'flat'|'slope'|'mixed'}
 /** Default ambient weather for scenes in this district. */
 weather:WeatherKind
}

export const districtDefs:DistrictDef[]=[
 {id:'silicon',name:'Semiconductors',district:'Foundry Bay',short:'Semis',
  tagline:'Sand, wafers and the fabs that print the future.',
  palette:{neon:'#ff998c',light:'#ff998c',deep:'#2a1626',haze:'#4a2233',window:'#ffd9a8'},
  landmark:{name:'The Foundry Stacks',concept:'Twin fab chimneys venting steam over a cleanroom dome; the stacks light floor by floor and vent in district color at completion.',glyph:'stacks'},
  art:'silicon',icon:'cpu',x:21.4,y:60,neighbors:['systems','infra','compute'],seed:1103,
  skyline:{height:.62,density:1,roofs:'stack'},weather:'steam'},
 {id:'models',name:'AI Foundations',district:'The Cortex',short:'Models',
  tagline:'Transformers, training runs and the math under the magic.',
  palette:{neon:'#be94ff',light:'#d8a6ff',deep:'#1d1433',haze:'#35215e',window:'#ffe3ff'},
  landmark:{name:'The Cortex Dome',concept:'A glass brain-dome on a neural lattice tower; synapse lights chase across the dome as lessons pass, full pulse at completion.',glyph:'dome'},
  art:'models',icon:'brain',x:43,y:30,neighbors:['compute','business','infra'],seed:2207,
  skyline:{height:.78,density:.9,roofs:'dome'},weather:'sparks'},
 {id:'compute',name:'Chip Architecture',district:'Logic Spire',short:'Compute',
  tagline:'GPUs, CPUs and the datapaths that feed them.',
  palette:{neon:'#73b4ff',light:'#6ecaff',deep:'#101d33',haze:'#1d3a5e',window:'#d8f2ff'},
  landmark:{name:'The Logic Spire',concept:'A needle spire wrapped in a helix of light-trails, one ring per rank; the tip beacon fires when the district completes.',glyph:'spire'},
  art:'compute',icon:'circuit',x:18.8,y:21.4,neighbors:['business','models','silicon'],seed:3313,
  skyline:{height:.95,density:.85,roofs:'antenna'},weather:'clear'},
 {id:'infra',name:'AI Infrastructure',district:'Server Port',short:'Infra',
  tagline:'Clusters, networks and the warehouses full of GPUs.',
  palette:{neon:'#ffab65',light:'#ffb95e',deep:'#2b1a12',haze:'#57331a',window:'#ffe0b0'},
  landmark:{name:'The Uplink Mast',concept:'A harbor crane crossed with a comms mast, containers of servers stacked at its feet; the dish sweeps faster as progress grows.',glyph:'port'},
  art:'infra',icon:'server',x:56.6,y:59.2,neighbors:['silicon','systems','models'],seed:4421,
  skyline:{height:.55,density:1.15,roofs:'flat'},weather:'rain'},
 {id:'systems',name:'Applied AI',district:'Bot Bazaar',short:'Applied',
  tagline:'Agents, inference and AI that ships to real users.',
  palette:{neon:'#ff87c5',light:'#ff80da',deep:'#2b1226',haze:'#57204a',window:'#ffd7ef'},
  landmark:{name:'The Bazaar Arch',concept:'A neon market arch strung with sign-boards, a guide-bot perched on top; boards light one per lesson, the bot waves at completion.',glyph:'bazaar'},
  art:'systems',icon:'bot',x:86.2,y:56.2,neighbors:['infra','silicon','business'],seed:5531,
  skyline:{height:.6,density:1.1,roofs:'mixed'},weather:'sparks'},
 {id:'business',name:'Industry & Markets',district:'Exchange Tower',short:'Markets',
  tagline:'Deals, margins and who captures the value.',
  palette:{neon:'#f3d466',light:'#ffe078',deep:'#2b2410',haze:'#574a1a',window:'#fff0bb'},
  landmark:{name:'The Exchange Tower',concept:'A stepped art-deco tower with a ticker crown; the ticker scrolls faster and the crown turns gold at completion.',glyph:'tower'},
  art:'business',icon:'chart',x:81,y:21.3,neighbors:['models','compute','systems'],seed:6649,
  skyline:{height:.88,density:.8,roofs:'slope'},weather:'clear'},
 {id:'optics',name:'Optics & Photonics',district:'Laser Row',short:'Optics',
  tagline:'Lasers, waveguides and light doing the networking.',
  palette:{neon:'#3ae2ff',light:'#8ff1ff',deep:'#0c2233',haze:'#14425e',window:'#d9fbff'},
  landmark:{name:'The Prism Lighthouse',concept:'A lighthouse whose rotating beam splits into a spectrum fan; each passed lesson adds a color band, full spectrum sweep at completion.',glyph:'lighthouse'},
  art:'optics',icon:'waves',x:64,y:34,neighbors:['infra','business','packaging'],seed:7753,
  skyline:{height:.7,density:.9,roofs:'antenna'},weather:'clear'},
 {id:'packaging',name:'Packaging & Memory',district:'The Stackyard',short:'Packaging',
  tagline:'HBM stacks, chiplets and bonding dies into one machine.',
  palette:{neon:'#34e89a',light:'#7dffc4',deep:'#0d2a20',haze:'#17573f',window:'#dcffe9'},
  landmark:{name:'The Interposer Arch',concept:'Two die-towers bridged by a glowing interposer arch, HBM stacks terraced at the base; the bridge lights span by span.',glyph:'arch'},
  art:'packaging',icon:'layers',x:35,y:74,neighbors:['silicon','infra','optics'],seed:8861,
  skyline:{height:.58,density:1.05,roofs:'flat'},weather:'steam'},
 {id:'power',name:'Power & Cooling',district:'Dynamo Yards',short:'Power',
  tagline:'Megawatts in, heat out: grids, liquid loops and chillers.',
  palette:{neon:'#d8ff4d',light:'#efff9e',deep:'#232b0d',haze:'#47571a',window:'#f4ffcf'},
  landmark:{name:'The Cooling Twins',concept:'Twin hyperboloid cooling towers with steam plumes and a volt-yellow ring light; plume density tracks progress.',glyph:'cooling'},
  art:'power',icon:'plugzap',x:11,y:74,neighbors:['silicon','infra','packaging'],seed:9973,
  skyline:{height:.5,density:.95,roofs:'stack'},weather:'steam'},
 {id:'robotics',name:'Robotics & Physical AI',district:'Servo Yards',short:'Robotics',
  tagline:'Actuators, perception and intelligence with a body.',
  palette:{neon:'#ff5470',light:'#ff8fa3',deep:'#2e121c',haze:'#5e1f30',window:'#ffd9de'},
  landmark:{name:'The Atlas Arm',concept:'A giant articulated robot arm assembling its own district; it raises a finished beacon into place at completion.',glyph:'arm'},
  art:'robotics',icon:'forklift',x:70,y:74,neighbors:['systems','infra','business'],seed:10007,
  skyline:{height:.66,density:1,roofs:'mixed'},weather:'rain'},
]

export const districtOrder:Track[]=districtDefs.map(d=>d.id)
const byId=new Map(districtDefs.map(d=>[d.id,d]))
export const districtOf=(id:Track):DistrictDef=>byId.get(id)!
export const isTrack=(v:unknown):v is Track=>typeof v==='string'&&byId.has(v as Track)

/**
 * CSS custom properties for a district, for inline style or a wrapper.
 * scene.css mirrors these as [data-district] rules; inline vars win, so
 * surfaces can theme any element without the attribute. Sunset mode
 * warms the haze and window light instead of swapping the neon.
 */
export function districtVars(id:Track,mode:SkyMode='night'):Record<string,string>{
 const p=districtOf(id).palette
 return {
  '--d-neon':p.neon,'--d-light':p.light,'--d-deep':p.deep,
  '--d-haze':mode==='sunset'?mix(p.haze,'#ff9e6e',.45):p.haze,
  '--d-window':mode==='sunset'?mix(p.window,'#ffc98a',.5):p.window,
  '--line-color':p.neon,'--tint':p.neon,'--band':p.neon,'--accent':p.light,
 }
}
/** Hex color mix, t=0..1 toward b. Pure; used for palette shading. */
export function mix(a:string,b:string,t:number):string{
 const pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16)
 const ch=(s:number)=>Math.round(((pa>>s)&255)*(1-t)+((pb>>s)&255)*t)
 return '#'+[16,8,0].map(s=>ch(s).toString(16).padStart(2,'0')).join('')
}
/** Deterministic PRNG (mulberry32) so skylines are stable per district. */
export function seeded(seed:number){
 let s=seed>>>0
 return ()=>{s=(s+0x6d2b79f5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}
}
export const hashSeed=(text:string)=>{let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
