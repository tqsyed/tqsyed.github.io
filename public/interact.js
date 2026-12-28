
const main=document.querySelector('main');
function plot(){
let c=main.querySelector('canvas'),ctx=c.getContext('2d'),r=main.querySelector('input')
function draw(){
let t=+r.value;main.querySelector('output').value=t.toFixed(1)
ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,660,390)
function line(points,color,w){ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}
function pos(x,y,z){return [330+48*x+21*y,276-7*x+18*y-217*z]}
for(let i=-4;i<=4;i+=.5){line([pos(-4,i,0),pos(4,i,0)],'#c8cfce',.55);line([pos(i,-4,0),pos(i,4,0)],'#c8cfce',.55)}
for(let [mu,col] of [[-1.45,'#1149ac'],[t-1.45,'#df481c']]){
for(let a=0;a<2;a++)for(let j=-32;j<=32;j++){
let p=[];for(let i=-80;i<=80;i++){
let x=(a?j/11:i/27),y=(a?i/27:j/11);if(x*x+y*y<8.4)p.push(pos(x+mu,y,Math.exp(-(x*x+y*y)/2)))}
line(p,col+(a?'83':'d0'),a?.72:1.12)}
}
if(document.getElementById('result'))document.getElementById('result').textContent='Mean shift = '+t.toFixed(1)+' standard deviations. KL divergence = '+(t*t/2).toFixed(3)+' nats.'
}r.oninput=draw;draw()}

const mix=main.querySelector('#mix')
if(mix){
 mix.oninput=()=>{
  const share=Number(mix.value),regular=9*(100-share),returned=4*share,rate=(regular+returned)/10
  document.querySelector('#err').textContent=rate+'%'
  document.querySelector('#mixbar').style.width=rate+'%'
  document.querySelector('#share').value=share+'%'
  document.querySelector('#counts').textContent=regular+' continuously active + '+returned+' returning = '+(regular+returned)+' of 1,000 active next week.'
 }
 mix.oninput()
}

if(main.querySelector('canvas'))plot()
if(location.pathname==='/' && /^#(papers(\/[\w-]+)?|industry|consulting|about|research|writing|note|sample)$/.test(location.hash))location.replace('/'+location.hash.slice(1)+'/')
const ga=document.body.dataset.ga
if(ga && location.hostname==='tqsyed.github.io'){
 const toggle=document.createElement('button')
 toggle.className='tracking'
 document.querySelector('footer').append(toggle)
 const on=localStorage.getItem('analytics')==='yes'
 toggle.textContent=on?'Disable Google Analytics':'Allow Google Analytics'
 toggle.onclick=()=>{localStorage.setItem('analytics',on?'no':'yes');location.reload()}
 if(on){
 window.dataLayer=window.dataLayer||[]
 function tag(){window.dataLayer.push(arguments)}
 const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ga
 document.head.append(s);tag('js',new Date());tag('config',ga,{allow_google_signals:false,allow_ad_personalization_signals:false})
 document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return
 if(a.protocol==='mailto:')tag('event','contact_click')
 else if(a.pathname.endsWith('.bib'))tag('event','citation_download')
 else if(a.hostname!==location.hostname)tag('event','external_resource')})
 document.querySelectorAll('input[type=range]').forEach(el=>el.addEventListener('change',()=>tag('event','demo_used'),{once:true}))
 }
}
