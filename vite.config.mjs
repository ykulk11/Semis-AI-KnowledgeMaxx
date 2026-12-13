import {defineConfig} from 'vite'
import {readFile} from 'node:fs/promises'
import {refresh} from './scripts/feeds.mjs'
let pending
function liveFeed(server) {
  server.middlewares.use('/api/intel', async (_,res)=>{
    res.setHeader('Content-Type','application/json')
    res.setHeader('Cache-Control','no-store')
    try {
      const stored = JSON.parse(await readFile('public/feed.json','utf8'))
      if (!pending || (Date.now()-pending.time)>6*3600000) {
        const time=Math.max(Date.parse(stored.updated),pending?.time??0)
        if (Date.now()-time>6*3600000) {
          pending={time:Date.now(),promise:refresh(stored).catch(e=>{console.warn(e.message);return stored})}
        } else if (!pending) pending={time,promise: Promise.resolve(stored)}
      }
      res.end(JSON.stringify(await pending.promise))
    } catch {res.statusCode=503;res.end('{}')}
  })
}
export default defineConfig({
  base:'./', build:{assetsInlineLimit:2000000, modulePreload:false},
  plugins:[{name:'rss',configureServer:liveFeed,configurePreviewServer:liveFeed}]
})
