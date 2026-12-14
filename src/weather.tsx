import {useEffect,useRef} from 'react'
import type {CSSProperties} from 'react'
import {art} from './assets'
import './weather.css'

// Points are in the native pixel space of both city plates. Resample each road
// once so light packets move an equal distance per tick, even through a bend.
const width=1672,height=941
function road(...points:number[]){
 const path:number[]=[]
 for(let i=2;i<points.length;i+=2){
  const x=points[i-2],y=points[i-1],dx=points[i]-x,dy=points[i+1]-y
  const n=Math.ceil(Math.hypot(dx,dy))
  for(let j=0;j<n;j++)path.push(x+dx*j/n,y+dy*j/n)
 }
 return new Float32Array(path)
}
const ring=road(1409,772,1219,727,1097,698,947,662,860,637,804,615)
const avenue=road(747,940,874,809,897,782,907,753,905,735,886,716,855,696,769,657,739,638,724,621,725,602)
const express=road(585,569,604,538,633,514,661,500,712,484,785,473,868,464,948,459)
const skyline=road(993,477,1048,468,1074,459,1077,451,1069,444,1008,427,980,418,975,412,982,405,1021,397,1092,385,1105,378,1098,371,990,353,976,347,990,341,1062,331,1082,325,1065,318,990,307)
const highway=road(409,347,459,355,595,363)
const traffic=[express,skyline,highway,avenue,ring]
const vents=[[157,480],[183,480],[248,480],[270,480],[313,489],[1254,580],[1281,580]]
const lights=[[369,33],[351,71],[400,60],[1377,62],[27,289],[566,230],[1614,333],[229,380],[303,305],[1522,537]]

function puff(){
 // A small, soft-edged sprite sampled with nearest-neighbor filtering gives
 // each expanding steam cloud a stepped silhouette at every zoom level.
 const tile=document.createElement('canvas')
 tile.width=24;tile.height=18
 const g=tile.getContext('2d')!
 g.fillStyle='#d8b8ff'
 for(let j=0;j<18;j++)for(let i=0;i<24;i++){
  const radius=Math.hypot((i-12)/12,(j-9)/9)
  g.globalAlpha=Math.max(0,Math.round((1-radius+.14*Math.sin(i*8+j*7))*5)/5)*.82
  g.fillRect(i,j,1,1)
 }
 return tile
}

function startWeather(layer:HTMLDivElement,night:boolean,variant:WeatherVariant='auto'){
 const world=layer.closest<HTMLElement>('.world')
 const view=layer.closest<HTMLElement>('.panorama')
 if(!world||!view)return
 const canvas=layer.querySelector('canvas')!
 const ctx=canvas.getContext('2d',{alpha:true})!
 if(!ctx)return
 const plate=layer.querySelector<HTMLElement>('.neon-sky')!
 const rail=layer.querySelector<HTMLElement>('.weather-rail')!
 const air=layer.querySelector<HTMLElement>('.weather-air')!
 const steam=puff()
 const rain=Array.from({length:175},()=>({
  x:Math.random()*width,y:Math.random()*height,speed:330+Math.random()*480,drift:0
 }))
 const sparks=Array.from({length:27},(_,i)=>({x:i*293%width,y:50+i*179%735,speed:1+i%4}))
 let frame=0,previous=0,time=0,active=false,ux=1,uy=1
 let x=0,y=0,tx=0,ty=0,offsetX=0,offsetY=0
 let pointerX=-300,pointerY=-300,px=0,py=0,hasPointer=false,pendingMove=false
 function size(){
  // A bounded texture keeps the rain inexpensive on retina screens and
  // stops a zoomed panorama allocating a desktop-sized buffer per layer.
  const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight)
  const ratio=Math.min(1.4,window.devicePixelRatio||1,1880/w,1060/h)
  ux=width/w;uy=height/h
  canvas.width=Math.max(1,Math.round(w*ratio))
  canvas.height=Math.max(1,Math.round(h*ratio))
  ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0)
  ctx.imageSmoothingEnabled=false
  pendingMove=true
 }
 const resize=new ResizeObserver(size)
 resize.observe(canvas)
 size()
 function pointer(e:PointerEvent){
  if(!active||!e.isPrimary)return
  px=e.clientX;py=e.clientY;hasPointer=pendingMove=true
 }
 function release(){
  hasPointer=false;pointerX=pointerY=-300;tx=ty=0
 }
 function touchEnd(e:PointerEvent){if(e.pointerType==='touch')release()}
 function place(x:number,y:number){
  world!.style.setProperty('--dx',x+'px')
  world!.style.setProperty('--dy',y+'px')
  plate.style.transform='translate3d('+x*.48+'px,'+y*.48+'px,0)'
  rail.style.transform='translate3d('+x*1.26+'px,'+y*.96+'px,0)'
  air.style.transform='translate3d('+x*1.32+'px,'+y*1.32+'px,0)'
 }
 function parallax(dt:number){
  if(pendingMove&&hasPointer){
   // Read geometry just once per frame, including on high-rate pens.
   const bounds=view!.getBoundingClientRect(),r=canvas.getBoundingClientRect()
   const u=(px-bounds.left)/bounds.width,v=(py-bounds.top)/bounds.height
   tx=(.5-u)*12;ty=(.5-v)*10
   pointerX=(px-r.left)*width/r.width;pointerY=(py-r.top)*height/r.height
   pendingMove=false
  }
  const ease=1-Math.exp(-dt*10)
  x+=(tx-x)*ease;y+=(ty-y)*ease
  const nextX=Math.round(x*20)/20,nextY=Math.round(y*20)/20
  if(nextX!==offsetX||nextY!==offsetY){
   offsetX=nextX;offsetY=nextY
   place(nextX,nextY)
  }
 }
 function drops(dt:number){
  // Bin all drops into three path draws, using their speed as a depth cue.
  for(let layer=0;layer<3;layer++){
   ctx.beginPath()
   for(let i=layer;i<rain.length;i+=3){
    const p=rain[i],dx=p.x-pointerX,dy=p.y-pointerY
    const d2=dx*dx+dy*dy
    if(d2<16500)p.drift+=Math.sign(dx)*(1-d2/16500)*dt*3200
    p.drift*=Math.exp(-dt*6)
    p.y+=p.speed*dt
    p.x+=(p.drift-p.speed*.145)*dt
    if(p.x<0)p.x+=width
    if(p.x>width)p.x-=width
    if(p.y>height+24){p.y=-24;p.x=Math.random()*width;p.drift=0}
    const len=8+layer*6
    ctx.moveTo(p.x,p.y)
    ctx.lineTo(p.x+len*(.145-p.drift/p.speed),p.y-len)
   }
   ctx.lineWidth=1+layer*.28
   ctx.strokeStyle='#bcddff'
   ctx.globalAlpha=.13+layer*.105
   ctx.stroke()
  }
 }
 function animate(now:number){
  const dt=Math.min((now-previous)/1000,.05)
  previous=now
  time+=dt
  parallax(dt)
  ctx.clearRect(0,0,width,height)
  // Render anchored lights and exhaust in the skyline's reference frame.
  ctx.save()
  ctx.translate(x*.48*ux,y*.48*uy)
  for(let i=0;i<vents.length;i++){
   const [cx,cy]=vents[i]
   for(let j=0;j<7;j++){
    const age=(time/(2.6+i%3*.37)+j/7+i*.41)%1
    const span=19+age*74
    const drift=age*age*88+Math.sin(time*1.6+i+age*6)*age*12
    ctx.globalAlpha=(night?.32:.48)*Math.sin(Math.PI*age)
    ctx.drawImage(steam,Math.round(cx+drift-span/2),Math.round(cy-age*87-span*.35),span,span*.7)
   }
  }
  for(let i=0;i<traffic.length;i++){
   const path=traffic[i],length=path.length/2
   ctx.save()
   if(path===ring||path===avenue)ctx.translate(x*1.26*ux,y*.96*uy)
   for(let n=0;n<(i===4?1:3);n++){
    const phase=(time/(2.7+.8*i)+n/3+i*.22)%1
    const fade=Math.min(1,phase*10,(1-phase)*10)
    const index=Math.floor(phase*(length-1))
    const tail=i===4?95:i===3?33:18
    ctx.lineCap='round'
    ctx.beginPath()
    for(let j=Math.max(0,index-tail);j<index;j+=5)ctx.lineTo(path[j*2],path[j*2+1])
    ctx.lineTo(path[index*2],path[index*2+1])
    ctx.strokeStyle=n===1?'#ff6194':'#67ddff'
    ctx.globalAlpha=fade*.45;ctx.lineWidth=i===4?11:7;ctx.stroke()
    ctx.strokeStyle='#f5ffff'
    ctx.globalAlpha=fade;ctx.lineWidth=i===4?3.5:2.4;ctx.stroke()
    ctx.fillStyle='#fff'
    ctx.fillRect(path[index*2]-2,path[index*2+1]-2,5,5)
   }
   ctx.restore()
  }
  ctx.fillStyle='#ffd8ed'
  for(let i=0;i<lights.length;i++){
   const [a,b]=lights[i]
   ctx.globalAlpha=Math.max(0,Math.cos(time*3.1+i*1.8))**8
   ctx.fillRect(a-1,b-6,2,13);ctx.fillRect(a-6,b-1,13,2)
  }
  ctx.restore()
  if(variant==='rain'||(variant==='auto'&&night))drops(dt)
  else if(variant!=='clear'){
   ctx.fillStyle='#ffe4a1'
   for(const s of sparks){
    const drift=(time*s.speed*.057+s.y*.01)%1
    const a=s.x+drift*62,b=s.y-drift*126
    ctx.globalAlpha=Math.sin(drift*Math.PI)*.7
    ctx.fillRect(Math.round(a),Math.round(b),s.speed,s.speed)
   }
  }
  frame=requestAnimationFrame(animate)
 }
 function sync(){
  const next=!document.hidden&&document.documentElement.classList.contains('motion')
  if(active===next)return
  active=next
  if(next){
   previous=performance.now()
   frame=requestAnimationFrame(animate)
  }else{
   cancelAnimationFrame(frame)
   ctx.clearRect(0,0,width,height)
   release();x=y=offsetX=offsetY=0;place(0,0)
  }
 }
 const observer=new MutationObserver(sync)
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']})
 view.addEventListener('pointermove',pointer,{passive:true})
 view.addEventListener('pointerdown',pointer,{passive:true})
 view.addEventListener('pointerup',touchEnd)
 view.addEventListener('pointerleave',release)
 view.addEventListener('pointercancel',release)
 document.addEventListener('visibilitychange',sync)
 sync()
 return()=>{
  cancelAnimationFrame(frame)
  resize.disconnect();observer.disconnect()
  view.removeEventListener('pointermove',pointer)
  view.removeEventListener('pointerdown',pointer)
  view.removeEventListener('pointerup',touchEnd)
  view.removeEventListener('pointerleave',release)
  view.removeEventListener('pointercancel',release)
  document.removeEventListener('visibilitychange',sync)
  place(0,0)
  world.style.removeProperty('--dx')
  world.style.removeProperty('--dy')
 }
}

/** 'auto' preserves the shipped behavior: rain at midnight, sparks at
 * sunset. District scenes have their own weather (scene.tsx); this
 * variant hook is for the panorama plate only. */
export type WeatherVariant='auto'|'rain'|'sparks'|'clear'
export function Weather({night,variant='auto'}:{night:boolean,variant?:WeatherVariant}){
 const layer=useRef<HTMLDivElement>(null)
 const plate=night&&art('moon')||art('city')
 useEffect(()=>startWeather(layer.current!,night,variant),[night,variant])
 return <div ref={layer} className={'city-weather'+(night?' midnight':'')} aria-hidden="true"
  style={{'--plate':'url("'+plate+'")'} as CSSProperties}>
  <div className="neon-sky">
   <div className="weather-rail"/>
   <div className="night-shade"/>
  </div>
  <div className="airspace">
   <canvas/>
   <div className="weather-air">
    <i className="sun-haze"/>
    <img className="hovercar" src={art('cruiser')} alt=""/>
    <img className="hovercar far-car" src={art('cruiser')} alt=""/>
   </div>
  </div>
 </div>
}
