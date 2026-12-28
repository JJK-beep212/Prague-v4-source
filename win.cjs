const {chromium}=require('playwright-core')
;(async()=>{let b=await chromium.launch({channel:'msedge'});try{
let page=await b.newPage({viewport:{width:1152,height:720}});page.on('pageerror',console.error);page.on('console',m=>console.log(m.text().slice(0,200)))
await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
await page.goto(require('url').pathToFileURL(require('path').resolve('debug.html')).href)
await page.waitForSelector('canvas:nth-of-type(2)',{state:'attached'})
console.log(await page.evaluate(()=>{
let {p,folk,cops,step,info,free,obstacles,display}=test
window.go=str=>{for(let k of str.split(' ')){if(+k){for(let i=0;i<+k;i++)step(1/60)}else window.dispatchEvent(new KeyboardEvent(k.startsWith('-')?'keyup':'keydown',{key:k.replace('-','')}))}return info()}
console.log('COUNT',folk.length, 'blocked',cops.map(c=>free(c.x,c.z)), 'cars',JSON.stringify(obstacles.filter(o=>o.w>1.75&&o.w<2.85&&o.h<2.8)).slice(0,400))

let results={}
for(let [id,x] of [[1,-5.9],[2,5.9]]){
 test.reset();test.tele(x,8.32);go('1 x -x 1');results['locker'+id]=p.outfit;go('x -x 1');results['restore'+id]=p.outfit
}
test.reset();go('1 e 6 -e 1 e 6 -e 640');results.caught=document.querySelector('h2').textContent
test.reset()

function seek(obj,r){
 const {keys}=test
 for(let i=0;i<650;i++){
 let dx=obj.x-p.x,dz=obj.z-p.z
 if(Math.hypot(dx,dz)<r||info()[7])break
 keys.w=dz<-.19;keys.s=dz>.19;keys.a=dx<-.19;keys.d=dx>.19
 step(1/60)
 }
 keys.w=keys.s=keys.a=keys.d=false
 go('9')
}
for(let j=1;j<folk.length;j++){
 if(folk[j].item[1]<50)continue
 test.reset();go('1 e 40 -e 47 e -e 1')
 seek(folk[j],1.46)
 if(!test.near())continue
 let state=go('e 39 -e 44 e -e 1')
 if(state[3]>=100){
 seek(test.gate,.9)
 if(info()[7]&&info()[2]===0){results.win=[j,info()[3],document.querySelector('h2').textContent];break}
 }
}
test.reset();go('1 g 1');display(.1);results.decoy=[document.querySelector('#charges').textContent,document.querySelector('#statusline').textContent]
test.reset();go('1 f 1');results.blend=info()[11];return results}))
}finally{await b.close()}})()

