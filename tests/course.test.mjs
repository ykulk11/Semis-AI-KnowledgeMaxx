import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {parseFeed} from '../scripts/feeds.mjs'
import {districtDefs,districtOrder} from '../src/districts.ts'
import {blank,answer,course,tracks,getTrack,lookup,questionIds,begin,dailyIds,dailyEligible,xpOf,rankOf,dueIds,shift,streak,estimateYield,estimateMemory,recover,nextLesson,districtProgress,XP_PER_LESSON,XP_PER_RANK,DAILY_SIZE} from '../src/engine.ts'
// Notes are discovered, not listed: a content phase that adds a track
// adds src/data/<track>Notes.ts and this picks it up with no test edit.
const notes={}
for(const file of readdirSync(new URL('../src/data',import.meta.url)).filter(f=>f.endsWith('Notes.ts'))){
 const mod=await import('../src/data/'+file)
 Object.assign(notes,...Object.values(mod))
}
const day='2026-12-12'
function run(user,mode,ids,choices,when=day){
 let u={...user,session:begin(mode,ids,when)}
 for(const choice of choices){
  u=answer(u,choice,when)
  assert.equal(answer(u,choice,when),u)
  u.session.index++
  recover(JSON.parse(JSON.stringify(u)))
 }
 return u
}
test('Registry is the single source of truth for all ten districts',()=>{
 assert.deepEqual(tracks,districtOrder)
 assert.equal(tracks.length,10)
 // Original six keep their order: sprite rows and course sort depend on it.
 assert.deepEqual(tracks.slice(0,6),['silicon','models','compute','infra','systems','business'])
 for(const d of districtDefs){
  assert.ok(d.name&&d.district&&d.tagline&&d.landmark.name&&d.landmark.concept)
  for(const k of ['neon','light','deep','haze','window'])assert.match(d.palette[k],/^#[0-9a-f]{6}$/)
  assert.ok(d.x>=0&&d.x<=100&&d.y>=0&&d.y<=100)
  assert.equal(d.neighbors.length,3)
  for(const n of d.neighbors)assert.ok(tracks.includes(n)&&n!==d.id)
 }
})
test('Every non-empty track covers every rank, with notes, links and unique questions',()=>{
 assert.ok(course.length>=60)
 assert.equal(Object.keys(lookup).length,course.length)
 assert.equal(new Set(course.map(l=>l.id)).size,course.length)
 assert.equal(Object.keys(notes).length,course.length)
 for(const t of tracks){
  const lessons=getTrack(t)
  if(!lessons.length)continue // under construction: no rank obligation yet
  for(let i=1;i<=5;i++)assert.ok(lessons.some(l=>l.rank===i),t+' missing rank '+i)
 }
 for(const l of course){
  assert.ok(tracks.includes(l.track))
  assert.ok(l.rank>=1&&l.rank<=5)
  assert.equal(l.quiz.length,3)
  assert.equal(l.sections.length,3)
  assert.ok(l.terms.length>=2&&l.sources.length>0)
  for(const q of l.quiz){assert.equal(q.length,5);assert.equal(new Set(q.slice(1,4)).size,3);assert.ok(q.every(Boolean))}
  for(const [,url] of l.sources)assert.equal(new URL(url).protocol,'https:')
  const n=notes[l.id]
  assert.ok(n,'missing notes for '+l.id)
  assert.ok(n.slice(0,3).every(v=>v.length>80))
  assert.notEqual(lookup[n[3]].track,l.track)
 }
 const prompts=course.flatMap(l=>l.quiz.map(q=>q[0]))
 assert.equal(new Set(prompts).size,prompts.length)
})
test('Passing every quiz promotes monotonically without duplicate XP',()=>{
 assert.equal(XP_PER_LESSON,50)
 assert.equal(XP_PER_RANK,600)
 let u=blank(),lastRank=1
 for(const [i,l] of course.entries()){
  assert.equal(nextLesson(u),l)
  assert.ok(rankOf(u)>=lastRank);lastRank=rankOf(u)
  assert.equal(rankOf(u),Math.min(5,1+Math.floor(i*XP_PER_LESSON/XP_PER_RANK)))
  for(let attempt=0;attempt<2;attempt++){
   u=run(u,'lesson',questionIds([l]),[1,1,2])
   assert.equal(xpOf(u),XP_PER_LESSON*(i+1))
  }
 }
 assert.equal(rankOf(u),5);assert.equal(nextLesson(u),undefined)
 assert.equal(dueIds(u,day).length,course.length)
 for(const t of tracks){
  const p=districtProgress(t,u.passed)
  assert.equal(p.empty,getTrack(t).length===0)
  if(!p.empty){assert.equal(p.fraction,1);assert.ok(p.complete)}
 }
})
test('Wrong answers resurface immediately and correct reviews get longer intervals',()=>{
 const ids=questionIds([course[0]])
 let u=run(blank(),'lesson',ids,[2,3,1])
 assert.equal(xpOf(u),0);assert.deepEqual(dueIds(u,day),ids.slice(0,2))
 u=run(u,'review',ids.slice(0,2),[1,1])
 assert.equal(dueIds(u,day).length,0)
 assert.equal(dueIds(u,shift(day)).length,3)
 u=run(u,'review',ids,[1,1,1],shift(day))
 assert.equal(dueIds(u,shift(day,3)).length,0)
 assert.equal(dueIds(u,shift(day,4)).length,3)
 assert.equal(streak(u,shift(day,2)),2);assert.equal(streak(u,shift(day,3)),0)
})
test('Daily draws distinct eligible tracks at each rank and scores once per day',()=>{
 for(let i=1;i<=5;i++){
  const ids=dailyIds(day,i)
  assert.deepEqual(ids,dailyIds(day,i))
  assert.notDeepEqual(ids,dailyIds(shift(day),i))
  assert.equal(ids.length,Math.min(DAILY_SIZE,dailyEligible(i).length))
  const drawn=ids.map(id=>lookup[id.split('~')[0]])
  assert.equal(new Set(drawn.map(l=>l.track)).size,ids.length)
  for(const l of drawn){
   assert.equal(l.rank,i)
   assert.ok(dailyEligible(i).includes(l.track))
  }
  // Empty districts never serve a daily question.
  for(const t of tracks)if(!getTrack(t).length)assert.ok(!drawn.some(l=>l.track===t))
  let u=run(blank(),'daily',ids,[1,1,1,1,2].slice(0,ids.length))
  u=run(u,'daily',ids,ids.map(()=>1));assert.equal(xpOf(u),(ids.length-1)*10)
  assert.throws(()=>recover({...u,saved:['bad-id']}))
 }
})
test('A pre-expansion save fixture still recovers verbatim',()=>{
 const [a,b]=course
 const save={passed:[a.id],saved:[b.id],reading:b.id,
  review:{[a.id+'~0']:{due:day,level:2},[a.id+'~1']:{due:shift(day,3),level:1}},
  activity:{[day]:7},dailies:{[shift(day,-1)]:4},
  session:{mode:'lesson',ids:questionIds([b]),order:[[2,1,3],[1,3,2],[3,2,1]],answers:[1],index:1,day}}
 assert.deepEqual(recover(JSON.parse(JSON.stringify(save))),save)
})
test('The wafer model and weight storage obey expected bounds',()=>{
 const a=estimateYield(100,0),b=estimateYield(400,.12)
 assert.equal(a.expected,a.dies.length)
 assert.equal(b.pass,Math.exp(-.48))
 assert.ok(b.dies.length<a.dies.length/3)
 assert.ok(b.dies.every(({x,y})=>Math.hypot(Math.abs(x)+10,Math.abs(y)+10)<=150))
 assert.deepEqual(estimateMemory(70,16,80),{weights:140,free:-60,minDevices:2})
 assert.equal(estimateMemory(70,8,80).free,10)
})
test('Feed parser classifies expansion districts, enforces HTTPS, rejects entities',()=>{
 const feed=title=>'<rss><channel><item><title>'+title+'</title><link>https://example.org/blog</link><pubDate>2024-11-12</pubDate></item></channel></rss>'
 const c=['Source','','silicon']
 assert.equal(parseFeed(feed('Memory &amp; power grid'),c)[0].track,'power')
 assert.equal(parseFeed(feed('Memory &amp; power grid'),c)[0].title,'Memory & power grid')
 assert.equal(parseFeed(feed('Silicon photonics transceiver ships'),c)[0].track,'optics')
 assert.equal(parseFeed(feed('HBM stacks and hybrid bonding'),c)[0].track,'packaging')
 assert.equal(parseFeed(feed('Liquid cooling for gigawatt campuses'),c)[0].track,'power')
 assert.equal(parseFeed(feed('Humanoid robot actuators'),c)[0].track,'robotics')
 assert.equal(parseFeed(feed('Data center ethernet fabric'),c)[0].track,'infra')
 assert.equal(parseFeed(feed('Memory &amp; power grid').replace('https:','file:'),c).length,0)
 assert.throws(()=>parseFeed('<!ENTITY>'+feed('x'),c))
 // The checked-in fallback feed must only carry tracks the UI knows.
 const stored=JSON.parse(readFileSync(new URL('../public/feed.json',import.meta.url),'utf8'))
 assert.ok(stored.articles.length>0)
 for(const a of stored.articles){
  assert.ok(tracks.includes(a.track),a.track)
  assert.ok(a.url.startsWith('https://'))
 }
})
