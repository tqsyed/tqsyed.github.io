import fs from 'node:fs'
import {load} from 'cheerio'
import assert from 'node:assert/strict'
const pages=JSON.parse(fs.readFileSync('src/generated.json'))
for(const p of pages){
 const $=load(fs.readFileSync('dist/'+p.path+'/index.html','utf8'))
 assert.equal($('h1').length,1,p.path)
 assert($('link[rel=canonical]').length)
 if(p.paper)assert.equal($('meta[name=citation_author]').length,p.paper.authors.length)
 for(const a of $('[href],[src]').toArray()){
 const u=$(a).attr('href')||$(a).attr('src')
 if(u?.startsWith('/'))assert(fs.existsSync('dist'+u+(u.endsWith('/')?'index.html':'')),u+' in '+p.path)
 }
}
console.log('Verified '+pages.length+' pages, metadata and local links')
