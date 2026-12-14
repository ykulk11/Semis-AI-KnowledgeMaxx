import type { Lesson, Track } from './types'
import {ai} from './data/ai.ts'
import {hardware} from './data/hardware.ts'
import {silicon} from './data/silicon.ts'
import {optics} from './data/optics.ts'
import {packaging} from './data/packaging.ts'
import {power} from './data/power.ts'
import {robotics} from './data/robotics.ts'
import {districtDefs,districtOrder} from './districts.ts'

/** District order comes from the registry (src/districts.ts). The first
 * six entries are frozen: course sort, district numbering and sprite
 * rows derive from them. New districts append. */
export const tracks:Track[]=[...districtOrder]
export const names=Object.fromEntries(districtDefs.map(d=>[d.id,d.name])) as Record<Track,string>
export const rankNames=['Silicon Rookie','Circuit Scout','Chip Architect','Stack Master','Compute Legend']
export const tiers=['Foundations','Mechanisms','Engineering','Optimization','Expert analysis']
export const course=[...silicon,...ai,...hardware,...optics,...packaging,...power,...robotics]
 .sort((a,b)=>a.rank-b.rank||tracks.indexOf(a.track)-tracks.indexOf(b.track))
export const lookup=Object.fromEntries(course.map(l=>[l.id,l]))
export const getTrack=(t:Track)=>course.filter(l=>l.track===t)
/** Economy constants. Frozen: XP/rank are derived from the save file,
 * so changing these re-ranks every existing player. Content growth
 * accepts drift (rank is roughly a tier), it does not rescale. */
export const XP_PER_LESSON=50
export const XP_PER_RANK=600
export const XP_PER_DAILY=10
export const DAILY_SIZE=5
/** District completion, safe for empty (under-construction) tracks. */
export interface DistrictProgress{total:number,passed:number,fraction:number,complete:boolean,empty:boolean}
export function districtProgress(t:Track,passed:string[]):DistrictProgress{
 const lessons=getTrack(t)
 const done=lessons.filter(l=>passed.includes(l.id)).length
 return {total:lessons.length,passed:done,
  fraction:lessons.length?done/lessons.length:0,
  complete:lessons.length>0&&done===lessons.length,
  empty:lessons.length===0}
}
export const cityProgress=(passed:string[])=>course.length?course.filter(l=>passed.includes(l.id)).length/course.length:0
export type Mode='lesson'|'drill'|'review'|'daily'
export interface Session {
 mode:Mode
 ids:string[]
 order:number[][]
 answers:number[]
 index:number
 day:string
 reward?:number
}
export interface User {
 passed:string[]
 saved:string[]
 reading:string
 review:Record<string,{due:string,level:number}>
 activity: Record<string,number>
 dailies: Record<string,number>
 session?:Session
}
export const blank=():User=>({passed:[],saved:[],reading:'',review:{},activity:{},dailies:{}})
export function dayOf(date=new Date()){
 return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
}
export function shift(day:string,by=1){
 const d=new Date(day+'T12:00:00')
 d.setDate(d.getDate()+by)
 return dayOf(d)
}
export function streak(user:User,today:string){
 let day=user.activity[today]?today:shift(today,-1)
 let count=0
 while (user.activity[day]) {count++;day=shift(day,-1)}
 return count
}
export const xpOf=(u:User)=>u.passed.length*XP_PER_LESSON+Object.values(u.dailies).reduce((a,b)=>a+b*XP_PER_DAILY,0)
export const rankOf=(u:User)=>Math.min(5,1+Math.floor(xpOf(u)/XP_PER_RANK))
export function nextLesson(u:User){
 const incomplete=course.filter(l=>!u.passed.includes(l.id))
 return incomplete.find(l=>l.id===u.reading)??incomplete[0]
}
export const questionIds=(lessons:Lesson[])=>lessons.flatMap(l=>l.quiz.map((_,i)=>l.id+'~'+i))
export function getQuestion(id:string){
 const [key,i]=id.split('~')
 const lesson=lookup[key]
 return {lesson,quiz:lesson.quiz[Number(i)]}
}
export const dueIds=(u:User,today:string)=>Object.keys(u.review).filter(id=>u.review[id].due<=today)
 .sort((a,b)=>u.review[a].due.localeCompare(u.review[b].due)||u.review[a].level-u.review[b].level)
export function shuffled<T>(items:T[],rand=Math.random){
 const list=[...items]
 for(let i=list.length-1;i>0;i--){const j=Math.floor(rand()*(i+1)); [list[i],list[j]]=[list[j],list[i]]}
 return list
}
/** Tracks that can serve a daily question at this rank. Empty or
 * partially-built districts are excluded until they have a lesson at
 * the player's rank, so growth never produces an undefined question. */
export const dailyEligible=(rank:number)=>tracks.filter(t=>getTrack(t).some(l=>l.rank===rank))
export function dailyIds(day:string,rank:number){
 let seed=Number(day.replaceAll('-',''))
 function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 // While the new districts are empty, dailyEligible is exactly the
 // original six in registry order, so the seeded shuffle (and every
 // existing player's draw) is bit-for-bit unchanged. The draw only
 // shifts once a new district gains a lesson at the player's rank.
 return shuffled(dailyEligible(rank),rand).slice(0,DAILY_SIZE).map(t=>{
  const eligible=questionIds(getTrack(t).filter(l=>l.rank===rank))
  return eligible[Math.floor(rand()*eligible.length)]
 })
}
export function begin(mode:Mode,ids:string[],day:string):Session {
 if(ids.length===0)throw Error('No questions selected')
 return {mode,ids,day,index:0,answers:[],order:ids.map(()=>shuffled([1,2,3]))}
}
export const score=(s:Session)=>s.answers.filter(a=>a===1).length
export function answer(u:User,choice:number,today:string):User {
 const s=u.session
 if(!s||s.index!==s.answers.length||s.reward!==undefined||![1,2,3].includes(choice))return u
 const key=s.ids[s.index]
 const previous=u.review[key]
 const level=choice===1? Math.min(6,(previous?.level??0)+1):0
 const due=shift(today,[0,1,3,7,14,30,90][level])
 const next={...s,answers:[...s.answers,choice]}
 const result={...u,session:next,review:{...u.review,[key]:{level,due}},activity:{...u.activity,[today]:(u.activity[today]??0)+1}}
 if(next.answers.length===next.ids.length){
  if(next.mode==='daily'&&u.dailies[s.day]===undefined) result.dailies={...u.dailies,[s.day]:score(next)}
  if(next.mode==='lesson'&&score(next)>=2){
   const {lesson}=getQuestion(key)
   if(!u.passed.includes(lesson.id))result.passed=[...u.passed,lesson.id]
   if(result.reading===lesson.id)result.reading=''
  }
  next.reward=xpOf(result)-xpOf(u)
 }
 return result
}
export function recover(raw:unknown):User{
 if(!raw||typeof raw!=='object')throw Error('Invalid progress')
 const u=raw as User
 const validLessons=new Set(course.map(l=>l.id))
 const validQuestions=new Set(questionIds(course))
 const isDate=(d:string)=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&dayOf(new Date(d+'T12:00:00'))===d
 const valid=(n:number,limit:number)=>Number.isInteger(n)&&n>=0&&n<=limit
 const check=(v:boolean)=>{if(!v)throw Error('Unrecognized progress file')}
 for(const list of [u.passed,u.saved])check(Array.isArray(list)&&new Set(list).size===list.length&&list.every(id=>validLessons.has(id)))
 check(!u.reading||validLessons.has(u.reading))
 for(const [key,item] of Object.entries(u.review))check(validQuestions.has(key)&&valid(item.level,6)&&isDate(item.due))
 for(const [day,n] of Object.entries(u.dailies))check(isDate(day)&&valid(n,5))
 for(const [day,n] of Object.entries(u.activity))check(isDate(day)&&valid(n,1000000))
 const s=u.session
 if(s){
  check(['lesson','daily','review','drill'].includes(s.mode)&&isDate(s.day)&&s.ids.length>0&&s.ids.every(q=>validQuestions.has(q)))
  check(valid(s.index,s.ids.length)&&[s.index,s.index+1].includes(s.answers.length)&&s.answers.every(n=>[1,2,3].includes(n)))
  check(s.order.length===s.ids.length&&s.order.every(o=>[...o].sort().join('')==='123'))
  check(s.reward===undefined||valid(s.reward,50))
 }
 return u
}
export function estimateMemory(billions:number,bits:number,capacity:number){
 const weights=billions*bits/8
 return {weights,minDevices:Math.ceil(weights/capacity),free:capacity-weights}
}
export function estimateYield(area:number,density:number){
 const pass=Math.exp(-area/100*density)
 const half=Math.sqrt(area)/2
 const dies:{x:number,y:number,good:boolean}[]=[]
 for(let i=-22;i<=22;i++)for(let j=-22;j<=22;j++){
  const x=2*half*i,y=2*half*j
  if(Math.hypot(Math.abs(x)+half,Math.abs(y)+half)>150)continue
  const sample=Math.sin(i*41.81+j*92.211+97.32)*45758.53
  dies.push({x,y,good:sample-Math.floor(sample)<pass})
 }
 return {pass,dies,expected:pass*dies.length}
}
