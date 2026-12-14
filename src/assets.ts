import type { Track } from './types'
import { Cpu,BrainCircuit,Server,CircuitBoard,ChartNoAxesCombined,Bot,Waves,Layers,PlugZap,Forklift } from 'lucide-react'
import {districtDefs,isTrack} from './districts'
const files=import.meta.glob(['./art/*.webp','!./art/horizon.webp'],{eager:true,query:'?url',import:'default'}) as Record<string,string>
/** Art by key. A district without its own plate yet (new tracks) falls
 * back to the station plate instead of a broken image; drop
 * src/art/<track>.webp in and it takes over with no code change. */
export const art=(name:string)=>files['./art/'+name+'.webp']??(isTrack(name)?files['./art/station.webp']:undefined)
export const hasArt=(name:string)=>Boolean(files['./art/'+name+'.webp'])
const iconSet={cpu:Cpu,brain:BrainCircuit,circuit:CircuitBoard,server:Server,bot:Bot,chart:ChartNoAxesCombined,waves:Waves,layers:Layers,plugzap:PlugZap,forklift:Forklift}
export const icons=Object.fromEntries(districtDefs.map(d=>[d.id,iconSet[d.icon as keyof typeof iconSet]??Cpu])) as Record<Track,typeof Cpu>
export const colors=Object.fromEntries(districtDefs.map(d=>[d.id,d.palette.neon])) as Record<Track,string>
export const num=(n:number)=>String(n).padStart(2,'0')
