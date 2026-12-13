import {createContext,useContext} from 'react'
import type {Mode,User} from './engine'
import type {Article} from './types'

export const key='stackquest.v1'
export type Feed={updated:string,articles:Article[]}
export type Context={
 user:User
 set:(u:User)=>void
 today:string
 start:(mode:Mode,ids:string[])=>void
 daily:()=>void
 feed:Feed
 feedState:string
 reload:()=>void
}
export const State=createContext<Context>(null!)
export const useGame=()=>useContext(State)
