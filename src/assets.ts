import type { Track } from './types'
import { Cpu,BrainCircuit,Server,CircuitBoard,ChartNoAxesCombined,Bot } from 'lucide-react'
const files=import.meta.glob(['./art/*.webp','!./art/horizon.webp'],{eager:true,query:'?url',import:'default'}) as Record<string,string>
export const art=(name:string)=>files['./art/'+name+'.webp']
export const icons={silicon:Cpu,models:BrainCircuit,compute:CircuitBoard,infra:Server,systems:Bot,business:ChartNoAxesCombined}
export const colors:Record<Track,string>={silicon:'#ff998c',models:'#be94ff',compute:'#73b4ff',infra:'#ffab65',systems:'#ff87c5',business:'#f3d466'}
export const num=(n:number)=>String(n).padStart(2,'0')
