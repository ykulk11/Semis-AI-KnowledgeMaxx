import {useEffect,useState} from 'react'
import './journey.css'

// Scratch data lives for the current tab session only. Keep the experiment's
// actual sample so returning to the wafer yields the same image and totals.
const workspace = new Map<string,unknown>()
export function useWorkspace<T>(key:string, initial:T) {
 const [value,setValue]=useState<T>(()=>workspace.has(key)?workspace.get(key) as T:initial)
 return [value,(next:T)=>{workspace.set(key,next);setValue(next)}] as const
}

// Mark only the history entry we're leaving. A new visit to a district
// should start at the top even if a different search was open earlier.
export function useLessonReturn(){
 useEffect(()=>{
  const y=history.state?.returnY
  const frame=typeof y==='number'?requestAnimationFrame(()=>window.scrollTo(0,y)):0
  function mark(e:MouseEvent){
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!(e.target instanceof Element))return
   if(!e.target.closest('a[href^="#lesson/"],a[href^="#labs/"]'))return
   try{history.replaceState({...history.state,returnY:window.scrollY},'')}catch{/* The browser may restrict local file history. */}
  }
  document.addEventListener('click',mark,true)
  return()=>{cancelAnimationFrame(frame);document.removeEventListener('click',mark,true)}
 },[])
}
