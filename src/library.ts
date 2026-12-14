import {unzip} from 'fflate'

export type Song={title:string,artist:string,url:string,fallback?:string}
type Entry={id:string,title:string,artist:string,blob:Blob}
const maxBytes=384*1024**2
const audioTypes:Record<string,string>={mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav',flac:'audio/flac',ogg:'audio/ogg'}
const mime=(name:string)=>audioTypes[name.split('.').pop()!.toLowerCase()]
const nameOf=(s:string)=>s.split(/[\\/]/).pop()!.replace(/\.[^.]+$/,'')
function database(){
 return new Promise<IDBDatabase>((resolve,reject)=>{
  const r=indexedDB.open('sq-deck',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('songs',{keyPath:'id'})
  r.onsuccess=()=>resolve(r.result)
  r.onerror=()=>reject(r.error)
 })
}
async function access(mode:'read'|'append'|'clear',entries:Entry[]=[]){
 const db=await database()
 try{
  return await new Promise<Entry[]>((resolve,reject)=>{
   const tx=db.transaction('songs',mode==='read'?'readonly':'readwrite')
   const table=tx.objectStore('songs')
   if(mode==='clear')table.clear()
   for(const item of entries)table.put(item)
   const results=table.getAll()
   tx.oncomplete=()=>resolve(results.result)
   tx.onabort=()=>reject(tx.error)
  })
 }finally{db.close()}
}
function stream(files:Entry[]):Song[]{
 return files.sort((a,b)=>a.title.localeCompare(b.title)).map(({title,artist,blob})=>({title,artist,url:URL.createObjectURL(blob)}))
}
export async function loadSongs(){return stream(await access('read'))}
export async function clearSongs(){await access('clear')}
export async function importSongs(files:File[]){
 const entries:Entry[]=[]
 let total=0,count=0
 function allow(name:string,size:number){
  if(!Object.hasOwn(audioTypes,name.split('.').pop()!.toLowerCase())||name.includes('__MACOSX')||name.split('/').pop()?.startsWith('.')||!size)return false
  total+=size
  if(total>maxBytes||++count>400)throw Error('Import up to 384 MB or 400 songs at once.')
  return true
 }
 async function add(name:string,data:Uint8Array){
  const bytes=new Uint8Array(data)
  const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
  const artist=new TextDecoder('latin1').decode(bytes.subarray(0,8192)).replace(/\0/g,'').toLowerCase().includes('lucy bedroque')?'Lucy Bedroque':'Local library'
  entries.push({id,title:nameOf(name),artist,blob:new Blob([bytes],{type:mime(name)})})
 }
 if(files.reduce((n,f)=>n+f.size,0)>maxBytes)throw Error('Select up to 384 MB at a time.')
 for(const file of files){
  if(/\.zip$/i.test(file.name)){
   const bytes=new Uint8Array(await file.arrayBuffer())
   const items=await new Promise<Record<string,Uint8Array>>((resolve,reject)=>{
    unzip(bytes,{filter:e=>allow(e.name,e.originalSize)},(err,data)=>err?reject(new Error('This ZIP could not be opened. Try the extracted songs.')):resolve(data))
   })
   for(const [name,data] of Object.entries(items))await add(name,data)
  }else if(allow(file.name,file.size))await add(file.name,new Uint8Array(await file.arrayBuffer()))
 }
 if(!entries.length)throw Error('No songs found. Choose MP3, M4A, WAV, FLAC or OGG files, or a ZIP containing them.')
 return stream(await access('append',entries))
}
