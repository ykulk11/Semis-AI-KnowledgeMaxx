import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parseFeed} from '../scripts/feeds.mjs'
import {aiNotes} from '../src/data/aiNotes.ts'
import {hardwareNotes} from '../src/data/hardwareNotes.ts'
import {siliconNotes} from '../src/data/siliconNotes.ts'
import {blank,answer,course,tracks,getTrack,lookup,questionIds,begin,dailyIds,xpOf,rankOf,dueIds,shift,streak,estimateYield,estimateMemory,recover,nextLesson} from '../src/engine.ts'
const notes={...aiNotes,...hardwareNotes,...siliconNotes}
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
test('Each track covers every rank with explanations, links and unique questions',()=>{
 assert.equal(Object.keys(lookup).length,60)
 assert.equal(Object.keys(notes).length,course.length)
 for(const t of tracks)for(let i=1;i<=5;i++)assert.equal(getTrack(t).filter(l=>l.rank===i).length,2)
 for(const l of course){
  assert.equal(l.quiz.length,3)
  assert.equal(l.sections.length,3)
  assert.ok(l.terms.length>=2&&l.sources.length>0)
  for(const q of l.quiz){assert.equal(q.length,5);assert.equal(new Set(q.slice(1,4)).size,3);assert.ok(q.every(Boolean))}
  for(const [,url] of l.sources)assert.equal(new URL(url).protocol,'https:')
  const n=notes[l.id]
  assert.ok(n.slice(0,3).every(v=>v.length>80))
  assert.notEqual(lookup[n[3]].track,l.track)
 }
 assert.equal(new Set(course.flatMap(l=>l.quiz.map(q=>q[0]))).size,180)
})
test('Passing all 60 quizzes promotes through all five ranks without duplicate XP',()=>{
 let u=blank()
 for(const [i,l] of course.entries()){
  assert.equal(nextLesson(u),l)
  assert.equal(rankOf(u),l.rank)
  for(let attempt=0;attempt<2;attempt++){
   u=run(u,'lesson',questionIds([l]),[1,1,2])
   assert.equal(xpOf(u),50*(i+1))
  }
 }
 assert.equal(rankOf(u),5);assert.equal(nextLesson(u),undefined)
 assert.equal(dueIds(u,day).length,60)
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
test('Daily questions draw five different tracks at each rank and score once per day',()=>{
 for(let i=1;i<=5;i++){
  const ids=dailyIds(day,i)
  assert.deepEqual(ids,dailyIds(day,i))
  assert.notDeepEqual(ids,dailyIds(shift(day),i))
  assert.equal(new Set(ids.map(id=>lookup[id.split('~')[0]].track)).size,5)
  let u=run(blank(),'daily',ids,[1,1,1,1,2])
  u=run(u,'daily',ids,[1,1,1,1,1]);assert.equal(xpOf(u),40)
  assert.throws(()=>recover({...u,saved:['bad-id']}))
 }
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
test('Feed parser normalizes XML, enforces HTTPS and rejects entity declarations',()=>{
 const xml='<rss><channel><item><title>Memory &amp; power grid</title><link>https://example.org/blog</link><pubDate>2024-11-12</pubDate></item></channel></rss>'
 const c=['Source','','silicon']
 assert.equal(parseFeed(xml,c)[0].track,'infra')
 assert.equal(parseFeed(xml,c)[0].title,'Memory & power grid')
 assert.equal(parseFeed(xml.replace('https:','file:'),c).length,0)
 assert.throws(()=>parseFeed('<!ENTITY>'+xml,c))
})
