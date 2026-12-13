import {readFile,writeFile,rename} from 'node:fs/promises'
import {refresh} from './feeds.mjs'
const path='public/feed.json'
const old=await readFile(path,'utf8').then(JSON.parse).catch(()=>null)
const data=await refresh(old)
await writeFile(path+'.tmp',JSON.stringify(data,null,2)+'\n')
await rename(path+'.tmp',path)
