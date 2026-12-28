import fs from 'node:fs'
import {initSync,parse} from '@retorquere/bibtex-parser'
import {marked} from 'marked'
import clean from 'sanitize-html'
import {load} from 'cheerio'
const json=p=>JSON.parse(fs.readFileSync(p,'utf8')),read=k=>json('data/'+k+'.json')
const settings=read('settings'),templates=json('src/templates.json'),base='https://tqsyed.github.io'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function url(s){if(!/^https:\/\//.test(s))throw Error('Use HTTPS for '+s);return esc(new URL(s).href)}
if(!/^[\w.+-]+@[\w.-]+$/.test(settings.email))throw Error('Check email')
if(settings.analytics&&!/^G-[A-Z0-9]+$/.test(settings.analytics))throw Error('Invalid measurement ID')
function block(k){
 const data=fs.existsSync('data/'+k+'.json')?read(k):{}
 return templates[k].replaceAll('Tahir Qasim Syed','[[name]]').replaceAll('tahirsyed.pro@gmail.com',settings.email).replaceAll('https://github.com/tqsyed',url(settings.github)).replaceAll('https://scholar.google.com/citations?user=Y_kxezwAAAAJ',url(settings.scholar)).replace(/\[\[(\w+)\]\]/g,(_,key)=>esc(data[key]??settings[key]??'').replace(/\bSYED\b/g,'<strong>SYED</strong>')).replace(/href="#([^"]+)"/g,(_,id)=>'href="/'+(id==='home'?'':id+'/')+'"')
}
const controls=read('controls'),showAdvisory=controls.advisory!=='Hidden'
const pages=[]
function page(path,title,body,paper=null){
 const $=load(body,null,false)
 const description=path?($('p').first().text()||title).slice(0,185):settings.description
 const nav=load(block('header'),null,false)
 nav('a[href="/'+({sample:'consulting',note:'writing',industry:'consulting'}[path]||path.split('/')[0])+'/"]').attr('aria-current','page')
 if(!showAdvisory)nav('a[href="/consulting/"]').remove()
 pages.push({path,title:title+' | '+settings.name,description,body,header:nav.html(),footer:block('footer'),canonical:base+'/'+(path?path+'/':''),paper,settings})
}
initSync({module:fs.readFileSync('node_modules/@retorquere/bibtex-parser/dist/bibtex_parser_bg.wasm')})
fs.rmSync('public/bib',{recursive:true,force:true});fs.mkdirSync('public/bib')
const records=read('publications').papers,seen=new Set()
let index='<div class="intro"><div class="tag">Research archive</div><h1>Selected publications</h1><div class="links"><a href="/bib/selected.bib" download>Download all BibTeX</a><a href="'+url(settings.scholar)+'">Google Scholar</a></div></div>'
const related={azeem2026aspects:['slicegated','Earlier slice-gated study'],slicegated:['azeem2026aspects','Published chapter'],beyondocr:['documentfailure','December survey'],documentfailure:['beyondocr','January survey'],fade:['fadestreaming','Streaming and federated study'],fadestreaming:['fade','Earlier FADE study'],infantvolumetrics:['neonatal3d','Related segmentation study'],neonatal3d:['infantvolumetrics','Conference abstract'],vlmcalibration:['khan2025confidence','Related CVPR workshop paper']}
for(const row of records){
 const {entries,errors}=parse(row.bib)
 if(entries.length!==1||errors.length)throw Error('Check this BibTeX record '+row.bib.slice(0,55))
 const {key,fields:f}=entries[0]
 if(!/^[a-zA-Z0-9_-]+$/.test(key)||seen.has(key.toLowerCase())||key.toLowerCase()==='selected'||!f.title||!f.author?.length||!/^\d{4}$/.test(f.year))throw Error('Check unique key, title, authors and year for '+key)
 seen.add(key.toLowerCase())
 const authors=f.author.map(a=>[a.firstName,a.prefix,a.lastName||a.name].filter(Boolean).join(' ')),venue=row.venue||f.journal||f.booktitle||'Preprint'
 const path='papers/'+key,link=row.url||(f.doi?'https://doi.org/'+f.doi:f.eprint?'https://arxiv.org/abs/'+f.eprint:'https://scholar.google.com/scholar?q='+encodeURIComponent(f.title))
 const pdf=row.pdf||(/^\d{4}\.\d+$/.test(f.eprint)?'https://arxiv.org/pdf/'+f.eprint:'')
 if(pdf)url(pdf)
 const title=clean(f.title,{allowedTags:[]}),by=esc(authors.join(', ')),label=esc(f.year+' · '+venue)
 fs.writeFileSync('public/bib/'+key+'.bib',row.bib+'\n')
 index+='<a class="record" href="/'+path+'/"><small>'+label+'</small><strong>'+title+'<span>'+by+'</span></strong></a>'
 page(path,load(title).text(),'<article class="paper"><a href="/papers/">All publications</a><p class="tag">'+label+'</p><h1>'+title+'</h1><p>'+by+'</p><p>'+esc(row.summary||f.abstract||'')+'</p><div class="links"><a class="btn" href="'+url(link)+'">'+(link.includes('scholar.google')?'Find on Scholar':'Open paper')+'</a>'+(pdf?'<a href="'+url(pdf)+'">PDF</a>':'')+'<a href="/bib/'+key+'.bib" download>Download BibTeX</a></div><pre>'+esc(row.bib)+'</pre>'+(related[key]&&records.some(r=>r.bib.includes('{'+related[key][0]+','))?'<a href="/papers/'+related[key][0]+'/">'+related[key][1]+'</a>':'')+'</article>',{authors,title:load(title).text(),year:f.year,journal:f.journal,conference:f.booktitle,doi:f.doi,pdf})
}
fs.writeFileSync('public/bib/selected.bib',records.map(r=>r.bib).join('\n\n'))
page('papers','Publications',index+'<section><h3>Related technical report</h3><p><a href="https://www.researchgate.net/publication/387498737_Design_and_construction_of_a_no-code_AI_agent_creation_and_management_platform">Design and construction of a no-code AI agent creation and management platform</a> · June 2024</p></section>')
let posts=''
for(const file of fs.readdirSync('content/posts').filter(f=>f.endsWith('.json'))){
 const post=json('content/posts/'+file),slug=file.slice(0,-5)
 if(post.status!=='Published')continue
 if(slug==='customer-retention')throw Error('Reserved article slug')
 if(!/^[\w-]+$/.test(slug))throw Error('Use letters, digits and hyphens in post filenames')
 page('writing/'+slug,post.title,'<article class="paper"><a href="/writing/">Writing</a><h1>'+esc(post.title)+'</h1><small>'+esc(post.date)+'</small>'+clean(marked.parse(post.body))+'</article>')
 posts+='<a class="record" href="/writing/'+slug+'/"><small>'+esc(post.date)+'</small><strong>'+esc(post.title)+'</strong></a>'
}
const home=load(block('hero'),null,false),research=load(block('research'),null,false)
const lookup=key=>{
 const p=pages.find(p=>p.path==='papers/'+key)
 if(!p)throw Error('Unknown paper key in homepage controls: '+key)
 return p
}
const feature=lookup(controls.featured)
if(controls.featured!=='syed2026rethinking'){
 const a=research('.spread article')
 a.find('.tag').text('Featured research · '+feature.paper.year)
 a.find('h2').text(feature.paper.title)
 a.find('p').text(load(feature.body)('.paper p').last().text())
 a.find('a').last().remove()
 a.find('a').attr('href','/'+feature.path+'/')
}
const pinned=[controls.recent1,controls.recent2,controls.recent3]
if(new Set(pinned).size!==3)throw Error('Choose three different recent publications')
research('aside a:not(.all)').each((i,el)=>{
 const p=lookup(pinned[i])
 if(research(el).attr('href')!=='/'+p.path+'/')research(el).attr('href','/'+p.path+'/').html('<small>'+esc(load(p.body)('.tag').text())+'</small>'+esc(p.paper.title))
})
const actions=home('.links')
if(!showAdvisory)actions.find('[href="/consulting/"]').remove()
if(controls.cv)actions.append('<a href="'+url(controls.cv)+'">Curriculum vitae</a>')
const modes={Balanced:['research','writing','consulting'],Research:['research','writing','consulting'],Consulting:['consulting','research','writing'],Academic:['academic','research','writing','consulting'],Grants:['programme','research','writing','consulting']}
if(!Object.hasOwn(modes,controls.mode))throw Error('Unknown homepage emphasis')
const emphasis={Research:'/papers/',Consulting:'/consulting/',Academic:'/about/',Grants:'/research/'}[controls.mode]
if(emphasis&&(emphasis!='/consulting/'||showAdvisory)){
 if(emphasis==='/about/')actions.append('<a href="/about/">Academic profile</a>')
 const primary=actions.find('a[href="'+emphasis+'"]')
 actions.find('a').removeClass('btn');actions.prepend(primary.addClass('btn'))
}
const sections={research:research.html(),writing:posts+block('essays'),consulting:showAdvisory?block('industry'):'',academic:load(block('about'),null,false)('section').last().prop('outerHTML'),programme:load(block('agenda'),null,false)('section').first().prop('outerHTML')}
const notice=controls.announcement?'<p class="notice">'+esc(controls.announcement)+'</p>':''
page('','Adaptive identifiability',notice+home.html()+modes[controls.mode].map(k=>sections[k]).join(''))
page('research','Adaptive identifiability',block('agenda')+research.html())
page('writing','Writing',block('writing')+posts+block('essays'))
for(const [k,t] of Object.entries({consulting:'Consulting',note:'Exponential tilting',about:'About'}))page(k,t,block(k))
page('writing/customer-retention',read('sample').copy2,block('sample'))
page('industry','Independent advisory',block('consulting')+block('industry'))
fs.writeFileSync('src/generated.json',JSON.stringify(pages))
fs.writeFileSync('public/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.filter(p=>p.path!=='industry').map(p=>'<url><loc>'+p.canonical+'</loc></url>').join('')+'</urlset>')
fs.writeFileSync('public/robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n')
