import http from 'node:http'
import fs from 'node:fs'
import {parse} from 'yaml'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {randomUUID} from 'node:crypto'
const run=promisify(execFile),token=randomUUID(),host='127.0.0.1:4322',schema=parse(fs.readFileSync('.pages.yml','utf8')).content
const build=()=>run(process.execPath,[process.env.npm_execpath,'run','build'],{env:{...process.env,ASTRO_TELEMETRY_DISABLED:'1'}})
let busy=false
function items(){
 const list=schema.filter(c=>c.type==='file')
 const post=schema.find(c=>c.name==='posts')
 for(const file of fs.readdirSync(post.path).filter(f=>/^[\w-]+\.json$/.test(f)))list.push({...post,path:post.path+'/'+file,name:'post-'+file,label:file.slice(0,-5)})
 return list.map(i=>({...i,value:JSON.parse(fs.readFileSync(i.path))}))
}
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 const send=(status,body,type='text/plain')=>{res.writeHead(status,{'Content-Type':type+'; charset=utf-8'});res.end(body)}
 try{
 if(req.headers.host!==host)return send(403,'Local only')
 let path=new URL(req.url,'http://'+host).pathname
 if(req.method==='GET'){
 if(path==='/edit')return send(200,fs.readFileSync('editor.html','utf8').replace('TOKEN_VALUE',token),'text/html')
 if(path==='/config')return send(200,JSON.stringify({items:items(),post:schema.find(c=>c.name==='posts')}),'application/json')
 if(!/^\/[\w./-]*$/.test(path)||path.includes('..'))return send(404,'Missing')
 const file='dist'+path+(path.endsWith('/')?'index.html':'')
 if(!fs.existsSync(file)||!fs.statSync(file).isFile())return send(404,'Missing')
 const mime={html:'text/html',js:'text/javascript',css:'text/css',woff2:'font/woff2',woff:'font/woff',xml:'application/xml'}
 return send(200,fs.readFileSync(file),mime[file.split('.').pop()]||'text/plain')
 }
 if(req.method!=='POST'||path!=='/save'||req.headers['x-editor']!==token||req.headers.origin!=='http://'+host)return send(403,'Blocked')
 let str='';req.setEncoding('utf8');for await(const chunk of req){str+=chunk;if(str.length>2000000)return send(413,'File too large')}
 if(busy)return send(409,'Build in progress')
 const {name,value,slug,previous}=JSON.parse(str)
 const found=items().find(i=>i.name===name)
 if(!found&&(name!=='new'||!/^[a-z0-9-]{1,90}$/.test(slug||'')))return send(400,'Check filename')
 const file=found?.path||'content/posts/'+slug+'.json'
 if(found?JSON.stringify(found.value)!==JSON.stringify(previous):fs.existsSync(file))return send(409,'File changed or already exists. Reload before editing.')
 const old=found?fs.readFileSync(file):null
 busy=true
 try{
 fs.writeFileSync(file,JSON.stringify(value,null,2))
 await build()
 send(200,'Saved and verified')
 }catch(e){
 if(old)fs.writeFileSync(file,old);else fs.rmSync(file,{force:true})
 await build()
 send(400,'Change reverted. '+String(e.stderr||e.message).slice(0,650))
 }finally{busy=false}
 }catch(e){send(500,e.message)}
}).listen(4322,'127.0.0.1',()=>console.log('Editor http://'+host+'/edit   |   Site http://'+host+'/'))
