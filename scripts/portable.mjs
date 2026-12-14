import {readFile,writeFile,copyFile} from 'node:fs/promises'
import {build} from 'vite'

// Keep the hosted build's hashed, cacheable assets. Only the offline copy
// needs its own in-memory bundle with the artwork and fonts embedded.
const {output}=await build({
  logLevel:'error',
  build:{write:false,assetsInlineLimit:()=>true}
})
const files=Object.fromEntries(output.map(file=>[file.fileName,file.type==='chunk'?file.code:file.source]))
let html=files['index.html']
const js=html.match(/<script [^>]*src="\.\/([^"]+\.js)"[^>]*><\/script>/)
const css=html.match(/<link [^>]*href="\.\/([^"]+\.css)"[^>]*>/)
if (!js || !css) throw Error('Missing entry point')
const content=files[js[1]]
const style=files[css[1]]
if(!content||!style||output.length!==3)throw Error('The offline bundle still requires external files')
const data=await readFile('public/feed.json','utf8')
const logo=await readFile('public/mark.svg')
html=html.replace(js[0],'').replace(css[0],()=>'<style>'+style+'</style>')
  .replace('./mark.svg','data:image/svg+xml;base64,'+logo.toString('base64'))
  .replace('</body>',()=>'<script type="application/json" id="fallback">'+data.replaceAll('<','\\u003c')+'</script><script type="module">'+content.replace(/<\/script/gi,'<\\/script')+'</script></body>')
await writeFile('StackQuest.html',html)
await copyFile('StackQuest.html','dist/StackQuest.html')
