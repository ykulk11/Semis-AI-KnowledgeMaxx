export type Track = 'silicon' | 'business' | 'compute' | 'infra' | 'models' | 'systems' | 'optics' | 'packaging' | 'power' | 'robotics'
export type Pair = [string,string]
export type Question = [prompt:string, answer:string, b:string, c:string, explanation:string]
export interface Lesson {
  id:string
  track:Track
  rank:number
  title:string
  summary:string
  sections: Pair[]
  terms: Pair[]
  sources: Pair[]
  quiz: Question[]
}
export type Article = {title:string, url:string, date:string, source:string, track:Track}
