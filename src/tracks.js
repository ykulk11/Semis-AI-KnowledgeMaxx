// Place your own files in src/music/ (ignored by Git), or replace the array
// with licensed HTTPS URLs. Remote hosts must allow cross-origin audio.
// Each entry may include a second URL in 'fallback' if its first one fails.
import afterhours from './art/afterhours.mp3'
import switchyard from './art/switchyard.mp3'
const original = [
 {title:'Foundry After Hours',artist:'StackQuest',url:afterhours,fallback:switchyard},
 {title:'Switchyard',artist:'StackQuest',url:switchyard,fallback:afterhours}
]
const lucyBedroque = [
 'Fete de la Vanille', '2010 Justin Bieber', 'true perspective',
 'Sweet', 'Glisten', 'Ignorance'
]
const files = import.meta.glob('./music/*.{mp3,wav,m4a,ogg,flac}',{eager:true,query:'?url',import:'default'})
const own = Object.entries(files).map(([name,url])=>({
 title:name.split('/').pop().replace(/\.[^.]+$/,''),artist:'Lucy Bedroque',url
})).sort((a,b)=>(lucyBedroque.indexOf(a.title)>>>0)-(lucyBedroque.indexOf(b.title)>>>0))
// The private portable edition has an embedded collection. The site's
// 'Import audio' action instead stores tracks in the browser's IndexedDB.
const privateEdition=document.getElementById('local-soundtrack')
export const tracks=privateEdition ? JSON.parse(privateEdition.textContent)
 : own.length ? own : original
